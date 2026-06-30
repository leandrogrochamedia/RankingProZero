// ============================================
// RANKING PRO — API Layer
// Supabase communication functions
// ============================================

/**
 * Fetch professionals with optional filters
 * @param {Object} options - Query options
 * @returns {Promise<Array>} Array of professionals
 */
async function fetchProfessionals(options = {}) {
    const { limit = 20, offset = 0, specialty = '', seekingWork = null } = options;
    
    let whereClause = `is_active=eq.true`;
    if (specialty) whereClause += `&specialty=ilike.%25${encodeURIComponent(specialty)}%25`;
    if (seekingWork !== null) whereClause += `&seeking_work=eq.${seekingWork}`;
    
    return await supabaseQuery('professionals', {
        select: '*',
        where: whereClause,
        order: 'avg_rating.desc.nullslast',
        limit,
        offset
    });
}

/**
 * Fetch a single professional by ID with related data
 * @param {string} id - Professional UUID
 * @returns {Promise<Object>} Professional data
 */
async function fetchProfessionalById(id) {
    const professionals = await supabaseQuery('professionals', {
        select: '*',
        where: `id=eq.${id}`,
        limit: 1
    });
    
    return professionals[0] || null;
}

/**
 * Fetch establishments with optional filters
 * @param {Object} options - Query options
 * @returns {Promise<Array>} Array of establishments
 */
async function fetchEstablishments(options = {}) {
    const { limit = 20, offset = 0, type = '', city = '' } = options;
    
    let whereClause = '';
    if (type) whereClause += `type=ilike.%25${encodeURIComponent(type)}%25`;
    if (city) whereClause += (whereClause ? '&' : '') + `city=ilike.%25${encodeURIComponent(city)}%25`;
    
    return await supabaseQuery('establishments', {
        select: '*',
        where: whereClause,
        order: 'avg_rating.desc.nullslast',
        limit,
        offset
    });
}

/**
 * Fetch establishment by ID
 * @param {string} id - Establishment UUID
 * @returns {Promise<Object>} Establishment data
 */
async function fetchEstablishmentById(id) {
    const establishments = await supabaseQuery('establishments', {
        select: '*',
        where: `id=eq.${id}`,
        limit: 1
    });
    
    return establishments[0] || null;
}

/**
 * Fetch reviews for a professional
 * @param {string} professionalId - Professional UUID
 * @param {number} limit - Max reviews to fetch
 * @returns {Promise<Array>} Array of reviews
 */
async function fetchReviews(professionalId, limit = 10) {
    return await supabaseQuery('reviews', {
        select: '*, users(name, avatar_url)',
        where: `professional_id=eq.${professionalId}`,
        order: 'created_at.desc',
        limit
    });
}

/**
 * Save a new review
 * @param {Object} reviewData - Review data
 * @returns {Promise<Object>} Created review
 */
async function saveReview(reviewData) {
    return await supabaseInsert('reviews', reviewData);
}

/**
 * Fetch professional-establishment links
 * @param {string} professionalId - Professional UUID
 * @returns {Promise<Array>} Array of links
 */
async function fetchProfessionalLinks(professionalId) {
    return await supabaseQuery('professional_establishments', {
        select: '*, establishments(name, type, avatar_url)',
        where: `professional_id=eq.${professionalId}`,
        order: 'started_at.desc'
    });
}

/**
 * Fetch current establishment link for a professional
 * @param {string} professionalId - Professional UUID
 * @returns {Promise<Object>} Current link
 */
async function fetchCurrentEstablishment(professionalId) {
    const links = await supabaseQuery('professional_establishments', {
        select: '*, establishments(name, type, avatar_url)',
        where: `professional_id=eq.${professionalId}&is_current=eq.true`,
        limit: 1
    });
    
    return links[0] || null;
}

/**
 * Fetch professionals working at an establishment
 * @param {string} establishmentId - Establishment UUID
 * @returns {Promise<Array>} Array of professionals
 */
async function fetchEstablishmentTeam(establishmentId) {
    // First get the links
    const links = await supabaseQuery('professional_establishments', {
        select: 'professional_id',
        where: `establishment_id=eq.${establishmentId}&is_current=eq.true`
    });
    
    if (!links || links.length === 0) return [];
    
    // Then get the professionals
    const professionalIds = links.map(link => link.professional_id).join(',');
    return await supabaseQuery('professionals', {
        select: '*',
        where: `id=in.(${professionalIds})`,
        order: 'avg_rating.desc.nullslast'
    });
}

/**
 * Generate QR code for a professional
 * @param {string} professionalId - Professional UUID
 * @returns {Promise<Object>} QR code data
 */
async function generateQRCode(professionalId) {
    const token = `qr_${professionalId}_${Date.now()}`;
    const url = `${window.location.origin}/review?token=${token}`;
    
    const qrData = {
        professional_id: professionalId,
        token,
        url,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
    };
    
    return await supabaseInsert('qr_codes', qrData);
}

/**
 * Verify QR code token
 * @param {string} token - QR token
 * @returns {Promise<Object>} QR code data with professional info
 */
async function verifyQRToken(token) {
    const qrCodes = await supabaseQuery('qr_codes', {
        select: '*, professionals(name, avatar_url, specialty)',
        where: `token=eq.${token}`,
        limit: 1
    });
    
    if (!qrCodes || qrCodes.length === 0) return null;
    
    const qrCode = qrCodes[0];
    const isExpired = new Date(qrCode.expires_at) < new Date();
    
    return isExpired ? null : qrCode;
}

/**
 * Upload avatar/logo to Supabase Storage
 * @param {File} file - Image file
 * @param {string} bucket - Storage bucket name
 * @param {string} path - File path in bucket
 * @returns {Promise<string>} Public URL
 */
async function handleAvatarUpload(file, bucket, path) {
    const formData = new FormData();
    formData.append('file', file);
    
    const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${path}`;
    
    try {
        const response = await fetch(uploadUrl, {
            method: 'POST',
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`
            },
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`Upload failed: ${response.status}`);
        }
        
        const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${path}`;
        return publicUrl;
    } catch (error) {
        console.error('Avatar upload error:', error);
        showUserMessage('Erro ao fazer upload da imagem', 'error', error);
        return null;
    }
}

/**
 * Recalculate professional average rating
 * @param {string} professionalId - Professional UUID
 * @returns {Promise<Object>} Updated professional data
 */
async function recalcularMedia(professionalId) {
    const reviews = await fetchReviews(professionalId, 1000);
    
    if (!reviews || reviews.length === 0) {
        return await supabaseUpdate('professionals', professionalId, {
            avg_rating: 0,
            total_reviews: 0
        });
    }
    
    const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
    const avg = (total / reviews.length).toFixed(2);
    
    return await supabaseUpdate('professionals', professionalId, {
        avg_rating: parseFloat(avg),
        total_reviews: reviews.length
    });
}

/**
 * Search professionals and establishments by text
 * @param {string} query - Search query
 * @returns {Promise<Object>} Results with professionals and establishments
 */
async function searchGlobal(query) {
    const searchTerm = `%${query}%`;
    
    const [professionals, establishments] = await Promise.all([
        supabaseQuery('professionals', {
            select: '*',
            where: `or=(name.ilike.${encodeURIComponent(searchTerm)},specialty.ilike.${encodeURIComponent(searchTerm)})`,
            limit: 10
        }),
        supabaseQuery('establishments', {
            select: '*',
            where: `or=(name.ilike.${encodeURIComponent(searchTerm)},type.ilike.${encodeURIComponent(searchTerm)})`,
            limit: 10
        })
    ]);
    
    return { professionals, establishments };
}

/**
 * Save professional response to review
 * @param {Object} responseData - Response data
 * @returns {Promise<Object>} Created response
 */
async function saveResponse(responseData) {
    return await supabaseInsert('responses', responseData);
}

/**
 * Fetch pending reviews (without response) for a professional
 * @param {string} professionalId - Professional UUID
 * @returns {Promise<Array>} Reviews without responses
 */
async function fetchPendingReviews(professionalId) {
    // Get all reviews for this professional
    const reviews = await fetchReviews(professionalId, 100);
    
    // In a real app, we'd check the responses table
    // For now, return all reviews as "pending"
    return reviews;
}

/**
 * Create or update client profile
 * @param {Object} clientData - Client data
 * @returns {Promise<Object>} Client profile
 */
async function upsertClient(clientData) {
    // Check if exists by email
    const existing = await supabaseQuery('clients', {
        select: '*',
        where: `email=eq.${clientData.email}`,
        limit: 1
    });
    
    if (existing && existing.length > 0) {
        return await supabaseUpdate('clients', existing[0].id, clientData);
    } else {
        return await supabaseInsert('clients', clientData);
    }
}

console.log('🌐 Ranking Pro API Loaded');
