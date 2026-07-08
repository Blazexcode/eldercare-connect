import React, { useEffect, useState } from 'react';
import { Megaphone, Calendar } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { Announcement } from '../../types';
import Card from '../../components/ui/Card';
import { formatDate } from '../../utils/date';

export const Announcements: React.FC = () => {
  const { selectRecords } = useSupabaseQuery();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      const { data } = await selectRecords<Announcement>('announcements', [
        { column: 'is_public', value: true }
      ]);
      setAnnouncements(data);
      setLoading(false);
    };
    fetchAnnouncements();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
      {/* Title */}
      <div className="text-center">
        <h1 className="font-heading text-3xl font-black text-zinc-900">Announcements & Public Notices</h1>
        <p className="text-zinc-500 text-sm mt-2">Stay updated with the latest events, safety bulletins, and visiting updates.</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      ) : announcements.length === 0 ? (
        <Card className="text-center p-12 text-zinc-500 text-sm">
          No public notices posted at the moment. Please check back later.
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {announcements.map((ann) => (
            <Card key={ann.id} hoverable className="flex items-start gap-4">
              <div className="p-3 bg-teal-50 text-teal-600 rounded-xl shrink-0">
                <Megaphone className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-base font-bold text-zinc-900">{ann.title}</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(ann.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <p className="text-xs text-zinc-600 mt-2 leading-relaxed whitespace-pre-line">{ann.content}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
export default Announcements;
