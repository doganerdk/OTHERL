"use client";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeftRight } from "lucide-react";
import type { Hotel } from "@/lib/hotels";

interface Props {
  selected: Hotel[];
  onRemove: (id: string) => void;
  onCompare: () => void;
  onClear: () => void;
}

export default function CompareBar({ selected, onRemove, onCompare, onClear }: Props) {
  return (
    <AnimatePresence>
      {selected.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-5">
          <div className="max-w-3xl mx-auto rounded-2xl overflow-hidden shadow-2xl"
            style={{ background: "#1e2d40", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-4 px-6 py-4">
              <div className="flex items-center gap-2 flex-shrink-0">
                <ArrowLeftRight size={16} color="#c9a84c" />
                <span className="text-sm font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Karşılaştır</span>
              </div>
              <div className="flex-1 flex items-center gap-3">
                {[0, 1].map(i => (
                  <div key={i} className="flex-1">
                    {selected[i] ? (
                      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl"
                        style={{ background: "rgba(255,255,255,0.1)" }}>
                        <img src={selected[i].img} className="w-7 h-7 rounded-lg object-cover flex-shrink-0" alt="" />
                        <span className="text-sm text-white font-medium truncate flex-1"
                          style={{ fontFamily: "'DM Sans', sans-serif" }}>{selected[i].name}</span>
                        <button onClick={() => onRemove(selected[i].id)} className="opacity-50 hover:opacity-100 transition-opacity text-white text-base leading-none">×</button>
                      </motion.div>
                    ) : (
                      <div className="flex items-center justify-center px-3 py-2 rounded-xl text-sm"
                        style={{ border: "1.5px dashed rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.35)", fontFamily: "'Syne', sans-serif" }}>
                        {i === 0 ? "1. otel" : "2. otel"}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <button onClick={onClear} className="text-xs opacity-40 hover:opacity-70 text-white transition-opacity"
                  style={{ fontFamily: "'Syne', sans-serif" }}>Temizle</button>
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={onCompare} disabled={selected.length < 2}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold transition-all text-white"
                  style={{ background: selected.length >= 2 ? "#c94b2a" : "rgba(255,255,255,0.08)",
                    opacity: selected.length < 2 ? 0.5 : 1, fontFamily: "'Syne', sans-serif" }}>
                  Karşılaştır →
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
