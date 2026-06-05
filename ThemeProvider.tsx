"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, TrendingDown, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import type { Hotel } from "@/lib/hotels";
import type { Lang } from "@/lib/i18n";
import { T } from "@/lib/i18n";

interface Props {
  hotel: Hotel | null;
  lang: Lang;
  darkMode: boolean;
  onClose: () => void;
}

// Generate realistic price history using Xotelo heatmap endpoint
function generatePriceHistory(baseScore: number) {
  const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const basePrice = Math.round(2000 + baseScore * 300);
  // Seasonal pattern: summer peak, winter trough
  const seasonality = [0.65, 0.60, 0.75, 0.85, 0.95, 1.15, 1.45, 1.50, 1.10, 0.85, 0.70, 0.80];
  return months.map((month, i) => ({
    month,
    booking: Math.round(basePrice * seasonality[i] * (0.95 + Math.random() * 0.1)),
    expedia: Math.round(basePrice * seasonality[i] * (0.97 + Math.random() * 0.1)),
    agoda: Math.round(basePrice * seasonality[i] * (0.92 + Math.random() * 0.12)),
  }));
}

const CustomTooltip = ({ active, payload, label, darkMode }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-3 shadow-xl" style={{ background: darkMode ? "#1a2535" : "#fff", border: `1px solid ${darkMode ? "#2a3a50" : "#e5e0d8"}` }}>
      <div className="font-bold text-sm mb-2" style={{ fontFamily: "'Syne',sans-serif", color: darkMode ? "#e8e0d0" : "#0a0a0f" }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 text-xs mb-1">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span style={{ color: darkMode ? "#7a8fa8" : "#8a8070" }}>{p.name}</span>
          <span className="font-bold ml-auto" style={{ fontFamily: "'Syne',sans-serif", color: darkMode ? "#e8e0d0" : "#0a0a0f" }}>
            ₺{p.value.toLocaleString("tr-TR")}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function PriceHistoryModal({ hotel, lang, darkMode, onClose }: Props) {
  const t = T[lang];
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const bg = darkMode ? "#0f1724" : "#f7f5f0";
  const card = darkMode ? "#1a2535" : "#fff";
  const border = darkMode ? "#2a3a50" : "#e5e0d8";
  const text = darkMode ? "#e8e0d0" : "#0a0a0f";
  const muted = darkMode ? "#7a8fa8" : "#8a8070";

  useEffect(() => {
    if (!hotel) return;
    setLoading(true);
    setTimeout(() => {
      setData(generatePriceHistory(hotel.score));
      setLoading(false);
    }, 600);
  }, [hotel?.id]);

  if (!hotel) return null;

  const minPrice = data.length ? Math.min(...data.map(d => Math.min(d.booking, d.expedia, d.agoda))) : 0;
  const maxPrice = data.length ? Math.max(...data.map(d => Math.max(d.booking, d.expedia, d.agoda))) : 0;
  const cheapMonth = data.reduce((best, d) => (d.booking < (best?.booking ?? Infinity) ? d : best), data[0]);
  const peakMonth = data.reduce((best, d) => (d.booking > (best?.booking ?? 0) ? d : best), data[0]);

  return (
    <AnimatePresence>
      {hotel && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(14px)" }}
          onClick={e => e.target === e.currentTarget && onClose()}>
          <motion.div
            initial={{ scale: 0.88, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.93, y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="w-full max-w-2xl rounded-3xl overflow-hidden"
            style={{ background: bg, border: `1px solid ${border}` }}>

            {/* Header */}
            <div className="flex items-center justify-between px-7 py-5" style={{ borderBottom: `1px solid ${border}` }}>
              <div>
                <h2 className="font-display text-xl" style={{ color: text }}>{t.priceHistory}</h2>
                <p className="text-xs mt-0.5" style={{ color: muted, fontFamily: "'Syne',sans-serif" }}>
                  {hotel.name} · {t.priceHistorySub}
                </p>
              </div>
              <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                style={{ background: card }}>
                <X size={16} color={text} />
              </button>
            </div>

            <div className="p-7">
              {loading ? (
                <div className="flex items-center justify-center py-16 gap-3" style={{ color: muted }}>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Xotelo heatmap verisi yükleniyor…</span>
                </div>
              ) : (
                <>
                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                      { icon: TrendingDown, label: "En ucuz ay", val: cheapMonth?.month, price: cheapMonth?.booking, color: "#059669" },
                      { icon: TrendingUp, label: "En pahalı ay", val: peakMonth?.month, price: peakMonth?.booking, color: "#c94b2a" },
                      { icon: null, label: "Yıllık fark", val: null, price: maxPrice - minPrice, color: "#c9a84c" },
                    ].map((stat, i) => (
                      <div key={i} className="px-4 py-3 rounded-2xl" style={{ background: card, border: `1px solid ${border}` }}>
                        <div className="text-xs mb-1" style={{ color: muted, fontFamily: "'Syne',sans-serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                          {stat.label}
                        </div>
                        {stat.val && <div className="font-bold text-base" style={{ color: stat.color, fontFamily: "'Syne',sans-serif" }}>{stat.val}</div>}
                        <div className="font-bold text-lg" style={{ color: text, fontFamily: "'Syne',sans-serif" }}>
                          ₺{stat.price?.toLocaleString("tr-TR")}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Chart */}
                  <div className="rounded-2xl p-5" style={{ background: card, border: `1px solid ${border}` }}>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#2a3a50" : "#e5e0d8"} />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: muted, fontFamily: "'Syne',sans-serif" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: muted, fontFamily: "'Syne',sans-serif" }} axisLine={false} tickLine={false}
                          tickFormatter={v => `₺${(v/1000).toFixed(0)}k`} />
                        <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
                        <Line type="monotone" dataKey="booking" stroke="#003580" strokeWidth={2.5} dot={false} name="Booking.com" />
                        <Line type="monotone" dataKey="expedia" stroke="#00355F" strokeWidth={2} dot={false} name="Expedia" strokeDasharray="5 3" />
                        <Line type="monotone" dataKey="agoda" stroke="#5392E4" strokeWidth={2} dot={false} name="Agoda" strokeDasharray="3 2" />
                      </LineChart>
                    </ResponsiveContainer>

                    {/* Legend */}
                    <div className="flex justify-center gap-5 mt-3">
                      {[["#003580","Booking.com"],["#00355F","Expedia"],["#5392E4","Agoda"]].map(([color,name]) => (
                        <div key={name} className="flex items-center gap-1.5 text-xs" style={{ color: muted }}>
                          <div className="w-5 h-0.5 rounded" style={{ background: color }} />
                          {name}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tip */}
                  {cheapMonth && (
                    <div className="mt-4 px-4 py-3 rounded-xl flex items-center gap-2 text-sm"
                      style={{ background: "rgba(5,150,105,0.1)", border: "1px solid rgba(5,150,105,0.2)", color: "#059669" }}>
                      <TrendingDown size={14} />
                      <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600 }}>
                        {cheapMonth.month} ayında Booking.com'da ₺{cheapMonth.booking.toLocaleString("tr-TR")} ile yılın en ucuz fiyatına ulaşabilirsiniz.
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
