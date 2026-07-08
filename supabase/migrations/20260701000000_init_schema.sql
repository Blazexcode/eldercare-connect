-- Create schema for ElderCare Connect
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read-only access to profiles" 
    ON public.profiles FOR SELECT 
    USING (true);

CREATE POLICY "Allow users to update their own profile" 
    ON public.profiles FOR UPDATE 
    USING (auth.uid() = id);

CREATE POLICY "Allow admins full access to profiles" 
    ON public.profiles ALL 
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

-- 2. Residents Table
CREATE TABLE IF NOT EXISTS public.residents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    age INTEGER NOT NULL CHECK (age > 0),
    room_number TEXT NOT NULL,
    guardian_name TEXT NOT NULL,
    guardian_contact TEXT NOT NULL,
    health_notes TEXT,
    admission_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on Residents
ALTER TABLE public.residents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read residents" 
    ON public.residents FOR SELECT 
    TO authenticated 
    USING (true);

CREATE POLICY "Allow authenticated users to insert/update residents" 
    ON public.residents FOR ALL 
    TO authenticated 
    USING (true);

-- 3. Medicines Master Table
CREATE TABLE IF NOT EXISTS public.medicines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    category TEXT,
    form TEXT CHECK (form IN ('tablet', 'capsule', 'liquid', 'injection', 'inhaler', 'other')) DEFAULT 'tablet',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on Medicines
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read medicines" 
    ON public.medicines FOR SELECT 
    TO authenticated 
    USING (true);

CREATE POLICY "Allow authenticated users to manage medicines" 
    ON public.medicines FOR ALL 
    TO authenticated 
    USING (true);

-- 4. Medicine Schedules Table
CREATE TABLE IF NOT EXISTS public.medicine_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resident_id UUID NOT NULL REFERENCES public.residents(id) ON DELETE CASCADE,
    medicine_id UUID NOT NULL REFERENCES public.medicines(id) ON DELETE RESTRICT,
    dosage TEXT NOT NULL,
    frequency TEXT NOT NULL CHECK (frequency IN ('once', 'twice', 'thrice', 'custom')),
    time_slots TEXT[] NOT NULL, -- e.g., ['08:00', '20:00']
    food_relation TEXT NOT NULL CHECK (food_relation IN ('before_food', 'after_food', 'with_food')),
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT check_dates CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_med_schedules_resident ON public.medicine_schedules(resident_id);

-- Enable RLS on Medicine Schedules
ALTER TABLE public.medicine_schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to manage medicine schedules" 
    ON public.medicine_schedules FOR ALL 
    TO authenticated 
    USING (true);

-- 5. Medicine Logs Table
CREATE TABLE IF NOT EXISTS public.medicine_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    schedule_id UUID NOT NULL REFERENCES public.medicine_schedules(id) ON DELETE CASCADE,
    resident_id UUID NOT NULL REFERENCES public.residents(id) ON DELETE CASCADE,
    logged_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'taken', 'missed')),
    scheduled_time TIME NOT NULL,
    logged_time TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_med_logs_resident ON public.medicine_logs(resident_id);
CREATE INDEX IF NOT EXISTS idx_med_logs_schedule ON public.medicine_logs(schedule_id);
CREATE INDEX IF NOT EXISTS idx_med_logs_date ON public.medicine_logs(created_at);

-- Enable RLS on Medicine Logs
ALTER TABLE public.medicine_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to manage medicine logs" 
    ON public.medicine_logs FOR ALL 
    TO authenticated 
    USING (true);

-- 6. Meals Table
CREATE TABLE IF NOT EXISTS public.meals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resident_id UUID NOT NULL REFERENCES public.residents(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    breakfast_status TEXT NOT NULL CHECK (breakfast_status IN ('pending', 'completed', 'missed')) DEFAULT 'pending',
    lunch_status TEXT NOT NULL CHECK (lunch_status IN ('pending', 'completed', 'missed')) DEFAULT 'pending',
    dinner_status TEXT NOT NULL CHECK (dinner_status IN ('pending', 'completed', 'missed')) DEFAULT 'pending',
    diet_restrictions TEXT,
    special_instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(resident_id, date)
);

CREATE INDEX IF NOT EXISTS idx_meals_resident_date ON public.meals(resident_id, date);

-- Enable RLS on Meals
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to manage meals" 
    ON public.meals FOR ALL 
    TO authenticated 
    USING (true);

-- 7. Care Logs Table
CREATE TABLE IF NOT EXISTS public.care_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resident_id UUID NOT NULL REFERENCES public.residents(id) ON DELETE CASCADE,
    logged_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    note_type TEXT NOT NULL CHECK (note_type IN ('daily_note', 'doctor_visit', 'observation', 'emergency')),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_care_logs_resident ON public.care_logs(resident_id);

-- Enable RLS on Care Logs
ALTER TABLE public.care_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to manage care logs" 
    ON public.care_logs FOR ALL 
    TO authenticated 
    USING (true);

-- 8. Announcements Table
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    is_public BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on Announcements
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to announcements" 
    ON public.announcements FOR SELECT 
    USING (is_public = true OR auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to manage announcements" 
    ON public.announcements FOR ALL 
    TO authenticated 
    USING (true);

-- 9. Contact Messages Table
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('unread', 'read', 'replied')) DEFAULT 'unread',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on Contact Messages
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public inserts on contact messages" 
    ON public.contact_messages FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "Allow authenticated users to read/update contact messages" 
    ON public.contact_messages FOR SELECT, UPDATE 
    TO authenticated 
    USING (true);

-- 10. Volunteers Table
CREATE TABLE IF NOT EXISTS public.volunteers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    skills TEXT NOT NULL,
    message TEXT,
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on Volunteers
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public inserts on volunteers" 
    ON public.volunteers FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "Allow authenticated users to read/update volunteers" 
    ON public.volunteers FOR SELECT, UPDATE 
    TO authenticated 
    USING (true);

-- 11. Survey Responses Table
CREATE TABLE IF NOT EXISTS public.survey_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    respondent_type TEXT NOT NULL CHECK (respondent_type IN ('caretaker', 'management', 'volunteer', 'visitor', 'family')),
    medicine_tracking_difficulty INTEGER NOT NULL CHECK (medicine_tracking_difficulty BETWEEN 1 AND 5),
    meal_coordination_difficulty INTEGER NOT NULL CHECK (meal_coordination_difficulty BETWEEN 1 AND 5),
    manual_mistakes_observed BOOLEAN NOT NULL,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on Survey Responses
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public inserts on survey responses" 
    ON public.survey_responses FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "Allow authenticated users to read survey responses" 
    ON public.survey_responses FOR SELECT 
    TO authenticated 
    USING (true);
