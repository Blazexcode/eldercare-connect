import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clipboard, ShieldAlert, Heart, Calendar, Stethoscope, FileText, Search, Save } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { CareLog, Resident } from '../../types';
import { careLogSchema, CareLogInput } from '../../utils/validation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import TextArea from '../../components/ui/TextArea';
import SearchBar from '../../components/shared/SearchBar';
import Badge from '../../components/ui/Badge';

export const CareLogs: React.FC = () => {
  const { selectRecords, insertRecord } = useSupabaseQuery();
  const [loading, setLoading] = useState(true);
  const [careLogs, setCareLogs] = useState<CareLog[]>([]);
  const [residents, setResidents] = useState<Resident[]>([]);
  
  // Filtering & search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [dbError, setDbError] = useState<string | null>(null);

  const loadLogsData = async () => {
    setLoading(true);
    const { data: logs } = await selectRecords<CareLog>('care_logs');
    const { data: res } = await selectRecords<Resident>('residents');

    setCareLogs(logs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    setResidents(res);
    setLoading(false);
  };

  useEffect(() => {
    loadLogsData();
  }, []);

  const careForm = useForm<CareLogInput>({
    resolver: zodResolver(careLogSchema),
    defaultValues: {
      resident_id: '',
      note_type: 'daily_note',
      content: ''
    }
  });

  const onSubmit = async (data: CareLogInput) => {
    setDbError(null);
    const { error } = await insertRecord('care_logs', data);
    if (error) {
      setDbError(error);
    } else {
      careForm.reset({ resident_id: '', note_type: 'daily_note', content: '' });
      loadLogsData();
    }
  };

  const getResidentName = (resId: string) => {
    const r = residents.find(res => res.id === resId);
    return r ? r.name : 'Unknown Resident';
  };

  const getResidentRoom = (resId: string) => {
    const r = residents.find(res => res.id === resId);
    return r ? r.room_number : 'Room N/A';
  };

  // Filtered list
  const filteredLogs = careLogs.filter((log) => {
    const resName = getResidentName(log.resident_id).toLowerCase();
    const matchSearch = resName.includes(searchQuery.toLowerCase());
    const matchType = selectedType === 'all' ? true : log.note_type === selectedType;
    return matchSearch && matchType;
  });

  const residentOptions = residents.map((r) => ({
    value: r.id,
    label: `${r.name} (${r.room_number})`
  }));

  // Add a placeholder default option for select dropdowns
  const selectOptions = [{ value: '', label: '-- Choose Resident --' }, ...residentOptions];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="font-heading text-2xl font-black text-zinc-900 tracking-tight">Care Handover Diary</h1>
        <p className="text-zinc-500 text-xs mt-0.5 font-medium">Record doctor visits, daily observations, and shift handover reports.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Handover Notes Feed */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <h2 className="text-sm font-bold text-zinc-900">Chronological Diary Feed</h2>
            
            {/* Search & Filter Header */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-zinc-50 p-3 rounded-lg border border-zinc-150">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search by resident name..."
                className="max-w-xs"
              />

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-1.5 text-xs font-bold border border-zinc-200 rounded-lg outline-none bg-white focus:ring-2 focus:ring-teal-500/10"
              >
                <option value="all">ALL NOTE TYPES</option>
                <option value="daily_note">ROUTINE SHIFT CHECK</option>
                <option value="observation">CARETAKER OBSERVATIONS</option>
                <option value="doctor_visit">PHYSICIAN NOTES</option>
                <option value="emergency">🚨 PENDING EMERGENCIES</option>
              </select>
            </div>

            {loading ? (
              <div className="flex justify-center py-10">
                <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
              </div>
            ) : filteredLogs.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-8">No handover records matching filters.</p>
            ) : (
              <div className="flex flex-col gap-4 pl-4 border-l border-zinc-200 mt-2 relative">
                {filteredLogs.map((log) => (
                  <div key={log.id} className="relative bg-white border border-zinc-150 p-4 rounded-xl flex flex-col gap-2 shadow-sm">
                    {/* Bullet marker */}
                    <div className="absolute left-[-21px] top-5 w-2.5 h-2.5 rounded-full bg-teal-600 border border-white"></div>
                    
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-zinc-900 text-sm">{getResidentName(log.resident_id)}</span>
                        <Badge variant="neutral" className="text-[9px] uppercase font-black px-1.5 py-0.2 rounded">
                          {getResidentRoom(log.resident_id)}
                        </Badge>
                      </div>
                      <Badge variant={log.note_type === 'emergency' ? 'danger' : log.note_type === 'doctor_visit' ? 'info' : 'neutral'}>
                        {log.note_type.replace('_', ' ')}
                      </Badge>
                    </div>

                    <p className="text-xs text-zinc-650 leading-relaxed whitespace-pre-line font-medium">{log.content}</p>

                    <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-1 border-t border-zinc-100 pt-2">
                      <span>Shift Logged: {new Date(log.created_at).toLocaleDateString()}</span>
                      <span>Hour: {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Form Card */}
        <Card className="flex flex-col gap-4 h-fit">
          <h2 className="text-sm font-bold text-zinc-900">Add Diary Progression</h2>
          <form onSubmit={careForm.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {dbError && (
              <div className="p-2 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold">
                {dbError}
              </div>
            )}

            <Select
              label="Select Resident"
              options={selectOptions}
              error={careForm.formState.errors.resident_id?.message}
              {...careForm.register('resident_id')}
            />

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
              placeholder="Record details of checkup, custom dietary warnings, physiotherapist exercises, or general shift remarks..."
              error={careForm.formState.errors.content?.message}
              {...careForm.register('content')}
            />

            <Button type="submit" isLoading={careForm.formState.isSubmitting} className="w-full flex items-center justify-center gap-1.5 py-2.5">
              <Save className="w-4 h-4" /> Save Handover Log
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
export default CareLogs;
