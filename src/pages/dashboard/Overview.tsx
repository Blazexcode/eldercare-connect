import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ClipboardCheck, Apple, MessageSquare, AlertTriangle, ChevronRight, BarChart2, Pill, Megaphone, Stethoscope, Plus, History, Bell } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { Resident, MedicineSchedule, MedicineLog, Meal, CareLog, ContactMessage, SurveyResponse, Announcement, Medicine } from '../../types';
import StatCard from '../../components/shared/StatCard';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

interface UpcomingItem {
  id: string;
  residentName: string;
  roomNumber: string;
  medicineName: string;
  timeSlot: string;
}

export const Overview: React.FC = () => {
  const { selectRecords } = useSupabaseQuery();
  
  const [loading, setLoading] = useState(true);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [recentLogs, setRecentLogs] = useState<CareLog[]>([]);
  const [upcomingMeds, setUpcomingMeds] = useState<UpcomingItem[]>([]);
  const [guideCollapsed, setGuideCollapsed] = useState(false);
  const [auditLogs, setAuditLogs] = useState<{ id: string; description: string; timestamp: string }[]>([]);
  
  // KPI Metrics
  const [stats, setStats] = useState({
    residentsCount: 0,
    dueMedsCount: 0,
    mealsCompleted: 0,
    pendingInquiries: 0,
  });

  // Meals coordination summary counts
  const [mealMetrics, setMealMetrics] = useState({
    total: 0,
    breakfast: { completed: 0, missed: 0, pending: 0 },
    lunch: { completed: 0, missed: 0, pending: 0 },
    dinner: { completed: 0, missed: 0, pending: 0 }
  });

  // College survey stats
  const [surveyStats, setSurveyStats] = useState({
    totalSurvey: 0,
    manualErrorsObserved: 0,
    avgMedDifficulty: 0.0,
    avgMealDifficulty: 0.0,
  });

  const generatePresentationData = () => {
    const mockResidents = [
      { id: 'r101', name: 'Devaki Menon', age: 82, gender: 'female', room_number: 'Room 101A', guardian_name: 'Hari Menon (Son)', guardian_contact: '+91 98765 43210', health_notes: 'History of mild hypertension. Check blood pressure coordinates daily.', admission_date: '2026-06-15', created_at: new Date().toISOString() },
      { id: 'r102', name: 'Colonel Raghavan', age: 79, gender: 'male', room_number: 'Room 102B', guardian_name: 'Pradeep Raghavan (Son)', guardian_contact: '+91 94470 54321', health_notes: 'Post-stroke rehab exercises. Walk assist support needed.', admission_date: '2026-06-20', created_at: new Date().toISOString() },
      { id: 'r103', name: 'Sister Mary', age: 88, gender: 'female', room_number: 'Room 103C', guardian_name: 'Anjali Mary (Niece)', guardian_contact: '+91 98950 11223', health_notes: 'Allergy warning: Penicillin. High glucose tracking.', admission_date: '2026-06-25', created_at: new Date().toISOString() }
    ];

    const mockMeds = [
      { id: 'm501', name: 'Amlodipine (5mg)', category: 'Antihypertensive', form: 'tablet', description: 'Take once daily in the morning for blood pressure control.', created_at: new Date().toISOString() },
      { id: 'm502', name: 'Paracetamol (500mg)', category: 'Analgesic', form: 'tablet', description: 'PRN for joint pain support.', created_at: new Date().toISOString() },
      { id: 'm503', name: 'Lantus Insulin', category: 'Antidiabetic', form: 'injection', description: 'Administer before breakfast according to sliding scale.', created_at: new Date().toISOString() }
    ];

    const mockSchedules = [
      { id: 's601', resident_id: 'r101', medicine_id: 'm501', dosage: '5mg (1 tab)', frequency: 'once', time_slots: ['08:00'], food_relation: 'after_food', start_date: '2026-06-15', end_date: '2026-07-30', created_at: new Date().toISOString() },
      { id: 's602', resident_id: 'r102', medicine_id: 'm502', dosage: '500mg (1 tab)', frequency: 'twice', time_slots: ['08:00', '20:00'], food_relation: 'after_food', start_date: '2026-06-20', end_date: '2026-07-30', created_at: new Date().toISOString() },
      { id: 's603', resident_id: 'r103', medicine_id: 'm503', dosage: '10 Units', frequency: 'once', time_slots: ['08:00'], food_relation: 'before_food', start_date: '2026-06-25', end_date: '2026-07-30', created_at: new Date().toISOString() }
    ];

    const todayStr = new Date().toISOString().split('T')[0];
    const mockLogs = [
      { id: 'l701', schedule_id: 's601', resident_id: 'r101', status: 'taken', scheduled_time: '08:00', logged_time: `${todayStr}T08:15:00Z`, notes: 'Administered successfully by Sister Anitha', created_at: todayStr }
    ];

    const mockMeals = [
      { id: 'me801', resident_id: 'r101', date: todayStr, breakfast_status: 'completed', lunch_status: 'pending', dinner_status: 'pending', diet_restrictions: 'Low Sodium', special_instructions: 'No pickles, restrict table salt.', created_at: todayStr },
      { id: 'me802', resident_id: 'r102', date: todayStr, breakfast_status: 'completed', lunch_status: 'pending', dinner_status: 'pending', diet_restrictions: '', special_instructions: 'Pureed soft food diet.', created_at: todayStr },
      { id: 'me803', resident_id: 'r103', date: todayStr, breakfast_status: 'missed', lunch_status: 'pending', dinner_status: 'pending', diet_restrictions: 'Strict Diabetic', special_instructions: 'Sugar-free oats breakfast only.', created_at: todayStr }
    ];

    const mockCareLogs = [
      { id: 'c901', resident_id: 'r101', note_type: 'observation', content: 'BP recorded at 130/85. Heartbeat steady. Appears cheerful.', created_at: new Date(Date.now() - 3600000).toISOString() },
      { id: 'c902', resident_id: 'r103', note_type: 'doctor_visit', content: 'Dr. Sunil Menon visited. Adjusted Lantus insulin coordinates. Check blood glucose before dinner.', created_at: new Date(Date.now() - 7200000).toISOString() }
    ];

    const mockAnnouncements = [
      { id: 'an101', title: 'Free Geriatric Health Camp', content: 'We are hosting a free geriatric medical check-up camp this Saturday from 9:00 AM to 1:00 PM. Visiting specialists include Dr. Sunil Menon (Cardiologist). All community elders are welcome.', author_id: 'a1111111-1111-1111-1111-111111111111', is_public: true, created_at: new Date().toISOString() },
      { id: 'an102', title: 'Monsoon Safety Guidelines', content: 'Briefing for all staff members regarding safety measures, slippery floors signage, and nebulizer storage guides.', author_id: 'a1111111-1111-1111-1111-111111111111', is_public: false, created_at: new Date().toISOString() }
    ];

    const mockMessages = [
      { id: 'cm101', name: 'Dr. Suresh Gopinath', email: 'suresh.g@gmail.com', subject: 'Consultancy Inquiry', message: 'Hello, I am a physiotherapist. I want to check rehabilitation room coordinates and volunteer one morning session every week. Let me know whom to connect with.', status: 'unread', created_at: new Date().toISOString() },
      { id: 'cm102', name: 'Meera Nair', email: 'meera.nair@yahoo.com', subject: 'Sponsorship Inquiry', message: 'Hi, I want to sponsor a special Sunday lunch for the residents on July 12th. Please contact me.', status: 'read', created_at: new Date().toISOString() }
    ];

    const mockVolunteers = [
      { id: 'v101', name: 'Asha Benny', email: 'asha.b@outlook.com', phone: '+91 94471 98765', skills: 'Nursing student / Basic Vitals Check', message: 'I am a nursing student. I want to assist caretakers in measuring blood pressure and checking blood sugar.', status: 'pending', created_at: new Date().toISOString() },
      { id: 'v102', name: 'Rahul Das', email: 'rahul.das@gmail.com', phone: '+91 94470 12345', skills: 'Companionship & Violin', message: 'I play the violin and would love to perform geriatric music afternoons on Sundays.', status: 'approved', created_at: new Date().toISOString() }
    ];

    localStorage.setItem('eldercare_residents', JSON.stringify(mockResidents));
    localStorage.setItem('eldercare_medicines', JSON.stringify(mockMeds));
    localStorage.setItem('eldercare_medicine_schedules', JSON.stringify(mockSchedules));
    localStorage.setItem('eldercare_medicine_logs', JSON.stringify(mockLogs));
    localStorage.setItem('eldercare_meals', JSON.stringify(mockMeals));
    localStorage.setItem('eldercare_care_logs', JSON.stringify(mockCareLogs));
    localStorage.setItem('eldercare_announcements', JSON.stringify(mockAnnouncements));
    localStorage.setItem('eldercare_contact_messages', JSON.stringify(mockMessages));
    localStorage.setItem('eldercare_volunteers', JSON.stringify(mockVolunteers));

    alert('Presentation Demo Data seeded successfully! Reloading...');
    window.location.reload();
  };

  const checkIsOverdue = (slot: string): boolean => {
    const now = new Date();
    const [slotHours, slotMinutes] = slot.split(':').map(Number);
    const slotDate = new Date();
    slotDate.setHours(slotHours, slotMinutes, 0, 0);
    return now > slotDate;
  };

  const loadDashboardData = async () => {
    setLoading(true);
    const { data: res } = await selectRecords<Resident>('residents');
    const { data: scheds } = await selectRecords<MedicineSchedule>('medicine_schedules');
    const { data: medList } = await selectRecords<Medicine>('medicines');
    const { data: logs } = await selectRecords<MedicineLog>('medicine_logs');
    const { data: meals } = await selectRecords<Meal>('meals');
    const { data: msgs } = await selectRecords<ContactMessage>('contact_messages');
    const { data: vol } = await selectRecords<any>('volunteers');
    const { data: care } = await selectRecords<CareLog>('care_logs');
    const { data: survey } = await selectRecords<SurveyResponse>('survey_responses');
    const { data: anns } = await selectRecords<Announcement>('announcements');

    setResidents(res);
    
    // Sort notices latest first
    setAnnouncements(anns.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 2));

    // Sort observations logs latest first
    setRecentLogs(care.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 3));

    // Calculate due checklist counts
    const todayStr = new Date().toISOString().split('T')[0];
    const todayLogs = logs.filter(l => l.created_at.startsWith(todayStr));
    
    // Flat check upcoming due doses
    const upcoming: UpcomingItem[] = [];
    scheds.forEach((sched) => {
      const resident = res.find(r => r.id === sched.resident_id);
      const medicine = medList.find(m => m.id === sched.medicine_id);

      if (resident && medicine) {
        sched.time_slots.forEach((slot) => {
          const logged = todayLogs.find(
            l => l.schedule_id === sched.id && l.scheduled_time.startsWith(slot)
          );

          if (!logged) {
            upcoming.push({
              id: `${sched.id}_${slot}`,
              residentName: resident.name,
              roomNumber: resident.room_number,
              medicineName: medicine.name,
              timeSlot: slot
            });
          }
        });
      }
    });

    // Sort chronologically and slice next 3
    upcoming.sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
    setUpcomingMeds(upcoming.slice(0, 3));

    // Due count
    const dueCount = scheds.reduce((acc, curr) => acc + curr.time_slots.length, 0) - todayLogs.filter(l => l.status === 'taken').length;

    // Meals tracking checklist rates
    const todayMeals = meals.filter(m => m.date === todayStr);
    let compMeals = 0;
    
    let bComp = 0, bMiss = 0, bPend = res.length;
    let lComp = 0, lMiss = 0, lPend = res.length;
    let dComp = 0, dMiss = 0, dPend = res.length;

    todayMeals.forEach(m => {
      if (m.breakfast_status === 'completed') { bComp++; bPend--; compMeals++; }
      else if (m.breakfast_status === 'missed') { bMiss++; bPend--; }

      if (m.lunch_status === 'completed') { lComp++; lPend--; compMeals++; }
      else if (m.lunch_status === 'missed') { lMiss++; lPend--; }

      if (m.dinner_status === 'completed') { dComp++; dPend--; compMeals++; }
      else if (m.dinner_status === 'missed') { dMiss++; dPend--; }
    });

    setMealMetrics({
      total: res.length,
      breakfast: { completed: bComp, missed: bMiss, pending: bPend },
      lunch: { completed: lComp, missed: lMiss, pending: lPend },
      dinner: { completed: dComp, missed: dMiss, pending: dPend }
    });

    const unreadMsgs = msgs.filter(m => m.status === 'unread').length;
    const pendingVols = vol.filter((v: any) => v.status === 'pending').length;

    setStats({
      residentsCount: res.length,
      dueMedsCount: dueCount > 0 ? dueCount : 0,
      mealsCompleted: compMeals,
      pendingInquiries: unreadMsgs + pendingVols,
    });

    // Survey
    if (survey.length > 0) {
      const mistakes = survey.filter(s => s.manual_mistakes_observed).length;
      const totalMedDiff = survey.reduce((acc, cur) => acc + cur.medicine_tracking_difficulty, 0);
      const totalMealDiff = survey.reduce((acc, cur) => acc + cur.meal_coordination_difficulty, 0);

      setSurveyStats({
        totalSurvey: survey.length,
        manualErrorsObserved: mistakes,
        avgMedDifficulty: parseFloat((totalMedDiff / survey.length).toFixed(1)),
        avgMealDifficulty: parseFloat((totalMealDiff / survey.length).toFixed(1)),
      });
    }

    try {
      const logsRaw = localStorage.getItem('eldercare_audit_logs') || '[]';
      setAuditLogs(JSON.parse(logsRaw).slice(0, 8));
    } catch (e) {
      console.error('Failed to load audit logs:', e);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const getResidentName = (id: string) => {
    const r = residents.find(res => res.id === id);
    return r ? r.name : 'Unknown Resident';
  };

  const getOverdueNotificationsCount = () => {
    return upcomingMeds.filter(item => checkIsOverdue(item.timeSlot)).length;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const overdueCount = getOverdueNotificationsCount();

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Title with notifications flag */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-black text-zinc-900 tracking-tight">Overview Dashboard</h1>
          <p className="text-zinc-500 text-xs mt-0.5 font-medium">Real-time parameters, due task checklists, and outreach files.</p>
        </div>

        {/* Notifications Icon Button */}
        <div className="relative">
          <button
            title={overdueCount > 0 ? `${overdueCount} Overdue Doses Alerts!` : 'No warnings active'}
            className={`p-2 border border-zinc-200 rounded-xl bg-white shadow-sm flex items-center justify-center transition-colors focus:outline-none ${
              overdueCount > 0 ? 'border-rose-300 text-rose-600 animate-pulse' : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Bell className="w-5 h-5" />
            {overdueCount > 0 && (
              <span className="absolute top-[-4px] right-[-4px] bg-rose-600 text-white font-bold text-[9px] rounded-full h-4 w-4 flex items-center justify-center">
                {overdueCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* PRESENTATION TOUR GUIDE & MOCK SEED AUTO-GENERATOR (College Presentation Aid) */}
      <Card className="border border-teal-100 bg-teal-50/10 flex flex-col gap-4">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-2 text-teal-800">
            <span className="text-base">🎓</span>
            <h3 className="text-sm font-bold text-teal-950">College Presentation Tour Coordinator</h3>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={generatePresentationData}
              variant="primary"
              className="text-xs py-1 px-3 flex items-center gap-1 rounded-full bg-teal-700 hover:bg-teal-800"
            >
              ⚡ Generate Mock Demo Data
            </Button>
            <button
              onClick={() => setGuideCollapsed(!guideCollapsed)}
              className="text-xs font-semibold text-teal-700 hover:underline focus:outline-none cursor-pointer"
            >
              {guideCollapsed ? 'Show Tour Steps' : 'Hide'}
            </button>
          </div>
        </div>

        {!guideCollapsed && (
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 border-t border-teal-100/55 pt-3 text-xs leading-relaxed text-teal-900 font-medium">
            <div className="p-2.5 bg-white border border-teal-100/60 rounded-xl flex flex-col gap-1">
              <span className="font-bold text-teal-800">1. Generate Data</span>
              <p className="text-[10px] text-zinc-500">Click the green button above to populate timelines and alerts instantly.</p>
            </div>
            <div className="p-2.5 bg-white border border-teal-100/60 rounded-xl flex flex-col gap-1">
              <span className="font-bold text-teal-800">2. Overdue Alerts</span>
              <p className="text-[10px] text-zinc-500">Notice the overdue alarm bell and active warning banner for pending morning medications.</p>
            </div>
            <div className="p-2.5 bg-white border border-teal-100/60 rounded-xl flex flex-col gap-1">
              <span className="font-bold text-teal-800">3. Check-off Doses</span>
              <p className="text-[10px] text-zinc-500">Navigate to "Checklist" to mark Amlodipine as taken. Note how overdue warnings vanish!</p>
            </div>
            <div className="p-2.5 bg-white border border-teal-100/60 rounded-xl flex flex-col gap-1">
              <span className="font-bold text-teal-800">4. Resident Diary</span>
              <p className="text-[10px] text-zinc-500">View "Devaki Menon" profile. Observe the meal instructions and chronological timeline logs.</p>
            </div>
            <div className="p-2.5 bg-white border border-teal-100/60 rounded-xl flex flex-col gap-1">
              <span className="font-bold text-teal-800">5. Backups snapshot</span>
              <p className="text-[10px] text-zinc-500">Export your local storage DB snapshot as a JSON file or restore it in the top header!</p>
            </div>
          </div>
        )}
      </Card>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Residents"
          value={stats.residentsCount}
          icon={<Users className="w-5 h-5" />}
          description="Active care files"
        />
        <StatCard
          title="Meds Due Today"
          value={stats.dueMedsCount}
          icon={<ClipboardCheck className="w-5 h-5" />}
          description="Checked checklists"
        />
        <StatCard
          title="Meals Logged"
          value={stats.mealsCompleted}
          icon={<Apple className="w-5 h-5" />}
          description="Today check-ins count"
        />
        <StatCard
          title="Pending Inbox"
          value={stats.pendingInquiries}
          icon={<MessageSquare className="w-5 h-5" />}
          description="Unread inquiries"
        />
      </div>

      {/* Main grids: Actions, Upcoming Meds, Dining, Handover observation logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2-spans): Quick Actions, Upcoming Meds, Dining checklist */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Quick Actions widget */}
          <Card className="p-5 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-zinc-900">Caretaker Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link to="/dashboard/residents">
                <Button variant="secondary" className="w-full text-xs py-2 px-3 flex items-center justify-center gap-1 border-zinc-200 hover:border-teal-500 rounded-xl">
                  <Plus className="w-3.5 h-3.5" /> Resident
                </Button>
              </Link>
              <Link to="/dashboard/medicines">
                <Button variant="secondary" className="w-full text-xs py-2 px-3 flex items-center justify-center gap-1 border-zinc-200 hover:border-teal-500 rounded-xl">
                  <Pill className="w-3.5 h-3.5" /> Check-off Meds
                </Button>
              </Link>
              <Link to="/dashboard/care-logs">
                <Button variant="secondary" className="w-full text-xs py-2 px-3 flex items-center justify-center gap-1 border-zinc-200 hover:border-teal-500 rounded-xl">
                  <Stethoscope className="w-3.5 h-3.5" /> Diary Note
                </Button>
              </Link>
              <Link to="/dashboard/announcements">
                <Button variant="secondary" className="w-full text-xs py-2 px-3 flex items-center justify-center gap-1 border-zinc-200 hover:border-teal-500 rounded-xl">
                  <Megaphone className="w-3.5 h-3.5" /> Notice
                </Button>
              </Link>
            </div>
          </Card>

          {/* Upcoming Medicines list card */}
          <Card className="p-5 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold text-zinc-900">Upcoming Doses Due Today</h2>
              <Link to="/dashboard/medicines" className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-0.5">
                Checklist board <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {upcomingMeds.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-6">All scheduled medicine checklists signed off today!</p>
            ) : (
              <div className="flex flex-col gap-3">
                {upcomingMeds.map((item) => {
                  const isPast = checkIsOverdue(item.timeSlot);
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-4 text-xs ${
                        isPast ? 'bg-rose-50 border-rose-100/60 animate-pulse' : 'bg-zinc-50 border-zinc-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-lg font-heading text-xs font-black tracking-wider ${
                          isPast ? 'bg-rose-600 text-white' : 'bg-teal-50 text-teal-700 border border-teal-100'
                        }`}>
                          {item.timeSlot}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-zinc-900">{item.residentName}</span>
                          <span className="text-[11px] text-zinc-500 font-semibold">{item.medicineName} &bull; Room {item.roomNumber}</span>
                        </div>
                      </div>
                      
                      {isPast ? (
                        <Badge variant="danger" className="text-[9px] uppercase tracking-wider animate-pulse">Overdue alert</Badge>
                      ) : (
                        <span className="text-[10px] text-zinc-450 font-bold uppercase tracking-wider">Scheduled slot</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Today's Meals progress coordination card */}
          <Card className="p-5 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold text-zinc-900">Today's Meals Check-off Rates</h2>
              <Link to="/dashboard/meals" className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-0.5">
                Meals board <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="flex flex-col gap-4 text-xs">
              {/* Breakfast */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between font-semibold text-zinc-700">
                  <span>Breakfast Checklist Rate:</span>
                  <span>{mealMetrics.breakfast.completed} / {mealMetrics.total} Completed</span>
                </div>
                <div className="w-full bg-zinc-100 rounded-full h-2">
                  <div className="bg-teal-600 h-2 rounded-full transition-all" style={{ width: `${(mealMetrics.breakfast.completed / (mealMetrics.total || 1)) * 100}%` }}></div>
                </div>
              </div>

              {/* Lunch */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between font-semibold text-zinc-700">
                  <span>Lunch Checklist Rate:</span>
                  <span>{mealMetrics.lunch.completed} / {mealMetrics.total} Completed</span>
                </div>
                <div className="w-full bg-zinc-100 rounded-full h-2">
                  <div className="bg-teal-600 h-2 rounded-full transition-all" style={{ width: `${(mealMetrics.lunch.completed / (mealMetrics.total || 1)) * 100}%` }}></div>
                </div>
              </div>

              {/* Dinner */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between font-semibold text-zinc-700">
                  <span>Dinner Checklist Rate:</span>
                  <span>{mealMetrics.dinner.completed} / {mealMetrics.total} Completed</span>
                </div>
                <div className="w-full bg-zinc-100 rounded-full h-2">
                  <div className="bg-teal-600 h-2 rounded-full transition-all" style={{ width: `${(mealMetrics.dinner.completed / (mealMetrics.total || 1)) * 100}%` }}></div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Handover diary logs, System Notices, Survey stats */}
        <div className="flex flex-col gap-6">
          
          {/* Internal Notices announcements */}
          <Card className="p-5 flex flex-col gap-4 border border-zinc-150">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
              <Megaphone className="w-4 h-4 text-teal-600" />
              Notices Bulletin
            </h2>

            {announcements.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-6">No announcements published.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-3 bg-zinc-50 border border-zinc-100 rounded-lg flex flex-col gap-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-zinc-950 truncate max-w-[120px]">{ann.title}</span>
                      <Badge variant={ann.is_public ? 'info' : 'neutral'} className="text-[9px] px-1 py-0.2 rounded font-black">
                        {ann.is_public ? 'Public' : 'Internal'}
                      </Badge>
                    </div>
                    <p className="text-zinc-500 line-clamp-2 leading-relaxed">{ann.content}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Observations log feed */}
          <Card className="p-5 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4 text-teal-600" />
              Shift Observations Logs
            </h2>

            {recentLogs.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-6">No care notes registered today.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {recentLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-zinc-50 rounded-lg border border-zinc-100 flex flex-col gap-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-900">{getResidentName(log.resident_id)}</span>
                      <Badge variant={log.note_type === 'emergency' ? 'danger' : log.note_type === 'doctor_visit' ? 'info' : 'neutral'}>
                        {log.note_type.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="text-zinc-650 line-clamp-2 mt-0.5 leading-relaxed">{log.content}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

           {/* Survey Research statistics */}
          <Card className="p-5 flex flex-col gap-4 border border-teal-100 bg-teal-50/50">
            <div className="flex items-center gap-2 text-teal-800">
              <BarChart2 className="w-5 h-5 text-teal-600" />
              <h3 className="text-sm font-bold text-teal-950">Geriatric Care Research Data</h3>
            </div>
            
            <p className="text-xs text-teal-900 leading-relaxed font-medium">
              Survey data compiled from <strong>{surveyStats.totalSurvey} respondents</strong> validating manual hazards:
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-bold text-teal-950">
                  <span>Manual Errors Observed:</span>
                  <span>{Math.round((surveyStats.manualErrorsObserved / (surveyStats.totalSurvey || 1)) * 100)}%</span>
                </div>
                <div className="w-full bg-teal-200/50 rounded-full h-1.5">
                  <div className="bg-teal-600 h-1.5 rounded-full transition-all" style={{ width: `${(surveyStats.manualErrorsObserved / (surveyStats.totalSurvey || 1)) * 100}%` }}></div>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-bold text-teal-950">
                  <span>Checklist Confusion:</span>
                  <span>{surveyStats.avgMedDifficulty} / 5</span>
                </div>
                <div className="w-full bg-teal-200/50 rounded-full h-1.5">
                  <div className="bg-amber-500 h-1.5 rounded-full transition-all" style={{ width: `${(surveyStats.avgMedDifficulty / 5) * 100}%` }}></div>
                </div>
              </div>
            </div>
          </Card>

          {/* Care System Transaction Audit Logs */}
          <Card className="p-5 flex flex-col gap-4 border border-zinc-150 bg-zinc-50/20">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
              <History className="w-4 h-4 text-teal-650" />
              Care System Audit Trail
            </h2>

            {auditLogs.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-6 italic font-medium">No recent system transactions logged.</p>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
                {auditLogs.map((log) => {
                  const dateObj = new Date(log.timestamp);
                  return (
                    <div key={log.id} className="p-2.5 bg-white border border-zinc-150 rounded-xl flex flex-col gap-1 text-[11px] leading-relaxed shadow-sm">
                      <p className="text-zinc-755 font-bold leading-normal">{log.description}</p>
                      <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                        {dateObj.toLocaleDateString()} at {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* NGO Caretakers Emergency helpline directory */}
          <Card className="p-5 flex flex-col gap-4 border border-rose-100 bg-rose-50/10">
            <div className="flex items-center gap-2 text-rose-800">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-950">Emergency Contact Directory</h3>
            </div>
            <div className="flex flex-col gap-2.5 text-xs text-zinc-650 font-semibold">
              <div className="flex justify-between border-b border-zinc-100 pb-1.5 border-dashed">
                <span>Geriatric Ambulance</span>
                <span className="font-bold text-zinc-900">+91 94470 11223</span>
              </div>
              <div className="flex justify-between border-b border-zinc-100 pb-1.5 border-dashed">
                <span>Peace Hospital Unit</span>
                <span className="font-bold text-zinc-900">+91 484 2334455</span>
              </div>
              <div className="flex justify-between border-b border-zinc-100 pb-1.5 border-dashed">
                <span>Local Fire Station</span>
                <span className="font-bold text-zinc-900">101</span>
              </div>
              <div className="flex justify-between">
                <span>District Help Coordinate</span>
                <span className="font-bold text-zinc-900">1091</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default Overview;
