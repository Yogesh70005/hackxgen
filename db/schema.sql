-- ============================================================
-- Hospital Management System - PostgreSQL Database Schema
-- Run this file ONCE to create your database tables
-- ============================================================

-- Create database (run this separately in psql if needed)
-- CREATE DATABASE hospital_db;

-- Drop tables if they exist (for fresh setup)
DROP TABLE IF EXISTS doctor_appointments;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS completion_times;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS opd_queue;
DROP TABLE IF EXISTS beds;
DROP TABLE IF EXISTS hospitals;
DROP TABLE IF EXISTS counters;

-- ============================================================
-- HOSPITALS TABLE
-- ============================================================
CREATE TABLE hospitals (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    address TEXT,
    phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- BEDS TABLE
-- ============================================================
CREATE TABLE beds (
    id SERIAL PRIMARY KEY,
    hospital_id INTEGER REFERENCES hospitals(id) ON DELETE CASCADE,
    department VARCHAR(100) NOT NULL,
    bed_number VARCHAR(50) NOT NULL UNIQUE,
    bed_type VARCHAR(50) DEFAULT 'general' CHECK (bed_type IN ('general', 'private', 'semi-private')),
    status VARCHAR(30) NOT NULL DEFAULT 'available'
        CHECK (status IN ('available', 'occupied', 'maintenance', 'occupied_with_wait')),
    general_wait_time INTEGER DEFAULT NULL,
    current_wait_time INTEGER DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- OPD QUEUE TABLE
-- ============================================================
CREATE TABLE opd_queue (
    id SERIAL PRIMARY KEY,
    queue_number INTEGER NOT NULL,
    patient_name VARCHAR(200) NOT NULL,
    department VARCHAR(100) NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'normal'
        CHECK (priority IN ('normal', 'urgent')),
    check_in_time BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'waiting'
        CHECK (status IN ('waiting', 'completed', 'removed')),
    completion_time BIGINT
);

-- ============================================================
-- APPOINTMENTS TABLE
-- ============================================================
CREATE TABLE appointments (
    id SERIAL PRIMARY KEY,
    appointment_number INTEGER NOT NULL,
    patient_name VARCHAR(200) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    address TEXT,
    aadhar VARCHAR(20),
    emergency_contact VARCHAR(200),
    emergency_phone VARCHAR(50),
    department VARCHAR(100) NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(10) NOT NULL,
    reason TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- COMPLETION TIMES TABLE (for moving average algorithm)
-- ============================================================
CREATE TABLE completion_times (
    id SERIAL PRIMARY KEY,
    department VARCHAR(100) NOT NULL,
    time_minutes INTEGER NOT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- DOCTORS TABLE
-- ============================================================
CREATE TABLE doctors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    department VARCHAR(100) NOT NULL,
    specialization VARCHAR(200),
    qualification VARCHAR(200),
    available_days VARCHAR(100) DEFAULT 'Mon-Sat',
    available_slots TEXT DEFAULT '09:00,10:00,11:00,14:00,15:00,16:00',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- DOCTOR APPOINTMENTS TABLE
-- ============================================================
CREATE TABLE doctor_appointments (
    id SERIAL PRIMARY KEY,
    appt_number INTEGER NOT NULL,
    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    patient_name VARCHAR(200) NOT NULL,
    phone VARCHAR(50),
    address TEXT,
    aadhar VARCHAR(20),
    emergency_contact VARCHAR(200),
    emergency_phone VARCHAR(50),
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(10) NOT NULL,
    reason TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- COUNTERS TABLE (for queue numbers and appointment numbers)
-- ============================================================
CREATE TABLE counters (
    name VARCHAR(50) PRIMARY KEY,
    value INTEGER NOT NULL DEFAULT 1
);

INSERT INTO counters (name, value) VALUES ('queue_counter', 1), ('appointment_counter', 1), ('doctor_appt_counter', 1);

-- ============================================================
-- SAMPLE DOCTORS
-- ============================================================
INSERT INTO doctors (name, department, specialization, qualification, available_days, available_slots) VALUES
    ('Dr. Ramesh Sharma',   'Cardiology',   'Interventional Cardiology', 'MBBS, MD, DM Cardiology', 'Mon-Sat', '09:00,10:00,11:00,14:00,15:00'),
    ('Dr. Priya Mehta',     'Orthopedics',  'Joint Replacement Surgery',  'MBBS, MS Ortho',           'Mon-Fri', '09:00,10:00,11:00,14:00,15:00,16:00'),
    ('Dr. Suresh Patel',    'Neurology',    'Neurological Disorders',     'MBBS, DM Neurology',       'Tue,Thu,Sat', '10:00,11:00,14:00,15:00'),
    ('Dr. Anjali Singh',    'Pediatrics',   'Child Development & Care',   'MBBS, MD Pediatrics',      'Mon-Sat', '09:00,10:00,11:00,14:00,15:00,16:00'),
    ('Dr. Vikram Rathore',  'Emergency',    'Emergency Medicine',          'MBBS, DNB Emergency',      'Mon-Sat', '09:00,12:00,15:00,18:00'),
    ('Dr. Kavitha Nair',    'General Ward', 'Internal Medicine',           'MBBS, MD General Medicine','Mon-Sat', '09:00,10:00,11:00,14:00,15:00,16:00'),
    ('Dr. Arjun Kapoor',    'ICU',          'Critical Care Medicine',      'MBBS, MD, IDCCM',          'Mon-Fri', '10:00,11:00,14:00,15:00');


-- Sample Hospital
INSERT INTO hospitals (id, name, address, phone) VALUES
    (1, 'City General Hospital', 'Station Road, Jodhpur, Rajasthan - 342001', '+91-291-2636000'),
    (2, 'Apollo Specialty Hospital', 'Residency Road, Jodhpur, Rajasthan - 342003', '+91-291-5100000');

-- Sample Beds (hospital_id = 1)
INSERT INTO beds (hospital_id, department, bed_number, bed_type, status, general_wait_time, current_wait_time) VALUES
    -- Emergency
    (1, 'Emergency', 'EME-001', 'general', 'available', 15, 0),
    (1, 'Emergency', 'EME-002', 'general', 'available', 15, 0),
    (1, 'Emergency', 'EME-003', 'private', 'available', 10, 0),
    (1, 'Emergency', 'EME-004', 'semi-private', 'available', 12, 0),
    (1, 'Emergency', 'EME-005', 'general', 'available', 15, 0),
    (1, 'Emergency', 'EME-006', 'general', 'available', 15, 0),
    (1, 'Emergency', 'EME-007', 'general', 'occupied', 15, 45),
    (1, 'Emergency', 'EME-008', 'private', 'occupied', 10, 30),
    (1, 'Emergency', 'EME-009', 'semi-private', 'occupied_with_wait', 12, 60),
    (1, 'Emergency', 'EME-010', 'general', 'maintenance', 20, 90),
    -- General Ward
    (1, 'General Ward', 'GEN-001', 'general', 'available', 20, 0),
    (1, 'General Ward', 'GEN-002', 'general', 'available', 20, 0),
    (1, 'General Ward', 'GEN-003', 'private', 'available', 15, 0),
    (1, 'General Ward', 'GEN-004', 'semi-private', 'available', 18, 0),
    (1, 'General Ward', 'GEN-005', 'general', 'available', 20, 0),
    (1, 'General Ward', 'GEN-006', 'general', 'occupied', 20, 35),
    (1, 'General Ward', 'GEN-007', 'private', 'occupied', 15, 25),
    (1, 'General Ward', 'GEN-008', 'semi-private', 'occupied_with_wait', 18, 50),
    -- ICU
    (1, 'ICU', 'ICU-001', 'general', 'available', 60, 0),
    (1, 'ICU', 'ICU-002', 'private', 'available', 45, 0),
    (1, 'ICU', 'ICU-003', 'semi-private', 'available', 50, 0),
    (1, 'ICU', 'ICU-004', 'general', 'occupied', 60, 120),
    (1, 'ICU', 'ICU-005', 'private', 'occupied', 45, 90),
    -- Cardiology
    (1, 'Cardiology', 'CAR-001', 'general', 'available', 30, 0),
    (1, 'Cardiology', 'CAR-002', 'private', 'available', 25, 0),
    (1, 'Cardiology', 'CAR-003', 'semi-private', 'available', 28, 0),
    (1, 'Cardiology', 'CAR-004', 'general', 'occupied', 30, 55),
    (1, 'Cardiology', 'CAR-005', 'private', 'occupied_with_wait', 25, 70),
    -- Orthopedics
    (1, 'Orthopedics', 'ORT-001', 'general', 'available', 25, 0),
    (1, 'Orthopedics', 'ORT-002', 'private', 'available', 20, 0),
    (1, 'Orthopedics', 'ORT-003', 'semi-private', 'available', 22, 0),
    (1, 'Orthopedics', 'ORT-004', 'general', 'occupied', 25, 40),
    -- Pediatrics
    (1, 'Pediatrics', 'PED-001', 'general', 'available', 15, 0),
    (1, 'Pediatrics', 'PED-002', 'private', 'available', 12, 0),
    (1, 'Pediatrics', 'PED-003', 'general', 'occupied', 15, 30),
    -- Apollo Hospital beds (hospital_id = 2)
    (2, 'Emergency', 'APO-EME-001', 'general', 'available', 10, 0),
    (2, 'Emergency', 'APO-EME-002', 'private', 'available', 8, 0),
    (2, 'Emergency', 'APO-EME-003', 'semi-private', 'occupied', 10, 25),
    (2, 'General Ward', 'APO-GEN-001', 'general', 'available', 18, 0),
    (2, 'General Ward', 'APO-GEN-002', 'private', 'available', 15, 0),
    (2, 'General Ward', 'APO-GEN-003', 'semi-private', 'occupied_with_wait', 18, 45),
    (2, 'ICU', 'APO-ICU-001', 'general', 'available', 50, 0),
    (2, 'ICU', 'APO-ICU-002', 'private', 'available', 40, 0),
    (2, 'ICU', 'APO-ICU-003', 'semi-private', 'occupied', 50, 100);

-- Sample OPD Queue
INSERT INTO opd_queue (queue_number, patient_name, department, priority, check_in_time, status) VALUES
    (1, 'Rahul Sharma', 'General Ward', 'normal', EXTRACT(EPOCH FROM NOW())*1000 - 1500000, 'waiting'),
    (2, 'Priya Patel', 'Cardiology', 'urgent', EXTRACT(EPOCH FROM NOW())*1000 - 1200000, 'waiting'),
    (3, 'Amit Singh', 'Orthopedics', 'normal', EXTRACT(EPOCH FROM NOW())*1000 - 900000, 'waiting'),
    (4, 'Sunita Mehta', 'Pediatrics', 'normal', EXTRACT(EPOCH FROM NOW())*1000 - 600000, 'waiting'),
    (5, 'Vikram Joshi', 'General Ward', 'urgent', EXTRACT(EPOCH FROM NOW())*1000 - 300000, 'waiting');

UPDATE counters SET value = 6 WHERE name = 'queue_counter';

-- Sample Appointments (with full patient details)
INSERT INTO appointments (appointment_number, patient_name, phone, address, aadhar, emergency_contact, emergency_phone, department, appointment_date, appointment_time, reason, status) VALUES
    (1, 'Yash Rathore', '9876543210', 'Vaishali Nagar, Balsamand, Jodhpur (Raj.) - 342001', '1111 2222 3333', 'Ramesh Rathore', '9876543200', 'Cardiology', CURRENT_DATE, '10:00', 'Regular Heart Checkup', 'confirmed'),
    (2, 'Priya Sharma', '9812345678', 'Sardarpura, Jodhpur, Rajasthan - 342003', '4444 5555 6666', 'Suresh Sharma', '9812345670', 'Orthopedics', CURRENT_DATE, '14:00', 'Knee pain & physiotherapy consultation', 'pending'),
    (3, 'Rohan Mehta', '9845671234', 'Paota, Jodhpur, Rajasthan - 342006', '7777 8888 9999', 'Anita Mehta', '9845671230', 'Pediatrics', CURRENT_DATE + 1, '09:00', 'Child vaccination & growth checkup', 'confirmed'),
    (4, 'Anjali Singh', '9867453210', 'Ratanada, Jodhpur, Rajasthan - 342001', '2222 3333 4444', 'Deepak Singh', '9867453200', 'General Ward', CURRENT_DATE + 1, '11:00', 'General health consultation', 'pending');

UPDATE counters SET value = 5 WHERE name = 'appointment_counter';

-- Sample completion times for moving average
INSERT INTO completion_times (department, time_minutes) VALUES
    ('General Ward', 15), ('General Ward', 18), ('General Ward', 12), ('General Ward', 20), ('General Ward', 16),
    ('Cardiology', 25), ('Cardiology', 30), ('Cardiology', 22), ('Cardiology', 28), ('Cardiology', 26),
    ('Orthopedics', 20), ('Orthopedics', 18), ('Orthopedics', 22), ('Orthopedics', 19), ('Orthopedics', 21),
    ('Pediatrics', 12), ('Pediatrics', 15), ('Pediatrics', 10), ('Pediatrics', 14), ('Pediatrics', 13),
    ('Neurology', 30), ('Neurology', 35), ('Neurology', 28), ('Neurology', 32), ('Neurology', 31);

-- Done!
SELECT 'Database setup complete!' AS status;
