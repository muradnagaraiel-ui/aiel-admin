"use client";

import { useState } from "react";
import { Calendar, Clock, GraduationCap, ChevronRight, Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";

interface CardListProps {
  seminars: any[];
  onSelect: (id: string) => void;
  shiftFilter: string;
  setShiftFilter: (shift: string) => void;
}

export default function CardList({ seminars, onSelect, shiftFilter, setShiftFilter }: CardListProps) {
  const shifts = ["All", "Morning", "Noon", "Afternoon", "Evening"];
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetedSeminarId, setTargetedSeminarId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ text: "", isError: false });

  const filteredSeminars = shiftFilter === "All" 
    ? seminars 
    : seminars.filter(s => s.batchShift === shiftFilter);

  // Helper to check if a seminar already has an uploaded image URL
  const getSeminarImage = (id: string | null) => {
    if (!id) return "";
    const target = seminars.find(s => String(s._id) === id);
    return target?.scoreImageUrl || target?.seminarScoreUrl || "";
  };

  // Modal handlers
  const openUploadModal = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Stop card redirection click bubble
    setTargetedSeminarId(id);
    setSelectedFile(null); // Clear previous selection context buffer
    setFeedbackMsg({ text: "", isError: false });
    setIsModalOpen(true);
  };

  const closeUploadModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setTargetedSeminarId(null);
    setSelectedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetedSeminarId || !selectedFile) return;

    setIsSubmitting(true);
    setFeedbackMsg({ text: "", isError: false });

    try {
      // Create Multipart FormData Instance
      const formData = new FormData();
      formData.append("seminarId", targetedSeminarId);
      formData.append("image", selectedFile);

      const response = await fetch("/api/seminars/seminar-score-url", {
        method: "POST",
        body: formData, // No application/json headers needed
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Failed to upload scoreboard asset.");

      setFeedbackMsg({ text: "Scoreboard uploaded successfully!", isError: false });
      setTimeout(() => {
        closeUploadModal();
        // Option to reload or update parent client state stream here if needed
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      setFeedbackMsg({ text: err.message || "Something went wrong during upload.", isError: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check if current target modal has an existing asset image 
  const hasExistingImage = Boolean(getSeminarImage(targetedSeminarId));

  return (
    <div className="space-y-6">
      {/* ─── DARK HORIZONTAL NAVIGATION FILTER ─── */}
      <div className="flex border-b border-white/5 overflow-x-auto scrollbar-none gap-8">
        {shifts.map((shift) => (
          <button
            key={shift}
            onClick={() => setShiftFilter(shift)}
            className={`pb-3 font-bold text-xs uppercase tracking-widest transition-all border-b-2 whitespace-nowrap px-1 cursor-pointer ${
              shiftFilter === shift
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            {shift === "All" ? "All Shifts" : `${shift} Shift`}
          </button>
        ))}
      </div>

      {/* ─── BATCH CARDS GRID LAYOUT ─── */}
      {filteredSeminars.length === 0 ? (
        <div className="bg-[#090f30]/20 rounded-2xl border border-dashed border-white/10 p-12 text-center text-slate-500 font-medium text-sm">
          No seminar batches scheduled for this shift section.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSeminars.map((seminar) => {
            const hasImg = Boolean(seminar.scoreImageUrl || seminar.seminarScoreUrl);
            return (
              <div
                key={seminar._id}
                onClick={() => onSelect(String(seminar._id))}
                className="text-left bg-[#090f30]/40 border border-white/5 rounded-2xl p-6 flex flex-col justify-between group relative overflow-hidden transition-all duration-300 hover:border-white/10 hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.6)] hover:-translate-y-1 cursor-pointer"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      seminar.batchShift === 'Morning' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      seminar.batchShift === 'Noon' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                      seminar.batchShift === 'Afternoon' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                      'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {seminar.batchShift}
                    </span>
                    <div className="flex items-center gap-1 bg-white/[0.04] text-slate-400 border border-white/5 px-2.5 py-1 rounded-lg text-xs font-semibold">
                      <MakeGraduationCapIcon size={14} className="text-blue-400" />
                      <span>{seminar.students?.length || 0} Students</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-black text-white group-hover:text-blue-400 transition-colors duration-200 mb-4 flex items-center gap-2.5">
                    <Clock size={18} className="text-slate-500" /> {seminar.batchTime}
                  </h3>
                </div>

                {/* Action Area */}
                <div className="border-t border-white/5 pt-4 mt-2 space-y-4">
                  <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={14} className="text-slate-500" />
                      <span>
                        {new Date(seminar.batchStartDate).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})} - {new Date(seminar.batchEndDate).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}
                      </span>
                    </div>
                    <span className="text-blue-400 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-0.5 text-xs uppercase tracking-wider">
                      Manage <ChevronRight size={14} />
                    </span>
                  </div>

                  {/* Upload Action Button Frame */}
                  <button
                    type="button"
                    onClick={(e) => openUploadModal(e, String(seminar._id))}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold tracking-wide uppercase transition-all border cursor-pointer ${
                      hasImg 
                        ? "bg-amber-500/5 hover:bg-amber-500/10 text-amber-400 hover:text-amber-300 border-amber-500/20" 
                        : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border-white/5"
                    }`}
                  >
                    <Upload size={14} />
                    {hasImg ? "Update Scoreboard Image" : "Upload Scoreboard Image"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── DYNAMIC BACKDROP SCOREBOARD UPLOAD MODAL ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity" 
            onClick={closeUploadModal}
          />
          
          <div className="bg-[#090f30] border border-white/10 rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={closeUploadModal}
              disabled={isSubmitting}
              className="absolute top-5 right-5 text-slate-400 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="mb-6 flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border ${hasExistingImage ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                <ImageIcon size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  {hasExistingImage ? "Replace Scoreboard File" : "Upload Scoreboard File"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {hasExistingImage ? "Select a new layout image to replace the current database image" : "Upload an image format asset sheet directly to ImageKit"}
                </p>
              </div>
            </div>

            <form onSubmit={handleScoreSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                  Select Scoreboard Image
                </label>
                <div className="relative border-2 border-dashed border-white/15 hover:border-white/25 rounded-2xl p-4 transition-colors flex flex-col items-center justify-center gap-2 bg-white/[0.02]">
                  <input
                    type="file"
                    accept="image/*"
                    required
                    disabled={isSubmitting}
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <Upload size={24} className="text-slate-500" />
                  <span className="text-xs text-slate-400 font-medium text-center truncate max-w-xs">
                    {selectedFile ? selectedFile.name : "Click or drag image to attach"}
                  </span>
                </div>
              </div>

              {feedbackMsg.text && (
                <div className={`text-xs font-bold p-3 rounded-xl border ${
                  feedbackMsg.isError 
                    ? "text-red-400 bg-red-500/10 border-red-500/20" 
                    : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                }`}>
                  {feedbackMsg.text}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeUploadModal}
                  disabled={isSubmitting}
                  className="flex-1 h-11 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 text-slate-300 text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-40 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !selectedFile}
                  className={`flex-1 h-11 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                    hasExistingImage 
                      ? "bg-amber-600 hover:bg-amber-500 shadow-amber-950/50" 
                      : "bg-blue-600 hover:bg-blue-500 shadow-blue-950/50"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Uploading...
                    </>
                  ) : (
                    hasExistingImage ? "Overwrite Image" : "Execute Upload"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Wrapper Helper
function MakeGraduationCapIcon({ ...props }) {
  return <GraduationCap {...props} />;
}