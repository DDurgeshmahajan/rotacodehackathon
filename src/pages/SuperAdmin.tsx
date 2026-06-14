import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { Shield, Check, X, LogOut, Loader2, Key, Users, Building, Calendar, AlertCircle } from 'lucide-react';
import { signOut, signInWithEmailAndPassword } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';

interface Club {
  id: string;
  name: string;
  createdByUid: string;
  status: string;
  createdAt: string;
}

const SuperAdmin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [pendingClubs, setPendingClubs] = useState<Club[]>([]);
  const [processing, setProcessing] = useState<string | null>(null);
  const [userAuth, setUserAuth] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const fetchPendingClubs = async () => {
      try {
        const q = query(collection(db, 'CLUBS'), where('status', '==', 'pending'));
        const snapshot = await getDocs(q);
        const clubsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Club[];
        setPendingClubs(clubsData);
      } catch (error) {
        console.error("Error fetching pending clubs:", error);
      } finally {
        setLoading(false);
      }
    };

    const checkAdmin = async () => {
      const unsubscribe = auth.onAuthStateChanged(async (user) => {
        if (!user) {
          setUserAuth(null);
          setLoading(false);
          return;
        }
        setUserAuth(user);

        const adminDoc = await getDoc(doc(db, 'USERS', user.uid));
        if (adminDoc.exists() && adminDoc.data().role === 'super_admin') {
          setIsSuperAdmin(true);
          fetchPendingClubs();
        } else {
          setIsSuperAdmin(false);
          setLoading(false);
        }
      });
      return unsubscribe;
    };

    let unsub: any;
    checkAdmin().then(u => unsub = u);

    return () => {
      if (unsub) unsub();
    };
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setProcessing('login');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      setAuthError('Invalid admin credentials. Access Denied.');
      setProcessing(null);
    }
  };

  const handleApprove = async (club: Club) => {
    setProcessing(club.id);
    try {
      await setDoc(doc(db, 'CLUBS', club.id), { status: 'approved' }, { merge: true });

      const userDoc = await getDoc(doc(db, 'USERS', club.createdByUid));
      let userName = 'Club Admin';
      let userEmail = '';
      if (userDoc.exists()) {
        userName = userDoc.data().displayName || userDoc.data().email || 'Club Admin';
        userEmail = userDoc.data().email || '';
      }

      await setDoc(doc(db, 'CLUBS', club.id, 'MEMBERS', club.createdByUid), {
        uid: club.createdByUid,
        name: userName,
        email: userEmail,
        role: 'admin',
        status: 'active',
        xp: 500,
        level: 3,
        attendance: 100,
        joinDate: new Date().toISOString().split('T')[0]
      });

      setPendingClubs(pendingClubs.filter(c => c.id !== club.id));
    } catch (error) {
      console.error("Failed to approve:", error);
      alert("Failed to approve club.");
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (clubId: string) => {
    setProcessing(clubId);
    try {
      await setDoc(doc(db, 'CLUBS', clubId), { status: 'rejected' }, { merge: true });
      setPendingClubs(pendingClubs.filter(c => c.id !== clubId));
    } catch (error) {
      console.error("Failed to reject:", error);
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} style={{ width: '40px', height: '40px', border: '4px solid var(--border-light)', borderTopColor: 'var(--color-cranberry)', borderRadius: '50%' }} />
      </div>
    );
  }

  // LOGIN SCREEN
  if (!userAuth) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)', overflow: 'hidden' }}>
        {/* Background Effects */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(197, 26, 74, 0.15) 0%, transparent 70%)', zIndex: 0, filter: 'blur(60px)' }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(247, 181, 0, 0.1) 0%, transparent 70%)', zIndex: 0, filter: 'blur(60px)' }}></div>

        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1, padding: '24px' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="card" style={{ maxWidth: '420px', width: '100%', padding: '48px 32px', textAlign: 'center', background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <div style={{ width: '72px', height: '72px', background: 'var(--gradient-primary)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px', color: 'white', boxShadow: '0 8px 32px rgba(197, 26, 74, 0.3)' }}>
              <Shield size={32} />
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: '8px', letterSpacing: '-0.5px' }}>Super Admin</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '40px', fontSize: '0.95rem' }}>Restricted access portal. Please authenticate to continue.</p>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Admin Email</label>
                <div style={{ position: 'relative' }}>
                  <Key size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                  <input type="email" placeholder="admin@RotaractEvent.com" className="input-field" value={email} onChange={e => setEmail(e.target.value)} required style={{ paddingLeft: '44px', margin: 0, backgroundColor: 'rgba(255,255,255,0.03)' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Security Key</label>
                <input type="password" placeholder="••••••••" className="input-field" value={password} onChange={e => setPassword(e.target.value)} required style={{ margin: 0, backgroundColor: 'rgba(255,255,255,0.03)' }} />
              </div>

              <AnimatePresence>
                {authError && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ color: 'var(--color-danger)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '10px 12px', borderRadius: '8px' }}>
                    <AlertCircle size={16} /> {authError}
                  </motion.div>
                )}
              </AnimatePresence>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '12px', padding: '14px', fontSize: '1rem' }} disabled={processing === 'login'}>
                {processing === 'login' ? <Loader2 size={20} className="spin" style={{ margin: '0 auto' }} /> : 'Access Control Panel'}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    );
  }

  // ACCESS DENIED SCREEN
  if (!isSuperAdmin) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card" style={{ maxWidth: '400px', width: '100%', padding: '40px', textAlign: 'center' }}>
          <div style={{ width: '80px', height: '80px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <X size={40} />
          </div>
          <h2 style={{ marginBottom: '12px' }}>Clearance Denied</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>The account you logged in with does not hold Super Admin privileges.</p>
          <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => { signOut(auth); }}>Sign Out & Try Again</button>
        </motion.div>
      </div>
    );
  }

  // MAIN ADMIN DASHBOARD
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      {/* Premium Admin Header */}
      <header style={{ height: '80px', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '40px', height: '40px', background: 'var(--gradient-primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 4px 12px rgba(197, 26, 74, 0.3)' }}>
            <Shield size={20} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 700, letterSpacing: '-0.5px' }}>RotaractEvent <span style={{ color: 'var(--color-cranberry)', fontWeight: 400 }}>Control Panel</span></h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: '20px', borderRight: '1px solid var(--border-light)' }}>
            <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--color-emerald)', borderRadius: '50%', boxShadow: '0 0 8px var(--color-emerald)' }}></div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>System Online</span>
          </div>
          <button className="btn btn-outline" onClick={() => { signOut(auth); navigate('/login'); }} style={{ display: 'flex', gap: '8px', padding: '8px 16px', fontSize: '0.9rem' }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '40px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '8px', letterSpacing: '-1px' }}>Pending Verifications</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Review and authenticate incoming club charter requests.</p>
          </div>
          <div style={{ padding: '12px 24px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ color: 'var(--text-tertiary)' }}><Building size={24} /></div>
            <div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Pending</p>
              <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--color-gold)' }}>{pendingClubs.length}</h3>
            </div>
          </div>
        </div>

        {pendingClubs.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: '80px 40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '80px', height: '80px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-emerald)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <Check size={40} />
            </div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>All Caught Up!</h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>There are currently no pending club requests. When new organizations apply, they will appear here for your review.</p>
          </motion.div>
        ) : (
          <div style={{ display: 'grid', gap: '20px' }}>
            <AnimatePresence>
              {pendingClubs.map((club, index) => (
                <motion.div
                  key={club.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                  transition={{ delay: index * 0.05 }}
                  className="card"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}
                >
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', backgroundColor: 'var(--color-gold)' }}></div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ width: '64px', height: '64px', backgroundColor: 'var(--bg-secondary)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-light)' }}>
                      <Building size={28} color="var(--color-gold-dark)" />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.4rem', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>{club.name}</h3>
                      <div style={{ display: 'flex', gap: '24px', color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Key size={14} /> ID: <code style={{ backgroundColor: 'var(--bg-primary)', padding: '2px 6px', borderRadius: '4px' }}>{club.id}</code></span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Users size={14} /> Creator UID: <code style={{ backgroundColor: 'var(--bg-primary)', padding: '2px 6px', borderRadius: '4px' }}>{club.createdByUid}</code></span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Calendar size={14} /> Requested: {new Date(club.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '16px' }}>
                    <button
                      onClick={() => handleReject(club.id)}
                      disabled={processing === club.id}
                      className="btn"
                      style={{ padding: '12px 20px', backgroundColor: 'transparent', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <X size={18} /> Deny
                    </button>
                    <button
                      onClick={() => handleApprove(club)}
                      disabled={processing === club.id}
                      className="btn"
                      style={{ padding: '12px 32px', backgroundColor: 'var(--color-emerald)', color: 'white', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)' }}
                    >
                      {processing === club.id ? <Loader2 size={18} className="spin" /> : <Check size={18} />}
                      Approve Charter
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
};

export default SuperAdmin;
