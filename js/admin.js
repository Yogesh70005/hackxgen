// Admin Portal JavaScript

// Store chart instances per department
const deptCharts = {};

// ── Dashboard Stats ───────────────────────────────────────────
function displayDashboardStats() {
    const stats = getDashboardStats();
    document.getElementById('availableBeds').textContent = stats.availableBeds;
    document.getElementById('patientsInQueue').textContent = stats.patientsInQueue;
    document.getElementById('todayAppointments').textContent = stats.todayAppointments;
    document.getElementById('avgWaitTime').textContent = `${stats.avgWaitTime} min`;
}

// Department colors and icons
const DEPT_CONFIG = {
    'Emergency': { color: '#f44336', icon: '<i class="fas fa-ambulance"    style="color:#f44336;font-size:18px"></i>' },
    'General Ward': { color: '#2196F3', icon: '<i class="fas fa-procedures"   style="color:#2196F3;font-size:18px"></i>' },
    'ICU': { color: '#9C27B0', icon: '<i class="fas fa-lungs"        style="color:#9C27B0;font-size:18px"></i>' },
    'Cardiology': { color: '#E91E63', icon: '<i class="fas fa-stethoscope"  style="color:#E91E63;font-size:18px"></i>' },
    'Orthopedics': { color: '#FF9800', icon: '<i class="fas fa-bone"         style="color:#FF9800;font-size:18px"></i>' },
    'Pediatrics': { color: '#4CAF50', icon: '<i class="fas fa-baby"         style="color:#4CAF50;font-size:18px"></i>' },
    'Neurology': { color: '#00BCD4', icon: '<i class="fas fa-brain"        style="color:#00BCD4;font-size:18px"></i>' },
};

// ── Pie Charts (now 4 slices: available, occupied, maintenance, occupied_with_wait) ──
function initDepartmentPieCharts() {
    const grid = document.getElementById('pieChartsGrid');
    if (!grid) return;

    const departments = Object.keys(DEPT_CONFIG);

    departments.forEach(dept => {
        const stats = getBedStats(dept);
        const total = stats.total;
        const cfg = DEPT_CONFIG[dept];

        if (total === 0) {
            if (deptCharts[dept]) {
                deptCharts[dept].destroy();
                delete deptCharts[dept];
                const old = document.getElementById(`pieWrap_${dept.replace(/\s+/g, '_')}`);
                if (old) old.remove();
            }
            return;
        }

        const wrapperId = `pieWrap_${dept.replace(/\s+/g, '_')}`;
        const canvasId = `pieCanvas_${dept.replace(/\s+/g, '_')}`;
        const key = dept.replace(/\s+/g, '_');

        if (!document.getElementById(wrapperId)) {
            const wrapper = document.createElement('div');
            wrapper.className = 'pie-card';
            wrapper.id = wrapperId;
            wrapper.innerHTML = `
                <div class="pie-card-header">
                    <span class="pie-dept-icon">${cfg.icon}</span>
                    <span class="pie-dept-name">${dept}</span>
                </div>
                <div class="pie-canvas-wrap">
                    <canvas id="${canvasId}"></canvas>
                </div>
                <div class="pie-legend">
                    <span class="pie-legend-dot" style="background:#4CAF50"></span>Available: <strong id="pie_avail_${key}">${stats.available}</strong>
                    &nbsp;&nbsp;
                    <span class="pie-legend-dot" style="background:#f44336"></span>Occupied: <strong id="pie_occ_${key}">${stats.occupied}</strong>
                    &nbsp;&nbsp;
                    <span class="pie-legend-dot" style="background:#FF9800"></span>Maint.: <strong id="pie_maint_${key}">${stats.maintenance}</strong>
                    &nbsp;&nbsp;
                    <span class="pie-legend-dot" style="background:#9E9E9E"></span>Uncertain: <strong id="pie_oww_${key}">${stats.occupiedWithWait}</strong>
                </div>
                <div class="pie-total">Total: ${total} beds</div>
            `;
            grid.appendChild(wrapper);
        }

        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const chartData = [stats.available, stats.occupied, stats.maintenance, stats.occupiedWithWait];

        if (deptCharts[dept]) {
            deptCharts[dept].data.datasets[0].data = chartData;
            deptCharts[dept].update('none');
            document.getElementById(`pie_avail_${key}`).textContent = stats.available;
            document.getElementById(`pie_occ_${key}`).textContent = stats.occupied;
            document.getElementById(`pie_maint_${key}`).textContent = stats.maintenance;
            document.getElementById(`pie_oww_${key}`).textContent = stats.occupiedWithWait;
            document.querySelector(`#${wrapperId} .pie-total`).textContent = `Total: ${total} beds`;
            return;
        }

        deptCharts[dept] = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: ['Available', 'Occupied', 'Maintenance', 'Uncertain Wait'],
                datasets: [{
                    data: chartData,
                    backgroundColor: ['#4CAF50', '#f44336', '#FF9800', '#9E9E9E'],
                    borderColor: ['#fff', '#fff', '#fff', '#fff'],
                    borderWidth: 3,
                    hoverOffset: 8
                }]
            },
            options: {
                animation: false,
                responsive: true,
                maintainAspectRatio: true,
                cutout: '65%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        padding: 10,
                        borderRadius: 8,
                        callbacks: {
                            label: (ctx) => ` ${ctx.label}: ${ctx.raw} beds`
                        }
                    }
                }
            }
        });
    });
}

// ── Hospital Management ───────────────────────────────────────
function displayHospitalManagement() {
    const list = document.getElementById('hospitalManagementList');
    if (!list) return;

    if (hospitalData.hospitals.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-hospital"></i>
                <h3>No hospitals registered</h3>
                <p>Add a hospital to start managing bed availability</p>
            </div>
        `;
        return;
    }

    list.innerHTML = hospitalData.hospitals.map(hosp => {
        const bc = hosp.bedCounts || {};
        const hospBeds = hospitalData.beds.filter(b => b.hospitalId === hosp.id);
        const available = hospBeds.filter(b => b.status === 'available').length;
        const occupied = hospBeds.filter(b => b.status === 'occupied').length;
        const maint = hospBeds.filter(b => b.status === 'maintenance').length;
        const oww = hospBeds.filter(b => b.status === 'occupied_with_wait').length;
        const total = hospBeds.length;

        return `
        <div class="hospital-card management-item">
            <div class="item-info">
                <h4><i class="fas fa-hospital-alt"></i> ${hosp.name}</h4>
                <div class="item-details">
                    <span class="detail"><i class="fas fa-map-marker-alt"></i> ${hosp.address || 'N/A'}</span>
                    <span class="detail"><i class="fas fa-phone"></i> ${hosp.phone || 'N/A'}</span>
                </div>
                <div class="hosp-bed-summary">
                    <span class="hbs-badge available"><i class="fas fa-check-circle"></i> ${available} Available</span>
                    <span class="hbs-badge occupied"><i class="fas fa-times-circle"></i> ${occupied} Occupied</span>
                    <span class="hbs-badge maintenance"><i class="fas fa-tools"></i> ${maint} Maint.</span>
                    <span class="hbs-badge uncertain"><i class="fas fa-hourglass-half"></i> ${oww} Uncertain</span>
                    <span class="hbs-badge total"><i class="fas fa-bed"></i> ${total} Total</span>
                </div>
            </div>
            <div class="item-actions">
                <button class="icon-btn btn-delete" onclick="confirmDeleteHospital(${hosp.id})" title="Delete Hospital">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        `;
    }).join('');
}

async function confirmDeleteHospital(hospId) {
    const hosp = hospitalData.hospitals.find(h => h.id === hospId);
    if (!hosp) return;
    if (confirm(`Delete hospital "${hosp.name}"? This will also delete all its beds.`)) {
        await deleteHospital(hospId);
        displayHospitalManagement();
        displayBedManagement();
        displayDashboardStats();
        initDepartmentPieCharts();
        showNotification('Hospital deleted successfully');
    }
}

// ── Bed Management ────────────────────────────────────────────
function displayBedManagement() {
    const list = document.getElementById('bedManagementList');
    if (!list) return;

    if (hospitalData.beds.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bed"></i>
                <h3>No beds registered</h3>
                <p>Add beds or hospitals to start managing capacity</p>
            </div>
        `;
        return;
    }

    const statusLabels = {
        available: 'Available',
        occupied: 'Occupied',
        maintenance: 'Maintenance',
        occupied_with_wait: 'Uncertain Wait'
    };

    list.innerHTML = hospitalData.beds.map(bed => {
        const gwt = bed.generalWaitTime !== null && bed.generalWaitTime !== undefined ? bed.generalWaitTime : '';
        const cwt = bed.currentWaitTime !== null && bed.currentWaitTime !== undefined ? bed.currentWaitTime : '';
        const bedTypeLabel = bed.bedType ? bed.bedType.charAt(0).toUpperCase() + bed.bedType.slice(1) : 'General';
        return `
        <div class="management-item bed-mgmt-item">
            <div class="item-info">
                <h4>${bed.bedNumber} <span class="bed-type-tag">${bedTypeLabel}</span></h4>
                <div class="item-details">
                    <span class="detail"><strong>Dept:</strong> ${bed.department}</span>
                    ${bed.hospitalName ? `<span class="detail"><strong>Hospital:</strong> ${bed.hospitalName}</span>` : ''}
                    <span class="status-badge status-${bed.status}">${statusLabels[bed.status] || bed.status}</span>
                </div>
                <div class="wait-time-inputs">
                    <label><i class="fas fa-clock"></i> General Wait (min):
                        <input type="number" min="0" class="wt-input" id="gwt_${bed.id}"
                               value="${gwt}" placeholder="e.g. 30">
                    </label>
                    <label><i class="fas fa-stopwatch"></i> Current Wait (min):
                        <input type="number" min="0" class="wt-input" id="cwt_${bed.id}"
                               value="${cwt}" placeholder="e.g. 45">
                    </label>
                    <button class="btn-save-wt" onclick="saveBedWaitTimes(${bed.id})">
                        <i class="fas fa-save"></i> Save Times
                    </button>
                </div>
            </div>
            <div class="item-actions">
                <button class="icon-btn btn-edit" onclick="toggleBedStatus(${bed.id})" title="Change Status">
                    <i class="fas fa-sync-alt"></i>
                </button>
                <button class="icon-btn btn-delete" onclick="confirmDeleteBed(${bed.id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        `;
    }).join('');
}

// Cycle through 4 statuses
async function toggleBedStatus(bedId) {
    const bed = hospitalData.beds.find(b => b.id === bedId);
    if (!bed) return;
    const statuses = ['available', 'occupied', 'maintenance', 'occupied_with_wait'];
    const currentIndex = statuses.indexOf(bed.status);
    const nextIndex = (currentIndex + 1) % statuses.length;
    await updateBedStatus(bedId, statuses[nextIndex]);
    displayBedManagement();
    displayDashboardStats();
    initDepartmentPieCharts();
}

async function saveBedWaitTimes(bedId) {
    const gwt = document.getElementById(`gwt_${bedId}`)?.value;
    const cwt = document.getElementById(`cwt_${bedId}`)?.value;
    try {
        await updateBedWaitTimes(
            bedId,
            gwt !== '' ? parseInt(gwt) : null,
            cwt !== '' ? parseInt(cwt) : null
        );
        displayBedManagement();
        displayDashboardStats();
        showNotification('Wait times saved successfully');
    } catch (err) {
        alert('Error saving wait times: ' + err.message);
    }
}

async function confirmDeleteBed(bedId) {
    if (confirm('Are you sure you want to delete this bed?')) {
        await deleteBed(bedId);
        displayBedManagement();
        displayDashboardStats();
        initDepartmentPieCharts();
    }
}

// ── OPD Queue ─────────────────────────────────────────────────
function displayOpdQueue() {
    const list = document.getElementById('opdQueueList');
    if (!list) return;

    const activeQueue = hospitalData.opdQueue.filter(p => p.status === 'waiting');

    if (activeQueue.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No patients in queue</h3>
                <p>Queue is currently empty</p>
            </div>
        `;
        return;
    }

    list.innerHTML = activeQueue.map((patient, index) => {
        const waitTime = Math.floor((Date.now() - patient.checkInTime) / (1000 * 60));
        const deptAvg = getDeptAvgWaitTime(patient.department);
        return `
            <div class="queue-item ${patient.priority}">
                <div class="queue-header">
                    <div class="queue-number">${patient.queueNumber}</div>
                    <div class="queue-info">
                        <h4>${patient.patientName}</h4>
                        <div class="queue-meta">
                            ${patient.department} • ${patient.priority === 'urgent' ? '🔴 Urgent' : '🟢 Normal'} • Waiting: ${waitTime} min
                        </div>
                        <div class="queue-meta">
                            <i class="fas fa-clock"></i> Dept Avg Wait: ${deptAvg !== null ? deptAvg + ' min' : 'N/A'}
                        </div>
                    </div>
                </div>
                <div class="queue-actions">
                    <button class="btn-complete" onclick="completePatientConsultation(${patient.id})">
                        <i class="fas fa-check"></i> Complete
                    </button>
                    <button class="btn-remove" onclick="removePatientFromQueue(${patient.id})">
                        <i class="fas fa-times"></i> Remove
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

async function completePatientConsultation(patientId) {
    await completeConsultation(patientId);
    displayOpdQueue();
    displayDashboardStats();
    showNotification('Patient consultation completed successfully');
}

async function removePatientFromQueue(patientId) {
    if (confirm('Remove this patient from the queue?')) {
        await removeFromQueue(patientId);
        displayOpdQueue();
        displayDashboardStats();
        showNotification('Patient removed from queue');
    }
}

// ── Appointments ──────────────────────────────────────────────
let currentFilter = 'all';

function displayAppointments(filter = 'all') {
    currentFilter = filter;
    const list = document.getElementById('appointmentsList');
    if (!list) return;

    const appointments = getAppointmentsByStatus(filter);

    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-filter="${filter}"]`)?.classList.add('active');

    document.getElementById('badgeAll').textContent = hospitalData.appointments.length;
    document.getElementById('badgePending').textContent = hospitalData.appointments.filter(a => a.status === 'pending').length;
    document.getElementById('badgeConfirmed').textContent = hospitalData.appointments.filter(a => a.status === 'confirmed').length;
    document.getElementById('badgeCompleted').textContent = hospitalData.appointments.filter(a => a.status === 'completed').length;

    if (appointments.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar"></i>
                <h3>No appointments found</h3>
                <p>No appointments match the current filter</p>
            </div>
        `;
        return;
    }

    list.innerHTML = appointments.map(apt => {
        const date = new Date(apt.date);
        const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        return `
            <div class="appointment-card ${apt.status}">
                <div class="appointment-header">
                    <div class="appointment-info">
                        <h4>${apt.patientName}</h4>
                        <div class="appointment-date">
                            <i class="fas fa-calendar"></i> ${formattedDate} at ${apt.time}
                        </div>
                    </div>
                    <span class="appointment-status ${apt.status}">${apt.status}</span>
                </div>
                <div class="appointment-details">
                    <div class="detail-row">
                        <span class="label">Appointment #</span>
                        <span class="value">${apt.appointmentNumber}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Department</span>
                        <span class="value">${apt.department}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label"><i class="fas fa-phone"></i> Phone</span>
                        <span class="value">${apt.phone}</span>
                    </div>
                    ${apt.address ? `
                    <div class="detail-row">
                        <span class="label"><i class="fas fa-map-marker-alt"></i> Address</span>
                        <span class="value">${apt.address}</span>
                    </div>
                    ` : ''}
                    ${apt.aadhar ? `
                    <div class="detail-row">
                        <span class="label"><i class="fas fa-id-badge"></i> Aadhar</span>
                        <span class="value">${apt.aadhar}</span>
                    </div>
                    ` : ''}
                    ${apt.emergencyContact ? `
                    <div class="detail-row">
                        <span class="label"><i class="fas fa-phone-alt"></i> Emergency Contact</span>
                        <span class="value">${apt.emergencyContact} — ${apt.emergencyPhone || ''}</span>
                    </div>
                    ` : ''}
                    ${apt.reason ? `
                    <div class="detail-row">
                        <span class="label">Reason</span>
                        <span class="value">${apt.reason}</span>
                    </div>
                    ` : ''}
                </div>
                <div class="appointment-actions">
                    ${apt.status === 'pending' ? `
                        <button class="btn-confirm" onclick="confirmAppointment(${apt.id})">
                            <i class="fas fa-check"></i> Confirm
                        </button>
                    ` : ''}
                    ${apt.status === 'confirmed' ? `
                        <button class="btn-complete-apt" onclick="completeAppointment(${apt.id})">
                            <i class="fas fa-check-circle"></i> Mark Complete
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

function filterAppointments(status) { displayAppointments(status); }

async function confirmAppointment(appointmentId) {
    await updateAppointmentStatus(appointmentId, 'confirmed');
    displayAppointments(currentFilter);
    displayDashboardStats();
    showNotification('Appointment confirmed');
}

async function completeAppointment(appointmentId) {
    await updateAppointmentStatus(appointmentId, 'completed');
    displayAppointments(currentFilter);
    displayDashboardStats();
    showNotification('Appointment marked as completed');
}

// ── Notifications ─────────────────────────────────────────────
function showNotification(message) {
    // Toast notification instead of alert
    let toast = document.getElementById('adminToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'adminToast';
        toast.className = 'admin-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── Navigation ────────────────────────────────────────────────
function showAdminView(viewName) {
    document.querySelectorAll('.admin-nav .nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector(`.admin-nav [data-view="${viewName}"]`)?.classList.add('active');
    document.querySelectorAll('#adminApp .view-content').forEach(view => view.classList.remove('active'));

    if (viewName === 'dashboard') {
        document.getElementById('dashboardView').classList.add('active');
        displayDashboardStats();
        initDepartmentPieCharts();
    } else if (viewName === 'hospitals') {
        document.getElementById('hospitalMgmtView').classList.add('active');
        displayHospitalManagement();
    } else if (viewName === 'bedManagement') {
        document.getElementById('bedManagementView').classList.add('active');
        displayBedManagement();
    } else if (viewName === 'opdQueue') {
        document.getElementById('opdQueueView').classList.add('active');
        displayOpdQueue();
    } else if (viewName === 'appointmentMgmt') {
        document.getElementById('appointmentMgmtView').classList.add('active');
        displayAppointments('all');
    } else if (viewName === 'doctorApptMgmt') {
        document.getElementById('doctorApptMgmtView').classList.add('active');
        displayDoctorAppointments('all');
    }
}

// ── Modals ────────────────────────────────────────────────────
function showAddBedModal() { document.getElementById('addBedModal').classList.add('active'); }
function showAddPatientModal() { document.getElementById('addPatientModal').classList.add('active'); }
function showAddHospitalModal() { document.getElementById('addHospitalModal').classList.add('active'); }
function closeModal(modalId) { document.getElementById(modalId).classList.remove('active'); }

// ── Form Setup ────────────────────────────────────────────────
function setupAdminForms() {
    // Add Hospital Form
    document.getElementById('addHospitalForm')?.addEventListener('submit', async function (e) {
        e.preventDefault();
        const name = document.getElementById('hospitalName').value;
        const address = document.getElementById('hospitalAddress').value;
        const phone = document.getElementById('hospitalPhone').value;
        const department = document.getElementById('hospitalDept').value;
        try {
            await addHospital(name, address, phone, department);
            closeModal('addHospitalModal');
            this.reset();
            displayHospitalManagement();
            displayBedManagement();
            displayDashboardStats();
            initDepartmentPieCharts();
            showNotification('Hospital added successfully! 3 beds auto-created.');
        } catch (err) {
            alert('Error adding hospital: ' + err.message);
        }
    });

    // Add Bed Form
    document.getElementById('addBedForm')?.addEventListener('submit', async function (e) {
        e.preventDefault();
        const department = document.getElementById('bedDepartment').value;
        const bedNumber = document.getElementById('bedNumber').value;
        const status = document.getElementById('bedStatus').value;
        const bedType = document.getElementById('bedType').value;
        const hospitalId = document.getElementById('bedHospital').value || null;
        try {
            await addBed(department, bedNumber, status, bedType, hospitalId ? parseInt(hospitalId) : null);
            closeModal('addBedModal');
            this.reset();
            displayBedManagement();
            displayDashboardStats();
            initDepartmentPieCharts();
            showNotification('Bed added successfully');
        } catch (err) {
            alert('Error adding bed: ' + err.message);
        }
    });

    // Add Patient to Queue Form
    document.getElementById('addPatientForm')?.addEventListener('submit', async function (e) {
        e.preventDefault();
        const patientName = document.getElementById('queuePatientName').value;
        const department = document.getElementById('queueDepartment').value;
        const priority = document.getElementById('queuePriority').value;
        try {
            await addToQueue(patientName, department, priority);
            closeModal('addPatientModal');
            this.reset();
            displayOpdQueue();
            displayDashboardStats();
            showNotification('Patient added to queue');
        } catch (err) {
            alert('Error adding patient: ' + err.message);
        }
    });

    // Close modal on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function (e) {
            if (e.target === this) closeModal(this.id);
        });
    });
}

// Populate hospital dropdown in Add Bed modal
function populateHospitalDropdown() {
    const sel = document.getElementById('bedHospital');
    if (!sel) return;
    sel.innerHTML = '<option value="">-- No specific hospital --</option>' +
        hospitalData.hospitals.map(h => `<option value="${h.id}">${h.name}</option>`).join('');
}

// ── Init ──────────────────────────────────────────────────────
function initAdminPortal() {
    displayDashboardStats();
    initDepartmentPieCharts();
    displayHospitalManagement();
    displayBedManagement();
    displayOpdQueue();
    displayAppointments('all');
    displayDoctorAppointments('all');
    setupAdminForms();
    populateHospitalDropdown();

    setInterval(() => {
        const activeView = document.querySelector('#adminApp .view-content.active');
        if (!activeView) return;
        if (activeView.id === 'dashboardView') {
            displayDashboardStats();
            initDepartmentPieCharts();
        } else if (activeView.id === 'hospitalMgmtView') {
            displayHospitalManagement();
        } else if (activeView.id === 'bedManagementView') {
            displayBedManagement();
        } else if (activeView.id === 'opdQueueView') {
            displayOpdQueue();
        } else if (activeView.id === 'appointmentMgmtView') {
            displayAppointments(currentFilter);
        } else if (activeView.id === 'doctorApptMgmtView') {
            displayDoctorAppointments(currentDocFilter);
        }
    }, 30000);
}

// ── Exports ───────────────────────────────────────────────────
window.showAdminView = showAdminView;
window.filterAppointments = filterAppointments;
window.confirmAppointment = confirmAppointment;
window.completeAppointment = completeAppointment;
window.toggleBedStatus = toggleBedStatus;
window.confirmDeleteBed = confirmDeleteBed;
window.saveBedWaitTimes = saveBedWaitTimes;
window.completePatientConsultation = completePatientConsultation;
window.removePatientFromQueue = removePatientFromQueue;
window.showAddBedModal = showAddBedModal;
window.showAddPatientModal = showAddPatientModal;
window.showAddHospitalModal = showAddHospitalModal;
window.confirmDeleteHospital = confirmDeleteHospital;
window.closeModal = closeModal;

// ── Doctor Appointment Management (Admin) ─────────────────────

let currentDocFilter = 'all';
let currentDocPriorityFilter = 'all';
let currentDocDeptFilter = 'all';
let currentDocDoctorFilter = 'all';
let currentDocSortMode = 'priority';
let currentDocSearch = '';
let currentDocDateFrom = '';
let currentDocDateTo = '';
let showAiQueueOnly = false;

function displayDoctorAppointments(filter) {
    currentDocFilter = filter || 'all';
    _renderDoctorAppointments();
}

function _renderDoctorAppointments() {
    const list = document.getElementById('doctorApptsList');
    if (!list) return;

    // Update status filter button states
    document.querySelectorAll('[data-doc-filter]').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-doc-filter="${currentDocFilter}"]`)?.classList.add('active');

    // Update priority filter button states
    document.querySelectorAll('[data-doc-priority]').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-doc-priority="${currentDocPriorityFilter}"]`)?.classList.add('active');

    // Update badges
    const all = hospitalData.doctorAppointments;
    const setB = (id, count) => { const el = document.getElementById(id); if (el) el.textContent = count; };
    setB('docBadgeAll', all.length);
    setB('docBadgePending', all.filter(a => a.status === 'pending').length);
    setB('docBadgeConfirmed', all.filter(a => a.status === 'confirmed').length);
    setB('docBadgeCompleted', all.filter(a => a.status === 'completed').length);

    // Count priority badges
    const pendingAppts = all.filter(a => a.status === 'pending');
    const rankedPending = typeof rankAppointments === 'function' ? rankAppointments(pendingAppts) : pendingAppts;
    setB('docBadgeCritical', rankedPending.filter(a => (a.priorityTier || 'low') === 'critical').length);
    setB('docBadgeHighPri', rankedPending.filter(a => (a.priorityTier || 'low') === 'high').length);

    // Populate doctor filter
    const doctorSel = document.getElementById('docDoctorFilter');
    if (doctorSel && doctorSel.options.length <= 1) {
        const docs = [...new Set(all.map(a => a.doctorName).filter(Boolean))].sort();
        docs.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d; opt.textContent = d;
            doctorSel.appendChild(opt);
        });
    }

    // ── AI Priority Queue Panel ─────────────────────────────────
    const queuePanel = document.getElementById('aiPriorityQueuePanel');
    if (queuePanel) {
        const topPending = rankedPending.slice(0, 5);
        if (topPending.length === 0) {
            queuePanel.innerHTML = `<p class="empty-queue-msg"><i class="fas fa-check-circle"></i> No pending appointments in priority queue</p>`;
        } else {
            queuePanel.innerHTML = topPending.map((apt, idx) => {
                const cfg = typeof getPriorityConfig === 'function' ? getPriorityConfig(apt.priorityTier || 'low') : { emoji: '🟢', label: 'Low', color: '#2e7d32', bg: 'rgba(46,125,50,0.12)', border: '#2e7d32' };
                const d = new Date(apt.date);
                const dateStr = isNaN(d) ? apt.date : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                return `
                <div class="ai-queue-row" style="border-left: 3px solid ${cfg.color};">
                    <span class="ai-queue-rank">#${idx + 1}</span>
                    <div class="ai-queue-info">
                        <strong>${apt.patientName}</strong>
                        <span>${apt.doctorName} • ${apt.department} • ${dateStr} ${apt.time}</span>
                    </div>
                    <span class="ai-priority-badge priority-${apt.priorityTier || 'low'}" style="background:${cfg.bg};color:${cfg.color};border:1px solid ${cfg.border};">${cfg.emoji} ${cfg.label} <span class="priority-score">${apt.priorityScore || 0}</span></span>
                    <div class="ai-queue-actions">
                        ${apt.status === 'pending' ? `<button class="btn-confirm btn-sm" onclick="confirmDoctorAppt(${apt.id})"><i class="fas fa-check"></i></button>` : ''}
                    </div>
                </div>`;
            }).join('');
        }
    }

    // ── Multi-filter Pipeline ──────────────────────────────────
    let appts = [...all];

    // 1. Status filter
    if (currentDocFilter !== 'all') appts = appts.filter(a => a.status === currentDocFilter);

    // 2. Priority tier filter
    if (currentDocPriorityFilter !== 'all') {
        // Enrich with priority data if missing
        appts = appts.map(a => {
            if (!a.priorityTier && typeof enrichAppointmentWithPriority === 'function') {
                return enrichAppointmentWithPriority(a, all);
            }
            return a;
        });
        appts = appts.filter(a => (a.priorityTier || 'low') === currentDocPriorityFilter);
    }

    // 3. Department filter
    if (currentDocDeptFilter !== 'all') appts = appts.filter(a => a.department === currentDocDeptFilter);

    // 4. Doctor filter
    if (currentDocDoctorFilter !== 'all') appts = appts.filter(a => a.doctorName === currentDocDoctorFilter);

    // 5. Date range filter
    if (currentDocDateFrom) appts = appts.filter(a => a.date >= currentDocDateFrom);
    if (currentDocDateTo) appts = appts.filter(a => a.date <= currentDocDateTo);

    // 6. Search filter
    if (currentDocSearch.trim()) {
        const q = currentDocSearch.toLowerCase();
        appts = appts.filter(a =>
            (a.patientName || '').toLowerCase().includes(q) ||
            (a.doctorName || '').toLowerCase().includes(q) ||
            (a.department || '').toLowerCase().includes(q) ||
            (a.reason || '').toLowerCase().includes(q)
        );
    }

    // ── Sort ──────────────────────────────────────────────────
    if (currentDocSortMode === 'priority') {
        if (typeof rankAppointments === 'function') {
            appts = rankAppointments(appts);
        }
    } else if (currentDocSortMode === 'date_asc') {
        appts.sort((a, b) => (a.date > b.date ? 1 : -1) || a.time.localeCompare(b.time));
    } else if (currentDocSortMode === 'date_desc') {
        appts.sort((a, b) => (a.date < b.date ? 1 : -1) || b.time.localeCompare(a.time));
    } else if (currentDocSortMode === 'fcfs') {
        appts.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    }

    if (appts.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-md"></i>
                <h3>No doctor appointments</h3>
                <p>No appointments match this filter</p>
            </div>`;
        return;
    }

    list.innerHTML = appts.map(apt => {
        const d = new Date(apt.date);
        const dateStr = isNaN(d) ? apt.date : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        const statusLabel = apt.status.charAt(0).toUpperCase() + apt.status.slice(1);

        // Priority badge
        const tier = apt.priorityTier || 'low';
        const score = apt.priorityScore || 0;
        const cfg = typeof getPriorityConfig === 'function' ? getPriorityConfig(tier) : { emoji: '🟢', label: 'Low', color: '#2e7d32', bg: 'rgba(46,125,50,0.12)', border: '#2e7d32' };
        const priorityBadge = `<span class="ai-priority-badge priority-${tier}" style="background:${cfg.bg};color:${cfg.color};border:1px solid ${cfg.border};" title="AI Score: ${score}/100">${cfg.emoji} ${cfg.label} <span class="priority-score">${score}</span></span>`;

        // Reason excerpt
        const reasonHtml = apt.reason ? `<span class="d-label"><i class="fas fa-notes-medical"></i> Reason</span><span class="d-val reason-excerpt" title="${apt.reason}">${apt.reason.length > 60 ? apt.reason.slice(0, 60) + '…' : apt.reason}</span>` : '';

        // Severity badge
        const sevLabel = { critical: '🔴 Critical/Emergency', severe: '🟠 Severe', moderate: '🟡 Moderate', mild: '🟢 Mild', not_specified: '—' };
        const sevHtml = apt.conditionSeverity && apt.conditionSeverity !== 'not_specified'
            ? `<span class="d-label"><i class="fas fa-heartbeat"></i> Severity</span><span class="d-val">${sevLabel[apt.conditionSeverity] || apt.conditionSeverity}</span>`
            : '';

        return `
            <div class="doctor-appt-card ${apt.status}">
                <div class="doctor-appt-header">
                    <div>
                        <h4><i class="fas fa-user"></i> ${apt.patientName}</h4>
                        <div style="font-size:13px;color:var(--text-light);margin-top:4px">
                            <i class="fas fa-calendar"></i> ${dateStr} at ${apt.time}
                        </div>
                    </div>
                    <div class="appt-header-badges">
                        ${priorityBadge}
                        <span class="appointment-status ${apt.status}">${statusLabel}</span>
                    </div>
                </div>
                <div class="doctor-appt-details">
                    <span class="d-label"><i class="fas fa-user-md"></i> Doctor</span>
                    <span class="d-val">${apt.doctorName}</span>
                    <span class="d-label"><i class="fas fa-stethoscope"></i> Department</span>
                    <span class="d-val">${apt.department}</span>
                    <span class="d-label"><i class="fas fa-phone"></i> Phone</span>
                    <span class="d-val">${apt.patientPhone || '—'}</span>
                    ${sevHtml}
                    ${reasonHtml}
                </div>
                <div class="doctor-appt-actions">
                    ${apt.status === 'pending' ? `
                        <button class="btn-confirm" onclick="confirmDoctorAppt(${apt.id})">
                            <i class="fas fa-check"></i> Confirm
                        </button>` : ''}
                    ${apt.status === 'confirmed' ? `
                        <button class="btn-complete-apt" onclick="completeDoctorAppt(${apt.id})">
                            <i class="fas fa-check-circle"></i> Mark Complete
                        </button>` : ''}
                    <button class="btn-remove-appt" onclick="deleteDoctorAppt(${apt.id})" title="Remove">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// ── Filter handlers ─────────────────────────────────────────────
function filterDoctorAppts(status) {
    currentDocFilter = status;
    _renderDoctorAppointments();
}

function filterDocByPriority(tier) {
    currentDocPriorityFilter = tier;
    _renderDoctorAppointments();
}

function filterDocByDept(dept) {
    currentDocDeptFilter = dept || 'all';
    _renderDoctorAppointments();
}

function filterDocByDoctor(doctor) {
    currentDocDoctorFilter = doctor || 'all';
    _renderDoctorAppointments();
}

function setDocSortMode(mode) {
    currentDocSortMode = mode;
    _renderDoctorAppointments();
}

function searchDocAppts(val) {
    currentDocSearch = val;
    _renderDoctorAppointments();
}

function setDocDateFrom(val) {
    currentDocDateFrom = val;
    _renderDoctorAppointments();
}

function setDocDateTo(val) {
    currentDocDateTo = val;
    _renderDoctorAppointments();
}

function clearDocFilters() {
    currentDocFilter = 'all';
    currentDocPriorityFilter = 'all';
    currentDocDeptFilter = 'all';
    currentDocDoctorFilter = 'all';
    currentDocSortMode = 'priority';
    currentDocSearch = '';
    currentDocDateFrom = '';
    currentDocDateTo = '';
    const el = id => document.getElementById(id);
    if (el('docSearchInput')) el('docSearchInput').value = '';
    if (el('docDeptFilter')) el('docDeptFilter').value = 'all';
    if (el('docDoctorFilter')) el('docDoctorFilter').value = 'all';
    if (el('docSortSelect')) el('docSortSelect').value = 'priority';
    if (el('docDateFrom')) el('docDateFrom').value = '';
    if (el('docDateTo')) el('docDateTo').value = '';
    _renderDoctorAppointments();
}

function confirmDoctorAppt(id) {
    updateDoctorAppointmentStatus(id, 'confirmed');
    _renderDoctorAppointments();
    showNotification('Doctor appointment confirmed');
}

function completeDoctorAppt(id) {
    updateDoctorAppointmentStatus(id, 'completed');
    _renderDoctorAppointments();
    showNotification('Doctor appointment marked as completed');
}

function deleteDoctorAppt(id) {
    if (!confirm('Remove this appointment?')) return;
    const idx = hospitalData.doctorAppointments.findIndex(a => a.id === id);
    if (idx !== -1) {
        hospitalData.doctorAppointments.splice(idx, 1);
        saveDoctorAppointments();
    }
    _renderDoctorAppointments();
    showNotification('Appointment removed');
}

window.filterDoctorAppts = filterDoctorAppts;
window.filterDocByPriority = filterDocByPriority;
window.filterDocByDept = filterDocByDept;
window.filterDocByDoctor = filterDocByDoctor;
window.setDocSortMode = setDocSortMode;
window.searchDocAppts = searchDocAppts;
window.setDocDateFrom = setDocDateFrom;
window.setDocDateTo = setDocDateTo;
window.clearDocFilters = clearDocFilters;
window.confirmDoctorAppt = confirmDoctorAppt;
window.completeDoctorAppt = completeDoctorAppt;
window.deleteDoctorAppt = deleteDoctorAppt;


