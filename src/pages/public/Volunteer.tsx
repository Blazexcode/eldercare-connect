import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle, Heart, UserPlus } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { volunteerSchema, VolunteerInput } from '../../utils/validation';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import TextArea from '../../components/ui/TextArea';
import Card from '../../components/ui/Card';

export const Volunteer: React.FC = () => {
  const { insertRecord } = useSupabaseQuery();
  const [success, setSuccess] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VolunteerInput>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      skills: '',
      message: '',
    },
  });

  const onSubmit = async (data: VolunteerInput) => {
    setSubmitError(null);
    const { error } = await insertRecord('volunteers', {
      ...data,
      status: 'pending',
    });

    if (error) {
      setSubmitError(error);
    } else {
      setSuccess(true);
      reset();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-10 animate-fade-in">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-heading text-3xl font-black text-zinc-950">Join as Volunteer</h1>
        <p className="text-zinc-500 text-sm mt-2 font-medium">
          Lend a helping hand, share stories, assist with daily activities, or contribute your medical skills to enrich the lives of our residents.
        </p>
      </div>

      {success ? (
        <Card className="text-center py-12 flex flex-col items-center justify-center gap-4 max-w-lg mx-auto w-full border-l-4 border-l-emerald-600 bg-emerald-50/10">
          <CheckCircle className="w-14 h-14 text-emerald-600 animate-bounce" />
          <h2 className="text-lg font-bold text-zinc-900">Application Registered!</h2>
          <p className="text-xs text-zinc-500 max-w-xs leading-relaxed font-semibold">
            Thank you for volunteering! Our volunteer coordinator will contact you to match scheduling coordinates.
          </p>
          <Button onClick={() => setSuccess(false)} variant="secondary" className="mt-2 text-xs">
            Submit Another Application
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
          {/* Volunteer terms */}
          <div className="md:col-span-2 flex flex-col gap-6">
            <Card className="flex flex-col gap-4 border border-teal-100 bg-teal-50/10">
              <h3 className="text-xs font-bold text-teal-600 uppercase tracking-widest">Why Volunteer?</h3>
              <p className="text-xs text-zinc-650 leading-relaxed font-medium">
                Our residents love interacting with new faces. Whether you sing, play chess, teach yoga, or want to read newspapers, you can bring joy to their lives.
              </p>
            </Card>

            <Card className="flex flex-col gap-4 border border-zinc-150">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Required Guidelines</h3>
              <ul className="text-xs text-zinc-600 flex flex-col gap-2 list-disc list-inside leading-relaxed font-semibold">
                <li>Minimum commitment of 2 hours/week</li>
                <li>Submit identity proof during visiting</li>
                <li>Enforce sanitization rules on shifts</li>
              </ul>
            </Card>
          </div>

          {/* Volunteer form */}
          <Card className="md:col-span-3 shadow-lg p-6 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <h2 className="text-sm font-bold text-zinc-950 flex items-center gap-1">
                <UserPlus className="w-4 h-4 text-teal-600" />
                Volunteer Coordinates Form
              </h2>

              {submitError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-150 text-rose-700 text-xs font-semibold">
                  {submitError}
                </div>
              )}

              <Input
                label="Full Name"
                placeholder="e.g. Rahul Das"
                error={errors.name?.message}
                {...register('name')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="e.g. rahul@outlook.com"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <Input
                  label="Contact Number"
                  placeholder="e.g. +91 94470 12345"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <Input
                label="Your Skills & Interests"
                placeholder="e.g. Nursing student, musician, reading novels, playing chess..."
                error={errors.skills?.message}
                {...register('skills')}
              />

              <TextArea
                label="Message / Motivation Description"
                placeholder="Tell us about how you want to spend time or support our residents..."
                error={errors.message?.message}
                {...register('message')}
              />

              <Button type="submit" isLoading={isSubmitting} className="w-full mt-2 py-2.5">
                Submit Registration
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
export default Volunteer;
