import React, { useEffect, useState } from 'react';
import { Mail, User, Clock, MessageSquare, Check, X, Eye } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { ContactMessage, Volunteer } from '../../types';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/shared/StatusBadge';
import Modal from '../../components/ui/Modal';

export const Messages: React.FC = () => {
  const { selectRecords, updateRecord } = useSupabaseQuery();
  const [activeTab, setActiveTab] = useState<'queries' | 'volunteers'>('queries');
  const [loading, setLoading] = useState(true);

  const [queries, setQueries] = useState<ContactMessage[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  
  // Message detail overlay state
  const [selectedQuery, setSelectedQuery] = useState<ContactMessage | null>(null);

  const loadInboxData = async () => {
    setLoading(true);
    const { data: q } = await selectRecords<ContactMessage>('contact_messages');
    const { data: v } = await selectRecords<Volunteer>('volunteers');

    setQueries(q.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    setVolunteers(v.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    setLoading(false);
  };

  useEffect(() => {
    loadInboxData();
  }, []);

  const handleUpdateQueryStatus = async (id: string, status: 'read' | 'replied') => {
    await updateRecord('contact_messages', id, { status });
    if (selectedQuery && selectedQuery.id === id) {
      setSelectedQuery({ ...selectedQuery, status });
    }
    loadInboxData();
  };

  const handleVolunteerAction = async (id: string, status: 'approved' | 'rejected') => {
    await updateRecord('volunteers', id, { status });
    loadInboxData();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-black text-zinc-900 tracking-tight">Public Inquiries Inbox</h1>
          <p className="text-zinc-500 text-xs mt-0.5 font-medium">Review and process outreach emails and volunteer coordinates.</p>
        </div>

        {/* Tab selection */}
        <div className="flex border border-zinc-200 bg-zinc-100 rounded-lg p-1 text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('queries')}
            className={`px-3 py-1.5 rounded-md uppercase tracking-wider transition-all focus:outline-none flex items-center gap-1 ${
              activeTab === 'queries'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Outreach Queries
          </button>
          <button
            onClick={() => setActiveTab('volunteers')}
            className={`px-3 py-1.5 rounded-md uppercase tracking-wider transition-all focus:outline-none flex items-center gap-1 ${
              activeTab === 'volunteers'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Volunteers Application
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      ) : activeTab === 'queries' ? (
        /* OUTREACH QUERIES LIST */
        queries.length === 0 ? (
          <Card className="text-center py-16 text-zinc-500 text-sm border-dashed">
            No public outreach queries logged in the system.
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {queries.map((q) => (
              <Card key={q.id} hoverable className="flex items-start justify-between gap-4 p-5">
                <div className="flex items-start gap-3">
                  <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${q.status === 'unread' ? 'bg-teal-50 text-teal-600 border border-teal-100' : 'bg-zinc-50 text-zinc-400'}`}>
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-2 flex-wrap font-semibold">
                      <span className="font-bold text-zinc-900 text-sm">{q.name}</span>
                      <span>({q.email})</span>
                      <StatusBadge status={q.status} />
                    </div>
                    <span className="font-bold text-zinc-800">Subject: {q.subject}</span>
                    <p className="text-zinc-500 line-clamp-1 max-w-xl">{q.message}</p>
                    <span className="text-[10px] text-zinc-450 mt-1 font-semibold flex items-center gap-1 uppercase tracking-wider">
                      <Clock className="w-3 h-3" />
                      Received: {new Date(q.created_at).toLocaleDateString()} at {new Date(q.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div className="flex gap-1.5 self-center">
                  <Button
                    onClick={() => setSelectedQuery(q)}
                    variant="secondary"
                    className="text-[11px] font-bold py-1 px-3 flex items-center gap-1 rounded-full border-zinc-200"
                  >
                    <Eye className="w-3.5 h-3.5" /> Read
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        /* VOLUNTEER LIST */
        volunteers.length === 0 ? (
          <Card className="text-center py-16 text-zinc-500 text-sm border-dashed">
            No volunteer applications submitted yet.
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {volunteers.map((v) => (
              <Card key={v.id} hoverable className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5">
                <div className="flex items-start gap-3">
                  <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${v.status === 'pending' ? 'bg-teal-50 text-teal-600 border border-teal-100' : 'bg-zinc-50 text-zinc-400'}`}>
                    <User className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-2 flex-wrap font-semibold">
                      <span className="font-bold text-zinc-900 text-sm">{v.name}</span>
                      <span>({v.email} &bull; {v.phone})</span>
                      <StatusBadge status={v.status} />
                    </div>
                    <span className="font-bold text-teal-700 bg-teal-50/50 border border-teal-100 px-2 py-0.5 rounded w-fit text-[10px] uppercase mt-0.5">
                      Skills: {v.skills}
                    </span>
                    {v.message && <p className="text-zinc-550 leading-relaxed max-w-xl italic bg-zinc-50 p-2 border border-zinc-100 rounded-lg mt-1">&ldquo;{v.message}&rdquo;</p>}
                  </div>
                </div>

                {v.status === 'pending' && (
                  <div className="flex gap-2 w-full sm:w-auto shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0">
                    <Button
                      onClick={() => handleVolunteerAction(v.id, 'approved')}
                      variant="primary"
                      className="flex-1 sm:flex-initial text-xs py-1 px-3.5 flex items-center justify-center gap-1.5 rounded-full"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </Button>
                    <Button
                      onClick={() => handleVolunteerAction(v.id, 'rejected')}
                      variant="secondary"
                      className="flex-1 sm:flex-initial text-xs py-1 px-3.5 flex items-center justify-center gap-1.5 border-zinc-200 text-zinc-500 hover:bg-zinc-50 rounded-full"
                    >
                      <X className="w-3.5 h-3.5" /> Decline
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )
      )}

      {/* DETAILED MESSAGE DIALOGUE OVERLAY */}
      <Modal
        isOpen={!!selectedQuery}
        onClose={() => setSelectedQuery(null)}
        title="Public Inquiry Details"
      >
        {selectedQuery && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex flex-col gap-1 border-b border-zinc-100 pb-3">
              <div className="flex justify-between items-center flex-wrap">
                <span className="font-bold text-zinc-950 text-sm">{selectedQuery.name}</span>
                <StatusBadge status={selectedQuery.status} />
              </div>
              <span className="text-zinc-550 font-semibold">{selectedQuery.email}</span>
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-1">
                Received: {new Date(selectedQuery.created_at).toLocaleDateString()} at {new Date(selectedQuery.created_at).toLocaleTimeString()}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-bold text-zinc-900 uppercase text-[10px] tracking-wider text-zinc-400">Subject Topic</span>
              <span className="text-sm font-bold text-zinc-800">{selectedQuery.subject}</span>
            </div>

            <div className="flex flex-col gap-1 bg-zinc-50 p-3.5 rounded-lg border border-zinc-150 leading-relaxed text-zinc-650">
              <span className="font-bold text-zinc-900 uppercase text-[9px] tracking-widest text-zinc-400 mb-1">Message Text</span>
              <p className="whitespace-pre-line font-medium">{selectedQuery.message}</p>
            </div>

            {selectedQuery.status === 'unread' && (
              <div className="flex gap-2 justify-end pt-4 border-t border-zinc-100 mt-2">
                <Button
                  onClick={() => handleUpdateQueryStatus(selectedQuery.id, 'read')}
                  variant="secondary"
                  className="text-xs"
                >
                  Mark as Read
                </Button>
                <Button
                  onClick={() => handleUpdateQueryStatus(selectedQuery.id, 'replied')}
                  variant="primary"
                  className="text-xs"
                >
                  Mark as Replied
                </Button>
              </div>
            )}
            
            {selectedQuery.status === 'read' && (
              <div className="flex justify-end pt-4 border-t border-zinc-100 mt-2">
                <Button
                  onClick={() => handleUpdateQueryStatus(selectedQuery.id, 'replied')}
                  variant="primary"
                  className="text-xs"
                >
                  Mark as Replied
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
export default Messages;
