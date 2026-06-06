"use client";

import { useState, useEffect } from "react";
import EnquiryModal from "@/components/EnquiryModal"; 
import { CheckCircle2, AlertCircle, Trash2, Eye, Edit3, Phone } from "lucide-react";

interface IEnquiryData {
  _id: string;
  studentName: string;
  fatherName?: string;
  mobile: string;
  whatsapp?: string;
  dob?: string;
  gender?: string;
  qualification: string;
  courseType: 'computer' | 'english' | 'coding';
  course: string;
  address?: string;
  query?: string;
  whyDoYouWantThis?: string;
  status: 'Pending' | 'Joined';
  remarks?: string;
}

export default function StudentsData({ statusFilter }: { statusFilter: "Pending" | "Joined" }) {
  const [students, setStudents] = useState<IEnquiryData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  
  // Custom Toast State Engine
  const [toast, setToast] = useState<{ show: boolean; msg: string; status: 'success' | 'error' }>({
    show: false,
    msg: '',
    status: 'success'
  });

  // Modular Modal Orchestration engine controls
  const [modalMeta, setModalMeta] = useState<{ open: boolean; mode: 'view' | 'edit'; data: IEnquiryData | null }>({
    open: false,
    mode: 'view',
    data: null
  });

  const showToast = (msg: string, status: 'success' | 'error') => {
    setToast({ show: true, msg, status });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  // Fetching Records from dynamic database layer endpoint
  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/students?status=${statusFilter}`);
      const payload = await res.json();
      if (payload.success) {
        setStudents(payload.data);
      }
    } catch (err) {
      console.error("Live fetch failed. Emulating standard sample models fallback mechanism", err);
      setStudents([
        {
          _id: "64e2bc8a12f6b8a245671191",
          studentName: "Amit Kumar",
          fatherName: "Rajesh Kumar",
          mobile: "9876543210",
          whatsapp: "9876543210",
          courseType: "coding",
          course: "Next.js Fullstack Pro Pro",
          qualification: "Graduate",
          status: statusFilter,
          address: "Sector 62, Noida"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [statusFilter]);

  // Handle direct active action trigger updates for Status Badge Changes 
  const toggleStatusHandler = async (id: string, currentStatus: 'Pending' | 'Joined') => {
    const targetedStatus = currentStatus === 'Pending' ? 'Joined' : 'Pending';
    try {
      const res = await fetch("/api/students/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: targetedStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setStudents((prev) => prev.filter((item) => item._id !== id));
        showToast(`Status updated to ${targetedStatus} successfully!`, 'success');
      } else {
        showToast(data.message || 'Failed to update status.', 'error');
      }
    } catch (err) {
      console.error("Status route failed syncing updates", err);
      showToast('Network pipeline error during status sync.', 'error');
    }
  };

  // Live Core Purge / Delete Handler
  const handleDeleteRecord = async (id: string, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to permanently delete ${name}'s record?`)) return;

    try {
      const res = await fetch("/api/students/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();

      if (data.success) {
        setStudents((prev) => prev.filter((item) => item._id !== id));
        showToast(`${name}'s profile has been removed from database registries.`, 'success');
      } else {
        showToast(data.message || 'Failed to clear target document.', 'error');
      }
    } catch (err) {
      console.error("Deletion API error:", err);
      showToast('Internal database connectivity fault.', 'error');
    }
  };

  // Live filter runtime computations match text structures on native state loops
  const filteredRecordsList = students.filter((record) => {
    return (
      record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.mobile.includes(searchTerm)
    );
  });

  return (
    <div className="relative">
      {/* LOCAL TOAST NOTIFICATION HUD SYSTEM */}
      <div 
        className={`fixed top-6 right-6 z-[300] flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border bg-slate-900 text-white border-slate-800 transition-all duration-300 transform ${
          toast.show ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-12 opacity-0 scale-95 pointer-events-none'
        }`}
      >
        {toast.status === 'success' ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        ) : (
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
        )}
        <div className="flex flex-col">
          <span className="text-xs font-black tracking-wider uppercase text-slate-400">
            {toast.status === 'success' ? 'System Notification' : 'Security Alert'}
          </span>
          <span className="text-xs text-slate-200 font-semibold mt-0.5">{toast.msg}</span>
        </div>
      </div>

      {/* ADMIN BLACK THEME WRAPPER PANEL CONTAINER */}
      <div className="bg-slate-950 border border-slate-900 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* FILTER SEARCH SUB-HEADER HEADER ENGINE */}
        <div className="p-5 border-b border-slate-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900/40">
          <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-500 animate-pulse" />
            {statusFilter} Registries ({filteredRecordsList.length})
          </h3>
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search database nodes..."
              className="w-full bg-slate-900 border border-slate-800 focus:border-violet-600 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none transition-all text-slate-100 placeholder-slate-500 shadow-inner"
            />
            <svg className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* DATA PRESENTATION PLATFORM FRAMEWORK */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 border-b border-slate-900 text-[11px] font-black tracking-widest text-slate-500 uppercase">
                <th className="py-4 px-6">Name & Contacts</th>
                <th className="py-4 px-6">Stream Classification</th>
                <th className="py-4 px-6">Identity Course Name</th>
                <th className="py-4 px-6 text-center">Operational Status</th>
                <th className="py-4 px-6 text-center">Action Framework</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900 text-slate-300 text-xs font-medium">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-500 tracking-wider font-bold bg-slate-950">
                    Loading Live Datastore Parameters...
                  </td>
                </tr>
              ) : filteredRecordsList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-500 tracking-wider font-bold bg-slate-950">
                    No matching schema entities discovered inside current view logs.
                  </td>
                </tr>
              ) : (
                filteredRecordsList.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-900/30 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-extrabold text-slate-100 text-sm tracking-wide">{student.studentName}</div>
                      <div className="flex items-center gap-2 text-slate-400 mt-1">
                        <span className="font-mono">{student.mobile}</span>
                        <a
                          href={`tel:${student.mobile}`}
                          className="p-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-400 transition-all inline-flex items-center justify-center"
                          title="Establish direct routing connection"
                        >
                          <Phone className="w-3 h-3" />
                        </a>
                      </div>
                    </td>
                    <td className="py-4 px-6 uppercase">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-black tracking-wider border ${
                        student.courseType === 'coding' ? 'bg-indigo-950/50 text-indigo-800 border-indigo-900' :
                        student.courseType === 'english' ? 'bg-violet-950/50 text-violet-700 border-violet-900' : 'bg-violet-950/50 text-violet-700 border-violet-900'
                      }`}>
                        {student.courseType}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-300 font-semibold">{student.course}</td>
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => toggleStatusHandler(student._id, student.status)}
                        className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border shadow-md active:scale-95 ${
                          student.status === "Joined"
                            ? "bg-emerald-950 text-emerald-400 border-emerald-900 hover:bg-emerald-900"
                            : "bg-amber-950 text-red-600 border-amber-900 hover:bg-amber-900"
                        }`}
                      >
                        {student.status}
                      </button>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center gap-2">
                        {/* VIEW METHOD TRIGGERS CONTROLLER */}
                        <button
                          onClick={() => setModalMeta({ open: true, mode: 'view', data: student })}
                          className="p-2 text-slate-500 hover:text-violet-400 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all"
                          title="Review complete details parameters"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* EDIT REGISTRY ACTION BUTTON */}
                        <button
                          onClick={() => setModalMeta({ open: true, mode: 'edit', data: student })}
                          className="p-2 text-slate-500 hover:text-blue-400 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all"
                          title="Modify entry logs"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* LIVE DELETION HUD SYSTEM TRIGGER */}
                        <button 
                          onClick={() => handleDeleteRecord(student._id, student.studentName)}
                          className="p-2 text-slate-500 hover:text-rose-400 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all"
                          title="Purge record permanently"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* INTELLIGENT ALL-IN-ONE SYSTEM ENQUIRY MODAL LINK INJECTION FRAMEWORK */}
        {modalMeta.open && (
          <EnquiryModal
            open={modalMeta.open}
            onClose={() => { setModalMeta({ open: false, mode: 'view', data: null }); fetchLogs(); }}
            mode={modalMeta.mode}
            studentData={modalMeta.data}
          />
        )}
      </div>
    </div>
  );
}