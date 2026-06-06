'use client';

import { CourseUnion } from '../page';

interface ViewProps {
  course: CourseUnion;
  onClose: () => void;
}

export default function ViewCourseModal({ course, onClose }: ViewProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in duration-100">
        
        <div className="p-6 border-b border-slate-800 bg-slate-950/50">
          <span className="text-[9px] uppercase font-bold tracking-widest text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">
            System Identity Schema: {course.type}
          </span>
          <h2 className="text-xl font-extrabold text-white mt-1.5">
            {course.type === 'coding' ? course.language : course.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Asset Ref ID: {course._id}</p>
        </div>

        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          
          <div className="grid grid-cols-2 gap-2 text-xs border-b border-slate-800/50 pb-3">
            <div>
              <span className="text-slate-500 block">Duration Parameter</span>
              <span className="text-white font-medium">{course.duration}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Sort Priority Matrix</span>
              <span className="text-white font-medium">{course.sortOrder}</span>
            </div>
          </div>

          {/* Topics parsed list arrays rendering block */}
          <div>
            <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1.5">Syllabus Scope Array</h4>
            <div className="flex flex-wrap gap-1">
              {course.topics?.map((topic, idx) => (
                <span key={idx} className="text-xs bg-slate-950 border border-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {/* Specific model dynamic field displays mapping */}
          {course.type === 'coding' ? (
            <div>
              <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1.5">Capstones & Projects</h4>
              <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside bg-slate-950/40 p-3 rounded-xl border border-slate-800/40">
                {course.projects?.map((proj, idx) => <li key={idx}>{proj}</li>)}
                {course.projects?.length === 0 && <span className="text-slate-600 italic">No project units appended.</span>}
              </ul>
            </div>
          ) : (
            /* CRITICAL FIX: Render installments box ONLY if there are multiple milestone plans (> 1) */
            course.installments && course.installments.length > 1 && (
              <div>
                <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1.5">Installment Milestone Plan</h4>
                <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-xl border border-slate-800/40">
                  {course.installments.map((inst, idx) => (
                    <div key={idx} className="flex justify-between text-xs border-b border-slate-800/30 pb-1 last:border-0 last:pb-0">
                      <span className="text-slate-400">{inst.title}</span>
                      <span className="text-slate-200 font-bold">₹{inst.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {course.type === 'english' && (
            <div className="flex justify-between items-center text-xs bg-sky-950/10 border border-sky-900/30 text-sky-400 p-2.5 rounded-lg">
              <span>LMC Logistics Charge Assets</span>
              <span className="font-extrabold">₹{course.lmcCharge}</span>
            </div>
          )}

          {/* Unified Ledger Pricing Outputs Panel */}
          <div className="bg-slate-950 border border-slate-800/60 p-4 rounded-xl flex justify-between items-center shadow-inner">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-black block tracking-wider">Gross Base Price</span>
              <span className="text-sm text-slate-400 line-through">₹{course.actualPrice}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-emerald-500 uppercase font-black block tracking-wider">Net Store Clearance</span>
              <span className="text-2xl font-black text-emerald-400">₹{course.discountPrice}</span>
            </div>
          </div>

        </div>

        <div className="px-6 py-3.5 bg-slate-950/60 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold uppercase tracking-wider text-slate-300 rounded-xl transition-all"
          >
            Close Viewer
          </button>
        </div>

      </div>
    </div>
  );
}