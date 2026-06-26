'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation'; // useRouter add kiya
import {
  LayoutDashboard,
  Images,
  BookOpen,
  ImageIcon,
  Star,
  LogOut,
  GraduationCap,
  X,
  Presentation,
  FileCheck,
} from 'lucide-react';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter(); // Router initialize kiya

  // Logout Function
  const handleLogout = () => {
    // 1. Cookies remove karein (admin name ki cookie)
    document.cookie = "admin=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    
    // 2. Local storage clear karein (agar wahan kuch save hai toh)
    localStorage.clear();

    // 3. Home page par redirect karein
    router.push('/');
    
    // Optional: Window reload karein state refresh ke liye
    // window.location.href = '/';
  };

  const menuItems = [
    { title: 'Hero Slider', href: '/admin/hero-slider', icon: Images },
    { title: 'Courses', href: '/admin/courses', icon: BookOpen },
    { title: 'Gallery', href: '/admin/gallery', icon: ImageIcon },
    { title: 'Testimonials', href: '/admin/testimonials', icon: Star },
    { title: 'Seminars', href: '/admin/Seminar', icon: Presentation },
    { title: 'LMC Cards & Certificates', href: '/admin/lmcAndCertificates', icon: FileCheck },
    
  ];

  return (
    <aside
      className={`
        fixed lg:static top-0 left-0 h-screen w-[280px] bg-black border-r border-slate-800 z-50 flex flex-col transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Mobile Close */}
      <div className="lg:hidden flex justify-end p-4">
        <button onClick={onClose} className="text-white cursor-pointer">
          <X size={24} />
        </button>
      </div>

      {/* Logo Wrapper */}
      <div className="px-6 py-5 border-b flex items-center justify-center bg-slate-950/20">
        <Link href="/admin" className="block transition-transform hover:scale-105">
          <Image
            src="/Aiellogos.png"
            alt="AIEL Institute Logo"
            width={140}
            height={60}
            className="object-contain"
            priority
          />
        </Link>
      </div>

      {/* Dashboard Card */}
      <div className="p-4">
        <Link
          href="/admin"
          onClick={onClose}
          className={`block rounded-2xl p-4 transition-all ${
            pathname === '/admin'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600'
              : 'bg-slate-800 hover:bg-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <LayoutDashboard size={24} className="text-white" />
            <div>
              <h3 className="font-semibold text-white">Dashboard</h3>
              <p className="text-xs text-slate-300">Overview & Analytics</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Students Segment */}
      <div className="p-4 pt-0">
        <Link
          href="/admin/students"
          onClick={onClose}
          className={`group block rounded-2xl p-4 transition-all duration-200 ${
            pathname === '/admin/students'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600'
              : 'bg-slate-800 hover:bg-gradient-to-r hover:from-violet-600 hover:to-indigo-600'
          }`}
        >
          <div className="flex items-center gap-3">
            <GraduationCap size={24} className="text-white" />
            <div>
              <h3 className="font-semibold text-white">Students</h3>
              <p className="text-xs text-slate-300">Joined and Pending Students</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Menu */}
      <div className="flex-1 overflow-y-auto px-4 py-2 scrollbar-none">
        <h4 className="text-xs uppercase text-slate-500 mb-3 px-2 font-bold tracking-wider">
          Website Management
        </h4>
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all font-medium text-sm ${
                  pathname === item.href
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/10'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={18} />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer / Logout Button Updated */}
      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={handleLogout} // Function call
          className="w-full flex items-center gap-3 p-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all font-semibold text-sm cursor-pointer group"
        >
          <LogOut size={18} className="group-hover:translate-x-1 transition-transform" />
          Logout
        </button>
      </div>
    </aside>
  );
}