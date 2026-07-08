-- Seed data for ElderCare Connect (Normalized Master Medicines & Schedules)

-- 1. Profiles (Staff and Admin)
INSERT INTO public.profiles (id, name, role, email) VALUES
('a1111111-1111-1111-1111-111111111111', 'Dr. Ramesh Kumar', 'admin', 'ramesh@eldercare.org'),
('s2222222-2222-2222-2222-222222222222', 'Sister Anitha Joseph', 'staff', 'anitha@eldercare.org'),
('s3333333-3333-3333-3333-333333333333', 'Brother Rajesh Pillai', 'staff', 'rajesh@eldercare.org')
ON CONFLICT (id) DO NOTHING;

-- 2. Residents
INSERT INTO public.residents (id, name, age, room_number, guardian_name, guardian_contact, health_notes, admission_date) VALUES
('r1111111-1111-1111-1111-111111111111', 'Kalyani Amma', 78, 'Room 102A', 'Suresh Nair (Son)', '+91 98765 43210', 'Diagnosed with early-stage Alzheimer. High blood pressure. Needs assistance walking.', '2025-03-15'),
('r2222222-2222-2222-2222-222222222222', 'Gopalakrishnan Nair', 82, 'Room 105B', 'Meera G. (Daughter)', '+91 98765 43211', 'Type-2 Diabetes. Requires insulin injections. Mild hearing impairment.', '2025-06-10'),
('r3333333-3333-3333-3333-333333333333', 'Devaki Menon', 85, 'Room 110A', 'Hari Menon (Nephew)', '+91 98765 43212', 'Asthma. Uses inhaler when needed. Lactose intolerant. Soft diet preferred.', '2024-11-01'),
('r4444444-4444-4444-4444-444444444444', 'Colonel Raghavan', 74, 'Room 201', 'Anjali Raghavan (Daughter)', '+91 98765 43213', 'Recovering from hip replacement surgery. Needs regular physiotherapy. Heart condition.', '2026-01-20'),
('r5555555-5555-5555-5555-555555555555', 'Mariamma Philip', 80, 'Room 104C', 'Thomas Philip (Son)', '+91 98765 43214', 'Osteoarthritis. Takes pain relief medicines. Otherwise stable and active.', '2025-09-05')
ON CONFLICT (id) DO NOTHING;

-- 3. Master Medicines Catalog
INSERT INTO public.medicines (id, name, description, category, form) VALUES
('d1111111-1111-1111-1111-111111111111', 'Amlodipine', 'Calcium channel blocker for high blood pressure control.', 'Cardiological / Antihypertensive', 'tablet'),
('d2222222-2222-2222-2222-222222222222', 'Donepezil', 'Cholinesterase inhibitor to manage mild to moderate Alzheimer dementia.', 'Cognitive / Alzheimer Care', 'tablet'),
('d3333333-3333-3333-3333-333333333333', 'Metformin', 'Oral antidiabetic drug used to control high blood sugar.', 'Endocrine / Antidiabetic', 'tablet'),
('d4444444-4444-4444-4444-444444444444', 'Lantus Insulin', 'Long-acting insulin injection for diabetes control.', 'Endocrine / Antidiabetic', 'injection'),
('d5555555-5555-5555-5555-555555555555', 'Salbutamol Inhaler', 'Fast-acting bronchodilator for asthma relief.', 'Respiratory / Antiasthmatic', 'inhaler'),
('d6666666-6666-6666-6666-666666666666', 'Clopidogrel', 'Blood thinner to prevent stroke or cardiac blockages.', 'Cardiological / Antiplatelet', 'tablet'),
('d7777777-7777-7777-7777-777777777777', 'Calcium Carbonate', 'Mineral supplement to prevent bone density loss.', 'Supplement / Orthopaedic', 'tablet')
ON CONFLICT (id) DO NOTHING;

-- 4. Medicine Schedules (Prescriptions assigned to residents)
INSERT INTO public.medicine_schedules (id, resident_id, medicine_id, dosage, frequency, time_slots, food_relation, start_date, end_date) VALUES
('s1111111-1111-1111-1111-111111111111', 'r1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', '5mg (1 tablet)', 'once', ARRAY['08:00'], 'before_food', '2025-03-15', '2027-03-15'),
('s2222222-2222-2222-2222-222222222222', 'r1111111-1111-1111-1111-111111111111', 'd2222222-2222-2222-2222-222222222222', '10mg (1 tablet)', 'once', ARRAY['20:00'], 'after_food', '2025-03-15', '2027-03-15'),
('s3333333-3333-3333-3333-333333333333', 'r2222222-2222-2222-2222-222222222222', 'd3333333-3333-3333-3333-333333333333', '500mg (1 tablet)', 'twice', ARRAY['08:30', '20:30'], 'after_food', '2025-06-10', '2026-12-31'),
('s4444444-4444-4444-4444-444444444444', 'r2222222-2222-2222-2222-222222222222', 'd4444444-4444-4444-4444-444444444444', '10 Units', 'once', ARRAY['21:00'], 'after_food', '2025-06-10', '2027-06-10'),
('s5555555-5555-5555-5555-555555555555', 'r3333333-3333-3333-3333-333333333333', 'd5555555-5555-5555-5555-555555555555', '2 puffs', 'custom', ARRAY['08:00', '14:00', '20:00'], 'before_food', '2024-11-01', '2026-11-01'),
('s6666666-6666-6666-6666-666666666666', 'r4444444-4444-4444-4444-444444444444', 'd6666666-6666-6666-6666-666666666666', '75mg (1 tablet)', 'once', ARRAY['09:00'], 'after_food', '2026-01-20', '2027-01-20'),
('s7777777-7777-7777-7777-777777777777', 'r4444444-4444-4444-4444-444444444444', 'd7777777-7777-7777-7777-777777777777', '500mg (1 tablet)', 'twice', ARRAY['09:00', '21:00'], 'after_food', '2026-01-20', '2026-07-20')
ON CONFLICT (id) DO NOTHING;

-- 5. Medicine Logs (Today's simulated logs)
INSERT INTO public.medicine_logs (id, schedule_id, resident_id, logged_by, status, scheduled_time, logged_time, notes) VALUES
(uuid_generate_v4(), 's1111111-1111-1111-1111-111111111111', 'r1111111-1111-1111-1111-111111111111', 's2222222-2222-2222-2222-222222222222', 'taken', '08:00', CURRENT_DATE + TIME '08:05', 'Taken with water, vitals normal.'),
(uuid_generate_v4(), 's3333333-3333-3333-3333-333333333333', 'r2222222-2222-2222-2222-222222222222', 's2222222-2222-2222-2222-222222222222', 'taken', '08:30', CURRENT_DATE + TIME '08:45', 'Complained of slight nausea, took after breakfast.'),
(uuid_generate_v4(), 's5555555-5555-5555-5555-555555555555', 'r3333333-3333-3333-3333-333333333333', 's3333333-3333-3333-3333-333333333333', 'taken', '08:00', CURRENT_DATE + TIME '08:00', 'Supervised 2 puffs.'),
(uuid_generate_v4(), 's6666666-6666-6666-6666-666666666666', 'r4444444-4444-4444-4444-444444444444', NULL, 'pending', '09:00', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- 6. Meals (Today and Yesterday logs)
INSERT INTO public.meals (id, resident_id, date, breakfast_status, lunch_status, dinner_status, diet_restrictions, special_instructions) VALUES
(uuid_generate_v4(), 'r1111111-1111-1111-1111-111111111111', CURRENT_DATE, 'completed', 'pending', 'pending', 'Low sodium diet', 'Mash the vegetables properly.'),
(uuid_generate_v4(), 'r2222222-2222-2222-2222-222222222222', CURRENT_DATE, 'completed', 'pending', 'pending', 'Strict Diabetic (No Sugar)', 'Insulin injection 15 mins post-breakfast.'),
(uuid_generate_v4(), 'r3333333-3333-3333-3333-333333333333', CURRENT_DATE, 'completed', 'pending', 'pending', 'Lactose intolerant', 'Strictly no milk/curd. Provide tea with soy milk.'),
(uuid_generate_v4(), 'r4444444-4444-4444-4444-444444444444', CURRENT_DATE, 'missed', 'pending', 'pending', 'None', 'Refused breakfast today. Said he was not hungry.'),
(uuid_generate_v4(), 'r1111111-1111-1111-1111-111111111111', CURRENT_DATE - 1, 'completed', 'completed', 'completed', 'Low sodium diet', 'Mash the vegetables properly.')
ON CONFLICT (resident_id, date) DO NOTHING;

-- 7. Care Logs
INSERT INTO public.care_logs (id, resident_id, logged_by, note_type, content, created_at) VALUES
(uuid_generate_v4(), 'r1111111-1111-1111-1111-111111111111', 's2222222-2222-2222-2222-222222222222', 'observation', 'Kalyani Amma was a bit disoriented in the morning. Tried to walk to the veranda without support. Staff guided her back safely.', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
(uuid_generate_v4(), 'r2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'doctor_visit', 'Routine diabetic review. Blood sugar fasting was 140 mg/dL. Dr. Ramesh Kumar advised continuing current Metformin and Lantus doses.', CURRENT_TIMESTAMP - INTERVAL '1 day'),
(uuid_generate_v4(), 'r4444444-4444-4444-4444-444444444444', 's3333333-3333-3333-3333-333333333333', 'daily_note', 'Physiotherapist visited at 11:00 AM. Raghavan completed 30 minutes of walker exercises. He showed good knee mobility.', CURRENT_TIMESTAMP - INTERVAL '4 hours')
ON CONFLICT (id) DO NOTHING;

-- 8. Announcements
INSERT INTO public.announcements (id, title, content, author_id, is_public, created_at) VALUES
(uuid_generate_v4(), 'Free Medical Camp', 'We are hosting a free geriatric medical check-up camp this Saturday from 9:00 AM to 1:00 PM. Local elderly community members are welcome.', 'a1111111-1111-1111-1111-111111111111', true, CURRENT_TIMESTAMP),
(uuid_generate_v4(), 'Staff Meeting - Monsoon Precautions', 'Briefing for all staff members regarding safety measures, slippery floor signs, and stocking up respiratory medicines for residents.', 'a1111111-1111-1111-1111-111111111111', false, CURRENT_TIMESTAMP - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- 9. Contact Messages
INSERT INTO public.contact_messages (id, name, email, subject, message, status) VALUES
(uuid_generate_v4(), 'Sunil Nair', 'sunil@gmail.com', 'Admission Inquiry', 'Greetings, I would like to know the fee structure and room availability for double-sharing rooms for my father. Please contact me.', 'unread'),
(uuid_generate_v4(), 'Priya Sharma', 'priya.s@yahoo.com', 'Donation Inquiry', 'Hi, I want to sponsor a special Sunday lunch for the residents on July 12th. Whom should I connect with?', 'read')
ON CONFLICT (id) DO NOTHING;

-- 10. Volunteers
INSERT INTO public.volunteers (id, name, email, phone, skills, message, status) VALUES
(uuid_generate_v4(), 'Rahul Das', 'rahul.das@outlook.com', '+91 94470 12345', 'Music & Companionship', 'I play the violin and would love to spend 2 hours on Sunday evenings playing light classical tunes for the residents.', 'pending'),
(uuid_generate_v4(), 'Asha Benny', 'asha.b@gmail.com', '+91 94471 98765', 'Nursing student / Basic Vitals Check', 'I am a 2nd year nursing student. I want to assist caretakers in measuring blood pressure and checking blood sugar.', 'approved')
ON CONFLICT (id) DO NOTHING;

-- 11. Survey Responses (20+ records for analytics demonstration)
INSERT INTO public.survey_responses (id, respondent_type, medicine_tracking_difficulty, meal_coordination_difficulty, manual_mistakes_observed, feedback) VALUES
(uuid_generate_v4(), 'caretaker', 4, 3, true, 'Sometimes we forget whether a resident has taken their noon dose. Paper logs get misplaced.'),
(uuid_generate_v4(), 'caretaker', 5, 4, true, 'Different residents have different medicines. Handing over logs between shifts is confusing.'),
(uuid_generate_v4(), 'management', 3, 4, true, 'Stocking and cross-checking medicines with paper prescriptions takes 2 hours daily.'),
(uuid_generate_v4(), 'family', 4, 2, true, 'My father was once given double dose of high blood pressure pill due to lack of logging.'),
(uuid_generate_v4(), 'family', 3, 3, false, 'Communication about health status is delayed. A dashboard would help.'),
(uuid_generate_v4(), 'volunteer', 2, 4, true, 'Feeding schedules are hard to keep track of, especially when special dietary instructions are written on small paper chits.'),
(uuid_generate_v4(), 'visitor', 3, 2, false, 'Staff seem busy. They spend too much time writing logs in big register notebooks.'),
(uuid_generate_v4(), 'caretaker', 4, 3, true, 'Double entries and messy handwriting make reading prescription doses a risk.'),
(uuid_generate_v4(), 'management', 4, 4, true, 'Auditing medical care takes weeks because we have to scan folders manually.'),
(uuid_generate_v4(), 'caretaker', 3, 4, true, 'Special diet needs (diabetic, salt-free) get mixed up during peak kitchen hours.'),
(uuid_generate_v4(), 'family', 5, 2, true, 'Grandmother missed her night dose twice last month.'),
(uuid_generate_v4(), 'volunteer', 1, 3, false, 'The home runs well but digitalization will make reports much cleaner.'),
(uuid_generate_v4(), 'visitor', 4, 3, true, 'Observed a caretaker asking another whether a dose was given.'),
(uuid_generate_v4(), 'caretaker', 5, 4, true, 'Emergency contact numbers are kept in a directory book. Takes time to search in a rush.'),
(uuid_generate_v4(), 'caretaker', 2, 3, false, 'I write everything on my notepad, but other shifts do not read it.'),
(uuid_generate_v4(), 'family', 4, 3, true, 'Hard to know if mother took meals properly when she was sick.'),
(uuid_generate_v4(), 'management', 4, 4, true, 'Need better way to display service costs and details to visiting sponsors.'),
(uuid_generate_v4(), 'volunteer', 2, 2, false, 'Digital reports will impress auditors and donors.'),
(uuid_generate_v4(), 'visitor', 3, 3, false, 'A mobile friendly portal for visiting inquiries would save a lot of registration paper.'),
(uuid_generate_v4(), 'caretaker', 4, 4, true, 'A centralized screen to check off medicines and meal status is highly needed.')
ON CONFLICT (id) DO NOTHING;
