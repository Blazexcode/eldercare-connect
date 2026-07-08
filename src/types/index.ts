// TypeScript interfaces and type definitions skeleton for ElderCare Connect

export type UserRole = 'admin' | 'staff';

export interface Profile {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  created_at: string;
}

export interface Resident {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  room_number: string;
  guardian_name: string;
  guardian_contact: string;
  health_notes?: string;
  admission_date: string;
  created_at: string;
}

export interface Medicine {
  id: string;
  name: string;
  description?: string;
  category?: string;
  form: 'tablet' | 'capsule' | 'liquid' | 'injection' | 'inhaler' | 'other';
  created_at: string;
}

export interface MedicineSchedule {
  id: string;
  resident_id: string;
  medicine_id: string;
  dosage: string;
  frequency: 'once' | 'twice' | 'thrice' | 'custom';
  time_slots: string[];
  food_relation: 'before_food' | 'after_food' | 'with_food';
  start_date: string;
  end_date: string;
  created_at: string;
  resident?: Resident;
  medicine?: Medicine;
}

export interface MedicineLog {
  id: string;
  schedule_id: string;
  resident_id: string;
  logged_by?: string;
  status: 'pending' | 'taken' | 'missed';
  scheduled_time: string;
  logged_time?: string;
  notes?: string;
  created_at: string;
  schedule?: MedicineSchedule;
  resident?: Resident;
  profile?: Profile;
}

export interface Meal {
  id: string;
  resident_id: string;
  date: string;
  breakfast_status: 'pending' | 'completed' | 'missed';
  lunch_status: 'pending' | 'completed' | 'missed';
  dinner_status: 'pending' | 'completed' | 'missed';
  diet_restrictions?: string;
  special_instructions?: string;
  created_at: string;
  resident?: Resident;
}

export interface CareLog {
  id: string;
  resident_id: string;
  logged_by?: string;
  note_type: 'daily_note' | 'doctor_visit' | 'observation' | 'emergency';
  content: string;
  created_at: string;
  resident?: Resident;
  profile?: Profile;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author_id?: string;
  is_public: boolean;
  created_at: string;
  profile?: Profile;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  created_at: string;
}

export interface Volunteer {
  id: string;
  name: string;
  email: string;
  phone: string;
  skills: string;
  message?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface SurveyResponse {
  id: string;
  respondent_type: 'caretaker' | 'management' | 'volunteer' | 'visitor' | 'family';
  medicine_tracking_difficulty: number;
  meal_coordination_difficulty: number;
  manual_mistakes_observed: boolean;
  feedback?: string;
  created_at: string;
}
