import React from 'react';
import { Database, ShieldCheck, SunMoon, RefreshCw, Download, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockDb } from '../../lib/mockDb';

export const Navbar: React.FC = () => {
  const { isMockMode, setMockMode } = useAuth();
  const [resetting, setResetting] = React.useState(false);
  const [darkMode, setDarkMode] = React.useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  React.useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
    }
  }, [darkMode]);

  const handleExport = () => {
    const data: Record<string, any> = {};
    const tables = [
      'profiles', 'residents', 'medicines', 'medicine_schedules',
      'medicine_logs', 'meals', 'care_logs', 'announcements',
      'volunteers', 'contact_messages', 'survey_responses'
    ];
    tables.forEach(t => {
      const raw = localStorage.getItem(`eldercare_${t}`);
      if (raw) data[t] = JSON.parse(raw);
    });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `eldercare_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        Object.keys(parsed).forEach((k) => {
          localStorage.setItem(`eldercare_${k}`, JSON.stringify(parsed[k]));
        });
        alert('Backup snapshot restored successfully! Reloading...');
        window.location.reload();
      } catch (err) {
        alert('Failed to parse backup file. Please upload a valid JSON snapshot.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = async () => {
    if (confirm('Are you sure you want to restore the default seed data? This will clear all changes.')) {
      setResetting(true);
      await mockDb.resetDatabase();
      setTimeout(() => {
        setResetting(false);
        window.location.reload();
      }, 1000);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-zinc-100 px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <h2 className="text-base font-bold text-zinc-900">ElderCare Connect Dashboard</h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Mock/Live Environment Toggle */}
        <div className="flex items-center gap-2 border border-zinc-200 rounded-lg p-1 bg-zinc-50">
          <button
            onClick={() => setMockMode(true)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all focus:outline-none ${
              isMockMode
                ? 'bg-amber-100 text-amber-800'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Sandbox (Mock)
          </button>
          <button
            onClick={() => setMockMode(false)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all focus:outline-none ${
              !isMockMode
                ? 'bg-teal-100 text-teal-800'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Live Supabase
          </button>
        </div>

        {/* Restore Seeds Button (Mock mode only) */}
        {isMockMode && (
          <button
            onClick={handleReset}
            disabled={resetting}
            title="Restore default database seed data"
            className="p-2 border border-zinc-200 rounded-lg text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 transition-colors focus:outline-none flex items-center gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
            <span className="text-xs font-semibold hidden sm:inline">Reset Seeds</span>
          </button>
        )}

        {/* Dark Mode Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          title="Toggle UI Dark/Light Theme"
          className="p-2 border border-zinc-200 rounded-lg text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 transition-colors focus:outline-none flex items-center justify-center"
        >
          <SunMoon className="w-4 h-4 text-teal-600" />
        </button>

        {/* Backup Export/Import Buttons (Mock mode only) */}
        {isMockMode && (
          <>
            <button
              onClick={handleExport}
              title="Export Sandbox snapshot to JSON"
              className="p-2 border border-zinc-200 rounded-lg text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 transition-colors focus:outline-none flex items-center justify-center"
            >
              <Download className="w-4 h-4 text-teal-600" />
            </button>
            <label
              title="Import Sandbox snapshot from JSON"
              className="p-2 border border-zinc-200 rounded-lg text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 transition-colors focus:outline-none flex items-center justify-center cursor-pointer"
            >
              <Upload className="w-4 h-4 text-teal-600" />
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </>
        )}
      </div>
    </header>
  );
};
export default Navbar;
