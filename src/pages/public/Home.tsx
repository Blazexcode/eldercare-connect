import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Activity, ShieldCheck, Flame, Calendar, MessageSquare, ArrowRight } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { Announcement } from '../../types';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export const Home: React.FC = () => {
  const { selectRecords } = useSupabaseQuery();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      const { data } = await selectRecords<Announcement>('announcements', [
        { column: 'is_public', value: true }
      ]);
      setAnnouncements(data.slice(0, 2)); // Show latest 2
    };
    fetchAnnouncements();
  }, []);

  return (
    <div className="flex flex-col gap-12 pb-16">
      {/* 1. Hero Section */}
      <section className="relative bg-zinc-900 text-white py-20 px-6 overflow-hidden md:py-28">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&q=80&w=1200')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-900/90 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-6 animate-fade-in">
            <span className="inline-flex max-w-fit items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-500/10 text-teal-400 border border-teal-500/25 uppercase tracking-widest">
              ElderCare Connect Initiative
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tight leading-tight">
              Honoring Seniors with Dignified, Digital Care
            </h1>
            <p className="text-zinc-300 text-base leading-relaxed max-w-lg">
              We bridges the gap between old age home operations and healthcare quality by replacing old paper-records with real-time medicine logs, custom nutrition tracking, and daily care records.
            </p>
            <div className="flex flex-wrap gap-4 mt-2">
              <Link to="/services">
                <Button variant="primary" className="rounded-full px-6 py-2.5">
                  Explore Care Services
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="secondary" className="bg-transparent border-zinc-700 text-white hover:bg-zinc-800 rounded-full px-6 py-2.5">
                  Learn Our Story
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Announcements Ticker Panel */}
      {announcements.length > 0 && (
        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="bg-teal-50 border border-teal-100 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-teal-600 text-white rounded-lg uppercase text-[10px] font-black tracking-wider shrink-0">Latest Notices</span>
              <p className="text-sm font-semibold text-teal-900 truncate max-w-lg">
                📢 {announcements[0].title} — {announcements[0].content}
              </p>
            </div>
            <Link to="/announcements" className="text-xs font-bold text-teal-700 hover:text-teal-900 shrink-0 flex items-center gap-1">
              Read All Updates <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}

      {/* 3. Core Principles Grid */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-heading text-2xl font-black text-zinc-900">Why Digital Care Tracking Matters</h2>
          <p className="text-sm text-zinc-500 mt-2">Manual logging methods introduce severe healthcare hazards. Here is how ElderCare Connect transforms operations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hoverable className="flex flex-col gap-3">
            <Activity className="w-8 h-8 text-teal-600" />
            <h3 className="text-base font-bold text-zinc-900">Zero-Error Medication</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Caretakers checklist prescriptions hourly, reducing medicine dosage omissions or shift communication gaps on paper sheets.
            </p>
          </Card>
          <Card hoverable className="flex flex-col gap-3">
            <ShieldCheck className="w-8 h-8 text-teal-600" />
            <h3 className="text-base font-bold text-zinc-900">Controlled Special Diets</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Enforces kitchen diet alerts for low sodium, lactose intolerance, or diabetic constraints dynamically at every meal.
            </p>
          </Card>
          <Card hoverable className="flex flex-col gap-3">
            <Flame className="w-8 h-8 text-teal-600" />
            <h3 className="text-base font-bold text-zinc-900">Real-Time Vitals Oversight</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Emergency observation flags log directly to the administrator overview, dispatching doctor support coordinates instantly.
            </p>
          </Card>
        </div>
      </section>

      {/* 4. Volunteer Call To Action CTA Banner */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="bg-zinc-900 rounded-3xl text-white p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col gap-3 max-w-xl z-10">
            <h3 className="font-heading text-xl sm:text-2xl font-black">Support Elder Care In Your Spare Time</h3>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Whether you are a medical student helping measure vitals, a musician visiting to play tunes, or a donor funding dietary setups, your support directly benefits the seniors.
            </p>
          </div>
          <div className="flex gap-4 shrink-0 z-10 w-full sm:w-auto">
            <Link to="/donate" className="w-full sm:w-auto">
              <Button variant="primary" className="w-full sm:w-auto rounded-full px-6">
                Sponsor Vitals Kit
              </Button>
            </Link>
            <Link to="/contact" className="w-full sm:w-auto">
              <Button variant="secondary" className="w-full sm:w-auto bg-transparent text-white border-zinc-700 hover:bg-zinc-800 rounded-full px-6">
                Become a Volunteer
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
export default Home;
