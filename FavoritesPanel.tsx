"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, MapPin, Clock, Wifi, Car, Waves, Dumbbell, ChefHat, Heart, Calendar, ArrowLeft } from "lucide-react";
import type { Hotel } from "@/lib/hotels";
import { useLang } from "./LangContext";
import { T } from "@/lib/i18n";

interface Props {
  hotel: Hotel | null;
  isFav: boolean;
  onClose: () => void;
  onToggleFav: (id: string) => void;
  onShowCalendar: (hotel: Hotel) => void;
}

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  "Wi-Fi": <Wifi size={14} />,
  "Otopark": <Car size={14} />,
  "Havuz": <Waves size={14} />,
  "Spor": <Dumbbell size={14} />,
  "Restoran": <ChefHat size={14} />,
};

const MOCK_IMGS = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&q=80",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&q=80",
  "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=400&q=80",
  "https://images.unsplash.com/photo-1601918774946-25832a4be0d6?w=400&q=80",
];

const SCORE_CATS = [
  { key: "location", mult: 1.04 },
  { key: "cleanliness", mult: 0.98 },
  { key: "staff", mult: 0.99 },
  { key: "comfort", mult: 1.0 },
  { key: "value", mult: 0.95 },
];

export default function HotelDetailModal({ hotel, isFav, onClose, onToggleFav, onShowCalendar }: Props) {
  const { lang } = useLang();
  const t = T[lang];
  const [activeImg, setActiveImg] = useState(0);

  if (!hotel) return null;

  const scoreColor = hotel.score >= 9.2 ? "#059669" : hotel.score >= 8.8 ? "#2563eb" : "#d97706";
  const galleryImgs = [hotel.img, ...MOCK_IMGS.filter(i => i !== hotel.img).slice(0, 5)];

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[105] flex items-center justify-center p-4"
        style={{ background: "rgba(10,10,15,0.8)", backdropFilter: "blur(14px)" }}
        onClick={e => e.target === e.currentTarget && onClose()}>
        <motion.div
          initial={{ scale: 0.88, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl"
          style={{ background: "var(--paper, #f7f5f0)", border: "1px solid var(--border, #e5e0d8)" }}>

          {/* Hero image */}
          <div className="relative h-64 overflow-hidden rounded-t-3xl">
            <AnimatePresence mode="wait">
              <motion.img key={activeImg}
                initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                src={galleryImgs[activeImg]} alt={hotel.name}
                className="w-full h-full object-cover" />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            {/* Controls */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
              <button onClick={onClose}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-white"
                style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)", fontFamily: "'Syne', sans-serif" }}>
                <ArrowLeft size={14} /> {t.back}
              </button>
              <motion.button whileTap={{ scale: 0.85 }} onClick={() => onToggleFav(hotel.id)}
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: isFav ? "#c94b2a" : "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)" }}>
                <Heart size={16} fill={isFav ? "#fff" : "none"} color="#fff" />
              </motion.button>
            </div>

            {/* Score overlay */}
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl text-white leading-tight">{hotel.name}</h2>
                <div className="flex items-center gap-1.5 text-sm mt-1" style={{ color: "rgba(255,255,255,0.8)" }}>
                  <MapPin size={12} />{hotel.area}, {hotel.city}
                </div>
              </div>
              <div className="flex flex-col items-center px-3 py-2 rounded-2xl"
                style={{ background: scoreColor }}>
                <span className="text-white text-xl font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>{hotel.score.toFixed(1)}</span>
                <span className="text-white text-xs opacity-80">{hotel.scoreWord}</span>
              </div>
            </div>
          </div>

          {/* Thumbnail strip */}
          <div className="flex gap-2 px-5 pt-4 overflow-x-auto pb-1">
            {galleryImgs.map((img, i) => (
              <button key={i} onClick={() => setActiveImg(i)}
                className="flex-shrink-0 w-16 h-12 rounded-xl overflow-hidden transition-all"
                style={{ border: activeImg === i ? "2.5px solid #c94b2a" : "2px solid transparent", opacity: activeImg === i ? 1 : 0.6 }}>
                <img src={img} className="w-full h-full object-cover" alt="" />
              </button>
            ))}
          </div>

          <div className="p-6 space-y-6">
            {/* Stars + tags */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex gap-0.5">
                {Array.from({ length: hotel.stars }).map((_, i) => <Star key={i} size={14} fill="#f5c518" stroke="none" />)}
              </div>
              {hotel.tags.map(tag => (
                <span key={tag} className="text-xs px-2.5 py-1 rounded-full font-semibold"
                  style={{ background: "var(--cream, #ede9e0)", color: "var(--ink, #0a0a0f)", fontFamily: "'Syne', sans-serif" }}>
                  {tag}
                </span>
              ))}
            </div>

            {/* Description */}
            <div>
              <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink, #0a0a0f)" }}>{t.description}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--muted, #8a8070)" }}>{hotel.description}</p>
            </div>

            {/* Check-in/out */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: t.checkInTime, val: hotel.checkin, icon: Clock },
                { label: t.checkOutTime, val: hotel.checkout, icon: Clock },
              ].map(({ label, val, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 p-4 rounded-2xl"
                  style={{ background: "var(--card, #fff)", border: "1px solid var(--border, #e5e0d8)" }}>
                  <Icon size={16} style={{ color: "#c94b2a", flexShrink: 0 }} />
                  <div>
                    <div className="text-xs" style={{ color: "var(--muted, #8a8070)", fontFamily: "'Syne', sans-serif", fontWeight: 700, textTransform: "uppercase" }}>{label}</div>
                    <div className="font-bold text-sm" style={{ fontFamily: "'Syne', sans-serif" }}>{val}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Score bars */}
            <div>
              <h3 className="font-display text-lg mb-4" style={{ color: "var(--ink, #0a0a0f)" }}>{t.scores}</h3>
              <div className="space-y-3">
                {SCORE_CATS.map(({ key, mult }) => {
                  const val = Math.min(10, +(hotel.score * mult).toFixed(1));
                  const label = t[key as keyof typeof t] as string;
                  return (
                    <div key={key} className="flex items-center gap-3">
                      <span className="w-20 text-xs font-bold uppercase tracking-wider flex-shrink-0"
                        style={{ color: "var(--muted, #8a8070)", fontFamily: "'Syne', sans-serif" }}>{label}</span>
                      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "var(--border, #e5e0d8)" }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${val * 10}%` }}
                          transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                          className="h-full rounded-full" style={{ background: scoreColor }} />
                      </div>
                      <span className="w-8 text-right font-bold text-sm" style={{ fontFamily: "'Syne', sans-serif" }}>{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Amenities */}
            <div>
              <h3 className="font-display text-lg mb-3" style={{ color: "var(--ink, #0a0a0f)" }}>{t.amenities}</h3>
              <div className="flex flex-wrap gap-2">
                {hotel.amenities.map(a => (
                  <span key={a} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-xl font-semibold text-white"
                    style={{ background: "#1e2d40", fontFamily: "'Syne', sans-serif" }}>
                    {Object.entries(AMENITY_ICONS).find(([k]) => a.includes(k))?.[1]}
                    {a}
                  </span>
                ))}
              </div>
            </div>

            {/* Price calendar CTA */}
            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
              onClick={() => { onClose(); onShowCalendar(hotel); }}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-white"
              style={{ background: "linear-gradient(135deg, #c94b2a, #e8654a)", fontFamily: "'Syne', sans-serif" }}>
              <Calendar size={16} /> {t.priceHistory} — {t.priceHistorySub}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
