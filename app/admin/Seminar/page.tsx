"use client";

import { useState, useEffect } from "react";
import CreateSeminar from "./components/CreateSeminar";
import CardList from "./components/CardList";
import DetailsForm from "./components/DetailsForm";
import { Plus, ListFilter } from "lucide-react";

export default function SeminarPage() {
  const [activeTab, setActiveTab] = useState<"list" | "create" | "details">("list");
  const [selectedSeminarId, setSelectedSeminarId] = useState<string | null>(null);
  const [seminars, setSeminars] = useState([]);
  const [shiftFilter, setShiftFilter] = useState<string>("All");
  const [loadingList, setLoadingList] = useState(true);

  const fetchSeminars = async () => {
    try {
      setLoadingList(true);
      const res = await fetch("/api/seminars");
      const data = await res.json();
      if (data.success) {
        setSeminars(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch seminars", err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchSeminars();
  }, []);

  // Secure click handler to pass absolute ID context
  const handleOpenDetails = (id: string) => {
    if (!id) return alert("Invalid Seminar Identifier!");
    setSelectedSeminarId(id);
    setActiveTab("details");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto bg-slate-50 min-h-screen">
      {/* Dynamic Upper Header Action bar */}
      <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Seminar Management</h1>
          <p className="text-slate-500 text-sm mt-1">Manage AIEL seminar batches and student evaluations.</p>
        </div>
        
        {activeTab !== "details" && (
          <button
            onClick={() => setActiveTab(activeTab === "list" ? "create" : "list")}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition-all duration-200"
          >
            {activeTab === "list" ? (
              <>
                <Plus size={18} /> Create New Batch
              </>
            ) : (
              <>
                <ListFilter size={18} /> View All Batches
              </>
            )}
          </button>
        )}
      </div>

      {/* Conditional Interface Rendering blocks */}
      {activeTab === "list" && (
        loadingList ? (
          <div className="text-center py-12 text-slate-400 font-medium">Loading Scheduled Batches...</div>
        ) : (
          <CardList 
            seminars={seminars} 
            onSelect={handleOpenDetails} 
            shiftFilter={shiftFilter} 
            setShiftFilter={setShiftFilter} 
          />
        )
      )}
      
      {activeTab === "create" && (
        <CreateSeminar onScheduleSuccess={() => { fetchSeminars(); setActiveTab("list"); }} />
      )}
      
      {activeTab === "details" && selectedSeminarId && (
        <DetailsForm 
          seminarId={selectedSeminarId} 
          onBack={() => { 
            setSelectedSeminarId(null); 
            fetchSeminars(); 
            setActiveTab("list"); 
          }} 
        />
      )}
    </div>
  );
}