// Internationalization (i18n) Module
// Supports: English (en), Hindi (hi), Marathi (mr)

const translations = {
    en: {
        // Landing / Language step
        "lang.title": "Hospital Management System",
        "lang.subtitle": "Real-time Queue & Bed Management",
        "lang.choose_lang": "Choose Your Language",
        "lang.next": "Next →",

        // Role selection step
        "role.choose_role": "Select Your Role",
        "role.patient_title": "Patient Portal",
        "role.patient_sub": "Check availability & book appointments",
        "role.admin_title": "Admin Portal",
        "role.admin_sub": "Manage beds, queues & appointments",

        // Features
        "feat.beds": "Real-time Bed Availability",
        "feat.opd": "Live OPD Wait Times",
        "feat.appointments": "Online Appointments",

        // Patient portal
        "patient.header": "Patient Portal",
        "patient.nav_beds": "Beds",
        "patient.nav_opd": "OPD",
        "patient.nav_book": "Book",
        "patient.beds_title": "Real-Time Bed Availability",
        "patient.opd_title": "OPD Wait Times",
        "patient.opd_info": "Wait times calculated using real-time moving average algorithm based on last 5 patients",
        "patient.book_title": "Book Appointment",
        "patient.full_name": "Full Name",
        "patient.full_name_ph": "Enter your name",
        "patient.phone": "Phone Number",
        "patient.phone_ph": "Enter your phone number",
        "patient.department": "Department",
        "patient.dept_select": "Select Department",
        "patient.dept_general": "General Ward",
        "patient.dept_cardiology": "Cardiology",
        "patient.dept_ortho": "Orthopedics",
        "patient.dept_pediatrics": "Pediatrics",
        "patient.dept_neuro": "Neurology",
        "patient.pref_date": "Preferred Date",
        "patient.pref_time": "Preferred Time",
        "patient.time_select": "Select Time Slot",
        "patient.reason": "Reason for Visit",
        "patient.reason_ph": "Brief description of your concern",
        "patient.book_btn": "Book Appointment",
        "patient.success_title": "Appointment Booked!",
        "patient.success_msg": "Your appointment has been submitted. You'll receive confirmation shortly.",

        // Admin portal
        "admin.header": "Admin Portal",
        "admin.nav_dashboard": "Dashboard",
        "admin.nav_beds": "Beds",
        "admin.nav_opd": "OPD Queue",
        "admin.nav_appts": "Appointments",
        "admin.dashboard_title": "Analytics Dashboard",
        "admin.avail_beds": "Available Beds",
        "admin.patients_queue": "Patients in Queue",
        "admin.today_appts": "Today's Appointments",
        "admin.avg_wait": "Avg Wait Time",
        "admin.bed_util": "🏥 Bed Utilization by Department",
        "admin.bed_util_sub": "Live breakdown of available, occupied & maintenance beds per department",
        "admin.bed_mgmt_title": "Bed Management",
        "admin.add_bed": "+ Add Bed",
        "admin.opd_title": "OPD Queue Management",
        "admin.add_patient": "+ Add Patient to Queue",
        "admin.opd_info": "Moving average algorithm automatically calculates wait times based on the last 5 patients' completion times",
        "admin.appt_title": "Appointment Management",
        "admin.filter_all": "All",
        "admin.filter_pending": "Pending",
        "admin.filter_confirmed": "Confirmed",
        "admin.filter_completed": "Completed",

        // Modals
        "modal.add_bed_title": "Add New Bed",
        "modal.dept": "Department",
        "modal.dept_select": "Select Department",
        "modal.dept_emergency": "Emergency",
        "modal.dept_general": "General Ward",
        "modal.dept_icu": "ICU",
        "modal.dept_cardiology": "Cardiology",
        "modal.dept_ortho": "Orthopedics",
        "modal.dept_pediatrics": "Pediatrics",
        "modal.bed_number": "Bed Number",
        "modal.bed_number_ph": "e.g., B101",
        "modal.status": "Status",
        "modal.status_available": "Available",
        "modal.status_occupied": "Occupied",
        "modal.status_maintenance": "Maintenance",
        "modal.add_bed_btn": "Add Bed",
        "modal.add_patient_title": "Add Patient to Queue",
        "modal.patient_name": "Patient Name",
        "modal.priority": "Priority",
        "modal.priority_normal": "Normal",
        "modal.priority_urgent": "Urgent",
        "modal.add_queue_btn": "Add to Queue",
    },

    hi: {
        // Landing / Language step
        "lang.title": "अस्पताल प्रबंधन प्रणाली",
        "lang.subtitle": "रियल-टाइम कतार और बेड प्रबंधन",
        "lang.choose_lang": "अपनी भाषा चुनें",
        "lang.next": "अगला →",

        // Role selection step
        "role.choose_role": "अपनी भूमिका चुनें",
        "role.patient_title": "मरीज़ पोर्टल",
        "role.patient_sub": "उपलब्धता जांचें और अपॉइंटमेंट बुक करें",
        "role.admin_title": "प्रशासक पोर्टल",
        "role.admin_sub": "बेड, कतार और अपॉइंटमेंट प्रबंधित करें",

        // Features
        "feat.beds": "रियल-टाइम बेड उपलब्धता",
        "feat.opd": "लाइव OPD प्रतीक्षा समय",
        "feat.appointments": "ऑनलाइन अपॉइंटमेंट",

        // Patient portal
        "patient.header": "मरीज़ पोर्टल",
        "patient.nav_beds": "बेड",
        "patient.nav_opd": "OPD",
        "patient.nav_book": "बुक",
        "patient.beds_title": "रियल-टाइम बेड उपलब्धता",
        "patient.opd_title": "OPD प्रतीक्षा समय",
        "patient.opd_info": "प्रतीक्षा समय अंतिम 5 मरीज़ों के आधार पर रियल-टाइम मूविंग एवरेज एल्गोरिदम से गणना की जाती है",
        "patient.book_title": "अपॉइंटमेंट बुक करें",
        "patient.full_name": "पूरा नाम",
        "patient.full_name_ph": "अपना नाम दर्ज करें",
        "patient.phone": "फ़ोन नंबर",
        "patient.phone_ph": "अपना फ़ोन नंबर दर्ज करें",
        "patient.department": "विभाग",
        "patient.dept_select": "विभाग चुनें",
        "patient.dept_general": "सामान्य वार्ड",
        "patient.dept_cardiology": "हृदय रोग",
        "patient.dept_ortho": "हड्डी रोग",
        "patient.dept_pediatrics": "बाल रोग",
        "patient.dept_neuro": "तंत्रिका विज्ञान",
        "patient.pref_date": "पसंदीदा तारीख",
        "patient.pref_time": "पसंदीदा समय",
        "patient.time_select": "समय स्लॉट चुनें",
        "patient.reason": "यात्रा का कारण",
        "patient.reason_ph": "अपनी समस्या का संक्षिप्त विवरण",
        "patient.book_btn": "अपॉइंटमेंट बुक करें",
        "patient.success_title": "अपॉइंटमेंट बुक हो गई!",
        "patient.success_msg": "आपकी अपॉइंटमेंट सबमिट हो गई है। जल्द ही पुष्टि मिलेगी।",

        // Admin portal
        "admin.header": "प्रशासक पोर्टल",
        "admin.nav_dashboard": "डैशबोर्ड",
        "admin.nav_beds": "बेड",
        "admin.nav_opd": "OPD कतार",
        "admin.nav_appts": "अपॉइंटमेंट",
        "admin.dashboard_title": "एनालिटिक्स डैशबोर्ड",
        "admin.avail_beds": "उपलब्ध बेड",
        "admin.patients_queue": "कतार में मरीज़",
        "admin.today_appts": "आज की अपॉइंटमेंट",
        "admin.avg_wait": "औसत प्रतीक्षा समय",
        "admin.bed_util": "🏥 विभाग अनुसार बेड उपयोग",
        "admin.bed_util_sub": "प्रति विभाग उपलब्ध, अधिकृत और रखरखाव बेड का लाइव विवरण",
        "admin.bed_mgmt_title": "बेड प्रबंधन",
        "admin.add_bed": "+ बेड जोड़ें",
        "admin.opd_title": "OPD कतार प्रबंधन",
        "admin.add_patient": "+ मरीज़ को कतार में जोड़ें",
        "admin.opd_info": "मूविंग एवरेज एल्गोरिदम स्वचालित रूप से अंतिम 5 मरीज़ों के आधार पर प्रतीक्षा समय की गणना करता है",
        "admin.appt_title": "अपॉइंटमेंट प्रबंधन",
        "admin.filter_all": "सभी",
        "admin.filter_pending": "लंबित",
        "admin.filter_confirmed": "पुष्टि",
        "admin.filter_completed": "पूर्ण",

        // Modals
        "modal.add_bed_title": "नया बेड जोड़ें",
        "modal.dept": "विभाग",
        "modal.dept_select": "विभाग चुनें",
        "modal.dept_emergency": "आपातकाल",
        "modal.dept_general": "सामान्य वार्ड",
        "modal.dept_icu": "ICU",
        "modal.dept_cardiology": "हृदय रोग",
        "modal.dept_ortho": "हड्डी रोग",
        "modal.dept_pediatrics": "बाल रोग",
        "modal.bed_number": "बेड नंबर",
        "modal.bed_number_ph": "जैसे, B101",
        "modal.status": "स्थिति",
        "modal.status_available": "उपलब्ध",
        "modal.status_occupied": "अधिकृत",
        "modal.status_maintenance": "रखरखाव",
        "modal.add_bed_btn": "बेड जोड़ें",
        "modal.add_patient_title": "मरीज़ को कतार में जोड़ें",
        "modal.patient_name": "मरीज़ का नाम",
        "modal.priority": "प्राथमिकता",
        "modal.priority_normal": "सामान्य",
        "modal.priority_urgent": "अत्यावश्यक",
        "modal.add_queue_btn": "कतार में जोड़ें",
    },

    mr: {
        // Landing / Language step
        "lang.title": "रुग्णालय व्यवस्थापन प्रणाली",
        "lang.subtitle": "रिअल-टाइम रांग आणि बेड व्यवस्थापन",
        "lang.choose_lang": "आपली भाषा निवडा",
        "lang.next": "पुढे →",

        // Role selection step
        "role.choose_role": "आपली भूमिका निवडा",
        "role.patient_title": "रुग्ण पोर्टल",
        "role.patient_sub": "उपलब्धता तपासा आणि भेट नोंदवा",
        "role.admin_title": "प्रशासक पोर्टल",
        "role.admin_sub": "बेड, रांग आणि भेटी व्यवस्थापित करा",

        // Features
        "feat.beds": "रिअल-टाइम बेड उपलब्धता",
        "feat.opd": "थेट OPD प्रतीक्षा वेळ",
        "feat.appointments": "ऑनलाइन भेटी",

        // Patient portal
        "patient.header": "रुग्ण पोर्टल",
        "patient.nav_beds": "बेड",
        "patient.nav_opd": "OPD",
        "patient.nav_book": "बुक",
        "patient.beds_title": "रिअल-टाइम बेड उपलब्धता",
        "patient.opd_title": "OPD प्रतीक्षा वेळ",
        "patient.opd_info": "प्रतीक्षा वेळ शेवटच्या 5 रुग्णांवर आधारित रिअल-टाइम मूविंग अ‍ॅव्हरेज अल्गोरिदमद्वारे मोजला जातो",
        "patient.book_title": "भेट नोंदवा",
        "patient.full_name": "पूर्ण नाव",
        "patient.full_name_ph": "आपले नाव टाका",
        "patient.phone": "फोन नंबर",
        "patient.phone_ph": "आपला फोन नंबर टाका",
        "patient.department": "विभाग",
        "patient.dept_select": "विभाग निवडा",
        "patient.dept_general": "सर्वसाधारण वार्ड",
        "patient.dept_cardiology": "हृदयरोग",
        "patient.dept_ortho": "अस्थिरोग",
        "patient.dept_pediatrics": "बालरोग",
        "patient.dept_neuro": "मज्जातंतू विज्ञान",
        "patient.pref_date": "पसंतीची तारीख",
        "patient.pref_time": "पसंतीचा वेळ",
        "patient.time_select": "वेळ स्लॉट निवडा",
        "patient.reason": "भेटीचे कारण",
        "patient.reason_ph": "आपल्या समस्येचे थोडक्यात वर्णन",
        "patient.book_btn": "भेट नोंदवा",
        "patient.success_title": "भेट नोंदवली!",
        "patient.success_msg": "आपली भेट सादर केली गेली आहे. लवकरच पुष्टी मिळेल.",

        // Admin portal
        "admin.header": "प्रशासक पोर्टल",
        "admin.nav_dashboard": "डॅशबोर्ड",
        "admin.nav_beds": "बेड",
        "admin.nav_opd": "OPD रांग",
        "admin.nav_appts": "भेटी",
        "admin.dashboard_title": "विश्लेषण डॅशबोर्ड",
        "admin.avail_beds": "उपलब्ध बेड",
        "admin.patients_queue": "रांगेतील रुग्ण",
        "admin.today_appts": "आजच्या भेटी",
        "admin.avg_wait": "सरासरी प्रतीक्षा वेळ",
        "admin.bed_util": "🏥 विभागानुसार बेड वापर",
        "admin.bed_util_sub": "प्रति विभाग उपलब्ध, व्यापलेले आणि देखभाल बेडचे थेट विवरण",
        "admin.bed_mgmt_title": "बेड व्यवस्थापन",
        "admin.add_bed": "+ बेड जोडा",
        "admin.opd_title": "OPD रांग व्यवस्थापन",
        "admin.add_patient": "+ रुग्णाला रांगेत जोडा",
        "admin.opd_info": "मूविंग अ‍ॅव्हरेज अल्गोरिदम शेवटच्या 5 रुग्णांच्या आधारे स्वयंचलितपणे प्रतीक्षा वेळ मोजतो",
        "admin.appt_title": "भेट व्यवस्थापन",
        "admin.filter_all": "सर्व",
        "admin.filter_pending": "प्रलंबित",
        "admin.filter_confirmed": "पुष्टी",
        "admin.filter_completed": "पूर्ण",

        // Modals
        "modal.add_bed_title": "नवीन बेड जोडा",
        "modal.dept": "विभाग",
        "modal.dept_select": "विभाग निवडा",
        "modal.dept_emergency": "आपत्कालीन",
        "modal.dept_general": "सर्वसाधारण वार्ड",
        "modal.dept_icu": "ICU",
        "modal.dept_cardiology": "हृदयरोग",
        "modal.dept_ortho": "अस्थिरोग",
        "modal.dept_pediatrics": "बालरोग",
        "modal.bed_number": "बेड नंबर",
        "modal.bed_number_ph": "उदा., B101",
        "modal.status": "स्थिती",
        "modal.status_available": "उपलब्ध",
        "modal.status_occupied": "व्यापलेले",
        "modal.status_maintenance": "देखभाल",
        "modal.add_bed_btn": "बेड जोडा",
        "modal.add_patient_title": "रुग्णाला रांगेत जोडा",
        "modal.patient_name": "रुग्णाचे नाव",
        "modal.priority": "प्राधान्य",
        "modal.priority_normal": "सामान्य",
        "modal.priority_urgent": "तातडीचे",
        "modal.add_queue_btn": "रांगेत जोडा",
    }
};

// Current active language
let currentLang = 'en';

/**
 * Set active language and update all i18n elements on the page.
 * @param {string} lang - 'en', 'hi', or 'mr'
 */
function setLanguage(lang) {
    if (!translations[lang]) return;
    currentLang = lang;
    localStorage.setItem('selectedLang', lang);
    applyTranslations();
}

/**
 * Apply translations to all elements that have a data-i18n attribute.
 */
function applyTranslations() {
    const t = translations[currentLang];
    if (!t) return;

    // Text content
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key] !== undefined) el.textContent = t[key];
    });

    // Placeholder attributes
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const key = el.getAttribute('data-i18n-ph');
        if (t[key] !== undefined) el.placeholder = t[key];
    });
}

/**
 * Get a translated string by key.
 * @param {string} key
 * @returns {string}
 */
function t(key) {
    return (translations[currentLang] && translations[currentLang][key]) || key;
}

// Restore language from localStorage on load
(function () {
    const saved = localStorage.getItem('selectedLang');
    if (saved && translations[saved]) {
        currentLang = saved;
    }
})();

// Export
window.setLanguage = setLanguage;
window.applyTranslations = applyTranslations;
window.t = t;
window.currentLang = currentLang;
