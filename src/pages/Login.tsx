import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, Lock, Mail, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loginSchema, LoginInput } from '../utils/validation';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isMockMode, setMockMode } = useAuth();
  const [selectedRole, setSelectedRole] = React.useState<'staff' | 'admin'>('staff');
  const [authError, setAuthError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      role: 'staff',
    },
  });

  // Sync validation role parameter to visual tab changes
  const handleRoleTabChange = (role: 'staff' | 'admin') => {
    setSelectedRole(role);
    setValue('role', role);
  };

  const onSubmit = async (data: LoginInput) => {
    setAuthError(null);
    const result = await login(data);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setAuthError(result.error);
    }
  };

  // Helper autofills for students doing college presentation demos
  const handleAutofillCaretaker = () => {
    setSelectedRole('staff');
    setValue('role', 'staff');
    setValue('email', 'anitha@eldercare.org');
    setValue('password', 'password123');
  };

  const handleAutofillAdmin = () => {
    setSelectedRole('admin');
    setValue('role', 'admin');
    setValue('email', 'ramesh@eldercare.org');
    setValue('password', 'password123');
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-zinc-50 px-4 sm:px-6 py-12 relative overflow-hidden">
      {/* Visual branding backdrops */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-teal-200/20 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-100/30 rounded-full filter blur-3xl"></div>

      <div className="w-full max-w-md flex flex-col gap-6 relative z-10 animate-fade-in">
        {/* Top Branding logo */}
        <Link to="/" className="flex items-center gap-2 justify-center text-teal-600 focus:outline-none mb-2">
          <Heart className="w-8 h-8 fill-teal-600" />
          <span className="font-heading text-2xl font-black tracking-tight text-zinc-900">
            ElderCare<span className="text-teal-600">Connect</span>
          </span>
        </Link>

        <Card className="shadow-xl p-6 sm:p-8">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-zinc-900">Staff Portal Access</h2>
            <p className="text-xs text-zinc-500 mt-1">Please authenticate to manage resident care coordinates.</p>
            {isMockMode ? (
              <span className="inline-block mt-2 text-[9px] bg-teal-50 border border-teal-100 text-teal-700 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">
                🟢 Offline Sandbox Active
              </span>
            ) : (
              <span className="inline-block mt-2 text-[9px] bg-blue-50 border border-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">
                🔵 Live Supabase Active
              </span>
            )}
          </div>

          {/* Role selector Tabs */}
          <div className="grid grid-cols-2 gap-1 border border-zinc-200 rounded-lg p-1 bg-zinc-50 mb-4">
            <button
              type="button"
              onClick={() => handleRoleTabChange('staff')}
              className={`py-2 text-xs font-bold rounded-md transition-all focus:outline-none flex items-center justify-center gap-1.5 ${
                selectedRole === 'staff'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Caretaker Staff
            </button>
            <button
              type="button"
              onClick={() => handleRoleTabChange('admin')}
              className={`py-2 text-xs font-bold rounded-md transition-all focus:outline-none flex items-center justify-center gap-1.5 ${
                selectedRole === 'admin'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              Administrator
            </button>
          </div>

          {/* Offline Sandbox switcher banner */}
          {!isMockMode && (
            <div className="p-3 mb-4 rounded-lg bg-amber-50 border border-amber-100 text-amber-800 text-[11px] flex flex-col gap-2 font-medium leading-relaxed">
              <span>⚠️ <strong>Supabase Server Unreachable?</strong> If you are presenting offline or getting connection errors (e.g. <i>"failed to fetch"</i>), toggle to sandbox mode:</span>
              <button
                type="button"
                onClick={() => setMockMode(true)}
                className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-md font-bold transition-all text-[11px] shadow-sm"
              >
                Switch to Offline Sandbox Mode
              </button>
            </div>
          )}

          {/* Auth Failures */}
          {authError && (
            <div className="p-3 mb-4 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold">
              {authError}
            </div>
          )}

          {/* Form inputs */}
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input
              label="Work Email Address"
              type="email"
              placeholder="e.g. anitha@eldercare.org"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Access Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            {/* Hidden field for Zod validation payload */}
            <input type="hidden" {...register('role')} />

            <Button type="submit" isLoading={isSubmitting} className="w-full mt-2 py-2.5">
              Sign In to Workspace
            </Button>
          </form>

          {/* Demo Helper Autofill (Presentation hack - Always Visible for Evaluator ease) */}
          <div className="mt-6 pt-6 border-t border-zinc-100 flex flex-col gap-2">
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-center">Demo Presentation Shortcuts</p>
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={handleAutofillCaretaker}
                className="flex-1 py-1.5 px-3 border border-zinc-200 rounded-lg hover:border-teal-500 hover:bg-teal-50/20 text-[11px] font-bold text-zinc-700 transition-all focus:outline-none"
              >
                ⚡ Autofill Caretaker (Anitha)
              </button>
              <button
                type="button"
                onClick={handleAutofillAdmin}
                className="flex-1 py-1.5 px-3 border border-zinc-200 rounded-lg hover:border-teal-500 hover:bg-teal-50/20 text-[11px] font-bold text-zinc-700 transition-all focus:outline-none"
              >
                ⚡ Autofill Admin (Ramesh)
              </button>
            </div>
          </div>
        </Card>

        {/* Back Link */}
        <Link to="/" className="text-xs font-semibold text-zinc-500 hover:text-zinc-800 text-center">
          &larr; Back to Public Outreach Website
        </Link>
      </div>
    </div>
  );
};

export default Login;
