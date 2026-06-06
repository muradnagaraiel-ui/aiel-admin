'use client';

import { useState, useEffect } from 'react';
import { CourseType } from '../page';

interface AddModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddCourseModal({ onClose, onSuccess }: AddModalProps) {
  const [courseType, setCourseType] = useState<CourseType>('computer');
  
  // Shared common baseline primitives
  const [titleOrLanguage, setTitleOrLanguage] = useState('');
  const [duration, setDuration] = useState('');
  const [actualPrice, setActualPrice] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [discountPrice, setDiscountPrice] = useState<number>(0);
  const [topicsInput, setTopicsInput] = useState('');
  const [sortOrder, setSortOrder] = useState<number>(0);

  // Model schema condition extensions
  const [lmcCharge, setLmcCharge] = useState<number>(0);
  const [projectsInput, setProjectsInput] = useState('');
  const [installments, setInstallments] = useState<{ title: string; amount: number }[]>([
    { title: '1st Installment', amount: 0 }
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-evaluator rule: discount deduction calculus
  useEffect(() => {
    const base = Number(actualPrice) || 0;
    const cut = Number(discountAmount) || 0;
    setDiscountPrice(Math.max(0, base - cut));
  }, [actualPrice, discountAmount]);

  const handleInstallmentChange = (index: number, key: 'title' | 'amount', value: string | number) => {
    const updated = [...installments];
    updated[index] = { ...updated[index], [key]: value };
    setInstallments(updated);
  };

  const appendInstallmentRow = () => {
    setInstallments([...installments, { title: `${installments.length + 1}nd Installment`, amount: 0 }]);
  };

  const removeInstallmentRow = (index: number) => {
    setInstallments(installments.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleOrLanguage || actualPrice <= 0) return alert('Fill core price specs.');

    try {
      setIsSubmitting(true);
      
      // Parse multi-string arrays
      const topics = topicsInput.split(',').map(t => t.trim()).filter(Boolean);
      const projects = projectsInput.split(',').map(p => p.trim()).filter(Boolean);

      const payload: Record<string, any> = {
        type: courseType,
        duration,
        actualPrice,
        discountPrice, // Handed calculated parameter directly
        topics,
        sortOrder,
      };

      if (courseType === 'coding') {
        payload.language = titleOrLanguage;
        payload.projects = projects;
      } else {
        payload.title = titleOrLanguage;
        payload.installments = installments;
        if (courseType === 'english') {
          payload.lmcCharge = lmcCharge;
        }
      }

      const res = await fetch(`/api/courses/create?model=${courseType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        onSuccess();
        onClose();
      } else {
        alert(data.message || 'Mongoose persistence reject anomaly.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top bar descriptor */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/40 flex justify-between items-center">
          <h2 className="text-lg font-black text-white uppercase tracking-wider">Deploy Course Element</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
          
          {/* Main model router switcher */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Target Schema Target</label>
            <select
              value={courseType}
              onChange={(e) => {
                setCourseType(e.target.value as CourseType);
                setTitleOrLanguage('');
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-violet-500 font-medium transition-colors"
            >
              <option value="computer">🖥️ ComputerCourse Collection</option>
              <option value="english">🇬🇧 EnglishCourse Collection</option>
              <option value="coding">🚀 CodingCourse Collection</option>
            </select>
          </div>

          {/* Morphing Name Inputs labels */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                {courseType === 'coding' ? 'Programming Language Name' : 'Course Title Name'}
              </label>
              <input
                type="text"
                required
                placeholder={courseType === 'coding' ? 'e.g. Next.js & TypeScript' : 'e.g. Advance Excel Pro'}
                value={titleOrLanguage}
                onChange={(e) => setTitleOrLanguage(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Duration Span</label>
              <input
                type="text"
                required
                placeholder="e.g. 3 Months / 90 Days"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {/* Pricing Calculation Vector Grid */}
          <div className="bg-slate-950/40 p-4 border border-slate-800/80 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Base Price (₹)</label>
              <input
                type="number"
                min="0"
                required
                value={actualPrice || ''}
                onChange={(e) => setActualPrice(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Discount Code (₹)</label>
              <input
                type="number"
                min="0"
                value={discountAmount || ''}
                onChange={(e) => setDiscountAmount(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-emerald-500 mb-1">Discounted Price (₹)</label>
              <input
                type="number"
                disabled
                value={discountPrice}
                className="w-full bg-slate-900/60 border border-emerald-900/40 text-emerald-400 font-extrabold rounded-lg px-3 py-2 text-sm cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Sort Order</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {/* Conditional layout variations per type specified */}
          {courseType === 'english' && (
            <div className="animate-in slide-in-from-top-1 duration-200">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">LMC Charge (₹)</label>
              <input
                type="number"
                value={lmcCharge || ''}
                onChange={(e) => setLmcCharge(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Topics (Comma separated)</label>
            <input
              type="text"
              placeholder="HTML, CSS, Git, Docker"
              value={topicsInput}
              onChange={(e) => setTopicsInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>

          {courseType === 'coding' ? (
            <div className="animate-in slide-in-from-top-1 duration-200">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Projects Mapped (Comma separated)</label>
              <input
                type="text"
                placeholder="E-Commerce Store, Chat Application"
                value={projectsInput}
                onChange={(e) => setProjectsInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          ) : (
            // Installments arrays input maps for computer/english targets
            <div className="border border-slate-800 bg-slate-950/20 p-4 rounded-xl space-y-3 animate-in slide-in-from-top-1 duration-200">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Installments Breakup Tracker</h4>
                <button
                  type="button"
                  onClick={appendInstallmentRow}
                  className="text-[11px] text-violet-400 hover:text-violet-300 font-bold"
                >
                  ＋ Add Phase Row
                </button>
              </div>

              {installments.map((inst, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={inst.title}
                    onChange={(e) => handleInstallmentChange(index, 'title', e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                    placeholder="Title"
                  />
                  <input
                    type="number"
                    value={inst.amount || ''}
                    onChange={(e) => handleInstallmentChange(index, 'amount', Number(e.target.value))}
                    className="w-32 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                    placeholder="Amount"
                  />
                  {installments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeInstallmentRow(index)}
                      className="text-red-500 text-xs px-2"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Footer Save Row Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800 bg-slate-900 sticky bottom-0">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs text-slate-400 font-bold">Close</button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-xs uppercase tracking-wider font-bold text-white rounded-xl shadow-lg shadow-violet-500/10 disabled:opacity-50"
            >
              {isSubmitting ? 'Syncing Schema...' : 'Commit Save'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}