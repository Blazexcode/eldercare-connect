import React from 'react';
import { Home, Coffee, BookOpen, Trees, ShieldAlert, Sparkles } from 'lucide-react';
import Card from '../../components/ui/Card';

export const Facilities: React.FC = () => {
  const facilityItems = [
    { title: 'Living Accommodations', desc: 'Single and double-sharing bedrooms equipped with orthopedic beds, emergency call bells, non-slip flooring, and attached senior-friendly bathrooms.', icon: Home },
    { title: 'Nutritious Kitchen & Dining', desc: 'A clean, sanitized, high-tech kitchen preparing fresh meals daily. Enforces diet logs and diabetic menus strictly.', icon: Coffee },
    { title: 'Geriatric Physiotherapy Room', desc: 'Equipped with parallel walking bars, cycle exercisers, heat therapy kits, and walker coordinates supervised by visiting professionals.', icon: Sparkles },
    { title: 'Green Recreation Gardens', desc: 'Secure outdoor walking paths lined with safety handrails, benches, and shade trees to encourage morning walks.', icon: Trees },
    { title: 'Reading Library & Lounge', desc: 'A cozy lounge containing books, daily newspapers, board games (chess, carrom), and a television for mental engagement.', icon: BookOpen }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-12 animate-fade-in">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl font-black text-zinc-900">Our Facilities & Accommodations</h1>
        <p className="text-zinc-500 text-sm mt-2 font-medium">
          A physical overview of our safe, accessible, and comfortable elder care environment.
        </p>
      </div>

      {/* Facilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {facilityItems.map((item) => (
          <Card key={item.title} hoverable className="flex flex-col gap-4 p-6">
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl shrink-0 w-fit">
              <item.icon className="w-6 h-6" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-base font-bold text-zinc-900">{item.title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{item.desc}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Security alert card */}
      <div className="bg-teal-50 border border-teal-150 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="p-2.5 bg-teal-600 text-white rounded-xl shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="flex flex-col gap-1">
          <h4 className="text-sm font-bold text-teal-900">24/7 Security & Support Surveillance</h4>
          <p className="text-xs text-teal-700 leading-relaxed font-semibold">
            We maintain continuous CCTV surveillance in all corridors and common zones, wheelchair ramps at all level shifts, and backup power generators to ensure comfort and safety.
          </p>
        </div>
      </div>
    </div>
  );
};
export default Facilities;
