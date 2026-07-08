import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Search, Plus, UserPlus, Eye, Edit2, Trash2, Download } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { Resident } from '../../types';
import { residentSchema, ResidentInput } from '../../utils/validation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import TextArea from '../../components/ui/TextArea';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import SearchBar from '../../components/shared/SearchBar';

export const Residents: React.FC = () => {
  const { selectRecords, insertRecord, updateRecord, deleteRecord, logSystemAction } = useSupabaseQuery();
  const [residents, setResidents] = useState<Resident[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);

  const fetchResidents = async () => {
    setLoading(true);
    const { data } = await selectRecords<Resident>('residents');
    setResidents(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchResidents();
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ResidentInput>({
    resolver: zodResolver(residentSchema),
    defaultValues: {
      name: '',
      age: 80,
      gender: 'female',
      room_number: '',
      guardian_name: '',
      guardian_contact: '',
      health_notes: '',
      admission_date: new Date().toISOString().split('T')[0]
    }
  });

  const openAddModal = () => {
    setEditingResident(null);
    reset({
      name: '',
      age: 80,
      gender: 'female',
      room_number: '',
      guardian_name: '',
      guardian_contact: '',
      health_notes: '',
      admission_date: new Date().toISOString().split('T')[0]
    });
    setDbError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (resident: Resident) => {
    setEditingResident(resident);
    reset({
      name: resident.name,
      age: resident.age,
      gender: resident.gender || 'female',
      room_number: resident.room_number,
      guardian_name: resident.guardian_name,
      guardian_contact: resident.guardian_contact,
      health_notes: resident.health_notes || '',
      admission_date: resident.admission_date
    });
    setDbError(null);
    setIsModalOpen(true);
  };

  const handleExportCSV = () => {
    try {
      const headers = ['ID', 'Name', 'Age', 'Gender', 'Room Number', 'Guardian Name', 'Guardian Contact', 'Admission Date', 'Health Notes'];
      const rows = residents.map(r => [
        r.id,
        r.name,
        r.age,
        r.gender,
        r.room_number,
        r.guardian_name,
        r.guardian_contact,
        r.admission_date,
        (r.health_notes || '').replace(/"/g, '""').replace(/\n/g, ' ') // Escape quotes & linebreaks
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(val => `"${val}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `eldercare_residents_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      logSystemAction("Exported resident directory registry to CSV format");
    } catch (err) {
      console.error('CSV export failed:', err);
    }
  };

  const onSubmit = async (data: ResidentInput) => {
    setDbError(null);
    if (editingResident) {
      const { error } = await updateRecord('residents', editingResident.id, data);
      if (error) setDbError(error);
      else {
        logSystemAction(`Updated information coordinates for resident: ${data.name}`);
        setIsModalOpen(false);
        fetchResidents();
      }
    } else {
      const { error } = await insertRecord('residents', data);
      if (error) setDbError(error);
      else {
        logSystemAction(`Registered new resident: ${data.name} (Room ${data.room_number})`);
        setIsModalOpen(false);
        fetchResidents();
      }
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete resident "${name}"? This will clean up all associated medicines, schedules, and meals log history.`)) {
      const { success } = await deleteRecord('residents', id);
      if (success) {
        logSystemAction(`Removed resident registry profile: ${name}`);
      }
      fetchResidents();
    }
  };

  // Filtered residents list (supports name, room, and age search coordinates)
  const filteredResidents = residents.filter(res =>
    res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    res.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    res.age.toString().includes(searchQuery)
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-black text-zinc-900 tracking-tight">Resident Directory</h1>
          <p className="text-zinc-500 text-xs mt-0.5 font-medium">Record profiles, rooms check-ins, and health histories.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button onClick={handleExportCSV} variant="secondary" className="flex items-center gap-1.5 rounded-full px-4 py-2 border-zinc-200 hover:border-teal-650">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button onClick={openAddModal} variant="primary" className="flex items-center gap-1.5 rounded-full px-4 py-2">
            <UserPlus className="w-4 h-4" />
            Add Resident
          </Button>
        </div>
      </div>

      {/* Search Filter Panel */}
      <div className="flex items-center justify-between">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by resident name or room number..."
        />
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      ) : filteredResidents.length === 0 ? (
        <Card className="text-center py-16 text-zinc-500 text-sm border-dashed">
          No residents found matching your search. Add a profile coordinates to start.
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {filteredResidents.map((res) => (
            <Card key={res.id} hoverable className="flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-base font-bold text-zinc-900">{res.name}</h3>
                  <span className="text-xs text-zinc-500 font-semibold">{res.age} Years Old ({res.gender})</span>
                </div>
                <Badge variant="info" className="text-[10px] tracking-wide uppercase px-2 py-0.5 rounded font-black">
                  {res.room_number}
                </Badge>
              </div>

              {res.health_notes && (
                <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed bg-zinc-50 p-2.5 rounded-lg border border-zinc-100 italic">
                  &ldquo;{res.health_notes}&rdquo;
                </p>
              )}

              <div className="flex flex-col gap-1 text-[11px] text-zinc-500 border-t border-zinc-100 pt-3 mt-1 font-semibold">
                <span>Guardian: {res.guardian_name}</span>
                <span>Contact: {res.guardian_contact}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-2 pt-2 border-t border-zinc-100 border-dashed">
                <Link to={`/dashboard/residents/${res.id}`} className="flex-1">
                  <Button variant="secondary" className="w-full text-xs py-1.5 flex items-center justify-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    Care Profile
                  </Button>
                </Link>
                <button
                  onClick={() => openEditModal(res)}
                  title="Edit Profile"
                  className="p-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 transition-colors focus:outline-none"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(res.id, res.name)}
                  title="Delete Profile"
                  className="p-2 border border-zinc-200 rounded-lg hover:bg-rose-50 text-zinc-400 hover:text-rose-600 transition-colors focus:outline-none"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* CRUD Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingResident ? 'Modify Care Profile' : 'Register New Resident'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {dbError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold">
              {dbError}
            </div>
          )}

          <Input
            label="Resident Full Name"
            placeholder="e.g. Devaki Menon"
            error={errors.name?.message}
            {...register('name')}
          />

          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Age (Years)"
              type="number"
              placeholder="e.g. 85"
              error={errors.age?.message}
              {...register('age')}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-700">Gender</label>
              <select
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg outline-none focus:border-teal-650 focus:ring-2 focus:ring-teal-500/10"
                {...register('gender')}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender?.message && (
                <span className="text-[10px] text-rose-600 font-semibold mt-0.5">{errors.gender.message}</span>
              )}
            </div>
            <Input
              label="Assigned Room"
              placeholder="e.g. Room 102A"
              error={errors.room_number?.message}
              {...register('room_number')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Guardian Name"
              placeholder="e.g. Hari Menon (Son)"
              error={errors.guardian_name?.message}
              {...register('guardian_name')}
            />
            <Input
              label="Guardian Telephone"
              placeholder="e.g. +91 98765 43210"
              error={errors.guardian_contact?.message}
              {...register('guardian_contact')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Admission Date"
              type="date"
              error={errors.admission_date?.message}
              {...register('admission_date')}
            />
          </div>

          <TextArea
            label="Initial Health Notes & Diagnosis"
            placeholder="Write details of diagnosis, heart condition, allergen warning, walk coordinates..."
            error={errors.health_notes?.message}
            {...register('health_notes')}
          />

          <div className="flex gap-3 justify-end pt-4 border-t border-zinc-100">
            <Button type="button" onClick={() => setIsModalOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingResident ? 'Update Profile' : 'Complete Registration'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default Residents;
