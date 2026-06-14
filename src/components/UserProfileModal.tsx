import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, Clock, Calendar, Shield, Settings, LogOut } from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  userRole: string;
  clubName: string;
  onSignOut: () => void;
}

const UserProfileModal = ({ isOpen, onClose, user, userRole, clubName, onSignOut }: UserProfileModalProps) => {
  const [stats, setStats] = useState({
    attendance: 0,
    xp: 0,
    eventsAttended: 0,
    volunteerHours: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && user) {
      fetchUserStats();
    }
  }, [isOpen, user]);

  const fetchUserStats = async () => {
    setLoading(true);
    try {
      // In a real app, this would query a dedicated stats document
      // For now, we simulate fetching aggregated stats
      setStats({
        attendance: 85,
        xp: 1250,
        eventsAttended: 12,
        volunteerHours: 36
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeName = (xp: number) => {
    if (xp > 5000) return "Global Changemaker";
    if (xp > 2000) return "Community Leader";
    if (xp > 1000) return "Active Contributor";
    return "Rotaractor";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', justifyContent: 'flex-end' }}>
          <motion.div 
            initial={{ x: '100%' }} 
            animate={{ x: 0 }} 
            exit={{ x: '100%' }} 
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--bg-primary)', height: '100%', boxShadow: '-10px 0 30px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}
          >
            {/* Header */}
            <div style={{ padding: '24px', backgroundColor: 'var(--color-navy)', color: 'white', position: 'relative' }}>
              <button onClick={onClose} style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer' }}>
                <X size={24} />
              </button>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '20px' }}>
                <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: 'var(--color-cranberry)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, border: '3px solid var(--color-gold)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                  {user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <h2 style={{ margin: '0 0 4px 0', fontSize: '1.5rem' }}>{user?.displayName || 'Rotaractor'}</h2>
                  <p style={{ margin: 0, color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>{user?.email}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <span style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Shield size={14} color="var(--color-gold)" /> {userRole.toUpperCase()}
                </span>
                <span style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>
                  {clubName || 'No Club Joined'}
                </span>
              </div>
            </div>

            {/* Stats Grid */}
            <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(197,26,74,0.1)', color: 'var(--color-cranberry)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Award size={20} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>{loading ? '...' : stats.xp}</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Engagement XP</p>
              </div>
              
              <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--color-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Clock size={20} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>{loading ? '...' : stats.volunteerHours}h</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Volunteer Hours</p>
              </div>

              <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(59,130,246,0.1)', color: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Calendar size={20} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>{loading ? '...' : stats.eventsAttended}</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Events Attended</p>
              </div>

              <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(247,181,0,0.1)', color: 'var(--color-gold-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <span style={{ fontWeight: 'bold' }}>%</span>
                </div>
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>{loading ? '...' : stats.attendance}%</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Attendance Rate</p>
              </div>
            </div>

            {/* Badges Section */}
            <div style={{ padding: '0 24px 24px' }}>
              <h4 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--text-secondary)' }}>Current Rank</h4>
              <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '16px', borderRadius: '16px', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 4px 10px rgba(197,26,74,0.3)' }}>
                  <Award size={24} />
                </div>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem' }}>{getBadgeName(stats.xp)}</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>Keep participating to level up!</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ padding: '24px', marginTop: 'auto', borderTop: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px' }}>
                <Settings size={18} /> Account Settings
              </button>
              <button onClick={onSignOut} className="btn" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', border: 'none', fontWeight: 600 }}>
                <LogOut size={18} /> Sign Out
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default UserProfileModal;
