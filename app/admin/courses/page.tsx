'use client';

import { useState, useEffect } from 'react';
import CoursesList from './components/CoursesList';
import AddCourseModal from './components/addCourseModal';

export type CourseType = 'computer' | 'english' | 'coding';

export interface BaseCourse {
  _id: string;
  type: CourseType;
  duration: string;
  actualPrice: number;
  discountPrice: number;
  topics: string[];
  imageUrl?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
}

// Model variants typed precisely
export interface ComputerCourseType extends BaseCourse {
  type: 'computer';
  title: string;
  installments: { title: string; amount: number }[];
}

export interface EnglishCourseType extends BaseCourse {
  type: 'english';
  title: string;
  lmcCharge: number;
  installments: { title: string; amount: number }[];
}

export interface CodingCourseType extends BaseCourse {
  type: 'coding';
  language: string;
  projects: string[];
}

export type CourseUnion = ComputerCourseType | EnglishCourseType | CodingCourseType;

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<CourseUnion[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAllCourses = async () => {
    try {
      setLoading(true);
      // Backend controller ko unified data arrays respond karne chahiye
      const res = await fetch('/api/courses');
      const data = await res.json();
      if (data.success) {
        setCourses(data.data);
      }
    } catch (err) {
      console.error("Error pulling course collections:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllCourses();
  }, []);

  const filteredCourses = activeTab === 'all'
    ? courses
    : courses.filter((c) => c.type === activeTab);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10 selection:bg-violet-500/30">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-slate-800/60">
          <div>
            <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
              Academic Hub Control
            </h1>
            <p className="text-slate-400 text-sm mt-1">Configure installments, prices, languages, and items.</p>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-violet-600/20 text-sm transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-95"
          >
            <span className="text-base">＋</span> Add New Course
          </button>
        </div>

        {/* Top Center Tabs Segment Control */}
        <div className="flex justify-center my-8">
          <div className="bg-slate-900 border border-slate-800/80 p-1.5 rounded-2xl flex gap-1.5 shadow-xl">
            {['all', 'computer', 'english', 'coding'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-bold transition-all duration-200 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-black/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Render Grid Wrapper */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-9 w-9 border-t-2 border-b-2 border-violet-500" />
          </div>
        ) : (
          <CoursesList courses={filteredCourses} refreshCourses={fetchAllCourses} />
        )}
      </div>

      {/* Embedded Component Overlays */}
      {isAddOpen && (
        <AddCourseModal onClose={() => setIsAddOpen(false)} onSuccess={fetchAllCourses} />
      )}
    </div>
  );
}