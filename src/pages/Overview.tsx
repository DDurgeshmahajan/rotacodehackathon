import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar, Award, Target, CheckCircle, Clock, Activity, ArrowUpRight, Zap, Star } from 'lucide-react';

interface OverviewProps {
  clubId: string | null;
}

// Staggered fade-in for cards — using string ease to avoid TypeScript issues
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: 'easeOut' as const }
});

// Demo data for when Firestore has no data yet
const DEMO_STATS = {
  totalMembers: 38,
  activeMembers: 34,
  eventsThisMonth: 5,
  attendanceRate: 82,
  xpThisMonth: 2450,
  volunteerHours: 127,
};

const DEMO_RECENT = [
  { id: '1', name: 'Blood Drive 2025', date: '2025-06-12', attendance: 98, category: 'Community Service' },
  { id: '2', name: 'Youth Leadership Summit', date: '2025-06-08', attendance: 72, category: 'Professional Dev.' },
  { id: '3', name: 'Tree Plantation Drive', date: '2025-05-30', attendance: 58, category: 'Environment' },
];

const DEMO_MEMBERS = [
  { id: '1', name: 'Priya Sharma', role: 'admin', xp: 1850, attendance: 96 },
  { id: '2', name: 'Arjun Mehta', role: 'member', xp: 1620, attendance: 88 },
  { id: '3', name: 'Sneha Patil', role: 'member', xp: 1410, attendance: 85 },
  { id: '4', name: 'Rohan Das', role: 'member', xp: 1280, attendance: 79 },
];

const DEMO_ACTIVITIES = [
  { id: '1', description: 'Designed social media posters for Blood Drive', memberName: 'Priya Sharma', status: 'verified', points: 10 },
  { id: '2', description: 'Coordinated venue setup and logistics', memberName: 'Arjun Mehta', status: 'verified', points: 10 },
  { id: '3', description: 'Registered 40+ participants for the Youth Summit', memberName: 'Sneha Patil', status: 'pending', points: 0 },
];

const StatCard = ({ label, value, sub, icon, color, delay = 0, gradient = false }: any) => (
  <motion.div {...fadeUp(delay)} className={gradient ? '' : 'stat-card'} style={gradient ? {
    background: 'linear-gradient(135deg, var(--color-cranberry) 0%, var(--color-cranberry-dark) 100%)',
    borderRadius: 'var(--radius-xl)', padding: '24px', color: 'white', position: 'relative', overflow: 'hidden',
    boxShadow: 'var(--shadow-cranberry)',
  } : {}}>
    {gradient && <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '120px', height: '120px', background: 'rgba(255,255,255,0.08)', borderRadius: '50%' }} />}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
      <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: gradient ? 'rgba(255,255,255,0.15)' : `${color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: gradient ? 'white' : color }}>
        {icon}
      </div>
      {!gradient && (
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--color-emerald)', fontWeight: 700 }}>
          <ArrowUpRight size={13} /> trending up
        </span>
      )}
    </div>
    <p style={{ margin: '0 0 4px 0', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: gradient ? 'rgba(255,255,255,0.7)' : 'var(--text-tertiary)' }}>{label}</p>
    <h3 style={{ margin: '0 0 4px 0', fontSize: '2rem', fontWeight: 800, color: gradient ? 'white' : 'var(--text-primary)', fontFamily: 'Outfit', lineHeight: 1 }}>{value}</h3>
    <p style={{ margin: 0, fontSize: '0.82rem', color: gradient ? 'rgba(255,255,255,0.6)' : 'var(--text-tertiary)' }}>{sub}</p>
    {!gradient && <div className="stat-card-accent" style={{ backgroundColor: color }} />}
  </motion.div>
);

const Overview = ({ clubId }: OverviewProps) => {
  const [stats] = useState(DEMO_STATS);
  const [recentEvents] = useState(DEMO_RECENT);
  const [topMembers] = useState(DEMO_MEMBERS);
  const [recentActivities] = useState(DEMO_ACTIVITIES);

  useEffect(() => {
    if (!clubId) return;
    // In production, fetch real stats from Firestore
    // For now demo data is used unless real data exists
  }, [clubId]);

  const attendancePct = stats.attendanceRate;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

      {/* Page Header */}
      <div style={{ marginBottom: '40px' }}>
        <motion.div {...fadeUp(0)}>
          <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: 'var(--color-cranberry)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Club Overview</p>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Real-time performance intelligence for your Rotaract club.</p>
        </motion.div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <StatCard gradient label="Total Members" value={stats.totalMembers} sub={`${stats.activeMembers} active right now`} icon={<Users size={20} />} delay={0} />
        <StatCard label="Events This Month" value={stats.eventsThisMonth} sub="Rotaract organized" icon={<Calendar size={20} />} color="#F7B500" delay={0.08} />
        <StatCard label="Avg. Attendance" value={`${stats.attendanceRate}%`} sub="Across all events" icon={<CheckCircle size={20} />} color="#10B981" delay={0.12} />
        <StatCard label="XP Earned" value={stats.xpThisMonth.toLocaleString()} sub="This month" icon={<Zap size={20} />} color="#8B5CF6" delay={0.16} />
        <StatCard label="Volunteer Hours" value={`${stats.volunteerHours}h`} sub="Community impact" icon={<Clock size={20} />} color="#3B82F6" delay={0.2} />
      </div>

      {/* Attendance Progress */}
      <motion.div {...fadeUp(0.22)} className="card" style={{ padding: '28px', marginBottom: '28px', background: 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)', border: 'none', color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <p style={{ margin: '0 0 4px 0', fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Club Health</p>
            <h3 style={{ margin: 0, color: 'white', fontSize: '1.3rem' }}>Monthly Attendance Rate</h3>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: '2.5rem', fontWeight: 900, fontFamily: 'Outfit', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1 }}>{attendancePct}%</p>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Target: 80%</p>
          </div>
        </div>
        <div className="progress-bar" style={{ height: '10px', backgroundColor: 'rgba(255,255,255,0.08)' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${attendancePct}%` }} transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }} className="progress-fill" />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
          <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)' }}>0%</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--color-emerald)', fontWeight: 700 }}>✓ Exceeding target</span>
          <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)' }}>100%</span>
        </div>
      </motion.div>

      {/* Row: Recent Events + Top Members */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '24px', marginBottom: '24px' }}>

        {/* Recent Events */}
        <motion.div {...fadeUp(0.24)} className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calendar size={20} color="var(--color-cranberry)" /> Recent Events
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-cranberry)', fontWeight: 600, cursor: 'pointer' }}>View all →</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {recentEvents.map((evt, i) => (
              <motion.div key={evt.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.07 }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', marginBottom: '8px', transition: 'all 0.2s ease', cursor: 'default' }}
                whileHover={{ backgroundColor: 'var(--bg-tertiary)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--gradient-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
                    <Calendar size={17} />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{evt.name}</p>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>{new Date(evt.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} • {evt.category}</p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem', color: evt.attendance >= 80 ? 'var(--color-emerald)' : 'var(--color-gold-dark)' }}>{evt.attendance}</p>
                  <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>attended</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Top Members */}
        <motion.div {...fadeUp(0.28)} className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Award size={20} color="var(--color-gold)" /> Leaderboard
            </h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>Top 4 members</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {topMembers.map((m, i) => (
              <motion.div key={m.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.07 }}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '12px', backgroundColor: i === 0 ? 'rgba(247,181,0,0.06)' : 'transparent', border: i === 0 ? '1px solid rgba(247,181,0,0.15)' : '1px solid transparent', transition: 'all 0.2s' }}
              >
                <span style={{ fontSize: '1rem', fontWeight: 800, color: i === 0 ? '#F7B500' : i === 1 ? '#94A3B8' : i === 2 ? '#CD7F32' : 'var(--text-tertiary)', width: '20px', textAlign: 'center' }}>#{i + 1}</span>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: '0.9rem', flexShrink: 0 }}>{m.name[0]}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</p>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{m.xp.toLocaleString()} XP • {m.attendance}% att.</p>
                </div>
                {i === 0 && <Star size={14} fill="#F7B500" color="#F7B500" />}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activities */}
      <motion.div {...fadeUp(0.32)} className="card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={20} color="#8B5CF6" /> Pending Activity Verifications
          </h3>
          <span style={{ backgroundColor: 'rgba(139,92,246,0.1)', color: '#8B5CF6', padding: '4px 10px', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700 }}>
            {recentActivities.filter(a => a.status === 'pending').length} pending
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {recentActivities.map((act, i) => (
            <motion.div key={act.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.06 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', border: `1px solid ${act.status === 'pending' ? 'rgba(247,181,0,0.2)' : 'var(--border-light)'}` }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: act.status === 'verified' ? 'var(--color-emerald)' : 'var(--color-gold)', flexShrink: 0 }} />
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>{act.description}</p>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>by {act.memberName}</p>
                </div>
              </div>
              <span style={{ padding: '4px 10px', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700, backgroundColor: act.status === 'verified' ? 'rgba(16,185,129,0.1)' : 'rgba(247,181,0,0.1)', color: act.status === 'verified' ? 'var(--color-emerald)' : 'var(--color-gold-dark)', whiteSpace: 'nowrap' }}>
                {act.status === 'verified' ? `+${act.points} XP` : 'Pending'}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

    </motion.div>
  );
};

export default Overview;
