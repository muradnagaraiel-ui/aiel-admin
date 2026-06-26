"use client";

import { useRef, useState } from "react";
import { X, Download, Sparkles } from "lucide-react";
import { toPng } from "html-to-image";
import Image from "next/image";

interface PreviewSeminarScoreboardProps {
  seminar: any;
  onClose: () => void;
}

export default function PreviewSeminarScoreboard({ seminar, onClose }: PreviewSeminarScoreboardProps) {
  const exportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Sorting Engine: Highest score sorted on top seamlessly
  const sortedStudents = seminar?.students
    ? [...seminar.students].sort((a: any, b: any) => b.total - a.total)
    : [];

  // Helper Engine: ISO Date format string to readable Month + Year formatter
  const formatBatchDate = (dateString: string, fallback: string) => {
    if (!dateString) return fallback;
    try {
      const dateObj = new Date(dateString);
      return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(dateObj);
    } catch (e) {
      return fallback;
    }
  };

  const startDateFormatted = formatBatchDate(seminar?.batchStartDate, "March 2026");
  const endDateFormatted = formatBatchDate(seminar?.batchEndDate, "June 2026");

  // Export Render Engine Handler
  const handleExportPng = async () => {
    if (!exportRef.current) return;
    try {
      setIsExporting(true);
      
      const dataUrl = await toPng(exportRef.current, {
        cacheBust: true,
        backgroundColor: "#ffffff",
        style: {
          padding: "16px",
          borderRadius: "0px",
        }
      });

      const link = document.createElement("a");
      link.download = `AIEL-Scoreboard-Batch-${seminar?.batchTime || "Report"}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Export component pipeline failed:", err);
      alert("Failed to compile high-resolution scoreboard image asset.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 mb-120 flex items-center justify-center p-2 overflow-y-auto">
      {/* Dynamic Glassmorphism Background Blocker Blur */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />

      {/* ─── MODAL CONTAINER FRAME ─── */}
      <div className="bg-[#070b19] border border-white/10 rounded-2xl w-[95vw] max-w-[1280px] shadow-2xl relative z-10 my-4 overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Header Action Control Panel */}
        <div className="p-3 border-b border-white/5 flex justify-between items-center bg-[#090f30]/80 backdrop-blur-sm sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <Sparkles size={16} className="text-violet-400 animate-pulse" />
            <h3 className="text-xs font-black uppercase tracking-widest text-white">Official Scoreboard Layout Matrix</h3>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleExportPng}
              disabled={isExporting || sortedStudents.length === 0}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-1.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg disabled:opacity-40 cursor-pointer active:scale-[0.98]"
            >
              <Download size={14} />
              {isExporting ? "Compiling..." : "Export Official Image"}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ─── EXPORTABLE WHITE SHEET COMPONENT ─── */}
        <div className="overflow-x-auto p-4 flex-1 bg-slate-900">
          <div 
            ref={exportRef} 
            className="w-full min-w-[1024px] bg-white p-5 text-slate-900 font-sans shadow-xl border border-slate-200"
          >
            {/* TOP HEADER BLOCK SECTION */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 gap-2">
              <div className="w-[22%] shrink-0">
                <Image 
                  src="/americanSeminar.png" 
                  alt="American Institute Logo" 
                  width={290} 
                  height={90} 
                  className="object-contain"
                  priority
                />
              </div>

              <div className="text-center flex-1">
                <h1 className="text-2xl font-black tracking-tight text-[#0f1e54] uppercase">AIEL SEMINAR SCOREBOARD SHEET</h1>
                <p className="text-rose-600 font-extrabold text-xs tracking-wide mt-0.5">Student Debate Performance Scorecard</p>
              </div>

              {/* Seminar Operational Meta Info Boxes */}
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-700">
                <div className="border border-slate-200 px-2 py-1 rounded-md bg-slate-50/50">
                  <span className="text-slate-400 block text-[8px] uppercase font-black">Batch Timing</span>
                  {seminar?.batchTime || "4:00 PM - 5:00 PM"}
                </div>
                <div className="border border-slate-200 px-2 py-1 rounded-md bg-slate-50/50">
                  <span className="text-slate-400 block text-[8px] uppercase font-black">Batch Shift</span>
                  {seminar?.batchShift || "Evening"}
                </div>
                <div className="border border-slate-200 px-2 py-1 rounded-md bg-slate-50/50">
                  <span className="text-slate-400 block text-[8px] uppercase font-black">Start Date</span>
                  {startDateFormatted}
                </div>
                <div className="border border-slate-200 px-2 py-1 rounded-md bg-slate-50/50">
                  <span className="text-slate-400 block text-[8px] uppercase font-black">End Date</span>
                  {endDateFormatted}
                </div>
              </div>
            </div>

            {/* TABULAR ASSESSMENT MATRIX GRID SHEET */}
            <div className="mt-4 border border-slate-300 rounded-lg overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse table-fixed text-[11px]">
                <thead>
                  {/* Category Section Row Headings (Perfectly Integrated Unified Header Flow) */}
                  <tr className="text-white text-center font-black uppercase text-[10px] tracking-wider h-9">
                    <th colSpan={3} className="bg-[#0f1e54] text-left pl-3 border-r border-white/10 w-[28%]">CANDIDATE METADATA</th>
                    <th colSpan={2} className="bg-[#c20017] border-r border-white/10 px-1 w-[18%]">LANGUAGE SKILLS (40 MARKS)</th>
                    <th colSpan={6} className="bg-[#1a365d] border-r border-white/10 px-1 w-[46%]">COMMUNICATION & PRESENTATION (60 MARKS)</th>
                    {/* Unified single-block styling context for the entire Total stack right from top */}
                    <th rowSpan={1} className="bg-slate-900 text-center w-[8%] border-b border-white/10">TOTAL</th>
                  </tr>
                  {/* Detailed Field Sub-Columns Row Headers */}
                  <tr className="bg-slate-100 text-slate-900 font-extrabold text-center border-b border-slate-300 uppercase text-[9px] tracking-tight h-11">
                    {/* Minimal S.No spacing matching exact content boundary */}
                    <th className="border-r border-slate-300 text-center w-[4%] px-0.5">S.No</th>
                    <th className="px-2 border-r border-slate-300 text-left w-[12%]">Student Name</th>
                    <th className="px-2 border-r border-slate-300 text-left w-[12%]">Topic Name</th>
                    <th className="border-r border-slate-300 bg-rose-50/40 text-center px-0.5 w-[9%]">Grammar<br/><span className="text-[8px] text-slate-500 font-bold">(20)</span></th>
                    <th className="border-r border-slate-300 bg-rose-50/40 text-center px-0.5 w-[9%]">Pronunciation<br/><span className="text-[8px] text-slate-500 font-bold">(20)</span></th>
                    <th className="border-r border-slate-300 bg-blue-50/20 text-center px-0.5 w-[7.6%]">Confidence<br/><span className="text-[8px] text-slate-500 font-bold">(10)</span></th>
                    <th className="border-r border-slate-300 bg-blue-50/20 text-center px-0.5 w-[7.6%]">Dress &<br/>Grooming<br/><span className="text-[8px] text-slate-500 font-bold">(10)</span></th>
                    <th className="border-r border-slate-300 bg-blue-50/20 text-center px-0.5 w-[7.6%]">Phonetics<br/><span className="text-[8px] text-slate-500 font-bold">(10)</span></th>
                    <th className="border-r border-slate-300 bg-blue-50/20 text-center px-0.5 w-[7.6%]">Content<br/><span className="text-[8px] text-slate-500 font-bold">(10)</span></th>
                    <th className="border-r border-slate-300 bg-blue-50/20 text-center px-0.5 w-[7.6%]">Performance<br/><span className="text-[8px] text-slate-500 font-bold">(10)</span></th>
                    <th className="border-r border-slate-300 bg-blue-50/20 text-center px-0.5 w-[7.6%]">Questions<br/><span className="text-[8px] text-slate-500 font-bold">(10)</span></th>
                    <th className="bg-slate-900 text-white font-black text-center w-[8%] text-[8px] text-slate-400 font-normal py-1">(100)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-bold text-slate-900 text-[11px]">
                  {sortedStudents.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="text-center py-8 text-slate-500 font-black tracking-widest uppercase text-[9px]">No candidate valuations tracked yet in database.</td>
                    </tr>
                  ) : (
                    sortedStudents.map((student: any, idx: number) => (
                      <tr key={student._id || idx} className="hover:bg-slate-50 transition-colors text-center h-11">
                        {/* Compact S.No Row Item Column */}
                        <td className="border-r border-slate-200 font-black text-center text-xs px-0.5">
                          {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1}
                        </td>
                        {/* Smooth Wrapped Balanced Text Cells */}
                        <td className="px-2 border-r border-slate-200 text-left font-black text-[#0f1e54] text-xs whitespace-normal break-words capitalize">{student.name}</td>
                        <td className="px-2 border-r border-slate-200 text-left font-medium italic text-slate-500 text-xs whitespace-normal break-words capitalize">{student.topicName || "Not Specified"}</td>
                        
                        <td className="border-r border-slate-200 bg-rose-50/10 font-black text-slate-950 text-xs">{student.grammar}</td>
                        <td className="border-r border-slate-200 bg-rose-50/10 font-black text-slate-950 text-xs">{student.pronunciation}</td>
                        <td className="border-r border-slate-200 bg-blue-50/5 font-black text-slate-950 text-xs">{student.confidence}</td>
                        <td className="border-r border-slate-200 bg-blue-50/5 font-black text-slate-950 text-xs">{student.dress}</td>
                        <td className="border-r border-slate-200 bg-blue-50/5 font-black text-slate-950 text-xs">{student.phonetics}</td>
                        <td className="border-r border-slate-200 bg-blue-50/5 font-black text-slate-950 text-xs">{student.content}</td>
                        <td className="border-r border-slate-200 bg-blue-50/5 font-black text-slate-950 text-xs">{student.performance}</td>
                        <td className="border-r border-slate-200 bg-blue-50/5 font-black text-slate-950 text-xs">{student.questions}</td>
                        <td className="font-black text-blue-700 bg-slate-50 text-xs">{student.total}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* LOWER BOTTOM SYSTEM PARAMETERS */}
            <div className="grid grid-cols-1 md:grid-cols-3 mt-4 gap-4 pt-3 border-t border-slate-200 text-slate-900 font-bold">
              {/* Left Column: Explicit Solid Red Top Header Parameter Card */}
              <div className="border border-red-600 rounded-lg overflow-hidden flex flex-col bg-white">
                <div className="bg-red-600 text-white text-[10px] font-black text-center py-1 uppercase tracking-wider">
                  Marks Breakdown
                </div>
                <div className="p-2 flex items-center justify-between flex-1 bg-slate-50/30">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[10px] text-slate-800 font-extrabold w-full">
                    <div className="flex justify-between border-b border-slate-100 pb-0.5"><span>Grammar:</span> <span className="text-slate-900 font-black">20</span></div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5"><span>Phonetics:</span> <span className="text-slate-900 font-black">10</span></div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5"><span>Pronunciation:</span> <span className="text-slate-900 font-black">20</span></div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5"><span>Content:</span> <span className="text-slate-900 font-black">10</span></div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5"><span>Confidence:</span> <span className="text-slate-900 font-black">10</span></div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5"><span>Performance:</span> <span className="text-slate-900 font-black">10</span></div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5"><span>Dress & Grooming:</span> <span className="text-slate-900 font-black">10</span></div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5"><span>Questions:</span> <span className="text-slate-900 font-black">10</span></div>
                  </div>
                  <div className="text-center border-l border-slate-300 pl-3 ml-2 shrink-0">
                    <span className="text-[8px] uppercase tracking-wider block font-black text-slate-400">Total</span>
                    <span className="text-xl font-black text-red-600 leading-none">100</span>
                  </div>
                </div>
              </div>

              {/* Middle Column: Notes Section */}
              <div className="text-[9px] text-slate-700 space-y-0.5 font-bold pl-1">
                <span className="font-black text-slate-900 uppercase block tracking-wider text-[10px] mb-1">NOTE:</span>
                <p>• Total Marks: 100 System Unit Array Mapping</p>
                <p>• Language Skills (40 Marks): Grammar, Pronunciation, Confidence</p>
                <p>• Communication & Presentation (60 Marks): Confidence, Dress & Grooming, Phonetics, Content, Performance, Questions</p>
                <p>• Scores are evaluated out of the maximum marks mentioned.</p>
              </div>

              {/* Right Column: Dynamic Evaluator Area */}
              <div className="flex flex-col items-center justify-end text-center pr-2">
                <div className="h-10 w-28 relative flex items-center justify-center">
                  <Image 
                    src="/ownersign.png" 
                    alt="Authorized Signature Matrix" 
                    width={100} 
                    height={35} 
                    className="object-contain"
                  />
                </div>
                <div className="w-40 border-t border-slate-300 pt-1">
                  <span className="text-[10px] font-black text-[#0f1e54] block leading-none">Evaluator Signature</span>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">(Evaluator)</span>
                </div>
              </div>
            </div>

            {/* LOWEST BOTTOM FOOTER */}
            <div className="mt-4 pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[9px] font-bold text-slate-500 uppercase tracking-wider gap-2">
              <div className="flex items-center gap-1">🌐 Website: <span className="text-blue-600 font-black lowercase">www.aiel-user.vercel.app</span></div>
              <div className="flex items-center gap-1"> Phone: <span className="text-slate-900 font-black">+91 73516 26329</span></div>
              <div className="flex items-center gap-1 text-right max-w-md">📍 Address: Near Vansh Electronics, 2nd Floor, Railway Road Muradnagar, Ghaziabad, Uttar Pradesh 201206</div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}