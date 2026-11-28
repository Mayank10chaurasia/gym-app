import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function TrainerLayout() {
  return (
    <div className="flex h-screen bg-[#111317] text-[#F5F5F5] font-inter">
      <Sidebar role="TRAINER" />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 bg-[#111317]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
