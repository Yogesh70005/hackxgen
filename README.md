# 🏥 Hospital Queue & Bed Management System

A full-featured, multi-lingual hospital management web application with real-time bed availability, OPD queue management, doctor appointment booking, and an analytics dashboard. Powered by a **Moving Average Algorithm** for intelligent wait-time prediction.

---

## 📋 Project Overview

The system provides two fully-featured portals:

| Portal | Users | Key Capabilities |
|--------|-------|-----------------|
| **Patient Portal** | Patients | Bed availability, OPD wait times, appointment booking, doctor booking, profile |
| **Admin Portal** | Hospital Staff | Bed & hospital management, OPD queue, appointments, doctor appointments, analytics |

---

## ✨ Features

### 🌐 Multi-Language Support
- English, Hindi (हिंदी), Marathi (मराठी)
- Language selector on the landing page (Step 1)
- Full UI translation using `js/i18n.js`

### 🔵 Patient Portal
- **Bed Availability** — Live status per department, per hospital, with per-bed details and colour legend
- **OPD Wait Times** — Department-wise live estimates powered by the moving average algorithm
- **Appointment Booking** — Book for yourself or someone else, with document upload, date/time/department selection
- **Doctor Booking** — Browse doctors by hospital → department → availability; book a time slot
- **My Profile** — Personal info, Aadhar display, emergency contacts

### 🟣 Admin Portal
- **Analytics Dashboard** — 4 KPI stats, per-department bed-utilisation pie charts (Chart.js)
- **Hospital Management** — Add hospitals (auto-creates 3 starter beds), view bed summaries
- **Bed Management** — Add/edit/delete beds; set general & current wait times per bed
- **OPD Queue Management** — Add patients, mark complete, handle urgent priority
- **Appointment Management** — Filter by status (All/Pending/Confirmed/Completed), confirm & complete
- **Doctor Appointment Management** — Manage patient-booked doctor appointments

### 🧮 Moving Average Algorithm
- Window of last **5** patient consultation times per department
- Real-time recalculation as patients are completed
- Trend detection (rising / falling / stable)
- Queue position multiplier for total wait estimate

---

## 🚀 Getting Started

### Option A — Open directly in browser
1. Double-click `index.html` — the app opens without any server needed.

### Option B — Live Server in VS Code (recommended for development)
1. Install **VS Code** and the **Live Server** extension (by Ritwick Dey).
2. Open this folder in VS Code (`File → Open Folder`).
3. Right-click `index.html` → **Open with Live Server**.
4. App opens at `http://127.0.0.1:5500`.

### Option C — Node.js backend server
```bash
npm install
npm start        # starts server.js on port 3000
```
> Requires Node.js & a configured PostgreSQL database (see `.env`).

---

## 📁 Project Structure

```
HackGenX Project/
├── index.html              ← Single-page application (all portals)
├── server.js               ← Express backend (Node.js)
├── package.json
├── .env                    ← DB config (not committed)
│
├── css/
│   └── style.css           ← All styles, responsive design, animations
│
├── js/
│   ├── main.js             ← App init, navigation, language switching
│   ├── data.js             ← localStorage CRUD, sample data
│   ├── movingAverage.js    ← SMA algorithm & queue statistics
│   ├── patient.js          ← Patient portal logic
│   ├── admin.js            ← Admin portal logic
│   ├── i18n.js             ← Multi-language translation strings
│   └── api.js              ← API helper (backend integration)
│
├── routes/                 ← Express route handlers
├── db/                     ← Database connection & schema
│
├── README.md               ← This file
├── PROJECT_SUMMARY.md      ← Technical overview
├── PROJECT_CHECKLIST.md    ← Feature & delivery checklist
└── PROJECT_GUIDE.html      ← Visual interactive guide
```

---

## 🔧 How It Works

### Moving Average Algorithm

```javascript
// Last 5 patients (minutes): [15, 18, 12, 20, 16]
const avg = (15+18+12+20+16) / 5;   // → 16.2 min
// Position 3 in queue:
const totalWait = avg * 3;            // → 48.6 ≈ 49 min
```

### Data Persistence
All data lives in **localStorage** (no backend required for the frontend-only flow):
- `beds`, `hospitals`, `opdQueue`, `appointments`, `doctorAppointments`
- `completionTimes` — per-department arrays used by the algorithm
- Auto-saves on every change; survives refresh

---

## 🎨 Technologies Used

| Technology | Purpose |
|------------|---------|
| HTML5 | Semantic, single-page structure |
| CSS3 (Flexbox + Grid) | Layout, responsive design, animations |
| Vanilla JavaScript ES6+ | All app logic |
| Chart.js | Pie charts on admin dashboard |
| Font Awesome 6 | Icons throughout the UI |
| Google Fonts (Inter) | Typography |
| LocalStorage API | Client-side data persistence |
| Node.js + Express (optional) | Backend server |
| PostgreSQL (optional) | Database |

---

## 📱 Responsive Design

| Device | Breakpoint | Notes |
|--------|-----------|-------|
| Mobile | 320 – 767 px | Single-column, bottom nav |
| Tablet | 768 – 1023 px | 2-column grids |
| Desktop | 1024 px + | Multi-column, full features |

---

## 🐛 Debug Commands (Browser Console)

```javascript
hospitalData                                    // view all data
movingAverage.getAllDepartmentWaitTimes()        // department wait times
movingAverage.getQueueStats('Cardiology')       // dept stats
resetSampleData()                               // reset to defaults
clearAllData()                                  // wipe everything
```

---

## 🔐 Future Enhancements

- [ ] User authentication (login / signup)
- [ ] SMS / Email appointment notifications
- [ ] Doctor scheduling calendar
- [ ] Patient medical history
- [ ] PDF report export
- [ ] Real-time WebSocket updates
- [ ] Mobile app (React Native / Flutter)

---

## 🆘 Troubleshooting

| Problem | Solution |
|---------|---------|
| Blank page | Check console (F12) for JS errors |
| Data missing | Run `resetSampleData()` in console |
| Charts not showing | Check internet connection (Chart.js via CDN) |
| Live Server not working | Restart VS Code, verify port 5500 is free |

---

**Status:** ✅ Complete & fully functional  
*Last Updated: 2026-02-27 | Version: 2.0.0*
