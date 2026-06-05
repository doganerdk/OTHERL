"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, Star, CheckSquare, Square, ChevronRight, Loader2, TrendingDown, Heart, Calendar } from "lucide-react";
import type { Hotel } from "@/lib/hotels";
import { useLang } from "./LangContext";
import { T } from "@/lib/i18n";

interface XoteloRate { code: string; name: string; rate: number; }

interface Props {
  hotel: Hotel; index: number; checkin: string; checkout: string;
  isSelected: boolean; canSelect: boolean; isFav: boolean;
  onToggleSelect: (id: string) => void;
  onToggleFav: (id: string) => void;
  onViewDetail: (hotel: Hotel) => void;
  onViewCalendar: (hotel: Hotel) => void;
}

const OTA_COLORS: Record<string, string> = {
  BookingCom: "#003580", Expedia: "#00355F", Agoda: "#5392E4",
  HotelsCom2: "#D4001A", DerbySoft: "#E87722",
};

export default function HotelCard({ hotel, index, checkin, checkout, isSelected, canSelect, isFav, onToggleSelect, onToggleFav, onViewDetail, onViewCalendar }: Props) {
  const { lang } = useLang();
  const t = T[lang];
  const [rates, setRates] = useState<XoteloRate[]>([]);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [ratesFetched, setRatesFetched] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!checkin || !checkout) return;
    setRatesLoading(true); setRatesFetched(false);
    fetch(`/api/xotelo-rates?hotel_key=${hotel.tripadvisorKey}&chk_in=${checkin}&chk_out=${checkout}`)
      .then(r => r.json())
      .then(data => { setRates(data?.result?.rates || []); setRatesFetched(true); })
      .catch(() => setRatesFetched(true))
      .finally(() => setRatesLoading(false));
  }, [hotel.tripadvisorKey, checkin, checkout]);

  const cheapest = rates.length > 0 ? rates.reduce((a, b) => a.rate < b.rate ? a : b) : null;
  const nights = Math.max(1, Math.round((new Date(checkout).getTime() - new Date(checkin).getTime()) / 86400000));
  const scoreColor = hotel.score >= 9.2 ? "#059669" : hotel.score >= 8.8 ? "#2563eb" : "#d97706";

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      layout className="rounded-3xl overflow-hidden group"
      style={{
        background: "var(--card, #fff)",
        border: isSelected ? "2px solid #c94b2a" : "1.5px solid var(--border, #e5e0d8)",
        boxShadow: isSelected ? "0 0 0 4px rgba(201,75,42,0.1), 0 8px 32px rgba(0,0,0,0.08)" : "0 2px 16px rgba(0,0,0,0.05)",
        transition: "box-shadow .3s, border-color .3s",
      }}>
      <div className="flex flex-col md:flex-row">
        {/* Image */}
        <div className="relative w-full md:w-60 h-52 md:h-auto flex-shrink-0 overflow-hidden">
          {!imgError ? (
            <img src={hotel.img} alt={hotel.name} loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={() => setImgError(true)} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl" style={{ background: "var(--cream, #ede9e0)" }}>🏨</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 flex gap-0.5">
            {Array.from({ length: hotel.stars }).map((_, i) => <Star key={i} size={11} fill="#f5c518" stroke="none" />)}
          </div>
          {/* Fav button */}
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => onToggleFav(hotel.id)}
            className="absolute top-3 left-3 w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: isFav ? "#c94b2a" : "rgba(255,255,255,0.9)", backdropFilter: "blur(8px)" }}>
            <Heart size={13} fill={isFav ? "#fff" : "none"} color={isFav ? "#fff" : "#c94b2a"} />
          </motion.button>
          {/* Compare button */}
          <button onClick={() => onToggleSelect(hotel.id)} disabled={!isSelected && !canSelect}
            className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all"
            style={{ background: isSelected ? "#c94b2a" : "rgba(255,255,255,0.92)", color: isSelected ? "#fff" : "#1a1510",
              backdropFilter: "blur(8px)", opacity: !isSelected && !canSelect ? 0.4 : 1, fontFamily: "'Syne', sans-serif" }}>
            {isSelected ? <CheckSquare size={11} /> : <Square size={11} />}
            {isSelected ? t.selected : t.compare}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-5 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-xl leading-snug mb-1 truncate" style={{ color: "var(--ink, #0a0a0f)" }}>{hotel.name}</h3>
              <div className="flex items-center gap-1.5 text-sm" style={{ color: "var(--muted, #8a8070)" }}>
                <MapPin size={12} />{hotel.area}, {hotel.city}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {hotel.tags.map(tag => (
                  <span key={tag} className="text-xs px-2.5 py-0.5 rounded-full"
                    style={{ background: "var(--cream, #f0ece4)", color: "var(--ink, #1e2d40)", border: "1px solid var(--border, #ddd8cc)", fontFamily: "'Syne', sans-serif", fontWeight: 600 }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex-shrink-0 text-center">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-1"
                style={{ background: scoreColor, fontFamily: "'Syne', sans-serif" }}>{hotel.score.toFixed(1)}</div>
              <div className="text-xs font-semibold" style={{ color: scoreColor, fontFamily: "'Syne', sans-serif" }}>{hotel.scoreWord}</div>
              <div className="text-xs" style={{ color: "var(--muted, #8a8070)" }}>{hotel.reviewCount.toLocaleString("tr-TR")} {t.reviews}</div>
            </div>
          </div>

          <div className="mt-auto">
            {ratesLoading ? (
              <div className="flex items-center gap-2 py-3" style={{ color: "var(--muted, #8a8070)" }}>
                <Loader2 size={14} className="animate-spin" />
                <span className="text-sm">{t.loading}</span>
              </div>
            ) : ratesFetched && rates.length > 0 ? (
              <div>
                {cheapest && (
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDown size={13} color="#059669" />
                    <span className="text-xs font-semibold" style={{ color: "#059669", fontFamily: "'Syne', sans-serif" }}>
                      {t.cheapestLabel}: {cheapest.name}
                    </span>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 mb-3">
                  {rates.slice(0, expanded ? undefined : 3).map(rate => (
                    <motion.div key={rate.code} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white"
                      style={{ background: OTA_COLORS[rate.code] || "#1e2d40", fontFamily: "'Syne', sans-serif",
                        boxShadow: rate.code === cheapest?.code ? "0 0 0 2px #059669" : "none" }}>
                      {rate.name} · ₺{Math.round(rate.rate * 35).toLocaleString("tr-TR")}
                    </motion.div>
                  ))}
                  {rates.length > 3 && (
                    <button onClick={() => setExpanded(!expanded)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold"
                      style={{ background: "var(--cream, #f0ece4)", color: "var(--ink, #1e2d40)", fontFamily: "'Syne', sans-serif" }}>
                      {expanded ? (lang === "tr" ? "Gizle" : "Hide") : `+${rates.length - 3}`}
                    </button>
                  )}
                </div>
                <div className="flex items-end justify-between border-t pt-3" style={{ borderColor: "var(--border, #e5e0d8)" }}>
                  <div>
                    <div className="text-xs mb-0.5" style={{ color: "var(--muted, #8a8070)" }}>{nights} {t.nights} · {t.perNight}</div>
                    <div className="text-2xl font-bold" style={{ color: "#c94b2a", fontFamily: "'Syne', sans-serif" }}>
                      ₺{cheapest ? Math.round(cheapest.rate * 35 * nights).toLocaleString("tr-TR") : "—"}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => onViewCalendar(hotel)}
                      className="flex items-center gap-1 px-3 py-2.5 rounded-xl text-sm font-bold"
                      style={{ background: "var(--cream, #f0ece4)", color: "var(--ink, #1e2d40)", fontFamily: "'Syne', sans-serif" }}
                      title={t.priceHistory}>
                      <Calendar size={14} />
                    </motion.button>
                    <motion.button whileHover={{ x: 3 }} whileTap={{ scale: 0.95 }}
                      onClick={() => onViewDetail(hotel)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold text-white"
                      style={{ background: "#1e2d40", fontFamily: "'Syne', sans-serif" }}>
                      {t.inspect} <ChevronRight size={14} />
                    </motion.button>
                  </div>
                </div>
              </div>
            ) : ratesFetched ? (
              <div className="flex items-center justify-between border-t pt-3" style={{ borderColor: "var(--border, #e5e0d8)" }}>
                <span className="text-sm" style={{ color: "var(--muted, #8a8070)" }}>{t.noPrice}</span>
                <motion.button whileHover={{ x: 3 }} whileTap={{ scale: 0.95 }}
                  onClick={() => onViewDetail(hotel)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold text-white"
                  style={{ background: "#1e2d40", fontFamily: "'Syne', sans-serif" }}>
                  {t.inspect} <ChevronRight size={14} />
                </motion.button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
