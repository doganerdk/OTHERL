"use client";
import { motion } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";
import { useLang } from "./LangContext";
import { T } from "@/lib/i18n";

interface Filters { maxPrice: number; stars: number[]; minScore: number; }
interface Props { filters: Filters; onChange: (f: Filters) => void; }

export default function FilterSidebar({ filters, onChange }: Props) {
  const { lang } = useLang();
  const t = T[lang];
  const scoreOptions = [{ label: t.all, val: 0 }, { label: "7+", val: 7 }, { label: "8+", val: 8 }, { label: "9+", val: 9 }];

  return (
    <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
      className="w-60 flex-shrink-0 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <SlidersHorizontal size={15} style={{ color: "#c94b2a" }} />
        <span className="font-bold text-sm uppercase tracking-wider" style={{ fontFamily: "'Syne', sans-serif", color: "var(--ink, #0a0a0f)" }}>{t.filters}</span>
      </div>

      {/* Price */}
      <div className="rounded-2xl p-4" style={{ background: "var(--card, #fff)", border: "1px solid var(--border, #e5e0d8)" }}>
        <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--muted, #8a8070)", fontFamily: "'Syne', sans-serif" }}>{t.maxPrice}</div>
        <input type="range" min={500} max={10000} step={100} value={filters.maxPrice}
          onChange={e => onChange({ ...filters, maxPrice: parseInt(e.target.value) })} />
        <div className="flex justify-between mt-2">
          <span className="text-xs" style={{ color: "var(--muted, #8a8070)" }}>₺500</span>
          <span className="text-sm font-bold" style={{ color: "#c94b2a", fontFamily: "'Syne', sans-serif" }}>₺{filters.maxPrice.toLocaleString("tr-TR")}</span>
        </div>
      </div>

      {/* Stars */}
      <div className="rounded-2xl p-4" style={{ background: "var(--card, #fff)", border: "1px solid var(--border, #e5e0d8)" }}>
        <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--muted, #8a8070)", fontFamily: "'Syne', sans-serif" }}>{t.stars}</div>
        <div className="flex flex-wrap gap-2">
          {[3, 4, 5].map(s => {
            const active = filters.stars.includes(s);
            return (
              <motion.button key={s} whileTap={{ scale: 0.92 }}
                onClick={() => onChange({ ...filters, stars: active ? filters.stars.filter(x => x !== s) : [...filters.stars, s] })}
                className="px-3 py-1.5 rounded-xl text-sm font-bold transition-all"
                style={{ background: active ? "#c94b2a" : "var(--cream, #ede9e0)", color: active ? "#fff" : "var(--ink, #0a0a0f)",
                  border: `1.5px solid ${active ? "#c94b2a" : "var(--border, #e5e0d8)"}` }}>
                {"★".repeat(s)}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Score */}
      <div className="rounded-2xl p-4" style={{ background: "var(--card, #fff)", border: "1px solid var(--border, #e5e0d8)" }}>
        <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--muted, #8a8070)", fontFamily: "'Syne', sans-serif" }}>{t.minScore}</div>
        <div className="grid grid-cols-2 gap-2">
          {scoreOptions.map(opt => {
            const active = filters.minScore === opt.val;
            return (
              <motion.button key={opt.val} whileTap={{ scale: 0.92 }}
                onClick={() => onChange({ ...filters, minScore: opt.val })}
                className="py-2 rounded-xl text-sm font-bold transition-all"
                style={{ background: active ? "#1e2d40" : "var(--cream, #ede9e0)", color: active ? "#fff" : "var(--ink, #0a0a0f)",
                  border: `1.5px solid ${active ? "#1e2d40" : "var(--border, #e5e0d8)"}` }}>
                {opt.label}
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.aside>
  );
}
