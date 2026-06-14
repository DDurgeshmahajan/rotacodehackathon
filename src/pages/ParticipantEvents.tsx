import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ArrowRight, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';

const ParticipantEvents = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(currentUser => {
      if (!currentUser) {
        navigate('/login');
      } else {
        setUser(currentUser);
      }
    });
    return () => unsub();
  }, [navigate]);

  useEffect(() => {
    const fetchGlobalEvents = async () => {
      try {
        const q = query(collection(db, 'EVENTS'), where('status', '==', 'upcoming'));
        const snap = await getDocs(q);
        const fetched: any[] = [];
        snap.forEach(d => fetched.push({ id: d.id, ...d.data() }));
        // Sort by date roughly
        fetched.sort((a, b) => {
          if (!a.date?.toDate || !b.date?.toDate) return 0;
          return a.date.toDate().getTime() - b.date.toDate().getTime();
        });
        setEvents(fetched);
      } catch (err) {
        console.error("Failed to fetch events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGlobalEvents();
  }, []);

  const handleRSVP = async (eventId: string, clubId: string) => {
    if (!user) return;
    try {
      const participantRef = doc(db, 'EVENTS', eventId, 'PARTICIPANTS', user.uid);
      const participantDoc = await getDoc(participantRef);
      if (participantDoc.exists()) {
        alert("You are already registered for this event!");
        return;
      }

      await setDoc(participantRef, {
        uid: user.uid,
        name: user.displayName || user.email,
        email: user.email,
        registeredAt: new Date().toISOString(),
        attended: false,
        clubId: clubId
      });
      alert("Successfully registered for the event!");
    } catch (err) {
      console.error("Error RSVPing:", err);
      alert("Failed to register. Please try again.");
    }
  };

  const handleSignOut = () => {
    signOut(auth);
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Top Navbar */}
      <nav style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', background: 'var(--gradient-primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white' }}>RC</div>
          <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>Public Events Hub</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{user?.displayName || user?.email}</span>
          <button onClick={handleSignOut} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container" style={{ padding: '40px 20px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Discover Upcoming Events</h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
            Browse and register for community service, professional development, and networking events hosted by Rotaract clubs.
          </p>
        </motion.div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid var(--border-light)', borderTopColor: 'var(--color-cranberry)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : events.length === 0 ? (
          <div className="card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Calendar size={64} style={{ margin: '0 auto 24px', opacity: 0.5 }} />
            <h2 style={{ marginBottom: '8px' }}>No Upcoming Events</h2>
            <p>Check back later for new opportunities to volunteer and connect.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '32px' }}>
            {events.map((evt, idx) => (
              <motion.div 
                key={evt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -5, boxShadow: 'var(--shadow-lg)' }}
                className="card"
                style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ height: '160px', backgroundColor: 'var(--color-navy)', position: 'relative', padding: '24px', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                  <div style={{ position: 'absolute', top: '16px', right: '16px', backgroundColor: 'var(--color-cranberry)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>
                    {evt.category || 'General'}
                  </div>
                  <h3 style={{ fontSize: '1.5rem', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>{evt.title}</h3>
                </div>
                
                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                    <div style={{ width: '40px', height: '40px', backgroundColor: 'rgba(197,26,74,0.1)', color: 'var(--color-cranberry)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Calendar size={20} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {evt.date?.toDate ? evt.date.toDate().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : 'TBA'}
                      </p>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                    <div style={{ width: '40px', height: '40px', backgroundColor: 'rgba(247,181,0,0.1)', color: 'var(--color-gold-dark)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>{evt.location}</p>
                    </div>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: '8px', flex: 1 }}>
                    {evt.description || 'No description provided for this event.'}
                  </p>

                  <button onClick={() => handleRSVP(evt.id, evt.clubId)} className="btn btn-primary" style={{ width: '100%', marginTop: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    RSVP Now <ArrowRight size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ParticipantEvents;
