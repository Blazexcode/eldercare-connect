import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export const DashboardShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-50">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Panel Content Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <Navbar />

        {/* Dynamic Outlet Main Body */}
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in bg-zinc-50/50">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
};
export default DashboardShell;
