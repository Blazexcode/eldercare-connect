import React from 'react';
import { ShieldAlert, Apple, Calendar, ShieldCheck, Heart } from 'lucide-react';
import Card from '../../components/ui/Card';

export const Services: React.FC = () => {
  const serviceCards = [
    { title: 'Geriatric Medical Support', desc: 'Daily blood pressure tracking, blood sugar audits, and physician prescription checkups overseen by our resident medical director.', icon: ShieldCheck },
    { title: 'Nutritional Meal Plans', desc: 'All meals are prepared fresh in our kitchen, strictly matching medical restrictions (such as sugar-free for diabetics and low-sodium for hypertension).', icon: Apple },
    { title: '24/7 Caretaker Logging', desc: 'Continuous shifts of professional nurses documenting daily observations, mobility notes, and physical therapy coordinates.', icon: Calendar },
    { title: 'Volunteer Companionship', desc: 'Linking residents to community members for musical afternoons, library reading circles, and active mental stimulation.', icon: Heart }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-12">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl font-black text-zinc-900">Holistic Care & Wellness Services</h1>
        <p className="text-zinc-500 text-sm mt-2 font-medium">
          We combine daily healthcare parameters with comfortable living facilities to deliver a safe, dignified experience.
        </p>
      </div>

      {/* Services Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {serviceCards.map((service) => (
          <Card key={service.title} hoverable className="flex items-start gap-4 p-6">
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl shrink-0">
              <service.icon className="w-6 h-6" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-base font-bold text-zinc-900">{service.title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{service.desc}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Hospital Tie up Alerts */}
      <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="p-2.5 bg-rose-600 text-white rounded-xl shrink-0">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="flex flex-col gap-1">
          <h4 className="text-sm font-bold text-rose-900">Emergency Medical Connect Network</h4>
          <p className="text-xs text-rose-700 leading-relaxed">
            In critical health scenarios, ElderCare Connect coordinates directly with **Peace Health Hospital (2.5 km away)**. We maintain dedicated ambulance coordinates with real-time vitals tracking logs.
          </p>
        </div>
      </div>

      {/* NON-PROFIT PRICING CALCULATOR (NGO TRANSFERENCE VALUE) */}
      <PricingCalculator />
    </div>
  );
};

// Isolated interactive pricing widget
const PricingCalculator: React.FC = () => {
  const [income, setIncome] = React.useState('30000');
  const [careTier, setCareTier] = React.useState<'basic' | 'assisted' | 'complete'>('assisted');

  const getBaseRate = () => {
    if (careTier === 'basic') return 15000;
    if (careTier === 'assisted') return 22000;
    return 30000;
  };

  const getSubsidyPercentage = () => {
    const incVal = parseFloat(income) || 0;
    if (incVal < 20000) return 60;
    if (incVal < 40000) return 40;
    if (incVal < 60000) return 20;
    return 0;
  };

  const calculateFinalCost = () => {
    const base = getBaseRate();
    const subPct = getSubsidyPercentage();
    return base - (base * subPct) / 100;
  };

  return (
    <Card className="shadow-lg p-6 sm:p-8 max-w-2xl mx-auto w-full border border-teal-100 bg-teal-50/10">
      <div className="flex flex-col gap-4 text-xs">
        <div className="text-center">
          <h3 className="text-base font-bold text-zinc-950">Non-Profit Cost Transparency Calculator</h3>
          <p className="text-zinc-500 mt-1 leading-normal font-semibold">
            In alignment with our NGO policy, we subsidize geriatric nursing rates based on family income ratios. Use this tool to estimate monthly coordinates.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
          {/* Income Input */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-700 uppercase tracking-wider text-[10px]">Monthly Family Income (INR)</label>
            <input
              type="number"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              placeholder="e.g. 35000"
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10"
            />
          </div>

          {/* Care Tier Select */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-zinc-700 uppercase tracking-wider text-[10px]">Required Care Tier</label>
            <select
              value={careTier}
              onChange={(e) => setCareTier(e.target.value as any)}
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10"
            >
              <option value="basic">Basic Support (Dormitory, food, standard medicines log)</option>
              <option value="assisted">Assisted Support (Medical checkups, diet control, room sharing)</option>
              <option value="complete">Complete Geriatric Care (24/7 care logs, specialized physical therapy)</option>
            </select>
          </div>
        </div>

        {/* Results summary panel */}
        <div className="p-4 bg-white border border-teal-100 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-2 font-semibold">
          <div className="flex flex-col gap-1">
            <span className="text-zinc-500 text-[10px] uppercase tracking-wider">Estimated Monthly Charge</span>
            <span className="text-2xl font-black text-teal-800">Rs. {calculateFinalCost().toLocaleString()}/mo</span>
            <span className="text-[10px] text-zinc-400">Base rate: Rs. {getBaseRate().toLocaleString()}</span>
          </div>

          {getSubsidyPercentage() > 0 ? (
            <div className="text-left sm:text-right flex flex-col gap-0.5">
              <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase w-fit sm:self-end">
                {getSubsidyPercentage()}% NGO Subsidy Applied
              </span>
              <span className="text-[11px] text-zinc-400 mt-1">Subsidized by Rs. {((getBaseRate() * getSubsidyPercentage()) / 100).toLocaleString()}</span>
            </div>
          ) : (
            <span className="text-zinc-500 text-[10px] uppercase tracking-wider bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded font-bold">
              Standard Rate Apply
            </span>
          )}
        </div>
      </div>
    </Card>
  );
};

export default Services;
