import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Cloud, Shield, Share2, Zap, ArrowRight, Lock, Globe } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Feature = ({ icon: Icon, title, desc, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="glass rounded-2xl p-6 card-hover"
  >
    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 glow-border">
      <Icon className="w-6 h-6 text-accent" />
    </div>
    <h3 className="font-display font-semibold text-white mb-2">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
  </motion.div>
);

export default function SplashScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [particles] = useState(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 4,
    }))
  );

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-void gradient-mesh relative overflow-hidden">
      {/* Particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-accent/20"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{ y: [-10, 10, -10], opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: 3 + p.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shadow-glow">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl text-white">CloudShare</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 text-slate-300 hover:text-white transition-colors text-sm font-medium"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate("/register")}
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium transition-colors shadow-glow"
          >
            Get Started
          </button>
        </motion.div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full text-sm text-slate-300 mb-8 glow-border"
        >
          <Zap className="w-4 h-4 text-accent" />
          Powered by Firebase Cloud Storage
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.7 }}
          className="font-display text-6xl md:text-7xl lg:text-8xl font-extrabold text-white leading-tight mb-6"
        >
          Store. Share.{" "}
          <span className="gradient-text">Anywhere.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed"
        >
          Upload files to the cloud, manage your storage, and share securely with
          expiring links, passwords, and real-time analytics.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <button
            onClick={() => navigate("/register")}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-accent hover:bg-accent-hover text-white rounded-2xl font-semibold text-lg transition-all shadow-glow hover:shadow-glow hover:scale-105"
          >
            Start for Free
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate("/login")}
            className="flex items-center justify-center gap-2 px-8 py-4 glass hover:border-accent/30 text-white rounded-2xl font-semibold text-lg transition-all border border-white/10"
          >
            Sign In
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-8 mt-16"
        >
          {[
            { label: "Storage Limit", value: "1 GB" },
            { label: "File Types", value: "All" },
            { label: "Sharing", value: "Secure" },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <div className="font-display text-3xl font-bold gradient-text">{value}</div>
              <div className="text-slate-500 text-sm mt-1">{label}</div>
            </div>
          ))}
        </motion.div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-24 text-left">
          <Feature
            icon={Cloud}
            title="Cloud Storage"
            desc="Files stored securely on Firebase Cloud Storage with instant CDN delivery worldwide."
            delay={0.4}
          />
          <Feature
            icon={Shield}
            title="Password Protection"
            desc="Add passwords to shared links and set expiry dates for full access control."
            delay={0.5}
          />
          <Feature
            icon={Share2}
            title="Instant Sharing"
            desc="Generate unique shareable links in one click. Public or private — your choice."
            delay={0.6}
          />
          <Feature
            icon={Lock}
            title="JWT Auth"
            desc="Secure authentication with bcrypt password hashing and token-based sessions."
            delay={0.7}
          />
          <Feature
            icon={Globe}
            title="Access Anywhere"
            desc="Responsive design works on all devices. Access your files from anywhere, anytime."
            delay={0.8}
          />
          <Feature
            icon={Zap}
            title="Upload Progress"
            desc="Real-time upload progress tracking with drag-and-drop support for all file types."
            delay={0.9}
          />
        </div>
      </main>
    </div>
  );
}
