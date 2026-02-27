// js/api.js - API Client
// Talks to backend server for all data operations.

const API_BASE = 'http://localhost:3000/api';

// Helper: make a fetch request and return JSON
async function apiRequest(url, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(url, options);
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error: ${response.status}`);
    }
    return response.json();
}

// ============================================================
// HOSPITALS API
// ============================================================
const HospitalsAPI = {
    getAll: () => apiRequest(`${API_BASE}/hospitals`),
    add: (name, address, phone, department) =>
        apiRequest(`${API_BASE}/hospitals`, 'POST', { name, address, phone, department }),
    update: (id, name, address, phone) =>
        apiRequest(`${API_BASE}/hospitals/${id}`, 'PUT', { name, address, phone }),
    delete: (id) =>
        apiRequest(`${API_BASE}/hospitals/${id}`, 'DELETE'),
};

// ============================================================
// BEDS API
// ============================================================
const BedsAPI = {
    getAll: (hospitalId) => apiRequest(`${API_BASE}/beds${hospitalId ? '?hospital_id=' + hospitalId : ''}`),
    add: (department, bedNumber, status, bedType, hospitalId) =>
        apiRequest(`${API_BASE}/beds`, 'POST', { department, bedNumber, status, bedType, hospitalId }),
    updateStatus: (id, status) =>
        apiRequest(`${API_BASE}/beds/${id}`, 'PUT', { status }),
    updateWaitTimes: (id, generalWaitTime, currentWaitTime) =>
        apiRequest(`${API_BASE}/beds/${id}`, 'PUT', { generalWaitTime, currentWaitTime }),
    delete: (id) =>
        apiRequest(`${API_BASE}/beds/${id}`, 'DELETE'),
};

// ============================================================
// OPD QUEUE API
// ============================================================
const QueueAPI = {
    getAll: () => apiRequest(`${API_BASE}/queue`),
    add: (patientName, department, priority) =>
        apiRequest(`${API_BASE}/queue`, 'POST', { patientName, department, priority }),
    complete: (id) =>
        apiRequest(`${API_BASE}/queue/${id}`, 'PUT', { status: 'completed', completionTime: Date.now() }),
    remove: (id) =>
        apiRequest(`${API_BASE}/queue/${id}`, 'DELETE'),
};

// ============================================================
// APPOINTMENTS API
// ============================================================
const AppointmentsAPI = {
    getAll: (status = 'all') => apiRequest(`${API_BASE}/appointments${status !== 'all' ? '?status=' + status : ''}`),
    add: (data) => apiRequest(`${API_BASE}/appointments`, 'POST', data),
    updateStatus: (id, status) =>
        apiRequest(`${API_BASE}/appointments/${id}`, 'PUT', { status }),
};

// ============================================================
// STATS API
// ============================================================
const StatsAPI = {
    get: () => apiRequest(`${API_BASE}/stats`),
    getCompletionTimes: () => apiRequest(`${API_BASE}/stats/completion-times`),
};
