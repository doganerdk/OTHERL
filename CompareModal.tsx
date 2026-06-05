"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Calendar, Users, Search } from "lucide-react";

interface Props {
  onSearch: (params: { destination: string; checkin: string; checkout: string; adults: string }) => void;
  loading: boolean;
}

export default function SearchBar({ onSearch, loading }: Props) {
  const [destination, setDestination] = useState("Antalya");
  const [checkin, setCheckin] = useState("2025-07-10");
  const [checkout, setCheckout] = useState("2025-07-14");
  const [adults, setAdults] = useState("2");

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: "rgba(255,255,255,0.97)", border: "1px solid rgba(255,255,255,0.3)" }}
      >
        <div className="flex flex-col md:flex-row">
          {/* Destination */}
          <div className="flex-1 flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r" style={{ borderColor: "var(--border)" }}>
            <MapPin size={18} style={{ color: "var(--rust)", flexShrink: 0 }} />
            <div className="flex-1">
              <div className="text-xs font-ui font-600 uppercase tracking-widest mb-1" style={{ color: "var(--muted)" }}>Nereye?</div>
              <input
                value={destination}
                onChange={e => setDestination(e.target.value)}
                placeholder="Şehir veya otel..."
                className="w-full outline-none text-sm font-medium bg-transparent"
                style={{ color: "var(--ink)" }}
              />
            </div>
          </div>
          {/* Check-in */}
          <div className="flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r" style={{ borderColor: "var(--border)" }}>
            <Calendar size={18} style={{ color: "var(--rust)", flexShrink: 0 }} />
            <div>
              <div className="text-xs font-ui font-600 uppercase tracking-widest mb-1" style={{ color: "var(--muted)" }}>Giriş</div>
              <input type="date" value={checkin} onChange={e => setCheckin(e.target.value)}
                className="outline-none text-sm font-medium bg-transparent" style={{ color: "var(--ink)" }} />
            </div>
          </div>
          {/* Check-out */}
          <div className="flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r" style={{ borderColor: "var(--border)" }}>
            <Calendar size={18} style={{ color: "var(--rust)", flexShrink: 0 }} />
            <div>
              <div className="text-xs font-ui font-600 uppercase tracking-widest mb-1" style={{ color: "var(--muted)" }}>Çıkış</div>
              <input type="date" value={checkout} onChange={e => setCheckout(e.target.value)}
                className="outline-none text-sm font-medium bg-transparent" style={{ color: "var(--ink)" }} />
            </div>
          </div>
          {/* Guests */}
          <div className="flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r" style={{ borderColor: "var(--border)" }}>
            <Users size={18} style={{ color: "var(--rust)", flexShrink: 0 }} />
            <div>
              <div className="text-xs font-ui font-600 uppercase tracking-widest mb-1" style={{ color: "var(--muted)" }}>Misafir</div>
              <select value={adults} onChange={e => setAdults(e.target.value)}
                className="outline-none text-sm font-medium bg-transparent" style={{ color: "var(--ink)" }}>
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} Kişi</option>)}
              </select>
            </div>
          </div>
          {/* Search button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSearch({ destination, checkin, checkout, adults })}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-8 py-4 font-ui font-700 text-white text-sm tracking-wide transition-all"
            style={{ background: loading ? "var(--muted)" : "var(--rust)", minWidth: 140 }}
          >
            {loading ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}>
                <Search size={18} />
              </motion.div>
            ) : (
              <Search size={18} />
            )}
            {loading ? "Aranıyor…" : "Ara"}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
