"use client";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Star } from "lucide-react";
import type { Hotel } from "@/lib/hotels";
import { useLang } from "./LangContext";
import { T } from "@/lib/i18n";

interface Props {
  open: boolean;
  hotels: Hotel[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onView: (hotel: Hotel) => void;
}

export default function FavoritesPanel({ open, hotels, onClose, onRemove, onView }: Props) {
  const { lang } = useLang();
  const t = T[lang];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90]" style={{ background: "rgba(0,0,0,0.3)" }}
            onClick={onClose} />
          <motion.div
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 bottom-0 z-[95] w-full max-w-sm overflow-y-auto"
            style={{ background: "var(--paper, #f7f5f0)", borderLeft: "1px solid var(--border, #e5e0d8)" }}>

            <div className="sticky top-0 flex items-center justify-between px-6 py-5"
              style={{ background: "var(--paper, #f7f5f0)", borderBottom: "1px solid var(--border, #e5e0d8)" }}>
              <div className="flex items-center gap-2">
                <Heart size={16} color="#c94b2a" fill="#c94b2a" />
                <h2 className="font-display text-xl" style={{ color: "var(--ink, #0a0a0f)" }}>{t.favorites}</h2>
                {hotels.length > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                    style={{ background: "#c94b2a", fontFamily: "'Syne', sans-serif" }}>{hotels.length}</span>
                )}
              </div>
              <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: "var(--cream, #ede9e0)" }}>
                <X size={16} />
              </button>
            </div>

            <div className="p-4">
              {hotels.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-5xl mb-4">🤍</div>
                  <p className="font-display text-lg" style={{ color: "var(--ink, #0a0a0f)" }}>{t.noFavs}</p>
                  <p className="text-sm mt-1" style={{ color: "var(--muted, #8a8070)" }}>
                    {lang === "tr" ? "Otel kartlarındaki ❤️ butonuna tıklayın" : "Click the ❤️ button on any hotel card"}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {hotels.map((hotel, i) => (
                    <motion.div key={hotel.id}
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="rounded-2xl overflow-hidden cursor-pointer group"
                      style={{ background: "var(--card, #fff)", border: "1.5px solid var(--border, #e5e0d8)" }}>
                      <div className="flex gap-3 p-3">
                        <div className="w-20 h-16 rounded-xl overflow-hidden flex-shrink-0">
                          <img src={hotel.img} alt={hotel.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-display text-sm leading-tight truncate mb-0.5">{hotel.name}</div>
                          <div className="text-xs mb-1" style={{ color: "var(--muted, #8a8070)" }}>{hotel.area}</div>
                          <div className="flex items-center gap-1.5">
                            {Array.from({ length: hotel.stars }).map((_, j) => <Star key={j} size={9} fill="#f5c518" stroke="none" />)}
                            <span className="text-xs font-bold" style={{ color: "#059669", fontFamily: "'Syne', sans-serif" }}>{hotel.score}</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <button onClick={() => onView(hotel)}
                            className="text-xs px-2.5 py-1.5 rounded-lg font-bold text-white"
                            style={{ background: "#1e2d40", fontFamily: "'Syne', sans-serif" }}>
                            {lang === "tr" ? "Gör" : "View"}
                          </button>
                          <button onClick={() => onRemove(hotel.id)}
                            className="text-xs px-2.5 py-1.5 rounded-lg font-bold"
                            style={{ background: "var(--cream, #ede9e0)", color: "#c94b2a", fontFamily: "'Syne', sans-serif" }}>
                            {lang === "tr" ? "Çıkar" : "Remove"}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
