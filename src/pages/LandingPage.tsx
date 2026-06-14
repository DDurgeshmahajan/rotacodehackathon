import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import { Users, Calendar, Award, ChevronRight, BarChart2, Shield, Zap, Target, Star, ArrowRight, Check, Play, Globe } from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import ChatbotWidget from '../components/ChatbotWidget';

// ─── Animated Counter ────────────────────────────────────────────────────────
const Counter = ({ to, duration = 2, suffix = '' }: { to: number; duration?: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = to / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= to) { setCount(to); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [inView, to, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

// ─── Feature Card ─────────────────────────────────────────────────────────────
const FeatureCard = ({ icon, title, desc, color, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    whileHover={{ y: -6, boxShadow: '0 20px 48px rgba(0,0,0,0.1)' }}
    className="card"
    style={{ padding: '32px', cursor: 'default', transition: 'all 0.3s ease' }}
  >
    <div style={{ width: '52px', height: '52px', borderRadius: '16px', backgroundColor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', color }}>
      {icon}
    </div>
    <h4 style={{ fontSize: '1.15rem', marginBottom: '10px', fontWeight: 700 }}>{title}</h4>
    <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7, margin: 0 }}>{desc}</p>
  </motion.div>
);

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ number, suffix, label, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.85 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
    style={{ textAlign: 'center' }}
  >
    <div style={{ fontSize: 'clamp(2.4rem, 5vw, 3.5rem)', fontWeight: 900, fontFamily: 'Outfit', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1 }}>
      <Counter to={number} suffix={suffix} />
    </div>
    <p style={{ color: 'rgba(255,255,255,0.65)', fontWeight: 500, marginTop: '8px', fontSize: '0.95rem' }}>{label}</p>
  </motion.div>
);

// ─── Main Landing Page ────────────────────────────────────────────────────────
const LandingPage = () => {
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -60]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const [publicEvents, setPublicEvents] = useState<any[]>([]);
  const [navScrolled, setNavScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setNavScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const q = query(collection(db, 'EVENTS'), where('status', '==', 'upcoming'));
        const snap = await getDocs(q);
        const data: any[] = [];
        snap.forEach(d => data.push({ id: d.id, ...d.data() }));
        // Sort by date ascending
        data.sort((a, b) => {
          if (!a.date?.toDate || !b.date?.toDate) return 0;
          return a.date.toDate().getTime() - b.date.toDate().getTime();
        });
        setPublicEvents(data.slice(0, 3));
      } catch (e) {
        console.error('Failed to fetch events:', e);
      }
    };
    fetchEvents();
  }, []);

  const features = [
    { icon: <Calendar size={26} />, title: 'Smart Event Management', desc: 'Create events, generate QR check-in codes, and track attendance in real-time with automatic member analytics.', color: '#C51A4A', delay: 0.05 },
    { icon: <Users size={26} />, title: 'Member Directory', desc: 'Manage your full member roster with roles, XP scores, attendance history, and approval workflows.', color: '#F7B500', delay: 0.1 },
    { icon: <BarChart2 size={26} />, title: 'Analytics Hub', desc: 'Rich dashboards with charts, leaderboards, volunteer hours tracking, and downloadable PDF club reports.', color: '#10B981', delay: 0.15 },
    { icon: <Target size={26} />, title: 'Goals & Task Board', desc: 'Set monthly activity targets, log member contributions, verify with XP rewards on a visual kanban board.', color: '#3B82F6', delay: 0.2 },
    { icon: <Zap size={26} />, title: 'QR Attendance', desc: 'Admin prints one QR code per event. Members scan it — attendance is marked instantly, zero paperwork.', color: '#8B5CF6', delay: 0.25 },
    { icon: <Shield size={26} />, title: 'Role-Based Access', desc: 'Admins, Secretaries, and Members each see only what they need. Secure, granular, and elegant.', color: '#EF4444', delay: 0.3 },
  ];

  return (
    <div style={{ position: 'relative', overflowX: 'hidden', backgroundColor: 'var(--bg-primary)' }}>

      {/* ── Sticky Navbar ── */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
          padding: navScrolled ? '12px 24px' : '20px 24px',
          transition: 'padding 0.3s ease',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 28px', borderRadius: '99px',
            background: navScrolled ? 'rgba(255,255,255,0.85)' : 'transparent',
            backdropFilter: navScrolled ? 'blur(20px)' : 'none',
            border: navScrolled ? '1px solid var(--border-light)' : '1px solid transparent',
            boxShadow: navScrolled ? 'var(--shadow-md)' : 'none',
            transition: 'all 0.3s ease',
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <motion.div whileHover={{ rotate: 10, scale: 1.1 }} style={{ width: '36px', height: '36px', background: 'var(--gradient-primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: 'white', fontSize: '0.85rem', boxShadow: 'var(--shadow-cranberry)', flexShrink: 0 }}>
              RC
            </motion.div>
            <span style={{ fontSize: '1.2rem', fontWeight: 800, fontFamily: 'Outfit', color: 'var(--color-navy)', letterSpacing: '-0.5px' }}>
              Rotaract<span style={{ color: 'var(--color-cranberry)' }}>OS</span>
            </span>
          </Link>

          <div className="nav-links" style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
            <a href="#features">Features</a>
            <a href="#impact">Impact</a>
            <a href="#events">Events</a>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Link to="/login?type=participant" className="btn btn-ghost" style={{ fontSize: '0.9rem', padding: '9px 18px' }}>
              Guest Login
            </Link>
            <Link to="/login?type=rotaractor" className="btn btn-primary" style={{ fontSize: '0.9rem', padding: '9px 20px' }}>
              Club Portal <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* ── Hero Section ── */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', paddingTop: '100px' }}>

        {/* Background Blobs */}
        <div className="bg-particles">
          <div className="blob blob-1" />
          <div className="blob blob-2" />
          <div className="blob blob-3" />
        </div>

        {/* Grid overlay */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.03) 1px, transparent 1px)', backgroundSize: '48px 48px', zIndex: 1, pointerEvents: 'none' }} />

        <motion.div style={{ y: heroY, opacity: heroOpacity, position: 'relative', zIndex: 10, textAlign: 'center', maxWidth: '900px', padding: '0 24px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.34, 1.56, 0.64, 1] }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '7px 16px', background: 'rgba(197,26,74,0.08)', border: '1px solid rgba(197,26,74,0.2)', borderRadius: '99px', color: 'var(--color-cranberry)', fontWeight: 700, marginBottom: '32px', fontSize: '0.82rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}
            >
              <Star size={13} fill="currentColor" /> The Future of Rotaract Club Management
            </motion.span>

            <h1 style={{ fontSize: 'clamp(2.8rem, 7vw, 5.5rem)', marginBottom: '28px', letterSpacing: '-0.04em', lineHeight: 1.05 }}>
              Empower Your Club With
              <br />
              <span className="text-gradient">Data & Intelligence</span>
            </h1>

            <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: 'var(--text-secondary)', maxWidth: '640px', margin: '0 auto 48px', lineHeight: 1.75 }}>
              A premium platform built exclusively for Rotaract Clubs. Track participation, manage events, reward engagement, and measure your real-world impact.
            </p>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link to="/login?type=rotaractor" className="btn btn-primary" style={{ padding: '15px 36px', fontSize: '1.05rem', gap: '10px' }}>
                  Start Managing Your Club <ArrowRight size={18} />
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link to="/login?type=participant" className="btn btn-outline" style={{ padding: '15px 32px', fontSize: '1.05rem', gap: '10px', borderWidth: '1.5px' }}>
                  <Globe size={17} /> Browse Public Events
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Floating Social Proof */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            style={{ marginTop: '64px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '32px', flexWrap: 'wrap' }}
          >
            {[{ icon: <Users size={16} />, text: '1,000+ Members Served' }, { icon: <Calendar size={16} />, text: '500+ Events Tracked' }, { icon: <Award size={16} />, text: '15,000+ Volunteer Hours' }].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-tertiary)', fontSize: '0.88rem', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-cranberry)' }}>{item.icon}</span>
                {item.text}
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          style={{ position: 'absolute', bottom: '40px', left: '50%', transform: 'translateX(-50%)' }}
        >
          <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} style={{ width: '24px', height: '40px', border: '2px solid var(--border-medium)', borderRadius: '12px', display: 'flex', justifyContent: 'center', paddingTop: '8px' }}>
            <motion.div animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.8 }} style={{ width: '4px', height: '8px', backgroundColor: 'var(--color-cranberry)', borderRadius: '2px' }} />
          </motion.div>
        </motion.div>
      </section>

      {/* ── Impact Stats ── */}
      <section id="impact" style={{ padding: '0 20px 80px' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            style={{ background: 'linear-gradient(135deg, var(--color-navy) 0%, var(--color-navy-light) 50%, rgba(197,26,74,0.15) 100%)', borderRadius: '28px', padding: 'clamp(40px, 6vw, 72px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '48px', position: 'relative', overflow: 'hidden' }}
          >
            <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(197,26,74,0.2), transparent)', borderRadius: '50%', pointerEvents: 'none' }} />
            <StatCard number={1200} suffix="+" label="Active Members" delay={0} />
            <StatCard number={500} suffix="+" label="Events Organized" delay={0.1} />
            <StatCard number={15000} suffix="+" label="Volunteer Hours" delay={0.2} />
            <StatCard number={98} suffix="%" label="Satisfaction Rate" delay={0.3} />
          </motion.div>
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section id="features" style={{ padding: '80px 20px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="section-label" style={{ justifyContent: 'center' }}>Platform Features</span>
              <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '16px' }}>
                Everything your club needs,<br /><span className="text-gradient">in one place</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '560px', margin: '0 auto' }}>
                Purpose-built for Rotaract Clubs — not adapted from a generic tool.
              </p>
            </motion.div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            {features.map((f) => <FeatureCard key={f.title} {...f} />)}
          </div>
        </div>
      </section>

      {/* ── Public Events Feed ── */}
      <section id="events" style={{ padding: '80px 20px', backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '16px' }}>
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="section-label">Live Events</span>
              <h2 style={{ marginBottom: '8px' }}>Upcoming <span className="text-gradient">Public Events</span></h2>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Join our community events — open to everyone.</p>
            </motion.div>
            <Link to="/login?type=participant" className="btn btn-outline" style={{ whiteSpace: 'nowrap' }}>
              View All Events <ChevronRight size={16} />
            </Link>
          </div>

          {publicEvents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-tertiary)', background: 'white', borderRadius: '24px', border: '1px dashed var(--border-medium)' }}>
              <Calendar size={48} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
              <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>No upcoming events right now.</p>
              <p>Check back soon — events are added regularly!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '28px' }}>
              {publicEvents.map((evt, idx) => (
                <motion.div
                  key={evt.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                  whileHover={{ y: -8, boxShadow: 'var(--shadow-xl)' }}
                  className="card"
                  style={{ padding: 0, overflow: 'hidden' }}
                >
                  <div style={{ height: '150px', background: 'linear-gradient(135deg, var(--color-navy) 0%, var(--color-navy-light) 60%, rgba(197,26,74,0.3) 100%)', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <span style={{ alignSelf: 'flex-end', backgroundColor: 'var(--color-cranberry)', padding: '4px 12px', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700, color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{evt.category || 'General'}</span>
                    <h3 style={{ color: 'white', fontSize: '1.3rem', margin: 0, textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>{evt.title}</h3>
                  </div>
                  <div style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '12px', fontSize: '0.9rem' }}>
                      <Calendar size={15} color="var(--color-cranberry)" />
                      <span>{evt.date?.toDate ? evt.date.toDate().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }) : 'TBA'}</span>
                    </div>
                    <p style={{ color: 'var(--text-tertiary)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '20px' }}>
                      {evt.description ? (evt.description.length > 90 ? evt.description.slice(0, 90) + '…' : evt.description) : 'Join us for this exciting Rotaract community event!'}
                    </p>
                    <Link to="/login?type=participant" className="btn btn-primary" style={{ width: '100%', fontSize: '0.9rem', padding: '11px' }}>
                      Register on Mobile <ArrowRight size={16} />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Why RotaractEvent ── */}
      <section style={{ padding: '80px 20px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
            <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
              <span className="section-label">Why RotaractEvent</span>
              <h2 style={{ marginBottom: '24px' }}>Built for clubs that <span className="text-gradient">actually ship impact</span></h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.8, marginBottom: '32px' }}>
                Stop using spreadsheets and WhatsApp groups to track your club's activities. RotaractEvent gives you a single, beautiful command center for everything.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {['Real-time attendance tracking via QR scan', 'Automated XP & gamification for members', 'Beautiful PDF reports generated in seconds', 'Separate portals for Admins, Members & Guests'].map((item, i) => (
                  <motion.div key={item} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '8px', backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--color-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Check size={14} />
                    </div>
                    {item}
                  </motion.div>
                ))}
              </div>
              <div style={{ marginTop: '40px' }}>
                <Link to="/login?type=rotaractor" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                  Get Started Free <ArrowRight size={17} />
                </Link>
              </div>
            </motion.div>

            {/* Right visual */}
            <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.15 }}>
              <div style={{ background: 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)', borderRadius: '28px', padding: '32px', boxShadow: 'var(--shadow-2xl)', border: '1px solid rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(197,26,74,0.2), transparent)', borderRadius: '50%' }} />
                {[
                  { label: 'Monthly Attendance', value: '82%', change: '+7%', color: '#10B981' },
                  { label: 'Active Members', value: '34 / 38', change: 'Active', color: '#F7B500' },
                  { label: 'XP This Month', value: '2,450 pts', change: '+320', color: '#C51A4A' },
                  { label: 'Events This Quarter', value: '12', change: '+3 vs last', color: '#3B82F6' },
                ].map((item, i) => (
                  <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.08 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '14px', marginBottom: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</p>
                      <p style={{ margin: '4px 0 0', fontWeight: 700, color: 'white', fontSize: '1.1rem', fontFamily: 'Outfit' }}>{item.value}</p>
                    </div>
                    <span style={{ backgroundColor: `${item.color}22`, color: item.color, padding: '4px 10px', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700 }}>{item.change}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section style={{ padding: '80px 20px 120px' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{ background: 'linear-gradient(135deg, var(--color-cranberry) 0%, #9B1239 50%, var(--color-navy) 100%)', borderRadius: '32px', padding: 'clamp(48px, 8vw, 96px)', textAlign: 'center', color: 'white', position: 'relative', overflow: 'hidden' }}
          >
            <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(247,181,0,0.2), transparent)', borderRadius: '50%' }} />
            <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(255,255,255,0.05), transparent)', borderRadius: '50%' }} />
            <motion.div style={{ position: 'relative', zIndex: 10 }}>
              <span style={{ display: 'inline-block', padding: '6px 16px', backgroundColor: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '99px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '24px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Ready to elevate your club?
              </span>
              <h2 style={{ color: 'white', fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginBottom: '20px', letterSpacing: '-0.03em' }}>
                Join the movement.<br />Lead with data.
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1.1rem', maxWidth: '520px', margin: '0 auto 40px', lineHeight: 1.7 }}>
                Charter your club in minutes, invite your members, and start tracking the impact you are making in the world.
              </p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/login?type=rotaractor" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', backgroundColor: 'white', color: 'var(--color-cranberry)', padding: '15px 36px', borderRadius: '99px', fontWeight: 700, fontSize: '1.05rem', fontFamily: 'Outfit', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
                    Start for Free <ArrowRight size={18} />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/login?type=participant" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', backgroundColor: 'rgba(255,255,255,0.12)', color: 'white', padding: '15px 32px', borderRadius: '99px', fontWeight: 600, fontSize: '1.05rem', fontFamily: 'Outfit', border: '1px solid rgba(255,255,255,0.25)' }}>
                    <Globe size={17} /> Browse Events
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ borderTop: '1px solid var(--border-light)', padding: '32px 24px', backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '28px', height: '28px', background: 'var(--gradient-primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: 'white', fontSize: '0.7rem' }}>RC</div>
            <span style={{ fontWeight: 700, fontFamily: 'Outfit', color: 'var(--color-navy)' }}>Rotaract<span style={{ color: 'var(--color-cranberry)' }}>OS</span></span>
          </div>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', margin: 0 }}>Built with ❤️ for Rotaractors worldwide</p>
          <div style={{ display: 'flex', gap: '24px' }}>
            <Link to="/login?type=rotaractor" style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', fontWeight: 500 }}>Club Login</Link>
            <Link to="/login?type=participant" style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', fontWeight: 500 }}>Guest Login</Link>
            <Link to="/superadmin" style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', fontWeight: 500 }}>Admin</Link>
          </div>
        </div>
      </footer>

      {/* ── Chatbot Widget (always visible on landing page) ── */}
      <ChatbotWidget />

    </div>
  );
};

export default LandingPage;
