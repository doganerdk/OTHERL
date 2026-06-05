"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Hotel, Sun, Moon, Globe, Heart } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useLang } from "./LangContext";
import { T } from "@/lib/i18n";

interface Props { favCount: number; onShowFavs: () => void; }

export default function Navbar({ favCount, onShowFavs }: Props) {
  const { theme, toggle } = useTheme();
  const { lang, setLang } = useLang();
  const t = T[lang];
  const dark = theme === "dark";

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 h-16"
      style={{
        background: dark ? "rgba(15,17,23,0.95)" : "rgba(10,10,15,0.92)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#c94b2a" }}>
          <Hotel size={16} color="#fff" />
        </div>
        <span className="font-ui font-800 text-white text-lg tracking-tight">
          Otel<span style={{ color: "#c9a84c" }}>Karşı</span>
        </span>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* Favorites */}
        <button onClick={onShowFavs}
          className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all"
          style={{ color: "rgba(255,255,255,0.65)", fontFamily: "'Syne', sans-serif", fontWeight: 600 }}
          onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
          onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.65)")}>
          <Heart size={15} />
          <span className="hidden md:inline">{t.favorites}</span>
          <AnimatePresence>
            {favCount > 0 && (
              <motion.span key={favCount} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-bold text-white flex items-center justify-center"
                style={{ background: "#c94b2a", fontFamily: "'Syne', sans-serif" }}>
                {favCount}
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Lang toggle */}
        <button onClick={() => setLang(lang === "tr" ? "en" : "tr")}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all"
          style={{ color: "rgba(255,255,255,0.65)", fontFamily: "'Syne', sans-serif", fontWeight: 600,
            background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
          onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
          onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}>
          <Globe size={13} />
          {lang === "tr" ? "EN" : "TR"}
        </button>

        {/* Dark mode */}
        <motion.button whileTap={{ scale: 0.9 }} onClick={toggle}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.75)" }}>
          {dark ? <Sun size={15} /> : <Moon size={15} />}
        </motion.button>
      </div>
    </motion.nav>
  );
}
