'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie'; 
import { Star, Shield, Trash2, CheckCircle2, XCircle, Loader2, AlertCircle, Eye, EyeOff, MessageSquare } from 'lucide-react';

interface AdminTestimonial {
  _id: string;
  name: string;
  profileImage: string;
  rating: number;
  feedback: string;
  isActive: boolean;
  createdAt: string;
}

interface ToastState {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null); // Tracking current processing item

  // Custom Inline Toast State
  const [toast, setToast] = useState<ToastState>({
    show: false,
    message: '',
    type: 'success'
  });

     const router = useRouter();
  useEffect(() => {
    // 1. Check karein ki auth cookie available hai ya nahi
    const isAuthenticated = Cookies.get('aiel-admin-auth');
  
    // 2. Agar cookie nahi milti, to instantly home/login page ('/') par bounce karein
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [router]);

  // Helper trigger function for Toast Notification
  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  // 1. Fetch ALL testimonials for Admin Control Panel
  const fetchAllData = async () => {
    try {
      const res = await fetch('/api/testimonial/admin-get');
      const result = await res.json();
      if (res.ok && result.success) {
        setTestimonials(result.data);
      } else {
        triggerToast(result.message || 'Failed to fetch testimonial records.', 'error');
      }
    } catch (err) {
      console.error(err);
      triggerToast('Network pipeline failure while retrieving content.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // 2. Toggle Status Trigger API Call
  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    setActionId(id);
    try {
      const res = await fetch('/api/testimonial/toggle', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !currentStatus }),
      });
      const result = await res.json();

      if (res.ok && result.success) {
        // Optimistic local state patch updating item mapping instances
        setTestimonials((prev) =>
          prev.map((item) => (item._id === id ? { ...item, isActive: !currentStatus } : item))
        );
        triggerToast(`Testimonial visibility status updated successfully!`, 'success');
      } else {
        triggerToast(result.message || 'Failed to update visibility.', 'error');
      }
    } catch (err) {
      triggerToast('Server transmission failure during execution.', 'error');
    } finally {
      setActionId(null);
    }
  };

  // 3. Delete Document Trigger API Call
  const handleDelete = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to permanently delete this testimonial entry?')) return;
    setActionId(id);
    try {
      const res = await fetch('/api/testimonial/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const result = await res.json();

      if (res.ok && result.success) {
        setTestimonials((prev) => prev.filter((item) => item._id !== id));
        triggerToast('Testimonial record permanently erased from system.', 'success');
      } else {
        triggerToast(result.message || 'Deletion pipeline rejected requests.', 'error');
      }
    } catch (err) {
      triggerToast('Failed to process secure record deletion routing.', 'error');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 antialiased selection:bg-red-500/20 selection:text-red-400 relative overflow-hidden">
      
      {/* Background Cyber Glow Gradients */}
      <div className="absolute top-[-10%] left-[-10%] -z-10 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[160px]" />
      <div className="absolute bottom-[-10%] right-[-10%] -z-10 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[160px]" />

      {/* ─── CUSTOM TOAST COMPONENT ELEMENT LAYER ─── */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-slate-900 border text-sm font-semibold shadow-[0_0_30px_rgba(0,0,0,0.6)] backdrop-blur-md max-w-md w-full sm:w-auto"
            style={{
              borderColor: toast.type === 'success' ? '#a78bfa' : '#ef4444' // Violet if success, Red if error
            }}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 size={18} className="text-violet-400 flex-shrink-0 animate-pulse" />
            ) : (
              <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
            )}
            <span className={toast.type === 'success' ? 'text-violet-200' : 'text-red-200'}>
              {toast.message}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* ─── CONTROL HEADER TERMINAL ─── */}
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-400 font-bold text-[10px] uppercase tracking-widest">
              <Shield size={12} /> Root Security Terminal
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
              Manage <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-violet-500">Testimonials</span>
            </h1>
            <p className="text-slate-400 text-xs font-normal">Moderate client review data layers and system feeds.</p>
          </div>
          
          <div className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
            <MessageSquare size={18} />
          </div>
        </div>

        {/* ─── DATA RENDERING LAB GRID ─── */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="animate-spin text-violet-500 shadow-sm" size={36} />
          </div>
        ) : testimonials.length === 0 ? (
          <div className="text-center py-24 text-slate-500 text-sm bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
            No testimonials found inside systems.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((card) => (
              <motion.div
                key={card._id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-6 rounded-[24px] bg-slate-900/60 border backdrop-blur-sm transition-all duration-300 flex flex-col justify-between relative group shadow-lg ${
                  card.isActive 
                    ? 'border-violet-500/20 hover:border-violet-500/40 hover:shadow-violet-500/5' 
                    : 'border-red-500/20 hover:border-red-500/40 hover:shadow-red-500/5'
                }`}
              >
                {/* Active Indicator Badge Node */}
                <div className="absolute top-4 right-4 z-10">
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    card.isActive 
                      ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20' 
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {card.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div>
                  {/* Top Block: Profile Cluster Row */}
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden flex-shrink-0">
                      <img src={card.profileImage} alt={card.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="space-y-0.5">
                      <h3 className="font-black text-white text-base tracking-tight truncate max-w-[140px]">
                        {card.name}
                      </h3>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, index) => (
                          <Star
                            key={index}
                            size={12}
                            className={index < card.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-700'}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Mid Block: Message content */}
                  <p className="mt-5 text-slate-400 text-xs font-normal leading-relaxed line-clamp-4 min-h-[72px]">
                    "{card.feedback}"
                  </p>
                </div>

                {/* Bottom Block: Control System Functional Buttons */}
                <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-slate-800/60">
                  
                  {/* Toggle Active Controls */}
                  <button
                    disabled={actionId === card._id}
                    onClick={() => handleToggleActive(card._id, card.isActive)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all border active:scale-95 cursor-pointer disabled:opacity-40 ${
                      card.isActive
                        ? 'bg-red-500/5 border-red-500/20 text-red-400 hover:bg-red-500/10'
                        : 'bg-violet-500/5 border-violet-500/20 text-violet-400 hover:bg-violet-500/10'
                    }`}
                  >
                    {actionId === card._id ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : card.isActive ? (
                      <>
                        <EyeOff size={13} />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <Eye size={13} />
                        Activate
                      </>
                    )}
                  </button>

                  {/* Destructive Deletion Controls */}
                  <button
                    disabled={actionId === card._id}
                    onClick={() => handleDelete(card._id)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-slate-950 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/5 transition-all active:scale-95 cursor-pointer disabled:opacity-40"
                  >
                    {actionId === card._id ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <>
                        <Trash2 size={13} />
                        Delete
                      </>
                    )}
                  </button>

                </div>

              </motion.div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}