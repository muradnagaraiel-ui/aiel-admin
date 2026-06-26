'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Trash2, X } from 'lucide-react';
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie'; 

interface HeroSlide {
  _id: string;
  name: string;
  imageUrl: string;
}

export default function HeroSliderPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);

  const [name, setName] = useState('');
  const [image, setImage] = useState<File | null>(null);

     const router = useRouter();
  useEffect(() => {
    // 1. Check karein ki auth cookie available hai ya nahi
    const isAuthenticated = Cookies.get('aiel-admin-auth');
  
    // 2. Agar cookie nahi milti, to instantly home/login page ('/') par bounce karein
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [router]);

const fetchSlides = async () => {
  try {
    const res = await fetch('/api/hero-slider/get');

    if (!res.ok) return;

    const data = await res.json();

    setSlides(data.data || []);
  } catch (error) {
    console.error(error);
  }
};

  useEffect(() => {
    fetchSlides();
  }, []);

const handleAdd = async () => {
  if (!name || !image) {
    alert('Please enter name and select image');
    return;
  }

  try {
    setLoading(true);

    const formData = new FormData();

    formData.append('name', name);
    formData.append('image', image);

    const res = await fetch(
      '/api/hero-slider/create',
      {
        method: 'POST',
        body: formData,
      }
    );

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.message);
    }

    setOpen(false);
    setName('');
    setImage(null);

    fetchSlides();
  } catch (error) {
    console.error(error);
    alert('Failed to add image');
  } finally {
    setLoading(false);
  }
};

  const handleDelete = async (id: string) => {
  const confirmDelete = window.confirm(
    'Delete this slider image?'
  );

  if (!confirmDelete) return;

  try {
    const res = await fetch(
      '/api/hero-slider/delete',
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
        }),
      }
    );

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.message);
    }

    fetchSlides();
  } catch (error) {
    console.error(error);
    alert('Failed to delete image');
  }
};

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Hero Slider
          </h1>

          <p className="text-slate-400 mt-1">
            Manage homepage slider images
          </p>
        </div>

        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 px-5 py-3 rounded-xl text-white"
        >
          <Plus size={18} />
          Add Image
        </button>
      </div>

      {/* Cards */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {slides.map((slide) => (
          <div
            key={slide._id}
            className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
          >
            <div className="relative h-56 w-full">
              <Image
                src={slide.imageUrl}
                alt={slide.name}
                fill
                className="object-cover"
              />
            </div>

            <div className="p-4">
              <h3 className="text-white font-semibold">
                {slide.name}
              </h3>

              <button
                onClick={() =>
                  handleDelete(slide._id)
                }
                className="mt-4 w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 py-2 rounded-xl text-white"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}

      {slides.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <h3 className="text-white text-xl">
            No Slider Images Found
          </h3>

          <p className="text-slate-400 mt-2">
            Add your first hero slider image.
          </p>
        </div>
      )}

      {/* Modal */}

      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/60 z-40"
          />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">
                  Add Slider Image
                </h2>

                <button
                  onClick={() => setOpen(false)}
                >
                  <X className="text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">
                    Image Name
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    placeholder="English Speaking Banner"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-300 mb-2">
                    Upload Image
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setImage(
                        e.target.files?.[0] || null
                      )
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white"
                  />
                </div>

                <button
                  onClick={handleAdd}
                  disabled={loading}
                  className="w-full bg-violet-600 hover:bg-violet-700 py-3 rounded-xl text-white font-medium"
                >
                  {loading
                    ? 'Uploading...'
                    : 'Add Image'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}