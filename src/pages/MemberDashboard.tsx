import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, query, where, getDocs, addDoc, Timestamp, doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { Globe, Heart, Award, Calendar, ChevronRight, Activity, Plus, Camera, X } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

const MemberDashboard = ({ clubId }: { clubId: string | null }) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Task State
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newActivityDesc, setNewActivityDesc] = useState('');

  // Scanner State
  const [showScanner, setShowScanner] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(user => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (clubId) fetchMemberData();
  }, [clubId]);

  const fetchMemberData = async () => {
    try {
      const qEvents = query(collection(db, 'EVENTS'), where('clubId', '==', clubId), where('status', '==', 'upcoming'));
      const snap = await getDocs(qEvents);
      const fetched: any[] = [];
      snap.forEach(doc => fetched.push({ id: doc.id, ...doc.data() }));
      setUpcomingEvents(fetched);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const submitActivity = async () => {
    if (!newActivityDesc || !currentUser || !clubId) return;
    try {
      await addDoc(collection(db, 'ACTIVITIES'), {
        clubId,
        memberUid: currentUser.uid,
        memberName: currentUser.displayName || currentUser.email,
        description: newActivityDesc,
        status: 'pending',
        points: 0,
        submittedAt: Timestamp.now()
      });
      setShowTaskModal(false);
      setNewActivityDesc('');
      alert("Activity submitted for admin verification!");
    } catch (error) {
      console.error(error);
    }
  };

  // QR Scanner Logic
  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;
    
    if (showScanner) {
      scanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(
        async (decodedText) => {
          // Pause scanner to prevent multiple scans
          scanner?.pause();
          
          if (decodedText.startsWith('checkin:')) {
            const eventId = decodedText.split(':')[1];
            await handleCheckIn(eventId);
            setScanResult(`Successfully checked in to Event: ${eventId}`);
            setTimeout(() => {
              setShowScanner(false);
              setScanResult(null);
            }, 3000);
          } else {
            setScanResult("Invalid QR Code. Please scan a valid Event QR.");
            setTimeout(() => scanner?.resume(), 2000);
          }
        },
        (error) => {
          // Ignore frequent scan errors
        }
      );
    }

    return () => {
      if (scanner) {
        scanner.clear().catch(console.error);
      }
    };
  }, [showScanner]);

  const handleCheckIn = async (eventId: string) => {
    if (!currentUser || !clubId) return;
    try {
      // Create or update participant document for this event
      const participantRef = doc(db, 'EVENTS', eventId, 'PARTICIPANTS', currentUser.uid);
      await setDoc(participantRef, {
        uid: currentUser.uid,
        name: currentUser.displayName || currentUser.email,
        registeredAt: Timestamp.now(),
        attended: true,
        checkInMethod: 'user_qr_scan'
      }, { merge: true });
    } catch (error) {
      console.error("Error during check-in:", error);
    }
  };

  if (loading) return <div style={{ padding: '40px', color: 'var(--text-tertiary)' }}>Loading your dashboard...</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      
      {/* Hero Welcome Section */}
      <motion.div 
        whileHover={{ scale: 1.01 }}
        style={{ 
          background: 'var(--gradient-primary)', 
          borderRadius: '24px', 
          padding: '48px', 
          color: 'white', 
          marginBottom: '32px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 20px 40px rgba(197, 26, 74, 0.2)'
        }}
      >
        <div style={{ position: 'absolute', right: '-10%', top: '-20%', opacity: 0.1, transform: 'scale(2)' }}>
          <Globe size={300} />
        </div>
        <div style={{ position: 'relative', zIndex: 10, maxWidth: '600px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', letterSpacing: '-1px' }}>Welcome back, {currentUser?.displayName || currentUser?.email?.split('@')[0]}!</h1>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.6, opacity: 0.9, marginBottom: '32px' }}>
            As a Rotaractor, you are part of a global movement of young leaders driving positive change in communities worldwide. Ready to make an impact today?
          </p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} 
              onClick={() => setShowScanner(true)}
              className="btn" 
              style={{ backgroundColor: 'white', color: 'var(--color-cranberry)', border: 'none', padding: '12px 24px', fontWeight: 600, display: 'flex', alignItems: 'center' }}
            >
              <Camera size={18} style={{ marginRight: '8px' }} /> Scan to Check-in
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} 
              onClick={() => setShowTaskModal(true)} 
              className="btn" 
              style={{ backgroundColor: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '12px 24px', display: 'flex', alignItems: 'center' }}
            >
              <Plus size={18} style={{ marginRight: '8px' }} /> Log Activity
            </motion.button>
          </div>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
            <h2 style={{ fontSize: '1.5rem' }}>Upcoming Events</h2>
            <span style={{ color: 'var(--color-cranberry)', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>See All <ChevronRight size={16} /></span>
          </div>

          <div style={{ display: 'grid', gap: '16px' }}>
            {upcomingEvents.length === 0 ? (
              <div className="card" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-tertiary)' }}>No upcoming events currently.</div>
            ) : (
              upcomingEvents.map((evt, idx) => (
                <motion.div 
                  key={evt.id} 
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -4, boxShadow: 'var(--shadow-lg)' }}
                  className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', borderLeft: '4px solid var(--color-gold)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ width: '64px', height: '64px', backgroundColor: 'var(--bg-secondary)', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-cranberry)', fontWeight: 700, textTransform: 'uppercase' }}>{evt.date?.toDate ? evt.date.toDate().toLocaleString('default', { month: 'short' }) : 'DATE'}</span>
                      <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>{evt.date?.toDate ? evt.date.toDate().getDate() : '??'}</span>
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.2rem', margin: '0 0 8px 0' }}>{evt.title}</h3>
                      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Calendar size={14} /> {evt.category} • {evt.location}
                      </p>
                    </div>
                  </div>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    RSVP <ChevronRight size={16} />
                  </motion.button>
                </motion.div>
              ))
            )}
          </div>

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><Heart size={20} color="var(--color-cranberry)"/> Why Rotaract?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '16px' }}>
              Rotaract brings together people ages 18 and older to exchange ideas with leaders in the community, develop leadership and professional skills, and have fun through service.
            </p>
            <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <Award size={20} color="var(--color-gold)" />
                <h4 style={{ margin: 0 }}>Service Above Self</h4>
              </div>
              <p style={{ margin: 0, color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>Your efforts directly impact your community and build your personal portfolio.</p>
            </div>
          </div>

        </div>
      </div>

      {/* QR SCANNER MODAL */}
      <AnimatePresence>
        {showScanner && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 110, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="card" style={{ width: '100%', maxWidth: '500px', padding: '24px', position: 'relative' }}>
              <button onClick={() => setShowScanner(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', zIndex: 120 }}>
                <X size={24} />
              </button>
              
              <h2 style={{ fontSize: '1.5rem', marginBottom: '8px', textAlign: 'center' }}>Scan Event QR</h2>
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '24px' }}>Point your camera at the QR code presented by the event organizer.</p>
              
              <div style={{ borderRadius: '16px', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)', minHeight: '300px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div id="reader" style={{ width: '100%' }}></div>
              </div>
              
              {scanResult && (
                <div style={{ marginTop: '24px', padding: '16px', backgroundColor: scanResult.includes('Invalid') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: scanResult.includes('Invalid') ? 'var(--color-danger)' : 'var(--color-emerald)', borderRadius: '12px', textAlign: 'center', fontWeight: 600 }}>
                  {scanResult}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QUICK LOG MODAL */}
      <AnimatePresence>
        {showTaskModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="card" style={{ maxWidth: '500px', width: '100%', padding: '32px' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Log Activity</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Submit your club contribution to earn XP.</p>
              
              <textarea 
                className="input-field" 
                value={newActivityDesc} 
                onChange={e => setNewActivityDesc(e.target.value)} 
                placeholder="What did you accomplish?" 
                style={{ minHeight: '100px', resize: 'vertical', marginBottom: '24px' }} 
              />
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={submitActivity}>Submit</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};

export default MemberDashboard;
