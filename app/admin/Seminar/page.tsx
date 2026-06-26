"use client";

import { useState, useEffect } from "react";
import CreateSeminar from "./components/CreateSeminar";
import CardList from "./components/CardList";
import DetailsForm from "./components/DetailsForm";
import { Plus, ListFilter, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie'; 

export default function SeminarPage() {
  const [activeTab, setActiveTab] = useState<"list" | "create" | "details">("list");
  const [selectedSeminarId, setSelectedSeminarId] = useState<string | null>(null);
  const [seminars, setSeminars] = useState([]);
  const [shiftFilter, setShiftFilter] = useState<string>("All");
  const [loadingList, setLoadingList] = useState(true);
  const [toastError, setToastError] = useState<string | null>(null);

  const router = useRouter();

  // 1. Session Auth Protection Gate
  useEffect(() => {
    const isAuthenticated = Cookies.get('aiel-admin-auth');
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [router]);

  // Auto-dismiss custom toast error
  useEffect(() => {
    if (toastError) {
      const timer = setTimeout(() => setToastError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastError]);

  // 2. Data Fetcher Engine
  const fetchSeminars = async () => {
    try {
      setLoadingList(true);
      const res = await fetch("/api/seminars");
      const data = await res.json();
      if (data.success) {
        setSeminars(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch seminars", err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchSeminars();
  }, []);

  // Secure click handler to pass absolute ID context
  const handleOpenDetails = (id: string) => {
    if (!id) {
      setToastError("Invalid Seminar Identifier!");
      return;
    }
    setSelectedSeminarId(id);
    setActiveTab("details");
  };

  return (
    <div className="p-6 min-h-screen bg-[#030712] text-slate-100 relative overflow-hidden">
      
      {/* ─── TOAST NOTIFICATION ─── */}
      {toastError && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-red-500 text-white px-5 py-3.5 rounded-2xl shadow-xl shadow-red-950/20 border border-red-400/20 animate-bounce">
          <AlertCircle size={18} />
          <span className="text-xs font-bold tracking-wide">{toastError}</span>
        </div>
      )}

      {/* ─── BACKGROUND AMBIENT GLOW EFFECTS ─── */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] rounded-full bg-blue-600/5 blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* ─── DYNAMIC UPPER HEADER ACTION BAR ─── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b border-white/5 pb-6">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Seminar <span className="bg-gradient-to-r from-blue-400 to-violet-500 bg-clip-text text-transparent">Management</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1 font-medium">
              Manage AIEL seminar batches and student evaluations.
            </p>
          </div>
          
          {activeTab !== "details" && (
            <button
              onClick={() => setActiveTab(activeTab === "list" ? "create" : "list")}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold tracking-wide uppercase transition-all duration-300 shadow-lg shadow-blue-950/40 active:scale-[0.98] border border-white/10"
            >
              {activeTab === "list" ? (
                <>
                  <Plus size={16} strokeWidth={2.5} /> Create New Batch
                </>
              ) : (
                <>
                  <ListFilter size={16} strokeWidth={2.5} /> View All Batches
                </>
              )}
            </button>
          )}
        </div>

        {/* ─── CONDITIONAL INTERFACE RENDERING BLOCKS ─── */}
        <div className="w-full">
          {activeTab === "list" && (
            loadingList ? (
              <div className="flex flex-col items-center justify-center py-24 space-y-4">
                <div className="w-8 h-8 border-2 border-t-blue-500 border-white/10 rounded-full animate-spin" />
                <div className="text-slate-400 font-medium text-sm tracking-wide">
                  Loading Scheduled Batches...
                </div>
              </div>
            ) : (
              <div className="bg-[#090f30]/40 border border-white/5 rounded-3xl p-6 backdrop-blur-md shadow-2xl">
                <CardList 
                  seminars={seminars} 
                  onSelect={handleOpenDetails} 
                  shiftFilter={shiftFilter} 
                  setShiftFilter={setShiftFilter} 
                />
              </div>
            )
          )}
          
          {activeTab === "create" && (
            <div className="bg-[#090f30]/40 border border-white/5 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              <CreateSeminar onScheduleSuccess={() => { fetchSeminars(); setActiveTab("list"); }} />
            </div>
          )}
          
          {activeTab === "details" && selectedSeminarId && (
            <div className="bg-[#090f30]/40 border border-white/5 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              <DetailsForm 
                seminarId={selectedSeminarId} 
                onBack={() => { 
                  setSelectedSeminarId(null); 
                  fetchSeminars(); 
                  setActiveTab("list"); 
                }} 
              />
            </div>
          )}
        </div>

      </div>
    </div>
  );
}