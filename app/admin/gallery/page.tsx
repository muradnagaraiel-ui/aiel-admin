'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { Plus, Trash2, X, Image as ImageIcon, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie'; // Isko page ke top par import kar lein

// Toast Types Definition
type ToastType = 'success' | 'error' | 'loading';
interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface GalleryItem {
  _id: string;
  slogan: string;
  imageUrl: string;
}

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // States for new entry Form
  const [slogan, setSlogan] = useState('');
  const [image, setImage] = useState<File | null>(null);

  // State to track which item is being custom confirmed for deletion
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // --- LOCAL CUSTOM TOAST SYSTEM STATE ---
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

   const router = useRouter();
useEffect(() => {
  // 1. Check karein ki auth cookie available hai ya nahi
  const isAuthenticated = Cookies.get('aiel-admin-auth');

  // 2. Agar cookie nahi milti, to instantly home/login page ('/') par bounce karein
  if (!isAuthenticated) {
    router.push('/');
  }
}, [router]);

  const triggerToast = useCallback((type: ToastType, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    
    setToasts((prev) => {
      if (type !== 'loading') {
        return [...prev.filter(t => t.type !== 'loading'), { id, type, message }];
      }
      return [...prev, { id, type, message }];
    });

    if (type !== 'loading') {
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    }
    return id;
  }, [dismissToast]);
  // ----------------------------------------

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/gallery/get');
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.data || []);
    } catch (error) {
      console.error(error);
      triggerToast('error', 'Gallery items load karne mein dikkat aayi!');
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleAdd = async () => {
    if (!slogan || !image) {
      triggerToast('error', 'Slogan aur Image dono zaroori hain!');
      return;
    }

    try {
      setLoading(true);
      triggerToast('loading', 'Media upload ho raha hai...');

      const formData = new FormData();
      formData.append('slogan', slogan);
      formData.append('image', image);

      const res = await fetch('/api/gallery/create', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      triggerToast('success', 'Gallery item successfully saved! ✨');
      setOpen(false);
      setSlogan('');
      setImage(null);
      fetchGallery();
    } catch (error: any) {
      console.error(error);
      triggerToast('error', error?.message || 'Upload fail ho gaya.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(null); // Close the confirmation context
      triggerToast('loading', 'Media ko remove kiya ja raha hai...');

      const res = await fetch('/api/gallery/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      triggerToast('success', 'Item pipeline se delete ho gaya.');
      fetchGallery();
    } catch (error) {
      console.error(error);
      triggerToast('error', 'Item delete karne mein dikkat aayi.');
    }
  };

  return (
    <div className="space-y-6 relative">
      
      {/* ─── FIXED TOP-RIGHT TOAST CONTAINER ─── */}
      <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-4 p-4 rounded-2xl border backdrop-blur-md shadow-2xl transition-all duration-300 ${
              toast.type === 'success'
                ? 'bg-slate-950/90 border-emerald-500/30 text-emerald-400'
                : toast.type === 'error'
                ? 'bg-slate-950/90 border-rose-500/30 text-rose-400'
                : 'bg-slate-950/90 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              {toast.type === 'success' && <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />}
              {toast.type === 'error' && <AlertCircle size={18} className="shrink-0 text-rose-400" />}
              {toast.type === 'loading' && <Loader2 size={18} className="shrink-0 text-violet-400 animate-spin" />}
              <p className="text-xs font-bold tracking-wide text-slate-200">{toast.message}</p>
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-500 hover:text-slate-300 transition-colors shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* ─── HEADER SECTION ─── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Campus Gallery</h1>
          <p className="text-slate-400 mt-1 text-sm">
            Manage your institution's visual memories and event slogans.
          </p>
        </div>

        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 px-5 py-3 rounded-2xl text-white font-bold transition-all active:scale-95 shadow-lg shadow-emerald-900/20"
        >
          <Plus size={20} />
          Upload to Gallery
        </button>
      </div>

      {/* ─── GALLERY CARDS GRID ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item._id}
            className="group bg-slate-900 border border-slate-800 rounded-[24px] overflow-hidden hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="relative h-64 w-full overflow-hidden">
              <Image
                src={item.imageUrl}
                alt={item.slogan}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-slate-100 font-bold leading-tight">{item.slogan}</h3>
              </div>

              {/* Inline Toggle UI between standard Button and Confirm State */}
              {deletingId === item._id ? (
                <div className="mt-5 grid grid-cols-2 gap-2 bg-slate-950/60 p-1.5 rounded-xl border border-rose-500/20">
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="bg-rose-600 text-white py-2.5 rounded-lg font-black text-[10px] uppercase tracking-widest transition-colors hover:bg-rose-700"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setDeletingId(null)}
                    className="bg-slate-800 text-slate-300 py-2.5 rounded-lg font-bold text-[10px] uppercase tracking-widest transition-colors hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setDeletingId(item._id)}
                  className="mt-5 w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-red-600/20 hover:text-red-400 py-3 rounded-xl text-slate-400 font-bold text-xs uppercase tracking-widest transition-all"
                >
                  <Trash2 size={14} />
                  Remove Media
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ─── EMPTY STATE UI ─── */}
      {items.length === 0 && (
        <div className="bg-slate-900/50 border-2 border-dashed border-slate-800 rounded-[32px] p-20 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 mb-4">
            <ImageIcon className="text-slate-500" size={32} />
          </div>
          <h3 className="text-white text-xl font-bold">Gallery is Empty</h3>
          <p className="text-slate-500 mt-2 max-w-xs mx-auto">
            Aapne abhi tak koi photos upload nahi ki hain. Shuruat karne ke liye button par click karein.
          </p>
        </div>
      )}

      {/* ─── UPLOAD FORM MODAL ─── */}
      {open && (
        <>
          <div onClick={() => setOpen(false)} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-[32px] p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-white">New Gallery Item</h2>
                <button onClick={() => setOpen(false)} className="p-2 hover:bg-slate-900 rounded-full text-slate-400">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">
                    Event Slogan / Title
                  </label>
                  <input
                    type="text"
                    value={slogan}
                    onChange={(e) => setSlogan(e.target.value)}
                    placeholder="Annual Cultural Fest 2024"
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">
                    Visual Media
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files?.[0] || null)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-emerald-500 file:text-white hover:file:bg-emerald-600 cursor-pointer"
                  />
                </div>

                <button
                  onClick={handleAdd}
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 py-4 rounded-2xl text-white font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-emerald-900/20"
                >
                  {loading ? 'Processing Upload...' : 'Commit to Gallery'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}