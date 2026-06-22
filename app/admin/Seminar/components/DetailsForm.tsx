"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Save, Edit2, Trash2, Download, UserPlus, RefreshCw } from "lucide-react";
import { toPng } from "html-to-image";

interface DetailsFormProps {
  seminarId: string;
  onBack: () => void;
}

// Fixed: Default state values are now empty strings instead of 0
const initialStudent = {
  name: "",
  grammar: "",
  pronunciation: "",
  confidence: "",
  dress: "",
  phonetics: "",
  content: "",
  performance: "",
  questions: "",
};

export default function DetailsForm({ seminarId, onBack }: DetailsFormProps) {
  const tableRef = useRef<HTMLDivElement>(null);
  const [seminar, setSeminar] = useState<any>(null);
  const [studentForm, setStudentForm] = useState<any>(initialStudent);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchSeminarDetails = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const url = `/api/seminars/${seminarId}`;
      const res = await fetch(url);

      if (!res.ok) {
        throw new Error(`Server returned status code: ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        setSeminar(data.data);
      } else {
        setErrorMessage(data.message || "Failed to fetch response metadata.");
      }
    } catch (err: any) {
      console.error("API Error:", err);
      setErrorMessage(err.message || "Network layout failure.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (seminarId) {
      fetchSeminarDetails();
    }
  }, [seminarId]);

  // Safe decimal float calculation handling empty strings as 0
  const calculateTotal = (f: typeof initialStudent) => {
    const sum = Number(f.grammar || 0) + Number(f.pronunciation || 0) + 
                Number(f.confidence || 0) + Number(f.dress || 0) + 
                Number(f.phonetics || 0) + Number(f.content || 0) + 
                Number(f.performance || 0) + Number(f.questions || 0);
    return parseFloat(sum.toFixed(2));
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.name.trim()) return alert("Student name is required");

    // Convert empty fields to numbers for payload validation
    const grammarNum = Number(studentForm.grammar || 0);
    const pronunciationNum = Number(studentForm.pronunciation || 0);
    const confidenceNum = Number(studentForm.confidence || 0);
    const dressNum = Number(studentForm.dress || 0);
    const phoneticsNum = Number(studentForm.phonetics || 0);
    const contentNum = Number(studentForm.content || 0);
    const performanceNum = Number(studentForm.performance || 0);
    const questionsNum = Number(studentForm.questions || 0);

    if (grammarNum > 20 || pronunciationNum > 20) return alert("Grammar and Pronunciation can max be 20");
    if (confidenceNum > 10 || dressNum > 10 || phoneticsNum > 10 || 
        contentNum > 10 || performanceNum > 10 || questionsNum > 10) {
      return alert("Other evaluation metrics can max be 10");
    }

    const payload = {
      name: studentForm.name,
      grammar: grammarNum,
      pronunciation: pronunciationNum,
      confidence: confidenceNum,
      dress: dressNum,
      phonetics: phoneticsNum,
      content: contentNum,
      performance: performanceNum,
      questions: questionsNum,
      total: calculateTotal(studentForm),
      studentId: editingId 
    };

    try {
      const url = `/api/seminars/${seminarId}/students`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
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
        alert(data.message || "Operation failed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditInit = (student: any) => {
    setEditingId(student._id);
    setStudentForm({
      name: student.name,
      // Fallback to empty string if backend returns 0, otherwise strings for clear view
      grammar: student.grammar === 0 ? "" : String(student.grammar),
      pronunciation: student.pronunciation === 0 ? "" : String(student.pronunciation),
      confidence: student.confidence === 0 ? "" : String(student.confidence),
      dress: student.dress === 0 ? "" : String(student.dress),
      phonetics: student.phonetics === 0 ? "" : String(student.phonetics),
      content: student.content === 0 ? "" : String(student.content),
      performance: student.performance === 0 ? "" : String(student.performance),
      questions: student.questions === 0 ? "" : String(student.questions),
    });
  };

  const handleDelete = async (studentId: string) => {
    if (!confirm("Are you sure you want to drop this record?")) return;
    try {
      const res = await fetch(`/api/seminars/${seminarId}/students?studentId=${studentId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchSeminarDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const exportAsImage = () => {
    if (tableRef.current === null) return;
    toPng(tableRef.current, { cacheBust: true, backgroundColor: "#0f172a" })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = `Seminar-${seminar?.batchTime || "Report"}.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => console.error("Export layer failure", err));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center p-12 bg-slate-900 rounded-2xl border border-slate-800 min-h-[400px] shadow-xl">
        <RefreshCw size={32} className="animate-spin text-blue-500 mb-4" />
        <p className="text-slate-400 font-semibold text-base animate-pulse">Assembling Evaluation Dashboard Matrix...</p>
      </div>
    );
  }

  if (errorMessage || !seminar) {
    return (
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 max-w-lg mx-auto text-center shadow-xl mt-10">
        <div className="text-amber-500 text-5xl mb-4">⚠️</div>
        <h3 className="text-lg font-bold text-slate-200 mb-2">Failed to load Seminar Matrix</h3>
        <p className="text-slate-400 text-sm mb-6">{errorMessage || "Invalid configuration or route mismatch."}</p>
        <div className="flex justify-center gap-4">
          <button onClick={onBack} className="px-4 py-2 text-slate-300 hover:bg-slate-800 border border-slate-700 rounded-xl text-sm font-medium transition-all">
            Go Back
          </button>
          <button onClick={fetchSeminarDetails} className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-sm font-medium transition-all shadow-md">
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn min-h-screen bg-slate-950 p-1 text-slate-100">
      
      {/* Dark Navigation Sub-Header */}
      <div className="flex justify-between items-center bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-lg">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white font-bold text-sm transition-all group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Matrix list
        </button>
        <button
          onClick={exportAsImage}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-medium text-sm transition-colors shadow-md"
        >
          <Download size={16} /> Export Board Image
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Dark Input Form Module */}
        <form onSubmit={handleSaveStudent} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-4 lg:col-span-1">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <UserPlus size={18} className="text-blue-400" /> 
            {editingId ? "Modify Assessment" : "New Student Entry"}
          </h3>
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Full Name</label>
            <input
              type="text"
              placeholder="Enter student full name"
              className="w-full px-3 py-2 bg-slate-950 rounded-xl border border-slate-800 text-sm font-medium outline-none focus:border-blue-500 text-slate-200 placeholder:text-slate-600"
              value={studentForm.name}
              onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
            />
          </div>

          {/* Form Input loop with step="0.1" and empty state support */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Grammar (20)", key: "grammar", max: 20 },
              { label: "Pronunciation (20)", key: "pronunciation", max: 20 },
              { label: "Confidence (10)", key: "confidence", max: 10 },
              { label: "Dress Code (10)", key: "dress", max: 10 },
              { label: "Phonetics (10)", key: "phonetics", max: 10 },
              { label: "Content (10)", key: "content", max: 10 },
              { label: "Performance (10)", key: "performance", max: 10 },
              { label: "Questions (10)", key: "questions", max: 10 },
            ].map((field) => (
              <div key={field.key} className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase">{field.label}</label>
                <input
                  type="number"
                  step="0.1" 
                  max={field.max}
                  min={0}
                  placeholder="-"
                  className="w-full px-3 py-1.5 bg-slate-950 rounded-lg border border-slate-800 text-sm font-semibold text-slate-200 outline-none focus:border-blue-500 placeholder:text-slate-600"
                  value={studentForm[field.key] ?? ""}
                  onChange={(e) => setStudentForm({ ...studentForm, [field.key]: e.target.value })}
                />
              </div>
            ))}
          </div>

          <div className="bg-slate-950 rounded-xl p-3 flex justify-between items-center text-sm font-bold border border-slate-800">
            <span className="text-slate-400">Total Calculation:</span>
            <span className="text-lg text-blue-400 bg-blue-950/50 px-3 py-0.5 rounded-lg border border-blue-900/40">
              {calculateTotal(studentForm)} / 100
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold tracking-wide shadow-md flex items-center justify-center gap-2 transition-all"
          >
            <Save size={16} /> {editingId ? "Apply Alteration" : "Commit Record"}
          </button>
        </form>

        {/* Premium Dark Analytics Scoreboard Sheet */}
        <div ref={tableRef} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl lg:col-span-2 overflow-x-auto">
          <div className="mb-4 border-b border-slate-800 pb-3">
            <h3 className="text-lg font-bold text-slate-100">AIEL Student Scoreboard Sheet</h3>
            <p className="text-xs text-slate-400 font-medium">Batch Timing: {seminar.batchTime} • Shift: {seminar.batchShift}</p>
          </div>

          <table className="w-full text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                <th className="pb-3 pl-2">Student Particulars</th>
                <th className="pb-3 text-center">GR</th>
                <th className="pb-3 text-center">PR</th>
                <th className="pb-3 text-center">CO</th>
                <th className="pb-3 text-center">DR</th>
                <th className="pb-3 text-center">PH</th>
                <th className="pb-3 text-center">CT</th>
                <th className="pb-3 text-center">PF</th>
                <th className="pb-3 text-center">QU</th>
                <th className="pb-3 text-center text-slate-200 font-extrabold">TOT</th>
                <th className="pb-3 text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {!seminar.students || seminar.students.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-12 text-slate-500 font-medium">No candidate evaluations pushed yet.</td>
                </tr>
              ) : (
                seminar.students.map((student: any) => (
                  <tr key={student._id} className="hover:bg-slate-950/40 font-medium text-slate-300 transition-colors group">
                    <td className="py-3 pl-2 font-bold text-slate-100">{student.name}</td>
                    <td className="py-3 text-center font-semibold text-slate-400">{student.grammar}</td>
                    <td className="py-3 text-center font-semibold text-slate-400">{student.pronunciation}</td>
                    <td className="py-3 text-center font-semibold text-slate-400">{student.confidence}</td>
                    <td className="py-3 text-center font-semibold text-slate-400">{student.dress}</td>
                    <td className="py-3 text-center font-semibold text-slate-400">{student.phonetics}</td>
                    <td className="py-3 text-center font-semibold text-slate-400">{student.content}</td>
                    <td className="py-3 text-center font-semibold text-slate-400">{student.performance}</td>
                    <td className="py-3 text-center font-semibold text-slate-400">{student.questions}</td>
                    <td className="py-3 text-center font-bold text-blue-400 bg-blue-950/30 border border-blue-900/30 rounded-lg">{student.total}</td>
                    <td className="py-3 text-right pr-2">
                      <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <button type="button" onClick={() => handleEditInit(student)} className="text-slate-500 hover:text-blue-400 p-1 rounded transition-colors">
                          <Edit2 size={14} />
                        </button>
                        <button type="button" onClick={() => handleDelete(student._id)} className="text-slate-500 hover:text-rose-400 p-1 rounded transition-colors">
                          <Trash2 size={14} />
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
    </div>
  );
}