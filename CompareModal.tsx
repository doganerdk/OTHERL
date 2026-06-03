"use client";
import { motion } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";

interface Filters {
  maxPrice: number;
  stars: number[];
  minScore: number;
}

interface Props { filters: Filters; onChange: (f: Filters) => void; }

export default function FilterSidebar({ filters, onChange }: Props) {
  const starOptions = [3, 4, 5];
  const scoreOptions = [{ label: "Tümü", val: 0 }, { label: "7+", val: 7 }, { label: "8+", val: 8 }, { label: "9+", val: 9 }];

  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="w-64 flex-shrink-0 space-y-4"
    >
      <div className="flex items-center gap-2 mb-2">
        <SlidersHorizontal size={16} style={{ color: "var(--rust)" }} />
        <span className="font-ui font-700 text-sm uppercase tracking-wider" style={{ color: "var(--ink)" }}>Filtreler</span>
      </div>

      {/* Price */}
      <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid var(--border)" }}>
        <div className="text-xs font-ui font-700 uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Maks. Gecelik Fiyat</div>
        <input type="range" min={500} max={10000} step={100} value={filters.maxPrice}
          onChange={e => onChange({ ...filters, maxPrice: parseInt(e.target.value) })} />
        <div className="flex justify-between mt-2">
          <span className="text-xs" style={{ color: "var(--muted)" }}>₺500</span>
          <span className="text-sm font-ui font-700" style={{ color: "var(--rust)" }}>₺{filters.maxPrice.toLocaleString("tr-TR")}</span>
        </div>
      </div>

      {/* Stars */}
      <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid var(--border)" }}>
        <div className="text-xs font-ui font-700 uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Yıldız Sayısı</div>
        <div className="flex flex-wrap gap-2">
          {starOptions.map(s => {
            const active = filters.stars.includes(s);
            return (
              <motion.button key={s} whileTap={{ scale: 0.92 }}
                onClick={() => onChange({ ...filters, stars: active ? filters.stars.filter(x => x !== s) : [...filters.stars, s] })}
                className="px-3 py-1.5 rounded-xl text-sm font-ui font-600 transition-all"
                style={{ background: active ? "var(--rust)" : "var(--cream)", color: active ? "#fff" : "var(--ink)", border: `1.5px solid ${active ? "var(--rust)" : "var(--border)"}` }}>
                {"★".repeat(s)}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Min score */}
      <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid var(--border)" }}>
        <div className="text-xs font-ui font-700 uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Minimum Puan</div>
        <div className="grid grid-cols-2 gap-2">
          {scoreOptions.map(opt => {
            const active = filters.minScore === opt.val;
            return (
              <motion.button key={opt.val} whileTap={{ scale: 0.92 }}
                onClick={() => onChange({ ...filters, minScore: opt.val })}
                className="py-2 rounded-xl text-sm font-ui font-700 transition-all"
                style={{ background: active ? "var(--slate)" : "var(--cream)", color: active ? "#fff" : "var(--ink)", border: `1.5px solid ${active ? "var(--slate)" : "var(--border)"}` }}>
                {opt.label}
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.aside>
  );
}
