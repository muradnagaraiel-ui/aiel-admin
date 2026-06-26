"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, Layers, Loader2, Sparkles } from "lucide-react";

interface CreateSeminarProps {
  onScheduleSuccess: () => void;
}

export default function CreateSeminar({ onScheduleSuccess }: CreateSeminarProps) {
  const [loading, setLoading] = useState(false);
  const [startTime, setStartTime] = useState("09:00 AM");
  const [endTime, setEndTime] = useState("10:00 AM");
  const [feedback, setFeedback] = useState({ text: "", isError: false });

  const [form, setForm] = useState({
    batchTime: "09:00 AM - 10:00 AM",
    batchShift: "Morning" as "Morning" | "Noon" | "Afternoon" | "Evening",
    batchStartDate: "",
    batchEndDate: "",
  });

  // Time Array Generator (7:00 AM to 7:00 PM with 30-minute intervals)
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 7; hour <= 11; hour++) {
      slots.push(`${hour}:00 AM`);
      slots.push(`${hour}:30 AM`);
    }
    slots.push("12:00 PM");
    slots.push("12:30 PM");
    
    for (let hour = 1; hour <= 7; hour++) {
      slots.push(`${hour}:00 PM`);
      slots.push(`${hour}:30 PM`);
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Automated Engine: Shift End Time 1 Hour Ahead on Start Time mutations
  useEffect(() => {
    if (!startTime) return;

    try {
      const [timePart, period] = startTime.split(" ");
      let [hours, minutes] = timePart.split(":").map(Number);

      if (period === "PM" && hours !== 12) hours += 12;
      if (period === "AM" && hours === 12) hours = 0;

      hours = (hours + 1) % 24;

      const outputPeriod = hours >= 12 ? "PM" : "AM";
      let displayHours = hours % 12;
      if (displayHours === 0) displayHours = 12;

      const formattedMinutes = minutes === 0 ? "00" : String(minutes).padStart(2, "0");
      const calculatedEndTime = `${displayHours}:${formattedMinutes} ${outputPeriod}`;

      setEndTime(calculatedEndTime);
      
      setForm((prev) => ({
        ...prev,
        batchTime: `${startTime} - ${calculatedEndTime}`,
      }));
    } catch (err) {
      console.error("[TIME ENGINE ERROR] Failed to compute operational interval mapping:", err);
    }
  }, [startTime]);

  // ─── DATA NORMALIZATION INTERCEPTOR FUNCTION ───
  // "04:00 PM - 05:00 PM" -> "4:00pm - 5:00pm"
  const standardizeBatchTime = (timeString: string): string => {
    return timeString
      .toLowerCase()              // AM/PM ko lowercase (am/pm) karega
      .replace(/\s+/g, "")        // Saare blank spaces clear karega -> "04:00pm-05:00pm"
      .replace(/^0/, "")          // Pehla leading zero clean karega -> "4:00pm-05:00pm"
      .replace(/-0/, "-")         // Hyphen ke baad ka leading zero clean karega -> "4:00pm-5:00pm"
      .replace("-", " - ");       // Standard syntax separation space dega -> "4:00pm - 5:00pm"
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({ text: "", isError: false });

    if (!form.batchTime || !form.batchStartDate || !form.batchEndDate) {
      setFeedback({ text: "All fields are required to process compilation.", isError: true });
      return;
    }

    setLoading(true);
    try {
      // ─── STANDARDIZATION DEPLOYMENT ───
      const standardizedPayload = {
        ...form,
        batchTime: standardizeBatchTime(form.batchTime) // Clean output for direct matching
      };

      const res = await fetch("/api/seminars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(standardizedPayload), // Normalized production data target
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Pipeline request rejected by database worker server.");
      }

      setFeedback({ text: "Seminar batch scheduled and synchronized successfully!", isError: false });
      
      setForm((prev) => ({
        ...prev,
        batchStartDate: "",
        batchEndDate: "",
      }));

      setTimeout(() => {
        onScheduleSuccess();
        setFeedback({ text: "", isError: false });
      }, 1500);

    } catch (err: any) {
      console.error("[FORM SUBMIT ERROR] Pipeline operations failed:", err);
      setFeedback({ text: err.message || "Internal server error during data injection.", isError: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className="bg-[#090f30]/40 border border-white/5 max-w-xl mx-auto rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-left relative overflow-hidden backdrop-blur-md"
    >
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center gap-3 border-b border-white/5 pb-4">
        <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
          <Sparkles size={20} className="animate-pulse" />
        </div>
        <div>
          <h2 className="text-lg font-black text-white tracking-tight uppercase">Schedule Seminar Batch</h2>
          <p className="text-xs text-slate-400 mt-0.5">Initialize a new secure debate structural timeline block</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-widest">
            <Clock size={14} className="text-blue-400" /> Start Time
          </label>
          <select
            disabled={loading}
            className="w-full h-12 px-4 rounded-xl border border-white/10 bg-[#070b19] outline-none focus:border-blue-500 text-white font-medium text-sm transition-all cursor-pointer disabled:opacity-50"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          >
            {timeSlots.map(slot => (
              <option key={`start-${slot}`} value={slot} className="bg-[#070b19] text-white">{slot}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <Clock size={14} className="text-slate-500" /> End Time (Auto +1h)
          </label>
          <div className="w-full h-12 px-4 rounded-xl border border-white/5 bg-white/[0.02] text-slate-400 font-bold text-sm flex items-center select-none cursor-not-allowed">
            {endTime}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-widest">
          <Layers size={14} className="text-blue-400" /> Batch Shift Matrix
        </label>
        <select
          disabled={loading}
          className="w-full h-12 px-4 rounded-xl border border-white/10 bg-[#070b19] outline-none focus:border-blue-500 text-white font-medium text-sm transition-all cursor-pointer disabled:opacity-50"
          value={form.batchShift}
          onChange={(e) => setForm({ ...form, batchShift: e.target.value as any })}
        >
          {["Morning", "Noon", "Afternoon", "Evening"].map(shift => (
            <option key={shift} value={shift} className="bg-[#070b19] text-white">{shift} Shift</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-widest">
            <Calendar size={14} className="text-blue-400" /> Start Date
          </label>
          <input
            type="date"
            required
            disabled={loading}
            className="w-full h-12 px-4 rounded-xl border border-white/10 bg-[#070b19] text-white outline-none focus:border-blue-500 text-sm transition-all [color-scheme:dark] disabled:opacity-50"
            value={form.batchStartDate}
            onChange={(e) => setForm({ ...form, batchStartDate: e.target.value })}
          />
        </div>
        
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-widest">
            <Calendar size={14} className="text-blue-400" /> End Date
          </label>
          <input
            type="date"
            required
            disabled={loading}
            className="w-full h-12 px-4 rounded-xl border border-white/10 bg-[#070b19] text-white outline-none focus:border-blue-500 text-sm transition-all [color-scheme:dark] disabled:opacity-50"
            value={form.batchEndDate}
            onChange={(e) => setForm({ ...form, batchEndDate: e.target.value })}
          />
        </div>
      </div>

      {feedback.text && (
        <div className={`text-xs font-bold p-3.5 rounded-xl border animate-in fade-in slide-in-from-top-1 duration-200 ${
          feedback.isError 
            ? "text-red-400 bg-red-500/10 border-red-500/20" 
            : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
        }`}>
          {feedback.text}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !form.batchStartDate || !form.batchEndDate}
        className="w-full h-12 bg-blue-600 hover:bg-blue-500 disabled:bg-white/[0.04] text-white disabled:text-slate-500 font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-blue-950/50 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed active:scale-[0.99]"
      >
        {loading ? (
          <>
            <Loader2 size={14} className="animate-spin" /> Execution In Progress...
          </>
        ) : (
          "Commit Schedule Batch"
        )}
      </button>
    </form>
  );
}