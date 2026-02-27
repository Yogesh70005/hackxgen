// js/appointmentPriority.js
// AI Priority Scoring Engine for Doctor Appointments
// Combines: Condition Severity (keyword analysis + explicit dropdown) + FCFS ordering

// ── Condition Keyword Database ─────────────────────────────────────────────────
const CONDITION_KEYWORDS = {
    // CRITICAL (score 90-100) - Life threatening
    critical: {
        score: 95,
        keywords: [
            'chest pain', 'heart attack', 'cardiac arrest', 'stroke', 'seizure',
            'unconscious', 'unresponsive', 'not breathing', 'difficulty breathing',
            'severe chest', 'anaphylaxis', 'allergic reaction severe', 'hemorrhage',
            'heavy bleeding', 'choking', 'overdose', 'poisoning', 'trauma',
            'critical', 'emergency', 'life threatening', 'dying', 'collapsed',
            'paralysis', 'sudden paralysis', 'myocardial', 'infarction', 'pulmonary embolism',
            'blood clot', 'severe burn', 'head injury', 'spinal injury',
            'internal bleeding', 'suicidal', 'icu', 'coma'
        ]
    },
    // HIGH (score 70-89) - Serious, needs urgent attention
    high: {
        score: 78,
        keywords: [
            'fracture', 'broken bone', 'severe pain', 'high fever', 'fever 104',
            'fever 105', 'vomiting blood', 'blood in urine', 'blood in stool',
            'severe headache', 'migraine severe', 'abdominal pain severe',
            'difficulty swallowing', 'extreme fatigue', 'shortness of breath',
            'chest tightness', 'palpitations', 'irregular heartbeat', 'fainting',
            'dizziness severe', 'sudden vision loss', 'sudden hearing loss',
            'severe allergic', 'abscess', 'infection spreading', 'swollen severely',
            'cannot walk', 'limb pain', 'joint dislocation', 'appendix', 'gallstones',
            'kidney stone', 'severe back pain', 'nerve pain', 'hernia', 'acute'
        ]
    },
    // MEDIUM (score 40-69) - Moderate, should be seen soon
    medium: {
        score: 55,
        keywords: [
            'moderate pain', 'persistent cough', 'sore throat', 'earache',
            'mild fever', 'nausea', 'vomiting', 'diarrhea', 'constipation',
            'rash', 'skin infection', 'eye infection', 'conjunctivitis', 'pink eye',
            'urinary infection', 'uti', 'cold', 'flu', 'sinusitis', 'bronchitis',
            'asthma', 'wheezing', 'diabetes management', 'blood pressure', 'hypertension',
            'thyroid', 'weight loss', 'weight gain', 'fatigue', 'insomnia',
            'anxiety', 'depression', 'stress', 'back pain', 'neck pain',
            'knee pain', 'shoulder pain', 'muscle pain', 'joint pain moderate',
            'swelling', 'numbness', 'tingling', 'memory issues', 'confusion'
        ]
    },
    // LOW (score 0-39) - Routine / Non-urgent
    low: {
        score: 20,
        keywords: [
            'routine checkup', 'routine', 'checkup', 'follow-up', 'follow up',
            'general consultation', 'second opinion', 'vaccination', 'immunization',
            'prescription renewal', 'refill', 'lab results', 'test results',
            'annual physical', 'wellness visit', 'preventive care', 'health screening',
            'minor cut', 'small wound', 'bruise', 'mild discomfort', 'mild pain',
            'cosmetic', 'acne', 'skin tag', 'minor rash', 'seasonal allergy',
            'dental referral', 'opthalmology referral', 'nutrition advice'
        ]
    }
};

// Department urgency multipliers — some departments are inherently more urgent
const DEPT_URGENCY = {
    'Emergency': 1.4,
    'ICU': 1.35,
    'Cardiology': 1.2,
    'Neurology': 1.15,
    'Orthopedics': 1.05,
    'Pediatrics': 1.1,
    'General Ward': 1.0
};

// Explicit severity dropdown → base score
const SEVERITY_SCORES = {
    'critical': 95,
    'severe': 75,
    'moderate': 50,
    'mild': 20,
    'not_specified': 0
};

// Priority tier thresholds
const TIER_THRESHOLDS = {
    critical: 75,
    high: 50,
    medium: 25,
    low: 0
};

// ── Core Scoring Functions ─────────────────────────────────────────────────────

/**
 * Analyze reason text for medical keywords and return a severity score 0-100
 */
function scoreFromText(reasonText) {
    if (!reasonText) return 0;
    const text = reasonText.toLowerCase();

    let maxScore = 0;
    let matchCount = 0;

    for (const [tier, config] of Object.entries(CONDITION_KEYWORDS)) {
        for (const keyword of config.keywords) {
            if (text.includes(keyword)) {
                matchCount++;
                // Multiple matches in higher tier boost the score
                const boostedScore = config.score + Math.min(matchCount * 2, 10);
                maxScore = Math.max(maxScore, Math.min(boostedScore, 100));
            }
        }
    }

    return maxScore;
}

/**
 * Combine text analysis + explicit severity selection into a condition score
 */
function scoreCondition(reasonText, conditionSeverity) {
    const textScore = scoreFromText(reasonText);
    const explicitScore = SEVERITY_SCORES[conditionSeverity] || 0;

    // If explicit severity is set, weight it 60%
    // If only text, use text fully
    if (conditionSeverity && conditionSeverity !== 'not_specified') {
        return Math.round((textScore * 0.4) + (explicitScore * 0.6));
    }
    return textScore;
}

/**
 * Apply department multiplier to condition score
 */
function applyDeptMultiplier(score, department) {
    const mult = DEPT_URGENCY[department] || 1.0;
    return Math.min(Math.round(score * mult), 100);
}

/**
 * Assign priority tier from a numeric score
 */
function assignPriorityTier(score) {
    if (score >= TIER_THRESHOLDS.critical) return 'critical';
    if (score >= TIER_THRESHOLDS.high) return 'high';
    if (score >= TIER_THRESHOLDS.medium) return 'medium';
    return 'low';
}

/**
 * Compute FCFS rank bonus: earlier booking = higher score
 * Returns a value 0-30 (30% of final score weight)
 */
function computeFcfsBonus(appt, allAppts) {
    if (!allAppts || allAppts.length <= 1) return 15; // Middle if alone
    const sorted = [...allAppts].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    const rank = sorted.findIndex(a => a.id === appt.id);
    if (rank === -1) return 0;
    // Earlier rank → higher bonus (30 for first, 0 for last)
    const bonus = Math.round(((sorted.length - 1 - rank) / (sorted.length - 1)) * 30);
    return bonus;
}

/**
 * Full AI priority computation for a single appointment
 * Returns: { conditionScore, fcfsBonus, finalScore, priorityTier }
 */
function computeAppointmentPriority(appt, allAppts) {
    const rawConditionScore = scoreCondition(appt.reason || '', appt.conditionSeverity || 'not_specified');
    const conditionScore = applyDeptMultiplier(rawConditionScore, appt.department || '');

    // 70% condition + 30% FCFS (but FCFS only acts as tiebreaker for pending appointments)
    const fcfsBonus = computeFcfsBonus(appt, allAppts || [appt]);
    const finalScore = Math.round((conditionScore * 0.7) + fcfsBonus);

    return {
        conditionScore,
        fcfsBonus,
        finalScore: Math.min(finalScore, 100),
        priorityTier: assignPriorityTier(conditionScore) // tier determined by condition alone
    };
}

/**
 * Rank a list of appointments by priority (highest first)
 * Adds priorityScore and priorityTier to each appointment
 */
function rankAppointments(appointments) {
    if (!appointments || appointments.length === 0) return [];

    // Compute priority for each
    const scored = appointments.map(appt => {
        const priority = computeAppointmentPriority(appt, appointments);
        return {
            ...appt,
            priorityScore: priority.finalScore,
            priorityTier: appt.priorityTier || priority.priorityTier, // Preserve stored tier if available
            conditionScore: priority.conditionScore
        };
    });

    // Sort: highest score first; equal score = FCFS (earlier createdAt first)
    return scored.sort((a, b) => {
        if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
        return (a.createdAt || 0) - (b.createdAt || 0);
    });
}

/**
 * Compute and store priority metadata for a new appointment before saving
 */
function enrichAppointmentWithPriority(appt, allExistingAppts) {
    const allForCalc = [...(allExistingAppts || []), appt];
    const priority = computeAppointmentPriority(appt, allForCalc);
    return {
        ...appt,
        priorityScore: priority.finalScore,
        priorityTier: priority.priorityTier,
        conditionScore: priority.conditionScore
    };
}

// ── Priority Display Helpers ───────────────────────────────────────────────────

const PRIORITY_CONFIG = {
    critical: {
        label: 'Critical',
        emoji: '🔴',
        color: '#d32f2f',
        bg: 'rgba(211,47,47,0.12)',
        border: '#d32f2f',
        sortOrder: 0
    },
    high: {
        label: 'High',
        emoji: '🟠',
        color: '#e65100',
        bg: 'rgba(230,81,0,0.12)',
        border: '#e65100',
        sortOrder: 1
    },
    medium: {
        label: 'Medium',
        emoji: '🟡',
        color: '#f57f17',
        bg: 'rgba(245,127,23,0.12)',
        border: '#f57f17',
        sortOrder: 2
    },
    low: {
        label: 'Low',
        emoji: '🟢',
        color: '#2e7d32',
        bg: 'rgba(46,125,50,0.12)',
        border: '#2e7d32',
        sortOrder: 3
    }
};

function getPriorityConfig(tier) {
    return PRIORITY_CONFIG[tier] || PRIORITY_CONFIG.low;
}

function renderPriorityBadge(appt) {
    const tier = appt.priorityTier || 'low';
    const score = appt.priorityScore || 0;
    const cfg = getPriorityConfig(tier);
    return `<span class="ai-priority-badge priority-${tier}" 
        style="background:${cfg.bg}; color:${cfg.color}; border:1px solid ${cfg.border};"
        title="AI Priority Score: ${score}/100">
        ${cfg.emoji} ${cfg.label} <span class="priority-score">${score}</span>
    </span>`;
}

// Export to global scope
window.rankAppointments = rankAppointments;
window.enrichAppointmentWithPriority = enrichAppointmentWithPriority;
window.computeAppointmentPriority = computeAppointmentPriority;
window.assignPriorityTier = assignPriorityTier;
window.getPriorityConfig = getPriorityConfig;
window.renderPriorityBadge = renderPriorityBadge;
window.PRIORITY_CONFIG = PRIORITY_CONFIG;
window.scoreCondition = scoreCondition;
