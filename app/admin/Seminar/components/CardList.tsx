"use client";

import { Calendar, Clock, GraduationCap, ChevronRight } from "lucide-react";

interface CardListProps {
  seminars: any[];
  onSelect: (id: string) => void;
  shiftFilter: string;
  setShiftFilter: (shift: string) => void;
}

export default function CardList({ seminars, onSelect, shiftFilter, setShiftFilter }: CardListProps) {
  const shifts = ["All", "Morning", "Noon", "Afternoon", "Evening"];

  const filteredSeminars = shiftFilter === "All" 
    ? seminars 
    : seminars.filter(s => s.batchShift === shiftFilter);

  return (
    <div className="space-y-6">
      {/* Premium Horizontal Navigation Filter (As requested in reference image) */}
      <div className="flex border-b border-slate-200 overflow-x-auto scrollbar-none gap-8">
        {shifts.map((shift) => (
          <button
            key={shift}
            onClick={() => setShiftFilter(shift)}
            className={`pb-3 font-semibold text-sm tracking-wide transition-all border-b-2 whitespace-nowrap px-1 ${
              shiftFilter === shift
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            {shift} Shift
          </button>
        ))}
      </div>

      {/* Batch Cards Grid Layout */}
      {filteredSeminars.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
          No seminar batches scheduled for this shift section.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSeminars.map((seminar) => (
            <button
              key={seminar._id}
              type="button"
              onClick={() => onSelect(String(seminar._id))}
              className="text-left bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 p-6 cursor-pointer flex flex-col justify-between group relative overflow-hidden hover:-translate-y-1"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    seminar.batchShift === 'Morning' ? 'bg-amber-50 text-amber-700' :
                    seminar.batchShift === 'Noon' ? 'bg-sky-50 text-sky-700' :
                    seminar.batchShift === 'Afternoon' ? 'bg-orange-50 text-orange-700' :
                    'bg-indigo-50 text-indigo-700'
                  }`}>
                    {seminar.batchShift}
                  </span>
                  <div className="flex items-center gap-1 bg-slate-50 text-slate-600 px-2.5 py-1 rounded-lg text-xs font-medium">
                    <GraduationCap size={14} />
                    <span>{seminar.students?.length || 0} Students</span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors duration-200 mb-4 flex items-center gap-2">
                  <Clock size={18} className="text-slate-400" /> {seminar.batchTime}
                </h3>
              </div>

              <div className="border-t border-slate-100 pt-4 mt-2 flex justify-between items-center text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} />
                  <span>
                    {new Date(seminar.batchStartDate).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})} - {new Date(seminar.batchEndDate).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}
                  </span>
                </div>
                <span className="text-blue-600 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                  Manage <ChevronRight size={14} />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}