"use client";

import { useState, useEffect } from "react";

interface EditProps {
  open: boolean;
  onClose: () => void;
  studentData: any;
}

export default function EditStudents({ open, onClose, studentData }: EditProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    studentName: "",
    fatherName: "",
    mobileNumber: "",
    whatsappNumber: "",
    dob: "", // ─── UPDATED: SYNCED TO MODEL ARCHITECTURE ───
    gender: "",
    qualification: "",
    courseType: "",
    courseName: "",
    address: "",
    query: "",
    reason: "",
  });

  // Database updates data lifecycle syncing
  useEffect(() => {
    if (studentData && open) {
      setFormData({
        studentName: studentData.studentName || "",
        fatherName: studentData.fatherName || "",
        mobileNumber: studentData.mobile || "",
        whatsappNumber: studentData.whatsapp || "",
        dob: studentData.dob ? new Date(studentData.dob).toISOString().split("T")[0] : "",
        gender: studentData.gender || "",
        qualification: studentData.qualification || "",
        courseType: studentData.courseType || "coding",
        courseName: studentData.course || "",
        address: studentData.address || "",
        query: studentData.query || "",
        reason: studentData.whyDoYouWantThis || "",
      });
    }
  }, [studentData, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);

      // ─── STRICT DATABASE ARCHITECTURE MAPPER ───
      const payload = {
        id: studentData?._id,
        studentName: formData.studentName,
        fatherName: formData.fatherName,
        mobile: formData.mobileNumber,
        whatsapp: formData.whatsappNumber,
        dob: formData.dob,
        gender: formData.gender || undefined,
        qualification: formData.qualification,
        courseType: formData.courseType,
        course: formData.courseName,
        address: formData.address,
        query: formData.query,
        whyDoYouWantThis: formData.reason,
      };

      const res = await fetch(`/api/students/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        onClose();
      }
    } catch (err) {
      console.error("Failed to commit live registry updates:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* SOLID DARK BACKDROP */}
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* PURE CYBER BLACK MODAL WRAPPER */}
      <form 
        onSubmit={handleSubmit} 
        className="bg-slate-950 border border-slate-800 rounded-[28px] w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto relative z-10 shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)] flex flex-col justify-between scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent"
      >
        
        {/* HEADER PIPELINE BLOCK */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-900">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Modify Records Registry</h2>
            <p className="text-xs text-slate-500 mt-1 font-bold uppercase tracking-wider">Edit mode active • Overwriting live production log entries</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-slate-500 hover:text-slate-200 hover:bg-slate-900 rounded-full transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* INPUT GRID PARAMETERS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Student Name *</label>
            <input
              type="text"
              value={formData.studentName}
              onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(59,130,246,0.1)]"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Father's Name</label>
            <input
              type="text"
              value={formData.fatherName}
              onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(59,130,246,0.1)]"
            />
          </div>

          <div>
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Mobile Number *</label>
            <input
              type="tel"
              value={formData.mobileNumber}
              onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(59,130,246,0.1)]"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">WhatsApp Number</label>
            <input
              type="tel"
              value={formData.whatsappNumber}
              onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(59,130,246,0.1)]"
            />
          </div>

          <div>
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Date of Birth *</label>
            <input
              type="date"
              value={formData.dob}
              onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all [color-scheme:dark]"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Select Gender</label>
            <div className="relative">
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-300 text-sm outline-none transition-all appearance-none"
              >
                <option value="" className="bg-slate-950">Choose Option</option>
                <option value="Male" className="bg-slate-950">Male</option>
                <option value="Female" className="bg-slate-950">Female</option>
                <option value="Other" className="bg-slate-950">Other</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                <svg className="fill-current h-4 w-4" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5H7z"/></svg>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Qualification *</label>
            <div className="relative">
              <select
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-300 text-sm outline-none transition-all appearance-none"
                required
              >
                <option value="" className="bg-slate-950">Select current status</option>
                <option value="10th Pass" className="bg-slate-950">10th Pass</option>
                <option value="12th Pass" className="bg-slate-950">12th Pass</option>
                <option value="Graduate" className="bg-slate-950">Graduate</option>
                <option value="Post-Graduate" className="bg-slate-950">Post-Graduate</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                <svg className="fill-current h-4 w-4" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5H7z"/></svg>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Course Stream Type *</label>
            <div className="relative">
              <select
                value={formData.courseType}
                onChange={(e) => setFormData({ ...formData, courseType: e.target.value })}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-300 text-sm outline-none transition-all appearance-none"
                required
              >
                <option value="" className="bg-slate-950">Course Type</option>
                <option value="computer" className="bg-slate-950">Computer</option>
                <option value="english" className="bg-slate-950">English</option>
                <option value="coding" className="bg-slate-950">Coding</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                <svg className="fill-current h-4 w-4" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5H7z"/></svg>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Course Identity Name *</label>
            <input
              type="text"
              value={formData.courseName}
              onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-blue-400 font-bold text-sm outline-none transition-all placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(59,130,246,0.1)]"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Residential Address</label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all resize-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(59,130,246,0.1)]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Any Specific Queries?</label>
            <textarea
              rows={2}
              value={formData.query}
              onChange={(e) => setFormData({ ...formData, query: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all resize-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(59,130,246,0.1)]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Why do you want to pursue this course?</label>
            <textarea
              rows={2}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all resize-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(59,130,246,0.1)]"
            />
          </div>
        </div>

        {/* LIVE BLUE DATABASE COMMIT BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className={`mt-8 w-full py-4 rounded-xl font-black tracking-[0.15em] uppercase text-xs shadow-2xl active:scale-[0.99] transition-all border ${
            loading
              ? "bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed"
              : "bg-blue-600 border-blue-500 text-white hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)]"
          }`}
        >
          {loading ? "Updating changes..." : "Save Configured Changes"}
        </button>
      </form>
    </div>
  );
}