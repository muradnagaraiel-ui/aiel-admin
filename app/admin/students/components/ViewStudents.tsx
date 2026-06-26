"use client";

interface ViewProps {
  open: boolean;
  onClose: () => void;
  studentData: any;
}

export default function ViewStudents({ open, onClose, studentData }: ViewProps) {
  if (!open) return null;

  // Safe Date Formatting Function for View Mode
  const formatBirthDate = (dateString: string) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    } catch {
      return "N/A";
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* SOLID DARK BACKDROP OVERLAY */}
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* PURE CYBER BLACK CARD CONTAINER */}
      <div className="bg-slate-950 border border-slate-800 rounded-[28px] w-full max-w-2xl p-8 relative z-10 shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)] max-h-[85vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        
        {/* HEADER PIPELINE HUD SECTION */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-900">
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider">Student Profile Information</h2>
            <p className="text-xs text-slate-500 mt-1 font-bold uppercase tracking-wider">Read-only master registry data preview mode</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full text-slate-500 hover:text-slate-200 hover:bg-slate-900 transition-all active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* DETAILS GRID LAYOUT (DARK MASTER EDITION) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          
          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Student Name</span>
            <span className="text-sm font-extrabold text-slate-100 tracking-wide">{studentData?.studentName || "N/A"}</span>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Father's Name</span>
            <span className="text-sm font-extrabold text-slate-100 tracking-wide">{studentData?.fatherName || "—"}</span>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Mobile Primary</span>
            <span className="text-sm font-mono font-bold text-slate-100 tracking-wide">{studentData?.mobile || "N/A"}</span>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">WhatsApp Number</span>
            <span className="text-sm font-mono font-bold text-slate-100 tracking-wide">{studentData?.whatsapp || "—"}</span>
          </div>

          {/* ─── NEW ADDITION: DATE OF BIRTH DATA CARD ─── */}
          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Date of Birth</span>
            <span className="text-sm font-semibold text-sky-400 tracking-wide">{formatBirthDate(studentData?.dob)}</span>
          </div>

          {/* ─── NEW ADDITION: GENDER DATA CARD ─── */}
          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Gender Spectrum</span>
            <span className="text-sm font-extrabold text-slate-100 tracking-wide">{studentData?.gender || "—"}</span>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Course Stream Classification</span>
            <span className="text-sm font-black text-violet-400 uppercase tracking-wider">{studentData?.courseType || "N/A"}</span>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Identity Course Name</span>
            <span className="text-sm font-bold text-emerald-400 tracking-wide">{studentData?.course || "N/A"}</span>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Qualification Status</span>
            <span className="text-sm font-extrabold text-slate-100 tracking-wide">{studentData?.qualification || "N/A"}</span>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Current Operational Status</span>
            <span className={`text-xs font-black uppercase tracking-widest ${
              studentData?.status === 'Joined' ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              {studentData?.status || "Pending"}
            </span>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80 sm:col-span-2">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Residential Address</span>
            <p className="text-slate-300 font-semibold leading-relaxed">{studentData?.address || "No address log filed."}</p>
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80 sm:col-span-2">
            <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Reason To Pursue This Course</span>
            <p className="text-slate-300 font-semibold leading-relaxed">{studentData?.whyDoYouWantThis || "No target purpose objective logs submitted."}</p>
          </div>

          {studentData?.query && (
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80 sm:col-span-2">
              <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">Specific Student Queries</span>
              <p className="text-slate-300 font-semibold leading-relaxed">{studentData.query}</p>
            </div>
          )}

          {studentData?.remarks && (
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/80 sm:col-span-2">
              <span className="text-slate-500 block font-black uppercase tracking-widest text-[10px] mb-1.5">System Auditor Remarks</span>
              <p className="text-rose-400 font-semibold leading-relaxed">{studentData.remarks}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}