import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Megaphone, Plus, Trash2, ShieldAlert, Edit2 } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { useAuth } from '../../context/AuthContext';
import { Announcement } from '../../types';
import { announcementSchema, AnnouncementInput } from '../../utils/validation';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import TextArea from '../../components/ui/TextArea';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';

export const Announcements: React.FC = () => {
  const { selectRecords, insertRecord, updateRecord, deleteRecord, logSystemAction } = useSupabaseQuery();
  const { user, hasRole } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);

  const isAdmin = hasRole(['admin']);

  const loadAnnouncements = async () => {
    setLoading(true);
    const { data } = await selectRecords<Announcement>('announcements');
    // Sort latest first
    setAnnouncements(data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    setLoading(false);
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<AnnouncementInput>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: '',
      content: '',
      is_public: false
    }
  });

  const openAddModal = () => {
    setEditingAnnouncement(null);
    reset({
      title: '',
      content: '',
      is_public: false
    });
    setDbError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (ann: Announcement) => {
    setEditingAnnouncement(ann);
    reset({
      title: ann.title,
      content: ann.content,
      is_public: ann.is_public
    });
    setDbError(null);
    setIsModalOpen(true);
  };

  const onSubmit = async (data: AnnouncementInput) => {
    if (!isAdmin) {
      setDbError('Unauthorized: Only administrators can publish notices.');
      return;
    }

    setDbError(null);
    let result;
    if (editingAnnouncement) {
      result = await updateRecord('announcements', editingAnnouncement.id, data);
      if (!result.error) {
        logSystemAction(`Modified notice bulletin details: ${data.title}`);
      }
    } else {
      result = await insertRecord('announcements', {
        ...data,
        author_id: user?.id || null
      });
      if (!result.error) {
        logSystemAction(`Published notice bulletin: ${data.title}`);
      }
    }

    if (result.error) {
      setDbError(result.error);
    } else {
      setIsModalOpen(false);
      reset();
      loadAnnouncements();
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) {
      alert('Unauthorized action.');
      return;
    }
    const ann = announcements.find(a => a.id === id);
    const annTitle = ann ? ann.title : 'Notice';
    if (confirm('Are you sure you want to delete this notice?')) {
      const { success } = await deleteRecord('announcements', id);
      if (success) {
        logSystemAction(`Deleted announcement notice: ${annTitle}`);
      }
      loadAnnouncements();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-black text-zinc-900 tracking-tight">System Notice Board</h1>
          <p className="text-zinc-500 text-xs mt-0.5 font-medium">Publish bulletin announcements for staff or the public outreach website.</p>
        </div>

        {/* Action Button: Show only for admin */}
        {isAdmin && (
          <Button onClick={openAddModal} className="flex items-center gap-1.5 rounded-full px-5 py-2">
            <Plus className="w-4 h-4" /> Publish Notice
          </Button>
        )}
      </div>

      {/* Role Warning for Staff */}
      {!isAdmin && (
        <div className="bg-zinc-100 border border-zinc-200 rounded-xl p-4 flex items-center gap-2.5 text-xs text-zinc-500 font-semibold leading-relaxed">
          <ShieldAlert className="w-5 h-5 text-zinc-400 shrink-0" />
          <span>Staff read-only access enabled. Only administrators can publish or remove announcements.</span>
        </div>
      )}

      {/* Notice Feed */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      ) : announcements.length === 0 ? (
        <Card className="text-center py-16 text-zinc-500 text-sm border-dashed">
          No notices posted.
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {announcements.map((ann) => (
            <Card key={ann.id} hoverable className="flex items-start justify-between gap-4 p-5">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-teal-50 text-teal-600 rounded-xl shrink-0">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-1.5 text-xs">
                  <div className="flex items-center gap-2 flex-wrap font-semibold">
                    <span className="font-bold text-zinc-900 text-sm">{ann.title}</span>
                    <Badge variant={ann.is_public ? 'info' : 'neutral'}>
                      {ann.is_public ? 'Public Web' : 'Internal Only'}
                    </Badge>
                  </div>
                  <p className="text-zinc-650 leading-relaxed max-w-xl whitespace-pre-line mt-1">{ann.content}</p>
                  <span className="text-[10px] text-zinc-400 mt-2 font-bold uppercase tracking-wider">
                    Published: {new Date(ann.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Action buttons: Show only for admin */}
              {isAdmin && (
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => openEditModal(ann)}
                    title="Modify Notice"
                    className="p-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 transition-colors focus:outline-none"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(ann.id)}
                    title="Remove Notice"
                    className="p-2 border border-zinc-200 rounded-lg hover:bg-rose-50 text-zinc-450 hover:text-rose-600 transition-colors focus:outline-none"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* ADMIN ONLY MODAL: PUBLISH ANNOUNCEMENT */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAnnouncement ? 'Modify Notice Bulletin' : 'Publish Notice Bulletin'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {dbError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold">
              {dbError}
            </div>
          )}

          <Input
            label="Notice Title"
            placeholder="e.g. Free Geriatric Camp"
            error={errors.title?.message}
            {...register('title')}
          />

          <TextArea
            label="Notice Content"
            placeholder="Write the full details, guidelines, or visiting hour modifications..."
            error={errors.content?.message}
            {...register('content')}
          />

          {/* Toggle for Public website */}
          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="is_public"
              className="text-teal-600 focus:ring-teal-500 rounded border-zinc-300"
              {...register('is_public')}
            />
            <label htmlFor="is_public" className="text-xs font-bold text-zinc-700 cursor-pointer">
              Publish on the Public Website home feed
            </label>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-zinc-100 mt-2">
            <Button type="button" onClick={() => setIsModalOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingAnnouncement ? 'Save Changes' : 'Publish Announcement'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default Announcements;
