# 🏥 Hospital Queue & Bed Management System
## Project Summary — Version 2.0

---

## 📌 Quick Overview

| Item | Detail |
|------|--------|
| **Project Type** | Multi-portal Web Application (Frontend + Optional Backend) |
| **Purpose** | Hospital resource management & patient flow optimisation |
| **Users** | Patients & Hospital Administration Staff |
| **Tech Stack** | HTML5, CSS3, Vanilla JS, Chart.js, Node.js (optional), PostgreSQL (optional) |
| **Key Algorithm** | Simple Moving Average for wait-time prediction |
| **Languages** | English, Hindi, Marathi (runtime switching) |

---

## 🎯 Problem Statement

Hospitals struggle with:
- Opaque bed availability forcing patients to physically visit multiple hospitals
- Uncertain, inaccurate OPD wait-time estimates
- Fragmented appointment systems with no real-time admin visibility

**This system solves all three** with live data, intelligent algorithms, and a dual-portal interface.

---

## ✨ Implemented Features

### 🔵 Patient Portal

| Feature | Description | Status |
|---------|-------------|--------|
| Multi-language UI | English / Hindi / Marathi selector on landing | ✅ |
| Bed Availability | Hospital + department filter; colour-coded per-bed rows | ✅ |
| OPD Wait Times | Live estimates with trend arrows (↑↓→) | ✅ |
| Appointment Booking | Book for self or others; document upload; Aadhar optional | ✅ |
| Doctor Booking | Hospital → Department → Doctor cascading filter; book modal | ✅ |
| My Profile | Name, age, phone, address, Aadhar, emergency contacts | ✅ |
| Mobile Responsive | Bottom-nav, single-column layouts for small screens | ✅ |

### 🟣 Admin Portal

| Feature | Description | Status |
|---------|-------------|--------|
| Analytics Dashboard | 4 KPI cards + per-dept pie charts (Chart.js) | ✅ |
| Hospital Management | Add hospital → auto-creates 3 starter beds | ✅ |
| Bed Management | Add/edit/delete; set general & current wait times | ✅ |
| OPD Queue | Add patients, urgent priority, mark complete | ✅ |
| Appointment Mgmt | Filter all/pending/confirmed/completed; confirm/complete | ✅ |
| Doctor Appt Mgmt | Review & manage patient-booked doctor appointments | ✅ |

### 🧮 Moving Average Algorithm

| Feature | Detail |
|---------|--------|
| Window size | Last 5 consultation times |
| Scope | Per department, per hospital |
| Update trigger | Whenever a patient is marked "complete" in OPD queue |
| Queue factor | Total wait = avg × queue position |
| Trend detection | Compares last 3 vs previous 3 to flag rising/falling/stable |
| Weighted variant | More weight to recent consultations |

---

## 🏗️ Architecture

### Data Flow
```
Landing Page
  ↓ Language Selection → i18n.js
  ↓ Role Selection
Patient / Admin Portal
  ↓ User Action
  ↓ JS event handler (patient.js / admin.js)
  ↓ data.js  ←→  localStorage
  ↓ movingAverage.js  (recalculate wait times)
  ↓ DOM update  (re-render cards / lists)
```

### File Roles

| File | Responsibility |
|------|---------------|
| `index.html` | All HTML: landing, patient portal, admin portal, modals |
| `css/style.css` | Complete styling — dark glassmorphism theme, responsive |
| `js/main.js` | Navigation, language switching, blur-overlay helpers |
| `js/data.js` | localStorage CRUD, sample data, reset/clear utilities |
| `js/movingAverage.js` | SMA algorithm, queue stats, trend detection |
| `js/patient.js` | Bed display, OPD cards, appointment & doctor booking forms |
| `js/admin.js` | Dashboard KPIs, pie charts, bed/queue/appointment management |
| `js/i18n.js` | Translation strings for EN / HI / MR |
| `js/api.js` | Fetch helpers for optional backend API calls |
| `server.js` | Express REST API (optional, needs PostgreSQL) |

---

## 🧮 Algorithm Detail

### Simple Moving Average (SMA)

```
Window W = [t₁, t₂, t₃, t₄, t₅]   (minutes, most recent consultation times)
SMA = (t₁ + t₂ + t₃ + t₄ + t₅) / 5

Predicted wait for position p:
  waitTime = SMA × p
```

**Example — Cardiology queue:**
```
W = [25, 30, 22, 28, 26]  →  SMA = 26.2 min
Patient at position 3:  wait ≈ 26.2 × 3 = 78.6 ≈ 79 min
```

---

## 💾 LocalStorage Schema

```javascript
{
  hospitals:           [...],   // { id, name, address, phone, dept }
  beds:                [...],   // { id, hospitalId, dept, type, number, status, genWait, currWait }
  opdQueue:            [...],   // { id, name, dept, priority, queueNum, timestamp }
  appointments:        [...],   // { id, name, phone, dept, date, time, reason, status, ... }
  doctorAppointments:  [...],   // { id, doctorId, patientName, date, time, status }
  completionTimes:     { "Dept": [15,18,...] },
  queueCounter:        N,
  appointmentCounter:  N
}
```

---

## 📊 Sample Data

| Entity | Count |
|--------|-------|
| Hospitals | 2 pre-seeded |
| Total Beds | 118 across 6+ departments |
| OPD Queue | 6 patients (mixed priority) |
| Appointments | 4 (pending + confirmed) |
| Doctors | Multiple per department |
| Languages supported | 3 |

---

## 📚 Technologies Used

| Layer | Tools |
|-------|-------|
| UI Structure | HTML5 semantic |
| Styling | CSS3 — Flexbox, Grid, CSS Variables, animations |
| Logic | Vanilla JavaScript ES6+ |
| Charts | Chart.js v3 (CDN) |
| Icons | Font Awesome 6 (CDN) |
| Fonts | Google Fonts — Inter |
| Persistence | LocalStorage API |
| Backend (opt.) | Node.js 18+, Express 4 |
| Database (opt.) | PostgreSQL 15+ |

---

## 📈 Performance

| Metric | Target | Status |
|--------|--------|--------|
| Initial load | < 1 s | ✅ |
| Auto-refresh interval | 30 s | ✅ |
| Animations | 60 fps | ✅ |
| Mobile usability | Touch-friendly | ✅ |

---

## 🎓 Learning Outcomes

1. **Multi-language i18n** without external libraries
2. **Algorithm implementation** — Moving Average in a real UI
3. **Cascading filters** — Hospital → Department → Doctor
4. **Responsive design** — Mobile-first with bottom navigation
5. **Modular JS** — Separated concerns across 7 JS files
6. **LocalStorage CRUD** — Data persistence without a database
7. **Optional backend** — Express + PostgreSQL integration path

---

## 🔮 Future Enhancements

### Phase 2 (Backend)
- [ ] JWT authentication for admin
- [ ] Real-time WebSocket bed updates
- [ ] Full PostgreSQL persistence

### Phase 3 (Advanced)
- [ ] SMS/Email notifications via Twilio / SendGrid
- [ ] Doctor scheduling calendar
- [ ] Patient medical records

### Phase 4 (Enterprise)
- [ ] Multi-tenant (multiple hospital groups)
- [ ] AI-powered occupancy prediction
- [ ] EHR system integration

---

**Status:** ✅ Complete & Fully Functional  
*Last Updated: 2026-02-27 | Version: 2.0.0*
