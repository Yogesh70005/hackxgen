// Patient Portal JavaScript

// ── Bed Availability (with hospital selector, wait times, colour legend) ─────
function displayBeds() {
    const bedsList = document.getElementById('bedsList');
    if (!bedsList) return;

    const selectedHospId = parseInt(document.getElementById('hospitalFilter')?.value) || 0;
    const mainDepartments = ['Emergency', 'General Ward', 'ICU', 'Cardiology', 'Orthopedics', 'Pediatrics'];

    // Build colour legend once (at the top of bedsList)
    const legend = `
        <div class="bed-color-legend">
            <h4><i class="fas fa-info-circle"></i> Bed Status Guide</h4>
            <div class="legend-items">
                <div class="legend-item">
                    <span class="legend-dot legend-green"></span>
                    <div><strong>Green = Available</strong><br><small>Bed is empty & ready</small></div>
                </div>
                <div class="legend-item">
                    <span class="legend-dot legend-red"></span>
                    <div><strong>Red = Occupied</strong><br><small>Bed is taken, wait time is accurate</small></div>
                </div>
                <div class="legend-item">
                    <span class="legend-dot legend-yellow"></span>
                    <div><strong>Yellow = Maintenance</strong><br><small>Under repair, estimated wait shown</small></div>
                </div>
                <div class="legend-item">
                    <span class="legend-dot legend-grey"></span>
                    <div><strong>Grey = Occupied (Uncertain)</strong><br><small>Wait time may vary, updated by receptionist</small></div>
                </div>
            </div>
        </div>
    `;

    const deptCards = mainDepartments.map(dept => {
        let beds = hospitalData.beds.filter(b => b.department === dept);
        if (selectedHospId) beds = beds.filter(b => b.hospitalId === selectedHospId);

        const stats = {
            available: beds.filter(b => b.status === 'available').length,
            occupied: beds.filter(b => b.status === 'occupied').length,
            maintenance: beds.filter(b => b.status === 'maintenance').length,
            occupiedWithWait: beds.filter(b => b.status === 'occupied_with_wait').length,
            total: beds.length
        };

        const deptInfo = hospitalData.departments.find(d => d.name === dept);
        const deptAvg = getDeptAvgWaitTime(dept, selectedHospId || null);

        // Individual bed rows
        const bedRows = beds.length > 0 ? `
            <div class="bed-details-list">
                ${beds.map(b => {
            const statusClass = {
                available: 'bed-dot-green',
                occupied: 'bed-dot-red',
                maintenance: 'bed-dot-yellow',
                occupied_with_wait: 'bed-dot-grey'
            }[b.status] || 'bed-dot-grey';
            const statusLabel = {
                available: 'Available',
                occupied: 'Occupied',
                maintenance: 'Maintenance',
                occupied_with_wait: 'Uncertain Wait'
            }[b.status] || b.status;
            const typeLabel = b.bedType ? b.bedType.charAt(0).toUpperCase() + b.bedType.slice(1) : 'General';
            const gwt = b.generalWaitTime !== null && b.generalWaitTime !== undefined ? `${b.generalWaitTime} min` : '—';
            const cwt = b.currentWaitTime !== null && b.currentWaitTime !== undefined ? `${b.currentWaitTime} min` : '—';
            return `
                    <div class="bed-row">
                        <span class="bed-row-dot ${statusClass}"></span>
                        <span class="bed-row-num">${b.bedNumber}</span>
                        <span class="bed-row-type">${typeLabel}</span>
                        <span class="bed-row-status ${b.status}">${statusLabel}</span>
                        <span class="bed-row-wait"><i class="fas fa-clock"></i> Gen: ${gwt} | Cur: ${cwt}</span>
                    </div>`;
        }).join('')}
            </div>` : `<p class="no-beds-msg"><i class="fas fa-info-circle"></i> No beds in this department for selected hospital</p>`;

        return `
        <div class="bed-card">
            <div class="bed-card-header">
                <h4>${dept}</h4>
                <i class="fas ${deptInfo ? deptInfo.icon : 'fa-bed'} bed-icon" style="color: ${deptInfo ? deptInfo.color : '#888'}"></i>
            </div>
            <div class="bed-stats">
                <div class="stat-item">
                    <span class="value green-val">${stats.available}</span>
                    <span class="label">Available</span>
                </div>
                <div class="stat-item">
                    <span class="value occupied">${stats.occupied}</span>
                    <span class="label">Occupied</span>
                </div>
                <div class="stat-item">
                    <span class="value yellow-val">${stats.maintenance}</span>
                    <span class="label">Maint.</span>
                </div>
                <div class="stat-item">
                    <span class="value grey-val">${stats.occupiedWithWait}</span>
                    <span class="label">Uncertain</span>
                </div>
                <div class="stat-item">
                    <span class="value">${stats.total}</span>
                    <span class="label">Total</span>
                </div>
            </div>
            ${deptAvg !== null ? `
            <div class="dept-avg-wait">
                <i class="fas fa-hourglass-half"></i>
                Dept Avg Wait: <strong>${deptAvg} min</strong>
                <small>(from current wait times)</small>
            </div>` : ''}
            ${bedRows}
        </div>`;
    }).join('');

    bedsList.innerHTML = legend + deptCards;
}

// Hospital filter change
function filterBedsByHospital() {
    displayBeds();
}

// ── OPD Wait Times (now uses manual dept avg from bed current_wait_time) ──────
function displayOpdWaitTimes() {
    const opdList = document.getElementById('opdList');
    if (!opdList) return;

    const departments = ['General Ward', 'Cardiology', 'Orthopedics', 'Pediatrics', 'Neurology', 'Emergency', 'ICU'];

    opdList.innerHTML = departments.map(dept => {
        const deptAvg = getDeptAvgWaitTime(dept);
        const queueCount = hospitalData.opdQueue.filter(q => q.status === 'waiting' && q.department === dept).length;

        return `
            <div class="opd-card">
                <div class="opd-card-header">
                    <h4>${dept}</h4>
                    <div class="wait-time">
                        <span class="time">${deptAvg !== null ? deptAvg : '—'}</span>
                        <span class="label">min avg</span>
                    </div>
                </div>
                <div class="opd-info">
                    <div class="opd-info-item">
                        <span class="label">Patients in Queue</span>
                        <span class="value">${queueCount}</span>
                    </div>
                    <div class="opd-info-item">
                        <span class="label">Avg Dept Wait</span>
                        <span class="value">${deptAvg !== null ? deptAvg + ' min' : 'N/A (set by admin)'}</span>
                    </div>
                    <div class="opd-info-item">
                        <span class="label">Source</span>
                        <span class="value"><i class="fas fa-user-shield"></i> Admin Updated</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ── Appointment Form ──────────────────────────────────────────
function setupAppointmentForm() {
    const form = document.getElementById('appointmentForm');
    if (!form) return;

    const dateInput = document.getElementById('appointmentDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    setupFileDragDrop();

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Booking...';

        const bookingForOther = document.getElementById('bookForOther')?.classList.contains('active');

        const formData = {
            patientName: bookingForOther
                ? (document.getElementById('otherPatientName').value || 'Other Patient')
                : document.getElementById('patientName').value,
            phone: bookingForOther
                ? (document.getElementById('otherPatientPhone').value || PATIENT_PROFILE.phone)
                : document.getElementById('patientPhone').value,
            department: document.getElementById('department').value,
            date: document.getElementById('appointmentDate').value,
            time: document.getElementById('appointmentTime').value,
            reason: document.getElementById('reason').value
        };

        try {
            await addAppointment(formData);
            form.style.display = 'none';
            document.getElementById('appointmentSuccess').style.display = 'block';

            setTimeout(() => {
                form.reset();
                setBookingFor('myself');
                form.style.display = 'block';
                document.getElementById('appointmentSuccess').style.display = 'none';
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Book Appointment';
            }, 5000);
        } catch (err) {
            alert('Failed to book appointment: ' + err.message);
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Book Appointment';
        }
    });
}

// ── Navigation ────────────────────────────────────────────────
function showPatientView(viewName) {
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector(`[data-view="${viewName}"]`)?.classList.add('active');
    document.querySelectorAll('#patientApp .view-content').forEach(view => view.classList.remove('active'));

    if (viewName === 'beds') {
        document.getElementById('bedsView').classList.add('active');
        populateHospitalFilter();
        displayBeds();
    } else if (viewName === 'opd') {
        document.getElementById('opdView').classList.add('active');
        displayOpdWaitTimes();
    } else if (viewName === 'appointments') {
        document.getElementById('appointmentsView').classList.add('active');
    } else if (viewName === 'profile') {
        document.getElementById('profileView').classList.add('active');
    } else if (viewName === 'doctor') {
        document.getElementById('doctorView').classList.add('active');
        populateDoctorHospitalFilter();
        // Reset filters and show prompt
        const hospSel = document.getElementById('doctorHospitalFilter');
        const deptSel = document.getElementById('doctorDeptFilter');
        if (hospSel) hospSel.value = '';
        if (deptSel) { deptSel.innerHTML = '<option value="">— Choose a Department —</option>'; deptSel.disabled = true; }
        displayDoctors();
        displayMyDoctorAppointments();
    }
}

// Populate hospital filter dropdown
function populateHospitalFilter() {
    const sel = document.getElementById('hospitalFilter');
    if (!sel) return;
    sel.innerHTML = '<option value="0">🏥 All Hospitals</option>' +
        hospitalData.hospitals.map(h => `<option value="${h.id}">${h.name}</option>`).join('');
}

// ── Init ──────────────────────────────────────────────────────
function initPatientPortal() {
    populateHospitalFilter();
    displayBeds();
    displayOpdWaitTimes();
    setupAppointmentForm();
    setupBookDoctorForm();

    setInterval(() => {
        const activeView = document.querySelector('#patientApp .view-content.active');
        if (!activeView) return;
        if (activeView.id === 'bedsView') displayBeds();
        else if (activeView.id === 'opdView') displayOpdWaitTimes();
        else if (activeView.id === 'doctorView') displayMyDoctorAppointments();
    }, 30000);
}

// ── Exports ───────────────────────────────────────────────────
window.showPatientView = showPatientView;
window.updateOpdDisplay = displayOpdWaitTimes;
window.filterBedsByHospital = filterBedsByHospital;

// ── Booking For Logic ─────────────────────────────────────────
const PATIENT_PROFILE = {
    name: 'Yash Rathore',
    phone: '9876543210',
    address: 'Vaishali Nagar, Balsamand, Jodhpur (Raj.) - 342001',
    aadhar: '1111 2222 3333',
    emergencyContact: 'Ramesh Rathore',
    emergencyPhone: '9876543200'
};

function setBookingFor(choice) {
    const myselfBtn = document.getElementById('bookForMyself');
    const otherBtn = document.getElementById('bookForOther');
    const otherSection = document.getElementById('otherPatientSection');
    const namePhoneBlock = document.getElementById('myselfNamePhoneBlock');
    const nameInput = document.getElementById('patientName');
    const phoneInput = document.getElementById('patientPhone');

    if (choice === 'myself') {
        myselfBtn?.classList.add('active');
        otherBtn?.classList.remove('active');
        if (namePhoneBlock) namePhoneBlock.style.display = 'block';
        if (nameInput) { nameInput.value = PATIENT_PROFILE.name; nameInput.required = true; }
        if (phoneInput) { phoneInput.value = PATIENT_PROFILE.phone; phoneInput.required = true; }
        if (otherSection) { otherSection.style.display = 'none'; resetOtherPatientSection(); }
    } else {
        otherBtn?.classList.add('active');
        myselfBtn?.classList.remove('active');
        if (namePhoneBlock) namePhoneBlock.style.display = 'none';
        if (nameInput) { nameInput.value = ''; nameInput.required = false; }
        if (phoneInput) { phoneInput.value = ''; phoneInput.required = false; }
        if (otherSection) {
            otherSection.style.animation = 'none';
            otherSection.style.display = 'block';
            requestAnimationFrame(() => { otherSection.style.animation = ''; });
        }
    }
}

function resetOtherPatientSection() {
    ['otherPatientName', 'otherPatientAge', 'otherPatientPhone', 'otherPatientRelation', 'otherPatientAadhar'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    const fileInput = document.getElementById('otherPatientDocs');
    if (fileInput) fileInput.value = '';
    const filesList = document.getElementById('uploadedFilesList');
    if (filesList) filesList.innerHTML = '';
}

function handleFileUpload(input) {
    const filesList = document.getElementById('uploadedFilesList');
    if (!filesList || !input.files.length) return;
    const existingNames = Array.from(filesList.querySelectorAll('.file-name')).map(el => el.textContent);
    Array.from(input.files).forEach(file => {
        if (existingNames.includes(file.name)) return;
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        const ext = file.name.split('.').pop().toLowerCase();
        const icon = ext === 'pdf' ? 'fa-file-pdf' : (ext === 'png' || ext === 'jpg' || ext === 'jpeg') ? 'fa-file-image' : 'fa-file';
        const chip = document.createElement('div');
        chip.className = 'uploaded-file-chip';
        chip.innerHTML = `
            <i class="fas ${icon}"></i>
            <span class="file-name" title="${file.name}">${file.name}</span>
            <span class="file-size">${sizeMB} MB</span>
            <button type="button" class="remove-file" title="Remove" onclick="this.closest('.uploaded-file-chip').remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        filesList.appendChild(chip);
    });
}

function setupFileDragDrop() {
    const zone = document.getElementById('fileDropZone');
    const input = document.getElementById('otherPatientDocs');
    if (!zone || !input) return;
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', e => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        input.files = e.dataTransfer.files;
        handleFileUpload(input);
    });
}

window.setBookingFor = setBookingFor;
window.handleFileUpload = handleFileUpload;

// ── Doctor Appointment Feature ────────────────────────────────

// Populate the hospital dropdown from loaded hospital data
function populateDoctorHospitalFilter() {
    const sel = document.getElementById('doctorHospitalFilter');
    if (!sel) return;
    sel.innerHTML = '<option value="">— Choose a Hospital —</option>' +
        hospitalData.hospitals.map(h => `<option value="${h.name}">${h.name}</option>`).join('');
}

// When hospital changes: populate dept dropdown with departments that have doctors here
function onDoctorHospitalChange() {
    const hospSel = document.getElementById('doctorHospitalFilter');
    const deptSel = document.getElementById('doctorDeptFilter');
    if (!hospSel || !deptSel) return;

    const selectedHosp = hospSel.value;
    if (!selectedHosp) {
        deptSel.innerHTML = '<option value="">— Choose a Department —</option>';
        deptSel.disabled = true;
        displayDoctors();
        return;
    }

    // Find which departments have doctors in this hospital
    const depts = [...new Set(
        hospitalData.doctors
            .filter(d => d.hospitalName === selectedHosp)
            .map(d => d.department)
    )].sort();

    deptSel.innerHTML = '<option value="">— All Departments —</option>' +
        depts.map(dept => `<option value="${dept}">${dept}</option>`).join('');
    deptSel.disabled = false;

    // Show all doctors for this hospital (no dept filter yet)
    displayDoctors();
}

function displayDoctors() {
    const grid = document.getElementById('doctorGrid');
    if (!grid) return;

    const selectedHosp = document.getElementById('doctorHospitalFilter')?.value || '';
    const selectedDept = document.getElementById('doctorDeptFilter')?.value || '';

    // If no hospital selected yet, show a prompt
    if (!selectedHosp) {
        grid.innerHTML = `
            <div class="doctor-select-prompt">
                <i class="fas fa-hospital"></i>
                <h3>Select a Hospital First</h3>
                <p>Choose a hospital above to see available doctors.</p>
            </div>`;
        return;
    }

    // Filter doctors by hospital (and optionally department)
    let doctors = hospitalData.doctors.filter(d => d.hospitalName === selectedHosp);
    if (selectedDept) {
        doctors = doctors.filter(d => d.department === selectedDept);
    }

    if (doctors.length === 0) {
        grid.innerHTML = `<div class="empty-state"><i class="fas fa-user-md"></i><h3>No doctors found</h3><p>Try a different selection</p></div>`;
        return;
    }

    grid.innerHTML = doctors.map(doc => `
        <div class="doctor-card">
            <div class="doctor-card-header">
                <div class="doctor-avatar ${doc.available ? 'available-doc' : 'unavailable-doc'}">
                    <i class="fas fa-user-md"></i>
                </div>
                <div class="doctor-info">
                    <h4>${doc.name}</h4>
                    <span class="doctor-specialty">${doc.specialty}</span>
                </div>
            </div>
            <div class="doctor-meta">
                <span><i class="fas fa-stethoscope"></i> ${doc.department}</span>
                <span><i class="fas fa-briefcase-medical"></i> ${doc.experience} exp.</span>
            </div>
            <div class="doctor-availability ${doc.available ? 'doc-available' : 'doc-unavailable'}">
                <i class="fas fa-circle" style="font-size:8px"></i>
                ${doc.available ? 'Available Today' : 'Not Available'}
            </div>
            <button class="doctor-book-btn" onclick="openBookDoctorModal(${doc.id})"
                ${!doc.available ? 'disabled' : ''}>
                <i class="fas fa-calendar-plus"></i>
                ${doc.available ? 'Book Appointment' : 'Unavailable'}
            </button>
        </div>
    `).join('');
}

function filterDoctors() {
    displayDoctors();
}

function openBookDoctorModal(doctorId) {
    const doc = hospitalData.doctors.find(d => d.id === doctorId);
    if (!doc) return;
    document.getElementById('selectedDoctorName').value = doc.name;
    document.getElementById('selectedDoctorId').value = doc.id;
    document.getElementById('selectedDoctorDept').value = doc.department;
    // Set min date
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('doctorApptDate');
    if (dateInput) { dateInput.value = ''; dateInput.setAttribute('min', today); }
    // Reset other fields
    const timeInput = document.getElementById('doctorApptTime');
    if (timeInput) timeInput.value = '';
    const reasonInput = document.getElementById('doctorApptReason');
    if (reasonInput) reasonInput.value = '';
    document.getElementById('bookDoctorModal').classList.add('active');
}

function setupBookDoctorForm() {
    const form = document.getElementById('bookDoctorForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        const doctorId = parseInt(document.getElementById('selectedDoctorId').value);
        const doctorName = document.getElementById('selectedDoctorName').value;
        const department = document.getElementById('selectedDoctorDept').value;
        const date = document.getElementById('doctorApptDate').value;
        const time = document.getElementById('doctorApptTime').value;
        const reason = document.getElementById('doctorApptReason').value;
        const conditionSeverity = document.getElementById('doctorApptSeverity')?.value || 'not_specified';

        addDoctorAppointment(
            doctorId, doctorName, department, date, time, reason,
            PATIENT_PROFILE.name, PATIENT_PROFILE.phone, conditionSeverity
        );

        closeModal('bookDoctorModal');
        form.reset();
        displayMyDoctorAppointments();

        // Show toast
        let toast = document.getElementById('patientToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'patientToast';
            toast.className = 'admin-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = `✅ Appointment with ${doctorName} booked!`;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    });
}

function displayMyDoctorAppointments() {
    const list = document.getElementById('myDoctorApptsList');
    if (!list) return;
    const appts = getMyDoctorAppointments(PATIENT_PROFILE.name);
    if (appts.length === 0) {
        list.innerHTML = `<p style="color:#9E9E9E;font-size:14px;text-align:center;padding:16px 0;">No doctor appointments yet. Book one above!</p>`;
        return;
    }
    list.innerHTML = appts.map(a => {
        const d = new Date(a.date);
        const dateStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        return `
            <div class="my-doctor-appt-card ${a.status}">
                <div class="my-appt-info">
                    <h5><i class="fas fa-user-md"></i> ${a.doctorName}</h5>
                    <p>${a.department} &bull; ${dateStr} at ${a.time}</p>
                    ${a.reason ? `<p style="margin-top:2px">${a.reason}</p>` : ''}
                </div>
                <span class="my-appt-status ${a.status}">${a.status}</span>
            </div>
        `;
    }).join('');
}

// ── Init updates ──────────────────────────────────────────────
// Assuming initPatientPortal is defined elsewhere and this file contributes to its initialization.
// The instruction implies that setupBookDoctorForm should be called directly by initPatientPortal.
// Since initPatientPortal is not in this file, and to remove the wrapper,
// we'll assume setupBookDoctorForm is now called by the main initPatientPortal function.

window.filterDoctors = filterDoctors;
window.openBookDoctorModal = openBookDoctorModal;
window.onDoctorHospitalChange = onDoctorHospitalChange;
window.populateDoctorHospitalFilter = populateDoctorHospitalFilter;
