// js/data.js - Data Layer (uses backend API)
// All existing functions preserved + new hospital/wait-time features added.

// In-memory cache - synced from server on load
const hospitalData = {
    departments: [
        { id: 1, name: 'Emergency', icon: 'fa-ambulance', color: '#f44336' },
        { id: 2, name: 'General Ward', icon: 'fa-procedures', color: '#2196F3' },
        { id: 3, name: 'ICU', icon: 'fa-lungs', color: '#9C27B0' },
        { id: 4, name: 'Cardiology', icon: 'fa-stethoscope', color: '#E91E63' },
        { id: 5, name: 'Orthopedics', icon: 'fa-bone', color: '#FF9800' },
        { id: 6, name: 'Pediatrics', icon: 'fa-baby', color: '#4CAF50' },
        { id: 7, name: 'Neurology', icon: 'fa-brain', color: '#00BCD4' }
    ],
    hospitals: [],
    beds: [],
    opdQueue: [],
    appointments: [],
    completionTimes: {},
    // Doctor list (static, pre-seeded for hackathon demo)
    doctors: [
        { id: 1, name: 'Dr. Priya Sharma', specialty: 'Cardiologist', department: 'Cardiology', hospitalName: 'City General Hospital', experience: '12 yrs', available: true, slots: ['09:00', '10:00', '14:00', '15:00'] },
        { id: 2, name: 'Dr. Rahul Mehta', specialty: 'Orthopedic Surgeon', department: 'Orthopedics', hospitalName: 'City General Hospital', experience: '9 yrs', available: true, slots: ['10:00', '11:00', '15:00', '16:00'] },
        { id: 3, name: 'Dr. Anjali Verma', specialty: 'Pediatrician', department: 'Pediatrics', hospitalName: 'Sunrise Medical Center', experience: '7 yrs', available: true, slots: ['09:00', '11:00', '14:00'] },
        { id: 4, name: 'Dr. Suresh Kumar', specialty: 'Neurologist', department: 'Neurology', hospitalName: 'Sunrise Medical Center', experience: '15 yrs', available: false, slots: [] },
        { id: 5, name: 'Dr. Meena Patel', specialty: 'General Physician', department: 'General Ward', hospitalName: 'City General Hospital', experience: '5 yrs', available: true, slots: ['09:00', '10:00', '11:00', '12:00'] },
        { id: 6, name: 'Dr. Vikram Singh', specialty: 'Emergency Specialist', department: 'Emergency', hospitalName: 'Metro Hospital', experience: '10 yrs', available: true, slots: ['09:00', '14:00', '16:00'] },
        { id: 7, name: 'Dr. Sunita Rao', specialty: 'Intensivist (ICU)', department: 'ICU', hospitalName: 'Metro Hospital', experience: '11 yrs', available: true, slots: ['10:00', '12:00', '15:00'] },
        { id: 8, name: 'Dr. Anil Joshi', specialty: 'Cardiologist', department: 'Cardiology', hospitalName: 'Sunrise Medical Center', experience: '8 yrs', available: true, slots: ['11:00', '12:00', '16:00'] },
    ],
    // Doctor appointments stored in localStorage
    doctorAppointments: [],
};


// ============================================================
// INIT: Load all data from server into memory
// ============================================================
async function initializeSampleData() {
    try {
        const [hospitals, beds, queue, appointments, completionTimes] = await Promise.all([
            HospitalsAPI.getAll(),
            BedsAPI.getAll(),
            QueueAPI.getAll(),
            AppointmentsAPI.getAll(),
            StatsAPI.getCompletionTimes()
        ]);

        hospitalData.hospitals = hospitals.map(mapHospital);
        hospitalData.beds = beds.map(mapBed);
        hospitalData.opdQueue = queue.map(mapQueuePatient);
        hospitalData.appointments = appointments.map(mapAppointment);
        hospitalData.completionTimes = completionTimes;

        console.log('✅ Data loaded from server successfully');
    } catch (err) {
        console.error('❌ Could not connect to server:', err.message);
        alert('⚠️ Cannot connect to server!\n\nMake sure you ran:\n  node server.js\n\nin your project folder.\n\nServer should be running at http://localhost:3000');
    }
}

// ============================================================
// DATA MAPPERS (server → frontend format)
// ============================================================
function mapHospital(h) {
    return {
        id: h.id,
        name: h.name,
        address: h.address,
        phone: h.phone,
        bedCounts: h.bedCounts || { available: 0, occupied: 0, maintenance: 0, occupied_with_wait: 0, total: 0 }
    };
}

function mapBed(b) {
    return {
        id: b.id,
        hospitalId: b.hospital_id,
        hospitalName: b.hospital_name || '',
        department: b.department,
        bedNumber: b.bed_number,
        bedType: b.bed_type || 'general',
        status: b.status,
        generalWaitTime: b.general_wait_time !== undefined ? b.general_wait_time : null,
        currentWaitTime: b.current_wait_time !== undefined ? b.current_wait_time : null,
    };
}

function mapQueuePatient(p) {
    return {
        id: p.id,
        queueNumber: p.queue_number,
        patientName: p.patient_name,
        department: p.department,
        priority: p.priority,
        checkInTime: parseInt(p.check_in_time),
        status: p.status,
        completionTime: p.completion_time ? parseInt(p.completion_time) : null
    };
}

function mapAppointment(a) {
    return {
        id: a.id,
        appointmentNumber: a.appointment_number,
        patientName: a.patient_name,
        phone: a.phone,
        address: a.address || '',
        aadhar: a.aadhar || '',
        emergencyContact: a.emergency_contact || '',
        emergencyPhone: a.emergency_phone || '',
        department: a.department,
        date: a.appointment_date ? a.appointment_date.split('T')[0] : a.date,
        time: a.appointment_time || a.time,
        reason: a.reason,
        status: a.status,
        createdAt: a.created_at ? new Date(a.created_at).getTime() : Date.now()
    };
}

// ============================================================
// HOSPITAL FUNCTIONS
// ============================================================
async function addHospital(name, address, phone, department) {
    const newHosp = await HospitalsAPI.add(name, address, phone, department);
    const mapped = mapHospital(newHosp);
    hospitalData.hospitals.push(mapped);
    // Refresh beds
    const beds = await BedsAPI.getAll();
    hospitalData.beds = beds.map(mapBed);
    return mapped;
}

async function deleteHospital(hospId) {
    await HospitalsAPI.delete(hospId);
    hospitalData.hospitals = hospitalData.hospitals.filter(h => h.id !== hospId);
    hospitalData.beds = hospitalData.beds.filter(b => b.hospitalId !== hospId);
    return true;
}

async function updateHospital(hospId, name, address, phone) {
    const updated = await HospitalsAPI.update(hospId, name, address, phone);
    const hosp = hospitalData.hospitals.find(h => h.id === hospId);
    if (hosp) { hosp.name = updated.name; hosp.address = updated.address; hosp.phone = updated.phone; }
    return updated;
}

// ============================================================
// BED FUNCTIONS
// ============================================================
function getBedStats(department, hospitalId) {
    let deptBeds = hospitalData.beds.filter(b => b.department === department);
    if (hospitalId) deptBeds = deptBeds.filter(b => b.hospitalId === hospitalId);
    return {
        total: deptBeds.length,
        available: deptBeds.filter(b => b.status === 'available').length,
        occupied: deptBeds.filter(b => b.status === 'occupied').length,
        maintenance: deptBeds.filter(b => b.status === 'maintenance').length,
        occupiedWithWait: deptBeds.filter(b => b.status === 'occupied_with_wait').length,
    };
}

// Get department average wait time from current_wait_time of occupied beds
function getDeptAvgWaitTime(department, hospitalId) {
    let deptBeds = hospitalData.beds.filter(b =>
        b.department === department &&
        b.currentWaitTime !== null &&
        b.currentWaitTime > 0
    );
    if (hospitalId) deptBeds = deptBeds.filter(b => b.hospitalId === hospitalId);
    if (deptBeds.length === 0) return null;
    const sum = deptBeds.reduce((acc, b) => acc + b.currentWaitTime, 0);
    return Math.round(sum / deptBeds.length);
}

async function addBed(department, bedNumber, status, bedType, hospitalId) {
    const newBed = await BedsAPI.add(department, bedNumber, status, bedType, hospitalId);
    const mapped = mapBed(newBed);
    hospitalData.beds.push(mapped);
    return mapped;
}

async function updateBedStatus(bedId, newStatus) {
    await BedsAPI.updateStatus(bedId, newStatus);
    const bed = hospitalData.beds.find(b => b.id === bedId);
    if (bed) bed.status = newStatus;
    return true;
}

async function updateBedWaitTimes(bedId, generalWaitTime, currentWaitTime) {
    await BedsAPI.updateWaitTimes(bedId, generalWaitTime, currentWaitTime);
    const bed = hospitalData.beds.find(b => b.id === bedId);
    if (bed) {
        bed.generalWaitTime = generalWaitTime;
        bed.currentWaitTime = currentWaitTime;
    }
    return true;
}

async function deleteBed(bedId) {
    await BedsAPI.delete(bedId);
    const index = hospitalData.beds.findIndex(b => b.id === bedId);
    if (index !== -1) hospitalData.beds.splice(index, 1);
    return true;
}

// ============================================================
// OPD QUEUE FUNCTIONS
// ============================================================
function getOpdQueue(department) {
    return hospitalData.opdQueue.filter(
        q => q.department === department && q.status === 'waiting'
    );
}

async function addToQueue(patientName, department, priority = 'normal') {
    const newPatient = await QueueAPI.add(patientName, department, priority);
    const mapped = mapQueuePatient(newPatient);
    hospitalData.opdQueue.push(mapped);
    return mapped;
}

async function completeConsultation(patientId) {
    await QueueAPI.complete(patientId);
    const patient = hospitalData.opdQueue.find(p => p.id === patientId);
    if (patient) {
        patient.status = 'completed';
        patient.completionTime = Date.now();
        const dept = patient.department;
        if (!hospitalData.completionTimes[dept]) hospitalData.completionTimes[dept] = [];
        const timeSpent = Math.floor((Date.now() - patient.checkInTime) / 60000);
        hospitalData.completionTimes[dept].unshift(timeSpent);
        if (hospitalData.completionTimes[dept].length > 5) hospitalData.completionTimes[dept].pop();
    }
    return true;
}

async function removeFromQueue(patientId) {
    await QueueAPI.remove(patientId);
    const index = hospitalData.opdQueue.findIndex(p => p.id === patientId);
    if (index !== -1) hospitalData.opdQueue.splice(index, 1);
    return true;
}

// ============================================================
// APPOINTMENT FUNCTIONS
// ============================================================
async function addAppointment(data) {
    const newApt = await AppointmentsAPI.add({
        patientName: data.patientName,
        phone: data.phone,
        department: data.department,
        date: data.date,
        time: data.time,
        reason: data.reason || ''
    });
    const mapped = mapAppointment(newApt);
    hospitalData.appointments.push(mapped);
    return mapped;
}

async function updateAppointmentStatus(appointmentId, newStatus) {
    await AppointmentsAPI.updateStatus(appointmentId, newStatus);
    const apt = hospitalData.appointments.find(a => a.id === appointmentId);
    if (apt) apt.status = newStatus;
    return true;
}

function getAppointmentsByStatus(status) {
    if (status === 'all') return hospitalData.appointments;
    return hospitalData.appointments.filter(a => a.status === status);
}

function getTodayAppointments() {
    const today = new Date().toISOString().split('T')[0];
    return hospitalData.appointments.filter(a => a.date === today);
}

// ============================================================
// DASHBOARD STATS
// ============================================================
function getDashboardStats() {
    const totalBeds = hospitalData.beds.length;
    const availableBeds = hospitalData.beds.filter(b => b.status === 'available').length;
    const patientsInQueue = hospitalData.opdQueue.filter(q => q.status === 'waiting').length;
    const todayAppointments = getTodayAppointments().length;

    // Avg wait time calculated from current_wait_time of occupied beds (manual, set by admin)
    const occupiedBeds = hospitalData.beds.filter(
        b => b.currentWaitTime !== null && b.currentWaitTime > 0
    );
    const avgWaitTime = occupiedBeds.length > 0
        ? Math.round(occupiedBeds.reduce((sum, b) => sum + b.currentWaitTime, 0) / occupiedBeds.length)
        : 0;

    return { totalBeds, availableBeds, patientsInQueue, todayAppointments, avgWaitTime };
}

// ============================================================
// CHART DATA
// ============================================================
function getBedUtilizationData() {
    const mainDepts = ['Emergency', 'General Ward', 'ICU', 'Cardiology', 'Orthopedics', 'Pediatrics'];
    const data = { labels: [], available: [], occupied: [] };
    mainDepts.forEach(dept => {
        const stats = getBedStats(dept);
        data.labels.push(dept);
        data.available.push(stats.available);
        data.occupied.push(stats.occupied + stats.occupiedWithWait);
    });
    return data;
}

function getPatientFlowData() {
    const hours = [];
    const patients = [];
    const hourlyCounts = {};
    hospitalData.opdQueue.forEach(p => {
        if (p.checkInTime) {
            const hour = new Date(p.checkInTime).getHours();
            if (hour >= 8 && hour <= 17) {
                hourlyCounts[hour] = (hourlyCounts[hour] || 0) + 1;
            }
        }
    });
    for (let i = 8; i <= 17; i++) {
        hours.push(`${i}:00`);
        patients.push(hourlyCounts[i] || 0);
    }
    return { hours, patients };
}

// ============================================================
// LEGACY: saveData() no-op
// ============================================================
function saveData() {
    // Data is saved to PostgreSQL via API - nothing needed here
}

// ============================================================
// DOCTOR APPOINTMENTS (localStorage-based for hackathon demo)
// ============================================================
function loadDoctorAppointments() {
    try {
        const stored = localStorage.getItem('doctorAppointments');
        let appts = stored ? JSON.parse(stored) : [];
        // Back-fill AI priority for legacy entries without a priorityScore
        if (typeof enrichAppointmentWithPriority === 'function') {
            appts = appts.map(a => {
                if (a.priorityScore === undefined) {
                    return enrichAppointmentWithPriority(a, appts);
                }
                return a;
            });
        }
        hospitalData.doctorAppointments = appts;
    } catch (e) {
        hospitalData.doctorAppointments = [];
    }
}

function saveDoctorAppointments() {
    localStorage.setItem('doctorAppointments', JSON.stringify(hospitalData.doctorAppointments));
}

function addDoctorAppointment(doctorId, doctorName, department, date, time, reason, patientName, patientPhone, conditionSeverity) {
    const id = Date.now();
    let appt = {
        id,
        doctorId,
        doctorName,
        department,
        date,
        time,
        reason: reason || '',
        conditionSeverity: conditionSeverity || 'not_specified',
        patientName,
        patientPhone,
        status: 'pending',
        createdAt: id
    };
    // AI priority enrichment (engine must be loaded before data.js in HTML)
    if (typeof enrichAppointmentWithPriority === 'function') {
        appt = enrichAppointmentWithPriority(appt, hospitalData.doctorAppointments);
    }
    hospitalData.doctorAppointments.push(appt);
    saveDoctorAppointments();
    return appt;
}

function getDoctorAppointmentsByStatus(status) {
    if (status === 'all') return [...hospitalData.doctorAppointments].reverse();
    return [...hospitalData.doctorAppointments].filter(a => a.status === status).reverse();
}

function updateDoctorAppointmentStatus(id, newStatus) {
    const appt = hospitalData.doctorAppointments.find(a => a.id === id);
    if (appt) appt.status = newStatus;
    saveDoctorAppointments();
}

function getMyDoctorAppointments(patientName) {
    return [...hospitalData.doctorAppointments]
        .filter(a => a.patientName === patientName)
        .reverse();
}

// Initialize on load
initializeSampleData();
loadDoctorAppointments();
