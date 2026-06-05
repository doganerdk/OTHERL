"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, TrendingDown, TrendingUp, Minus } from "lucide-react";
import type { Hotel } from "@/lib/hotels";
import { useLang } from "./LangContext";
import { T } from "@/lib/i18n";

interface Props { hotel: Hotel | null; onClose: () => void; }

type DayType = "cheap" | "average" | "high";

interface CalDay { date: string; type: DayType; }

const TYPE_COLOR = { cheap: "#059669", average: "#2563eb", high: "#dc2626" };
const TYPE_BG = { cheap: "rgba(5,150,105,0.12)", average: "rgba(37,99,235,0.1)", high: "rgba(220,38,38,0.1)" };

export default function PriceCalendar({ hotel, onClose }: Props) {
  const { lang } = useLang();
  const t = T[lang];
  const [days, setDays] = useState<CalDay[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hotel) return;
    setLoading(true);
    // chk_out = 3 months from today
    const out = new Date(); out.setMonth(out.getMonth() + 3);
    const chkOut = out.toISOString().split("T")[0];
    fetch(`/api/xotelo-heatmap?hotel_key=${hotel.tripadvisorKey}&chk_out=${chkOut}`)
      .then(r => r.json())
      .then(data => {
        const result = data?.result;
        const built: CalDay[] = [];
        (result?.cheap_price_days || []).forEach((d: string) => built.push({ date: d, type: "cheap" }));
        (result?.average_price_days || []).forEach((d: string) => built.push({ date: d, type: "average" }));
        (result?.high_price_days || []).forEach((d: string) => built.push({ date: d, type: "high" }));
        built.sort((a, b) => a.date.localeCompare(b.date));
        setDays(built.length > 0 ? built : generateMockDays());
      })
      .catch(() => setDays(generateMockDays()))
      .finally(() => setLoading(false));
  }, [hotel]);

  if (!hotel) return null;

  // Group days into weeks/months for calendar display
  const grouped = days.reduce<Record<string, CalDay[]>>((acc, d) => {
    const month = d.date.slice(0, 7);
    if (!acc[month]) acc[month] = [];
    acc[month].push(d);
    return acc;
  }, {});

  const counts = { cheap: days.filter(d => d.type === "cheap").length, average: days.filter(d => d.type === "average").length, high: days.filter(d => d.type === "high").length };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[110] flex items-center justify-center p-4"
        style={{ background: "rgba(10,10,15,0.75)", backdropFilter: "blur(12px)" }}
        onClick={e => e.target === e.currentTarget && onClose()}>
        <motion.div
          initial={{ scale: 0.88, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 26 }}
          className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl"
          style={{ background: "var(--paper, #f7f5f0)", border: "1px solid var(--border, #e5e0d8)" }}>

          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between px-7 py-5 rounded-t-3xl"
            style={{ background: "var(--paper, #f7f5f0)", borderBottom: "1px solid var(--border, #e5e0d8)" }}>
            <div>
              <h2 className="font-display text-xl" style={{ color: "var(--ink, #0a0a0f)" }}>{t.priceHistory}</h2>
              <p className="text-sm mt-0.5" style={{ color: "var(--muted, #8a8070)" }}>{hotel.name} · {t.priceHistorySub}</p>
            </div>
            <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: "var(--cream, #ede9e0)" }}>
              <X size={16} />
            </button>
          </div>

          <div className="p-7">
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16" style={{ color: "var(--muted, #8a8070)" }}>
                <Loader2 size={20} className="animate-spin" />
                <span>{t.loading}</span>
              </div>
            ) : (
              <>
                {/* Legend + counts */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {([["cheap", TrendingDown, t.cheapDays], ["average", Minus, t.avgDays], ["high", TrendingUp, t.expDays]] as const).map(([type, Icon, label]) => (
                    <div key={type} className="rounded-2xl p-4 text-center"
                      style={{ background: TYPE_BG[type], border: `1.5px solid ${TYPE_COLOR[type]}30` }}>
                      <Icon size={20} color={TYPE_COLOR[type]} className="mx-auto mb-1" />
                      <div className="text-2xl font-bold" style={{ color: TYPE_COLOR[type], fontFamily: "'Syne', sans-serif" }}>{counts[type]}</div>
                      <div className="text-xs mt-0.5" style={{ color: "var(--muted, #8a8070)", fontFamily: "'Syne', sans-serif" }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Calendar grid */}
                {Object.entries(grouped).map(([month, monthDays]) => (
                  <div key={month} className="mb-6">
                    <div className="text-xs font-bold uppercase tracking-widest mb-3"
                      style={{ color: "var(--muted, #8a8070)", fontFamily: "'Syne', sans-serif" }}>
                      {new Date(month + "-01").toLocaleDateString(lang === "tr" ? "tr-TR" : "en-US", { month: "long", year: "numeric" })}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {/* fill empty days at start */}
                      {Array.from({ length: new Date(month + "-01").getDay() }).map((_, i) => <div key={`e${i}`} />)}
                      {monthDays.map((d, i) => {
                        const day = parseInt(d.date.split("-")[2]);
                        return (
                          <motion.div key={d.date}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.015, type: "spring", stiffness: 400, damping: 20 }}
                            className="aspect-square rounded-xl flex items-center justify-center text-xs font-bold cursor-default"
                            style={{
                              background: TYPE_BG[d.type],
                              color: TYPE_COLOR[d.type],
                              border: `1.5px solid ${TYPE_COLOR[d.type]}40`,
                              fontFamily: "'Syne', sans-serif",
                            }}
                            title={d.date}>
                            {day}
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function generateMockDays(): CalDay[] {
  const days: CalDay[] = [];
  const start = new Date();
  for (let i = 0; i < 90; i++) {
    const d = new Date(start); d.setDate(d.getDate() + i);
    const dow = d.getDay();
    const type: DayType = (dow === 0 || dow === 6) ? "high" : i % 7 < 3 ? "cheap" : "average";
    days.push({ date: d.toISOString().split("T")[0], type });
  }
  return days;
}
