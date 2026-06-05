"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, MessageCircle } from "lucide-react";
import type { Hotel } from "@/lib/hotels";
import { useLang } from "./LangContext";
import { T } from "@/lib/i18n";

interface Props { hotels: [Hotel, Hotel] | null; onClose: () => void; }

export default function ShareModal({ hotels, onClose }: Props) {
  const { lang } = useLang();
  const t = T[lang];
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    if (!hotels) return;
    const url = typeof window !== "undefined"
      ? `${window.location.origin}?compare=${hotels[0].id},${hotels[1].id}`
      : "";
    setShareUrl(url);
  }, [hotels]);

  if (!hotels) return null;
  const [a, b] = hotels;

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const tweetText = encodeURIComponent(`${t.shareText}: ${a.name} vs ${b.name} 🏨`);
  const whatsappText = encodeURIComponent(`${t.shareText}: ${a.name} vs ${b.name}\n${shareUrl}`);

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] flex items-center justify-center p-4"
        style={{ background: "rgba(10,10,15,0.7)", backdropFilter: "blur(10px)" }}
        onClick={e => e.target === e.currentTarget && onClose()}>
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          className="w-full max-w-md rounded-3xl overflow-hidden"
          style={{ background: "var(--paper, #f7f5f0)", border: "1px solid var(--border, #e5e0d8)" }}>

          <div className="flex items-center justify-between px-6 py-5"
            style={{ borderBottom: "1px solid var(--border, #e5e0d8)" }}>
            <h2 className="font-display text-xl">{t.shareCompare}</h2>
            <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: "var(--cream, #ede9e0)" }}>
              <X size={16} />
            </button>
          </div>

          <div className="p-6 space-y-4">
            {/* Hotel preview */}
            <div className="flex items-center gap-3 p-4 rounded-2xl"
              style={{ background: "var(--card, #fff)", border: "1px solid var(--border, #e5e0d8)" }}>
              <div className="flex gap-2 flex-1 min-w-0">
                {[a, b].map((h, i) => (
                  <div key={h.id} className="flex items-center gap-2 flex-1 min-w-0">
                    {i > 0 && <span className="text-sm font-bold" style={{ color: "var(--muted)" }}>vs</span>}
                    <img src={h.img} className="w-10 h-10 rounded-xl object-cover flex-shrink-0" alt="" />
                    <span className="text-sm font-medium truncate">{h.name.split(" ")[0]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* URL copy */}
            <div className="flex gap-2">
              <div className="flex-1 flex items-center px-4 py-3 rounded-xl text-sm overflow-hidden"
                style={{ background: "var(--cream, #ede9e0)", border: "1px solid var(--border, #e5e0d8)", color: "var(--muted, #8a8070)", fontFamily: "monospace" }}>
                <span className="truncate">{shareUrl || "otelkarsi.vercel.app/..."}</span>
              </div>
              <motion.button whileTap={{ scale: 0.92 }} onClick={copyLink}
                className="flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm text-white flex-shrink-0"
                style={{ background: copied ? "#059669" : "#c94b2a", fontFamily: "'Syne', sans-serif", transition: "background 0.2s" }}>
                {copied ? <><Check size={14} /> {t.shareCopied}</> : <><Copy size={14} /> Kopyala</>}
              </motion.button>
            </div>

            {/* Social share */}
            <div className="grid grid-cols-2 gap-3">
              <a href={`https://twitter.com/intent/tweet?text=${tweetText}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white"
                style={{ background: "#1DA1F2", fontFamily: "'Syne', sans-serif" }}>
                𝕏 Twitter / X
              </a>
              <a href={`https://wa.me/?text=${whatsappText}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white"
                style={{ background: "#25D366", fontFamily: "'Syne', sans-serif" }}>
                <MessageCircle size={15} /> WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
