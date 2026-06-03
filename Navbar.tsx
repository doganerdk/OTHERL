"use client";
import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, TrendingDown, Star, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import SearchBar from "@/components/SearchBar";
import HotelCard from "@/components/HotelCard";
import CompareBar from "@/components/CompareBar";
import CompareModal from "@/components/CompareModal";
import FilterSidebar from "@/components/FilterSidebar";

interface Hotel {
  id: number; name: string; city: string; stars: number;
  price: number; currency: string; score: number; scoreWord: string;
  reviewCount: number; img: string | null; isPreferred: boolean;
  checkin: string; checkout: string; tags: string[];
}

const POPULAR = ["Antalya", "İstanbul", "Bodrum", "Kapadokya", "İzmir", "Marmaris"];

const SORT_OPTIONS = [
  { key: "recommended", label: "Önerilen", icon: Sparkles },
  { key: "price_asc", label: "En Ucuz", icon: TrendingDown },
  { key: "score", label: "En İyi Puan", icon: Star },
];

export default function Home() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [source, setSource] = useState<"api" | "mock">("mock");
  const [selected, setSelected] = useState<Hotel[]>([]);
  const [compareTarget, setCompareTarget] = useState<[Hotel, Hotel] | null>(null);
  const [sort, setSort] = useState("recommended");
  const [filters, setFilters] = useState({ maxPrice: 10000, stars: [3, 4, 5], minScore: 0 });

  const handleSearch = useCallback(async (params: { destination: string; checkin: string; checkout: string; adults: string }) => {
    setLoading(true);
    setSearched(true);
    setSelected([]);
    try {
      const qs = new URLSearchParams(params).toString();
      const res = await fetch(`/api/hotels?${qs}`);
      const data = await res.json();
      setHotels(data.hotels || []);
      setSource(data.source || "mock");
    } catch {
      setHotels([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const filtered = useMemo(() => {
    let list = hotels.filter(h =>
      h.price <= filters.maxPrice &&
      (filters.stars.length === 0 || filters.stars.includes(h.stars)) &&
      h.score >= filters.minScore
    );
    if (sort === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "score") list = [...list].sort((a, b) => b.score - a.score);
    return list;
  }, [hotels, filters, sort]);

  const toggleSelect = useCallback((id: number) => {
    setSelected(prev => {
      const exists = prev.find(h => h.id === id);
      if (exists) return prev.filter(h => h.id !== id);
      if (prev.length >= 2) return prev;
      const hotel = hotels.find(h => h.id === id);
      return hotel ? [...prev, hotel] : prev;
    });
  }, [hotels]);

  return (
    <div className="min-h-screen" style={{ background: "var(--paper)" }}>
      <Navbar />

      {/* HERO */}
      <div className="relative pt-16 pb-0 overflow-hidden"
        style={{ background: "linear-gradient(160deg, #0a0a0f 0%, #1e2d40 55%, #2e1a0e 100%)", minHeight: 380 }}>
        {/* Animated circles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(3)].map((_, i) => (
            <motion.div key={i}
              animate={{ scale: [1, 1.15, 1], opacity: [0.04, 0.08, 0.04] }}
              transition={{ duration: 6 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 1.5 }}
              className="absolute rounded-full"
              style={{
                width: 400 + i * 200, height: 400 + i * 200,
                left: `${-10 + i * 30}%`, top: `${-60 + i * 20}%`,
                background: `radial-gradient(circle, ${["#c94b2a", "#c9a84c", "#2e4460"][i]} 0%, transparent 70%)`,
              }} />
          ))}
        </div>

        <div className="relative text-center pt-16 pb-10 px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 text-xs font-ui font-700 uppercase tracking-[0.2em] px-4 py-2 rounded-full mb-6"
              style={{ background: "rgba(201,75,42,0.2)", color: "var(--rust-light)", border: "1px solid rgba(201,75,42,0.3)" }}>
              <Sparkles size={12} /> Türkiye'nin En İyi Otel Karşılaştırma Platformu
            </span>
            <h1 className="font-display text-5xl md:text-6xl text-white mb-3 leading-tight">
              Mükemmel Oteli Bul,<br />
              <span style={{ color: "var(--gold)", fontStyle: "italic" }}>En İyi Fiyatla</span>
            </h1>
            <p className="text-lg mb-10" style={{ color: "rgba(255,255,255,0.55)" }}>
              Yüzlerce otel karşılaştır, yorumları gör, en uygun fiyatı yakala
            </p>
          </motion.div>
          <SearchBar onSearch={handleSearch} loading={loading} />

          {/* Popular */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
            className="flex flex-wrap justify-center gap-2 mt-6">
            <span className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Popüler:</span>
            {POPULAR.map(city => (
              <button key={city} onClick={() => handleSearch({ destination: city, checkin: "2025-07-10", checkout: "2025-07-14", adults: "2" })}
                className="text-sm px-3 py-1 rounded-full transition-all"
                style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.65)", border: "1px solid rgba(255,255,255,0.12)" }}
                onMouseEnter={e => { (e.target as HTMLElement).style.background = "rgba(255,255,255,0.15)"; }}
                onMouseLeave={e => { (e.target as HTMLElement).style.background = "rgba(255,255,255,0.08)"; }}>
                <MapPin size={10} style={{ display: "inline", marginRight: 4 }} />{city}
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      {/* RESULTS */}
      <AnimatePresence>
        {searched && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="max-w-7xl mx-auto px-4 py-10">

            {/* Sort + count bar */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="font-ui font-600 text-sm" style={{ color: "var(--muted)" }}>
                  {loading ? "Aranıyor…" : `${filtered.length} otel`}
                </span>
                {source === "mock" && (
                  <span className="text-xs px-2 py-0.5 rounded-full font-ui"
                    style={{ background: "rgba(201,168,76,0.15)", color: "var(--gold)", border: "1px solid rgba(201,168,76,0.3)" }}>
                    Demo Verisi
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                {SORT_OPTIONS.map(({ key, label, icon: Icon }) => (
                  <motion.button key={key} whileTap={{ scale: 0.95 }}
                    onClick={() => setSort(key)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-ui font-600 transition-all"
                    style={{
                      background: sort === key ? "var(--slate)" : "#fff",
                      color: sort === key ? "#fff" : "var(--ink)",
                      border: `1.5px solid ${sort === key ? "var(--slate)" : "var(--border)"}`,
                    }}>
                    <Icon size={13} />
                    {label}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="flex gap-8">
              <FilterSidebar filters={filters} onChange={setFilters} />

              <div className="flex-1 space-y-4">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden h-48 skeleton" />
                  ))
                ) : filtered.length === 0 ? (
                  <div className="text-center py-20" style={{ color: "var(--muted)" }}>
                    <div className="text-5xl mb-4">🏨</div>
                    <p className="font-display text-xl">Uygun otel bulunamadı</p>
                    <p className="text-sm mt-1">Filtreleri değiştirmeyi deneyin</p>
                  </div>
                ) : (
                  filtered.map((hotel, i) => (
                    <HotelCard key={hotel.id} hotel={hotel} index={i}
                      isSelected={selected.some(s => s.id === hotel.id)}
                      canSelect={selected.length < 2}
                      onToggleSelect={toggleSelect} />
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LANDING when not searched */}
      {!searched && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="max-w-5xl mx-auto px-4 py-20 text-center">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { emoji: "🔍", title: "Gerçek Fiyatlar", desc: "Booking.com API entegrasyonu ile anlık, güncel fiyatlar" },
              { emoji: "🔄", title: "Yan Yana Karşılaştır", desc: "2 oteli seç, özellik ve puanlarını detaylıca karşılaştır" },
              { emoji: "⚡", title: "Akıllı Filtreleme", desc: "Yıldız, fiyat ve puana göre hızlıca daralt" },
            ].map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1 }}
                className="rounded-2xl p-8" style={{ background: "#fff", border: "1px solid var(--border)" }}>
                <div className="text-4xl mb-4">{f.emoji}</div>
                <h3 className="font-display text-lg mb-2">{f.title}</h3>
                <p className="text-sm" style={{ color: "var(--muted)" }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      <CompareBar selected={selected} onRemove={id => setSelected(p => p.filter(h => h.id !== id))}
        onCompare={() => selected.length === 2 && setCompareTarget([selected[0], selected[1]])}
        onClear={() => setSelected([])} />

      <CompareModal hotels={compareTarget} onClose={() => setCompareTarget(null)} />
    </div>
  );
}
