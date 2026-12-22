"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { TickCircle } from "iconsax-react";
import { allInquiries, allProperties, branches as seedBranches, type Branch, type InquiryNote, type InquiryRecord, type PropertyRecord } from "@/data/catalog";
import { currentUser, type InquiryStage, type ListingStatus } from "@/data/dashboard";
import { readInquiries } from "@/lib/customerStore";

type Ctx = {
  properties: PropertyRecord[];
  inquiries: InquiryRecord[];
  branches: Branch[];
  saveProperty: (p: PropertyRecord) => void;
  setPropertyStatus: (id: string, status: ListingStatus) => void;
  setInquiryStage: (id: string, stage: InquiryStage) => void;
  addInquiryNote: (id: string, text: string) => void;
  saveBranch: (b: Branch) => void;
  toast: (message: string) => void;
};

const AppData = createContext<Ctx | null>(null);

/** In-memory store for the prototype: module edits persist while the app is open. */
export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = useState(allProperties);
  const [inquiries, setInquiries] = useState(allInquiries);
  const [branches, setBranches] = useState(seedBranches);
  // Inquiries customers send from the public marketplace for this agency's listings join the pipeline as New.
  useEffect(() => {
    const own = new Set(allProperties.map((p) => p.id));
    const fromSite = readInquiries().filter((i) => own.has(i.propertyId));
    if (fromSite.length) setInquiries((list) => [...fromSite.filter((i) => !list.some((x) => x.id === i.id)), ...list]);
  }, []);
  const [toasts, setToasts] = useState<{ id: number; message: string }[]>([]);
  const seq = useRef(0);

  const toast = useCallback((message: string) => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      properties,
      inquiries,
      branches,
      toast,
      saveProperty: (p) =>
        setProperties((list) => (list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? p : x)) : [p, ...list])),
      setPropertyStatus: (id, status) =>
        setProperties((list) =>
          list.map((x) => (x.id === id ? { ...x, status, listed: status === "Published" && x.listed === "Draft" ? "Dec 10, 2026" : x.listed } : x)),
        ),
      setInquiryStage: (id, stage) => setInquiries((list) => list.map((x) => (x.id === id ? { ...x, stage } : x))),
      addInquiryNote: (id, text) => {
        const note: InquiryNote = { author: currentUser.fullName, time: "Just now", text };
        setInquiries((list) => list.map((x) => (x.id === id ? { ...x, notes: [note, ...x.notes] } : x)));
      },
      saveBranch: (b) =>
        setBranches((list) => (list.some((x) => x.id === b.id) ? list.map((x) => (x.id === b.id ? b : x)) : [...list, b])),
    }),
    [properties, inquiries, branches, toast],
  );

  return (
    <AppData.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="animate-pop-in flex items-center gap-2 rounded-full bg-char-700 py-2.5 pl-3 pr-4 text-[13px] font-medium text-white shadow-[var(--shadow-pop)]">
            <TickCircle size={16} variant="Bold" color="currentColor" className="text-mustard-500" />
            {t.message}
          </div>
        ))}
      </div>
    </AppData.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppData);
  if (!ctx) throw new Error("useAppData must be used inside AppDataProvider");
  return ctx;
}
