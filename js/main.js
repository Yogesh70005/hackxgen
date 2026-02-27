// Main application JavaScript

// ─── Language Step Logic ──────────────────────────────────────────────────────

// Language display names used for the "back" label on step 2
const langLabels = { en: 'English', hi: 'हिंदी', mr: 'मराठी' };

/**
 * Called when a language card is clicked.
 * Highlights the selected card, applies translations immediately.
 */
function selectLanguage(lang) {
    // Highlight selected card
    document.querySelectorAll('.lang-card').forEach(el => el.classList.remove('active-lang'));
    const card = document.getElementById('lang-' + lang);
    if (card) card.classList.add('active-lang');

    // Apply language to the whole page
    setLanguage(lang);

    // Update back-button label on step 2
    const backLabel = document.getElementById('backLangLabel');
    if (backLabel) backLabel.textContent = langLabels[lang] || lang;
}

/**
 * Advance from Step 1 (language) → Step 2 (role).
 */
function goToRoleStep() {
    document.getElementById('langStep').classList.remove('active-step');
    document.getElementById('roleStep').classList.add('active-step');
}

/**
 * Go back from Step 2 (role) → Step 1 (language).
 */
function goToLangStep() {
    document.getElementById('roleStep').classList.remove('active-step');
    document.getElementById('langStep').classList.add('active-step');
}

// ─── Navigation ───────────────────────────────────────────────────────────────

// Navigation between pages
function navigateTo(page) {
    // Hide all containers
    document.getElementById('landingPage').style.display = 'none';
    document.getElementById('patientApp').style.display = 'none';
    document.getElementById('adminApp').style.display = 'none';

    // Show selected container
    if (page === 'landing') {
        document.getElementById('landingPage').style.display = 'flex';
        // Go back to role selection step (language already chosen)
        goToRoleStep();
    } else if (page === 'patient') {
        document.getElementById('patientApp').style.display = 'block';
        initPatientPortal();
    } else if (page === 'admin') {
        document.getElementById('adminApp').style.display = 'block';
        initAdminPortal();
    }

    // Always re-apply translations in case dynamic content was added
    applyTranslations();
}

// Initialize application on load
document.addEventListener('DOMContentLoaded', async function () {
    console.log('🏥 Hospital Management System Initializing...');

    // Restore previously selected language (if any) and highlight its card
    const savedLang = localStorage.getItem('selectedLang') || 'en';
    selectLanguage(savedLang);   // highlights card + applies translations

    // Always start at Step 1 (language selection) when the app loads
    document.getElementById('langStep').classList.add('active-step');
    document.getElementById('roleStep').classList.remove('active-step');

    // Show landing page
    document.getElementById('landingPage').style.display = 'flex';
    document.getElementById('patientApp').style.display = 'none';
    document.getElementById('adminApp').style.display = 'none';

    // Load data from server
    await initializeSampleData();

    console.log('✅ Data loaded from server:', {
        beds: hospitalData.beds.length,
        queue: hospitalData.opdQueue.length,
        appointments: hospitalData.appointments.length
    });
});

// Export navigate function for global use
window.navigateTo = navigateTo;
window.selectLanguage = selectLanguage;
window.goToRoleStep = goToRoleStep;
window.goToLangStep = goToLangStep;

// PWA Support - Service Worker Registration (Optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable PWA
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('Service Worker registration failed'));
    });
}

// Handle online/offline status
window.addEventListener('online', () => {
    console.log('Application is online');
    // You can show a notification or update UI
});

window.addEventListener('offline', () => {
    console.log('Application is offline');
    // You can show a notification that data is cached
});

// Utility functions

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Format time
function formatTime(timeString) {
    return timeString;
}

// Get time ago
function getTimeAgo(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
        return `${minutes} min ago`;
    } else if (hours < 24) {
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
        return `${days} day${days > 1 ? 's' : ''} ago`;
    }
}

// Export utility functions
window.formatDate = formatDate;
window.formatTime = formatTime;
window.getTimeAgo = getTimeAgo;

// Debug functions (remove in production)
window.clearAllData = function () {
    if (confirm('This will clear all data. Are you sure?')) {
        localStorage.clear();
        location.reload();
    }
};

window.resetSampleData = function () {
    if (confirm('This will reset all data to sample values. Are you sure?')) {
        localStorage.removeItem('hospitalData');
        location.reload();
    }
};

// Console helpers
console.log('%c🏥 Hospital Management System', 'color: #2196F3; font-size: 20px; font-weight: bold;');
console.log('%cDebug Commands:', 'color: #4CAF50; font-weight: bold;');
console.log('- clearAllData() : Clear all stored data');
console.log('- resetSampleData() : Reset to sample data');
console.log('- hospitalData : View current data');
console.log('- movingAverage.getAllDepartmentWaitTimes() : View wait times');
