// ============================================
// RANKING PRO — Main Application
// All business logic, navigation, and rendering
// ============================================

// DOM Elements
const elements = {
    splashScreen: null,
    identitySelector: null,
    appContainer: null,
    googleSigninBtn: null,
    roleChips: null,
    roleSwitcher: null,
    professionalDeck: null,
    pageTitle: null,
    qrScanBtn: null,
    qrScannerModal: null,
    reviewSheet: null,
    toastContainer: null
};

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 Ranking Pro App Initializing...');
    
    // Cache DOM elements
    cacheElements();
    
    // Initialize splash screen
    initSplashScreen();
    
    // Initialize event listeners
    initEventListeners();
    
    // Simulate auth check (in real app, this would check Supabase Auth)
    simulateAuthCheck();
});

/**
 * Cache DOM elements for performance
 */
function cacheElements() {
    elements.splashScreen = document.getElementById('splash-screen');
    elements.identitySelector = document.getElementById('identity-selector');
    elements.appContainer = document.getElementById('app-container');
    elements.googleSigninBtn = document.getElementById('google-signin-btn');
    elements.roleChips = document.querySelectorAll('.role-chip');
    elements.roleSwitcher = document.getElementById('role-switcher');
    elements.professionalDeck = document.getElementById('professional-deck');
    elements.pageTitle = document.getElementById('page-title');
    elements.qrScanBtn = document.getElementById('qr-scan-btn');
    elements.qrScannerModal = document.getElementById('qr-scanner-modal');
    elements.reviewSheet = document.getElementById('review-sheet');
    elements.toastContainer = document.getElementById('toast-container');
}

/**
 * Initialize splash screen animations
 */
function initSplashScreen() {
    // Add parallax effect to logo
    const logo3D = document.querySelector('.logo-3d');
    if (logo3D) {
        document.addEventListener('mousemove', (e) => {
            const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
            const yAxis = (window.innerHeight / 2 - e.pageY) / 25;
            logo3D.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        });
    }
}

/**
 * Simulate authentication check
 * In production, this would use Supabase Auth getSession()
 */
async function simulateAuthCheck() {
    // For MVP, we'll simulate a logged-in user
    // In production: const { data: { session } } = await supabase.auth.getSession();
    
    setTimeout(() => {
        // Hide splash, show identity selector
        if (elements.splashScreen) {
            elements.splashScreen.style.opacity = '0';
            setTimeout(() => {
                elements.splashScreen.classList.add('hidden');
                elements.identitySelector.classList.remove('hidden');
            }, 500);
        }
        
        // Mock user data
        AppState.currentUser = {
            id: 'mock-user-123',
            name: 'Usuário Demo',
            email: 'demo@rankingpro.com.br',
            roles: ['cliente', 'profissional'] // User has multiple roles
        };
        
        console.log('👤 User simulated:', AppState.currentUser);
    }, 2000);
}

// ============================================
// Event Listeners
// ============================================

function initEventListeners() {
    // Google Sign In (simulated)
    if (elements.googleSigninBtn) {
        elements.googleSigninBtn.addEventListener('click', handleGoogleSignIn);
    }
    
    // Role selection chips
    elements.roleChips.forEach(chip => {
        chip.addEventListener('click', () => handleRoleSelection(chip));
    });
    
    // Role switcher pills (when user has multiple roles)
    const rolePills = document.querySelectorAll('.role-pill');
    rolePills.forEach(pill => {
        pill.addEventListener('click', () => switchRole(pill.dataset.role));
    });
    
    // QR Scan button
    if (elements.qrScanBtn) {
        elements.qrScanBtn.addEventListener('click', openQRScanner);
    }
    
    // Close scanner
    const closeScannerBtn = document.getElementById('close-scanner');
    if (closeScannerBtn) {
        closeScannerBtn.addEventListener('click', closeQRScanner);
    }
    
    // Deck action buttons
    document.getElementById('skip-professional')?.addEventListener('click', () => swipeCard('left'));
    document.getElementById('like-professional')?.addEventListener('click', () => swipeCard('right'));
    document.getElementById('super-like')?.addEventListener('click', () => swipeCard('super'));
    
    // Review stars
    const reviewStars = document.querySelectorAll('#review-stars i');
    reviewStars.forEach(star => {
        star.addEventListener('click', () => setReviewRating(parseInt(star.dataset.rating)));
    });
    
    // Review tag bubbles
    const tagBubbles = document.querySelectorAll('.tag-bubble');
    tagBubbles.forEach(bubble => {
        bubble.addEventListener('click', () => toggleReviewTag(bubble));
    });
    
    // Submit review
    document.getElementById('submit-review')?.addEventListener('click', submitReview);
    
    // Bottom navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => handleNavigation(item.dataset.view));
    });
}

// ============================================
// Authentication & Role Management
// ============================================

async function handleGoogleSignIn() {
    hapticFeedback('medium');
    showUserMessage('Entrando com Google...', 'info');
    
    // In production: Implement actual Supabase Auth
    // const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    
    console.log('Google Sign-In simulated');
}

function handleRoleSelection(chip) {
    hapticFeedback('light');
    
    // Remove active from all chips
    elements.roleChips.forEach(c => c.classList.remove('active'));
    
    // Add active to selected
    chip.classList.add('active');
    
    const role = chip.dataset.role;
    AppState.currentRole = role;
    
    // Transition to app
    setTimeout(() => {
        elements.identitySelector.style.opacity = '0';
        setTimeout(() => {
            elements.identitySelector.classList.add('hidden');
            elements.appContainer.classList.remove('hidden');
            
            // Show role switcher if user has multiple roles
            if (AppState.currentUser.roles.length > 1) {
                elements.roleSwitcher.classList.remove('hidden');
            }
            
            // Load initial view based on role
            loadViewForRole(role);
        }, 300);
    }, 400);
}

function switchRole(newRole) {
    hapticFeedback('light');
    AppState.currentRole = newRole;
    
    // Update active pill
    document.querySelectorAll('.role-pill').forEach(pill => {
        pill.classList.toggle('active', pill.dataset.role === newRole);
    });
    
    // Load view for new role
    loadViewForRole(newRole);
}

// ============================================
// View Loading & Navigation
// ============================================

function loadViewForRole(role) {
    // Hide all views
    document.querySelectorAll('.view-section').forEach(view => {
        view.classList.remove('active');
        view.classList.add('hidden');
    });
    
    // Show appropriate view
    let viewId, pageTitle;
    
    switch(role) {
        case 'cliente':
            viewId = 'client-view';
            pageTitle = 'Feed Vibe';
            loadAffinityDeck();
            break;
            
        case 'profissional':
            viewId = 'professional-view';
            pageTitle = 'Palco do Profissional';
            loadProfessionalDashboard();
            break;
            
        case 'estabelecimento':
            viewId = 'establishment-view';
            pageTitle = 'Centro de Comando';
            loadEstablishmentDashboard();
            break;
            
        default:
            viewId = 'client-view';
            pageTitle = 'Feed Vibe';
    }
    
    const view = document.getElementById(viewId);
    if (view) {
        view.classList.remove('hidden');
        view.classList.add('active');
    }
    
    if (elements.pageTitle) {
        elements.pageTitle.textContent = pageTitle;
    }
}

function handleNavigation(view) {
    hapticFeedback('light');
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.view === view);
    });
    
    console.log('Navigate to:', view);
    
    // In full implementation, this would change views
    switch(view) {
        case 'feed':
            loadViewForRole(AppState.currentRole);
            break;
        case 'favorites':
            showUserMessage('Favoritos em desenvolvimento', 'info');
            break;
        case 'profile':
            showUserMessage('Perfil em desenvolvimento', 'info');
            break;
        case 'settings':
            showUserMessage('Ajustes em desenvolvimento', 'info');
            break;
    }
}

// ============================================
// Client View: Affinity Deck
// ============================================

async function loadAffinityDeck() {
    if (!elements.professionalDeck) return;
    
    elements.professionalDeck.innerHTML = '<div class="loading">Carregando profissionais...</div>';
    
    try {
        // Fetch professionals from database
        const professionals = await fetchProfessionals({ limit: 10 });
        
        if (!professionals || professionals.length === 0) {
            elements.professionalDeck.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <p>Nenhum profissional encontrado</p>
                </div>
            `;
            return;
        }
        
        AppState.professionals = professionals;
        renderProfessionalCards(professionals);
        
    } catch (error) {
        console.error('Error loading professionals:', error);
        elements.professionalDeck.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle"></i>
                <p>Erro ao carregar. Tente novamente.</p>
            </div>
        `;
    }
}

function renderProfessionalCards(professionals) {
    if (!elements.professionalDeck) return;
    
    elements.professionalDeck.innerHTML = '';
    
    professionals.forEach((pro, index) => {
        const card = document.createElement('div');
        card.className = 'professional-card';
        card.dataset.index = index;
        card.dataset.id = pro.id;
        
        // Calculate affinity match
        const clientTags = AppState.currentUser?.prof_style_tags || [];
        const matchPercentage = calculateAffinityMatch(clientTags, pro.personality_tags || []);
        
        // Get current establishment
        const currentWorkplace = pro.current_establishment_id 
            ? 'Trabalha atualmente' 
            : 'Disponível para trabalho';
        
        // Get top 3 vibe tags
        const vibeTags = (pro.personality_tags || []).slice(0, 3);
        
        const avatar = pro.avatar_url || DEFAULT_AVATAR;
        
        card.innerHTML = `
            <img src="${avatar}" alt="${escapeHtml(pro.name)}" class="card-image" onerror="this.src='${DEFAULT_AVATAR}'">
            <div class="card-overlay">
                ${matchPercentage >= 80 ? `
                    <div class="match-badge">
                        <i class="fas fa-bolt"></i>
                        ${matchPercentage}% Match
                    </div>
                ` : ''}
                <div class="card-info">
                    <h2>${escapeHtml(pro.name)}</h2>
                    <p class="specialty">${escapeHtml(pro.specialty || 'Profissional')}</p>
                    <div class="card-rating">
                        ${renderStars(pro.avg_rating || 0)}
                        <span class="rating-number">${pro.avg_rating?.toFixed(1) || '0.0'}</span>
                    </div>
                    <div class="vibe-tags">
                        ${vibeTags.map(tag => `<span class="vibe-tag">${escapeHtml(tag)}</span>`).join('')}
                    </div>
                    <p class="current-workplace">${currentWorkplace}</p>
                </div>
            </div>
        `;
        
        // Stack cards with offset
        card.style.zIndex = professionals.length - index;
        card.style.transform = `translateY(${index * 10}px) scale(${1 - index * 0.05})`;
        
        elements.professionalDeck.appendChild(card);
    });
}

function swipeCard(direction) {
    hapticFeedback('light');
    
    const cards = elements.professionalDeck.querySelectorAll('.professional-card');
    if (cards.length === 0) return;
    
    const topCard = cards[0]; // First card is on top
    
    let translateX, rotate;
    switch(direction) {
        case 'left':
            translateX = -200;
            rotate = -30;
            break;
        case 'right':
            translateX = 200;
            rotate = 30;
            // Add to favorites
            const proId = topCard.dataset.id;
            AppState.favorites.push(proId);
            showUserMessage('Adicionado aos favoritos! ✨', 'success');
            break;
        case 'super':
            translateX = 0;
            rotate = 0;
            topCard.style.transform = 'scale(1.1)';
            showUserMessage('Super Like! ⭐', 'success');
            hapticFeedback('heavy');
            setTimeout(() => removeCard(topCard), 500);
            return;
    }
    
    topCard.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
    topCard.style.transform = `translate(${translateX}px, -100px) rotate(${rotate}deg)`;
    topCard.style.opacity = '0';
    
    setTimeout(() => removeCard(topCard), 500);
}

function removeCard(card) {
    card.remove();
    
    // Re-stack remaining cards
    const cards = elements.professionalDeck.querySelectorAll('.professional-card');
    cards.forEach((c, index) => {
        c.style.zIndex = cards.length - index;
        c.style.transform = `translateY(${index * 10}px) scale(${1 - index * 0.05})`;
    });
    
    // Load more if running low
    if (cards.length < 3 && AppState.professionals.length > 0) {
        loadAffinityDeck();
    }
}

// ============================================
// Professional View: Palco Dashboard
// ============================================

async function loadProfessionalDashboard() {
    // Mock professional data (in production, fetch from DB based on logged-in user)
    const mockPro = {
        id: 'pro-123',
        name: 'João Silva',
        specialty: 'Barbeiro',
        avatar_url: '',
        avg_rating: 4.9,
        total_reviews: 47,
        igv_score: 87
    };
    
    // Update dashboard UI
    document.getElementById('pro-avatar').src = mockPro.avatar_url || DEFAULT_AVATAR;
    document.getElementById('pro-name').textContent = mockPro.name;
    document.getElementById('pro-specialty').textContent = mockPro.specialty;
    document.getElementById('pro-avg-rating').textContent = mockPro.avg_rating.toFixed(1);
    document.getElementById('pro-total-reviews').textContent = mockPro.total_reviews;
    
    // Animate IGV Score ring
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        animateProgress(progressBar, mockPro.igv_score);
        document.getElementById('igv-score').textContent = mockPro.igv_score;
    }
    
    // Load timeline
    await loadProfessionalTimeline(mockPro.id);
    
    // Load pending reviews
    await loadPendingReviews(mockPro.id);
}

async function loadProfessionalTimeline(professionalId) {
    const timelineContainer = document.getElementById('professional-timeline');
    if (!timelineContainer) return;
    
    const links = await fetchProfessionalLinks(professionalId);
    
    if (!links || links.length === 0) {
        timelineContainer.innerHTML = '<p class="text-tertiary">Nenhum vínculo registrado</p>';
        return;
    }
    
    timelineContainer.innerHTML = links.map(link => {
        const est = link.establishments;
        const isCurrent = link.is_current;
        const startDate = formatDate(link.started_at);
        
        return `
            <div class="timeline-card">
                <h4>${escapeHtml(est?.name || 'Estabelecimento')}</h4>
                <p>${escapeHtml(est?.type || '')}</p>
                <p class="text-tertiary" style="font-size: 12px">${startDate}</p>
                ${isCurrent ? '<span class="current-badge">Atual</span>' : ''}
            </div>
        `.trim();
    }).join('');
}

async function loadPendingReviews(professionalId) {
    const container = document.getElementById('pending-reviews-list');
    if (!container) return;
    
    const reviews = await fetchPendingReviews(professionalId);
    
    if (!reviews || reviews.length === 0) {
        container.innerHTML = '<p class="text-tertiary">Sem respostas pendentes 🎉</p>';
        return;
    }
    
    container.innerHTML = reviews.slice(0, 5).map(review => `
        <div class="pending-review-item">
            <p class="client-name">${escapeHtml(review.users?.name || 'Cliente')}</p>
            <div class="card-rating" style="margin-bottom: 8px">
                ${renderStars(review.rating)}
            </div>
            <p class="review-comment">${escapeHtml(review.comment || 'Sem comentário')}</p>
            <button class="reply-btn" onclick="openReplyModal('${review.id}')">Responder</button>
        </div>
    `.trim()).join('');
}

// ============================================
// Establishment View: Team Ranking
// ============================================

async function loadEstablishmentDashboard() {
    // Mock establishment data
    const mockEst = {
        id: 'est-123',
        name: 'Barbearia Vintage',
        type: 'Barbearia',
        avatar_url: ''
    };
    
    // Update dashboard UI
    document.getElementById('est-avatar').src = mockEst.avatar_url || DEFAULT_AVATAR;
    document.getElementById('est-name').textContent = mockEst.name;
    document.getElementById('est-type').textContent = mockEst.type;
    
    // Load team
    await loadTeamGrid(mockEst.id);
}

async function loadTeamGrid(establishmentId) {
    const grid = document.getElementById('team-grid');
    if (!grid) return;
    
    const team = await fetchEstablishmentTeam(establishmentId);
    
    if (!team || team.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1">
                <i class="fas fa-users"></i>
                <p>Nenhum profissional na equipe</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = team.map(pro => {
        const trend = Math.random() > 0.5 ? 'up' : 'down';
        const trendIcon = trend === 'up' ? 'fa-arrow-up' : 'fa-arrow-down';
        const trendClass = trend === 'up' ? 'trend-up' : 'trend-down';
        
        return `
            <div class="team-card">
                <img src="${pro.avatar_url || DEFAULT_AVATAR}" alt="${escapeHtml(pro.name)}" class="team-avatar" onerror="this.src='${DEFAULT_AVATAR}'">
                <h4>${escapeHtml(pro.name)}</h4>
                <p class="rating">${renderStars(pro.avg_rating || 0)} ${pro.avg_rating?.toFixed(1) || '0.0'}</p>
                <div class="trend-indicator ${trendClass}">
                    <i class="fas ${trendIcon}"></i>
                    <span>Trending</span>
                </div>
            </div>
        `.trim();
    }).join('');
}

// ============================================
// QR Code Scanner
// ============================================

async function openQRScanner() {
    hapticFeedback('medium');
    
    if (elements.qrScannerModal) {
        elements.qrScannerModal.classList.remove('hidden');
    }
    
    // In production, initialize camera here
    // For now, simulate a successful scan after 2 seconds
    setTimeout(() => {
        simulateQRScanSuccess();
    }, 2000);
}

function closeQRScanner() {
    if (elements.qrScannerModal) {
        elements.qrScannerModal.classList.add('hidden');
    }
}

function simulateQRScanSuccess() {
    hapticFeedback('heavy');
    closeQRScanner();
    
    // Mock scanned data
    const mockData = {
        professional: {
            id: 'pro-scanned',
            name: 'Carlos Oliveira',
            avatar_url: '',
            specialty: 'Barbeiro'
        },
        establishment: {
            name: 'Barbearia Central'
        }
    };
    
    // Open review sheet
    openReviewSheet(mockData);
}

// ============================================
// Review Sheet
// ============================================

function openReviewSheet(data) {
    hapticFeedback('light');
    
    AppState.reviewData.professionalId = data.professional?.id;
    AppState.reviewData.establishmentId = data.establishment?.id;
    
    document.getElementById('review-pro-avatar').src = data.professional?.avatar_url || DEFAULT_AVATAR;
    document.getElementById('review-pro-name').textContent = data.professional?.name || '';
    document.getElementById('review-est-name').textContent = data.establishment?.name || '';
    
    if (elements.reviewSheet) {
        elements.reviewSheet.classList.add('active');
    }
}

function closeReviewSheet() {
    if (elements.reviewSheet) {
        elements.reviewSheet.classList.remove('active');
    }
    
    // Reset review data
    AppState.reviewData.rating = 0;
    AppState.reviewData.tags = [];
    
    // Reset stars
    document.querySelectorAll('#review-stars i').forEach(star => {
        star.classList.remove('active', 'fas');
        star.classList.add('far');
    });
    
    // Reset comment
    document.getElementById('review-comment').value = '';
    
    // Reset tags
    document.querySelectorAll('.tag-bubble').forEach(bubble => {
        bubble.classList.remove('selected');
    });
}

function setReviewRating(rating) {
    hapticFeedback('light');
    AppState.reviewData.rating = rating;
    
    document.querySelectorAll('#review-stars i').forEach(star => {
        const starRating = parseInt(star.dataset.rating);
        star.classList.toggle('active', starRating <= rating);
        star.classList.toggle('fas', starRating <= rating);
        star.classList.toggle('far', starRating > rating);
    });
}

function toggleReviewTag(bubble) {
    hapticFeedback('light');
    const tag = bubble.dataset.tag;
    
    bubble.classList.toggle('selected');
    
    if (AppState.reviewData.tags.includes(tag)) {
        AppState.reviewData.tags = AppState.reviewData.tags.filter(t => t !== tag);
    } else {
        AppState.reviewData.tags.push(tag);
    }
}

async function submitReview() {
    const { rating, tags } = AppState.reviewData;
    const comment = document.getElementById('review-comment').value.trim();
    
    if (rating === 0) {
        showUserMessage('Selecione uma avaliação', 'error');
        return;
    }
    
    const reviewData = {
        professional_id: AppState.reviewData.professionalId,
        establishment_id: AppState.reviewData.establishmentId,
        rating,
        comment,
        verified: true,
        source: 'cliente',
        review_type: 'client_to_professional',
        tags
    };
    
    showUserMessage('Enviando avaliação...', 'info');
    
    const result = await saveReview(reviewData);
    
    if (result) {
        showUserMessage('Avaliação enviada com sucesso! ✨', 'success');
        hapticFeedback('medium');
        closeReviewSheet();
        
        // Recalculate averages
        if (reviewData.professional_id) {
            recalcularMedia(reviewData.professional_id);
        }
    } else {
        showUserMessage('Erro ao enviar avaliação', 'error');
    }
}

// ============================================
// Helper Functions
// ============================================

function openReplyModal(reviewId) {
    showUserMessage(`Responder avaliação ${reviewId}`, 'info');
    // Implement reply modal in full version
}

console.log('📱 Ranking Pro App Loaded');
