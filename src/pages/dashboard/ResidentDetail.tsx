import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, User, Phone, Calendar, Pill, Plus, Stethoscope, AlertOctagon, Info, Save, Search, Apple, Activity, Heart, Clock } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { Resident, Medicine, MedicineSchedule, MedicineLog, Meal, CareLog } from '../../types';
import { medicineScheduleSchema, MedicineScheduleInput, careLogSchema, CareLogInput, medicineSchema, MedicineInput } from '../../utils/validation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import TextArea from '../../components/ui/TextArea';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import StatusBadge from '../../components/shared/StatusBadge';
import SearchBar from '../../components/shared/SearchBar';

export const ResidentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { selectRecords, insertRecord, deleteRecord, logSystemAction } = useSupabaseQuery();

  const [resident, setResident] = useState<Resident | null>(null);
  const [medicinesCatalog, setMedicinesCatalog] = useState<Medicine[]>([]);
  const [schedules, setSchedules] = useState<MedicineSchedule[]>([]);
  const [medLogs, setMedLogs] = useState<MedicineLog[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [careLogs, setCareLogs] = useState<CareLog[]>([]);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'meds' | 'meals' | 'timeline'>('profile');
  
  // Modals & filters
  const [isSchedModalOpen, setIsSchedModalOpen] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  // Timeline search & filter
  const [timelineSearch, setTimelineSearch] = useState('');
  const [timelineFilter, setTimelineFilter] = useState<string>('all');

  const loadResidentDetails = async () => {
    if (!id) return;
    setLoading(true);

    const { data: res } = await selectRecords<Resident>('residents', [{ column: 'id', value: id }]);
    if (res && res.length > 0) {
      setResident(res[0]);
    }

    const { data: medList } = await selectRecords<Medicine>('medicines');
    const { data: scheds } = await selectRecords<MedicineSchedule>('medicine_schedules', [{ column: 'resident_id', value: id }]);
    const { data: logs } = await selectRecords<MedicineLog>('medicine_logs', [{ column: 'resident_id', value: id }]);
    const { data: mealList } = await selectRecords<Meal>('meals', [{ column: 'resident_id', value: id }]);
    const { data: care } = await selectRecords<CareLog>('care_logs', [{ column: 'resident_id', value: id }]);

    setMedicinesCatalog(medList);
    setSchedules(scheds);
    setMedLogs(logs);
    setMeals(mealList);
    setCareLogs(care.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    
    setLoading(false);
  };

  useEffect(() => {
    loadResidentDetails();
  }, [id]);

  const schedForm = useForm<MedicineScheduleInput>({
    resolver: zodResolver(medicineScheduleSchema),
    defaultValues: {
      resident_id: id || '',
      medicine_id: '',
      dosage: '',
      frequency: 'once',
      time_slots: ['08:00'],
      food_relation: 'after_food',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]
    }
  });

  const catalogForm = useForm<MedicineInput>({
    resolver: zodResolver(medicineSchema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      form: 'tablet'
    }
  });

  const careForm = useForm<CareLogInput>({
    resolver: zodResolver(careLogSchema),
    defaultValues: {
      resident_id: id || '',
      note_type: 'daily_note',
      content: ''
    }
  });

  const onSchedSubmit = async (data: MedicineScheduleInput) => {
    setDbError(null);
    // Duplicate check: Prevent scheduling the same drug if already active for this resident
    const isDuplicate = schedules.some(s => s.medicine_id === data.medicine_id);
    if (isDuplicate) {
      setDbError("Safety Alert: This medicine is already prescribed in an active schedule for this resident.");
      return;
    }

    const { error } = await insertRecord('medicine_schedules', {
      ...data,
      resident_id: id
    });

    if (error) {
      setDbError(error);
    } else {
      setIsSchedModalOpen(false);
      logSystemAction(`Prescribed medication schedule to resident: ${resident?.name || 'Resident'}`);
      loadResidentDetails();
      schedForm.reset({
        resident_id: id || '',
        medicine_id: '',
        dosage: '',
        frequency: 'once',
        time_slots: ['08:00'],
        food_relation: 'after_food',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]
      });
    }
  };

  const onCatalogSubmit = async (data: MedicineInput) => {
    setDbError(null);
    // Duplicate check: Prevent registering same drug name to catalog
    const isDuplicate = medicinesCatalog.some(m => m.name.toLowerCase().trim() === data.name.toLowerCase().trim());
    if (isDuplicate) {
      setDbError("This medicine is already registered in the master catalog.");
      return;
    }

    const { error, data: newDrug } = await insertRecord<Medicine>('medicines', data);
    if (error) {
      setDbError(error);
    } else {
      setIsCatalogModalOpen(false);
      logSystemAction(`Registered drug product to catalog: ${data.name}`);
      catalogForm.reset();
      const { data: updatedCatalog } = await selectRecords<Medicine>('medicines');
      setMedicinesCatalog(updatedCatalog);
      if (newDrug) {
        schedForm.setValue('medicine_id', newDrug.id);
      }
    }
  };

  const onCareSubmit = async (data: CareLogInput) => {
    setDbError(null);
    const { error } = await insertRecord('care_logs', {
      ...data,
      resident_id: id
    });

    if (error) {
      setDbError(error);
    } else {
      logSystemAction(`Logged handover timeline note (${data.note_type.replace('_', ' ')}) for: ${resident?.name}`);
      careForm.reset({ resident_id: id || '', note_type: 'daily_note', content: '' });
      loadResidentDetails();
    }
  };

  const deleteSchedule = async (schedId: string) => {
    if (confirm('Delete this medication schedule? Associated logs will be cleared.')) {
      await deleteRecord('medicine_schedules', schedId);
      logSystemAction(`Removed medication schedule prescription for: ${resident?.name}`);
      loadResidentDetails();
    }
  };

  const getMedicineName = (medId: string) => {
    const med = medicinesCatalog.find(m => m.id === medId);
    return med ? med.name : 'Unknown Drug';
  };

  // Filtered timeline notes
  const filteredTimeline = careLogs.filter((log) => {
    const matchSearch = log.content.toLowerCase().includes(timelineSearch.toLowerCase());
    const matchType = timelineFilter === 'all' ? true : log.note_type === timelineFilter;
    return matchSearch && matchType;
  });

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!resident) {
    return (
      <div className="text-center py-10">
        <p className="text-sm font-semibold text-rose-600">Resident record not found.</p>
        <Link to="/dashboard/residents" className="text-xs text-teal-600 hover:underline mt-2 inline-block">
          &larr; Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Back Button and Title */}
      <div className="flex items-center gap-2">
        <Link to="/dashboard/residents" className="p-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 transition-colors focus:outline-none">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-heading text-xl font-bold text-zinc-950">Care Profile</h1>
          <p className="text-zinc-500 text-xs font-medium">Detailed health files, timeline logs, and emergency contacts.</p>
        </div>
      </div>

      {/* Profile Header Summary */}
      <Card className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-l-4 border-l-teal-600 bg-teal-50/20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-teal-600 text-white rounded-full flex items-center justify-center font-heading text-lg font-black uppercase shrink-0">
            {resident.name.charAt(0)}
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-zinc-900">{resident.name}</h2>
              <Badge variant="neutral" className="text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded">
                Room {resident.room_number}
              </Badge>
            </div>
            <p className="text-xs text-zinc-500 font-semibold">{resident.age} Yrs old ({resident.gender}) &bull; Admitted: {resident.admission_date}</p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-xs text-zinc-500 border-t md:border-t-0 md:border-l border-zinc-200 pt-4 md:pt-0 md:pl-6 w-full md:w-auto font-semibold">
          <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-teal-600" /> Guardian: {resident.guardian_name}</span>
          <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-teal-600" /> Contact: {resident.guardian_contact}</span>
        </div>
      </Card>

      {/* Tabs Selector */}
      <div className="flex border-b border-zinc-200 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('profile')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all shrink-0 focus:outline-none flex items-center gap-1.5 ${
            activeTab === 'profile'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <User className="w-4 h-4" />
          Resident Overview
        </button>
        <button
          onClick={() => setActiveTab('meds')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all shrink-0 focus:outline-none flex items-center gap-1.5 ${
            activeTab === 'meds'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Pill className="w-4 h-4" />
          Medication Schedules
        </button>
        <button
          onClick={() => setActiveTab('meals')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all shrink-0 focus:outline-none flex items-center gap-1.5 ${
            activeTab === 'meals'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Apple className="w-4 h-4" />
          Meals Log
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all shrink-0 focus:outline-none flex items-center gap-1.5 ${
            activeTab === 'timeline'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          Handover Timeline
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex flex-col gap-6">
        
        {/* TAB: RESIDENT OVERVIEW (Profile, Medical History, Emergency Contacts) */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Health history & details */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <Card className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-zinc-900">Medical History & Clinical Diagnoses</h3>
                
                {resident.health_notes ? (
                  <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-150 leading-relaxed text-zinc-650 text-xs">
                    <p className="whitespace-pre-line font-medium">{resident.health_notes}</p>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 italic">No medical history notes logged. Update profile to add details.</p>
                )}
              </Card>

              {/* Vitals Summary logs card */}
              <Card className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-zinc-900">Today's Meal Instructions</h3>
                {meals.length > 0 && meals[0].diet_restrictions ? (
                  <div className="p-4 bg-amber-50/50 border border-amber-100/50 rounded-xl flex gap-3 text-xs text-amber-900">
                    <Apple className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-amber-950 uppercase tracking-widest text-[9px]">Active Dietary Restrictions Alert</span>
                      <p className="font-semibold">{meals[0].diet_restrictions}</p>
                      {meals[0].special_instructions && <p className="text-[11px] text-amber-700 italic mt-1">&ldquo;{meals[0].special_instructions}&rdquo;</p>}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 italic">No active dietary restrictions logged for today.</p>
                )}
              </Card>
            </div>

            {/* Right: Emergency contacts */}
            <div className="flex flex-col gap-4">
              <Card className="flex flex-col gap-4 border border-rose-100 bg-rose-50/10">
                <div className="flex items-center gap-2 text-rose-800">
                  <AlertOctagon className="w-5 h-5 text-rose-600 animate-pulse" />
                  <h3 className="text-sm font-bold text-rose-950">Emergency Contacts</h3>
                </div>

                <div className="flex flex-col gap-3 text-xs">
                  <div className="p-3 bg-white border border-rose-100/60 rounded-xl flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">Primary Relative</span>
                    <span className="font-bold text-zinc-900">{resident.guardian_name}</span>
                    <span className="text-zinc-500">{resident.guardian_contact}</span>
                    <a
                      href={`tel:${resident.guardian_contact}`}
                      className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 mt-2 w-fit cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call Relative
                    </a>
                  </div>

                  <div className="p-3 bg-rose-50/50 border border-rose-100/50 rounded-xl flex flex-col gap-1.5 text-rose-900">
                    <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">Peace Hospital Helpline</span>
                    <span className="font-bold text-rose-950">+91 94470 11223</span>
                    <span className="text-[10px] leading-normal">Geriatric emergency unit located 2.5 km away. Connected tie-up route.</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* TAB: MEDICATION PLANS */}
        {activeTab === 'meds' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 flex flex-col gap-4">
              <Card className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-zinc-900">Prescription Plans</h3>
                  <Button onClick={() => setIsSchedModalOpen(true)} variant="secondary" className="text-xs py-1 px-3 flex items-center gap-1 rounded-full">
                    <Plus className="w-3.5 h-3.5" /> Prescribe Drug
                  </Button>
                </div>

                {schedules.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-8">No medication active schedules logged.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {schedules.map((sched) => (
                      <div key={sched.id} className="p-4 bg-zinc-50 border border-zinc-150 rounded-xl flex items-start justify-between gap-4 text-xs">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-teal-50 text-teal-600 rounded-lg shrink-0 mt-0.5">
                            <Pill className="w-4.5 h-4.5" />
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-zinc-900 text-sm">{getMedicineName(sched.medicine_id)}</span>
                            <span className="text-[11px] text-zinc-500 font-semibold">Dosage: {sched.dosage} &bull; Food: {sched.food_relation.replace('_', ' ')}</span>
                            <span className="text-[10px] text-teal-700 bg-teal-50/50 border border-teal-100 rounded px-1.5 py-0.5 mt-1 font-bold w-fit">
                              ⏰ Timings: {sched.time_slots.join(', ')}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteSchedule(sched.id)}
                          className="text-xs text-zinc-400 hover:text-rose-600 focus:outline-none transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <Card className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-zinc-900">Medication Logs checklist</h3>
              {medLogs.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">No medicine doses checked off today.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {medLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-zinc-50 rounded-lg border border-zinc-100 flex flex-col gap-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-zinc-950">{getMedicineName(log.schedule_id)}</span>
                        <StatusBadge status={log.status} />
                      </div>
                      <span className="text-[10px] text-zinc-400 font-semibold">Scheduled Slot: {log.scheduled_time}</span>
                      {log.notes && <p className="text-[11px] text-zinc-500 italic border-l-2 border-zinc-200 pl-2 mt-1">&ldquo;{log.notes}&rdquo;</p>}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* TAB: MEALS LOGS HISTORY */}
        {activeTab === 'meals' && (
          <Card className="flex flex-col gap-4">
            <h3 className="text-sm font-bold text-zinc-900">Meals Log Calendar</h3>
            {meals.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-8">No meal records compiled.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50/50 text-zinc-500 font-bold uppercase tracking-wider">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Breakfast</th>
                      <th className="py-2.5 px-3">Lunch</th>
                      <th className="py-2.5 px-3">Dinner</th>
                      <th className="py-2.5 px-3">Diet Restrictions</th>
                      <th className="py-2.5 px-3">Kitchen Instructions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {meals.map((meal) => (
                      <tr key={meal.id} className="border-b border-zinc-100 hover:bg-zinc-50/50">
                        <td className="py-3 px-3 font-semibold text-zinc-900">{meal.date}</td>
                        <td className="py-3 px-3"><StatusBadge status={meal.breakfast_status} /></td>
                        <td className="py-3 px-3"><StatusBadge status={meal.lunch_status} /></td>
                        <td className="py-3 px-3"><StatusBadge status={meal.dinner_status} /></td>
                        <td className="py-3 px-3 font-bold text-amber-700">{meal.diet_restrictions || 'None'}</td>
                        <td className="py-3 px-3 text-zinc-500 truncate max-w-[200px]" title={meal.special_instructions}>{meal.special_instructions || 'None'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* TAB: RESIDENT TIMELINE DIARY INBOX (Search and filter capabilities) */}
        {activeTab === 'timeline' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chronological Timeline feed */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <Card className="flex flex-col gap-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h3 className="text-sm font-bold text-zinc-900">Handover Timeline Feed</h3>
                </div>

                {/* Timeline search & filters header */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-zinc-50 p-3 rounded-lg border border-zinc-150">
                  <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-2.5 top-2 h-4 w-4 text-zinc-400" />
                    <input
                      type="text"
                      value={timelineSearch}
                      onChange={(e) => setTimelineSearch(e.target.value)}
                      placeholder="Search log content..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-teal-600"
                    />
                  </div>

                  <select
                    value={timelineFilter}
                    onChange={(e) => setTimelineFilter(e.target.value)}
                    className="px-2 py-1.5 text-xs font-bold border border-zinc-200 rounded-lg outline-none bg-white focus:ring-2 focus:ring-teal-500/10 w-full sm:w-auto"
                  >
                    <option value="all">ALL NOTE TYPES</option>
                    <option value="daily_note">SHIFT CHECKS</option>
                    <option value="observation">OBSERVATIONS</option>
                    <option value="doctor_visit">PHYSICIAN NOTES</option>
                    <option value="emergency">🚨 EMERGENCIES</option>
                  </select>
                </div>

                {filteredTimeline.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-8">No handover records found matching filters.</p>
                ) : (
                  <div className="flex flex-col gap-4 relative pl-4 border-l border-zinc-200 mt-2">
                    {filteredTimeline.map((log) => {
                      const dateObj = new Date(log.created_at);
                      
                      return (
                        <div key={log.id} className="relative flex flex-col gap-1.5 text-xs bg-zinc-50 border border-zinc-100 p-3.5 rounded-xl shadow-sm">
                          {/* Chronological bullet marker */}
                          <div className={`absolute left-[-21px] top-4.5 w-2.5 h-2.5 rounded-full border border-white ${
                            log.note_type === 'emergency' ? 'bg-rose-500 animate-pulse' :
                            log.note_type === 'doctor_visit' ? 'bg-teal-600' : 'bg-zinc-400'
                          }`}></div>

                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <Badge variant={log.note_type === 'emergency' ? 'danger' : log.note_type === 'doctor_visit' ? 'info' : 'neutral'}>
                              {log.note_type.replace('_', ' ')}
                            </Badge>
                          </div>
                          
                          <p className="text-zinc-650 leading-relaxed font-semibold whitespace-pre-line">{log.content}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>

            {/* Quick entry logger */}
            <Card className="flex flex-col gap-4 h-fit">
              <h3 className="text-sm font-bold text-zinc-900">Add Handover Entry</h3>
              <form onSubmit={careForm.handleSubmit(onCareSubmit)} className="flex flex-col gap-3">
                {dbError && (
                  <div className="p-2 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold">
                    {dbError}
                  </div>
                )}

                <Select
                  label="Observation Type"
                  options={[
                    { value: 'daily_note', label: 'Routine Shift Check' },
                    { value: 'observation', label: 'Caretaker Observation' },
                    { value: 'doctor_visit', label: 'Doctor Visit Notes' },
                    { value: 'emergency', label: '🔴 Emergency Warning Log' }
                  ]}
                  error={careForm.formState.errors.note_type?.message}
                  {...careForm.register('note_type')}
                />

                <TextArea
                  label="Diary Notes Content"
                  placeholder="Record BP/Glucose stats, visiting doctor's directives, or routine observations..."
                  error={careForm.formState.errors.content?.message}
                  {...careForm.register('content')}
                />

                <input type="hidden" {...careForm.register('resident_id')} />

                <Button type="submit" isLoading={careForm.formState.isSubmitting} className="w-full flex items-center justify-center gap-1.5 py-2.5">
                  <Save className="w-4 h-4" /> Save Timeline Log
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>

      {/* MODAL: PRESCRIBE NEW MEDICATION SCHEDULE */}
      <Modal
        isOpen={isSchedModalOpen}
        onClose={() => setIsSchedModalOpen(false)}
        title="Prescribe Medication Schedule"
      >
        <form onSubmit={schedForm.handleSubmit(onSchedSubmit)} className="flex flex-col gap-4">
          {dbError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold">
              {dbError}
            </div>
          )}

          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Select Medicine</label>
              <button
                type="button"
                onClick={() => setIsCatalogModalOpen(true)}
                className="text-xs font-bold text-teal-600 hover:text-teal-700 cursor-pointer"
              >
                + Register New Drug
              </button>
            </div>
            <select
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10"
              {...schedForm.register('medicine_id')}
              required
            >
              <option value="">-- Choose Drug --</option>
              {medicinesCatalog.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.category})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Dosage Plan"
              placeholder="e.g. 5mg (1 tablet)"
              error={schedForm.formState.errors.dosage?.message}
              {...schedForm.register('dosage')}
            />
            <Select
              label="Prescription Frequency"
              options={[
                { value: 'once', label: 'Once Daily' },
                { value: 'twice', label: 'Twice Daily' },
                { value: 'thrice', label: 'Thrice Daily' },
                { value: 'custom', label: 'Custom Interval' }
              ]}
              error={schedForm.formState.errors.frequency?.message}
              {...schedForm.register('frequency')}
            />
          </div>

          <Input
            label="Schedule Times (Comma Separated)"
            placeholder="e.g. 08:50, 20:00"
            required
            defaultValue="08:00"
            onChange={(e) => {
              const times = e.target.value.split(',').map(t => t.trim());
              schedForm.setValue('time_slots', times);
            }}
          />

          <Select
            label="Food Relation"
            options={[
              { value: 'before_food', label: 'Before Meals' },
              { value: 'after_food', label: 'After Meals' },
              { value: 'with_food', label: 'Along with Meals' }
            ]}
            error={schedForm.formState.errors.food_relation?.message}
            {...schedForm.register('food_relation')}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              error={schedForm.formState.errors.start_date?.message}
              {...schedForm.register('start_date')}
            />
            <Input
              label="End Date"
              type="date"
              error={schedForm.formState.errors.end_date?.message}
              {...schedForm.register('end_date')}
            />
          </div>

          <input type="hidden" {...schedForm.register('resident_id')} />

          <div className="flex gap-3 justify-end pt-4 border-t border-zinc-100">
            <Button type="button" onClick={() => setIsSchedModalOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button type="submit" isLoading={schedForm.formState.isSubmitting}>
              Prescribe Medication
            </Button>
          </div>
        </form>
      </Modal>

      {/* SUB-MODAL: ADD NEW MEDICINE TO MASTER INVENTORY */}
      <Modal
        isOpen={isCatalogModalOpen}
        onClose={() => setIsCatalogModalOpen(false)}
        title="Register Drug in Master Catalog"
      >
        <form onSubmit={catalogForm.handleSubmit(onCatalogSubmit)} className="flex flex-col gap-4">
          <Input
            label="Medicine Name"
            placeholder="e.g. Amlodipine"
            error={catalogForm.formState.errors.name?.message}
            {...catalogForm.register('name')}
          />

          <Select
            label="Dosage Form"
            options={[
              { value: 'tablet', label: 'Tablet Pill' },
              { value: 'capsule', label: 'Capsule Shell' },
              { value: 'liquid', label: 'Liquid Syrup' },
              { value: 'injection', label: 'Intravenous Injections' },
              { value: 'inhaler', label: 'Inhaler puffs' },
              { value: 'other', label: 'Other Classification' }
            ]}
            error={catalogForm.formState.errors.form?.message}
            {...catalogForm.register('form')}
          />

          <Input
            label="Category (e.g. Antihypertensive)"
            placeholder="What disease does it treat?"
            error={catalogForm.formState.errors.category?.message}
            {...catalogForm.register('category')}
          />

          <TextArea
            label="Description & Storage Warnings"
            placeholder="Write storage rules, critical interactions, safe parameters..."
            error={catalogForm.formState.errors.description?.message}
            {...catalogForm.register('description')}
          />

          <div className="flex gap-3 justify-end pt-4 border-t border-zinc-100">
            <Button type="button" onClick={() => setIsCatalogModalOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button type="submit" isLoading={catalogForm.formState.isSubmitting}>
              Add to Master Catalog
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default ResidentDetail;
