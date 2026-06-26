"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie';
import { Search, Plus, Edit, Trash2, X, Loader2, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";

// Types matching the provided schema definition
interface ILmcAndCertificate {
  _id?: string;
  name: string;
  batchTime: string;
  cardType: "LMC" | "Certificate";
  status: "Uncollected" | "Collected" | "Not Issued";
  createdAt?: string;
}

// ─── GENERATE BATCH SLOTS (1 HR GAP) ───
const batchSlots = [
  "07:00 AM - 08:00 AM", "07:30 AM - 08:30 AM",
  "08:00 AM - 09:00 AM", "08:30 AM - 09:30 AM",
  "09:00 AM - 10:00 AM", "09:30 AM - 10:30 AM",
  "10:00 AM - 11:00 AM", "10:30 AM - 11:30 AM",
  "11:00 AM - 12:00 PM", "11:30 AM - 12:30 PM",
  "12:00 PM - 01:00 PM", "12:30 PM - 01:30 PM",
  "01:00 PM - 02:00 PM", "01:30 PM - 02:30 PM",
  "02:00 PM - 03:00 PM", "02:30 PM - 03:30 PM",
  "03:00 PM - 04:00 PM", "03:30 PM - 04:30 PM",
  "04:00 PM - 05:00 PM", "04:30 PM - 05:30 PM",
  "05:00 PM - 06:00 PM", "05:30 PM - 06:30 PM",
  "06:00 PM - 07:00 PM", "06:30 PM - 07:30 PM",
  "07:00 PM - 08:00 PM"
];

export default function LmcCertificateManagement() {
  // Core Operational States
  const [records, setRecords] = useState<ILmcAndCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Form Modals Management
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"ADD" | "EDIT">("ADD");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    batchTime: batchSlots[0], // Setup default slot index configuration
    cardType: "LMC" as "LMC" | "Certificate",
    status: "Not Issued" as "Uncollected" | "Collected" | "Not Issued",
  });
      const router = useRouter();
    useEffect(() => {
      // 1. Check karein ki auth cookie available hai ya nahi
      const isAuthenticated = Cookies.get('aiel-admin-auth');
    
      // 2. Agar cookie nahi milti, to instantly home/login page ('/') par bounce karein
      if (!isAuthenticated) {
        router.push('/');
      }
    }, [router]);

  // Native Reactive Toast States
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(null);

  // Helper trigger for operational status notifications
  const showToast = (text: string, isError: boolean = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3000);
  };

  // 1. Fetch Records Pipeline (GET API Engine)
  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/lmc-certificate");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to sync assets records database.");
      setRecords(data.data || data);
    } catch (err: any) {
      showToast(err.message || "Pipeline request rejected by database server.", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // 2. Add or Edit Core Submission Pipeline (POST & PUT API)
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.batchTime.trim()) {
      return showToast("Please configure all mandatory credential properties.", true);
    }

    const endpoint = "/api/lmc-certificate";
    const method = modalMode === "ADD" ? "POST" : "PUT";
    
    const payload = modalMode === "ADD" 
      ? formData 
      : { ...formData, id: selectedRecordId };

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Pipeline execution failure during form commit.");

      showToast(`Record system ${modalMode === "ADD" ? "initialized" : "overwritten"} seamlessly!`);
      setIsModalOpen(false);
      resetForm();
      fetchRecords();
    } catch (err: any) {
      showToast(err.message || "Transaction aborted on worker server.", true);
    }
  };

  // 3. Status Switch Logic (Toggle Cycle via Name & BatchTime mapping metadata)
  const toggleStatus = async (record: ILmcAndCertificate) => {
    if (!record._id) return;
    setActionLoading(`status-${record._id}`);

    const statusCycle: Record<string, "Uncollected" | "Collected" | "Not Issued"> = {
      "Not Issued": "Uncollected",
      "Uncollected": "Collected",
      "Collected": "Not Issued"
    };
    const nextStatus = statusCycle[record.status];

    try {
      const res = await fetch("/api/lmc-certificate/update-status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: record.name,
          batchTime: record.batchTime,
          status: nextStatus
        }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Status change process failed.");
      
      showToast(`Status shifted to ${nextStatus} successfully.`);
      fetchRecords();
    } catch (err: any) {
      showToast(err.message || "Failed to patch asset transition vector.", true);
    } finally {
      setActionLoading(null);
    }
  };

  // 4. Delete Core Action Pipeline (DELETE API Engine)
  const handleDeleteRecord = async (id: string) => {
    if (!confirm("Are you confident you want to delete this structural block?")) return;
    setActionLoading(`delete-${id}`);

    try {
      const res = await fetch(`/api/lmc-certificate?id=${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Deletion operations failed.");

      showToast("Data element purged from central cluster matrix.");
      fetchRecords();
    } catch (err: any) {
      showToast(err.message || "Purge execution failed.", true);
    } finally {
      setActionLoading(null);
    }
  };

  // Open Edit Layout Matrix
  const openEditModal = (record: ILmcAndCertificate) => {
    setModalMode("EDIT");
    setSelectedRecordId(record._id || null);
    setFormData({
      name: record.name,
      batchTime: record.batchTime,
      cardType: record.cardType,
      status: record.status,
    });
    setIsModalOpen(true);
  };

  // Reset form properties helper
  const resetForm = () => {
    setFormData({
      name: "",
      batchTime: batchSlots[0],
      cardType: "LMC",
      status: "Not Issued",
    });
    setSelectedRecordId(null);
  };

  // In-Memory Search Computing Filter Engine
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const term = searchQuery.toLowerCase();
      return (
        rec.name.toLowerCase().includes(term) ||
        rec.batchTime.toLowerCase().includes(term) ||
        rec.cardType.toLowerCase().includes(term) ||
        rec.status.toLowerCase().includes(term)
      );
    });
  }, [records, searchQuery]);

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 p-4 sm:p-8 font-sans antialiased">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* ─── HEADER CONTROLS VIEWPORT LAYER ─── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#090f30]/40 border border-white/5 p-4 sm:p-6 rounded-3xl backdrop-blur-md">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">Credentials Ledger</h1>
            <p className="text-xs text-slate-400 mt-1">Manage, verify and issue LMC cards and graduation certificate blocks</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search ledger records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-white/3 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-sm transition-all"
              />
            </div>

            <button
              onClick={() => { setModalMode("ADD"); resetForm(); setIsModalOpen(true); }}
              className="h-11 px-4 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-blue-950/40 flex items-center gap-2 cursor-pointer active:scale-95 whitespace-nowrap"
            >
              <Plus size={16} /> Add Asset Record
            </button>
          </div>
        </div>

        {/* ─── DATA TABLE WORKER SPACE ─── */}
        <div className="bg-[#090f30]/20 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-sm shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 bg-white/2 text-xs font-black uppercase tracking-widest text-slate-400 select-none">
                  <th className="py-4 px-6 w-16 text-center">SNo.</th>
                  <th className="py-4 px-6">Candidate Name</th>
                  <th className="py-4 px-6">Batch Time Slot</th>
                  <th className="py-4 px-6">Classification</th>
                  <th className="py-4 px-6 text-center">Status Flag Cycle</th>
                  <th className="py-4 px-6 text-center">Execution Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Loader2 size={24} className="animate-spin text-blue-500" />
                        <span className="text-xs uppercase font-bold tracking-widest">Fetching Ledger Synchronizations...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-slate-500 text-xs font-bold uppercase tracking-widest">
                      No credentials rows matched the filter pipeline query parameters.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record, index) => (
                    <tr key={record._id} className="hover:bg-white/1 transition-colors group">
                      <td className="py-4 px-6 text-center text-slate-500 font-bold text-xs">{index + 1}</td>
                      <td className="py-4 px-6 text-white font-bold tracking-tight text-base">{record.name}</td>
                      <td className="py-4 px-6 text-slate-300 font-semibold text-xs uppercase tracking-wider">{record.batchTime}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                          record.cardType === "LMC" 
                            ? "bg-purple-500/10 text-purple-400 border-purple-500/20" 
                            : "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                        }`}>
                          {record.cardType}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-center">
                        <button
                          type="button"
                          disabled={actionLoading !== null}
                          onClick={() => toggleStatus(record)}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer group-hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
                            record.status === "Collected" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                            record.status === "Uncollected" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                            "bg-slate-500/10 text-slate-400 border-white/5"
                          }`}
                        >
                          {actionLoading === `status-${record._id}` ? (
                            <RefreshCw size={12} className="animate-spin" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          )}
                          <span>{record.status}</span>
                        </button>
                      </td>

                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(record)}
                            disabled={actionLoading !== null}
                            className="p-2 bg-white/3 hover:bg-blue-600/20 border border-white/5 hover:border-blue-500/20 text-slate-400 hover:text-blue-400 rounded-lg transition-all cursor-pointer disabled:opacity-30"
                            title="Edit Ledger Record"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => record._id && handleDeleteRecord(record._id)}
                            disabled={actionLoading !== null}
                            className="p-2 bg-white/3 hover:bg-red-600/20 border border-white/5 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-all cursor-pointer disabled:opacity-30"
                            title="Purge Record Row"
                          >
                            {actionLoading === `delete-${record._id}` ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Trash2 size={14} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ─── CENTRAL INPUT FORM DIALOG MODAL ─── */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/85 backdrop-blur-sm transition-opacity" onClick={() => !loading && setIsModalOpen(false)} />
            
            <div className="bg-[#090f30] border border-white/10 rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-200 text-left">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="mb-6">
                <h3 className="text-lg font-black text-white tracking-tight uppercase">
                  {modalMode === "ADD" ? "Create Ledger Item" : "Modify Credentials Target"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {modalMode === "ADD" ? "Inject a brand new tracking sheet identifier row" : "Overwrite attributes mapping properties metadata info"}
                </p>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                {/* Candidate Name Input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest">Candidate Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Jane Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full h-11 px-4 rounded-xl bg-white/4 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-all text-sm"
                  />
                </div>

                {/* Batch Time Slot (UPDATED: Dropdown Instead of Text Input) */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest">Batch Time Slot</label>
                  <select
                    value={formData.batchTime}
                    onChange={(e) => setFormData({ ...formData, batchTime: e.target.value })}
                    className="w-full h-11 px-4 rounded-xl bg-white/4 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-all text-sm cursor-pointer"
                  >
                    {batchSlots.map((slot) => (
                      <option key={slot} value={slot} className="bg-[#090f30] text-white">
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Card Type Split Selector */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest">Classification Type</label>
                  <select
                    value={formData.cardType}
                    onChange={(e) => setFormData({ ...formData, cardType: e.target.value as any })}
                    className="w-full h-11 px-4 rounded-xl bg-white/4 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-all text-sm cursor-pointer"
                  >
                    <option value="LMC" className="bg-[#090f30] text-white">LMC Card</option>
                    <option value="Certificate" className="bg-[#090f30] text-white">Computer Certificate</option>
                  </select>
                </div>

                {/* Status Assignment Selection */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest">Default Status Context</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full h-11 px-4 rounded-xl bg-white/4 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-all text-sm cursor-pointer"
                  >
                    <option value="Not Issued" className="bg-[#090f30] text-white">Not Issued</option>
                    <option value="Uncollected" className="bg-[#090f30] text-white">Uncollected</option>
                    <option value="Collected" className="bg-[#090f30] text-white">Collected</option>
                  </select>
                </div>

                {/* Modal Actions Footer Buttons */}
                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 h-11 rounded-xl bg-white/4 hover:bg-white/8 border border-white/5 text-slate-300 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-blue-950/50 cursor-pointer"
                  >
                    {modalMode === "ADD" ? "Confirm Entry" : "Save Overwrite"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ─── CUSTOM TOAST COMPONENT NOTIFICATION DISPATCHER ─── */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl ${
              toast.isError 
                ? "bg-red-500/10 text-red-400 border-red-500/20" 
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            }`}>
              {toast.isError ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
              <span className="text-xs font-bold tracking-wide">{toast.text}</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}