'use client';

import { Menu } from 'lucide-react';

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({
  onMenuClick,
}: NavbarProps) {
  return (
    <header className="h-16 lg:h-20 border-b border-slate-800 bg-slate-950 px-4 lg:px-8 flex items-center justify-between">
      
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-white"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-lg lg:text-2xl font-bold text-white">
            Admin Panel
          </h2>

          <p className="hidden md:block text-sm text-slate-400">
            AIEL Coaching Management
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-violet-600" />

        <div className="hidden sm:block">
          <h4 className="text-white font-medium">
            Administrator
          </h4>

          <p className="text-xs text-slate-400">
            Super Admin
          </p>
        </div>
      </div>
    </header>
  );
}