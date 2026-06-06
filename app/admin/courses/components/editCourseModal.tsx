'use client';

import { useState, useEffect } from 'react';
import { CourseUnion, CourseType } from '../page';

interface EditProps {
  course: CourseUnion;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditCourseModal({ course, onClose, onSuccess }: EditProps) {
  const [courseType] = useState<CourseType>(course.type);
  const [titleOrLanguage, setTitleOrLanguage] = useState(course.type === 'coding' ? course.language : course.title);
  const [duration, setDuration] = useState(course.duration);
  const [actualPrice, setActualPrice] = useState<number>(course.actualPrice);
  
  // Calculate discount state backward parameter placeholder mapping
  const [discountAmount, setDiscountAmount] = useState<number>(course.actualPrice - course.discountPrice);
  const [discountPrice, setDiscountPrice] = useState<number>(course.discountPrice);
  const [topicsInput, setTopicsInput] = useState(course.topics?.join(', ') || '');
  const [sortOrder, setSortOrder] = useState<number>(course.sortOrder);

  // Schema extensions
  const [lmcCharge, setLmcCharge] = useState<number>(course.type === 'english' ? course.lmcCharge : 0);
  const [projectsInput, setProjectsInput] = useState(course.type === 'coding' ? course.projects?.join(', ') || '' : '');
  const [installments, setInstallments] = useState(course.type !== 'coding' ? course.installments : []);

  useEffect(() => {
    setDiscountPrice(Math.max(0, Number(actualPrice) - Number(discountAmount)));
  }, [actualPrice, discountAmount]);

  const handleInstallmentChange = (index: number, key: 'title' | 'amount', value: string | number) => {
    const updated = [...installments];
    updated[index] = { ...updated[index], [key]: value };
    setInstallments(updated);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Record<string, any> = {
        type: courseType,
        duration,
        actualPrice,
        discountPrice,
        topics: topicsInput.split(',').map(t => t.trim()).filter(Boolean),
        sortOrder,
      };

      if (courseType === 'coding') {
        payload.language = titleOrLanguage;
        payload.projects = projectsInput.split(',').map(p => p.trim()).filter(Boolean);
      } else {
        payload.title = titleOrLanguage;
        payload.installments = installments;
        if (courseType === 'english') payload.lmcCharge = lmcCharge;
      }

      const res = await fetch(`/api/courses/update?id=${course._id}&model=${courseType}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        onSuccess();
        onClose();
      } else {
        alert(data.message || 'Mongoose dynamic node patch mismatch rejection.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/20">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-widest">Update Data Element Logs</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        <form onSubmit={handleUpdate} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Identifier Literal</label>
            <input
              type="text"
              required
              value={titleOrLanguage}
              onChange={(e) => setTitleOrLanguage(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Duration</label>
              <input
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Sort Sequence</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-slate-950/50 p-3 rounded-xl border border-slate-800/60">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Base (₹)</label>
              <input
                type="number"
                value={actualPrice}
                onChange={(e) => setActualPrice(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Discount (₹)</label>
              <input
                type="number"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-emerald-400 font-bold mb-1">Net (₹)</label>
              <input
                type="number"
                disabled
                value={discountPrice}
                className="w-full bg-slate-900/40 border border-emerald-900/20 text-emerald-400 font-bold rounded-lg px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>

          {courseType === 'english' && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">LMC Fee Parameter</label>
              <input
                type="number"
                value={lmcCharge}
                onChange={(e) => setLmcCharge(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Topics Index Scope</label>
            <input
              type="text"
              value={topicsInput}
              onChange={(e) => setTopicsInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
            />
          </div>

          {courseType === 'coding' ? (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Projects Array Matrix</label>
              <input
                type="text"
                value={projectsInput}
                onChange={(e) => setProjectsInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
              />
            </div>
          ) : (
            <div className="space-y-2 border border-slate-800/80 p-3 rounded-xl bg-slate-950/20">
              <span className="text-xs font-bold text-slate-400 block uppercase">Installment Tranches Management</span>
              {installments?.map((inst, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={inst.title}
                    onChange={(e) => handleInstallmentChange(index, 'title', e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white"
                  />
                  <input
                    type="number"
                    value={inst.amount}
                    onChange={(e) => handleInstallmentChange(index, 'amount', Number(e.target.value))}
                    className="w-24 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs text-slate-400">Abort</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-xs font-bold text-white rounded-lg">Push Patch</button>
          </div>
        </form>
      </div>
    </div>
  );
}