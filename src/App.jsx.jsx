import { useState, useEffect, useRef, useCallback, memo, lazy, Suspense } from "react";

// ─── COLOR TOKENS ───────────────────────────────────────────────
const C = {
  mint: "#00C896",
  mintLight: "#E6FAF4",
  mintDark: "#008F6B",
  navy: "#0F1E3C",
  navyLight: "#1A2E50",
  slate: "#4A5568",
  slateLight: "#718096",
  bg: "#F7FAFC",
  bgCard: "#FFFFFF",
  border: "#E2E8F0",
  gold: "#F6AD55",
  rose: "#FC8181",
  purple: "#805AD5",
  purpleLight: "#EDE9FE",
  text: "#1A202C",
  textMuted: "#718096",
};

// ─── GLOBAL STYLES ───────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${C.bg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', sans-serif; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes scaleIn { from { opacity: 0; transform: scale(0.93); } to { opacity: 1; transform: scale(1); } }
    @keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(0,200,150,0.4); } 50% { box-shadow: 0 0 0 10px rgba(0,200,150,0); } }
    @keyframes barGrow { from { height: 0; } to { height: var(--target-height); } }
    @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
    @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
    @keyframes countUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes urgencyPulse { 0%,100% { background: rgba(252,129,129,0.15); } 50% { background: rgba(252,129,129,0.25); } }
    .btn-hover:hover { filter: brightness(1.08); transform: translateY(-1px); box-shadow: 0 12px 32px rgba(0,200,150,0.4) !important; }
    .btn-hover:active { transform: translateY(0); }
    .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 60px rgba(15,30,60,0.15) !important; }
    .card-hover { transition: all 0.25s ease; }
    .nav-link:hover { color: ${C.navy} !important; background: ${C.mintLight} !important; }
    .skeleton { background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
    .preview-container:hover .preview-overlay { opacity: 1; }
    .preview-overlay { opacity: 0; transition: opacity 0.3s ease; }
    input:focus { border-color: ${C.mint} !important; outline: none; box-shadow: 0 0 0 3px rgba(0,200,150,0.15) !important; }
    select:focus { border-color: ${C.mint} !important; outline: none; }
    .pricing-card-highlight { animation: scaleIn 0.4s ease; }
    @media (max-width: 768px) {
      .hero-grid { grid-template-columns: 1fr !important; }
      .pricing-grid { grid-template-columns: 1fr !important; }
      .benefits-grid { grid-template-columns: 1fr !important; }
      .checkout-grid { grid-template-columns: 1fr !important; }
      .footer-grid { grid-template-columns: 1fr !important; }
      .stats-row { gap: 20px !important; }
      .sticky-cta { display: flex !important; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }
  `}</style>
);

// ─── ICONS ──────────────────────────────────────────────────────
const Icon = memo(({ name, size = 20, color = "currentColor", style = {} }) => {
  const paths = {
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    download: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3",
    check: "M20 6L9 17l-5-5",
    star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    zap: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
    trending: "M22 7l-7 7-4-4-7 7",
    users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
    mail: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6",
    lock: "M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2zM7 11V7a5 5 0 0110 0v4",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 100 6 3 3 0 000-6z",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
    logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
    upload: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12",
    chart: "M18 20V10M12 20V4M6 20v-6",
    grid: "M10 3H3v7h7V3zM21 3h-7v7h7V3zM21 14h-7v7h7v-7zM10 14H3v7h7v-7z",
    close: "M18 6L6 18M6 6l12 12",
    menu: "M3 12h18M3 6h18M3 18h18",
    arrowRight: "M5 12h14M12 5l7 7-7 7",
    phone: "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z",
    creditCard: "M1 4h22v16H1zM1 10h22",
    building: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2zM9 22V12h6v10",
    bag: "M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0",
    link: "M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71",
    calendar: "M3 4h18v18H3V4zM16 2v4M8 2v4M3 10h18",
    piggyBank: "M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4.5c2.5-1.3 3-3 3-5.5 0-4.5-4-4.5-4-4.5s-.5 0-1-2zM8 11a1 1 0 100-2 1 1 0 000 2z",
    sparkle: "M12 3l1.5 5h5l-4 3 1.5 5-4-3-4 3 1.5-5-4-3h5z",
    rupee: "M6 3h12M6 8h12M15 21L9 3M9 14h3a4 4 0 000-8H9v11",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d={paths[name] || ""} />
    </svg>
  );
});

// ─── BUTTON ─────────────────────────────────────────────────────
const Btn = memo(({ children, onClick, variant = "primary", size = "md", style = {}, disabled = false, className = "" }) => {
  const base = { borderRadius: 12, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", border: "none", transition: "all 0.2s ease", display: "inline-flex", alignItems: "center", gap: 8, opacity: disabled ? 0.6 : 1, letterSpacing: "0.01em" };
  const sizes = { sm: { padding: "8px 18px", fontSize: 13 }, md: { padding: "13px 26px", fontSize: 15 }, lg: { padding: "17px 36px", fontSize: 17 } };
  const variants = {
    primary: { background: `linear-gradient(135deg, ${C.mint}, ${C.mintDark})`, color: "#fff", boxShadow: "0 4px 16px rgba(0,200,150,0.3)" },
    outline: { background: "transparent", color: C.mint, border: `2px solid ${C.mint}` },
    navy: { background: `linear-gradient(135deg, ${C.navy}, ${C.navyLight})`, color: "#fff", boxShadow: "0 4px 16px rgba(15,30,60,0.3)" },
    ghost: { background: "transparent", color: C.slate },
    danger: { background: "linear-gradient(135deg, #E53E3E, #C53030)", color: "#fff" },
    gold: { background: "linear-gradient(135deg, #F6AD55, #ED8936)", color: "#fff", boxShadow: "0 4px 16px rgba(246,173,85,0.35)" },
    glass: { background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)" },
  };
  return (
    <button onClick={disabled ? undefined : onClick} className={`btn-hover ${className}`} style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>
      {children}
    </button>
  );
});

// ─── BADGE ──────────────────────────────────────────────────────
const Badge = memo(({ children, color = C.mintLight, text = C.mintDark, style = {} }) => (
  <span style={{ background: color, color: text, borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, display: "inline-block", ...style }}>{children}</span>
));

// ─── CARD ───────────────────────────────────────────────────────
const Card = memo(({ children, style = {}, className = "" }) => (
  <div className={className} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 20, padding: 24, boxShadow: "0 2px 16px rgba(15,30,60,0.06)", ...style }}>
    {children}
  </div>
));

// ─── SKELETON ───────────────────────────────────────────────────
const Skeleton = ({ width = "100%", height = 20, style = {} }) => (
  <div className="skeleton" style={{ width, height, ...style }} />
);

// ─── LOADING SKELETON FOR DASHBOARD ────────────────────────────
const DashboardSkeleton = () => (
  <div style={{ padding: 20, background: "#F0F4F8", borderRadius: 16 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
      <div><Skeleton width={160} height={22} style={{ marginBottom: 8 }} /><Skeleton width={80} height={14} /></div>
      <Skeleton width={90} height={28} style={{ borderRadius: 20 }} />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 16 }}>
      {[1,2,3].map(i => <div key={i} style={{ background: "#fff", borderRadius: 12, padding: 14 }}><Skeleton height={12} style={{ marginBottom: 8 }} /><Skeleton height={28} /></div>)}
    </div>
    <Skeleton height={120} style={{ borderRadius: 12, marginBottom: 12 }} />
    <Skeleton height={100} style={{ borderRadius: 12 }} />
  </div>
);

// ─── INTERACTIVE DASHBOARD PREVIEW ────────────────────────────
const MONTH_DATA = {
  Jan: { income: 45000, expenses: 32000, cats: [{ cat: "Housing", pct: 42 }, { cat: "Food", pct: 28 }, { cat: "Transport", pct: 15 }, { cat: "Other", pct: 15 }] },
  Feb: { income: 48000, expenses: 35000, cats: [{ cat: "Housing", pct: 40 }, { cat: "Food", pct: 30 }, { cat: "Transport", pct: 14 }, { cat: "Other", pct: 16 }] },
  Mar: { income: 46000, expenses: 30000, cats: [{ cat: "Housing", pct: 40 }, { cat: "Food", pct: 25 }, { cat: "Transport", pct: 13 }, { cat: "Other", pct: 22 }] },
  Apr: { income: 52000, expenses: 38000, cats: [{ cat: "Housing", pct: 38 }, { cat: "Food", pct: 26 }, { cat: "Transport", pct: 18 }, { cat: "Other", pct: 18 }] },
  May: { income: 50000, expenses: 33000, cats: [{ cat: "Housing", pct: 41 }, { cat: "Food", pct: 24 }, { cat: "Transport", pct: 16 }, { cat: "Other", pct: 19 }] },
  Jun: { income: 55000, expenses: 36000, cats: [{ cat: "Housing", pct: 40 }, { cat: "Food", pct: 25 }, { cat: "Transport", pct: 15 }, { cat: "Other", pct: 20 }] },
  Jul: { income: 53000, expenses: 40000, cats: [{ cat: "Housing", pct: 38 }, { cat: "Food", pct: 28 }, { cat: "Transport", pct: 17 }, { cat: "Other", pct: 17 }] },
  Aug: { income: 58000, expenses: 37000, cats: [{ cat: "Housing", pct: 39 }, { cat: "Food", pct: 26 }, { cat: "Transport", pct: 14 }, { cat: "Other", pct: 21 }] },
  Sep: { income: 56000, expenses: 34000, cats: [{ cat: "Housing", pct: 41 }, { cat: "Food", pct: 23 }, { cat: "Transport", pct: 16 }, { cat: "Other", pct: 20 }] },
  Oct: { income: 60000, expenses: 41000, cats: [{ cat: "Housing", pct: 37 }, { cat: "Food", pct: 29 }, { cat: "Transport", pct: 18 }, { cat: "Other", pct: 16 }] },
  Nov: { income: 62000, expenses: 45000, cats: [{ cat: "Housing", pct: 36 }, { cat: "Food", pct: 31 }, { cat: "Transport", pct: 17 }, { cat: "Other", pct: 16 }] },
  Dec: { income: 70000, expenses: 55000, cats: [{ cat: "Housing", pct: 35 }, { cat: "Food", pct: 33 }, { cat: "Transport", pct: 16 }, { cat: "Other", pct: 16 }] },
};
const CHART_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CAT_COLORS = [C.purple, C.gold, C.mint, C.rose];

const DashboardPreview = memo(({ selectedMonth = "Jun", onMonthChange }) => {
  const data = MONTH_DATA[selectedMonth];
  const savings = data.income - data.expenses;
  const savingsPct = Math.round((savings / data.income) * 100);
  const maxVal = 75000;
  const [animated, setAnimated] = useState(false);

  useEffect(() => { setAnimated(false); const t = setTimeout(() => setAnimated(true), 50); return () => clearTimeout(t); }, [selectedMonth]);

  const fmt = (v) => `₹${v.toLocaleString("en-IN")}`;

  return (
    <div style={{ background: "#F0F4F8", borderRadius: 16, padding: 20, fontFamily: "system-ui, sans-serif", transition: "all 0.3s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: C.navy }}>Budget Dashboard</div>
          <div style={{ fontSize: 11, color: C.slateLight }}>{selectedMonth} 2026 · Personal Finance</div>
        </div>
        {onMonthChange ? (
          <select value={selectedMonth} onChange={(e) => onMonthChange(e.target.value)} style={{ background: C.mint, color: "#fff", border: "none", borderRadius: 20, padding: "5px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", appearance: "none", WebkitAppearance: "none" }}>
            {CHART_MONTHS.map(m => <option key={m} value={m}>{m} 2026</option>)}
          </select>
        ) : (
          <Badge>{selectedMonth} 2026</Badge>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 14 }}>
        {[
          { l: "Total Income", v: fmt(data.income), c: C.mint, icon: "↑" },
          { l: "Total Expenses", v: fmt(data.expenses), c: C.rose, icon: "↓" },
          { l: "Net Savings", v: fmt(savings), c: C.purple, icon: `${savingsPct}%` },
        ].map((m) => (
          <div key={m.l} style={{ background: "#fff", borderRadius: 12, padding: "12px 10px", border: `1px solid ${C.border}`, transition: "all 0.3s ease", animation: animated ? "countUp 0.4s ease" : "none" }}>
            <div style={{ fontSize: 10, color: C.slateLight, marginBottom: 4, fontWeight: 600 }}>{m.l}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: m.c }}>{m.v}</div>
            <div style={{ fontSize: 10, color: m.c, marginTop: 2, opacity: 0.7 }}>{m.icon}</div>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div style={{ background: "#fff", borderRadius: 12, padding: "14px 12px", border: `1px solid ${C.border}`, marginBottom: 10 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.slate, marginBottom: 10 }}>Income vs Expenses — All Months</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 72 }}>
          {CHART_MONTHS.map((m) => {
            const d = MONTH_DATA[m];
            const iH = animated ? `${(d.income / maxVal) * 72}px` : "0px";
            const eH = animated ? `${(d.expenses / maxVal) * 72}px` : "0px";
            const isSelected = m === selectedMonth;
            return (
              <div key={m} style={{ flex: 1, display: "flex", gap: 1.5, alignItems: "flex-end", cursor: "pointer" }} onClick={() => onMonthChange && onMonthChange(m)}>
                <div style={{ flex: 1, background: isSelected ? C.mint : `${C.mint}60`, borderRadius: "3px 3px 0 0", height: iH, transition: "height 0.5s cubic-bezier(0.34,1.56,0.64,1)", minHeight: 2 }} />
                <div style={{ flex: 1, background: isSelected ? C.rose : `${C.rose}60`, borderRadius: "3px 3px 0 0", height: eH, transition: "height 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.1s", minHeight: 2 }} />
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 5, marginTop: 5 }}>
          {CHART_MONTHS.map((m) => <div key={m} style={{ flex: 1, fontSize: 8, color: m === selectedMonth ? C.navy : C.slateLight, textAlign: "center", fontWeight: m === selectedMonth ? 800 : 400 }}>{m}</div>)}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
          {[{ c: C.mint, l: "Income" }, { c: C.rose, l: "Expenses" }].map(x => (
            <div key={x.l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: x.c }} />
              <span style={{ fontSize: 9, color: C.slateLight }}>{x.l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Expense Breakdown */}
      <div style={{ background: "#fff", borderRadius: 12, padding: 12, border: `1px solid ${C.border}` }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.slate, marginBottom: 9 }}>Expense Breakdown — {selectedMonth}</div>
        {data.cats.map((e, i) => (
          <div key={e.cat} style={{ marginBottom: 7 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 3 }}>
              <span style={{ color: C.slate, fontWeight: 600 }}>{e.cat}</span>
              <span style={{ color: CAT_COLORS[i], fontWeight: 700 }}>{e.pct}%</span>
            </div>
            <div style={{ background: "#F0F4F8", borderRadius: 4, height: 6, overflow: "hidden" }}>
              <div style={{ background: CAT_COLORS[i], borderRadius: 4, height: 6, width: animated ? `${e.pct}%` : "0%", transition: "width 0.6s cubic-bezier(0.34,1.56,0.64,1)" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Savings indicator */}
      <div style={{ marginTop: 10, background: savingsPct >= 20 ? C.mintLight : "#FFF8E7", borderRadius: 10, padding: "8px 12px", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 14 }}>{savingsPct >= 20 ? "🎉" : "💡"}</span>
        <span style={{ fontSize: 10, color: savingsPct >= 20 ? C.mintDark : "#B45309", fontWeight: 600 }}>
          {savingsPct >= 20 ? `Great! You saved ${savingsPct}% this month.` : `Tip: Try to save at least 20% this month.`}
        </span>
      </div>
    </div>
  );
});

// ─── URGENCY BANNER ─────────────────────────────────────────────
const UrgencyBanner = memo(() => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(Math.floor(Math.random() * 8) + 3);
    const t = setInterval(() => setCount(c => c + (Math.random() > 0.5 ? 1 : 0)), 12000);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ background: "linear-gradient(90deg, #7C3AED, #EC4899)", padding: "10px 20px", textAlign: "center", animation: "none" }}>
      <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>
        ⚡ Limited-time pricing — <strong>{count} people</strong> bought this in the last hour · 
        <span style={{ opacity: 0.85 }}> Offer ends soon!</span>
      </span>
    </div>
  );
});

// ─── STICKY CTA ─────────────────────────────────────────────────
const StickyCTA = memo(({ navigate, visible }) => (
  <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 200, display: visible ? "flex" : "none", background: "rgba(15,30,60,0.97)", backdropFilter: "blur(12px)", padding: "14px 20px", gap: 12, alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 -8px 32px rgba(0,0,0,0.3)" }}>
    <div>
      <div style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>🎯 BudgetPro Template</div>
      <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}>Starting at just ₹19 · One-time purchase</div>
    </div>
    <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
      <Btn size="sm" variant="glass" onClick={() => navigate("checkout", { plan: "monthly" })}>₹19 / Month</Btn>
      <Btn size="sm" variant="gold" onClick={() => navigate("checkout", { plan: "yearly" })} style={{ animation: "pulse 2s infinite" }}>₹49 Full Year ★</Btn>
    </div>
  </div>
));

// ─── PRICING CARD ───────────────────────────────────────────────
const PricingCard = memo(({ plan, navigate }) => {
  const isHighlighted = plan.highlight;
  return (
    <div className={`card-hover ${isHighlighted ? "pricing-card-highlight" : ""}`} style={{
      background: isHighlighted ? `linear-gradient(155deg, ${C.navy} 0%, #1e3a6e 100%)` : "#fff",
      border: isHighlighted ? `2px solid ${C.mint}` : `2px solid ${C.border}`,
      borderRadius: 24, padding: "36px 32px", position: "relative", overflow: "hidden",
      boxShadow: isHighlighted ? `0 24px 64px rgba(0,200,150,0.25)` : "0 4px 24px rgba(15,30,60,0.08)",
      transform: isHighlighted ? "scale(1.03)" : "scale(1)",
    }}>
      {isHighlighted && (
        <>
          <div style={{ position: "absolute", top: -40, right: -40, width: 150, height: 150, borderRadius: "50%", background: C.mint, opacity: 0.08 }} />
          <div style={{ position: "absolute", bottom: -30, left: -30, width: 100, height: 100, borderRadius: "50%", background: C.purple, opacity: 0.1 }} />
        </>
      )}
      {isHighlighted && (
        <div style={{ position: "absolute", top: -1, right: 24, background: `linear-gradient(135deg, ${C.gold}, #ED8936)`, color: "#fff", fontSize: 11, fontWeight: 800, padding: "5px 16px 8px", borderRadius: "0 0 12px 12px", boxShadow: "0 4px 12px rgba(246,173,85,0.4)" }}>
          ⭐ BEST VALUE
        </div>
      )}

      <div style={{ marginBottom: 8 }}>
        <Badge color={isHighlighted ? "rgba(0,200,150,0.15)" : C.mintLight} text={isHighlighted ? C.mint : C.mintDark}>{plan.badge}</Badge>
      </div>
      <h3 style={{ fontSize: 22, fontWeight: 800, color: isHighlighted ? "#fff" : C.navy, marginTop: 12, marginBottom: 4 }}>{plan.name}</h3>
      <p style={{ fontSize: 13, color: isHighlighted ? "rgba(255,255,255,0.65)" : C.slateLight, marginBottom: 24 }}>{plan.desc}</p>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 52, fontWeight: 900, color: isHighlighted ? "#fff" : C.navy, lineHeight: 1 }}>₹{plan.price}</span>
        <div style={{ paddingBottom: 8 }}>
          <div style={{ color: isHighlighted ? "rgba(255,255,255,0.4)" : C.slateLight, textDecoration: "line-through", fontSize: 18, fontWeight: 600 }}>₹{plan.original}</div>
          <Badge color="rgba(252,129,129,0.15)" text={C.rose}>{plan.discount} OFF</Badge>
        </div>
      </div>
      <div style={{ fontSize: 12, color: isHighlighted ? "rgba(255,255,255,0.5)" : C.slateLight, marginBottom: 28 }}>One-time payment · Instant download</div>

      <ul style={{ listStyle: "none", marginBottom: 32, display: "grid", gap: 12 }}>
        {plan.features.map((f) => (
          <li key={f} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{ background: isHighlighted ? "rgba(0,200,150,0.2)" : C.mintLight, borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
              <Icon name="check" size={12} color={C.mint} />
            </div>
            <span style={{ color: isHighlighted ? "rgba(255,255,255,0.85)" : C.slate, fontSize: 14, lineHeight: 1.5 }}>{f}</span>
          </li>
        ))}
      </ul>

      <Btn size="lg" variant={isHighlighted ? "primary" : "outline"} onClick={() => navigate("checkout", { plan: plan.id })} style={{ width: "100%", justifyContent: "center", boxShadow: isHighlighted ? `0 8px 32px rgba(0,200,150,0.45)` : "none" }}>
        <Icon name={isHighlighted ? "bag" : "download"} size={18} color={isHighlighted ? "#fff" : C.mint} />
        {plan.cta}
      </Btn>
    </div>
  );
});

// ─── TESTIMONIAL CARD ───────────────────────────────────────────
const TestimonialCard = memo(({ t }) => (
  <Card className="card-hover" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    <div style={{ display: "flex", gap: 2, marginBottom: 4 }}>
      {[1,2,3,4,5].map((s) => <Icon key={s} name="star" size={14} color={C.gold} style={{ fill: C.gold }} />)}
    </div>
    <p style={{ color: C.slate, fontSize: 14, lineHeight: 1.75, fontStyle: "italic", flex: 1 }}>"{t.text}"</p>
    <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
      <div style={{ width: 42, height: 42, borderRadius: "50%", background: `linear-gradient(135deg, ${C.navy}, ${C.navyLight})`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, flexShrink: 0 }}>{t.avatar}</div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 14, color: C.navy }}>{t.name}</div>
        <div style={{ fontSize: 12, color: C.slateLight }}>{t.role}</div>
      </div>
    </div>
  </Card>
));

// ─── HOME PAGE ───────────────────────────────────────────────────
const HomePage = memo(({ navigate }) => {
  const [selectedMonth, setSelectedMonth] = useState("Jun");
  const [stickyVisible, setStickyVisible] = useState(false);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const heroRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setPreviewLoaded(true), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => setStickyVisible(window.scrollY > 500);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const testimonials = [
    { name: "Priya Sharma", role: "Homemaker, Mumbai", text: "This dashboard changed how I manage our family budget. I finally know where every rupee goes. Worth 10x the price!", avatar: "PS" },
    { name: "Rahul Verma", role: "Software Engineer, Bangalore", text: "Worth every rupee. My savings went from 8% to 31% in just 4 months. This template is a game changer.", avatar: "RV" },
    { name: "Ananya Patel", role: "Freelancer, Ahmedabad", text: "Finally a budget tracker that doesn't feel overwhelming. I set it up in 10 minutes and I've been using it every day.", avatar: "AP" },
    { name: "Deepak Singh", role: "Teacher, Delhi", text: "My savings rate went from 10% to 28% in 3 months! I could finally afford my dream vacation.", avatar: "DS" },
  ];

  const benefits = [
    { icon: "trending", title: "Track Every Rupee", desc: "See exactly where your money goes with automatic categorization. No more month-end surprises." },
    { icon: "zap", title: "Instant Visual Insights", desc: "Beautiful charts that make your finances crystal clear. Understand your money in seconds." },
    { icon: "shield", title: "100% Private & Secure", desc: "Your data stays on your device. No cloud, no subscriptions, no data selling. Ever." },
    { icon: "star", title: "Beginner Friendly", desc: "No finance degree needed. If you can open Excel, you can master your budget." },
    { icon: "download", title: "Instant Download", desc: "Pay once, download immediately. No waiting, no signup, no monthly fees." },
    { icon: "check", title: "Lifetime Access", desc: "Buy once, use forever. Free updates whenever we improve the template." },
  ];

  const plans = [
    {
      id: "monthly", name: "Monthly Template", badge: "Perfect for Beginners", price: 19, original: 299, discount: "94%",
      desc: "Single month budgeting — the fastest way to start tracking your money.",
      cta: "Buy Monthly — ₹19",
      highlight: false,
      features: ["1 Month Dashboard", "Income & Expense Tracker", "Category Breakdown Charts", "Savings Goal Tracker", "Works on Excel + Google Sheets", "Instant Download"],
    },
    {
      id: "yearly", name: "Full Year Template", badge: "12 Months + Yearly Dashboard", price: 49, original: 999, discount: "95%",
      desc: "Complete annual budgeting with yearly overview — best for serious savers.",
      cta: "Buy Full Year — ₹49",
      highlight: true,
      features: ["All 12 Months Included", "Annual Overview Dashboard", "Year-on-Year Comparison", "Better Savings Tracking", "Category Trend Analysis", "Priority Email Support", "Free Future Updates", "Instant Download"],
    },
  ];

  const reasons = [
    { emoji: "❓", text: "Stop wondering where your money goes" },
    { emoji: "₹", text: "Track every rupee effortlessly" },
    { emoji: "📈", text: "Build a savings habit in 30 days" },
    { emoji: "♾️", text: "One-time purchase, lifetime use" },
  ];

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      <StickyCTA navigate={navigate} visible={stickyVisible} />

      {/* ── HERO ── */}
      <section ref={heroRef} style={{ background: `linear-gradient(155deg, ${C.navy} 0%, #1e3a6e 60%, #0d2444 100%)`, padding: "90px 20px 80px", position: "relative", overflow: "hidden" }}>
        {/* Decorative orbs */}
        <div style={{ position: "absolute", top: -120, right: -120, width: 500, height: 500, borderRadius: "50%", background: C.mint, opacity: 0.04, animation: "float 8s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: -80, left: -80, width: 400, height: 400, borderRadius: "50%", background: C.purple, opacity: 0.05, animation: "float 10s ease-in-out infinite reverse" }} />
        <div style={{ position: "absolute", top: "40%", left: "20%", width: 200, height: 200, borderRadius: "50%", background: C.gold, opacity: 0.03 }} />

        <div style={{ maxWidth: 1140, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div className="hero-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 60, alignItems: "center" }}>
            {/* Left: Copy */}
            <div style={{ animation: "fadeInUp 0.6s ease" }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                <Badge color="rgba(0,200,150,0.15)" text={C.mint} style={{ animation: "pulse 3s infinite" }}>🎯 Limited-time Pricing</Badge>
                <Badge color="rgba(246,173,85,0.15)" text={C.gold}>⭐ 4.9 Rating · 5,000+ Buyers</Badge>
              </div>
              <h1 style={{ fontSize: "clamp(28px,4vw,52px)", fontWeight: 900, color: "#fff", lineHeight: 1.12, marginBottom: 20, letterSpacing: "-0.02em" }}>
                Stop wondering<br />where your money<br /><span style={{ color: C.mint }}>goes every month.</span>
              </h1>
              <p style={{ fontSize: 17, color: "rgba(255,255,255,0.72)", marginBottom: 28, lineHeight: 1.75 }}>
                A beautiful Excel dashboard that tracks your income, expenses, and savings — automatically. No subscriptions. No complexity. Just clarity.
              </p>

              {/* Reasons to buy */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 36 }}>
                {reasons.map((r) => (
                  <div key={r.text} style={{ display: "flex", gap: 8, alignItems: "center", background: "rgba(255,255,255,0.07)", borderRadius: 10, padding: "9px 13px", backdropFilter: "blur(4px)" }}>
                    <span style={{ fontSize: 16 }}>{r.emoji}</span>
                    <span style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: 600 }}>{r.text}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 36 }}>
                <Btn size="lg" onClick={() => navigate("checkout", { plan: "monthly" })} style={{ boxShadow: `0 10px 40px rgba(0,200,150,0.45)` }}>
                  <Icon name="download" size={20} color="#fff" /> Get Monthly — ₹19
                </Btn>
                <Btn size="lg" variant="gold" onClick={() => navigate("checkout", { plan: "yearly" })} style={{ boxShadow: `0 10px 40px rgba(246,173,85,0.4)` }}>
                  Full Year — ₹49 ★
                </Btn>
              </div>

              {/* Social proof stats */}
              <div className="stats-row" style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
                {[{ v: "5,000+", l: "Happy Users" }, { v: "4.9★", l: "Average Rating" }, { v: "₹19", l: "Starting Price" }, { v: "< 2 min", l: "Setup Time" }].map((s) => (
                  <div key={s.l}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>{s.v}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Interactive Preview */}
            <div style={{ animation: "fadeInUp 0.6s ease 0.15s both" }}>
              <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 24, padding: 3, border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(10px)", boxShadow: "0 32px 80px rgba(0,0,0,0.4)" }}>
                {/* Browser chrome */}
                <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: "21px 21px 0 0", padding: "12px 16px", display: "flex", gap: 8, alignItems: "center" }}>
                  {["#FC8181","#F6AD55","#68D391"].map((c) => <div key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c }} />)}
                  <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 6, padding: "4px 20px", fontSize: 11, color: "rgba(255,255,255,0.5)", marginLeft: 8, flex: 1 }}>budgetpro-dashboard.xlsx · Live Preview</div>
                </div>
                <div style={{ padding: "0 3px 3px", borderRadius: "0 0 21px 21px", overflow: "hidden" }}>
                  {previewLoaded ? (
                    <DashboardPreview selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
                  ) : (
                    <DashboardSkeleton />
                  )}
                </div>
              </div>
              <div style={{ textAlign: "center", marginTop: 12 }}>
                <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>👆 Click any month bar or use the dropdown to preview</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── URGENCY STRIP ── */}
      <div style={{ background: `linear-gradient(90deg, #7C3AED, #EC4899)`, padding: "12px 20px", textAlign: "center" }}>
        <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>
          ⚡ <strong>Limited-time pricing</strong> — save up to 95% today. Price going up soon!
        </span>
      </div>

      {/* ── PRICING ── */}
      <section style={{ padding: "96px 20px", background: C.bg }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <Badge style={{ marginBottom: 16 }}>Choose Your Plan</Badge>
            <h2 style={{ fontSize: "clamp(28px,4vw,44px)", fontWeight: 900, color: C.navy, lineHeight: 1.15, marginBottom: 16, letterSpacing: "-0.02em" }}>
              Feels like a <span style={{ color: C.mint }}>₹999 product.</span><br />Priced for everyone.
            </h2>
            <p style={{ color: C.slateLight, fontSize: 17, maxWidth: 480, margin: "0 auto" }}>
              Pick the plan that fits your goals. Both include instant download and lifetime access.
            </p>
          </div>
          <div className="pricing-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, alignItems: "center" }}>
            {plans.map((plan) => <PricingCard key={plan.id} plan={plan} navigate={navigate} />)}
          </div>

          {/* Trust badges */}
          <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 48, flexWrap: "wrap" }}>
            {[
              { icon: "🔒", text: "256-bit SSL" },
              { icon: "⚡", text: "Instant Download" },
              { icon: "♾️", text: "Lifetime Access" },
              { icon: "💳", text: "Razorpay Secured" },
              { icon: "📱", text: "Works on Mobile" },
            ].map((b) => (
              <div key={b.text} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 16 }}>{b.icon}</span>
                <span style={{ fontSize: 13, color: C.slateLight, fontWeight: 600 }}>{b.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE PREVIEW SECTION ── */}
      <section style={{ padding: "80px 20px", background: "#fff" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <Badge style={{ marginBottom: 16 }}>Live Demo</Badge>
            <h2 style={{ fontSize: "clamp(24px,3.5vw,40px)", fontWeight: 900, color: C.navy, marginBottom: 12, letterSpacing: "-0.02em" }}>See It In Action</h2>
            <p style={{ color: C.slateLight, fontSize: 16 }}>Switch months to simulate real usage — this is exactly what you'll get</p>
          </div>
          <div style={{ boxShadow: "0 32px 100px rgba(15,30,60,0.18)", borderRadius: 24, overflow: "hidden", border: `1px solid ${C.border}` }}>
            <div style={{ background: "#E5E7EB", padding: "12px 18px", display: "flex", gap: 8, alignItems: "center" }}>
              {["#FC8181","#F6AD55","#68D391"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />)}
              <div style={{ background: "#D1D5DB", borderRadius: 6, padding: "4px 22px", fontSize: 12, color: "#6B7280", marginLeft: 8 }}>budgetpro-dashboard.xlsx</div>
              <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                {CHART_MONTHS.map(m => (
                  <button key={m} onClick={() => setSelectedMonth(m)} style={{ padding: "3px 8px", borderRadius: 6, border: `1px solid ${selectedMonth === m ? C.mint : C.border}`, background: selectedMonth === m ? C.mintLight : "transparent", color: selectedMonth === m ? C.mintDark : C.slateLight, fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ padding: 24, background: "#F0F4F8" }}>
              <DashboardPreview selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
            </div>
          </div>
        </div>
      </section>

      {/* ── BENEFITS ── */}
      <section style={{ padding: "80px 20px", background: C.bg }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <Badge style={{ marginBottom: 16 }}>Why BudgetPro</Badge>
            <h2 style={{ fontSize: "clamp(24px,3.5vw,40px)", fontWeight: 900, color: C.navy, letterSpacing: "-0.02em", marginBottom: 12 }}>Everything You Need to Win With Money</h2>
            <p style={{ color: C.slateLight, fontSize: 16 }}>Built for Indians who want to get serious about their finances</p>
          </div>
          <div className="benefits-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
            {benefits.map((b, i) => (
              <Card key={b.title} className="card-hover" style={{ display: "flex", gap: 16, alignItems: "flex-start", animation: `fadeInUp 0.5s ease ${i * 0.08}s both` }}>
                <div style={{ background: `linear-gradient(135deg, ${C.mintLight}, ${C.mint}22)`, borderRadius: 14, padding: 14, flexShrink: 0, border: `1px solid ${C.mint}20` }}>
                  <Icon name={b.icon} size={22} color={C.mint} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: C.navy, marginBottom: 6, fontSize: 15 }}>{b.title}</div>
                  <div style={{ color: C.slateLight, fontSize: 13, lineHeight: 1.65 }}>{b.desc}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: "80px 20px", background: "#fff" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <Badge style={{ marginBottom: 16 }}>Real Reviews</Badge>
            <h2 style={{ fontSize: "clamp(24px,3.5vw,40px)", fontWeight: 900, color: C.navy, letterSpacing: "-0.02em", marginBottom: 8 }}>Loved by Thousands of Indians</h2>
            <p style={{ color: C.slateLight }}>People just like you who took control of their money</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 24 }}>
            {testimonials.map((t) => <TestimonialCard key={t.name} t={t} />)}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section style={{ background: `linear-gradient(155deg, ${C.navy} 0%, #1e3a6e 100%)`, padding: "96px 20px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -80, right: -80, width: 400, height: 400, borderRadius: "50%", background: C.mint, opacity: 0.05, animation: "float 9s ease-in-out infinite" }} />
        <div style={{ maxWidth: 640, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 48, marginBottom: 20, animation: "float 4s ease-in-out infinite" }}>💰</div>
          <h2 style={{ fontSize: "clamp(24px,4vw,44px)", fontWeight: 900, color: "#fff", marginBottom: 16, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
            Ready to <span style={{ color: C.mint }}>transform your finances</span>?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.72)", fontSize: 17, marginBottom: 40, lineHeight: 1.7 }}>
            Join 5,000+ Indians already using BudgetPro to save more, spend smarter, and stress less about money.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Btn size="lg" variant="glass" onClick={() => navigate("checkout", { plan: "monthly" })}>
              Get Monthly — ₹19
            </Btn>
            <Btn size="lg" variant="gold" onClick={() => navigate("checkout", { plan: "yearly" })} style={{ animation: "pulse 2s infinite", boxShadow: "0 10px 40px rgba(246,173,85,0.45)" }}>
              ⭐ Full Year — ₹49
            </Btn>
          </div>
          <div style={{ marginTop: 24, color: "rgba(255,255,255,0.45)", fontSize: 13 }}>
            🔒 Secure payment · Instant download · 100% satisfaction
          </div>
        </div>
      </section>
    </div>
  );
});

// ─── PRODUCT PAGE ────────────────────────────────────────────────
const ProductPage = memo(({ navigate }) => {
  const [activeTab, setActiveTab] = useState("features");
  const [selectedMonth, setSelectedMonth] = useState("Jun");
  const [selectedPlan, setSelectedPlan] = useState("yearly");

  const features = [
    "Monthly income & expense tracker", "Income vs Savings visualization charts",
    "Category-wise expense breakdown", "Savings goal progress tracker",
    "Annual financial summary (Full Year only)", "Beginner-friendly, no macros needed",
    "Works on Excel 2016+ and Google Sheets", "Indian Rupee (₹) formatted throughout",
    "12-month rolling budget view (Full Year)", "Print-ready monthly reports",
  ];

  return (
    <div style={{ background: C.bg, minHeight: "100vh", padding: "60px 20px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "start" }}>
          {/* Left: Preview */}
          <div>
            <div style={{ boxShadow: "0 24px 80px rgba(15,30,60,0.15)", borderRadius: 24, overflow: "hidden", border: `1px solid ${C.border}` }}>
              <div style={{ background: "#E5E7EB", padding: "12px 18px", display: "flex", gap: 8, alignItems: "center" }}>
                {["#FC8181","#F6AD55","#68D391"].map((c) => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
                <div style={{ background: "#D1D5DB", borderRadius: 6, padding: "4px 16px", fontSize: 11, color: "#6B7280", marginLeft: 6 }}>Live Preview</div>
              </div>
              <div style={{ padding: 16, background: "#F0F4F8" }}>
                <DashboardPreview selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginTop: 16 }}>
              {[{ icon: "shield", text: "Secure Payment" }, { icon: "zap", text: "Instant Download" }, { icon: "check", text: "Lifetime Access" }].map((b) => (
                <div key={b.text} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 10px", textAlign: "center", boxShadow: "0 2px 12px rgba(15,30,60,0.05)" }}>
                  <Icon name={b.icon} size={20} color={C.mint} />
                  <div style={{ fontSize: 11, color: C.slate, marginTop: 6, fontWeight: 700 }}>{b.text}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Details */}
          <div>
            <Badge style={{ marginBottom: 12 }}>⭐ Best Seller</Badge>
            <h1 style={{ fontSize: 32, fontWeight: 900, color: C.navy, margin: "12px 0 8px", lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              Ultimate Budget Dashboard Template
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
              <div style={{ display: "flex", gap: 2 }}>
                {[1,2,3,4,5].map((s) => <Icon key={s} name="star" size={16} color={C.gold} style={{ fill: C.gold }} />)}
              </div>
              <span style={{ color: C.slateLight, fontSize: 14, fontWeight: 600 }}>4.9 · 312 verified reviews</span>
            </div>
            <p style={{ color: C.slate, lineHeight: 1.75, marginBottom: 28, fontSize: 15 }}>
              A professionally designed Excel & Google Sheets template that makes budgeting simple, beautiful, and actually useful. Track every rupee, visualize your savings journey, and finally understand where your money goes.
            </p>

            {/* Plan selector */}
            <div style={{ background: C.bg, borderRadius: 16, padding: 4, display: "flex", gap: 4, marginBottom: 20 }}>
              {[{ id: "monthly", label: "Monthly", price: "₹19" }, { id: "yearly", label: "Full Year", price: "₹49" }].map((p) => (
                <button key={p.id} onClick={() => setSelectedPlan(p.id)} style={{ flex: 1, padding: "12px 16px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14, background: selectedPlan === p.id ? "#fff" : "transparent", color: selectedPlan === p.id ? C.navy : C.slateLight, boxShadow: selectedPlan === p.id ? "0 2px 12px rgba(0,0,0,0.1)" : "none", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  {p.label} <span style={{ color: selectedPlan === p.id ? C.mint : C.slateLight }}>{p.price}</span>
                  {p.id === "yearly" && <Badge color="rgba(246,173,85,0.15)" text={C.gold} style={{ fontSize: 10, padding: "2px 8px" }}>Best Value</Badge>}
                </button>
              ))}
            </div>

            {/* Price Box */}
            <Card style={{ marginBottom: 24, background: `linear-gradient(155deg, ${C.navy} 0%, #1e3a6e 100%)`, border: "none", boxShadow: "0 16px 48px rgba(15,30,60,0.25)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                <div style={{ fontSize: 54, fontWeight: 900, color: "#fff" }}>{selectedPlan === "monthly" ? "₹19" : "₹49"}</div>
                <div>
                  <div style={{ color: "rgba(255,255,255,0.4)", textDecoration: "line-through", fontSize: 20, fontWeight: 600 }}>{selectedPlan === "monthly" ? "₹299" : "₹999"}</div>
                  <Badge color="rgba(252,129,129,0.2)" text={C.rose}>{selectedPlan === "monthly" ? "94% OFF" : "95% OFF"}</Badge>
                  {selectedPlan === "yearly" && <div style={{ color: C.gold, fontSize: 12, fontWeight: 700, marginTop: 4 }}>⭐ Best Value — Save ₹30 vs Monthly × 12</div>}
                </div>
              </div>
              <Btn size="lg" onClick={() => navigate("checkout", { plan: selectedPlan })} style={{ width: "100%", justifyContent: "center", boxShadow: `0 10px 40px rgba(0,200,150,0.45)` }}>
                <Icon name="bag" size={20} color="#fff" /> {selectedPlan === "monthly" ? "Buy Monthly — ₹19" : "Buy Full Year — ₹49"}
              </Btn>
              <div style={{ textAlign: "center", marginTop: 12, color: "rgba(255,255,255,0.45)", fontSize: 12 }}>
                🔒 256-bit SSL · Instant delivery · Razorpay secured
              </div>
            </Card>

            {/* Tabs */}
            <div style={{ display: "flex", gap: 4, marginBottom: 20, background: C.bg, borderRadius: 12, padding: 4 }}>
              {["features", "specs"].map((t) => (
                <button key={t} onClick={() => setActiveTab(t)} style={{ flex: 1, padding: "10px 16px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14, background: activeTab === t ? "#fff" : "transparent", color: activeTab === t ? C.navy : C.slateLight, boxShadow: activeTab === t ? "0 2px 10px rgba(0,0,0,0.08)" : "none", transition: "all 0.2s", textTransform: "capitalize" }}>
                  {t}
                </button>
              ))}
            </div>

            {activeTab === "features" && (
              <div style={{ display: "grid", gap: 10 }}>
                {features.map((f) => (
                  <div key={f} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ background: C.mintLight, borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                      <Icon name="check" size={12} color={C.mint} />
                    </div>
                    <span style={{ color: C.slate, fontSize: 14, lineHeight: 1.5 }}>{f}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "specs" && (
              <div style={{ display: "grid", gap: 4 }}>
                {[
                  ["Format", "Excel (.xlsx) + Google Sheets link"],
                  ["Compatibility", "Excel 2016, 2019, 2021, 365, Google Sheets"],
                  ["File Size", "~2.4 MB (Monthly) / ~4.1 MB (Full Year)"],
                  ["Currency", "Indian Rupee (₹)"],
                  ["Language", "English"],
                  ["Macros", "No macros — 100% safe to open"],
                  ["Updates", "Free lifetime updates"],
                  ["Support", "Email support included"],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ color: C.slateLight, fontSize: 13 }}>{k}</span>
                    <span style={{ color: C.navy, fontSize: 13, fontWeight: 700, textAlign: "right", maxWidth: "60%" }}>{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── CHECKOUT PAGE ───────────────────────────────────────────────
const CheckoutPage = memo(({ navigate, data: initData = {} }) => {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [selectedPlan, setSelectedPlan] = useState(initData.plan === "monthly" ? "monthly" : "yearly");
  const [payMethod, setPayMethod] = useState("upi");
  const [upiApp, setUpiApp] = useState("googlepay");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const plans = {
    monthly: { label: "Monthly Template", price: 19, original: 299, discount: "94% OFF", desc: "Single month budgeting" },
    yearly: { label: "Full Year Template", price: 49, original: 999, discount: "95% OFF", desc: "12 months + yearly dashboard" },
  };
  const plan = plans[selectedPlan];

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.email.match(/^[^@]+@[^@]+\.[^@]+$/)) e.email = "Valid email is required";
    if (!form.phone.match(/^\d{10}$/)) e.phone = "10-digit mobile number required";
    return e;
  };

  const handlePay = useCallback(() => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    // Razorpay integration: replace with real Razorpay script call
    // window.Razorpay({ key: 'rzp_live_xxx', amount: plan.price * 100, ... }).open()
    setTimeout(() => {
      setLoading(false);
      navigate("success", { name: form.name, email: form.email, plan: selectedPlan });
    }, 2200);
  }, [form, selectedPlan, navigate]);

  const inputStyle = (field) => ({
    width: "100%", padding: "13px 15px", borderRadius: 12, border: `1.5px solid ${errors[field] ? "#E53E3E" : C.border}`, fontSize: 15, color: C.navy, background: "#fff", boxSizing: "border-box", transition: "border-color 0.2s, box-shadow 0.2s",
  });

  const payMethods = [
    { id: "upi", icon: "phone", label: "UPI" },
    { id: "card", icon: "creditCard", label: "Card" },
    { id: "netbanking", icon: "building", label: "Net Banking" },
  ];
  const upiApps = [
    { id: "googlepay", label: "Google Pay" },
    { id: "phonepe", label: "PhonePe" },
    { id: "paytm", label: "Paytm" },
    { id: "other", label: "Other UPI" },
  ];

  return (
    <div style={{ background: C.bg, minHeight: "100vh", padding: "60px 20px" }}>
      <div style={{ maxWidth: 920, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: C.navy, letterSpacing: "-0.02em", marginBottom: 8 }}>Secure Checkout</h1>
          <p style={{ color: C.slateLight, fontSize: 16 }}>You're one step away from financial clarity 🎯</p>
        </div>

        {/* Plan toggle in checkout */}
        <div style={{ background: "#fff", borderRadius: 16, padding: 16, marginBottom: 28, border: `1px solid ${C.border}`, boxShadow: "0 2px 12px rgba(15,30,60,0.06)" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.slate, marginBottom: 12 }}>Choose Your Plan</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {Object.entries(plans).map(([id, p]) => (
              <button key={id} onClick={() => setSelectedPlan(id)} style={{ padding: "14px 16px", borderRadius: 12, border: `2px solid ${selectedPlan === id ? C.mint : C.border}`, background: selectedPlan === id ? C.mintLight : "#fff", cursor: "pointer", textAlign: "left", transition: "all 0.2s" }}>
                <div style={{ fontWeight: 800, color: selectedPlan === id ? C.mintDark : C.navy, fontSize: 15, marginBottom: 2 }}>₹{p.price} — {p.label}</div>
                <div style={{ fontSize: 12, color: C.slateLight }}>{p.desc}</div>
                {id === "yearly" && <div style={{ fontSize: 11, color: C.gold, fontWeight: 700, marginTop: 4 }}>⭐ Best Value · Save ₹30</div>}
              </button>
            ))}
          </div>
        </div>

        <div className="checkout-grid" style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 28, alignItems: "start" }}>
          {/* Left: Form */}
          <div>
            <Card style={{ marginBottom: 20 }}>
              <h3 style={{ fontWeight: 800, color: C.navy, marginBottom: 20, fontSize: 17 }}>Your Details</h3>
              <div style={{ display: "grid", gap: 16 }}>
                {[
                  { key: "name", label: "Full Name", placeholder: "Rahul Sharma" },
                  { key: "email", label: "Email Address", placeholder: "rahul@email.com", hint: "Download link will be sent here" },
                  { key: "phone", label: "Mobile Number", placeholder: "9876543210", maxLength: 10 },
                ].map(({ key, label, placeholder, hint, maxLength }) => (
                  <div key={key}>
                    <label style={{ fontSize: 13, fontWeight: 700, color: C.slate, display: "block", marginBottom: 6 }}>{label}</label>
                    <input style={inputStyle(key)} placeholder={placeholder} value={form[key]} maxLength={maxLength} onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: null }); }} />
                    {errors[key] && <div style={{ color: "#E53E3E", fontSize: 12, marginTop: 4, fontWeight: 600 }}>{errors[key]}</div>}
                    {hint && <div style={{ fontSize: 12, color: C.slateLight, marginTop: 4 }}>{hint}</div>}
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h3 style={{ fontWeight: 800, color: C.navy, marginBottom: 20, fontSize: 17 }}>Payment Method</h3>
              <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
                {payMethods.map((m) => (
                  <button key={m.id} onClick={() => setPayMethod(m.id)} style={{ flex: 1, padding: "14px 10px", borderRadius: 14, border: `2px solid ${payMethod === m.id ? C.mint : C.border}`, background: payMethod === m.id ? C.mintLight : "#fff", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transition: "all 0.2s" }}>
                    <Icon name={m.icon} size={22} color={payMethod === m.id ? C.mint : C.slateLight} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: payMethod === m.id ? C.mintDark : C.slateLight }}>{m.label}</span>
                  </button>
                ))}
              </div>

              {payMethod === "upi" && (
                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, color: C.slate, display: "block", marginBottom: 10 }}>Select UPI App</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                    {upiApps.map((a) => (
                      <button key={a.id} onClick={() => setUpiApp(a.id)} style={{ padding: "12px 16px", borderRadius: 12, border: `1.5px solid ${upiApp === a.id ? C.mint : C.border}`, background: upiApp === a.id ? C.mintLight : "#fff", cursor: "pointer", fontWeight: 700, fontSize: 13, color: upiApp === a.id ? C.mintDark : C.slate, transition: "all 0.18s" }}>
                        {a.label}
                      </button>
                    ))}
                  </div>
                  <input style={inputStyle("upi")} placeholder="yourname@upi" />
                  <div style={{ fontSize: 12, color: C.slateLight, marginTop: 6 }}>Or enter your UPI ID above to pay instantly</div>
                </div>
              )}

              {payMethod === "card" && (
                <div style={{ display: "grid", gap: 14 }}>
                  <div><label style={{ fontSize: 13, fontWeight: 700, color: C.slate, display: "block", marginBottom: 6 }}>Card Number</label><input style={inputStyle("card")} placeholder="1234 5678 9012 3456" maxLength={19} /></div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    <div><label style={{ fontSize: 13, fontWeight: 700, color: C.slate, display: "block", marginBottom: 6 }}>Expiry</label><input style={inputStyle("exp")} placeholder="MM / YY" maxLength={7} /></div>
                    <div><label style={{ fontSize: 13, fontWeight: 700, color: C.slate, display: "block", marginBottom: 6 }}>CVV</label><input style={inputStyle("cvv")} placeholder="•••" maxLength={3} type="password" /></div>
                  </div>
                  <div><label style={{ fontSize: 13, fontWeight: 700, color: C.slate, display: "block", marginBottom: 6 }}>Name on Card</label><input style={inputStyle("cardname")} placeholder="Rahul Sharma" /></div>
                </div>
              )}

              {payMethod === "netbanking" && (
                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, color: C.slate, display: "block", marginBottom: 10 }}>Select Your Bank</label>
                  <select style={{ ...inputStyle("bank"), cursor: "pointer" }}>
                    {["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Bank", "PNB", "Bank of Baroda", "Union Bank", "Canara Bank", "Other Banks"].map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
              )}
            </Card>
          </div>

          {/* Right: Order Summary */}
          <div style={{ position: "sticky", top: 20 }}>
            <Card style={{ boxShadow: "0 8px 32px rgba(15,30,60,0.12)" }}>
              <h3 style={{ fontWeight: 800, color: C.navy, marginBottom: 20, fontSize: 17 }}>Order Summary</h3>
              <div style={{ display: "flex", gap: 12, alignItems: "center", padding: 14, background: C.bg, borderRadius: 14, marginBottom: 16 }}>
                <div style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.navyLight})`, borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 22 }}>📊</div>
                <div>
                  <div style={{ fontWeight: 800, color: C.navy, fontSize: 14 }}>{plan.label}</div>
                  <div style={{ color: C.slateLight, fontSize: 12 }}>{plan.desc}</div>
                  {selectedPlan === "yearly" && <div style={{ color: C.gold, fontSize: 11, fontWeight: 700, marginTop: 2 }}>⭐ Best Value</div>}
                </div>
              </div>

              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16, marginBottom: 20 }}>
                {[
                  ["Original Price", `₹${plan.original}`, true],
                  [`Discount (${plan.discount})`, `-₹${plan.original - plan.price}`, false, C.mintDark],
                  ["GST (18%)", `₹${(plan.price * 0.18).toFixed(2)}`, false],
                ].map(([l, v, strike, color]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ color: C.slateLight, fontSize: 13 }}>{l}</span>
                    <span style={{ color: strike ? C.slateLight : (color || C.slate), fontSize: 13, fontWeight: 600, textDecoration: strike ? "line-through" : "none" }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", borderTop: `1px solid ${C.border}`, paddingTop: 14, marginTop: 8 }}>
                  <span style={{ fontWeight: 800, color: C.navy, fontSize: 17 }}>Total</span>
                  <span style={{ fontWeight: 900, color: C.mint, fontSize: 26 }}>₹{plan.price}</span>
                </div>
              </div>

              <Btn size="lg" onClick={handlePay} disabled={loading} style={{ width: "100%", justifyContent: "center", boxShadow: `0 10px 32px rgba(0,200,150,0.4)`, animation: !loading ? "pulse 2.5s infinite" : "none" }}>
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 17, height: 17, border: "2.5px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" }} />
                    Processing...
                  </span>
                ) : (
                  <><Icon name="lock" size={18} color="#fff" /> Pay ₹{plan.price} Securely</>
                )}
              </Btn>
              <div style={{ textAlign: "center", marginTop: 12, color: C.slateLight, fontSize: 12 }}>🔒 Powered by Razorpay · 256-bit SSL</div>
              <div style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                {["Visa","Mastercard","RuPay","UPI","Paytm"].map((p) => (
                  <span key={p} style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 6, padding: "3px 10px", fontSize: 11, color: C.slateLight, fontWeight: 600 }}>{p}</span>
                ))}
              </div>
              <div style={{ marginTop: 16, background: "#FFF8E7", borderRadius: 10, padding: "10px 12px", fontSize: 12, color: "#B45309", fontWeight: 600, textAlign: "center" }}>
                ⚡ Limited-time pricing — don't miss out!
              </div>
            </Card>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
});

// ─── SUCCESS PAGE ────────────────────────────────────────────────
const SuccessPage = memo(({ navigate, data = {} }) => {
  const [downloaded, setDownloaded] = useState(false);
  const isYearly = data.plan === "yearly";

  const handleDownload = useCallback(() => {
    // WORD FILE INTEGRATION:
    // Replace this URL with your actual hosted Word file URL:
    // const fileUrl = "https://your-domain.com/files/budgetpro-monthly.docx";
    // const link = document.createElement("a"); link.href = fileUrl; link.download = "BudgetPro.docx"; link.click();
    setDownloaded(true);
    alert("Download starting! Check your Downloads folder.\n\n(Connect your .docx file URL to make this real)");
  }, []);

  const steps = [
    "Open the file in Excel or upload to Google Sheets",
    "Go to the 'Setup' tab and enter your name & starting month",
    "Log your income sources in the 'Income' sheet",
    "Track daily expenses in the 'Expenses' sheet",
    "Watch your savings graph update automatically!",
  ];

  return (
    <div style={{ background: C.bg, minHeight: "100vh", padding: "60px 20px" }}>
      <div style={{ maxWidth: 620, margin: "0 auto" }}>
        {/* Success Animation */}
        <div style={{ textAlign: "center", marginBottom: 40, animation: "fadeInUp 0.5s ease" }}>
          <div style={{ width: 110, height: 110, borderRadius: "50%", background: `linear-gradient(135deg, ${C.mintLight}, ${C.mint}30)`, margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${C.mint}`, boxShadow: `0 0 40px rgba(0,200,150,0.3)`, animation: "pulse 2s ease 3" }}>
            <span style={{ fontSize: 56 }}>🎉</span>
          </div>
          <h1 style={{ fontSize: 38, fontWeight: 900, color: C.navy, marginBottom: 10, letterSpacing: "-0.02em" }}>Payment Successful!</h1>
          <p style={{ color: C.slateLight, fontSize: 16, lineHeight: 1.65 }}>
            Thank you{data.name ? `, ${data.name}` : ""}! Your {isYearly ? "Full Year" : "Monthly"} template is ready.<br />
            A download link has been sent to <strong style={{ color: C.navy }}>{data.email || "your email"}</strong>.
          </p>
        </div>

        {/* Download CTA */}
        <Card style={{ marginBottom: 20, boxShadow: "0 8px 40px rgba(0,200,150,0.2)", border: `2px solid ${C.mint}30`, animation: "fadeInUp 0.5s ease 0.1s both" }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20 }}>
            <div style={{ background: `linear-gradient(135deg, ${C.mintLight}, ${C.mint}20)`, borderRadius: 14, padding: 14, border: `1px solid ${C.mint}30` }}>
              <Icon name="download" size={26} color={C.mint} />
            </div>
            <div>
              <div style={{ fontWeight: 800, color: C.navy, fontSize: 16 }}>BudgetPro {isYearly ? "Full Year" : "Monthly"} Template</div>
              <div style={{ color: C.slateLight, fontSize: 13 }}>Excel (.xlsx) + Google Sheets link · {isYearly ? "~4.1 MB" : "~2.4 MB"}</div>
            </div>
          </div>
          <Btn size="lg" style={{ width: "100%", justifyContent: "center", boxShadow: `0 10px 32px rgba(0,200,150,0.4)`, animation: !downloaded ? "pulse 2s infinite" : "none" }} onClick={handleDownload}>
            <Icon name="download" size={20} color="#fff" />
            {downloaded ? "✓ Downloading... Check Your Folder" : "Download Your Dashboard Now"}
          </Btn>
          <div style={{ textAlign: "center", marginTop: 10, color: C.slateLight, fontSize: 12 }}>File size: {isYearly ? "4.1" : "2.4"} MB · Secure direct download</div>
        </Card>

        {/* Email confirmation */}
        <Card style={{ marginBottom: 20, background: "#FFFBF0", border: `1px solid ${C.gold}40`, animation: "fadeInUp 0.5s ease 0.2s both" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span style={{ fontSize: 22 }}>📧</span>
            <div>
              <div style={{ fontWeight: 800, color: C.navy, marginBottom: 4 }}>Check Your Email</div>
              <div style={{ color: C.slate, fontSize: 14, lineHeight: 1.65 }}>
                We've sent the download link to <strong>{data.email || "your email"}</strong>. Check your spam folder if you don't see it within 2 minutes.
              </div>
            </div>
          </div>
        </Card>

        {/* Getting Started */}
        <Card style={{ marginBottom: 20, animation: "fadeInUp 0.5s ease 0.3s both" }}>
          <div style={{ fontWeight: 800, color: C.navy, marginBottom: 16, fontSize: 16 }}>🚀 Getting Started — 5 Simple Steps</div>
          {steps.map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
              <div style={{ background: `linear-gradient(135deg, ${C.mint}, ${C.mintDark})`, color: "#fff", borderRadius: "50%", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, flexShrink: 0, boxShadow: "0 2px 8px rgba(0,200,150,0.3)" }}>{i + 1}</div>
              <span style={{ color: C.slate, fontSize: 14, lineHeight: 1.55 }}>{step}</span>
            </div>
          ))}
        </Card>

        {/* Upsell (only show if monthly buyer) */}
        {!isYearly && (
          <Card style={{ marginBottom: 20, background: `linear-gradient(155deg, ${C.navy} 0%, #1e3a6e 100%)`, border: "none", animation: "fadeInUp 0.5s ease 0.4s both", boxShadow: "0 12px 40px rgba(15,30,60,0.25)" }}>
            <div style={{ display: "flex", gap: 3, marginBottom: 12 }}>
              {[1,2,3].map(i => <span key={i} style={{ fontSize: 14 }}>⭐</span>)}
            </div>
            <div style={{ fontWeight: 800, color: "#fff", fontSize: 17, marginBottom: 8 }}>Upgrade to Full Year — Save More!</div>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, lineHeight: 1.65, marginBottom: 16 }}>
              You bought the monthly template — great start! Upgrade to the Full Year bundle (all 12 months + yearly overview dashboard) for just <strong style={{ color: C.gold }}>₹49</strong>. That's only ₹30 more for 12x the value.
            </p>
            <Btn size="md" variant="gold" onClick={() => navigate("checkout", { plan: "yearly" })} style={{ width: "100%", justifyContent: "center" }}>
              Upgrade to Full Year — ₹49 ↗
            </Btn>
          </Card>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, animation: "fadeInUp 0.5s ease 0.5s both" }}>
          <Btn variant="outline" onClick={() => navigate("home")} style={{ justifyContent: "center" }}>← Back to Home</Btn>
          <Btn variant="navy" onClick={() => navigate("affiliate")} style={{ justifyContent: "center" }}>Browse Finance Books</Btn>
        </div>
      </div>
    </div>
  );
});

// ─── AFFILIATE PAGE ──────────────────────────────────────────────
const AffiliatePage = memo(() => {
  const [filter, setFilter] = useState("all");
  const products = [
    { id: 1, title: "The Psychology of Money", author: "Morgan Housel", price: "₹399", originalPrice: "₹599", category: "books", store: "amazon", rating: 4.8, reviews: 12400, desc: "Timeless lessons on wealth, greed, and happiness.", tags: ["Bestseller", "Finance"] },
    { id: 2, title: "Let's Talk Money", author: "Monika Halan", price: "₹299", originalPrice: "₹450", category: "books", store: "amazon", rating: 4.7, reviews: 8200, desc: "India's favourite personal finance book. Simple, practical money advice.", tags: ["Indian Author", "Practical"] },
    { id: 3, title: "Casio MX-12B Calculator", author: "Casio", price: "₹395", originalPrice: "₹599", category: "tools", store: "amazon", rating: 4.6, reviews: 5600, desc: "Desktop calculator perfect for monthly budget calculations.", tags: ["Top Pick"] },
    { id: 4, title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", price: "₹399", originalPrice: "₹650", category: "books", store: "flipkart", rating: 4.6, reviews: 18000, desc: "The #1 personal finance book of all time.", tags: ["Classic", "Must Read"] },
    { id: 5, title: "Budget Planner Notebook 2026", author: "Plan•It", price: "₹249", originalPrice: "₹399", category: "stationery", store: "flipkart", rating: 4.5, reviews: 2100, desc: "Monthly & weekly budget planner. Perfect companion to your dashboard.", tags: ["Stationery"] },
    { id: 6, title: "Atomic Habits", author: "James Clear", price: "₹449", originalPrice: "₹699", category: "books", store: "amazon", rating: 4.9, reviews: 21000, desc: "Build better money habits with the science of tiny changes.", tags: ["Habits", "Bestseller"] },
    { id: 7, title: "CRED: India's Best Credit Card Reward App", author: "CRED", price: "Free", originalPrice: null, category: "apps", store: "amazon", rating: 4.4, reviews: 3400, desc: "Track your credit card bills and earn rewards.", tags: ["App", "Free"] },
    { id: 8, title: "Financial Freedom", author: "Grant Sabatier", price: "₹499", originalPrice: "₹799", category: "books", store: "flipkart", rating: 4.5, reviews: 4200, desc: "Step-by-step guide to achieving financial independence.", tags: ["FI/RE", "Goal Setting"] },
  ];

  const categories = ["all", "books", "tools", "stationery", "apps"];
  const filtered = filter === "all" ? products : products.filter(p => p.category === filter);

  return (
    <div style={{ background: C.bg, minHeight: "100vh", padding: "60px 20px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <Badge style={{ marginBottom: 16 }}>Curated for You</Badge>
          <h1 style={{ fontSize: 38, fontWeight: 900, color: C.navy, margin: "16px 0 8px", letterSpacing: "-0.02em" }}>Finance Products We Love</h1>
          <p style={{ color: C.slateLight, fontSize: 16 }}>Hand-picked books, tools, and resources to supercharge your financial journey</p>
          <p style={{ color: C.slateLight, fontSize: 13, marginTop: 8, opacity: 0.8 }}>* Affiliate links — we earn a small commission that helps keep BudgetPro affordable.</p>
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 40, flexWrap: "wrap" }}>
          {categories.map((c) => (
            <button key={c} onClick={() => setFilter(c)} style={{ padding: "9px 22px", borderRadius: 24, border: `1.5px solid ${filter === c ? C.mint : C.border}`, background: filter === c ? C.mint : "#fff", color: filter === c ? "#fff" : C.slate, cursor: "pointer", fontWeight: 700, fontSize: 13, textTransform: "capitalize", transition: "all 0.2s", boxShadow: filter === c ? "0 4px 16px rgba(0,200,150,0.3)" : "none" }}>
              {c}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 24 }}>
          {filtered.map((p) => (
            <Card key={p.id} className="card-hover" style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                {p.tags.map((t) => <Badge key={t}>{t}</Badge>)}
                <Badge color={p.store === "amazon" ? "#FFF8E7" : "#F0F4FF"} text={p.store === "amazon" ? "#B45309" : "#3730A3"}>{p.store === "amazon" ? "Amazon" : "Flipkart"}</Badge>
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: C.navy, marginBottom: 4, lineHeight: 1.3 }}>{p.title}</h3>
                <div style={{ color: C.slateLight, fontSize: 12, marginBottom: 10, fontWeight: 600 }}>by {p.author}</div>
                <p style={{ color: C.slate, fontSize: 13, lineHeight: 1.65, marginBottom: 16 }}>{p.desc}</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16 }}>
                <div style={{ display: "flex", gap: 2 }}>
                  {[1,2,3,4,5].map((s) => <Icon key={s} name="star" size={12} color={s <= Math.round(p.rating) ? C.gold : C.border} style={{ fill: s <= Math.round(p.rating) ? C.gold : "none" }} />)}
                </div>
                <span style={{ fontSize: 12, color: C.slateLight }}>{p.rating} ({p.reviews.toLocaleString("en-IN")} reviews)</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <span style={{ fontSize: 20, fontWeight: 900, color: C.navy }}>{p.price}</span>
                  {p.originalPrice && <span style={{ fontSize: 13, color: C.slateLight, textDecoration: "line-through", marginLeft: 8 }}>{p.originalPrice}</span>}
                </div>
                <a href={`https://www.${p.store}.in`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                  <Btn size="sm" variant={p.store === "amazon" ? "primary" : "navy"}>
                    <Icon name="link" size={14} color="#fff" />
                    Buy on {p.store === "amazon" ? "Amazon" : "Flipkart"}
                  </Btn>
                </a>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
});

// ─── ADMIN LOGIN ─────────────────────────────────────────────────
const AdminLogin = memo(({ onLogin }) => {
  const [creds, setCreds] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      if (creds.username === "admin" && creds.password === "budgetpro@2026") {
        onLogin();
      } else {
        setError("Invalid username or password");
        setLoading(false);
      }
    }, 800);
  }, [creds, onLogin]);

  return (
    <div style={{ background: C.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <Card style={{ maxWidth: 420, width: "100%", boxShadow: "0 16px 64px rgba(15,30,60,0.15)", animation: "scaleIn 0.3s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 42, marginBottom: 12 }}>🔐</div>
          <h2 style={{ fontSize: 26, fontWeight: 900, color: C.navy, marginBottom: 6 }}>Admin Login</h2>
          <p style={{ color: C.slateLight, fontSize: 14 }}>Access BudgetPro dashboard</p>
        </div>
        <div style={{ display: "grid", gap: 16, marginBottom: 24 }}>
          {[
            { key: "username", label: "Username", placeholder: "admin", type: "text" },
            { key: "password", label: "Password", placeholder: "••••••••", type: "password" },
          ].map(({ key, label, placeholder, type }) => (
            <div key={key}>
              <label style={{ fontSize: 13, fontWeight: 700, color: C.slate, display: "block", marginBottom: 6 }}>{label}</label>
              <input type={type} style={{ width: "100%", padding: "13px 15px", borderRadius: 12, border: `1.5px solid ${error ? "#E53E3E" : C.border}`, fontSize: 15, color: C.navy, boxSizing: "border-box", outline: "none" }} placeholder={placeholder} value={creds[key]} onChange={(e) => { setCreds({ ...creds, [key]: e.target.value }); setError(""); }} onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
            </div>
          ))}
        </div>
        {error && <div style={{ color: "#E53E3E", fontSize: 13, marginBottom: 16, textAlign: "center", fontWeight: 600 }}>{error}</div>}
        <Btn size="lg" onClick={handleLogin} disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
          {loading ? "Logging in..." : "Login to Admin"}
        </Btn>
      </Card>
    </div>
  );
});

// ─── ADMIN DASHBOARD ─────────────────────────────────────────────
const AdminDashboard = memo(({ onLogout }) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [orders] = useState([
    { id: "BP001", name: "Priya Sharma", email: "priya@gmail.com", plan: "Full Year", amount: 49, date: "2026-06-19", status: "delivered" },
    { id: "BP002", name: "Rahul Verma", email: "rahul@gmail.com", plan: "Monthly", amount: 19, date: "2026-06-19", status: "delivered" },
    { id: "BP003", name: "Ananya Patel", email: "ananya@gmail.com", plan: "Full Year", amount: 49, date: "2026-06-20", status: "delivered" },
    { id: "BP004", name: "Deepak Singh", email: "deepak@gmail.com", plan: "Monthly", amount: 19, date: "2026-06-20", status: "delivered" },
  ]);

  const totalRevenue = orders.reduce((s, o) => s + o.amount, 0);
  const yearlyOrders = orders.filter(o => o.plan === "Full Year").length;

  const [affiliateLinks, setAffiliateLinks] = useState([
    { id: 1, product: "The Psychology of Money", store: "Amazon", url: "amzn.to/abc123", active: true },
    { id: 2, product: "Let's Talk Money", store: "Amazon", url: "amzn.to/xyz456", active: true },
    { id: 3, product: "Budget Planner 2026", store: "Flipkart", url: "fkrt.it/qwe789", active: false },
  ]);

  return (
    <div style={{ background: C.bg, minHeight: "100vh" }}>
      {/* Admin Nav */}
      <div style={{ background: C.navy, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 20 }}>📊</span>
          <span style={{ fontWeight: 800, fontSize: 17, color: "#fff" }}>BudgetPro <span style={{ color: C.mint }}>Admin</span></span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["overview", "orders", "affiliate"].map((t) => (
            <button key={t} onClick={() => setActiveTab(t)} style={{ padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, background: activeTab === t ? "rgba(255,255,255,0.15)" : "transparent", color: activeTab === t ? "#fff" : "rgba(255,255,255,0.6)", textTransform: "capitalize", transition: "all 0.2s" }}>
              {t}
            </button>
          ))}
          <Btn size="sm" variant="ghost" onClick={onLogout} style={{ color: "rgba(255,255,255,0.6)", marginLeft: 8 }}>
            <Icon name="logout" size={16} color="rgba(255,255,255,0.6)" /> Logout
          </Btn>
        </div>
      </div>

      <div style={{ padding: "32px 24px", maxWidth: 1100, margin: "0 auto" }}>
        {activeTab === "overview" && (
          <div>
            <h2 style={{ fontSize: 26, fontWeight: 900, color: C.navy, marginBottom: 28 }}>Dashboard Overview</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 20, marginBottom: 32 }}>
              {[
                { label: "Total Revenue", value: `₹${totalRevenue}`, icon: "trending", color: C.mint },
                { label: "Total Orders", value: orders.length, icon: "bag", color: C.purple },
                { label: "Full Year Sales", value: yearlyOrders, icon: "star", color: C.gold },
                { label: "Monthly Sales", value: orders.length - yearlyOrders, icon: "calendar", color: C.rose },
              ].map((s) => (
                <Card key={s.label} style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <div style={{ background: `${s.color}20`, borderRadius: 12, padding: 12 }}>
                    <Icon name={s.icon} size={22} color={s.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: C.navy }}>{s.value}</div>
                    <div style={{ fontSize: 12, color: C.slateLight, fontWeight: 600 }}>{s.label}</div>
                  </div>
                </Card>
              ))}
            </div>
            {/* Word file upload section */}
            <Card style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.navyLight})`, border: "none" }}>
              <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 14, padding: 14 }}>
                  <Icon name="upload" size={26} color="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, color: "#fff", fontSize: 17, marginBottom: 4 }}>Product File Management</div>
                  <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 13, lineHeight: 1.6 }}>
                    Upload your Word/Excel template file here. Once uploaded, buyers will automatically receive a download link after payment.
                    <br /><strong style={{ color: C.mint }}>Current file:</strong> <span style={{ opacity: 0.8 }}>budgetpro-monthly.docx (2.4 MB) · budgetpro-fullyear.docx (4.1 MB)</span>
                  </div>
                </div>
                <Btn variant="glass" onClick={() => alert("File upload: Connect to your hosting provider (Supabase Storage, AWS S3, or serve from /public folder).\n\nFor static hosting: place your .docx files in /public/downloads/ and update the download URL in SuccessPage handleDownload().")}>
                  <Icon name="upload" size={16} color="#fff" /> Manage Files
                </Btn>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "orders" && (
          <div>
            <h2 style={{ fontSize: 26, fontWeight: 900, color: C.navy, marginBottom: 28 }}>Recent Orders</h2>
            <div style={{ display: "grid", gap: 14 }}>
              {orders.map((o) => (
                <Card key={o.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ background: C.mintLight, borderRadius: 10, padding: "8px 12px", fontWeight: 800, fontSize: 13, color: C.mintDark }}>{o.id}</div>
                    <div>
                      <div style={{ fontWeight: 800, color: C.navy, fontSize: 15 }}>{o.name}</div>
                      <div style={{ color: C.slateLight, fontSize: 12 }}>{o.email} · {o.date}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Badge color={o.plan === "Full Year" ? "#EDE9FE" : C.mintLight} text={o.plan === "Full Year" ? C.purple : C.mintDark}>{o.plan}</Badge>
                    <span style={{ fontWeight: 900, color: C.navy, fontSize: 17 }}>₹{o.amount}</span>
                    <Badge color="#F0FFF4" text="#276749">✓ Delivered</Badge>
                    <Btn size="sm" variant="ghost" onClick={() => alert(`Resend download link to ${o.email}`)}>Resend</Btn>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === "affiliate" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 26, fontWeight: 900, color: C.navy }}>Affiliate Links</h2>
              <Btn size="sm" onClick={() => alert("Add new affiliate link")}>+ Add Product</Btn>
            </div>
            <div style={{ display: "grid", gap: 16 }}>
              {affiliateLinks.map((l) => (
                <Card key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ background: l.store === "Amazon" ? "#FFF8E7" : "#F0F4FF", borderRadius: 10, padding: "8px 12px", fontSize: 20 }}>
                      {l.store === "Amazon" ? "🛒" : "🛍️"}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, color: C.navy, fontSize: 15 }}>{l.product}</div>
                      <div style={{ color: C.slateLight, fontSize: 12 }}>{l.store} · {l.url}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Badge color={l.active ? C.mintLight : C.bg} text={l.active ? C.mintDark : C.slateLight}>{l.active ? "Active" : "Inactive"}</Badge>
                    <Btn size="sm" variant="ghost" onClick={() => setAffiliateLinks(affiliateLinks.map(a => a.id === l.id ? { ...a, active: !a.active } : a))}>
                      {l.active ? "Disable" : "Enable"}
                    </Btn>
                    <Btn size="sm" variant="danger" onClick={() => setAffiliateLinks(affiliateLinks.filter(a => a.id !== l.id))}>Remove</Btn>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

// ─── NAV ─────────────────────────────────────────────────────────
const Nav = memo(({ navigate, currentPage }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navLinks = [
    { id: "home", label: "Home" },
    { id: "product", label: "Product" },
    { id: "affiliate", label: "Resources" },
  ];

  return (
    <nav style={{ background: scrolled ? "rgba(255,255,255,0.97)" : "#fff", borderBottom: `1px solid ${scrolled ? "transparent" : C.border}`, position: "sticky", top: 0, zIndex: 150, backdropFilter: "blur(12px)", boxShadow: scrolled ? "0 4px 24px rgba(15,30,60,0.1)" : "none", transition: "all 0.3s ease" }}>
      <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <button onClick={() => navigate("home")} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.navyLight})`, borderRadius: 10, padding: "7px 11px", color: "#fff", fontSize: 18 }}>📊</div>
          <span style={{ fontWeight: 900, fontSize: 20, color: C.navy, letterSpacing: "-0.02em" }}>Budget<span style={{ color: C.mint }}>Pro</span></span>
        </button>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {navLinks.map((l) => (
            <button key={l.id} onClick={() => navigate(l.id)} className="nav-link" style={{ background: currentPage === l.id ? C.mintLight : "none", border: "none", cursor: "pointer", padding: "8px 14px", borderRadius: 8, fontWeight: currentPage === l.id ? 800 : 500, color: currentPage === l.id ? C.mintDark : C.slate, fontSize: 14, transition: "all 0.2s" }}>
              {l.label}
            </button>
          ))}
          <div style={{ width: 1, height: 24, background: C.border, margin: "0 4px" }} />
          <Btn size="sm" variant="glass" style={{ background: C.mint, color: "#fff" }} onClick={() => navigate("checkout", { plan: "monthly" })}>₹19</Btn>
          <Btn size="sm" variant="gold" onClick={() => navigate("checkout", { plan: "yearly" })}>Full Year ₹49</Btn>
          <button onClick={() => navigate("admin")} style={{ background: "none", border: "none", cursor: "pointer", padding: 8, color: C.slateLight, marginLeft: 4 }} title="Admin">
            <Icon name="settings" size={17} color={C.slateLight} />
          </button>
        </div>
      </div>
    </nav>
  );
});

// ─── FOOTER ──────────────────────────────────────────────────────
const Footer = memo(({ navigate }) => (
  <footer style={{ background: `linear-gradient(155deg, ${C.navy} 0%, #0d2444 100%)`, color: "rgba(255,255,255,0.55)", padding: "60px 20px 28px" }}>
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <div className="footer-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 48 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <span style={{ fontSize: 24 }}>📊</span>
            <span style={{ fontWeight: 900, fontSize: 20, color: "#fff", letterSpacing: "-0.02em" }}>Budget<span style={{ color: C.mint }}>Pro</span></span>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.75, marginBottom: 20, maxWidth: 260 }}>A simple, beautiful budgeting template for every Indian. Take control of your money today.</p>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn size="sm" variant="glass" onClick={() => navigate("checkout", { plan: "monthly" })}>₹19 Monthly</Btn>
            <Btn size="sm" variant="gold" onClick={() => navigate("checkout", { plan: "yearly" })}>₹49 Full Year</Btn>
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 800, color: "#fff", marginBottom: 16, fontSize: 14 }}>Product</div>
          {[["home","Home"],["product","Product"],["affiliate","Resources"]].map(([id,label]) => (
            <button key={id} onClick={() => navigate(id)} style={{ display: "block", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.55)", fontSize: 13, padding: "5px 0", textAlign: "left", transition: "color 0.2s" }}>{label}</button>
          ))}
        </div>
        <div>
          <div style={{ fontWeight: 800, color: "#fff", marginBottom: 16, fontSize: 14 }}>Support</div>
          {["Contact Us", "Refund Policy", "Privacy Policy", "Terms of Service"].map((l) => (
            <div key={l} style={{ fontSize: 13, padding: "5px 0", cursor: "pointer", transition: "color 0.2s" }}>{l}</div>
          ))}
        </div>
        <div>
          <div style={{ fontWeight: 800, color: "#fff", marginBottom: 16, fontSize: 14 }}>Pricing</div>
          <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 14, padding: 16 }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: "#fff", marginBottom: 2 }}>₹19</div>
            <div style={{ fontSize: 12, marginBottom: 12 }}>Monthly Template</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: C.gold, marginBottom: 2 }}>₹49</div>
            <div style={{ fontSize: 12 }}>Full Year · Best Value ⭐</div>
          </div>
        </div>
      </div>
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ fontSize: 13 }}>© 2026 BudgetPro. Made with ❤️ in India.</div>
        <div style={{ fontSize: 13 }}>Payments secured by <span style={{ color: C.mint, fontWeight: 700 }}>Razorpay</span> · All prices in INR · GST inclusive</div>
      </div>
    </div>
  </footer>
));

// ─── APP ─────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [pageData, setPageData] = useState({});
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);

  const navigate = useCallback((p, data = {}) => {
    setPage(p);
    setPageData(data);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const showNav = page !== "admin" && page !== "success";
  const showFooter = !["admin", "checkout", "success"].includes(page);

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif", minHeight: "100vh", background: C.bg }}>
      <GlobalStyles />
      {showNav && <Nav navigate={navigate} currentPage={page} />}
      {page === "home" && <HomePage navigate={navigate} />}
      {page === "product" && <ProductPage navigate={navigate} />}
      {page === "checkout" && <CheckoutPage navigate={navigate} data={pageData} />}
      {page === "success" && <SuccessPage navigate={navigate} data={pageData} />}
      {page === "affiliate" && <AffiliatePage />}
      {page === "admin" && (
        adminLoggedIn
          ? <AdminDashboard onLogout={() => { setAdminLoggedIn(false); navigate("home"); }} />
          : <AdminLogin onLogin={() => setAdminLoggedIn(true)} />
      )}
      {showFooter && <Footer navigate={navigate} />}
    </div>
  );
}
