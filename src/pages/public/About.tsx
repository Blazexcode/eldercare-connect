import React from 'react';
import Card from '../../components/ui/Card';

export const About: React.FC = () => {
  const leaders = [
    { name: 'Dr. Ramesh Kumar', role: 'Medical Director & Founder', desc: 'Over 20 years of experience in geriatric healthcare. Oversees all medicine prescriptions and vital controls.' },
    { name: 'Sister Anitha Joseph', role: 'Chief Nursing Caretaker', desc: 'Manages morning nursing rounds and care handovers. Dedicated to seniors safety and medication adherence.' },
    { name: 'Brother Rajesh Pillai', role: 'Volunteer & Operations Head', desc: 'Schedules community outreach and coordinates custom meal kitchen requests.' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-12">
      {/* Page Title */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl font-black text-zinc-900">Our Story & Mission</h1>
        <p className="text-zinc-500 text-sm mt-2">
          ElderCare Connect was founded with a clear social mission: to modernize daily operations in elder care homes and protect residents from manual recording mistakes.
        </p>
      </div>

      {/* Narrative grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="flex flex-col gap-4 text-zinc-600 text-sm leading-relaxed">
          <h2 className="text-lg font-bold text-zinc-900">Empowering Caretakers with Technology</h2>
          <p>
            Traditional elder care homes rely heavily on thick paper registers, whiteboards, and sticky notes to track life-critical details like insulin times, special diabetic menus, and blood pressure trends. When staff rotate shifts, these manual links often break, leading to omitted dosages or dietary mistakes.
          </p>
          <p>
            Our platform provides a digitized, tablet-friendly dashboard tailored for busy caretakers. By logging medication completions and meal ingestion status in real-time, we ensure a high quality of life and absolute medical safety for our residents.
          </p>
        </div>
        <div className="bg-teal-50 border border-teal-100 rounded-3xl p-8 flex flex-col gap-4">
          <h3 className="font-heading text-lg font-bold text-teal-900">Core Values We Live By</h3>
          <ul className="flex flex-col gap-3 text-sm text-teal-850">
            <li>🛡️ <strong>Safety First:</strong> Zero compromise on medication timing and dosage adherence.</li>
            <li>💖 <strong>Dignified Care:</strong> Providing respect, customized meal planning, and detailed care notes.</li>
            <li>🤝 <strong>Community Link:</strong> Expanding volunteering opportunities to reduce resident loneliness.</li>
          </ul>
        </div>
      </div>

      {/* Leadership grid */}
      <div className="flex flex-col gap-6">
        <h2 className="font-heading text-xl font-bold text-zinc-900 text-center">Our Care Leadership</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {leaders.map((leader) => (
            <Card key={leader.name} hoverable className="flex flex-col gap-2">
              <h3 className="text-sm font-bold text-zinc-900">{leader.name}</h3>
              <span className="text-xs font-semibold text-teal-600">{leader.role}</span>
              <p className="text-xs text-zinc-500 mt-2 leading-relaxed">{leader.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
export default About;
