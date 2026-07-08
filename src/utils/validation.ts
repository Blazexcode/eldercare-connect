import { z } from 'zod';

// 1. Authentication Schemas
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['admin', 'staff'], { errorMap: () => ({ message: 'Please select a valid user role' }) }),
});

export type LoginInput = z.infer<typeof loginSchema>;

// 2. Resident Profile Schemas
export const residentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long').max(100, 'Name must be under 100 characters'),
  age: z.coerce.number().int().min(50, 'Resident age must be 50 or older').max(120, 'Please enter a valid age'),
  gender: z.enum(['male', 'female', 'other'], { errorMap: () => ({ message: 'Please select a valid gender option' }) }),
  room_number: z.string().min(1, 'Room number is required').max(20, 'Room number must be short'),
  guardian_name: z.string().min(2, 'Guardian name must be at least 2 characters long'),
  guardian_contact: z.string().regex(/^\+?[\d\s-]{10,15}$/, 'Please enter a valid contact phone number (10-15 digits)'),
  health_notes: z.string().max(1000, 'Notes must be under 1000 characters').optional(),
  admission_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Please enter a valid admission date',
  }),
});

export type ResidentInput = z.infer<typeof residentSchema>;

// 3. Medicine Master Catalog Schemas
export const medicineSchema = z.object({
  name: z.string().min(2, 'Medicine name is required').max(100),
  description: z.string().max(500).optional(),
  category: z.string().min(2, 'Category or treatment classification is required'),
  form: z.enum(['tablet', 'capsule', 'liquid', 'injection', 'inhaler', 'other']),
});

export type MedicineInput = z.infer<typeof medicineSchema>;

// 4. Medicine Prescription Scheduling Schemas
export const medicineScheduleSchema = z.object({
  resident_id: z.string().uuid('Please select a resident'),
  medicine_id: z.string().uuid('Please select a medicine from catalog'),
  dosage: z.string().min(1, 'Dosage description is required (e.g. 1 tablet, 5ml)').refine(val => !val.trim().startsWith('-'), 'Dosage description cannot start with a negative sign'),
  frequency: z.enum(['once', 'twice', 'thrice', 'custom']),
  time_slots: z.array(z.string().regex(/^([0-1]?\d|2[0-3]):([0-5]\d)$/, 'Time slot format must be HH:MM (e.g. 08:00)')).min(1, 'At least one scheduled time slot is required'),
  food_relation: z.enum(['before_food', 'after_food', 'with_food']),
  start_date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid start date' }),
  end_date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid end date' }),
}).refine((data) => new Date(data.end_date) >= new Date(data.start_date), {
  message: 'End date must be on or after start date',
  path: ['end_date'],
});

export type MedicineScheduleInput = z.infer<typeof medicineScheduleSchema>;

// 5. Medicine Checklist Log Schemas
export const medicineLogSchema = z.object({
  schedule_id: z.string().uuid(),
  resident_id: z.string().uuid(),
  status: z.enum(['pending', 'taken', 'missed']),
  scheduled_time: z.string().regex(/^([0-1]?\d|2[0-3]):([0-5]\d)$/, 'Format HH:MM'),
  notes: z.string().max(500).optional(),
});

export type MedicineLogInput = z.infer<typeof medicineLogSchema>;

// 6. Meal Checklist Schemas
export const mealSchema = z.object({
  resident_id: z.string().uuid(),
  date: z.string(),
  breakfast_status: z.enum(['pending', 'completed', 'missed']),
  lunch_status: z.enum(['pending', 'completed', 'missed']),
  dinner_status: z.enum(['pending', 'completed', 'missed']),
  diet_restrictions: z.string().max(200).optional(),
  special_instructions: z.string().max(500).optional(),
});

export type MealInput = z.infer<typeof mealSchema>;

// 7. Care Log Schemas
export const careLogSchema = z.object({
  resident_id: z.string().uuid('Please select a resident'),
  note_type: z.enum(['daily_note', 'doctor_visit', 'observation', 'emergency']),
  content: z.string().min(5, 'Content must be at least 5 characters long').max(2000, 'Care notes must be under 2000 characters'),
});

export type CareLogInput = z.infer<typeof careLogSchema>;

// 8. Announcement Schemas
export const announcementSchema = z.object({
  title: z.string().min(3, 'Title is too short').max(150),
  content: z.string().min(10, 'Announcement content must be at least 10 characters long'),
  is_public: z.boolean().default(false),
});

export type AnnouncementInput = z.infer<typeof announcementSchema>;

// 9. Contact Message Schemas
export const contactMessageSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^\+?[\d\s-]{10,15}$/, 'Please enter a valid phone number (10-15 digits)').optional().or(z.literal('')),
  subject: z.string().min(3, 'Subject must be at least 3 characters long'),
  message: z.string().min(10, 'Message must be at least 10 characters long'),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

// 10. Volunteer Schemas
export const volunteerSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^\+?[\d\s-]{10,15}$/, 'Please enter a valid phone number'),
  skills: z.string().min(5, 'Please provide some skills (e.g. companionship, medical assistance)'),
  message: z.string().max(500).optional(),
});

export type VolunteerInput = z.infer<typeof volunteerSchema>;

// 11. Survey Response Schemas
export const surveyResponseSchema = z.object({
  respondent_type: z.enum(['caretaker', 'management', 'volunteer', 'visitor', 'family']),
  medicine_tracking_difficulty: z.number().int().min(1).max(5),
  meal_coordination_difficulty: z.number().int().min(1).max(5),
  manual_mistakes_observed: z.boolean(),
  feedback: z.string().max(500).optional(),
});

export type SurveyResponseInput = z.infer<typeof surveyResponseSchema>;
