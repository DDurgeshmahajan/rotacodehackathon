import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, doc, setDoc, updateDoc, Timestamp, increment, getDoc } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CheckSquare, Clock, XCircle, AlertCircle, Award } from 'lucide-react';

interface Activity {
  id: string;
  clubId: string;
  memberUid: string;
  memberName: string;
  eventId?: string;
  description: string;
  status: 'pending' | 'verified' | 'rejected';
  points: number;
  submittedAt: any;
}

const Tasks = ({ clubId }: { clubId: string | null }) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newActivityDesc, setNewActivityDesc] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const fetchActivities = async () => {
      if (!clubId) return;
      try {
        const q = query(collection(db, 'ACTIVITIES'), where('clubId', '==', clubId));
        const snapshot = await getDocs(q);
        const fetched: Activity[] = [];
        snapshot.forEach(doc => fetched.push({ id: doc.id, ...doc.data() } as Activity));
        setActivities(fetched);
      } catch (error) {
        console.error("Error fetching activities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [clubId]);

  const handleAddActivity = async () => {
    if (!clubId || !currentUser || !newActivityDesc) return;
    try {
      const activityData = {
        clubId,
        memberUid: currentUser.uid,
        memberName: currentUser.displayName || currentUser.email || 'Member',
        description: newActivityDesc,
        status: 'pending',
        points: 0,
        submittedAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, 'ACTIVITIES'), activityData);
      setActivities([...activities, { id: docRef.id, ...activityData } as Activity]);
      setShowAddModal(false);
      setNewActivityDesc('');
    } catch (error) {
      console.error("Failed to add activity:", error);
    }
  };

  const handleVerify = async (activity: Activity) => {
    if (!clubId) return;
    try {
      const pointsToAward = 10;
      
      // 1. Update Activity
      await updateDoc(doc(db, 'ACTIVITIES', activity.id), {
        status: 'verified',
        points: pointsToAward
      });

      // 2. Add points to User in CLUBS/MEMBERS
      const memberRef = doc(db, 'CLUBS', clubId, 'MEMBERS', activity.memberUid);
      const memberDoc = await getDoc(memberRef);
      if (memberDoc.exists()) {
        await updateDoc(memberRef, {
          xp: increment(pointsToAward)
        });
      }

      // 3. Update CLUB_GOALS
      const now = new Date();
      // Format e.g., 08_2026
      const monthStr = `${(now.getMonth() + 1).toString().padStart(2, '0')}_${now.getFullYear()}`;
      const goalId = `${clubId}_${monthStr}`;
      const goalRef = doc(db, 'CLUB_GOALS', goalId);
      
      const goalDoc = await getDoc(goalRef);
      if (goalDoc.exists()) {
        await updateDoc(goalRef, {
          completedActivities: increment(1)
        });
      } else {
        // Create it if it doesn't exist
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        await setDoc(goalRef, {
          clubId,
          month: `${monthNames[now.getMonth()]} ${now.getFullYear()}`,
          targetActivities: 50, // Default target
          completedActivities: 1
        });
      }

      // Update UI
      setActivities(prev => prev.map(a => a.id === activity.id ? { ...a, status: 'verified', points: pointsToAward } : a));

    } catch (error) {
      console.error("Failed to verify activity:", error);
      alert("Error verifying activity.");
    }
  };

  const handleReject = async (activityId: string) => {
    try {
      await updateDoc(doc(db, 'ACTIVITIES', activityId), {
        status: 'rejected'
      });
      setActivities(prev => prev.map(a => a.id === activityId ? { ...a, status: 'rejected' } : a));
    } catch (error) {
      console.error("Failed to reject activity:", error);
    }
  };

  const renderColumn = (title: string, status: Activity['status']) => {
    const columnActivities = activities.filter(a => a.status === status);
    
    return (
      <div className="card" key={status} style={{ flex: 1, minWidth: '300px', backgroundColor: 'var(--bg-secondary)', padding: '20px', border: '1px dashed var(--border-light)', minHeight: '500px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {status === 'pending' && <Clock size={18} color="var(--color-gold)" />}
            {status === 'verified' && <CheckSquare size={18} color="var(--color-emerald)" />}
            {status === 'rejected' && <XCircle size={18} color="var(--color-danger)" />}
            {title}
            <span style={{ fontSize: '0.8rem', padding: '2px 8px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '12px', color: 'var(--text-secondary)' }}>{columnActivities.length}</span>
          </h3>
        </div>

        <AnimatePresence>
          {columnActivities.map((activity) => (
            <motion.div
              key={activity.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="card"
              style={{ padding: '16px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column' }}
            >
              <h4 style={{ margin: '0 0 12px 0', fontSize: '0.95rem', lineHeight: 1.4, color: 'var(--text-primary)' }}>{activity.description}</h4>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>Submitted by: <strong>{activity.memberName}</strong></p>
              
              {status === 'pending' && (
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button onClick={() => handleVerify(activity)} className="btn" style={{ flex: 1, padding: '8px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-emerald)', border: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px', fontSize: '0.85rem', fontWeight: 600 }}>
                    <CheckSquare size={14} /> Verify (+10 XP)
                  </button>
                  <button onClick={() => handleReject(activity.id)} className="btn" style={{ padding: '8px', backgroundColor: 'transparent', color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.3)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.85rem' }}>
                    <XCircle size={14} />
                  </button>
                </div>
              )}

              {status === 'verified' && (
                <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-emerald)', fontSize: '0.85rem', fontWeight: 600 }}>
                  <Award size={14} /> +{activity.points} XP Awarded
                </div>
              )}
            </motion.div>
          ))}
          {columnActivities.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.9rem', border: '1px dashed var(--border-light)', borderRadius: '12px' }}>
              No {status} activities.
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Task Board</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Log activities, verify member contributions, and award XP.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} style={{ marginRight: '8px' }} /> Log Activity
        </button>
      </div>

      <div style={{ display: 'flex', gap: '24px', overflowX: 'auto', paddingBottom: '20px' }}>
        {renderColumn("Pending Verification", "pending")}
        {renderColumn("Verified Activities", "verified")}
        {renderColumn("Rejected", "rejected")}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="card" style={{ maxWidth: '500px', width: '100%', padding: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.5rem' }}>Log Activity</h2>
                <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}><XCircle size={24} /></button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>What did you do?</label>
                  <textarea 
                    className="input-field" 
                    value={newActivityDesc} 
                    onChange={e => setNewActivityDesc(e.target.value)} 
                    placeholder="e.g. Designed social media posters for the upcoming blood drive..." 
                    style={{ minHeight: '100px', resize: 'vertical' }} 
                  />
                </div>

                <div style={{ backgroundColor: 'rgba(247, 181, 0, 0.1)', padding: '16px', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <AlertCircle size={20} color="var(--color-gold)" style={{ flexShrink: 0 }} />
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    Your activity will be reviewed by an Admin. Once verified, you will be awarded XP which contributes to the monthly Club Goals!
                  </p>
                </div>

                <button className="btn btn-primary" style={{ marginTop: '8px', padding: '14px' }} onClick={handleAddActivity}>
                  Submit for Verification
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Tasks;
