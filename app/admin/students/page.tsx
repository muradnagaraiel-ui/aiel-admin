"use client";

import { useState } from "react";
import StudentsData from "./components/StudentsData";
import EnquiryModal from "@/components/EnquiryModal"; // Path adjusted perfectly
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Cookies from 'js-cookie'; 

export default function StudentsPage() {
  const [activeTab, setActiveTab] = useState<"Pending" | "Joined">("Pending");
  const [isAdmitModalOpen, setIsAdmitModalOpen] = useState(false);

     const router = useRouter();
  useEffect(() => {
    // 1. Check karein ki auth cookie available hai ya nahi
    const isAuthenticated = Cookies.get('aiel-admin-auth');
  
    // 2. Agar cookie nahi milti, to instantly home/login page ('/') par bounce karein
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* TOP CONTROL BAR (DARK SYSTEM EDITION) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-violet-800 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
          
          {/* Toggle Buttons Pipeline */}
          <div className="flex bg-slate-950/60 p-1.5 rounded-xl border border-slate-850 self-start">
            <button
              onClick={() => setActiveTab("Pending")}
              className={`px-5 py-2.5 rounded-lg text-xs font-black tracking-widest transition-all uppercase ${
                activeTab === "Pending"
                  ? "bg-violet-700 text-violet-200 border border-slate-800 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                  : "text-slate-500 hover:text-violet-300"
              }`}
            >
              Pending Enquiries
            </button>
            <button
              onClick={() => setActiveTab("Joined")}
              className={`px-5 py-2.5 rounded-lg text-xs font-black tracking-widest transition-all uppercase ${
                activeTab === "Joined"
                  ? "bg-violet-700 text-violet-200 border border-slate-800 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                  : "text-slate-500 hover:text-violet-300"
              }`}
            >
              Joined Students
            </button>
          </div>

          {/* Admit Student Neon Action Button */}
          <button
            onClick={() => setIsAdmitModalOpen(true)}
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-black tracking-[0.15em] uppercase shadow-[0_0_25px_rgba(124,58,237,0.3)] hover:shadow-[0_0_30px_rgba(124,58,237,0.5)] active:scale-95 transition-all flex items-center justify-center gap-2 border border-violet-500/30"
          >
            <svg className="w-4 h-4 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Admit Student
          </button>
        </div>

        {/* DATA TABLE WRAPPER CONTAINER */}
        {/* Note: Make sure to style table inside StudentsData component with dark slate elements too! */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
          <StudentsData statusFilter={activeTab} />
        </div>

        {/* ADMIT NEW STUDENT MODAL INSTANCE */}
        {isAdmitModalOpen && (
          <EnquiryModal
            open={isAdmitModalOpen}
            onClose={() => setIsAdmitModalOpen(false)}
            mode="create"
            prefill={null}
          />
        )}
      </div>
    </div>
  );
}