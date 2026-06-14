import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, doc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { Calendar, Users, MapPin, Plus, CheckCircle, ArrowRight, Activity, X, QrCode, Edit3, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'react-qr-code';
import EventAnalyticsModal from '../components/EventAnalyticsModal';

interface TimelineItem {
  time: string;
  activity: string;
}

interface Event {
  id: string;
  title: string;
  description: string;
  clubId: string;
  clubName: string;
  category: string;
  location: string;
  date: any; // Timestamp
  timeline: TimelineItem[];
  status: 'upcoming' | 'completed';
}

interface Participant {
  uid: string;
  name: string;
  registeredAt: any;
  attended: boolean;
  checkInMethod?: string;
}

const Events = ({ clubId }: { clubId: string | null }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState<Event | null>(null);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState<Event | null>(null);

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Participants State
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  // New Event Form State
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    category: 'Community Service',
    location: '',
    dateString: '',
  });
  const [timeline, setTimeline] = useState<TimelineItem[]>([{ time: '10:00 AM', activity: 'Registration' }]);

  useEffect(() => {
    fetchEvents();
  }, [clubId]);

  const fetchEvents = async () => {
    if (!clubId) return;
    try {
      const q = query(collection(db, 'EVENTS'), where('clubId', '==', clubId));
      const querySnapshot = await getDocs(q);
      const fetchedEvents: Event[] = [];
      querySnapshot.forEach((doc) => {
        fetchedEvents.push({ id: doc.id, ...doc.data() } as Event);
      });
      setEvents(fetchedEvents);
    } catch (err) {
      console.error("Error fetching events:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEvent = async () => {
    if (!clubId || !newEvent.title || !newEvent.dateString) return;
    try {
      // Get club name (optional optimization, we fetch it from CLUBS)
      const clubDoc = await getDocs(query(collection(db, 'CLUBS'), where('__name__', '==', clubId)));
      const clubName = clubDoc.docs[0]?.data()?.name || 'Unknown Club';

      const eventData = {
        title: newEvent.title,
        description: newEvent.description,
        clubId: clubId,
        clubName: clubName,
        category: newEvent.category,
        location: newEvent.location,
        date: Timestamp.fromDate(new Date(newEvent.dateString)),
        timeline: timeline,
        status: 'upcoming'
      };

      const docRef = await addDoc(collection(db, 'EVENTS'), eventData);
      setEvents([...events, { id: docRef.id, ...eventData } as Event]);
      setShowAddModal(false);

      // Reset form
      setNewEvent({ title: '', description: '', category: 'Community Service', location: '', dateString: '' });
      setTimeline([{ time: '10:00 AM', activity: 'Registration' }]);
    } catch (error) {
      console.error("Failed to create event:", error);
      alert("Error creating event");
    }
  };

  const handleOpenAnalytics = async (event: Event) => {
    setSelectedEventId(event.id);
    await fetchParticipants(event.id);
    setShowAnalyticsModal(event);
  };

  const fetchParticipants = async (eventId: string) => {
    setLoadingParticipants(true);
    setParticipants([]);
    try {
      const pQuery = query(collection(db, 'EVENTS', eventId, 'PARTICIPANTS'));
      const pSnapshot = await getDocs(pQuery);
      const fetched: Participant[] = [];
      pSnapshot.forEach(doc => fetched.push({ uid: doc.id, ...doc.data() } as Participant));
      setParticipants(fetched);
    } catch (error) {
      console.error("Error fetching participants:", error);
    } finally {
      setLoadingParticipants(false);
    }
  };

  const handleUpdateEvent = async () => {
    if (!showEditModal) return;
    try {
      const eventRef = doc(db, 'EVENTS', showEditModal.id);

      const updateData = {
        title: showEditModal.title,
        description: showEditModal.description,
        category: showEditModal.category,
        location: showEditModal.location,
        timeline: showEditModal.timeline,
        status: showEditModal.status
      };
      // Only update date if changed (if dateString exists)
      if ((showEditModal as any).dateString) {
        (updateData as any).date = Timestamp.fromDate(new Date((showEditModal as any).dateString));
      }

      await updateDoc(eventRef, updateData);

      setEvents(events.map(e => e.id === showEditModal.id ? { ...e, ...updateData, date: (updateData as any).date || e.date } : e));
      setShowEditModal(null);
    } catch (error) {
      console.error("Failed to update event:", error);
      alert("Error updating event");
    }
  };

  const openParticipantsModal = async (eventId: string) => {
    setSelectedEventId(eventId);
    await fetchParticipants(eventId);
  };

  const handleManualCheckIn = async (participantUid: string) => {
    if (!selectedEventId) return;
    try {
      await updateDoc(doc(db, 'EVENTS', selectedEventId, 'PARTICIPANTS', participantUid), {
        attended: true,
        checkInMethod: 'manual'
      });

      // Update local UI state
      setParticipants(prev => prev.map(p => p.uid === participantUid ? { ...p, attended: true, checkInMethod: 'manual' } : p));
    } catch (error) {
      console.error("Manual check-in failed:", error);
    }
  };

  // Render Date Helper
  const formatDate = (ts: any) => {
    if (!ts) return '';
    if (ts.toDate) return ts.toDate().toLocaleDateString();
    return new Date(ts).toLocaleDateString();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Events & Check-ins</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage upcoming events and track participant attendance.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} style={{ marginRight: '8px' }} /> Create Event
        </button>
      </div>

      {loading ? (
        <p>Loading events...</p>
      ) : events.length === 0 ? (
        <div className="card" style={{ padding: '60px', textAlign: 'center' }}>
          <Calendar size={48} color="var(--text-tertiary)" style={{ margin: '0 auto 16px' }} />
          <h3>No events found</h3>
          <p style={{ color: 'var(--text-secondary)' }}>You haven't created any events yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
          {events.map((event, idx) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -5, scale: 1.02, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
              className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ fontSize: '0.8rem', padding: '4px 12px', backgroundColor: event.status === 'upcoming' ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-tertiary)', color: event.status === 'upcoming' ? 'var(--color-emerald)' : 'var(--text-secondary)', borderRadius: '20px', fontWeight: 600, textTransform: 'uppercase' }}>
                    {event.status}
                  </span>
                  <span style={{ fontSize: '0.8rem', padding: '4px 12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '20px', color: 'var(--text-secondary)' }}>
                    {event.category}
                  </span>
                </div>
                <button
                  onClick={() => setShowEditModal(event)}
                  className="btn"
                  style={{ padding: '6px', backgroundColor: 'transparent', color: 'var(--text-tertiary)', border: '1px solid var(--border-light)' }}
                  title="Edit Event"
                >
                  <Edit3 size={16} />
                </button>
              </div>

              <h3 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>{event.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '24px', flex: 1 }}>{event.description}</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px', fontSize: '0.9rem', color: 'var(--text-tertiary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Calendar size={16} /> {formatDate(event.date)}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={16} /> {event.location}</div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <motion.button
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => openParticipantsModal(event.id)}
                  className="btn btn-outline"
                  style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                >
                  <Users size={16} /> Attendance
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => handleOpenAnalytics(event)}
                  className="btn btn-outline"
                  style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                >
                  <Activity size={16} /> Analytics
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setShowQrModal(event.id)}
                  className="btn btn-primary"
                  style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '10px 16px' }}
                >
                  <QrCode size={16} /> Show QR
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* CREATE EVENT MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="card" style={{ maxWidth: '600px', width: '100%', padding: '32px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.5rem' }}>Create New Event</h2>
                <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}><X size={24} /></button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Event Title</label>
                  <input type="text" className="input-field" value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} placeholder="e.g. Annual Blood Drive" />
                </div>

                <div>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Description</label>
                  <textarea className="input-field" value={newEvent.description} onChange={e => setNewEvent({ ...newEvent, description: e.target.value })} placeholder="Event details..." style={{ minHeight: '80px', resize: 'vertical' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Category</label>
                    <select className="input-field" value={newEvent.category} onChange={e => setNewEvent({ ...newEvent, category: e.target.value })}>
                      <option>Community Service</option>
                      <option>Professional Development</option>
                      <option>Club Service</option>
                      <option>International Service</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Date</label>
                    <input type="date" className="input-field" value={newEvent.dateString} onChange={e => setNewEvent({ ...newEvent, dateString: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Location</label>
                  <input type="text" className="input-field" value={newEvent.location} onChange={e => setNewEvent({ ...newEvent, location: e.target.value })} placeholder="e.g. City Hospital" />
                </div>

                <div style={{ marginTop: '16px', padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px' }}>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '16px', display: 'block', fontWeight: 600 }}>Timeline</label>
                  {timeline.map((item, index) => (
                    <div key={index} style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                      <input type="text" className="input-field" value={item.time} onChange={e => { const newT = [...timeline]; newT[index].time = e.target.value; setTimeline(newT); }} placeholder="e.g. 10:00 AM" style={{ width: '120px', margin: 0 }} />
                      <input type="text" className="input-field" value={item.activity} onChange={e => { const newT = [...timeline]; newT[index].activity = e.target.value; setTimeline(newT); }} placeholder="Activity" style={{ flex: 1, margin: 0 }} />
                    </div>
                  ))}
                  <button type="button" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '8px 12px' }} onClick={() => setTimeline([...timeline, { time: '', activity: '' }])}>+ Add Timeline Item</button>
                </div>

                <button className="btn btn-primary" style={{ marginTop: '16px', padding: '14px' }} onClick={handleAddEvent}>
                  Publish Event
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PARTICIPANTS MODAL */}
      <AnimatePresence>
        {selectedEventId && !showAnalyticsModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--bg-primary)', height: '100%', padding: '32px', borderLeft: '1px solid var(--border-light)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '12px' }}><Users size={24} color="var(--color-cranberry)" /> Attendance Tracker</h2>
                <button onClick={() => setSelectedEventId(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}><X size={24} /></button>
              </div>

              {loadingParticipants ? (
                <p>Loading participants...</p>
              ) : participants.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                  No participants have RSVP'd yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {participants.map(p => (
                    <div key={p.uid} style={{ padding: '16px', border: '1px solid var(--border-light)', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ margin: '0 0 4px 0' }}>{p.name}</h4>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
                          Status: <span style={{ color: p.attended ? 'var(--color-emerald)' : 'var(--color-gold)', fontWeight: 600 }}>{p.attended ? 'Attended' : 'Registered'}</span>
                          {p.checkInMethod && ` • via ${p.checkInMethod}`}
                        </p>
                      </div>

                      {!p.attended ? (
                        <button
                          onClick={() => handleManualCheckIn(p.uid)}
                          style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--color-cranberry)', color: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}
                        >
                          Manual Check-in
                        </button>
                      ) : (
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <CheckCircle size={20} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT EVENT MODAL */}
      <AnimatePresence>
        {showEditModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="card" style={{ maxWidth: '600px', width: '100%', padding: '32px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}><Edit3 size={24} color="var(--color-cranberry)" /> Edit Event</h2>
                <button onClick={() => setShowEditModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}><X size={24} /></button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Event Title</label>
                  <input type="text" className="input-field" value={showEditModal.title} onChange={e => setShowEditModal({ ...showEditModal, title: e.target.value })} />
                </div>

                <div>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Description</label>
                  <textarea className="input-field" value={showEditModal.description} onChange={e => setShowEditModal({ ...showEditModal, description: e.target.value })} style={{ minHeight: '80px', resize: 'vertical' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                  <div>
                    <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Category</label>
                    <select className="input-field" value={showEditModal.category} onChange={e => setShowEditModal({ ...showEditModal, category: e.target.value })}>
                      <option>Community Service</option>
                      <option>Professional Development</option>
                      <option>Club Service</option>
                      <option>International Service</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Status</label>
                    <select className="input-field" value={showEditModal.status} onChange={e => setShowEditModal({ ...showEditModal, status: e.target.value as 'upcoming' | 'completed' })}>
                      <option value="upcoming">Upcoming</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Date</label>
                    <input type="date" className="input-field" value={(showEditModal as any).dateString || ''} onChange={e => setShowEditModal({ ...showEditModal, dateString: e.target.value } as any)} />
                  </div>
                </div>

                <div>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '8px', display: 'block', fontWeight: 600 }}>Location</label>
                  <input type="text" className="input-field" value={showEditModal.location} onChange={e => setShowEditModal({ ...showEditModal, location: e.target.value })} />
                </div>

                <div style={{ marginTop: '16px', padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px' }}>
                  <label className="input-field" style={{ border: 'none', padding: 0, marginBottom: '16px', display: 'block', fontWeight: 600 }}>Timeline</label>
                  {showEditModal.timeline?.map((item, index) => (
                    <div key={index} style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                      <input type="text" className="input-field" value={item.time} onChange={e => { const newT = [...showEditModal.timeline]; newT[index].time = e.target.value; setShowEditModal({ ...showEditModal, timeline: newT }); }} style={{ width: '120px', margin: 0 }} />
                      <input type="text" className="input-field" value={item.activity} onChange={e => { const newT = [...showEditModal.timeline]; newT[index].activity = e.target.value; setShowEditModal({ ...showEditModal, timeline: newT }); }} style={{ flex: 1, margin: 0 }} />
                    </div>
                  ))}
                  <button type="button" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '8px 12px' }} onClick={() => setShowEditModal({ ...showEditModal, timeline: [...(showEditModal.timeline || []), { time: '', activity: '' }] })}>+ Add Timeline Item</button>
                </div>

                <button className="btn btn-primary" style={{ marginTop: '16px', padding: '14px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }} onClick={handleUpdateEvent}>
                  <Save size={18} /> Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR CODE MODAL */}
      <AnimatePresence>
        {showQrModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 110, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="card" style={{ padding: '48px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              <button onClick={() => setShowQrModal(null)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}><X size={24} /></button>

              <h2 style={{ fontSize: '1.8rem', marginBottom: '8px', color: 'var(--text-primary)' }}>Event Check-in</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Members can scan this code with the RotaractEvent mobile app.</p>

              <div style={{ padding: '24px', backgroundColor: 'white', borderRadius: '24px', boxShadow: 'var(--shadow-lg)' }}>
                <QRCode value={`checkin:${showQrModal}`} size={256} fgColor="#0F172A" />
              </div>

              <div style={{ marginTop: '32px', backgroundColor: 'var(--bg-secondary)', padding: '12px 24px', borderRadius: '12px', color: 'var(--text-tertiary)', fontSize: '0.9rem', fontFamily: 'monospace' }}>
                ID: {showQrModal}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <EventAnalyticsModal
        isOpen={!!showAnalyticsModal}
        onClose={() => setShowAnalyticsModal(null)}
        event={showAnalyticsModal}
        participants={participants}
      />

    </motion.div>
  );
};

export default Events;
