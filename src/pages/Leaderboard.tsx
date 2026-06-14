import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, Award, TrendingUp, Search, ArrowUp, ArrowDown, 
  Zap, Star, Shield, Activity, Flame, Sparkles, User, Medal
} from 'lucide-react';

interface LeaderboardProps {
  clubId: string | null;
}

interface LeaderboardMember {
  uid: string;
  name: string;
  role: string;
  avatarUrl?: string;
  xp: number;
  xpGain: number; // Weekly/Monthly momentum
  attendance: number;
  tasksCompleted: number;
  engagementScore: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  badges: string[];
}

const getTierColor = (tier: string) => {
  switch (tier) {
    case 'Diamond': return '#38BDF8';
    case 'Platinum': return '#A78BFA';
    case 'Gold': return '#F59E0B';
    case 'Silver': return '#94A3B8';
    default: return '#B45309'; // Bronze
  }
};

const getTierThreshold = (tier: string) => {
  switch (tier) {
    case 'Diamond': return 5000;
    case 'Platinum': return 3500;
    case 'Gold': return 2000;
    case 'Silver': return 1000;
    default: return 500; // Bronze
  }
};

const getNextTier = (tier: string) => {
  switch (tier) {
    case 'Bronze': return 'Silver';
    case 'Silver': return 'Gold';
    case 'Gold': return 'Platinum';
    case 'Platinum': return 'Diamond';
    default: return 'Max';
  }
};

// ─── DEMO DATA FOR LEADERBOARDS ─────────────────────────────────────────────
const leaderboardData: Record<string, LeaderboardMember[]> = {
  "weekly": [
    { uid: "m1", name: "Priya Sharma", role: "Secretary", xp: 2450, xpGain: 350, attendance: 95, tasksCompleted: 14, engagementScore: 96, tier: "Gold", badges: ["Attendance Master", "Event Champion"] },
    { uid: "m2", name: "Arjun Mehta", role: "Member", xp: 2120, xpGain: 280, attendance: 90, tasksCompleted: 11, engagementScore: 92, tier: "Gold", badges: ["Volunteer Legend"] },
    { uid: "m3", name: "Sneha Patil", role: "Member", xp: 1850, xpGain: 410, attendance: 88, tasksCompleted: 12, engagementScore: 90, tier: "Silver", badges: ["Community Hero"] },
    { uid: "m4", name: "Rohan Das", role: "Member", xp: 1420, xpGain: 190, attendance: 82, tasksCompleted: 8, engagementScore: 84, tier: "Silver", badges: ["Leadership Star"] },
    { uid: "m5", name: "Kavya Nair", role: "Member", xp: 1250, xpGain: 150, attendance: 80, tasksCompleted: 7, engagementScore: 81, tier: "Silver", badges: [] },
    { uid: "m6", name: "Vikram Malhotra", role: "Director", xp: 950, xpGain: 90, attendance: 75, tasksCompleted: 5, engagementScore: 74, tier: "Bronze", badges: [] }
  ],
  "monthly": [
    { uid: "m1", name: "Priya Sharma", role: "Secretary", xp: 2450, xpGain: 1150, attendance: 95, tasksCompleted: 14, engagementScore: 96, tier: "Gold", badges: ["Attendance Master", "Event Champion"] },
    { uid: "m3", name: "Sneha Patil", role: "Member", xp: 1850, xpGain: 1120, attendance: 88, tasksCompleted: 12, engagementScore: 90, tier: "Silver", badges: ["Community Hero"] },
    { uid: "m2", name: "Arjun Mehta", role: "Member", xp: 2120, xpGain: 980, attendance: 90, tasksCompleted: 11, engagementScore: 92, tier: "Gold", badges: ["Volunteer Legend"] },
    { uid: "m4", name: "Rohan Das", role: "Member", xp: 1420, xpGain: 640, attendance: 82, tasksCompleted: 8, engagementScore: 84, tier: "Silver", badges: ["Leadership Star"] },
    { uid: "m5", name: "Kavya Nair", role: "Member", xp: 1250, xpGain: 510, attendance: 80, tasksCompleted: 7, engagementScore: 81, tier: "Silver", badges: [] },
    { uid: "m6", name: "Vikram Malhotra", role: "Director", xp: 950, xpGain: 320, attendance: 75, tasksCompleted: 5, engagementScore: 74, tier: "Bronze", badges: [] }
  ],
  "allTime": [
    { uid: "m1", name: "Priya Sharma", role: "Secretary", xp: 4850, xpGain: 2450, attendance: 96, tasksCompleted: 34, engagementScore: 97, tier: "Platinum", badges: ["Attendance Master", "Event Champion", "Volunteer Legend"] },
    { uid: "m2", name: "Arjun Mehta", role: "Member", xp: 3950, xpGain: 2120, attendance: 92, tasksCompleted: 28, engagementScore: 93, tier: "Platinum", badges: ["Volunteer Legend", "Leadership Star"] },
    { uid: "m3", name: "Sneha Patil", role: "Member", xp: 3620, xpGain: 1850, attendance: 89, tasksCompleted: 27, engagementScore: 91, tier: "Gold", badges: ["Community Hero"] },
    { uid: "m4", name: "Rohan Das", role: "Member", xp: 2450, xpGain: 1420, attendance: 84, tasksCompleted: 19, engagementScore: 85, tier: "Gold", badges: ["Leadership Star"] },
    { uid: "m5", name: "Kavya Nair", role: "Member", xp: 1980, xpGain: 1250, attendance: 81, tasksCompleted: 14, engagementScore: 82, tier: "Silver", badges: [] },
    { uid: "m6", name: "Vikram Malhotra", role: "Director", xp: 1540, xpGain: 950, attendance: 76, tasksCompleted: 10, engagementScore: 75, tier: "Silver", badges: [] }
  ]
};

const badgeLibrary = [
  { name: "Event Champion", description: "RSVP'd and attended 5+ community projects.", icon: "🏆", color: "#C51A4A" },
  { name: "Attendance Master", description: "Maintained a perfect 95%+ attendance rate.", icon: "📅", color: "#10B981" },
  { name: "Community Hero", description: "Contributed 30+ verified volunteer service hours.", icon: "❤️", color: "#3B82F6" },
  { name: "Leadership Star", description: "Served as project lead or co-lead on club goals.", icon: "⭐", color: "#F7B500" },
  { name: "Volunteer Legend", description: "Verified task milestones completed ahead of targets.", icon: "🛡️", color: "#8B5CF6" }
];

export const Leaderboard: React.FC<LeaderboardProps> = ({ clubId }) => {
  const [viewTab, setViewTab] = useState<'weekly' | 'monthly' | 'allTime'>('allTime');
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredBadge, setHoveredBadge] = useState<string | null>(null);

  const membersList = leaderboardData[viewTab] || [];
  
  // Sorting members descending by XP
  const sortedMembers = [...membersList].sort((a, b) => b.xp - a.xp);

  // Search filter
  const filteredMembers = sortedMembers.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Separate Top 3 for Podium
  const podiumMembers = sortedMembers.slice(0, 3);
  const remainingMembers = filteredMembers.filter(m => !podiumMembers.some(p => p.uid === m.uid));

  // Helper to calculate progress toward next tier
  const getTierProgress = (member: LeaderboardMember) => {
    const currentThreshold = getTierThreshold(member.tier);
    const nextTier = getNextTier(member.tier);
    if (nextTier === 'Max') return 100;
    const nextThreshold = getTierThreshold(nextTier);
    const needed = nextThreshold - currentThreshold;
    const gained = member.xp - currentThreshold;
    return Math.min(Math.max((gained / needed) * 100, 0), 100);
  };

  const getPointsToNext = (member: LeaderboardMember) => {
    const nextTier = getNextTier(member.tier);
    if (nextTier === 'Max') return 0;
    return getTierThreshold(nextTier) - member.xp;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Header Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '8px', letterSpacing: '-0.5px' }}>Gamified Leaderboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Level up your service, track contribution points, and claim your badge!</p>
        </div>

        {/* View Switcher */}
        <div style={{ display: 'flex', backgroundColor: 'var(--bg-secondary)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
          {(['weekly', 'monthly', 'allTime'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setViewTab(tab)}
              style={{
                padding: '8px 18px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                textTransform: 'capitalize',
                transition: '0.2s',
                backgroundColor: viewTab === tab ? 'var(--bg-primary)' : 'transparent',
                color: viewTab === tab ? 'var(--color-cranberry)' : 'var(--text-secondary)',
                boxShadow: viewTab === tab ? 'var(--shadow-sm)' : 'none'
              }}
            >
              {tab === 'allTime' ? 'All Time' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium Section */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '20px', padding: '40px 0', minHeight: '380px', flexWrap: 'wrap' }}>
        
        {/* SECOND PLACE (Podium Silver) */}
        {podiumMembers[1] && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 100 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '200px' }}
          >
            {/* Avatar block with Silver ring */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <div style={{ width: '90px', height: '90px', borderRadius: '50%', border: '4px solid #E2E8F0', padding: '3px', backgroundColor: 'var(--bg-primary)', boxShadow: '0 8px 24px rgba(226, 232, 240, 0.2)' }}>
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: 'var(--color-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '1.8rem' }}>
                  {podiumMembers[1].name[0]}
                </div>
              </div>
              <div style={{ position: 'absolute', bottom: -6, right: -6, width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#94A3B8', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', border: '2px solid var(--bg-primary)' }}>
                2
              </div>
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontWeight: 700, fontSize: '1.05rem', textAlign: 'center' }}>{podiumMembers[1].name}</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '12px' }}>{podiumMembers[1].role}</span>
            {/* Silver Podium Pedestal */}
            <div style={{ width: '100%', height: '100px', background: 'linear-gradient(180deg, #94A3B8 0%, rgba(148, 163, 184, 0.1) 100%)', borderRadius: '12px 12px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-navy-dark)', padding: '12px' }}>
              <span style={{ fontWeight: 800, fontSize: '1.4rem' }}>{podiumMembers[1].xp}</span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>XP POINTS</span>
            </div>
          </motion.div>
        )}

        {/* FIRST PLACE (Podium Gold) */}
        {podiumMembers[0] && (
          <motion.div 
            initial={{ opacity: 0, y: 70 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 15 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '220px', zIndex: 10 }}
          >
            {/* Animated Sparkle Crown Icon */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              style={{ color: 'var(--color-gold)', marginBottom: '8px' }}
            >
              <Trophy size={32} />
            </motion.div>
            
            {/* Avatar block with Gold ring & Pulse Glow */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <motion.div 
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 3 }}
                style={{ position: 'absolute', top: -4, left: -4, right: -4, bottom: -4, borderRadius: '50%', border: '4px solid var(--color-gold)', filter: 'blur(8px)', opacity: 0.5 }}
              />
              <div style={{ width: '110px', height: '110px', borderRadius: '50%', border: '5px solid var(--color-gold)', padding: '3px', backgroundColor: 'var(--bg-primary)', position: 'relative' }}>
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: 'var(--color-cranberry)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '2.2rem', boxShadow: '0 10px 30px rgba(197, 26, 74, 0.4)' }}>
                  {podiumMembers[0].name[0]}
                </div>
              </div>
              <div style={{ position: 'absolute', bottom: -6, right: -6, width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-gold)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', border: '2px solid var(--bg-primary)' }}>
                1
              </div>
            </div>
            <h3 style={{ margin: '0 0 4px 0', fontWeight: 800, fontSize: '1.2rem', textAlign: 'center', color: 'var(--color-gold)' }}>{podiumMembers[0].name}</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '12px' }}>{podiumMembers[0].role}</span>
            {/* Gold Podium Pedestal */}
            <div style={{ width: '100%', height: '140px', background: 'linear-gradient(180deg, var(--color-gold) 0%, rgba(247, 181, 0, 0.1) 100%)', borderRadius: '16px 16px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-navy-dark)', padding: '16px', border: '1px solid rgba(247, 181, 0, 0.3)' }}>
              <span style={{ fontWeight: 900, fontSize: '1.7rem' }}>{podiumMembers[0].xp}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>XP POINTS</span>
              <div style={{ marginTop: '12px', fontSize: '0.7rem', backgroundColor: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>🌟 Top Performer</div>
            </div>
          </motion.div>
        )}

        {/* THIRD PLACE (Podium Bronze) */}
        {podiumMembers[2] && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 100 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '200px' }}
          >
            {/* Avatar block with Bronze ring */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <div style={{ width: '90px', height: '90px', borderRadius: '50%', border: '4px solid #B45309', padding: '3px', backgroundColor: 'var(--bg-primary)' }}>
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: 'var(--color-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '1.8rem' }}>
                  {podiumMembers[2].name[0]}
                </div>
              </div>
              <div style={{ position: 'absolute', bottom: -6, right: -6, width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#B45309', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', border: '2px solid var(--bg-primary)' }}>
                3
              </div>
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontWeight: 700, fontSize: '1.05rem', textAlign: 'center' }}>{podiumMembers[2].name}</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '12px' }}>{podiumMembers[2].role}</span>
            {/* Bronze Podium Pedestal */}
            <div style={{ width: '100%', height: '90px', background: 'linear-gradient(180deg, #B45309 0%, rgba(180, 83, 9, 0.1) 100%)', borderRadius: '12px 12px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-navy-dark)', padding: '12px' }}>
              <span style={{ fontWeight: 800, fontSize: '1.4rem' }}>{podiumMembers[2].xp}</span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>XP POINTS</span>
            </div>
          </motion.div>
        )}

      </div>

      {/* Grid: Main Leaderboard + Badges showcase */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.1fr', gap: '32px', flexWrap: 'wrap' }}>
        
        {/* Left Column: Remaining Leaderboard Directory */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="card" style={{ padding: '20px', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Search size={18} style={{ color: 'var(--text-tertiary)' }} />
            <input 
              type="text" 
              placeholder="Search members, roles, or tiers..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text-primary)', outline: 'none', fontSize: '0.95rem' }}
            />
          </div>

          <div className="card" style={{ padding: '24px', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="var(--color-cranberry)" /> Ranked Members Directory
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Leaderboard Table rows */}
              {remainingMembers.length === 0 && (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>No matching members found.</p>
              )}

              {remainingMembers.map((member, idx) => {
                const globalRank = sortedMembers.findIndex(m => m.uid === member.uid) + 1;
                const progress = getTierProgress(member);
                const next = getNextTier(member.tier);
                const toNext = getPointsToNext(member);
                const playerAhead = sortedMembers[globalRank - 2];
                const overtakeXp = playerAhead ? (playerAhead.xp - member.xp + 10) : 0;

                return (
                  <motion.div
                    key={member.uid}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    whileHover={{ scale: 1.01, backgroundColor: 'var(--bg-tertiary)', boxShadow: 'var(--shadow-sm)' }}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      padding: '16px 20px', 
                      backgroundColor: 'var(--bg-primary)', 
                      borderRadius: '16px', 
                      border: '1px solid var(--border-light)',
                      transition: 'all 0.2s',
                      flexWrap: 'wrap',
                      gap: '16px'
                    }}
                  >
                    {/* Rank & Profile Avatar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: '220px' }}>
                      <span style={{ width: '28px', fontWeight: 800, color: 'var(--text-tertiary)', fontSize: '1.1rem' }}>
                        #{globalRank}
                      </span>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-navy)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                        {member.name[0]}
                      </div>
                      <div>
                        <span style={{ fontWeight: 700, display: 'block', fontSize: '0.95rem' }}>{member.name}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{member.role}</span>
                      </div>
                    </div>

                    {/* Tier Progress bar column */}
                    <div style={{ flex: 1, minWidth: '180px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 600 }}>
                        <span style={{ color: getTierColor(member.tier) }}>{member.tier} Tier</span>
                        {next !== 'Max' ? (
                          <span style={{ color: 'var(--text-tertiary)' }}>{toNext} XP to {next}</span>
                        ) : (
                          <span style={{ color: 'var(--color-gold)' }}>Max Tier Achieved</span>
                        )}
                      </div>
                      <div style={{ height: '6px', width: '100%', backgroundColor: 'var(--bg-secondary)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${progress}%`, backgroundColor: getTierColor(member.tier), borderRadius: '3px' }} />
                      </div>
                    </div>

                    {/* XP & Stats column */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', minWidth: '180px', justifyContent: 'flex-end' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 800, color: 'var(--color-cranberry)', fontSize: '1.1rem', display: 'block' }}>{member.xp}</span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--color-emerald)', display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'flex-end', fontWeight: 600 }}>
                          <ArrowUp size={10} /> +{member.xpGain} XP
                        </span>
                      </div>

                      <div style={{ borderLeft: '1px solid var(--border-light)', paddingLeft: '16px', textAlign: 'right' }}>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block' }}>{member.attendance}%</span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>Attendance</span>
                      </div>

                      {/* Overtake helper badge */}
                      {playerAhead && (
                        <div style={{ borderLeft: '1px solid var(--border-light)', paddingLeft: '16px', display: 'flex', alignItems: 'center' }}>
                          <span 
                            title={`Overtake ${playerAhead.name}`} 
                            style={{ 
                              fontSize: '0.72rem', 
                              backgroundColor: 'rgba(247, 181, 0, 0.1)', 
                              color: 'var(--color-gold-dark)', 
                              padding: '4px 8px', 
                              borderRadius: '8px', 
                              fontWeight: 600,
                              whiteSpace: 'nowrap'
                            }}
                          >
                            Need +{overtakeXp} XP
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

            </div>
          </div>
        </div>

        {/* Right Column: Achievements & Badge Library */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Badge Directory */}
          <div className="card" style={{ padding: '24px', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={18} color="var(--color-gold)" /> Achievement Badges
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {badgeLibrary.map(badge => (
                <div 
                  key={badge.name}
                  onMouseEnter={() => setHoveredBadge(badge.name)}
                  onMouseLeave={() => setHoveredBadge(null)}
                  style={{ 
                    position: 'relative', 
                    padding: '16px', 
                    backgroundColor: 'var(--bg-primary)', 
                    borderRadius: '14px', 
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: hoveredBadge === badge.name ? 'var(--shadow-sm)' : 'none'
                  }}
                >
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: `${badge.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                    {badge.icon}
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 2px 0', fontSize: '0.88rem', fontWeight: 700 }}>{badge.name}</h4>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{badge.description}</p>
                  </div>

                  {/* Shimmer overlay on hover */}
                  {hoveredBadge === badge.name && (
                    <motion.div 
                      layoutId="badge-shimmer"
                      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: '14px', border: `1.5px solid ${badge.color}`, pointerEvents: 'none' }}
                      animate={{ opacity: [0.3, 0.6, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Gamified Tier Progression Info */}
          <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, var(--color-navy-dark) 0%, rgba(15,23,42,0.95) 100%)', border: '1px solid var(--border-light)', color: 'white' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-gold)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Flame size={18} /> How to Earn XP & Badges
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '8px' }}>
                <span>Attend Event Check-in</span>
                <span style={{ fontWeight: 700, color: 'var(--color-gold)' }}>+100 XP</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '8px' }}>
                <span>Log Volunteer Hour</span>
                <span style={{ fontWeight: 700, color: 'var(--color-gold)' }}>+20 XP/hr</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '8px' }}>
                <span>Complete Assigned Task</span>
                <span style={{ fontWeight: 700, color: 'var(--color-gold)' }}>+150 XP</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '8px' }}>
                <span>Co-Lead an Event</span>
                <span style={{ fontWeight: 700, color: 'var(--color-gold)' }}>+300 XP</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
