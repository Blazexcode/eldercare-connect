import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Phone, Mail, MapPin, CheckCircle } from 'lucide-react';
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery';
import { contactMessageSchema, ContactMessageInput } from '../../utils/validation';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import TextArea from '../../components/ui/TextArea';
import Card from '../../components/ui/Card';

export const Contact: React.FC = () => {
  const { insertRecord } = useSupabaseQuery();
  const [success, setSuccess] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactMessageInput>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactMessageInput) => {
    setSubmitError(null);
    const { error } = await insertRecord('contact_messages', {
      ...data,
      status: 'unread',
    });

    if (error) {
      setSubmitError(error);
    } else {
      setSuccess(true);
      reset();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-12">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl font-black text-zinc-900">Get In Touch With Us</h1>
        <p className="text-zinc-500 text-sm mt-2">
          Have an admission query, want to sponsor a resident meal, or have other questions? Send us a message.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left Info Column */}
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <h2 className="text-base font-bold text-zinc-900">Contact Channels</h2>
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <span className="text-zinc-650">123, Peace Villa Road, Kakkanad, Kochi, Kerala - 682030</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-5 h-5 text-teal-600 shrink-0" />
              <span className="text-zinc-650">+91 98765 43210</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-5 h-5 text-teal-600 shrink-0" />
              <span className="text-zinc-650">info@eldercareconnect.org</span>
            </div>
          </Card>

          <Card className="bg-rose-50 border border-rose-100 flex flex-col gap-2">
            <h3 className="text-xs font-bold text-rose-500 uppercase tracking-widest">24/7 Care Hotline</h3>
            <p className="text-xl font-black text-rose-950 tracking-wider">+91 94470 11223</p>
            <p className="text-xs text-rose-700 leading-relaxed">
              If you have urgent queries regarding a resident health status or medical logs, please call our emergency coordinators directly.
            </p>
          </Card>
        </div>

        {/* Right Form Column */}
        <Card className="shadow-lg p-6">
          {success ? (
            <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
              <CheckCircle className="w-12 h-12 text-emerald-600" />
              <h3 className="text-base font-bold text-zinc-900">Message Received!</h3>
              <p className="text-xs text-zinc-500 max-w-xs">
                Thank you for reaching out. Our administrative team will review your query and reply shortly.
              </p>
              <Button onClick={() => setSuccess(false)} variant="secondary" className="mt-2 text-xs">
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <h2 className="text-sm font-bold text-zinc-900 mb-2">Submit an Inquiry</h2>

              {submitError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-150 text-rose-700 text-xs font-semibold">
                  {submitError}
                </div>
              )}

              <Input
                label="Your Full Name"
                placeholder="e.g. Sunil Nair"
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="e.g. sunil@gmail.com"
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="Telephone / Contact Number (Optional)"
                placeholder="e.g. +91 98765 43210"
                error={errors.phone?.message}
                {...register('phone')}
              />

              <Input
                label="Subject Topic"
                placeholder="e.g. Admission Inquiry"
                error={errors.subject?.message}
                {...register('subject')}
              />

              <TextArea
                label="Detailed Message"
                placeholder="Write your details or inquiry here..."
                error={errors.message?.message}
                {...register('message')}
              />

              <Button type="submit" isLoading={isSubmitting} className="w-full mt-2 py-2.5">
                Send Message
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};
export default Contact;
