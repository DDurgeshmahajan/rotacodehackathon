import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, setDoc, doc } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { Shield, User, Star, Plus, MoreVertical, Award, Search, Filter, Check, X } from 'lucide-react';
import { motion } from 'framer-motion';

interface Member {
  id: string; // The uid
  uid: string;
  name: string;
  email: string;
  role: string;
  status: string;
  joinDate?: string;
  level?: number;
  xp?: number;
  attendance?: number;
  college?: string;
}

const Members = ({ clubId, currentUserRole: passedRole }: { clubId: string | null; currentUserRole?: string }) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'directory' | 'pending'>('directory');
  const [currentUserRole, setCurrentUserRole] = useState<string>(passedRole || 'member');

  useEffect(() => {
    if (passedRole) {
      setCurrentUserRole(passedRole);
    }
  }, [passedRole]);

  useEffect(() => {
    const fetchMembers = async () => {
      if (!clubId) return;
      try {
        const q = collection(db, 'CLUBS', clubId, 'MEMBERS');
        const querySnapshot = await getDocs(q);
        const fetchedMembers: Member[] = [];
        
        querySnapshot.forEach((doc) => {
          fetchedMembers.push({ id: doc.id, ...doc.data() } as Member);
        });
        
        setMembers(fetchedMembers);

        // Find current user's role
        const currentUser = auth.currentUser;
        if (currentUser) {
          const myDoc = fetchedMembers.find(m => m.uid === currentUser.uid || m.id === currentUser.uid);
          if (myDoc) setCurrentUserRole(myDoc.role);
        }

      } catch (err) {
        console.error("Error fetching members:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, [clubId]);

  const handleApproveMember = async (memberId: string) => {
    if (!clubId) return;
    try {
      await setDoc(doc(db, 'CLUBS', clubId, 'MEMBERS', memberId), { status: 'active' }, { merge: true });
      setMembers(members.map(m => m.id === memberId ? { ...m, status: 'active' } : m));
    } catch (err) {
      console.error("Error approving member:", err);
    }
  };

  const handleRejectMember = async (memberId: string) => {
    // In a real app we might delete the document, but for now we can just set status to rejected
    if (!clubId) return;
    try {
      await setDoc(doc(db, 'CLUBS', clubId, 'MEMBERS', memberId), { status: 'rejected' }, { merge: true });
      setMembers(members.filter(m => m.id !== memberId));
    } catch (err) {
      console.error("Error rejecting member:", err);
    }
  };

  const activeMembers = members.filter(m => m.status === 'active');
  const pendingMembers = members.filter(m => m.status === 'pending');
  const canManageMembers = currentUserRole === 'admin' || currentUserRole === 'secretary';

  const getRoleBadge = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin':
      case 'president':
        return <span style={{ backgroundColor: 'rgba(197, 26, 74, 0.1)', color: 'var(--color-cranberry)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Star size={14}/> Admin</span>;
      case 'secretary':
      case 'director':
        return <span style={{ backgroundColor: 'rgba(247, 181, 0, 0.1)', color: 'var(--color-gold-dark)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Shield size={14}/> {role}</span>;
      default:
        return <span style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}><User size={14}/> Member</span>;
    }
  };

  const getLevelName = (level?: number) => {
    const names = ["", "Rotaractor", "Contributor", "Leader", "Changemaker", "Impact Creator"];
    return names[level || 1] || "Legend";
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Member Directory</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage profiles, track engagement, and verify new members.</p>
        </div>
        
        {/* Only admins/secretaries see tabs */}
        {canManageMembers && (
          <div style={{ display: 'flex', backgroundColor: 'var(--bg-secondary)', padding: '4px', borderRadius: '12px' }}>
            <button 
              onClick={() => setActiveTab('directory')}
              style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, transition: '0.2s', backgroundColor: activeTab === 'directory' ? 'var(--color-white)' : 'transparent', color: activeTab === 'directory' ? 'var(--color-navy)' : 'var(--text-secondary)', boxShadow: activeTab === 'directory' ? 'var(--shadow-sm)' : 'none' }}
            >
              Active Members
            </button>
            <button 
              onClick={() => setActiveTab('pending')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, transition: '0.2s', backgroundColor: activeTab === 'pending' ? 'var(--color-white)' : 'transparent', color: activeTab === 'pending' ? 'var(--color-navy)' : 'var(--text-secondary)', boxShadow: activeTab === 'pending' ? 'var(--shadow-sm)' : 'none' }}
            >
              Pending Requests
              {pendingMembers.length > 0 && (
                <span style={{ backgroundColor: 'var(--color-danger)', color: 'white', padding: '2px 6px', borderRadius: '12px', fontSize: '0.75rem' }}>{pendingMembers.length}</span>
              )}
            </button>
          </div>
        )}
      </div>

      {activeTab === 'directory' && (
        <>
          <div className="card" style={{ padding: '24px', marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
              <input type="text" placeholder="Search by name or email..." style={{ width: '100%', padding: '12px 16px 12px 48px', borderRadius: '12px', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-primary)', outline: 'none' }} />
            </div>
            <button className="btn btn-outline" style={{ padding: '12px 20px', display: 'flex', gap: '8px' }}>
              <Filter size={18} /> Filters
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
            {loading ? (
              <div className="skeleton" style={{ height: '200px', width: '100%' }}></div>
            ) : activeMembers.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No active members found.</p>
            ) : activeMembers.map((member, i) => (
              <motion.div 
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card" 
                style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}
              >
                {member.level && member.level >= 4 && (
                  <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: 'linear-gradient(135deg, var(--color-gold) 0%, transparent 50%)', opacity: 0.2, borderTopRightRadius: '20px' }}></div>
                )}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--color-navy)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700 }}>
                      {member.name?.[0] || '?'}
                    </div>
                    <div>
                      <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem' }}>{member.name}</h3>
                      <p style={{ margin: 0, color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>{member.email}</p>
                    </div>
                  </div>
                  {currentUserRole === 'admin' && (
                    <button style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}><MoreVertical size={20}/></button>
                  )}
                </div>

                <div style={{ marginBottom: '24px' }}>
                  {getRoleBadge(member.role)}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}><Award size={16} color="var(--color-gold)"/> Lvl {member.level || 1} {getLevelName(member.level)}</span>
                    <span style={{ fontWeight: 600, color: 'var(--color-cranberry)' }}>{member.xp || 0} XP</span>
                  </div>
                  
                  <div style={{ height: '6px', width: '100%', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${((member.xp || 0) % 1000) / 10}%`, background: 'var(--gradient-primary)', borderRadius: '3px' }}></div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem', marginTop: '8px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Attendance Rate</span>
                    <span style={{ fontWeight: 600, color: (member.attendance || 0) > 80 ? 'var(--color-emerald)' : 'var(--text-primary)' }}>{member.attendance || 0}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'pending' && canManageMembers && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {pendingMembers.length === 0 ? (
            <div className="card" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <Shield size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
              <h3>No Pending Requests</h3>
              <p>All membership requests have been processed.</p>
            </div>
          ) : (
            pendingMembers.map((member) => (
              <div key={member.id} className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                    {member.name?.[0]}
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem' }}>{member.name}</h4>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {member.email} {member.college ? `• ${member.college}` : ''}
                    </p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={() => handleRejectMember(member.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.3)', backgroundColor: 'transparent', color: 'var(--color-danger)', cursor: 'pointer', fontWeight: 600 }}
                  >
                    <X size={18} /> Reject
                  </button>
                  <button 
                    onClick={() => handleApproveMember(member.id)}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px' }}
                  >
                    <Check size={18} /> Approve
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

    </motion.div>
  );
};

export default Members;
