'use client';

import { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  mode?: 'create' | 'edit' | 'view'; // Smart control flag
  studentData?: any | null; // Database record for editing or viewing
  prefill?: {
    type: 'computer' | 'english' | 'coding' | string;
    courseName: string;
  } | null;
}

export default function EnquiryModal({ open, onClose, mode = 'create', studentData = null, prefill = null }: Props) {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; msg: string; status: 'success' | 'error' }>({
    show: false,
    msg: '',
    status: 'success'
  });

  // Master Form Data Architecture
  const [formData, setFormData] = useState({
    studentName: '',
    fatherName: '',
    mobileNumber: '',
    whatsappNumber: '',
    dob: '', // ─── CHROMIUM COMPATIBLE DOB STATE (YYYY-MM-DD) ───
    gender: '',
    qualification: '',
    courseType: '',
    courseName: '',
    address: '',
    query: '',
    reason: '',
  });

  const showToast = (msg: string, status: 'success' | 'error') => {
    setToast({ show: true, msg, status });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  // Lifecycle Sync Effect: Handles regular prefill, view mode, and edit data loading
  useEffect(() => {
    if (open) {
      if ((mode === 'edit' || mode === 'view') && studentData) {
        // Mapping Mongoose fields back to frontend state architecture
        setFormData({
          studentName: studentData.studentName || '',
          fatherName: studentData.fatherName || '',
          mobileNumber: studentData.mobile || '',
          whatsappNumber: studentData.whatsapp || '',
          dob: studentData.dob ? new Date(studentData.dob).toISOString().split('T')[0] : '', // Safe format mapping
          gender: studentData.gender || '',
          qualification: studentData.qualification || '',
          courseType: studentData.courseType || '',
          courseName: studentData.course || '',
          address: studentData.address || '',
          query: studentData.query || '',
          reason: studentData.whyDoYouWantThis || '',
        });
      } else if (prefill) {
        // Regular user clicking 'Enroll' on course landing blocks
        setFormData((prev) => ({
          ...prev,
          studentName: '',
          fatherName: '',
          mobileNumber: '',
          whatsappNumber: '',
          dob: '',
          gender: '',
          qualification: '',
          courseType: prefill.type,
          courseName: prefill.courseName,
          address: '',
          query: '',
          reason: '',
        }));
      } else {
        // Normal Fresh Create state structure
        setFormData({
          studentName: '',
          fatherName: '',
          mobileNumber: '',
          whatsappNumber: '',
          dob: '',
          gender: '',
          qualification: '',
          courseType: '',
          courseName: '',
          address: '',
          query: '',
          reason: '',
        });
      }
    }
  }, [open, mode, studentData, prefill]);

  if (!open) return null;

  // View mode disabled control helper
  const isReadOnly = mode === 'view';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return; 

    // Validation matching backend strict rule (dob added here)
    if (!formData.studentName || !formData.mobileNumber || !formData.courseName || !formData.courseType || !formData.qualification || !formData.dob) {
      showToast('Please fill all required fields.', 'error');
      return;
    }

    try {
      setLoading(true);

      const url = mode === 'edit' ? `/api/students/update` : `/api/enquiry/submit`;
      const method = mode === 'edit' ? 'PUT' : 'POST';
      
      // ─── STRICT DATABASE ARCHITECTURE MAPPER ───
      // Isse backend ko hamesha wahi keys milengi jo uske model mein defined hain
      const basePayload = {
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

      const payload = mode === 'edit' ? { id: studentData?._id, ...basePayload } : basePayload;

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      
      if (data.success) {
        showToast(mode === 'edit' ? 'Record Updated Successfully! ⚙️' : 'Enquiry Saved Successfully! 🚀', 'success');
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        showToast(data.message || 'Operation failed.', 'error');
      }
    } catch (err) {
      console.error('API integration error:', err);
      showToast('Server connection failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* TOAST SYSTEM CONTAINER */}
      <div 
        className={`fixed top-6 right-6 z-[250] flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border bg-slate-900 text-white border-slate-800 transition-all duration-300 transform ${
          toast.show ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-12 opacity-0 scale-95 pointer-events-none'
        }`}
      >
        {toast.status === 'success' ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        ) : (
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
        )}
        <div className="flex flex-col">
          <span className="text-xs font-black tracking-wider uppercase">{toast.status === 'success' ? 'Success' : 'Alert'}</span>
          <span className="text-xs text-slate-300 font-medium mt-0.5">{toast.msg}</span>
        </div>
      </div>

      {/* DARK BACKDROP */}
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150] transition-opacity" />

      {/* MODAL MAIN CONTAINER */}
      <div className="fixed inset-0 flex items-center justify-center z-[160] p-4 transition-all">
        <form
          onSubmit={handleSubmit}
          className="bg-slate-950 border border-slate-800 rounded-[28px] w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto shadow-[0_0_50px_-12px_rgba(0,0,0,0.7)] flex flex-col justify-between scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent"
        >
          {/* HEADER SECTION */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-900">
            <div>
              <h2 className="text-2xl font-black text-white capitalize tracking-tight">
                {mode === 'view' ? 'View Registry' : mode === 'edit' ? 'Modify Registry' : 'Admit Student Form'}
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-bold uppercase tracking-wider">
                {mode === 'view' ? 'System Audit Pipeline (Read-Only)' : 'Ensure structural criteria integrity parameters.'}
              </p>
            </div>
            <button type="button" onClick={onClose} className="p-2 text-slate-500 hover:text-slate-200 hover:bg-slate-900 rounded-full transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* DYNAMIC FORM GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Student Name <span className="text-rose-500">*</span></label>
              <input
                type="text"
                name="studentName"
                value={formData.studentName}
                onChange={handleChange}
                disabled={isReadOnly}
                placeholder="Ex: Amit Kumar"
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all disabled:cursor-not-allowed placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)]"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Father's Name</label>
              <input
                type="text"
                name="fatherName"
                value={formData.fatherName}
                onChange={handleChange}
                disabled={isReadOnly}
                placeholder="Ex: Rajesh Kumar"
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all disabled:cursor-not-allowed placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)]"
              />
            </div>

            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Mobile Number <span className="text-rose-500">*</span></label>
              <input
                type="tel"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                disabled={isReadOnly}
                placeholder="10-digit primary contact"
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all disabled:cursor-not-allowed placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)]"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">WhatsApp Number</label>
              <input
                type="tel"
                name="whatsappNumber"
                value={formData.whatsappNumber}
                onChange={handleChange}
                disabled={isReadOnly}
                placeholder="Alternative update channel"
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all disabled:cursor-not-allowed placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)]"
              />
            </div>

            {/* ─── DYNAMIC DOB STATE FIELD ─── */}
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Date of Birth <span className="text-rose-500">*</span></label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                disabled={isReadOnly}
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all disabled:cursor-not-allowed [color-scheme:dark]"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Select Gender</label>
              <div className="relative">
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  disabled={isReadOnly}
                  className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-300 text-sm outline-none transition-all disabled:cursor-not-allowed appearance-none"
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
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Qualification <span className="text-rose-500">*</span></label>
              <div className="relative">
                <select
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  disabled={isReadOnly}
                  className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-300 text-sm outline-none transition-all disabled:cursor-not-allowed appearance-none"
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
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Course Stream Type <span className="text-rose-500">*</span></label>
              <div className="relative">
                <select
                  name="courseType"
                  value={formData.courseType}
                  onChange={handleChange}
                  disabled={isReadOnly || (!!prefill && mode === 'create')}
                  className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-300 text-sm outline-none transition-all disabled:cursor-not-allowed appearance-none"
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
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Course Identity Name <span className="text-rose-500">*</span></label>
              <input
                type="text"
                name="courseName"
                value={formData.courseName}
                onChange={handleChange}
                disabled={isReadOnly || (!!prefill && mode === 'create')}
                placeholder="Ex: Next.js Stack Fullcourse"
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-emerald-400 font-bold text-sm outline-none transition-all disabled:cursor-not-allowed placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(16,185,129,0.05)]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Residential Address</label>
              <textarea
                name="address"
                rows={2}
                value={formData.address}
                onChange={handleChange}
                disabled={isReadOnly}
                placeholder="Complete street location logs..."
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all disabled:cursor-not-allowed resize-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Any Specific Queries?</label>
              <textarea
                name="query"
                rows={2}
                value={formData.query}
                onChange={handleChange}
                disabled={isReadOnly}
                placeholder="Ask about batch timings, certificates..."
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all disabled:cursor-not-allowed resize-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-0.5">Why do you want to pursue this course?</label>
              <textarea
                name="reason"
                rows={2}
                value={formData.reason}
                onChange={handleChange}
                disabled={isReadOnly}
                placeholder="Career switch, skill enhancement..."
                className="w-full bg-slate-900/60 disabled:bg-slate-950/40 border border-slate-800 focus:border-violet-600 rounded-xl px-4 py-3.5 text-slate-100 text-sm outline-none transition-all disabled:cursor-not-allowed resize-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)]"
              />
            </div>
          </div>

          {/* DYNAMIC ACTION BUTTON CONTROLLERS */}
          {!isReadOnly && (
            <button
              type="submit"
              disabled={loading}
              className={`mt-8 w-full py-4 rounded-xl font-black tracking-[0.15em] uppercase text-xs shadow-2xl active:scale-[0.99] transition-all border ${
                loading
                  ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                  : mode === 'edit'
                  ? 'bg-blue-600 border-blue-500 text-white hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)]'
                  : 'bg-violet-600 border-violet-500 text-white hover:bg-violet-500 hover:shadow-[0_0_20px_rgba(124,58,237,0.4)]'
              }`}
            >
              {loading ? 'Processing Pipeline...' : mode === 'edit' ? 'Commit Live Update' : 'Initialize Admission'}
            </button>
          )}
        </form>
      </div>
    </>
  );
}