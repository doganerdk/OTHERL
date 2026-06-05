"use client";
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, TrendingDown, Star, Share2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import HotelCard from "@/components/HotelCard";
import CompareBar from "@/components/CompareBar";
import CompareModal from "@/components/CompareModal";
import FilterSidebar from "@/components/FilterSidebar";
import HotelDetailModal from "@/components/HotelDetailModal";
import PriceCalendar from "@/components/PriceCalendar";
import FavoritesPanel from "@/components/FavoritesPanel";
import ShareModal from "@/components/ShareModal";
import { HOTELS, type Hotel } from "@/lib/hotels";
import { getFavorites, toggleFavorite } from "@/lib/favorites";
import { useLang } from "@/components/LangContext";
import { useTheme } from "@/components/ThemeProvider";
import { T } from "@/lib/i18n";

const POPULAR = [
  { label: "Antalya", emoji: "🌊" }, { label: "Belek", emoji: "⛳" },
  { label: "Lara", emoji: "🏖️" }, { label: "Kemer", emoji: "🌿" },
  { label: "Side", emoji: "🏛️" },
];

const SORT_OPTS = [
  { key: "recommended", icon: Sparkles },
  { key: "price_asc", icon: TrendingDown },
  { key: "score", icon: Star },
];

export default function Home() {
  const { lang } = useLang();
  const { theme } = useTheme();
  const t = T[lang];
  const dark = theme === "dark";

  const [destination, setDestination] = useState("");
  const [checkin, setCheckin] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().split("T")[0]; });
  const [checkout, setCheckout] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 34); return d.toISOString().split("T")[0]; });
  const [adults, setAdults] = useState("2");
  const [searched, setSearched] = useState(false);
  const [sort, setSort] = useState("recommended");
  const [filters, setFilters] = useState({ maxPrice: 99999, stars: [3, 4, 5], minScore: 0 });

  // Selected for compare
  const [selected, setSelected] = useState<Hotel[]>([]);
  const [compareTarget, setCompareTarget] = useState<[Hotel, Hotel] | null>(null);
  const [shareTarget, setShareTarget] = useState<[Hotel, Hotel] | null>(null);

  // Favorites
  const [favIds, setFavIds] = useState<string[]>([]);
  const [showFavs, setShowFavs] = useState(false);

  // Modals
  const [detailHotel, setDetailHotel] = useState<Hotel | null>(null);
  const [calendarHotel, setCalendarHotel] = useState<Hotel | null>(null);

  const nights = Math.max(1, Math.round((new Date(checkout).getTime() - new Date(checkin).getTime()) / 86400000));

  useEffect(() => { setFavIds(getFavorites()); }, []);

  const handleToggleFav = (id: string) => {
    const next = toggleFavorite(id);
    setFavIds(next);
  };

  const filtered = useMemo(() => {
    let list = HOTELS.filter(h => filters.stars.includes(h.stars) && h.score >= filters.minScore);
    if (destination) {
      const q = destination.toLowerCase();
      list = list.filter(h => h.city.toLowerCase().includes(q) || h.area.toLowerCase().includes(q) || h.name.toLowerCase().includes(q));
    }
    if (sort === "score") list = [...list].sort((a, b) => b.score - a.score);
    return list;
  }, [destination, sort, filters]);

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const exists = prev.find(h => h.id === id);
      if (exists) return prev.filter(h => h.id !== id);
      if (prev.length >= 2) return prev;
      const hotel = HOTELS.find(h => h.id === id);
      return hotel ? [...prev, hotel] : prev;
    });
  };

  const favHotels = HOTELS.filter(h => favIds.includes(h.id));
  const inputStyle = { color: "var(--ink, #0a0a0f)", background: "transparent" };

  return (
    <div className="min-h-screen" style={{ background: "var(--paper, #f7f5f0)" }}>
      <Navbar favCount={favIds.length} onShowFavs={() => setShowFavs(true)} />

      {/* HERO */}
      <div className="relative overflow-hidden pt-16"
        style={{ background: "linear-gradient(155deg, #060810 0%, #0f1e30 45%, #1a0c06 100%)", minHeight: 420 }}>
        {[{ c: "#c94b2a", x: "10%", y: "-40%", s: 500 }, { c: "#c9a84c", x: "75%", y: "-30%", s: 380 }, { c: "#1e2d40", x: "45%", y: "10%", s: 600 }]
          .map((o, i) => (
            <motion.div key={i} className="absolute rounded-full pointer-events-none"
              animate={{ scale: [1, 1.2, 1], opacity: [0.06, 0.12, 0.06] }}
              transition={{ duration: 7 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 1.8 }}
              style={{ width: o.s, height: o.s, left: o.x, top: o.y, background: `radial-gradient(circle, ${o.c} 0%, transparent 70%)` }} />
          ))}

        <div className="relative max-w-4xl mx-auto px-4 pt-16 pb-12 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <motion.span initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 text-xs px-4 py-2 rounded-full mb-8"
              style={{ background: "rgba(201,75,42,0.18)", color: "#e8654a", border: "1px solid rgba(201,75,42,0.28)",
                fontFamily: "'Syne', sans-serif", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase" }}>
              <Sparkles size={11} /> %100 Ücretsiz · API Key Gerektirmez
            </motion.span>
            <h1 className="font-display text-5xl md:text-[3.8rem] text-white mb-4 leading-[1.1]">
              {lang === "tr" ? (<>Mükemmel Oteli Bul,<br /><em style={{ color: "#c9a84c" }}>En İyi Fiyatla</em></>) : (<>Find the Perfect Hotel<br /><em style={{ color: "#c9a84c" }}>at the Best Price</em></>)}
            </h1>
            <p className="text-base md:text-lg mb-10" style={{ color: "rgba(255,255,255,0.5)" }}>
              Booking.com · Expedia · Agoda · Hotels.com
            </p>
          </motion.div>

          {/* Search */}
          <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl overflow-hidden shadow-2xl"
            style={{ background: "rgba(255,255,255,0.97)" }}>
            <div className="flex flex-col md:flex-row">
              {[
                { icon: "📍", label: t.whereTo, content: <input value={destination} onChange={e => setDestination(e.target.value)} placeholder={lang === "tr" ? "Şehir veya otel…" : "City or hotel…"} className="w-full outline-none text-sm font-medium" style={inputStyle} /> },
                { icon: "📅", label: t.checkin, content: <input type="date" value={checkin} onChange={e => setCheckin(e.target.value)} className="outline-none text-sm font-medium w-full" style={inputStyle} /> },
                { icon: "📅", label: t.checkout, content: <input type="date" value={checkout} onChange={e => setCheckout(e.target.value)} className="outline-none text-sm font-medium w-full" style={inputStyle} /> },
                { icon: "👥", label: t.guest, content: <select value={adults} onChange={e => setAdults(e.target.value)} className="outline-none text-sm font-medium w-full" style={inputStyle}>{[1,2,3,4,5].map(n => <option key={n} value={n}>{n} {lang === "tr" ? "Kişi" : "Guest"}</option>)}</select> },
              ].map((f, i) => (
                <div key={i} className="flex-1 flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r" style={{ borderColor: "#e5e0d8" }}>
                  <span className="text-lg flex-shrink-0">{f.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs mb-1" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: "#8a8070", letterSpacing: "0.1em", textTransform: "uppercase" }}>{f.label}</div>
                    {f.content}
                  </div>
                </div>
              ))}
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={() => setSearched(true)}
                className="flex items-center justify-center gap-2 px-8 py-4 text-white font-bold text-sm"
                style={{ background: "#c94b2a", minWidth: 120, fontFamily: "'Syne', sans-serif" }}>
                🔍 {t.search}
              </motion.button>
            </div>
          </motion.div>

          {/* Popular */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
            className="flex flex-wrap justify-center gap-2 mt-5">
            <span className="text-sm" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'Syne', sans-serif" }}>{t.popular}:</span>
            {POPULAR.map(({ label, emoji }) => (
              <motion.button key={label} whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
                onClick={() => { setDestination(label); setSearched(true); }}
                className="flex items-center gap-1.5 text-sm px-3.5 py-1.5 rounded-full"
                style={{ background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.65)", border: "1px solid rgba(255,255,255,0.1)", fontFamily: "'Syne', sans-serif" }}>
                {emoji} {label}
              </motion.button>
            ))}
          </motion.div>
        </div>
      </div>

      {/* RESULTS */}
      <AnimatePresence>
        {searched && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
            className="max-w-7xl mx-auto px-4 py-10">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm" style={{ fontFamily: "'Syne', sans-serif", color: "var(--muted, #8a8070)" }}>
                  {filtered.length} {t.hotels} · {nights} {t.nights}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full font-bold"
                  style={{ background: "rgba(5,150,105,0.1)", color: "#059669", border: "1px solid rgba(5,150,105,0.2)", fontFamily: "'Syne', sans-serif" }}>
                  {t.freeApi}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {/* Share button when 2 selected */}
                <AnimatePresence>
                  {selected.length === 2 && (
                    <motion.button initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShareTarget([selected[0], selected[1]])}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                      style={{ background: "#1e2d40", color: "#fff", fontFamily: "'Syne', sans-serif" }}>
                      <Share2 size={13} /> {t.shareCompare}
                    </motion.button>
                  )}
                </AnimatePresence>
                {SORT_OPTS.map(({ key, icon: Icon }) => (
                  <motion.button key={key} whileTap={{ scale: 0.95 }} onClick={() => setSort(key)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                    style={{ background: sort === key ? "#1e2d40" : "var(--card, #fff)", color: sort === key ? "#fff" : "var(--ink, #0a0a0f)",
                      border: `1.5px solid ${sort === key ? "#1e2d40" : "var(--border, #e5e0d8)"}`, fontFamily: "'Syne', sans-serif" }}>
                    <Icon size={13} /> {t[key as keyof typeof t] as string}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="flex gap-8">
              <FilterSidebar filters={filters} onChange={setFilters} />
              <div className="flex-1 space-y-4 pb-32">
                {filtered.length === 0 ? (
                  <div className="text-center py-24" style={{ color: "var(--muted, #8a8070)" }}>
                    <div className="text-6xl mb-4">🏨</div>
                    <p className="font-display text-2xl mb-2">{t.noHotel}</p>
                    <p className="text-sm">{t.noHotelSub}</p>
                  </div>
                ) : filtered.map((hotel, i) => (
                  <HotelCard key={hotel.id} hotel={hotel} index={i}
                    checkin={checkin} checkout={checkout}
                    isSelected={selected.some(s => s.id === hotel.id)}
                    canSelect={selected.length < 2}
                    isFav={favIds.includes(hotel.id)}
                    onToggleSelect={toggleSelect}
                    onToggleFav={handleToggleFav}
                    onViewDetail={setDetailHotel}
                    onViewCalendar={setCalendarHotel} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LANDING */}
      {!searched && (
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="max-w-5xl mx-auto px-4 py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { emoji: "🔄", title: lang === "tr" ? "Çoklu Platform Fiyatı" : "Multi-Platform Prices", desc: lang === "tr" ? "Booking.com, Expedia, Agoda fiyatlarını tek ekranda görün" : "See Booking.com, Expedia, Agoda prices on one screen", color: "#c94b2a" },
              { emoji: "❤️", title: lang === "tr" ? "Favori Listesi" : "Favorites List", desc: lang === "tr" ? "Beğendiğin otelleri kaydet, sonra karşılaştır" : "Save your favorite hotels and compare later", color: "#c9a84c" },
              { emoji: "📅", title: lang === "tr" ? "Fiyat Takvimi" : "Price Calendar", desc: lang === "tr" ? "Hangi günler ucuz? Xotelo heatmap ile keşfet" : "Which days are cheapest? Find out with Xotelo heatmap", color: "#059669" },
            ].map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                whileHover={{ y: -4, boxShadow: "0 16px 40px rgba(0,0,0,0.09)" }}
                className="rounded-3xl p-8 transition-all duration-300"
                style={{ background: "var(--card, #fff)", border: "1.5px solid var(--border, #e5e0d8)" }}>
                <div className="text-4xl mb-5">{f.emoji}</div>
                <h3 className="font-display text-xl mb-2" style={{ color: "var(--ink, #0a0a0f)" }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--muted, #8a8070)" }}>{f.desc}</p>
                <div className="mt-4 h-1 w-12 rounded-full" style={{ background: f.color }} />
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Compare bar */}
      <CompareBar selected={selected}
        onRemove={id => setSelected(p => p.filter(h => h.id !== id))}
        onCompare={() => selected.length === 2 && setCompareTarget([selected[0], selected[1]])}
        onClear={() => setSelected([])} />

      {/* All modals */}
      <CompareModal hotels={compareTarget} checkin={checkin} checkout={checkout} onClose={() => setCompareTarget(null)} />
      <HotelDetailModal hotel={detailHotel} isFav={detailHotel ? favIds.includes(detailHotel.id) : false}
        onClose={() => setDetailHotel(null)} onToggleFav={handleToggleFav}
        onShowCalendar={h => { setDetailHotel(null); setCalendarHotel(h); }} />
      <PriceCalendar hotel={calendarHotel} onClose={() => setCalendarHotel(null)} />
      <FavoritesPanel open={showFavs} hotels={favHotels} onClose={() => setShowFavs(false)}
        onRemove={handleToggleFav} onView={h => { setShowFavs(false); setDetailHotel(h); }} />
      <ShareModal hotels={shareTarget} onClose={() => setShareTarget(null)} />
    </div>
  );
}
