import React, { useEffect, useState } from 'react';
import { Pill, Check, AlertCircle, Calendar, Search, AlertTriangle, Eye, Clock, CheckCircle2 } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { useAuth } from '../../context/AuthContext';
import { Resident, MedicineSchedule, MedicineLog, Medicine } from '../../types';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import StatusBadge from '../../components/shared/StatusBadge';
import SearchBar from '../../components/shared/SearchBar';

interface DisplayItem {
  id: string; // scheduleId_slotTime
  resident: Resident;
  medicine: Medicine;
  schedule: MedicineSchedule;
  timeSlot: string; // HH:MM
  log?: MedicineLog;
  isOverdue: boolean;
}

export const Medicines: React.FC = () => {
  const { selectRecords, insertRecord, logSystemAction } = useSupabaseQuery();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [displayItems, setDisplayItems] = useState<DisplayItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all');
  const [timeBlockFilter, setTimeBlockFilter] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all');

  // Missed note prompt modal state
  const [isMissedModalOpen, setIsMissedModalOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<DisplayItem | null>(null);
  const [missedNote, setMissedNote] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  // Vitals stats cache
  const [metrics, setMetrics] = useState({
    total: 0,
    taken: 0,
    missed: 0,
    overdue: 0,
    pending: 0,
    adherenceRate: 0,
  });

  const checkIsOverdue = (slot: string, log?: MedicineLog): boolean => {
    if (log && log.status !== 'pending') return false;

    // Check timing comparison against current local hour
    const now = new Date();
    const [slotHours, slotMinutes] = slot.split(':').map(Number);
    
    const slotDate = new Date();
    slotDate.setHours(slotHours, slotMinutes, 0, 0);

    return now > slotDate;
  };

  const loadChecklist = async () => {
    setLoading(true);
    const { data: res } = await selectRecords<Resident>('residents');
    const { data: scheds } = await selectRecords<MedicineSchedule>('medicine_schedules');
    const { data: meds } = await selectRecords<Medicine>('medicines');
    const { data: logs } = await selectRecords<MedicineLog>('medicine_logs');

    // Filter logs for today only
    const todayStr = new Date().toISOString().split('T')[0];
    const todayLogs = logs.filter(l => l.created_at.startsWith(todayStr));

    const items: DisplayItem[] = [];

    scheds.forEach((sched) => {
      const resident = res.find(r => r.id === sched.resident_id);
      const medicine = meds.find(m => m.id === sched.medicine_id);

      if (resident && medicine) {
        sched.time_slots.forEach((slot) => {
          const log = todayLogs.find(
            l => l.schedule_id === sched.id && l.scheduled_time.startsWith(slot)
          );

          const isOverdue = checkIsOverdue(slot, log);

          items.push({
            id: `${sched.id}_${slot}`,
            resident,
            medicine,
            schedule: sched,
            timeSlot: slot,
            log,
            isOverdue,
          });
        });
      }
    });

    // Sort display items chronologically by time slot
    items.sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
    setDisplayItems(items);

    // Compute metrics
    const total = items.length;
    const taken = items.filter(i => i.log?.status === 'taken').length;
    const missed = items.filter(i => i.log?.status === 'missed').length;
    const overdue = items.filter(i => i.isOverdue).length;
    const pending = total - (taken + missed);

    const adherenceRate = total > 0 ? Math.round((taken / total) * 100) : 0;

    setMetrics({
      total,
      taken,
      missed,
      overdue,
      pending,
      adherenceRate,
    });

    setLoading(false);
  };

  useEffect(() => {
    loadChecklist();
    // Poll updates every 60 seconds to dynamically recalculate overdue status
    const interval = setInterval(loadChecklist, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkTaken = async (item: DisplayItem) => {
    await insertRecord('medicine_logs', {
      schedule_id: item.schedule.id,
      resident_id: item.resident.id,
      status: 'taken',
      scheduled_time: item.timeSlot,
      logged_time: new Date().toISOString(),
      logged_by: user?.id || null,
      notes: 'Administered successfully'
    });
    logSystemAction(`Checked off dose of ${item.medicine.name} as TAKEN for ${item.resident.name}`);
    loadChecklist();
  };

  const triggerMarkMissed = (item: DisplayItem) => {
    setActiveItem(item);
    setMissedNote('');
    setIsMissedModalOpen(true);
  };

  const handleMarkMissedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;

    setSubmittingNote(true);
    await insertRecord('medicine_logs', {
      schedule_id: activeItem.schedule.id,
      resident_id: activeItem.resident.id,
      status: 'missed',
      scheduled_time: activeItem.timeSlot,
      logged_time: new Date().toISOString(),
      logged_by: user?.id || null,
      notes: missedNote || 'Missed'
    });

    logSystemAction(`Logged dose of ${activeItem.medicine.name} as MISSED for ${activeItem.resident.name} (Reason: ${missedNote || 'Not specified'})`);
    setSubmittingNote(false);
    setIsMissedModalOpen(false);
    loadChecklist();
  };

  // Filter calculations: Time Block ranges
  const getTimeBlock = (timeSlot: string) => {
    const hours = parseInt(timeSlot.split(':')[0]);
    if (hours < 12) return 'morning';
    if (hours >= 12 && hours < 17) return 'afternoon';
    return 'evening';
  };

  // Filter application
  const filteredItems = displayItems.filter(item => {
    // 1. Search Query
    const matchSearch =
      item.resident.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.medicine.name.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchSearch) return false;

    // 2. Status Filters
    if (filterMode === 'pending') {
      if (item.log) return false;
    } else if (filterMode === 'completed') {
      if (!item.log) return false;
    } else if (filterMode === 'overdue') {
      if (!item.isOverdue) return false;
    }

    // 3. Time Block Filter
    if (timeBlockFilter !== 'all') {
      if (getTimeBlock(item.timeSlot) !== timeBlockFilter) return false;
    }

    return true;
  });

  const overdueList = displayItems.filter(i => i.isOverdue);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Title */}
      <div>
        <h1 className="font-heading text-2xl font-black text-zinc-900 tracking-tight">Medicine Checklist</h1>
        <p className="text-zinc-500 text-xs mt-0.5 font-medium">Coordinate prescription timing checks and mark medicine status.</p>
      </div>

      {/* TODAY'S MEDICINE REMINDERS & METRICS DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI Panel */}
        <Card className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4 p-5">
          <div className="flex flex-col bg-zinc-50 rounded-lg p-3.5 border border-zinc-100">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Total Scheduled</span>
            <span className="text-xl font-black text-zinc-900 mt-1">{metrics.total} Doses</span>
          </div>
          <div className="flex flex-col bg-emerald-50 rounded-lg p-3.5 border border-emerald-100/50">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Administered</span>
            <span className="text-xl font-black text-emerald-800 mt-1">{metrics.taken} Taken</span>
          </div>
          <div className="flex flex-col bg-rose-50 rounded-lg p-3.5 border border-rose-100/50">
            <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Missed</span>
            <span className="text-xl font-black text-rose-800 mt-1">{metrics.missed} Missed</span>
          </div>
          <div className={`${metrics.overdue > 0 ? 'bg-amber-50 border-amber-200/50' : 'bg-zinc-50 border-zinc-100'} flex flex-col rounded-lg p-3.5 border`}>
            <span className={`text-[10px] font-bold ${metrics.overdue > 0 ? 'text-amber-700' : 'text-zinc-500'} uppercase tracking-wider`}>Overdue Warning</span>
            <span className={`text-xl font-black ${metrics.overdue > 0 ? 'text-amber-800' : 'text-zinc-900'} mt-1`}>{metrics.overdue} Alert</span>
          </div>
        </Card>

        {/* Adherence Rate chart */}
        <div className="bg-gradient-to-br from-teal-600 to-teal-700 text-white rounded-xl p-5 shadow-lg shadow-teal-650/10 flex flex-col justify-center items-center gap-2.5 text-center border border-teal-500/25">
          <span className="text-[10px] font-black uppercase tracking-widest text-teal-100/90">Adherence Progress Rate</span>
          <span className="text-3xl font-black tracking-tight">{metrics.adherenceRate}%</span>
          <div className="w-full bg-teal-800/30 rounded-full h-2 mt-1.5 max-w-[180px] overflow-hidden">
            <div className="bg-white h-2 rounded-full transition-all duration-500" style={{ width: `${metrics.adherenceRate}%` }}></div>
          </div>
          <p className="text-[10px] text-teal-100/90 font-bold mt-1.5 leading-normal max-w-[220px]">
            {metrics.adherenceRate >= 80 ? '🎯 Excellent medication adherence rate today!' :
             metrics.adherenceRate >= 50 ? '⚡ Caretaker oversight required to complete remaining doses.' :
             '⚠️ Action Required: Adherence rate is low.'}
          </p>
        </div>
      </div>

      {/* OVERDUE MEDICINES BANNERS (Active Emergency Alert) */}
      {overdueList.length > 0 && (
        <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-3 bg-rose-600 text-white rounded-xl shrink-0 mt-0.5">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div className="flex flex-col gap-2 flex-1">
            <h3 className="text-sm font-bold text-rose-950">🚨 Attention Required: Overdue Medication Doses</h3>
            <p className="text-xs text-rose-700 leading-relaxed font-medium">
              The following medication schedules have passed their timing slot coordinates and have not been signed off. Please administer immediately:
            </p>
            <div className="flex flex-wrap gap-2 mt-1">
              {overdueList.map((i) => (
                <span key={i.id} className="inline-flex items-center gap-1 bg-white border border-rose-200 text-rose-700 font-bold text-[10px] uppercase px-2 py-0.5 rounded shadow-sm">
                  <Clock className="w-3 h-3 shrink-0" />
                  {i.resident.name} ({i.timeSlot}) - {i.medicine.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search & filters panel */}
      <Card className="flex flex-col gap-4 p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by resident name or medicine name..."
          />

          {/* Time block filter selectors */}
          <div className="flex gap-1 border border-zinc-200 rounded-lg p-1 bg-zinc-50 text-xs font-bold w-full sm:w-auto">
            <button
              onClick={() => setTimeBlockFilter('all')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-md transition-all focus:outline-none ${
                timeBlockFilter === 'all' ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              All Slots
            </button>
            <button
              onClick={() => setTimeBlockFilter('morning')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-md transition-all focus:outline-none ${
                timeBlockFilter === 'morning' ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Morning
            </button>
            <button
              onClick={() => setTimeBlockFilter('afternoon')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-md transition-all focus:outline-none ${
                timeBlockFilter === 'afternoon' ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Afternoon
            </button>
            <button
              onClick={() => setTimeBlockFilter('evening')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-md transition-all focus:outline-none ${
                timeBlockFilter === 'evening' ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Evening / Night
            </button>
          </div>
        </div>

        {/* Filter modes checklist */}
        <div className="flex border-b border-zinc-200">
          {(['all', 'pending', 'completed', 'overdue'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilterMode(mode)}
              className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-all uppercase tracking-wider focus:outline-none ${
                filterMode === mode
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {mode} ({
                mode === 'all' ? displayItems.length :
                mode === 'pending' ? displayItems.filter(i => !i.log).length :
                mode === 'completed' ? displayItems.filter(i => !!i.log).length :
                displayItems.filter(i => i.isOverdue).length
              })
            </button>
          ))}
        </div>
      </Card>

      {/* Main checklist table grid */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      ) : filteredItems.length === 0 ? (
        <Card className="text-center py-16 text-zinc-500 text-sm border-dashed">
          No medication logs found matching your filters.
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              hoverable
              className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 px-5 border-l-4 ${
                item.log ? 'border-l-emerald-600' : item.isOverdue ? 'border-l-rose-500 animate-pulse' : 'border-l-zinc-300'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Visual timing identifier */}
                <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 text-center font-heading text-xs font-black tracking-wider uppercase ${
                  item.log ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                  item.isOverdue ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-zinc-50 text-zinc-500'
                }`}>
                  {item.timeSlot}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="font-bold text-zinc-900 text-sm">{item.resident.name}</span>
                    <Badge variant="neutral" className="px-1.5 py-0.2 rounded text-[10px]">Room {item.resident.room_number}</Badge>
                    {item.isOverdue && <Badge variant="danger" className="text-[9px] uppercase tracking-wider animate-pulse">Overdue alert</Badge>}
                  </div>

                  <div className="text-xs text-zinc-500 font-semibold flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{item.medicine.name} &bull; Dosage: {item.schedule.dosage} &bull; {item.schedule.food_relation.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>

              {/* Status or action selectors */}
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-100">
                {item.log ? (
                  <div className="flex flex-col items-end gap-1 w-full sm:w-auto">
                    <StatusBadge status={item.log.status} />
                    {item.log.notes && <span className="text-[10px] text-zinc-400 italic max-w-[200px] truncate" title={item.log.notes}>&ldquo;{item.log.notes}&rdquo;</span>}
                  </div>
                ) : (
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button
                      onClick={() => handleMarkTaken(item)}
                      variant="primary"
                      className="flex-1 sm:flex-initial text-xs py-1 px-4 flex items-center justify-center gap-1 rounded-full"
                    >
                      <Check className="w-3.5 h-3.5" /> Taken
                    </Button>
                    <Button
                      onClick={() => triggerMarkMissed(item)}
                      variant="secondary"
                      className="flex-1 sm:flex-initial text-xs py-1 px-4 flex items-center justify-center gap-1 border-rose-200 text-rose-600 hover:bg-rose-50 rounded-full"
                    >
                      <AlertCircle className="w-3.5 h-3.5" /> Missed
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* MODAL: EXPLAIN REASON FOR MISSED DOSE */}
      <Modal
        isOpen={isMissedModalOpen}
        onClose={() => setIsMissedModalOpen(false)}
        title="Reason for Missed Dose"
      >
        <form onSubmit={handleMarkMissedSubmit} className="flex flex-col gap-4">
          <p className="text-xs text-zinc-500">
            Please record a description note why **{activeItem?.resident.name}** missed the scheduled dose of **{activeItem?.medicine.name}** at {activeItem?.timeSlot}.
          </p>

          <Input
            label="Handover Notes / Reasons"
            placeholder="e.g. Resident refused dose, blood pressure was low, hospital checkup..."
            value={missedNote}
            onChange={(e) => setMissedNote(e.target.value)}
            required
            autoFocus
          />

          <div className="flex gap-3 justify-end pt-4 border-t border-zinc-100">
            <Button type="button" onClick={() => setIsMissedModalOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button type="submit" variant="danger" isLoading={submittingNote}>
              Save Missed Dose
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default Medicines;
