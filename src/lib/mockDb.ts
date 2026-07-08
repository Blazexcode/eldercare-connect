import { Resident, Medicine, MedicineSchedule, MedicineLog, Meal, CareLog, Announcement, ContactMessage, Volunteer, SurveyResponse } from '../types';

// Mock DB Initial Seeds (derived from seed_data.sql)
const SEED_PROFILES = [
  { id: 'a1111111-1111-1111-1111-111111111111', name: 'Dr. Ramesh Kumar', role: 'admin', email: 'ramesh@eldercare.org' },
  { id: 's2222222-2222-2222-2222-222222222222', name: 'Sister Anitha Joseph', role: 'staff', email: 'anitha@eldercare.org' },
  { id: 's3333333-3333-3333-3333-333333333333', name: 'Brother Rajesh Pillai', role: 'staff', email: 'rajesh@eldercare.org' }
];

const SEED_RESIDENTS: Resident[] = [
  {
    id: 'r1111111-1111-1111-1111-111111111111',
    name: 'Kalyani Amma',
    age: 78,
    gender: 'female',
    room_number: 'Room 102A',
    guardian_name: 'Suresh Nair (Son)',
    guardian_contact: '+91 98765 43210',
    health_notes: 'Diagnosed with early-stage Alzheimer. High blood pressure. Needs assistance walking.',
    admission_date: '2025-03-15',
    created_at: new Date('2025-03-15').toISOString()
  },
  {
    id: 'r2222222-2222-2222-2222-222222222222',
    name: 'Gopalakrishnan Nair',
    age: 82,
    gender: 'male',
    room_number: 'Room 105B',
    guardian_name: 'Meera G. (Daughter)',
    guardian_contact: '+91 98765 43211',
    health_notes: 'Type-2 Diabetes. Requires insulin injections. Mild hearing impairment.',
    admission_date: '2025-06-10',
    created_at: new Date('2025-06-10').toISOString()
  },
  {
    id: 'r3333333-3333-3333-3333-333333333333',
    name: 'Devaki Menon',
    age: 85,
    gender: 'female',
    room_number: 'Room 110A',
    guardian_name: 'Hari Menon (Nephew)',
    guardian_contact: '+91 98765 43212',
    health_notes: 'Asthma. Uses inhaler when needed. Lactose intolerant. Soft diet preferred.',
    admission_date: '2024-11-01',
    created_at: new Date('2024-11-01').toISOString()
  },
  {
    id: 'r4444444-4444-4444-4444-444444444444',
    name: 'Colonel Raghavan',
    age: 74,
    gender: 'male',
    room_number: 'Room 201',
    guardian_name: 'Anjali Raghavan (Daughter)',
    guardian_contact: '+91 98765 43213',
    health_notes: 'Recovering from hip replacement surgery. Needs regular physiotherapy. Heart condition.',
    admission_date: '2026-01-20',
    created_at: new Date('2026-01-20').toISOString()
  },
  {
    id: 'r5555555-5555-5555-5555-555555555555',
    name: 'Mariamma Philip',
    age: 80,
    gender: 'female',
    room_number: 'Room 104C',
    guardian_name: 'Thomas Philip (Son)',
    guardian_contact: '+91 98765 43214',
    health_notes: 'Osteoarthritis. Takes pain relief medicines. Otherwise stable and active.',
    admission_date: '2025-09-05',
    created_at: new Date('2025-09-05').toISOString()
  }
];

const SEED_MEDICINES: Medicine[] = [
  { id: 'd1111111-1111-1111-1111-111111111111', name: 'Amlodipine', description: 'Calcium channel blocker for high blood pressure control.', category: 'Cardiological / Antihypertensive', form: 'tablet', created_at: new Date().toISOString() },
  { id: 'd2222222-2222-2222-2222-222222222222', name: 'Donepezil', description: 'Cholesterase inhibitor to manage mild to moderate Alzheimer dementia.', category: 'Cognitive / Alzheimer Care', form: 'tablet', created_at: new Date().toISOString() },
  { id: 'd3333333-3333-3333-3333-333333333333', name: 'Metformin', description: 'Oral antidiabetic drug used to control high blood sugar.', category: 'Endocrine / Antidiabetic', form: 'tablet', created_at: new Date().toISOString() },
  { id: 'd4444444-4444-4444-4444-444444444444', name: 'Lantus Insulin', description: 'Long-acting insulin injection for diabetes control.', category: 'Endocrine / Antidiabetic', form: 'injection', created_at: new Date().toISOString() },
  { id: 'd5555555-5555-5555-5555-555555555555', name: 'Salbutamol Inhaler', description: 'Fast-acting bronchodilator for asthma relief.', category: 'Respiratory / Antiasthmatic', form: 'inhaler', created_at: new Date().toISOString() },
  { id: 'd6666666-6666-6666-6666-666666666666', name: 'Clopidogrel', description: 'Blood thinner to prevent stroke or cardiac blockages.', category: 'Cardiological / Antiplatelet', form: 'tablet', created_at: new Date().toISOString() },
  { id: 'd7777777-7777-7777-7777-777777777777', name: 'Calcium Carbonate', description: 'Mineral supplement to prevent bone density loss.', category: 'Supplement / Orthopaedic', form: 'tablet', created_at: new Date().toISOString() }
];

const SEED_MEDICINE_SCHEDULES: MedicineSchedule[] = [
  { id: 's1111111-1111-1111-1111-111111111111', resident_id: 'r1111111-1111-1111-1111-111111111111', medicine_id: 'd1111111-1111-1111-1111-111111111111', dosage: '5mg (1 tablet)', frequency: 'once', time_slots: ['08:00'], food_relation: 'before_food', start_date: '2025-03-15', end_date: '2027-03-15', created_at: new Date().toISOString() },
  { id: 's2222222-2222-2222-2222-222222222222', resident_id: 'r1111111-1111-1111-1111-111111111111', medicine_id: 'd2222222-2222-2222-2222-222222222222', dosage: '10mg (1 tablet)', frequency: 'once', time_slots: ['20:00'], food_relation: 'after_food', start_date: '2025-03-15', end_date: '2027-03-15', created_at: new Date().toISOString() },
  { id: 's3333333-3333-3333-3333-333333333333', resident_id: 'r2222222-2222-2222-2222-222222222222', medicine_id: 'd3333333-3333-3333-3333-333333333333', dosage: '500mg (1 tablet)', frequency: 'twice', time_slots: ['08:30', '20:30'], food_relation: 'after_food', start_date: '2025-06-10', end_date: '2026-12-31', created_at: new Date().toISOString() },
  { id: 's4444444-4444-4444-4444-444444444444', resident_id: 'r2222222-2222-2222-2222-222222222222', medicine_id: 'd4444444-4444-4444-4444-444444444444', dosage: '10 Units', frequency: 'once', time_slots: ['21:00'], food_relation: 'after_food', start_date: '2025-06-10', end_date: '2027-06-10', created_at: new Date().toISOString() },
  { id: 's5555555-5555-5555-5555-555555555555', resident_id: 'r3333333-3333-3333-3333-333333333333', medicine_id: 'd5555555-5555-5555-5555-555555555555', dosage: '2 puffs', frequency: 'custom', time_slots: ['08:00', '14:00', '20:00'], food_relation: 'before_food', start_date: '2024-11-01', end_date: '2026-11-01', created_at: new Date().toISOString() },
  { id: 's6666666-6666-6666-6666-666666666666', resident_id: 'r4444444-4444-4444-4444-444444444444', medicine_id: 'd6666666-6666-6666-6666-666666666666', dosage: '75mg (1 tablet)', frequency: 'once', time_slots: ['09:00'], food_relation: 'after_food', start_date: '2026-01-20', end_date: '2027-01-20', created_at: new Date().toISOString() },
  { id: 's7777777-7777-7777-7777-777777777777', resident_id: 'r4444444-4444-4444-4444-444444444444', medicine_id: 'd7777777-7777-7777-7777-777777777777', dosage: '500mg (1 tablet)', frequency: 'twice', time_slots: ['09:00', '21:00'], food_relation: 'after_food', start_date: '2026-01-20', end_date: '2026-07-20', created_at: new Date().toISOString() }
];

const SEED_MEDICINE_LOGS: MedicineLog[] = [
  { id: 'l1', schedule_id: 's1111111-1111-1111-1111-111111111111', resident_id: 'r1111111-1111-1111-1111-111111111111', logged_by: 's2222222-2222-2222-2222-222222222222', status: 'taken', scheduled_time: '08:00', logged_time: new Date().toISOString(), notes: 'Taken with water, vitals normal.', created_at: new Date().toISOString() },
  { id: 'l2', schedule_id: 's3333333-3333-3333-3333-333333333333', resident_id: 'r2222222-2222-2222-2222-222222222222', logged_by: 's2222222-2222-2222-2222-222222222222', status: 'taken', scheduled_time: '08:30', logged_time: new Date().toISOString(), notes: 'Complained of slight nausea, took after breakfast.', created_at: new Date().toISOString() },
  { id: 'l3', schedule_id: 's5555555-5555-5555-5555-555555555555', resident_id: 'r3333333-3333-3333-3333-333333333333', logged_by: 's3333333-3333-3333-3333-333333333333', status: 'taken', scheduled_time: '08:00', logged_time: new Date().toISOString(), notes: 'Supervised 2 puffs.', created_at: new Date().toISOString() },
  { id: 'l4', schedule_id: 's6666666-6666-6666-6666-666666666666', resident_id: 'r4444444-4444-4444-4444-444444444444', status: 'pending', scheduled_time: '09:00', created_at: new Date().toISOString() }
];

const getTodayDateOnlyString = () => new Date().toISOString().split('T')[0];

const SEED_MEALS: Meal[] = [
  { id: 'me1', resident_id: 'r1111111-1111-1111-1111-111111111111', date: getTodayDateOnlyString(), breakfast_status: 'completed', lunch_status: 'pending', dinner_status: 'pending', diet_restrictions: 'Low sodium diet', special_instructions: 'Mash the vegetables properly.', created_at: new Date().toISOString() },
  { id: 'me2', resident_id: 'r2222222-2222-2222-2222-222222222222', date: getTodayDateOnlyString(), breakfast_status: 'completed', lunch_status: 'pending', dinner_status: 'pending', diet_restrictions: 'Strict Diabetic (No Sugar)', special_instructions: 'Insulin injection 15 mins post-breakfast.', created_at: new Date().toISOString() },
  { id: 'me3', resident_id: 'r3333333-3333-3333-3333-333333333333', date: getTodayDateOnlyString(), breakfast_status: 'completed', lunch_status: 'pending', dinner_status: 'pending', diet_restrictions: 'Lactose intolerant', special_instructions: 'Strictly no milk/curd. Provide tea with soy milk.', created_at: new Date().toISOString() },
  { id: 'me4', resident_id: 'r4444444-4444-4444-4444-444444444444', date: getTodayDateOnlyString(), breakfast_status: 'missed', lunch_status: 'pending', dinner_status: 'pending', diet_restrictions: 'None', special_instructions: 'Refused breakfast today. Said he was not hungry.', created_at: new Date().toISOString() }
];

const SEED_CARE_LOGS: CareLog[] = [
  { id: 'c1', resident_id: 'r1111111-1111-1111-1111-111111111111', logged_by: 's2222222-2222-2222-2222-222222222222', note_type: 'observation', content: 'Kalyani Amma was a bit disoriented in the morning. Tried to walk to the veranda without support. Staff guided her back safely.', created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: 'c2', resident_id: 'r2222222-2222-2222-2222-222222222222', logged_by: 'a1111111-1111-1111-1111-111111111111', note_type: 'doctor_visit', content: 'Routine diabetic review. Blood sugar fasting was 140 mg/dL. Dr. Ramesh Kumar advised continuing current Metformin and Lantus doses.', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'c3', resident_id: 'r4444444-4444-4444-4444-444444444444', logged_by: 's3333333-3333-3333-3333-333333333333', note_type: 'daily_note', content: 'Physiotherapist visited at 11:00 AM. Raghavan completed 30 minutes of walker exercises. He showed good knee mobility.', created_at: new Date(Date.now() - 14400000).toISOString() }
];

const SEED_ANNOUNCEMENTS: Announcement[] = [
  { id: 'an1', title: 'Free Medical Camp', content: 'We are hosting a free geriatric medical check-up camp this Saturday from 9:00 AM to 1:00 PM. Local elderly community members are welcome.', author_id: 'a1111111-1111-1111-1111-111111111111', is_public: true, created_at: new Date().toISOString() },
  { id: 'an2', title: 'Staff Meeting - Monsoon Precautions', content: 'Briefing for all staff members regarding safety measures, slippery floor signs, and stocking up respiratory medicines for residents.', author_id: 'a1111111-1111-1111-1111-111111111111', is_public: false, created_at: new Date(Date.now() - 86400000).toISOString() }
];

const SEED_CONTACT_MESSAGES: ContactMessage[] = [
  { id: 'cm1', name: 'Sunil Nair', email: 'sunil@gmail.com', subject: 'Admission Inquiry', message: 'Greetings, I would like to know the fee structure and room availability for double-sharing rooms for my father. Please contact me.', status: 'unread', created_at: new Date().toISOString() },
  { id: 'cm2', name: 'Priya Sharma', email: 'priya.s@yahoo.com', subject: 'Donation Inquiry', message: 'Hi, I want to sponsor a special Sunday lunch for the residents on July 12th. Whom should I connect with?', status: 'read', created_at: new Date().toISOString() }
];

const SEED_VOLUNTEERS: Volunteer[] = [
  { id: 'v1', name: 'Rahul Das', email: 'rahul.das@outlook.com', phone: '+91 94470 12345', skills: 'Music & Companionship', message: 'I play the violin and would love to spend 2 hours on Sunday evenings playing light classical tunes for the residents.', status: 'pending', created_at: new Date().toISOString() },
  { id: 'v2', name: 'Asha Benny', email: 'asha.b@gmail.com', phone: '+91 94471 98765', skills: 'Nursing student / Basic Vitals Check', message: 'I am a 2nd year nursing student. I want to assist caretakers in measuring blood pressure and checking blood sugar.', status: 'approved', created_at: new Date().toISOString() }
];

const SEED_SURVEY_RESPONSES: SurveyResponse[] = [
  { id: 'sr1', respondent_type: 'caretaker', medicine_tracking_difficulty: 4, meal_coordination_difficulty: 3, manual_mistakes_observed: true, feedback: 'Sometimes we forget whether a resident has taken their noon dose. Paper logs get misplaced.', created_at: new Date().toISOString() },
  { id: 'sr2', respondent_type: 'caretaker', medicine_tracking_difficulty: 5, meal_coordination_difficulty: 4, manual_mistakes_observed: true, feedback: 'Different residents have different medicines. Handing over logs between shifts is confusing.', created_at: new Date().toISOString() },
  { id: 'sr3', respondent_type: 'management', medicine_tracking_difficulty: 3, meal_coordination_difficulty: 4, manual_mistakes_observed: true, feedback: 'Stocking and cross-checking medicines with paper prescriptions takes 2 hours daily.', created_at: new Date().toISOString() },
  { id: 'sr4', respondent_type: 'family', medicine_tracking_difficulty: 4, meal_coordination_difficulty: 2, manual_mistakes_observed: true, feedback: 'My father was once given double dose of high blood pressure pill due to lack of logging.', created_at: new Date().toISOString() },
  { id: 'sr5', respondent_type: 'family', medicine_tracking_difficulty: 3, meal_coordination_difficulty: 3, manual_mistakes_observed: false, feedback: 'Communication about health status is delayed. A dashboard would help.', created_at: new Date().toISOString() },
  { id: 'sr6', respondent_type: 'volunteer', medicine_tracking_difficulty: 2, meal_coordination_difficulty: 4, manual_mistakes_observed: true, feedback: 'Feeding schedules are hard to keep track of, especially when special dietary instructions are written on small paper chits.', created_at: new Date().toISOString() },
  { id: 'sr7', respondent_type: 'visitor', medicine_tracking_difficulty: 3, meal_coordination_difficulty: 2, manual_mistakes_observed: false, feedback: 'Staff seem busy. They spend too much time writing logs in big register notebooks.', created_at: new Date().toISOString() },
  { id: 'sr8', respondent_type: 'caretaker', medicine_tracking_difficulty: 4, meal_coordination_difficulty: 3, manual_mistakes_observed: true, feedback: 'Double entries and messy handwriting make reading prescription doses a risk.', created_at: new Date().toISOString() },
  { id: 'sr9', respondent_type: 'management', medicine_tracking_difficulty: 4, meal_coordination_difficulty: 4, manual_mistakes_observed: true, feedback: 'Auditing medical care takes weeks because we have to scan folders manually.', created_at: new Date().toISOString() },
  { id: 'sr10', respondent_type: 'caretaker', medicine_tracking_difficulty: 3, meal_coordination_difficulty: 4, manual_mistakes_observed: true, feedback: 'Special diet needs (diabetic, salt-free) get mixed up during peak kitchen hours.', created_at: new Date().toISOString() },
  { id: 'sr11', respondent_type: 'family', medicine_tracking_difficulty: 5, meal_coordination_difficulty: 2, manual_mistakes_observed: true, feedback: 'Grandmother missed her night dose twice last month.', created_at: new Date().toISOString() },
  { id: 'sr12', respondent_type: 'volunteer', medicine_tracking_difficulty: 1, meal_coordination_difficulty: 3, manual_mistakes_observed: false, feedback: 'The home runs well but digitalization will make reports much cleaner.', created_at: new Date().toISOString() },
  { id: 'sr13', respondent_type: 'visitor', medicine_tracking_difficulty: 4, meal_coordination_difficulty: 3, manual_mistakes_observed: true, feedback: 'Observed a caretaker asking another whether a dose was given.', created_at: new Date().toISOString() },
  { id: 'sr14', respondent_type: 'caretaker', medicine_tracking_difficulty: 5, meal_coordination_difficulty: 4, manual_mistakes_observed: true, feedback: 'Emergency contact numbers are kept in a directory book. Takes time to search in a rush.', created_at: new Date().toISOString() },
  { id: 'sr15', respondent_type: 'caretaker', medicine_tracking_difficulty: 2, meal_coordination_difficulty: 3, manual_mistakes_observed: false, feedback: 'I write everything on my notepad, but other shifts do not read it.', created_at: new Date().toISOString() },
  { id: 'sr16', respondent_type: 'family', medicine_tracking_difficulty: 4, meal_coordination_difficulty: 3, manual_mistakes_observed: true, feedback: 'Hard to know if mother took meals properly when she was sick.', created_at: new Date().toISOString() },
  { id: 'sr17', respondent_type: 'management', medicine_tracking_difficulty: 4, meal_coordination_difficulty: 4, manual_mistakes_observed: true, feedback: 'Need better way to display service costs and details to visiting sponsors.', created_at: new Date().toISOString() },
  { id: 'sr18', respondent_type: 'volunteer', medicine_tracking_difficulty: 2, meal_coordination_difficulty: 2, manual_mistakes_observed: false, feedback: 'Digital reports will impress auditors and donors.', created_at: new Date().toISOString() },
  { id: 'sr19', respondent_type: 'visitor', medicine_tracking_difficulty: 3, meal_coordination_difficulty: 3, manual_mistakes_observed: false, feedback: 'A mobile friendly portal for visiting inquiries would save a lot of registration paper.', created_at: new Date().toISOString() },
  { id: 'sr20', respondent_type: 'caretaker', medicine_tracking_difficulty: 4, meal_coordination_difficulty: 4, manual_mistakes_observed: true, feedback: 'A centralized screen to check off medicines and meal status is highly needed.', created_at: new Date().toISOString() }
];

// Helper functions for LocalStorage management
const getFromStorage = <T>(key: string, seed: T[]): T[] => {
  const data = localStorage.getItem(`eldercare_${key}`);
  if (!data) {
    localStorage.setItem(`eldercare_${key}`, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(data);
};

const saveToStorage = <T>(key: string, data: T[]) => {
  localStorage.setItem(`eldercare_${key}`, JSON.stringify(data));
};

// Database state log formatter
const logActivity = (action: string, metadata: any) => {
  const timestamp = new Date().toISOString();
  console.log(`[Database Log - ${timestamp}] Action: ${action} | Details:`, metadata);
};

export const mockDb = {
  // Reset Mock database to initial seeds
  resetDatabase: async (): Promise<void> => {
    localStorage.setItem('eldercare_residents', JSON.stringify(SEED_RESIDENTS));
    localStorage.setItem('eldercare_medicines', JSON.stringify(SEED_MEDICINES));
    localStorage.setItem('eldercare_medicine_schedules', JSON.stringify(SEED_MEDICINE_SCHEDULES));
    localStorage.setItem('eldercare_medicine_logs', JSON.stringify(SEED_MEDICINE_LOGS));
    localStorage.setItem('eldercare_meals', JSON.stringify(SEED_MEALS));
    localStorage.setItem('eldercare_care_logs', JSON.stringify(SEED_CARE_LOGS));
    localStorage.setItem('eldercare_announcements', JSON.stringify(SEED_ANNOUNCEMENTS));
    localStorage.setItem('eldercare_contact_messages', JSON.stringify(SEED_CONTACT_MESSAGES));
    localStorage.setItem('eldercare_volunteers', JSON.stringify(SEED_VOLUNTEERS));
    localStorage.setItem('eldercare_survey_responses', JSON.stringify(SEED_SURVEY_RESPONSES));
    logActivity('RESET_DATABASE', { status: 'success' });
  },

  // Generic CRUD Simulator for all collections
  select: async <T>(table: string): Promise<{ data: T[]; error: any }> => {
    try {
      let seed: any[] = [];
      if (table === 'residents') seed = SEED_RESIDENTS;
      else if (table === 'medicines') seed = SEED_MEDICINES;
      else if (table === 'medicine_schedules') seed = SEED_MEDICINE_SCHEDULES;
      else if (table === 'medicine_logs') seed = SEED_MEDICINE_LOGS;
      else if (table === 'meals') seed = SEED_MEALS;
      else if (table === 'care_logs') seed = SEED_CARE_LOGS;
      else if (table === 'announcements') seed = SEED_ANNOUNCEMENTS;
      else if (table === 'contact_messages') seed = SEED_CONTACT_MESSAGES;
      else if (table === 'volunteers') seed = SEED_VOLUNTEERS;
      else if (table === 'survey_responses') seed = SEED_SURVEY_RESPONSES;
      else if (table === 'profiles') seed = SEED_PROFILES;

      const data = getFromStorage<T>(table, seed);
      return { data, error: null };
    } catch (err: any) {
      return { data: [], error: err.message };
    }
  },

  insert: async <T extends { id?: string }>(table: string, payload: any): Promise<{ data: T | null; error: any }> => {
    try {
      const records = getFromStorage<any>(table, []);
      const newRecord = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...payload
      };

      records.push(newRecord);
      saveToStorage(table, records);
      logActivity(`INSERT_INTO_${table.toUpperCase()}`, { id: newRecord.id });

      // Business logic hook: when creating a resident, spawn a default meals record for today
      if (table === 'residents') {
        const mealRecords = getFromStorage<Meal>('meals', []);
        const todayStr = getTodayDateOnlyString();
        const existingMeal = mealRecords.find(m => m.resident_id === newRecord.id && m.date === todayStr);
        if (!existingMeal) {
          mealRecords.push({
            id: crypto.randomUUID(),
            resident_id: newRecord.id,
            date: todayStr,
            breakfast_status: 'pending',
            lunch_status: 'pending',
            dinner_status: 'pending',
            diet_restrictions: '',
            special_instructions: '',
            created_at: new Date().toISOString()
          });
          saveToStorage('meals', mealRecords);
          logActivity('AUTO_SPAWN_MEALS_FOR_RESIDENT', { resident_id: newRecord.id, date: todayStr });
        }
      }

      return { data: newRecord as T, error: null };
    } catch (err: any) {
      return { data: null, error: err.message };
    }
  },

  update: async <T extends { id?: string }>(table: string, id: string, payload: any): Promise<{ data: T | null; error: any }> => {
    try {
      const records = getFromStorage<any>(table, []);
      const index = records.findIndex((r: any) => r.id === id);
      if (index === -1) {
        return { data: null, error: `Record with id ${id} not found in ${table}` };
      }

      const updatedRecord = {
        ...records[index],
        ...payload
      };

      records[index] = updatedRecord;
      saveToStorage(table, records);
      logActivity(`UPDATE_${table.toUpperCase()}`, { id });

      return { data: updatedRecord as T, error: null };
    } catch (err: any) {
      return { data: null, error: err.message };
    }
  },

  delete: async (table: string, id: string): Promise<{ success: boolean; error: any }> => {
    try {
      const records = getFromStorage<any>(table, []);
      const index = records.findIndex((r: any) => r.id === id);
      if (index === -1) {
        return { success: false, error: `Record with id ${id} not found in ${table}` };
      }

      records.splice(index, 1);
      saveToStorage(table, records);
      logActivity(`DELETE_FROM_${table.toUpperCase()}`, { id });

      // Business logic hook: cascade deletes when a resident is deleted
      if (table === 'residents') {
        // Delete resident schedules
        const schedules = getFromStorage<MedicineSchedule>('medicine_schedules', []);
        const remainingSchedules = schedules.filter(s => s.resident_id !== id);
        saveToStorage('medicine_schedules', remainingSchedules);

        // Delete resident medicine logs
        const logs = getFromStorage<MedicineLog>('medicine_logs', []);
        const remainingLogs = logs.filter(l => l.resident_id !== id);
        saveToStorage('medicine_logs', remainingLogs);

        // Delete resident meals
        const meals = getFromStorage<Meal>('meals', []);
        const remainingMeals = meals.filter(m => m.resident_id !== id);
        saveToStorage('meals', remainingMeals);

        // Delete resident care logs
        const careLogs = getFromStorage<CareLog>('care_logs', []);
        const remainingCareLogs = careLogs.filter(c => c.resident_id !== id);
        saveToStorage('care_logs', remainingCareLogs);

        logActivity('CASCADE_DELETE_RESIDENT_RECORDS', { resident_id: id });
      }

      return { success: true, error: null };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }
};
