"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Save, Edit2, Trash2, Eye, UserPlus, RefreshCw, BookOpen, ListOrdered } from "lucide-react";
import PreviewSeminarScoreboard from "./previewseminarScoreboard";

interface DetailsFormProps {
  seminarId: string;
  onBack: () => void;
}

const initialStudent = {
  name: "",
  topicName: "",
  grammar: "",
  pronunciation: "",
  confidence: "",
  dress: "",
  phonetics: "",
  content: "",
  performance: "",
  q1: "",
  q2: "",
  q3: "",
  q4: "",
  q5: "",
};

export default function DetailsForm({ seminarId, onBack }: DetailsFormProps) {
  const [seminar, setSeminar] = useState<any>(null);
  const [studentForm, setStudentForm] = useState<any>(initialStudent);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);

  // Form par instantly jump karne ke liye reference indicator
  const formRef = useRef<HTMLFormElement>(null);

  const fetchSeminarDetails = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const res = await fetch(`/api/seminars/${seminarId}`);

      if (!res.ok) throw new Error(`Server status context: ${res.status}`);

      const data = await res.json();
      if (data.success) {
        setSeminar(data.data);
      } else {
        setErrorMessage(data.message || "Failed to fetch response metadata.");
      }
    } catch (err: any) {
      console.error("API Error:", err);
      setErrorMessage(err.message || "Network failure structural context.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (seminarId) fetchSeminarDetails();
  }, [seminarId]);

  // Safe decimal aggregate float calculation logic
  const calculateTotal = (f: typeof initialStudent) => {
    const questionsSum = Number(f.q1 || 0) + Number(f.q2 || 0) + Number(f.q3 || 0) + Number(f.q4 || 0) + Number(f.q5 || 0);
    const metricsSum = Number(f.grammar || 0) + Number(f.pronunciation || 0) + 
                       Number(f.confidence || 0) + Number(f.dress || 0) + 
                       Number(f.phonetics || 0) + Number(f.content || 0) + 
                       Number(f.performance || 0) + questionsSum;
    return parseFloat(metricsSum.toFixed(2));
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.name.trim()) return alert("Student name validation failure");
    if (!studentForm.topicName.trim()) return alert("Topic specification title is required");

    const grammarNum = Number(studentForm.grammar || 0);
    const pronunciationNum = Number(studentForm.pronunciation || 0);
    const confidenceNum = Number(studentForm.confidence || 0);
    const dressNum = Number(studentForm.dress || 0);
    const phoneticsNum = Number(studentForm.phonetics || 0);
    const contentNum = Number(studentForm.content || 0);
    const performanceNum = Number(studentForm.performance || 0);
    
    const q1Num = Number(studentForm.q1 || 0);
    const q2Num = Number(studentForm.q2 || 0);
    const q3Num = Number(studentForm.q3 || 0);
    const q4Num = Number(studentForm.q4 || 0);
    const q5Num = Number(studentForm.q5 || 0);

    // Hard boundary runtime checks explicitly executed
    if (grammarNum > 20 || pronunciationNum > 20) return alert("Grammar and Pronunciation boundary limit max is 20");
    if (confidenceNum > 10 || dressNum > 10 || phoneticsNum > 10 || contentNum > 10 || performanceNum > 10) {
      return alert("Core criteria metrics ceiling evaluation parameter max is 10");
    }
    if (q1Num > 2 || q2Num > 2 || q3Num > 2 || q4Num > 2 || q5Num > 2) {
      return alert("Individual validation components Q1-Q5 metric ceiling parameter max is 2");
    }

    const payload = {
      name: studentForm.name,
      topicName: studentForm.topicName,
      grammar: grammarNum,
      pronunciation: pronunciationNum,
      confidence: confidenceNum,
      dress: dressNum,
      phonetics: phoneticsNum,
      content: contentNum,
      performance: performanceNum,
      questions: q1Num + q2Num + q3Num + q4Num + q5Num, 
      total: calculateTotal(studentForm),
      studentId: editingId 
    };

    try {
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(`/api/seminars/${seminarId}/students`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setStudentForm(initialStudent);
        setEditingId(null);
        fetchSeminarDetails();
      } else {
        alert(data.message || "Pipeline execution engine aborted.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditInit = (student: any) => {
    setEditingId(student._id);

    // Dynamic split strategy implementation for total questions value allocation
    let remainingQuestionsTotal = Number(student.questions || 0);
    const targetQFields: string[] = ["q1", "q2", "q3", "q4", "q5"];
    const questionDistributionObj: any = {};

    targetQFields.forEach((fieldKey) => {
      if (remainingQuestionsTotal >= 2) {
        questionDistributionObj[fieldKey] = "2";
        remainingQuestionsTotal -= 2;
      } else if (remainingQuestionsTotal > 0) {
        questionDistributionObj[fieldKey] = String(parseFloat(remainingQuestionsTotal.toFixed(1)));
        remainingQuestionsTotal = 0;
      } else {
        questionDistributionObj[fieldKey] = "0";
      }
    });

    setStudentForm({
      name: student.name,
      topicName: student.topicName || "",
      grammar: student.grammar === 0 ? "" : String(student.grammar),
      pronunciation: student.pronunciation === 0 ? "" : String(student.pronunciation),
      confidence: student.confidence === 0 ? "" : String(student.confidence),
      dress: student.dress === 0 ? "" : String(student.dress),
      phonetics: student.phonetics === 0 ? "" : String(student.phonetics),
      content: student.content === 0 ? "" : String(student.content),
      performance: student.performance === 0 ? "" : String(student.performance),
      ...questionDistributionObj 
    });

    // ⚡ ACTION TRIGGER: Auto scroll viewport instantly up to form layout block safely
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (studentId: string) => {
    if (!confirm("Are you sure you want to purge this record entry?")) return;
    try {
      const res = await fetch(`/api/seminars/${seminarId}/students?studentId=${studentId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) fetchSeminarDetails();
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center p-12 bg-[#090f30]/40 rounded-2xl border border-white/5 min-h-[400px]">
        <RefreshCw size={32} className="animate-spin text-blue-500 mb-4" />
        <p className="text-slate-400 font-bold text-sm tracking-wide">Assembling Evaluation Dashboard Matrix...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 min-h-screen w-full bg-[#030712] text-slate-100 p-2">
      
      {/* ─── CONTROLS ACTION CONTROLLER BAR ─── */}
      <div className="flex justify-between items-center bg-[#090f30]/80 p-4 rounded-2xl border border-white/5 shadow-2xl">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white font-bold text-xs uppercase tracking-widest transition-all group cursor-pointer">
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to dashboard
        </button>
        <button
          onClick={() => setIsPreviewOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-950/50 cursor-pointer"
        >
          <Eye size={14} /> Preview Scoreboard
        </button>
      </div>

      {/* ─── 1. EVALUATION CONTROL MATRIX INPUT FORM (TOP LAYER - FULL WIDTH) ─── */}
      <form 
        ref={formRef} // Injected reference mapping descriptor
        onSubmit={handleSaveStudent} 
        className="bg-[#090f30]/40 border border-white/5 rounded-3xl p-6 shadow-2xl space-y-6 backdrop-blur-md w-full scroll-mt-6"
      >
        <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2 pb-3 border-b border-white/5">
          <UserPlus size={16} className="text-blue-400" /> 
          {editingId ? "Modify Assessment Panel" : "New Assessment Entry Panel"}
        </h3>
        
        {/* Core Profile Attributes Row Setup */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Student Full Name</label>
            <input
              type="text"
              required
              placeholder="Enter complete name mapping"
              className="w-full h-11 px-4 bg-white/[0.04] rounded-xl border border-white/10 text-sm font-semibold outline-none focus:border-blue-500 text-slate-200 transition-all placeholder:text-slate-600"
              value={studentForm.name}
              onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Seminar Topic Title</label>
            <div className="relative">
              <BookOpen size={14} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="text"
                required
                placeholder="e.g. Presentation Skills v2"
                className="w-full h-11 pl-10 pr-4 bg-white/[0.04] rounded-xl border border-white/10 text-sm font-semibold outline-none focus:border-blue-500 text-slate-200 transition-all placeholder:text-slate-600"
                value={studentForm.topicName}
                onChange={(e) => setStudentForm({ ...studentForm, topicName: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Core Evaluation Criteria Parameters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 pt-2">
          {[
            { label: "Grammar (20)", key: "grammar", max: 20 },
            { label: "Pronunciation (20)", key: "pronunciation", max: 20 },
            { label: "Confidence (10)", key: "confidence", max: 10 },
            { label: "Dress Code (10)", key: "dress", max: 10 },
            { label: "Phonetics (10)", key: "phonetics", max: 10 },
            { label: "Content (10)", key: "content", max: 10 },
            { label: "Performance (10)", key: "performance", max: 10 },
          ].map((field) => (
            <div key={field.key} className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{field.label}</label>
              <input
                type="number"
                step="0.1" 
                max={field.max}
                min={0}
                onKeyDown={(e) => {
                  if (e.key === "-" || e.key === "e") e.preventDefault();
                }}
                onInput={(e: React.FormEvent<HTMLInputElement>) => {
                  const val = parseFloat(e.currentTarget.value);
                  if (val > field.max) e.currentTarget.value = String(field.max);
                }}
                placeholder="0.0"
                className="w-full h-11 px-3 bg-white/[0.04] rounded-xl border border-white/10 text-sm font-bold text-slate-200 outline-none focus:border-blue-500 transition-all placeholder:text-slate-700"
                value={studentForm[field.key] ?? ""}
                onChange={(e) => setStudentForm({ ...studentForm, [field.key]: e.target.value })}
              />
            </div>
          ))}
        </div>

        {/* Five Questions Cross Verification Cluster System */}
        <div className="pt-4 border-t border-white/5 space-y-3">
          <label className="text-[10px] font-black text-violet-400 uppercase tracking-widest flex items-center gap-1.5">
            <ListOrdered size={12} /> Cross-Questions Evaluation (5 Items × Max 2)
          </label>
          <div className="grid grid-cols-5 gap-3 max-w-2xl">
            {["q1", "q2", "q3", "q4", "q5"].map((qKey, idx) => (
              <div key={qKey} className="space-y-1 text-center">
                <span className="text-[9px] font-black text-slate-500 uppercase block">Q{idx + 1}</span>
                <input
                  type="number"
                  step="0.1"
                  max={2}
                  min={0}
                  onInput={(e: React.FormEvent<HTMLInputElement>) => {
                    const val = parseFloat(e.currentTarget.value);
                    if (val > 2) e.currentTarget.value = "2";
                  }}
                  placeholder="2"
                  className="w-full h-11 text-center bg-white/[0.04] rounded-xl border border-white/10 text-xs font-black text-slate-200 outline-none focus:border-violet-500 transition-all placeholder:text-slate-700"
                  value={studentForm[qKey] ?? ""}
                  onChange={(e) => setStudentForm({ ...studentForm, [qKey]: e.target.value })}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Form Metric Action Integration Row */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-4 border-t border-white/5 bg-black/20 p-4 rounded-2xl">
          <div className="text-xs font-bold flex items-center gap-2">
            <span className="text-slate-400 uppercase tracking-wider">Calculated Total Marks:</span>
            <span className="text-sm text-blue-400 bg-blue-500/10 px-4 py-1.5 rounded-xl border border-blue-500/20 font-black">
              {calculateTotal(studentForm)} / 100
            </span>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 h-11 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-950/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Save size={14} /> {editingId ? "Apply Alternations" : "Commit Assessment Record"}
          </button>
        </div>
      </form>

      {/* ─── 2. ANALYTICS DATA TABLE SPREADSHEET (BOTTOM LAYER - FULL WIDTH) ─── */}
      <div className="bg-[#090f30]/40 border border-white/5 rounded-3xl p-6 shadow-2xl overflow-x-auto backdrop-blur-md w-full">
        <div className="mb-4 border-b border-white/5 pb-4">
          <h3 className="text-sm font-black uppercase tracking-widest text-white">AIEL Live Student Evaluation Roster</h3>
          <p className="text-xs text-slate-400 mt-1 font-medium">Batch Reference: {seminar?.batchTime} • Shift: {seminar?.batchShift} Shift</p>
        </div>

        <table className="w-full text-left border-collapse min-w-[850px]">
          <thead>
            <tr className="border-b border-white/5 text-slate-500 font-bold text-[10px] uppercase tracking-widest">
              <th className="pb-3 pl-2">Student</th>
              <th className="pb-3">Topic Title</th>
              <th className="pb-3 text-center">GR</th>
              <th className="pb-3 text-center">PR</th>
              <th className="pb-3 text-center">CO</th>
              <th className="pb-3 text-center">DR</th>
              <th className="pb-3 text-center">PH</th>
              <th className="pb-3 text-center">CT</th>
              <th className="pb-3 text-center">PF</th>
              <th className="pb-3 text-center">QU</th>
              <th className="pb-3 text-center text-slate-200 font-black">TOT</th>
              <th className="pb-3 text-right pr-2">Actions Matrix</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.03] text-xs font-semibold text-slate-300">
            {!seminar?.students || seminar.students.length === 0 ? (
              <tr>
                <td colSpan={12} className="text-center py-16 text-slate-500 font-bold tracking-wide uppercase text-[10px]">No candidate valuations tracked yet in database.</td>
              </tr>
            ) : (
              seminar.students.map((student: any) => (
                <tr key={student._id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="py-3.5 pl-2 font-black text-white text-sm">{student.name}</td>
                  <td className="py-3.5 text-slate-400 italic text-xs">{student.topicName || "Not Specified"}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{student.grammar}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{student.pronunciation}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{student.confidence}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{student.dress}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{student.phonetics}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{student.content}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{student.performance}</td>
                  <td className="py-3.5 text-center text-slate-400 font-bold">{student.questions}</td>
                  <td className="py-3.5 text-center">
                    <span className="inline-block px-2.5 py-1 text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-lg font-black text-xs min-w-[40px]">
                      {student.total}
                    </span>
                  </td>
                  <td className="py-3.5 text-right pr-2">
                    <div className="flex gap-2.5 justify-end opacity-60 group-hover:opacity-100 transition-opacity">
                      <button type="button" onClick={() => handleEditInit(student)} className="text-blue-400 hover:text-blue-300 p-1.5 hover:bg-blue-500/10 rounded-lg transition-all cursor-pointer">
                        <Edit2 size={13} strokeWidth={2.5} />
                      </button>
                      <button type="button" onClick={() => handleDelete(student._id)} className="text-rose-400 hover:text-rose-300 p-1.5 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer">
                        <Trash2 size={13} strokeWidth={2.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ─── SCOREBOARD RENDERING MODAL PORTAL ─── */}
      {isPreviewOpen && (
        <PreviewSeminarScoreboard 
          seminar={seminar} 
          onClose={() => setIsPreviewOpen(false)} 
        />
      )}
    </div>
  );
}