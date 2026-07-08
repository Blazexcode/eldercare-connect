import React from 'react';
import { ShieldCheck, Heart, CheckCircle } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';

export const Donate: React.FC = () => {
  const [success, setSuccess] = React.useState(false);
  const [donateAmount, setDonateAmount] = React.useState('1000');
  const [customAmount, setCustomAmount] = React.useState('');
  const [sponsorOption, setSponsorOption] = React.useState('lunch');
  const [cardName, setCardName] = React.useState('');
  const [cardNumber, setCardNumber] = React.useState('');
  const [cardExpiry, setCardExpiry] = React.useState('');
  const [cardCvv, setCardCvv] = React.useState('');
  const [donating, setDonating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleDonateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amt = parseFloat(getAmount());
    if (isNaN(amt) || amt < 10) {
      setError("Payment Error: Please enter a valid donation amount (Minimum Rs. 10).");
      return;
    }

    setDonating(true);
    setTimeout(() => {
      setDonating(false);
      setSuccess(true);
      setError(null);
      // clear inputs
      setCardName('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
    }, 1500);
  };

  const getAmount = () => (customAmount ? customAmount : donateAmount);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-10 animate-fade-in">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-heading text-3xl font-black text-zinc-950">Sponsorship & Donations</h1>
        <p className="text-zinc-500 text-sm mt-2 font-medium">
          Support the daily nutritional meals, medications, and physical therapy sessions for residents in need.
        </p>
      </div>

      {success ? (
        <Card className="text-center py-12 flex flex-col items-center justify-center gap-4 max-w-lg mx-auto w-full border-l-4 border-l-emerald-600 bg-emerald-50/10 animate-scale-up">
          <CheckCircle className="w-14 h-14 text-emerald-600 animate-bounce" />
          <h2 className="text-lg font-bold text-zinc-900">Sponsorship Complete!</h2>
          <p className="text-xs text-zinc-500 max-w-xs leading-relaxed font-semibold">
            Thank you for sponsoring Rs. {getAmount()}! Your contribution directly supports meal logs, medical devices, or safety coordinates.
          </p>
          <Button onClick={() => setSuccess(false)} variant="secondary" className="mt-2 text-xs">
            Make Another Donation
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
          
          {/* Donation information */}
          <div className="md:col-span-2 flex flex-col gap-6">
            <Card className="flex flex-col gap-4 border border-teal-100 bg-teal-50/10">
              <h3 className="text-xs font-bold text-teal-600 uppercase tracking-widest flex items-center gap-1">
                <Heart className="w-4 h-4 text-rose-500" /> Donation Impact
              </h3>
              <p className="text-xs text-zinc-650 leading-relaxed font-medium">
                100% of outreach funding goes directly toward resident wellness plans. We coordinate transparent audits and email meal logs check sheets to sponsors.
              </p>
            </Card>

            <Card className="flex flex-col gap-4 border border-zinc-150">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Outreach Tax Exemption</h3>
              <p className="text-xs text-zinc-600 leading-normal font-semibold">
                Contributions are 80G tax-exempt under NGO guidelines. Receipts will be sent to your email.
              </p>
            </Card>
          </div>

          {/* Checkout Form */}
          <Card className="md:col-span-3 shadow-lg p-6 sm:p-8">
            <form onSubmit={handleDonateSubmit} className="flex flex-col gap-5">
              <h2 className="text-sm font-bold text-zinc-950">Select Sponsorship Plan</h2>
              
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-xs font-bold leading-normal animate-shake">
                  {error}
                </div>
              )}

              {/* Choose Amount */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Choose Amount (INR)</label>
                <div className="grid grid-cols-3 gap-2">
                  {['500', '1000', '5000'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setDonateAmount(amt);
                        setCustomAmount('');
                      }}
                      className={`py-2 text-sm font-bold border rounded-lg transition-all focus:outline-none ${
                        donateAmount === amt && !customAmount
                          ? 'border-teal-600 bg-teal-50 text-teal-800 ring-2 ring-teal-500/10'
                          : 'border-zinc-200 text-zinc-650 hover:bg-zinc-50'
                      }`}
                    >
                      Rs. {amt}
                    </button>
                  ))}
                </div>
                <Input
                  type="number"
                  placeholder="Or enter custom amount in Rs."
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
              </div>

              {/* Sponsor Options */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Select Cause</label>
                <div className="flex flex-col gap-2.5">
                  <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                    <input
                      type="radio"
                      name="cause"
                      checked={sponsorOption === 'lunch'}
                      onChange={() => setSponsorOption('lunch')}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    Sponsor Sunday special lunch feast for all residents
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                    <input
                      type="radio"
                      name="cause"
                      checked={sponsorOption === 'vitals'}
                      onChange={() => setSponsorOption('vitals')}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    Fund 1 Geriatric Vitals Monitoring Kit (BP & Blood sugar checkers)
                  </label>
                </div>
              </div>

              {/* Card details */}
              <div className="flex flex-col gap-3 pt-3 border-t border-zinc-150 border-dashed">
                <label className="text-xs font-bold text-zinc-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
                  Secure Mock Payment (INR Sandbox)
                </label>

                <Input
                  label="Cardholder Full Name"
                  placeholder="e.g. Sunil Nair"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <Input
                      label="Credit Card Number"
                      placeholder="4111 2222 3333 4444"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      label="Expiry"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value.slice(0, 5))}
                      required
                    />
                    <Input
                      label="CVV"
                      placeholder="123"
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      required
                    />
                  </div>
                </div>
              </div>

              <Button type="submit" isLoading={donating} className="w-full mt-2 py-2.5">
                Securely Sponsor Rs. {getAmount()}
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
export default Donate;
