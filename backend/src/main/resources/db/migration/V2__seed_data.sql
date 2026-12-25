-- ============================================================================
-- V2__seed_data.sql
-- AeroHub Seed Data matching all 17 Frontend Screens
-- Default demo password (synced by DataInitializer): AeroHub@2026
-- ============================================================================

-- 1. Gates (Concourse A & B)
INSERT INTO gates (code, concourse, status) VALUES
('A1', 'Concourse A', 'OCCUPIED'),
('A2', 'Concourse A', 'OCCUPIED'),
('A3', 'Concourse A', 'OCCUPIED'),
('A4', 'Concourse A', 'OCCUPIED'),
('A5', 'Concourse A', 'OCCUPIED'),
('A6', 'Concourse A', 'OCCUPIED'),
('A7', 'Concourse A', 'OCCUPIED'),
('A8', 'Concourse A', 'OCCUPIED'),
('A9', 'Concourse A', 'OCCUPIED'),
('A10', 'Concourse A', 'AVAILABLE'),
('A11', 'Concourse A', 'OCCUPIED'),
('A12', 'Concourse A', 'OCCUPIED'),
('B12', 'Concourse B', 'BOARDING'),
('B18', 'Concourse B', 'BOARDING'),
('B19', 'Concourse B', 'BOARDING'),
('B24', 'Concourse B', 'DELAYED'),
('B28', 'Concourse B', 'OCCUPIED')
ON CONFLICT (code) DO NOTHING;

-- 2. Gate Assignment Timeline Blocks (Admin Gantt A1-A12)
INSERT INTO gate_assignments (gate_code, flight_label, start_hour, end_hour, tone) VALUES
('A1', 'LX 160 · NRT', 2.0, 5.5, 'onTime'),
('A1', 'BA 713 · LHR', 13.0, 16.0, 'delay'),
('A1', 'SK 604 · CPH', 18.5, 22.0, 'scheduled'),
('A2', 'EK 088 · DXB', 6.0, 9.8, 'onTime'),
('A2', 'QR 096 · DOH', 15.5, 19.0, 'scheduled'),
('A3', 'UA 053 · IAD', 8.5, 12.2, 'onTime'),
('A3', 'KL 1958 · AMS', 19.5, 22.8, 'scheduled'),
('A4', 'SQ 469 · SIN', 3.8, 7.2, 'onTime'),
('A4', 'LH 455 · FRA', 13.5, 16.0, 'delay'),
('A5', 'LX 138 · HKG', 7.2, 10.6, 'onTime'),
('A5', 'AF 1115 · CDG', 15.0, 17.5, 'scheduled'),
('A6', 'UL 504 · CMB', 11.4, 14.6, 'scheduled'),
('A6', 'TK 1910 · IST', 17.2, 20.6, 'scheduled'),
('A7', 'DL 067 · JFK', 4.8, 8.4, 'onTime'),
('A7', 'IB 3473 · MAD', 14.0, 16.8, 'delay'),
('A8', 'AC 881 · YYZ', 10.0, 13.4, 'onTime'),
('A8', 'LX 288 · JNB', 16.5, 20.4, 'scheduled'),
('A9', 'OS 562 · VIE', 2.8, 5.8, 'onTime'),
('A9', 'TP 931 · LIS', 18.2, 21.4, 'scheduled'),
('A10', 'LH 1191 · MUC', 12.4, 15.0, 'onTime'),
('A11', 'CX 382 · HKG', 8.0, 11.5, 'onTime'),
('A11', 'EY 074 · AUH', 20.0, 23.2, 'scheduled'),
('A12', 'AA 065 · PHL', 10.5, 13.9, 'onTime'),
('A12', 'JL 044 · HND', 15.6, 19.2, 'scheduled');

-- 3. Fleet & Aircraft Registry
INSERT INTO aircraft (registration, airline, model, capacity, assigned_gate, current_flight, status, image_url) VALUES
('HB-JNA', 'Swiss International', 'Airbus A350-900 XWB', 300, 'A5', 'LX 138', 'BOARDING', '/images/hero-jet-pro.png'),
('D-ABPA', 'Lufthansa', 'Boeing 787-9 Dreamliner', 294, 'B24', 'LH 455', 'ACTIVE', '/images/boeing-787-9.jpg'),
('9V-SMU', 'Singapore Airlines', 'Airbus A350-900', 253, 'B28', 'SQ 469', 'ACTIVE', '/images/hero-jet-pro.png'),
('G-ZBKB', 'British Airways', 'Boeing 787-9 Dreamliner', 216, 'B18', 'AH 514', 'BOARDING', '/images/boeing-787-9.jpg'),
('A6-EEW', 'Emirates', 'Airbus A380-800', 489, 'A2', 'EK 088', 'IN FLIGHT', '/images/hero-jet-pro.png'),
('F-HTYA', 'Air France', 'Airbus A350-900', 324, 'A5', 'AF 1115', 'ACTIVE', '/images/hero-jet-pro.png'),
('N825NW', 'Delta Air Lines', 'Airbus A330-300', 282, 'A7', 'DL 067', 'IN FLIGHT', '/images/boeing-787-9.jpg'),
('HB-JMD', 'Swiss International', 'Airbus A340-300', 215, 'Hangar 3', '—', 'MAINTENANCE', '/images/boeing-787-9.jpg')
ON CONFLICT (registration) DO NOTHING;

-- 4. Flights (Live Board, Flight Details, Staff Dispatch & Turnarounds)
INSERT INTO flights (flight_number, airline, origin, destination, route_code, direction, std_time, etd_time, terminal, gate_code, counter_range, status, aircraft_model, turnaround_stage, load_pct, subscribed_passengers, ops_note) VALUES
('LH 455', 'Lufthansa', 'Zurich (ZRH)', 'Frankfurt (FRA)', 'ZRH → FRA', 'DEPARTURE', '14:35', '15:05', 'T2', 'B24', 'C14-18', 'DELAYED', 'Boeing 787-9 Dreamliner', 1, 86, 184, 'Inbound aircraft turnaround delay at Gate B24. Boarding expected at 14:40 UTC.'),
('LX 138', 'Swiss International', 'Zurich (ZRH)', 'Hong Kong (HKG)', 'ZRH → HKG', 'DEPARTURE', '14:45', '14:45', 'T2', 'B19', 'C02-06', 'BOARDING', 'Airbus A350-900 XWB', 3, 91, 246, 'Groups 1 and 2 currently boarding via biometric e-Gates at Gate B19.'),
('SQ 469', 'Singapore Airlines', 'Zurich (ZRH)', 'Singapore (SIN)', 'ZRH → SIN', 'DEPARTURE', '15:10', '15:10', 'T3', 'B28', 'C20-24', 'ON TIME', 'Airbus A350-900', 2, 94, 212, 'Fueling and forward ULD cargo loading on schedule.'),
('AH 514', 'AeroHub / British Airways', 'Zurich (ZRH)', 'Dubai (DXB)', 'ZRH → DXB', 'DEPARTURE', '14:30', '14:30', 'T3', 'B18', 'Counter 24', 'BOARDING', 'Boeing 787-9 Dreamliner', 3, 97, 242, 'Priority Zone 1 & 2 boarding open at Gate B18.'),
('LH 1191', 'Lufthansa', 'Zurich (ZRH)', 'Munich (MUC)', 'ZRH → MUC', 'DEPARTURE', '15:40', '15:40', 'T1', 'A10', 'C08-10', 'ON TIME', 'Airbus A321neo', 2, 82, 138, 'Standard turnaround in progress.'),
('AH 302', 'AeroHub Flagship', 'Zurich (ZRH)', 'New York (JFK)', 'ZRH → JFK', 'DEPARTURE', '21:45', '21:45', 'T2', 'B12', 'C01-05', 'ON TIME', 'Airbus A350-900', 2, 95, 268, 'Gate B12 confirmed. Fast-track security open.'),
('EK 088', 'Emirates', 'Zurich (ZRH)', 'Dubai (DXB)', 'ZRH → DXB', 'DEPARTURE', '15:25', '15:25', 'T3', 'A2', 'C30-36', 'ON TIME', 'Airbus A380-800', 2, 93, 410, 'Upper and main deck catering verified.'),
('NH 887', 'All Nippon Airways', 'Tokyo Haneda (HND)', 'Zurich (ZRH)', 'HND → ZRH', 'ARRIVAL', '16:05', '15:55', 'T2', 'A12', 'Carousel 2', 'ON TIME', 'Boeing 787-9 Dreamliner', 4, 89, 204, 'Favorable tailwinds; arriving 10 minutes ahead of schedule.')
ON CONFLICT (flight_number) DO NOTHING;

-- 5. Bookings (Passenger Check-In, My Trips & Staff Manifest)
INSERT INTO bookings (pnr, user_email, passenger_name, last_name, flight_number, origin_code, destination_code, departure_date, departure_time, gate_code, cabin_class, seat_number, boarding_zone, status, bag_count) VALUES
('Q4R91T', 'alistair.finch@aerohub.aero', 'Alistair Finch', 'Finch', 'AH 514', 'ZRH', 'DXB', '25 Dec 2026', '14:30', 'B18', 'Business', '02A', 'Zone 1', 'BOARDED', 2),
('AX78R3', 'elena.vance@aerohub.aero', 'Elena Vance', 'Vance', 'AH 302', 'ZRH', 'JFK', '25 Dec 2026', '21:45', 'B12', 'Business', '03A', 'Zone 1', 'CHECKED IN', 2),
('DS14F9', 'diana.sterling@aerohub.aero', 'Diana Sterling', 'Sterling', 'AH 514', 'ZRH', 'DXB', '25 Dec 2026', '14:30', 'B18', 'Premium', '14F', 'Zone 2', 'CHECKED IN', 1),
('K92M1P', 'tariq.mansoor@aerohub.aero', 'Tariq Al-Mansoor', 'Al-Mansoor', 'AH 514', 'ZRH', 'DXB', '25 Dec 2026', '14:30', 'B18', 'Economy', '26C', 'Zone 3', 'PENDING', 0),
('M18W7L', 'claire.moreau@aerohub.aero', 'Claire Moreau', 'Moreau', 'AH 514', 'ZRH', 'DXB', '25 Dec 2026', '14:30', 'B18', 'Business', '04K', 'Zone 1', 'CHECKED IN', 2),
('Z55B2N', 'kenji.takahashi@aerohub.aero', 'Kenji Takahashi', 'Takahashi', 'AH 514', 'ZRH', 'DXB', '25 Dec 2026', '14:30', 'B18', 'Economy', '21A', 'Zone 2', 'BOARDED', 1),
('LX138V', 'elena.vance@aerohub.aero', 'Elena Vance', 'Vance', 'LX 138', 'ZRH', 'HKG', '14 Jan 2027', '14:45', 'B19', 'Business', '02K', 'Zone 1', 'BOOKED', 1)
ON CONFLICT (pnr) DO NOTHING;

-- 6. Occupied Flight Seats for Check-In Map
INSERT INTO flight_seats (flight_number, seat_code, occupied, booked_pnr, version) VALUES
('AH 302', '1A', TRUE, 'SYS001', 0),
('AH 302', '1K', TRUE, 'SYS002', 0),
('AH 302', '2D', TRUE, 'SYS003', 0),
('AH 302', '2G', TRUE, 'SYS004', 0),
('AH 302', '6C', TRUE, 'SYS005', 0),
('AH 302', '7H', TRUE, 'SYS006', 0),
('AH 302', '12B', TRUE, 'SYS007', 0),
('AH 302', '14E', TRUE, 'SYS008', 0)
ON CONFLICT (flight_number, seat_code) DO NOTHING;

-- 7. Baggage Items & 5-Stage RFID Checkpoints
INSERT INTO baggage_items (tag_number, pnr, passenger_name, flight_number, route_summary, aircraft_model, weight_kg, claim_carousel, current_stage, status) VALUES
('BG-884920', 'AX78R3', 'Elena Vance', 'LX 015', 'JFK → ZRH', 'Airbus A330-300', 22.40, 'Carousel 4', 2, 'LOADED ON AIRCRAFT'),
('BG-512044', 'Q4R91T', 'Alistair Finch', 'AH 514', 'ZRH → DXB', 'Boeing 787-9', 18.80, 'Carousel 2', 3, 'IN TRANSIT')
ON CONFLICT (tag_number) DO NOTHING;

INSERT INTO baggage_checkpoints (baggage_id, stage_order, title, timestamp_label, location, state)
SELECT b.id, v.stage_order, v.title, v.timestamp_label, v.location, v.state
FROM baggage_items b
CROSS JOIN (VALUES
    (0, 'Checked In', '09:14 UTC', 'JFK Terminal 4 · Desk 18', 'done'),
    (1, 'Security Cleared', '09:28 UTC', 'Automated EDS · Level 3', 'done'),
    (2, 'Loaded on Aircraft', '10:05 UTC', 'Forward Hold ULD-2', 'active'),
    (3, 'In Transit', '14:32 UTC', 'ZRH Gate B12 Inbound', 'pending'),
    (4, 'Claim Carousel', 'EST 18:10', 'ZRH Arrival Hall · Carousel 4', 'pending')
) AS v(stage_order, title, timestamp_label, location, state)
WHERE b.tag_number = 'BG-884920'
  AND NOT EXISTS (SELECT 1 FROM baggage_checkpoints c WHERE c.baggage_id = b.id);

INSERT INTO baggage_checkpoints (baggage_id, stage_order, title, timestamp_label, location, state)
SELECT b.id, v.stage_order, v.title, v.timestamp_label, v.location, v.state
FROM baggage_items b
CROSS JOIN (VALUES
    (0, 'Checked In', '12:10 UTC', 'ZRH Terminal 3 · Counter 24', 'done'),
    (1, 'Security Cleared', '12:24 UTC', 'ZRH Sortation Matrix B', 'done'),
    (2, 'Loaded on Aircraft', '13:45 UTC', 'Aft Cargo Hold ULD-5', 'done'),
    (3, 'In Transit', '14:30 UTC', 'Airborne · FL390 to DXB', 'active'),
    (4, 'Claim Carousel', 'EST 22:45', 'DXB Terminal 3 · Carousel 2', 'pending')
) AS v(stage_order, title, timestamp_label, location, state)
WHERE b.tag_number = 'BG-512044'
  AND NOT EXISTS (SELECT 1 FROM baggage_checkpoints c WHERE c.baggage_id = b.id);

-- 8. Live Alerts Feed
INSERT INTO alerts (title, message, category, flight_code, time_label) VALUES
('AH-302 · Gate B12 Confirmed', 'Boarding begins at 21:10 CET in Concourse B (8 min walk from Security).', 'gate', 'AH 302', '17:38 CET'),
('AH-302 · Digital Pass Issued', 'Seat 03A Business Class verified. Fast-Track lane unlocked.', 'boarding', 'AH 302', '17:20 CET'),
('BG-884920 · Baggage Loaded', 'Smart-tagged luggage confirmed inside Forward Hold ULD-2.', 'baggage', 'LX 015', '17:05 CET'),
('LH 455 · Turnaround Delay (+30m)', 'New estimated departure 15:05 UTC at Gate B24.', 'delay', 'LH 455', '16:52 CET');

-- 9. Immutable Security Audit Logs
INSERT INTO audit_logs (time_label, actor, action, resource, ip_address, status) VALUES
('17:46:12', 'Admin_SarahK', 'Assigned Gate B18 to AH-514', 'Gate Assignment', '10.42.18.104', 'SUCCESS'),
('17:44:58', 'Sys_CronSync', 'Synced 142 AODB flight legs from Neon Cloud DB', 'System Config', '127.0.0.1', 'SUCCESS'),
('17:41:09', 'Ops_MarcusV', 'Updated T3 capacity to 4,200/hr', 'System Config', '10.42.19.88', 'SUCCESS'),
('17:38:27', 'API_LH_Feed', 'Rate limit threshold 85% reached', 'API & Tokens', '185.44.12.9', 'WARNING'),
('17:33:14', 'Sec_Gateway', 'Blocked expired mTLS client cert', 'Auth Gateway', '91.203.14.77', 'BLOCKED'),
('17:29:03', 'Admin_ElenaR', 'Rotated BA Partner API token', 'API & Tokens', '10.42.18.112', 'SUCCESS');

-- 10. System Settings Singleton
INSERT INTO system_settings (id, alert_banner_active, alert_banner_text, t1_capacity, t2_capacity, t3_capacity, ba_token_mask, lh_token_mask, aodb_last_sync, baggage_last_poll)
VALUES (1, FALSE, 'Advisory: Severe Crosswind Alert — Runway 16/34 Departure Spacing Active', 2400, 3100, 4200, 'sk_ba_•••94a2', 'sk_lh_•••31f8', '17:47:00 UTC', '17:47:15 UTC')
ON CONFLICT (id) DO NOTHING;
