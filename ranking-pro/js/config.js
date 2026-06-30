// ============================================
// RANKING PRO — Configuration
// Supabase Connection & Constants
// ============================================

const DEBUG_MODE = true;

// Supabase Configuration (TEST — EXPOSED KEYS)
const SUPABASE_URL = "https://pyywdhjstvhmarvzijji.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5eXdkaGpzdHZobWFydnppamppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEzODE4NTEsImV4cCI6MjA5Njk1Nzg1MX0.uLu4Xhazrrrmf9MCp7BzZFUYLBR1J8QHQmqp0f3E1Yg";

// Pagination
const LIMITE_PAGINA = 10;

// Tag Categories for Affinity Matching
const ALL_TAGS = {
    personalidade: [
        'Conversador', 'Reservado', 'Detalhista', 'Rápido', 
        'Objetivo', 'Extrovertido', 'Calmo', 'Animado', 
        'Sério', 'Brincalhão', 'Empático', 'Direto'
    ],
    musica: [
        'Rock', 'Hip Hop', 'Pop', 'Eletrônica', 'Sertanejo', 
        'Pagode', 'MPB', 'Funk', 'Reggae', 'Jazz', 
        'Clássica', 'Alternativa'
    ],
    visual: [
        'Tradicional', 'Moderno', 'Vintage', 'Streetwear', 
        'Social', 'Descolado', 'Minimalista', 'Ousado', 
        'Clássico', 'Urbano'
    ],
    amenities: [
        'Wi-Fi', 'Café', 'Ar Condicionado', 'Acessibilidade', 
        'Estacionamento', 'Água', 'Revista', 'TV', 'Som Ambiente'
    ],
    vibe: [
        'Familiar', 'Premium', 'Descontraído', 'Profissional', 
        'Acolhedor', 'Descolado', 'Tranquilo', 'Movimentado'
    ]
};

// Default avatar placeholder
const DEFAULT_AVATAR = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgMTAwIDEwMCI+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNTAiIGZpbGw9IiMzMzMiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjM1IiByPSIxNSIgZmlsbD0iI2ZmZiIvPjxjaXJjbGUgY3g9IjUwIiBjeT0iNzUiIHI9IjMwIiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIwLjUiLz48L3N2Zz4=';

// App State
const AppState = {
    currentUser: null,
    currentRole: 'cliente', // cliente | profissional | estabelecimento
    userProfiles: [],
    professionals: [],
    establishments: [],
    favorites: [],
    selectedProfessional: null,
    selectedEstablishment: null,
    reviewData: {
        professionalId: null,
        establishmentId: null,
        rating: 0,
        tags: []
    }
};

// Initialize Supabase Client
const supabaseUrl = SUPABASE_URL;
const supabaseKey = SUPABASE_KEY;

// Simple Supabase API wrapper (no external SDK needed)
async function supabaseQuery(table, options = {}) {
    const { select = '*', where = '', order = '', limit = LIMITE_PAGINA, offset = 0 } = options;
    
    let url = `${supabaseUrl}/rest/v1/${table}?select=${select}`;
    
    if (where) url += `&${where}`;
    if (order) url += `&order=${order}`;
    if (limit) url += `&limit=${limit}`;
    if (offset) url += `&offset=${offset}`;
    
    try {
        const response = await fetch(url, {
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Supabase query error:', error);
        if (DEBUG_MODE) {
            showUserMessage(`Erro na consulta: ${error.message}`, 'error');
        }
        return [];
    }
}

async function supabaseInsert(table, data) {
    const url = `${supabaseUrl}/rest/v1/${table}`;
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorData}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Supabase insert error:', error);
        if (DEBUG_MODE) {
            showUserMessage(`Erro ao inserir: ${error.message}`, 'error');
        }
        return null;
    }
}

async function supabaseUpdate(table, id, data) {
    const url = `${supabaseUrl}/rest/v1/${table}?id=eq.${id}`;
    
    try {
        const response = await fetch(url, {
            method: 'PATCH',
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorData}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Supabase update error:', error);
        if (DEBUG_MODE) {
            showUserMessage(`Erro ao atualizar: ${error.message}`, 'error');
        }
        return null;
    }
}

async function supabaseDelete(table, id) {
    const url = `${supabaseUrl}/rest/v1/${table}?id=eq.${id}`;
    
    try {
        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return true;
    } catch (error) {
        console.error('Supabase delete error:', error);
        if (DEBUG_MODE) {
            showUserMessage(`Erro ao deletar: ${error.message}`, 'error');
        }
        return false;
    }
}

// Log initialization
console.log('🚀 Ranking Pro Config Loaded');
console.log('Supabase URL:', SUPABASE_URL);
console.log('Debug Mode:', DEBUG_MODE);
