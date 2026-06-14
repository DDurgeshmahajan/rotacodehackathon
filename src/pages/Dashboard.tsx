import React, { useState, useEffect } from 'react';
import { useNavigate, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LogOut, Home, Users, Calendar, BarChart2, Plus, LogIn as LogInIcon, CheckSquare, Bell, Search, Star, BookOpen } from 'lucide-react';
import { auth, db } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';

import Overview from './Overview';
import Members from './Members';
import Events from './Events';
import Analytics from './Analytics';
import Tasks from './Tasks';
import MemberDashboard from './MemberDashboard';
import { Leaderboard } from './Leaderboard';
import UserProfileModal from '../components/UserProfileModal';

const adminNavItems = [
  { path: '/dashboard', label: 'Overview', icon: <Home size={20} /> },
  { path: '/dashboard/members', label: 'Directory', icon: <Users size={20} /> },
  { path: '/dashboard/events', label: 'Events & QR', icon: <Calendar size={20} /> },
  { path: '/dashboard/tasks', label: 'Goals & Tasks', icon: <CheckSquare size={20} /> },
  { path: '/dashboard/analytics', label: 'Analytics Hub', icon: <BarChart2 size={20} /> },
  { path: '/dashboard/leaderboard', label: 'Leaderboard', icon: <Star size={20} /> },
];

const memberNavItems = [
  { path: '/dashboard', label: 'Club Hub', icon: <Home size={20} /> },
  { path: '/dashboard/events', label: 'Upcoming Events', icon: <Calendar size={20} /> },
  { path: '/dashboard/stories', label: 'Event Stories', icon: <BookOpen size={20} /> },
  { path: '/dashboard/leaderboard', label: 'Leaderboard', icon: <Star size={20} /> },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [clubId, setClubId] = useState<string | null>(null);
  const [showClubModal, setShowClubModal] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [clubName, setClubName] = useState('');
  const [currentClubName, setCurrentClubName] = useState<string>('');
  const [clubStatus, setClubStatus] = useState<string | null>(null);
  const [memberStatus, setMemberStatus] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string>('member'); // Default to member

  // Profile Modal State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // New Dropdown Join States
  const [availableClubs, setAvailableClubs] = useState<any[]>([]);
  const [selectedJoinClubId, setSelectedJoinClubId] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinCollege, setJoinCollege] = useState('');

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (!currentUser) {
        navigate('/login');
      } else {
        setUser(currentUser);
        try {
          const userDoc = await getDoc(doc(db, 'USERS', currentUser.uid));

          if (!userDoc.exists()) {
            await setDoc(doc(db, 'USERS', currentUser.uid), {
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName || currentUser.email,
              accountType: 'rotaractor',
              createdAt: new Date().toISOString()
            });
          } else {
            if (userDoc.data().accountType === 'participant') {
              navigate('/participant-events');
              return; // Stop rendering Dashboard for participants
            }
          }

          const currentClubId = userDoc.exists() ? userDoc.data().clubId : null;

          if (currentClubId) {
            setClubId(currentClubId);
            const clubDoc = await getDoc(doc(db, 'CLUBS', currentClubId));
            if (clubDoc.exists()) {
              setClubStatus(clubDoc.data().status);
              setCurrentClubName(clubDoc.data().name || '');
            }

            const memberDoc = await getDoc(doc(db, 'CLUBS', currentClubId, 'MEMBERS', currentUser.uid));
            if (memberDoc.exists()) {
              setMemberStatus(memberDoc.data().status);
              setUserRole(memberDoc.data().role || 'member');
            }
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
          setLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    // Fetch available approved clubs for the dropdown
    const fetchClubs = async () => {
      try {
        const q = query(collection(db, 'CLUBS'), where('status', '==', 'approved'));
        const snap = await getDocs(q);
        const clubs: any[] = [];
        snap.forEach(doc => clubs.push({ id: doc.id, ...doc.data() }));
        setAvailableClubs(clubs);
        if (clubs.length > 0) setSelectedJoinClubId(clubs[0].id);
      } catch (err) {
        console.error("Failed to fetch clubs", err);
      }
    };
    fetchClubs();
  }, []);

  const handleCreateClub = async () => {
    if (!clubName.trim()) return;
    try {
      setLoading(true);
      const newClubId = 'club_' + Math.random().toString(36).substr(2, 9);

      await setDoc(doc(db, 'CLUBS', newClubId), {
        name: clubName,
        createdByUid: user.uid,
        status: 'pending',
        createdAt: new Date().toISOString()
      });

      await updateUserData(newClubId, 'admin', 'active');
      setClubId(newClubId);
      setClubStatus('pending');
      setMemberStatus('active');
      setUserRole('admin');
      setShowClubModal(false);
    } catch (error) {
      console.error("Error creating club:", error);
      alert("Failed to create club. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClub = async () => {
    if (!selectedJoinClubId) return;
    try {
      setLoading(true);

      // Update Users Collection
      await setDoc(doc(db, 'USERS', user.uid), { clubId: selectedJoinClubId }, { merge: true });

      // Strict Schema for MEMBERS sub-collection
      await setDoc(doc(db, 'CLUBS', selectedJoinClubId, 'MEMBERS', user.uid), {
        uid: user.uid,
        name: joinName || user.displayName || user.email,
        email: user.email,
        college: joinCollege,
        role: "member",
        status: "pending",
        xp: 0,
        level: 1,
        attendance: 0,
        joinDate: new Date().toISOString().split('T')[0]
      });

      setClubId(selectedJoinClubId);
      setClubStatus('approved');
      setCurrentClubName(availableClubs.find(c => c.id === selectedJoinClubId)?.name || '');
      setMemberStatus('pending');
      setUserRole('member');
      setShowClubModal(false);
    } catch (error) {
      console.error("Error joining club:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateUserData = async (newClubId: string, role: string, status: string) => {
    await setDoc(doc(db, 'USERS', user.uid), { clubId: newClubId }, { merge: true });
    await setDoc(doc(db, 'CLUBS', newClubId, 'MEMBERS', user.uid), {
      uid: user.uid,
      name: user.displayName || user.email,
      email: user.email,
      role: role,
      status: status,
      xp: 0,
      level: 1,
      attendance: 0,
      joinDate: new Date().toISOString().split('T')[0]
    });
  };

  const handleSignOut = () => {
    signOut(auth);
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} style={{ width: '40px', height: '40px', border: '4px solid var(--border-light)', borderTopColor: 'var(--color-cranberry)', borderRadius: '50%' }} />
      </div>
    );
  }

  // Club Status Checks
  if (!clubId) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <AnimatePresence>
          {!showClubModal ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ maxWidth: '400px', width: '100%', padding: '40px', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', backgroundColor: 'var(--bg-secondary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                <Star size={32} color="var(--color-gold)" />
              </div>
              <h2 style={{ marginBottom: '12px' }}>Welcome to RotaractEvent</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>You haven't joined a club yet. Choose an option below to get started.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button className="btn btn-primary" onClick={() => setShowClubModal(true)} style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  <LogInIcon size={18} /> Join Existing Club
                </button>
                <div style={{ margin: '12px 0', color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>OR</div>
                <button className="btn btn-outline" onClick={() => setShowClubModal(true)} style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  <Plus size={18} /> Charter New Club
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ maxWidth: '400px', width: '100%', padding: '40px' }}>
              <h2 style={{ marginBottom: '24px', textAlign: 'center' }}>Setup Club</h2>

              <div style={{ marginBottom: '32px' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Join Existing Club</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Select Club</label>
                    <select className="input-field" value={selectedJoinClubId} onChange={e => setSelectedJoinClubId(e.target.value)} style={{ margin: 0, width: '100%' }}>
                      {availableClubs.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Your Full Name</label>
                    <input type="text" className="input-field" placeholder="John Doe" value={joinName} onChange={e => setJoinName(e.target.value)} style={{ margin: 0, width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>College / University</label>
                    <input type="text" className="input-field" placeholder="State University" value={joinCollege} onChange={e => setJoinCollege(e.target.value)} style={{ margin: 0, width: '100%' }} />
                  </div>
                  <button className="btn btn-primary" onClick={handleJoinClub} style={{ marginTop: '8px' }}>Send Join Request</button>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '32px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Charter a New Club</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="text" className="input-field" placeholder="Rotaract Club of..." value={clubName} onChange={e => setClubName(e.target.value)} style={{ margin: 0 }} />
                  <button className="btn btn-outline" onClick={handleCreateClub}>Create</button>
                </div>
                <p style={{ marginTop: '12px', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Note: New clubs must be approved by the Super Admin before they become active.</p>
              </div>

              <button className="btn" style={{ width: '100%', marginTop: '24px', backgroundColor: 'transparent', color: 'var(--text-secondary)' }} onClick={() => setShowClubModal(false)}>Cancel</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (clubId && clubStatus === 'pending') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)', textAlign: 'center', padding: '20px' }}>
        <div className="card" style={{ maxWidth: '500px', width: '100%' }}>
          <div style={{ width: '64px', height: '64px', backgroundColor: 'rgba(247, 181, 0, 0.1)', color: 'var(--color-gold)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <Calendar size={32} />
          </div>
          <h2 style={{ marginBottom: '12px' }}>Club Charter Pending</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Your request to charter this club is currently under review by the RotaractEvent Super Admin team. Please check back later.</p>
          <button className="btn btn-outline" onClick={handleSignOut}>Sign Out</button>
        </div>
      </div>
    );
  }

  if (clubId && clubStatus === 'approved' && memberStatus === 'pending') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)', textAlign: 'center', padding: '20px' }}>
        <div className="card" style={{ maxWidth: '500px', width: '100%' }}>
          <div style={{ width: '64px', height: '64px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-emerald)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <Users size={32} />
          </div>
          <h2 style={{ marginBottom: '12px' }}>Membership Request Sent</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Your request to join the club is pending approval by the Club Admin or Secretary.</p>
          <button className="btn btn-outline" onClick={handleSignOut}>Sign Out</button>
        </div>
      </div>
    );
  }

  const navItems = (userRole === 'admin' || userRole === 'secretary') ? adminNavItems : memberNavItems;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>

      {/* Enhanced Sidebar */}
      <aside style={{ width: '260px', backgroundColor: 'var(--color-navy-dark)', display: 'flex', flexDirection: 'column', color: 'var(--color-white)', position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 50 }}>
        <div style={{ padding: '28px 24px', display: 'flex', alignItems: 'center', gap: '14px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ width: '36px', height: '36px', background: 'var(--gradient-primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem', boxShadow: '0 4px 12px rgba(197, 26, 74, 0.4)' }}>
            RC
          </div>
          <span style={{ fontWeight: 800, fontSize: '1.4rem', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>Rotaract<span style={{ color: 'var(--color-gold)' }}>OS</span></span>
        </div>

        <div style={{ padding: '24px 20px 8px', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-tertiary)', fontWeight: 700 }}>
          {userRole === 'admin' ? 'Admin Controls' : 'Member Portal'}
        </div>

        <nav style={{ padding: '0 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{ textDecoration: 'none' }}
              >
                <motion.div
                  whileHover={{ x: 4, backgroundColor: isActive ? 'rgba(197, 26, 74, 0.15)' : 'rgba(255,255,255,0.05)' }}
                  style={{
                    display: 'flex', alignItems: 'center', padding: '12px 16px', borderRadius: '12px',
                    backgroundColor: isActive ? 'rgba(197, 26, 74, 0.15)' : 'transparent',
                    color: isActive ? 'var(--color-gold)' : 'var(--text-tertiary)',
                    fontWeight: isActive ? 600 : 500,
                    transition: 'all 0.2s',
                    position: 'relative'
                  }}
                >
                  <span style={{ marginRight: '14px', color: isActive ? 'var(--color-cranberry)' : 'inherit' }}>{item.icon}</span>
                  {item.label}
                  {isActive && <motion.div layoutId="sidebar-indicator" style={{ position: 'absolute', left: 0, width: '4px', height: '24px', backgroundColor: 'var(--color-cranberry)', borderRadius: '0 4px 4px 0' }} />}
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column' }}>

        {/* Top Header with Profile on Right */}
        <header style={{ height: '76px', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px' }}>

          <div style={{ position: 'relative', width: '320px' }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input type="text" placeholder="Search the portal..." style={{ width: '100%', padding: '12px 12px 12px 44px', borderRadius: '99px', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)', fontSize: '0.9rem', outline: 'none', transition: 'all 0.2s' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} style={{ position: 'relative', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <Bell size={22} />
              <span style={{ position: 'absolute', top: -2, right: -2, width: '10px', height: '10px', backgroundColor: 'var(--color-danger)', border: '2px solid var(--bg-primary)', borderRadius: '50%' }}></span>
            </motion.button>

            {/* User Profile in Top Right Corner */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingLeft: '24px', borderLeft: '1px solid var(--border-light)' }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user?.displayName || user?.email?.split('@')[0]}</p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user?.email}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', marginTop: '4px' }}>
                  <p style={{ margin: 0, fontSize: '0.7rem', backgroundColor: 'rgba(197, 26, 74, 0.1)', color: 'var(--color-cranberry)', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>{userRole}</p>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>{currentClubName || 'No Club'}</p>
                </div>
              </div>
              <motion.div whileHover={{ scale: 1.05 }} style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--color-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white', border: '2px solid var(--color-gold)', cursor: 'pointer', position: 'relative' }} onClick={() => setIsProfileModalOpen(true)} title="Click to View Profile">
                {user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
              </motion.div>
            </div>
          </div>
        </header>

        {/* Page Content with Transitions */}
        <div style={{ padding: '40px', flex: 1, maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              {(userRole === 'admin' || userRole === 'secretary') ? (
                <>
                  <Route path="/" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><Overview clubId={clubId} /></motion.div>} />
                  <Route path="/members" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><Members clubId={clubId} currentUserRole={userRole} /></motion.div>} />
                  <Route path="/events" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><Events clubId={clubId} /></motion.div>} />
                  <Route path="/tasks" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><Tasks clubId={clubId} /></motion.div>} />
                  <Route path="/analytics" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><Analytics clubId={clubId} /></motion.div>} />
                  <Route path="/leaderboard" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><Leaderboard clubId={clubId} /></motion.div>} />
                </>
              ) : (
                <>
                  <Route path="/" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><MemberDashboard clubId={clubId} /></motion.div>} />
                  <Route path="/events" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><Events clubId={clubId} /></motion.div>} />
                  <Route path="/leaderboard" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><Leaderboard clubId={clubId} /></motion.div>} />
                  {/* Fallback to member dashboard if they try to access admin routes */}
                  <Route path="*" element={<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><MemberDashboard clubId={clubId} /></motion.div>} />
                </>
              )}
            </Routes>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
