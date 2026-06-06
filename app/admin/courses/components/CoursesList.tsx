'use client';

import { useState } from 'react';
import { CourseUnion } from '../page';
import EditCourseModal from './editCourseModal';
import ViewCourseModal from './viewCourseModal';

interface ListProps {
  courses: CourseUnion[];
  refreshCourses: () => void;
}

export default function CoursesList({ courses, refreshCourses }: ListProps) {
  const [selected, setSelected] = useState<CourseUnion | null>(null);
  const [activeModal, setActiveModal] = useState<'edit' | 'view' | null>(null);

  const dropCourse = async (id: string, type: string) => {
    if (!confirm('Drop this record index permanently from the instance?')) return;
    try {
      const res = await fetch(`/api/courses/delete?id=${id}&model=${type}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) refreshCourses();
      else alert(data.message || 'Error occurred.');
    } catch (err) {
      console.error(err);
    }
  };

  const triggerModal = (course: CourseUnion, mode: 'edit' | 'view') => {
    setSelected(course);
    setActiveModal(mode);
  };

  if (courses.length === 0) {
    return (
      <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
        <p className="text-slate-500 text-sm font-medium">No system metrics matching query parameters.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div
            key={course._id}
            className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700 transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className={`text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-md ${
                  course.type === 'coding' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  course.type === 'english' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                  'bg-violet-500/10 text-violet-400 border border-violet-500/20'
                }`}>
                  {course.type}
                </span>

                {/* Inline operational panels */}
                <div className="flex gap-1">
                  <button
                    onClick={() => triggerModal(course, 'view')}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                  >
                    👁️
                  </button>
                  <button
                    onClick={() => triggerModal(course, 'edit')}
                    className="p-1.5 bg-slate-800 hover:bg-blue-900/40 text-blue-400 rounded-lg text-xs"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => dropCourse(course._id, course.type)}
                    className="p-1.5 bg-slate-800 hover:bg-red-900/40 text-red-400 rounded-lg text-xs"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* Check if name is language or title */}
              <h3 className="text-lg font-bold text-white group-hover:text-violet-400 transition-colors">
                {course.type === 'coding' ? course.language : course.title}
              </h3>

              <p className="text-slate-400 text-xs mt-2">
                Duration: <span className="text-slate-200 font-semibold">{course.duration}</span>
              </p>

              {/* Secondary meta detail lists indicators */}
              <div className="mt-3 flex flex-wrap gap-1 max-h-12 overflow-hidden">
                {course.topics?.slice(0, 3).map((topic, i) => (
                  <span key={i} className="text-[10px] bg-slate-950 px-2 py-0.5 rounded text-slate-400">
                    {topic}
                  </span>
                ))}
                {course.topics?.length > 3 && <span className="text-[10px] text-slate-600">+{course.topics.length - 3} more</span>}
              </div>
            </div>

            {/* Absolute pricing calculation grid box */}
            <div className="mt-5 pt-4 border-t border-slate-800/80 flex justify-between items-end">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Payable Rate</span>
                <span className="text-xl font-black text-emerald-400">₹{course.discountPrice}</span>
              </div>
              {course.actualPrice - course.discountPrice > 0 && (
                <div className="text-right">
                  <span className="text-[10px] bg-red-500/10 text-red-400 font-bold px-1.5 py-0.5 rounded">
                    ₹{course.actualPrice - course.discountPrice} saved
                  </span>
                  <span className="text-xs text-slate-500 line-through block mt-1">₹{course.actualPrice}</span>
                </div>
              )}
            </div>

          </div>
        ))}
      </div>

      {activeModal === 'edit' && selected && (
        <EditCourseModal course={selected} onClose={() => { setActiveModal(null); setSelected(null); }} onSuccess={refreshCourses} />
      )}

      {activeModal === 'view' && selected && (
        <ViewCourseModal course={selected} onClose={() => { setActiveModal(null); setSelected(null); }} />
      )}
    </>
  );
}