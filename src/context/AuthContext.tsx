import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, UserRole } from '../types';
import { supabase } from '../lib/supabase';
import { mockDb } from '../lib/mockDb';
import { LoginInput } from '../utils/validation';

interface AuthContextType {
  user: Profile | null;
  session: any | null;
  loading: boolean;
  isMockMode: boolean;
  setMockMode: (val: boolean) => void;
  login: (credentials: LoginInput) => Promise<{ success: boolean; error: string | null }>;
  logout: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Handle Mock Mode settings (toggled via settings page)
  const [isMockMode, setMockModeState] = useState<boolean>(() => {
    const saved = localStorage.getItem('eldercare_mock_mode');
    return saved === null ? true : JSON.parse(saved); // Default to true for offline stability
  });

  const setMockMode = (val: boolean) => {
    localStorage.setItem('eldercare_mock_mode', JSON.stringify(val));
    setMockModeState(val);
    window.location.reload(); // Reload to refresh mock client configurations
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (isMockMode) {
          // Emulate session recovery from LocalStorage
          const savedSession = localStorage.getItem('eldercare_mock_session');
          if (savedSession) {
            const parsed = JSON.parse(savedSession);
            setUser(parsed);
            setSession({ user: parsed });
          }
        } else {
          // Recover active session from Supabase
          const { data: { session } } = await supabase.auth.getSession();
          setSession(session);
          if (session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();
            if (profile) {
              setUser(profile as Profile);
            }
          }
        }
      } catch (err) {
        console.error('Error recovering login session:', err);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Supabase auth subscription (ignored in mock mode)
    if (!isMockMode) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        setSession(session);
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          if (profile) setUser(profile as Profile);
        } else {
          setUser(null);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, [isMockMode]);

  const login = async (credentials: LoginInput): Promise<{ success: boolean; error: string | null }> => {
    setLoading(true);
    try {
      if (isMockMode) {
        // Query profiles table in mock local store
        const { data: profiles } = await mockDb.select<Profile>('profiles');
        const matched = profiles.find(
          (p) => p.email === credentials.email && p.role === credentials.role
        );

        if (!matched) {
          throw new Error(`Invalid credentials or role selection. Please verify.`);
        }

        // Mock logins automatically succeed
        setUser(matched);
        setSession({ user: matched });
        localStorage.setItem('eldercare_mock_session', JSON.stringify(matched));
        console.log(`[Auth Log] Mock Login Successful: ${matched.name} logged in as ${matched.role}`);
        return { success: true, error: null };
      } else {
        // Run real Supabase validation
        const { data, error } = await supabase.auth.signInWithPassword({
          email: credentials.email,
          password: credentials.password,
        });

        if (error) throw error;

        // Load profile role metadata
        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profileErr || !profile) {
          throw new Error('Associated staff profile record not found.');
        }

        if (profile.role !== credentials.role) {
          await supabase.auth.signOut();
          throw new Error(`Unauthorized role mismatch. Expected: ${credentials.role}`);
        }

        setUser(profile as Profile);
        setSession(data.session);
        console.log(`[Auth Log] Supabase Login Successful: ${profile.name} as ${profile.role}`);
        return { success: true, error: null };
      }
    } catch (err: any) {
      console.error('[Auth Error] Sign in failed:', err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isMockMode) {
        localStorage.removeItem('eldercare_mock_session');
        setUser(null);
        setSession(null);
      } else {
        await supabase.auth.signOut();
        setUser(null);
        setSession(null);
      }
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper method checking role authorizations
  const hasRole = (roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isMockMode,
        setMockMode,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be executed within an AuthProvider node.');
  }
  return context;
};
