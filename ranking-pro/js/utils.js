// ============================================
// RANKING PRO — Utility Functions
// Pure helper functions for UI and data
// ============================================

/**
 * Show toast notification to user
 * @param {string} message - Message to display
 * @param {string} type - 'success' | 'error' | 'info'
 * @param {object} debugData - Optional debug data for DEV_MODE
 */
function showUserMessage(message, type = 'info', debugData = null) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    if (type === 'error') icon = 'exclamation-circle';
    
    toast.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${escapeHtml(message)}</span>
    `;
    
    container.appendChild(toast);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
    
    // Log debug data if available
    if (debugData && DEBUG_MODE) {
        console.log(`[DEBUG ${type.toUpperCase()}]`, debugData);
    }
}

/**
 * Render star rating display
 * @param {number} rating - Rating from 0 to 5
 * @returns {string} HTML string with stars
 */
function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let html = '<span class="stars">';
    
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            html += '<i class="fas fa-star"></i>';
        } else if (i === fullStars && hasHalf) {
            html += '<i class="fas fa-star-half-alt"></i>';
        } else {
            html += '<i class="far fa-star"></i>';
        }
    }
    
    html += '</span>';
    return html;
}

/**
 * Convert date to relative time string (e.g., "2 hours ago")
 * @param {string|Date} dateString - Date string or Date object
 * @returns {string} Relative time string in Portuguese
 */
function tempoRelativo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);
    
    if (diffSecs < 60) return 'Agora mesmo';
    if (diffMins < 60) return `${diffMins} min atrás`;
    if (diffHours < 24) return `${diffHours}h atrás`;
    if (diffDays < 7) return `${diffDays} dias atrás`;
    if (diffWeeks < 4) return `${diffWeeks} sem atrás`;
    if (diffMonths < 12) return `${diffMonths} meses atrás`;
    return `${diffYears} anos atrás`;
}

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Get CSS class for tag based on category
 * @param {string} tag - Tag name
 * @returns {string} CSS class name
 */
function getTagClass(tag) {
    const tagLower = tag.toLowerCase();
    
    if (['conversador', 'reservado', 'detalhista', 'rápido', 'extrovertido', 'calmo'].some(t => tagLower.includes(t))) {
        return 'tag-personalidade';
    }
    if (['rock', 'hip hop', 'pop', 'jazz', 'mpb', 'sertanejo'].some(t => tagLower.includes(t))) {
        return 'tag-musica';
    }
    if (['wi-fi', 'café', 'ar condicionado', 'estacionamento'].some(t => tagLower.includes(t))) {
        return 'tag-amenities';
    }
    if (['familiar', 'premium', 'descontraído', 'profissional'].some(t => tagLower.includes(t))) {
        return 'tag-vibe';
    }
    
    return 'tag-default';
}

/**
 * Initialize interactive tag chips
 * @param {HTMLElement} container - Container element
 * @param {Array<string>} tags - Array of tag strings
 * @param {Function} onSelect - Callback when tag is selected
 */
function initChips(container, tags, onSelect = null) {
    if (!container || !tags || tags.length === 0) return;
    
    container.innerHTML = '';
    
    tags.forEach(tag => {
        const chip = document.createElement('span');
        chip.className = `vibe-tag ${getTagClass(tag)}`;
        chip.textContent = tag;
        
        if (onSelect) {
            chip.style.cursor = 'pointer';
            chip.addEventListener('click', () => onSelect(tag));
        }
        
        container.appendChild(chip);
    });
}

/**
 * Format date to Brazilian format
 * @param {string|Date} dateString - Date string or Date object
 * @returns {string} Formatted date (DD/MM/YYYY)
 */
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

/**
 * Debounce function for search inputs
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(fn, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
}

/**
 * Calculate affinity match percentage between two tag arrays
 * @param {Array<string>} userTags - User's preference tags
 * @param {Array<string>} professionalTags - Professional's tags
 * @returns {number} Match percentage (0-100)
 */
function calculateAffinityMatch(userTags, professionalTags) {
    if (!userTags || !professionalTags || userTags.length === 0 || professionalTags.length === 0) {
        return Math.floor(Math.random() * 30) + 60; // Default 60-90% if no tags
    }
    
    const userTagsLower = userTags.map(t => t.toLowerCase());
    const professionalTagsLower = professionalTags.map(t => t.toLowerCase());
    
    const matches = professionalTagsLower.filter(tag => 
        userTagsLower.some(userTag => 
            tag.includes(userTag) || userTag.includes(tag)
        )
    );
    
    const matchPercentage = (matches.length / Math.max(userTags.length, professionalTags.length)) * 100;
    return Math.min(Math.round(matchPercentage), 100);
}

/**
 * Get random subset of array
 * @param {Array} array - Source array
 * @param {number} count - Number of items to pick
 * @returns {Array} Random subset
 */
function getRandomSubset(array, count) {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

/**
 * Format currency to Brazilian Real
 * @param {number} value - Value to format
 * @returns {string} Formatted currency (R$ X,XX)
 */
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
function truncateText(text, maxLength = 50) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

/**
 * Haptic feedback simulation (for mobile)
 * @param {string} type - 'light' | 'medium' | 'heavy'
 */
function hapticFeedback(type = 'light') {
    if ('vibrate' in navigator) {
        switch(type) {
            case 'light':
                navigator.vibrate(10);
                break;
            case 'medium':
                navigator.vibrate(20);
                break;
            case 'heavy':
                navigator.vibrate([30, 50, 30]);
                break;
        }
    }
}

/**
 * Animate circular progress bar
 * @param {HTMLElement} element - SVG circle element
 * @param {number} progress - Progress percentage (0-100)
 */
function animateProgress(element, progress) {
    const circumference = 2 * Math.PI * 52; // r=52
    const offset = circumference - (progress / 100) * circumference;
    element.style.strokeDashoffset = offset;
}

/**
 * Check if element is in viewport
 * @param {HTMLElement} element - Element to check
 * @returns {boolean} True if visible
 */
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

console.log('🛠️ Ranking Pro Utils Loaded');
