"use client";

import { useState, useCallback, useEffect } from "react";
import { LunchResult } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, DollarSign, MapPin, 
  Utensils, ChevronRight, Star, Clock, 
  CheckCircle2, ArrowLeft, Plus, Minus,
  Activity
} from "lucide-react";

type AppState = "config" | "loading" | "result" | "confirmed";

function NumStepper({ value, min = 0, max = 99, onChange }: { value: number; min?: number; max?: number; onChange: (v: number) => void }) {
  return (
    <div className="stepper-container">
      <button className="step-btn" onClick={() => onChange(Math.max(min, value - 1))}><Minus size={18} /></button>
      <div className="stepper-val">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={value}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {value}
          </motion.div>
        </AnimatePresence>
      </div>
      <button className="step-btn" onClick={() => onChange(Math.min(max, value + 1))}><Plus size={18} /></button>
    </div>
  );
}

export default function Home() {
  const [state, setState] = useState<AppState>("config");
  const [result, setResult] = useState<LunchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [teamSize, setTeamSize] = useState(8);
  const [budget, setBudget] = useState(300);
  const [vegCount, setVegCount] = useState(5);
  const [nvCount, setNvCount] = useState(3);
  const [address, setAddress] = useState("HSR Layout, Bangalore");

  const vegFraction = teamSize > 0 ? (vegCount / teamSize) * 100 : 50;

  const handleTeamSize = useCallback((val: number) => {
    setTeamSize(val);
    const ratio = teamSize > 0 ? vegCount / teamSize : 0.6;
    const newVeg = Math.round(val * ratio);
    setVegCount(newVeg);
    setNvCount(val - newVeg);
  }, [teamSize, vegCount]);

  const handleVegSlider = (pct: number) => {
    const veg = Math.round((pct / 100) * teamSize);
    setVegCount(veg);
    setNvCount(teamSize - veg);
  };

  async function generate(overrideRestaurantId?: string) {
    setError(null);
    setState("loading");
    try {
      const res = await fetch("/api/lunch/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          team_size: teamSize,
          budget_per_person: budget,
          veg_count: vegCount,
          nonveg_count: nvCount,
          delivery_address: address,
          prefer_restaurant_id: overrideRestaurantId,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Something went wrong");
      }
      
      // Artificial delay for animation showcase
      setTimeout(async () => {
        const data: LunchResult = await res.json();
        setResult(data);
        setState("result");
      }, 1500);

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setState("config");
    }
  }

  function reset() {
    setState("config");
    setResult(null);
    setError(null);
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.98 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: "spring" as const, bounce: 0.4, duration: 0.8, staggerChildren: 0.1 }
    },
    exit: { opacity: 0, y: -20, scale: 0.98, transition: { duration: 0.3 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  return (
    <>
      <div className="mesh-bg">
        <div className="mesh-blob blob-1" />
        <div className="mesh-blob blob-2" />
        <div className="mesh-blob blob-3" />
      </div>

      <main className="app-container">
        <header className="brand-header">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="brand-logo-pill">
              <div className="brand-icon"><Utensils size={18} /></div>
              <span className="brand-name">LunchPilot</span>
            </div>
            <h1 className="brand-title">Zero Effort Team Lunch</h1>
            <p className="brand-subtitle">Set your constraints. Our AI auto-selects the best restaurant and builds a cart perfectly balancing budget and dietary needs.</p>
          </motion.div>
        </header>

        <AnimatePresence mode="wait">
          
          {/* CONFIG VIEW */}
          {state === "config" && (
            <motion.div
              layoutId="main-card"
              key="config"
              className="premium-card"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="card-inner">
                <div className="input-grid">
                  <motion.div variants={itemVariants} className="input-block">
                    <label className="input-label"><Users size={14}/> Team Size</label>
                    <NumStepper value={teamSize} min={1} max={50} onChange={handleTeamSize} />
                  </motion.div>
                  <motion.div variants={itemVariants} className="input-block">
                    <label className="input-label"><DollarSign size={14}/> Budget / Person</label>
                    <NumStepper value={budget} min={50} max={999} onChange={setBudget} />
                  </motion.div>
                  <motion.div variants={itemVariants} className="input-block full">
                    <label className="input-label"><MapPin size={14}/> Delivery Address</label>
                    <input type="text" className="text-input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. HSR Layout, Bangalore" />
                  </motion.div>
                  <motion.div variants={itemVariants} className="input-block full">
                    <div className="diet-panel">
                      <div className="diet-header">
                        <label className="input-label" style={{marginBottom:0}}><Activity size={14}/> Dietary Split</label>
                        <div className="diet-stats">
                          <span className="stat-veg">● {vegCount} Veg</span>
                          <span className="stat-nv">● {nvCount} Non-Veg</span>
                        </div>
                      </div>
                      <div className="diet-track-wrapper">
                        <div className="diet-track-fill" style={{ width: `${vegFraction}%` }} />
                        <input
                          type="range"
                          style={{
                            position: 'absolute', width: '100%', top: '-8px', opacity: 0, cursor: 'pointer', zIndex: 10
                          }}
                          min={0} max={100} value={vegFraction}
                          onChange={(e) => handleVegSlider(Number(e.target.value))}
                        />
                        <motion.div 
                          className="fake-slider"
                          animate={{ left: `${vegFraction}%` }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      </div>
                    </div>
                  </motion.div>
                </div>

                <motion.button 
                  variants={itemVariants}
                  className="btn-primary"
                  onClick={() => generate()}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Generate Optimized Cart <ChevronRight size={18} />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* LOADING VIEW */}
          {state === "loading" && (
            <motion.div
              layoutId="main-card"
              key="loading"
              className="premium-card"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit="exit"
            >
              <div className="card-inner">
                <div className="skeleton-pulse loading-hero" />
                <div style={{ display: 'flex', gap: 12, marginBottom: 30 }}>
                  <div className="skeleton-pulse" style={{ height: 24, width: 80, borderRadius: 20 }} />
                  <div className="skeleton-pulse" style={{ height: 24, width: 80, borderRadius: 20 }} />
                </div>
                <div className="skeleton-pulse loading-line" />
                <div className="skeleton-pulse loading-line short" />
                <br/>
                <div className="skeleton-pulse loading-box" />
                <div className="skeleton-pulse loading-box" />
              </div>
            </motion.div>
          )}

          {/* RESULT VIEW */}
          {state === "result" && result && (
            <motion.div
              layoutId="main-card"
              key="result"
              className="premium-card"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="card-inner" style={{ paddingBottom: 0 }}>
                <motion.div variants={itemVariants} className="rest-hero">
                  <img src={result.restaurant.image_url} alt={result.restaurant.name} className="rest-img" />
                  <div className="rest-overlay">
                    <div className="rest-title">{result.restaurant.name}</div>
                    <div className="rest-cuisines">
                      {result.restaurant.cuisines.join(" • ")}
                    </div>
                  </div>
                  <div className="score-badge">
                    <Star size={16} fill="currentColor" color="var(--warning)" />
                    <span className="score-val">{result.restaurant.rating}</span>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="stats-row">
                  <div className="stat-pill"><Clock size={14}/> {result.restaurant.eta_minutes} min</div>
                  <div className={`stat-pill budget ${result.budget_status}`}>
                    <DollarSign size={14}/> 
                    {result.budget_status === 'under' ? 'Under Budget' : result.budget_status === 'at' ? '~ At Budget' : 'Over Budget'}
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <div className="cart-header">
                    Auto-Built Cart ({result.cart.items.reduce((acc, curr) => acc + curr.qty, 0)} items)
                  </div>
                  {result.cart.items.map((item, i) => (
                    <motion.div 
                      className="cart-item" 
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + (i * 0.1) }}
                    >
                      <div className={`item-diet ${item.is_veg ? 'veg' : 'nv'}`} />
                      <span className="item-name">{item.name}</span>
                      <span className="item-qty">×{item.qty}</span>
                      <span className="item-price">₹{(item.price * item.qty).toLocaleString("en-IN")}</span>
                    </motion.div>
                  ))}
                </motion.div>

                <motion.div variants={itemVariants} className="cart-total-box">
                  <div>
                    <div className="total-label">Subtotal</div>
                    <div className="total-sub">≈ ₹{result.cart.per_person} per person</div>
                  </div>
                  <div className="total-value">
                    ₹{result.cart.subtotal.toLocaleString("en-IN")}
                  </div>
                </motion.div>
              </div>

              <motion.div variants={itemVariants} style={{ padding: '24px 32px 32px' }}>
                <button className="btn-primary" onClick={() => setState("confirmed")}>
                  <CheckCircle2 size={18}/> Place Order (Swiggy)
                </button>

                {result.alternatives.length > 0 && (
                  <div className="alts-grid">
                    {result.alternatives.map((alt, i) => (
                      <motion.div 
                        key={alt.id} 
                        className="alt-card" 
                        onClick={() => generate(alt.id)}
                        whileHover={{ y: -4, backgroundColor: "rgba(255,255,255,0.05)" }}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 + (i * 0.1) }}
                      >
                        <div className="alt-name">{alt.name}</div>
                        <div className="alt-meta">
                          <span><Star size={10} fill="currentColor" color="var(--warning)"/> {alt.rating}</span>
                          <span><Clock size={10}/> {alt.eta_minutes}m</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                <button className="btn-secondary" onClick={reset}>
                  <ArrowLeft size={16}/> Back to Config
                </button>
              </motion.div>
            </motion.div>
          )}

          {/* CONFIRMED VIEW */}
          {state === "confirmed" && result && (
            <motion.div
              layoutId="main-card"
              key="confirmed"
              className="premium-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
            >
              <div className="card-inner success-box">
                <motion.div 
                  className="success-icon"
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                >
                  <CheckCircle2 size={40} />
                </motion.div>
                <div className="success-title">Order Confirmed</div>
                <p style={{ color: 'var(--text-med)', marginBottom: 32 }}>
                  Your team&apos;s lunch from {result.restaurant.name} is confirmed and will arrive in approx. {result.restaurant.eta_minutes} mins.
                </p>
                <button className="btn-secondary" onClick={reset}>
                  Start a new order
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </>
  );
}
