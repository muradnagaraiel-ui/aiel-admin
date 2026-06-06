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
    enquiryDate: "",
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
    if (studentData) {
      setFormData({
        studentName: studentData.studentName || "",
        fatherName: studentData.fatherName || "",
        mobileNumber: studentData.mobile || "",
        whatsappNumber: studentData.whatsapp || "",
        enquiryDate: studentData.dob ? new Date(studentData.dob).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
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
      const res = await fetch(`/api/students/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: studentData?._id, ...formData }),
      });
      const data = await res.json();
      if (data.success) {
        onClose();
      }
    } catch (err) {
      console.error(err);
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