import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

export default function TrainerLayout() {
  return (
    <div className="flex h-screen bg-[#111317] text-[#F5F5F5] font-inter">
      <Sidebar role="TRAINER" />
      <div className="flex min-w-0 flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="min-w-0 flex-1 overflow-y-auto p-2 sm:p-4 bg-[#111317]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
