"use client";

import { useState } from "react";

export default function CreateSeminar({ onScheduleSuccess }: { onScheduleSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    batchTime: "",
    batchShift: "Morning",
    batchStartDate: "",
    batchEndDate: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.batchTime || !form.batchStartDate || !form.batchEndDate) return alert("Fill all fields");

    setLoading(true);
    try {
      const res = await fetch("/api/seminars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        alert("Seminar Batch created smoothly!");
        onScheduleSuccess();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white max-w-xl mx-auto rounded-2xl border border-slate-100 p-8 shadow-sm space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Schedule Seminar Batch</h2>
      
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-600">Batch Time Slot</label>
        <input
          type="text"
          placeholder="e.g., 09:00 AM - 11:00 AM"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-blue-500 transition-all text-slate-700 font-medium"
          value={form.batchTime}
          onChange={(e) => setForm({ ...form, batchTime: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-600">Batch Shift</label>
        <select
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-blue-500 transition-all text-slate-700 font-medium bg-white"
          value={form.batchShift}
          onChange={(e) => setForm({ ...form, batchShift: e.target.value })}
        >
          {["Morning", "Noon", "Afternoon", "Evening"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600">Start Date</label>
          <input
            type="date"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 outline-none focus:border-blue-500"
            value={form.batchStartDate}
            onChange={(e) => setForm({ ...form, batchStartDate: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600">End Date</label>
          <input
            type="date"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 outline-none focus:border-blue-500"
            value={form.batchEndDate}
            onChange={(e) => setForm({ ...form, batchEndDate: e.target.value })}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl tracking-wide transition-all shadow-sm disabled:bg-slate-300"
      >
        {loading ? "Scheduling..." : "Schedule Batch"}
      </button>
    </form>
  );
}