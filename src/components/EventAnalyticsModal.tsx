import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BarChart3, Users, CheckCircle, Clock, Target, TrendingUp, Award } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

interface EventAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: any;
  participants: any[];
}

const EventAnalyticsModal = ({ isOpen, onClose, event, participants }: EventAnalyticsModalProps) => {
  if (!isOpen || !event) return null;

  const totalRegistrations = participants.length;
  const actualAttendance = participants.filter(p => p.attended).length;
  const attendanceRate = totalRegistrations > 0 ? Math.round((actualAttendance / totalRegistrations) * 100) : 0;
  
  // Simulated Volunteer Hours (3 hours per attended participant)
  const volunteerHours = actualAttendance * 3;
  
  // Engagement Score based on attendance rate and total turnout
  const engagementScore = Math.min(100, Math.round((attendanceRate * 0.7) + (Math.min(actualAttendance, 100) * 0.3)));

  const mockTimelineData = [
    { time: 'T-7 Days', registrations: Math.floor(totalRegistrations * 0.2) },
    { time: 'T-5 Days', registrations: Math.floor(totalRegistrations * 0.4) },
    { time: 'T-3 Days', registrations: Math.floor(totalRegistrations * 0.7) },
    { time: 'T-1 Day', registrations: Math.floor(totalRegistrations * 0.9) },
    { time: 'Event Day', registrations: totalRegistrations }
  ];

  const mockParticipationData = [
    { name: 'Rotaract Members', count: Math.floor(totalRegistrations * 0.6) },
    { name: 'Guests', count: Math.floor(totalRegistrations * 0.3) },
    { name: 'Alumni', count: Math.floor(totalRegistrations * 0.1) }
  ];

  return (
    <AnimatePresence>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="card"
          style={{ width: '100%', maxWidth: '1000px', maxHeight: '90vh', overflowY: 'auto', backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}
        >
          {/* Header */}
          <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-navy)', color: 'white', position: 'sticky', top: 0, zIndex: 10 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                <span style={{ backgroundColor: 'var(--color-cranberry)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>{event.category || 'General'}</span>
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>{event.date?.toDate ? event.date.toDate().toLocaleDateString() : 'TBA'}</span>
              </div>
              <h2 style={{ margin: 0, fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <BarChart3 size={28} color="var(--color-gold)" /> Event Analytics: {event.title}
              </h2>
            </div>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <X size={24} />
            </button>
          </div>

          <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', background: 'var(--gradient-primary)', color: 'white' }}>
                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '16px', borderRadius: '16px' }}><Users size={28} /></div>
                <div>
                  <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>Total Registrations</p>
                  <h3 style={{ margin: 0, fontSize: '2rem' }}>{totalRegistrations}</h3>
                </div>
              </div>
              
              <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid var(--border-light)' }}>
                <div style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--color-emerald)', padding: '16px', borderRadius: '16px' }}><CheckCircle size={28} /></div>
                <div>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Actual Attendance</p>
                  <h3 style={{ margin: 0, fontSize: '2rem', color: 'var(--text-primary)' }}>{actualAttendance}</h3>
                </div>
              </div>

              <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid var(--border-light)' }}>
                <div style={{ backgroundColor: 'rgba(247,181,0,0.1)', color: 'var(--color-gold-dark)', padding: '16px', borderRadius: '16px' }}><Target size={28} /></div>
                <div>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Attendance Rate</p>
                  <h3 style={{ margin: 0, fontSize: '2rem', color: 'var(--text-primary)' }}>{attendanceRate}%</h3>
                </div>
              </div>

              <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid var(--border-light)' }}>
                <div style={{ backgroundColor: 'rgba(59,130,246,0.1)', color: '#3B82F6', padding: '16px', borderRadius: '16px' }}><Clock size={28} /></div>
                <div>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Volunteer Hours</p>
                  <h3 style={{ margin: 0, fontSize: '2rem', color: 'var(--text-primary)' }}>{volunteerHours}</h3>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
              
              <div className="card" style={{ padding: '24px', border: '1px solid var(--border-light)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontSize: '1.2rem' }}>
                  <TrendingUp size={20} color="var(--color-cranberry)" /> Registration Trend
                </h3>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mockTimelineData}>
                      <defs>
                        <linearGradient id="colorRegs" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--color-cranberry)" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="var(--color-cranberry)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                      <XAxis dataKey="time" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <RechartsTooltip />
                      <Area type="monotone" dataKey="registrations" stroke="var(--color-cranberry)" strokeWidth={3} fillOpacity={1} fill="url(#colorRegs)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div className="card" style={{ padding: '24px', border: '1px solid var(--border-light)', flex: 1 }}>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontSize: '1.2rem' }}>
                    <Users size={20} color="var(--color-gold-dark)" /> Participation Breakdown
                  </h3>
                  <div style={{ height: '200px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={mockParticipationData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-light)" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={120} />
                        <RechartsTooltip cursor={{ fill: 'var(--bg-secondary)' }} />
                        <Bar dataKey="count" fill="var(--color-navy)" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card" style={{ padding: '24px', border: '1px solid var(--border-light)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem' }}>Engagement Score</h3>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Based on turnout and retention</p>
                  </div>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--color-cranberry)', border: '4px solid var(--color-gold)' }}>
                    {engagementScore}
                  </div>
                </div>
              </div>

            </div>

            {/* Top Contributors / Attendees */}
            <div className="card" style={{ padding: '24px', border: '1px solid var(--border-light)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '1.2rem' }}>
                <Award size={20} color="var(--color-emerald)" /> Verified Attendees ({actualAttendance})
              </h3>
              {actualAttendance === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px' }}>
                  No one has checked in yet. Admin can scan QR codes to mark attendance.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                  {participants.filter(p => p.attended).map((p) => (
                    <div key={p.uid} style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-navy)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {p.name[0].toUpperCase()}
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{p.name}</p>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-emerald)', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={10} /> Verified</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default EventAnalyticsModal;
