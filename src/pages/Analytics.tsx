import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AiSummaryView } from '../components/AiSummaryView';
import { Brain } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import {
  Download, TrendingUp, Users, Calendar, Award, Target, Activity,
  CheckCircle, Clock, Star, Zap, Heart, BarChart2, FileText, ArrowUp, ArrowDown
} from 'lucide-react';

// ─── DEMO DATA ──────────────────────────────────────────────────────────────

const monthlyActivities = [
  { month: 'Jan', target: 30, completed: 22, attendance: 68 },
  { month: 'Feb', target: 35, completed: 31, attendance: 74 },
  { month: 'Mar', target: 40, completed: 38, attendance: 79 },
  { month: 'Apr', target: 40, completed: 45, attendance: 83 },
  { month: 'May', target: 50, completed: 47, attendance: 81 },
  { month: 'Jun', target: 50, completed: 52, attendance: 88 },
];

const memberGrowth = [
  { month: 'Jan', members: 18, active: 12 },
  { month: 'Feb', members: 22, active: 17 },
  { month: 'Mar', members: 27, active: 21 },
  { month: 'Apr', members: 31, active: 26 },
  { month: 'May', members: 34, active: 29 },
  { month: 'Jun', members: 38, active: 34 },
];

const eventPerformance = [
  { name: 'Blood Drive', registrations: 120, attendance: 98, hours: 196 },
  { name: 'Career Fair', registrations: 80, attendance: 72, hours: 144 },
  { name: 'Tree Plantation', registrations: 60, attendance: 58, hours: 174 },
  { name: 'Health Camp', registrations: 95, attendance: 84, hours: 168 },
  { name: 'Youth Seminar', registrations: 55, attendance: 49, hours: 98 },
];

const projectBreakdown = [
  { name: 'Community Service', value: 38, color: '#C51A4A' },
  { name: 'Professional Dev.', value: 25, color: '#F7B500' },
  { name: 'Health & Wellness', value: 20, color: '#10B981' },
  { name: 'Environment', value: 17, color: '#3B82F6' },
];

const topMembers = [
  { name: 'Priya Sharma', xp: 1850, events: 18, hours: 54, badge: 'Global Changemaker' },
  { name: 'Arjun Mehta', xp: 1620, events: 15, hours: 45, badge: 'Community Leader' },
  { name: 'Sneha Patil', xp: 1410, events: 14, hours: 42, badge: 'Community Leader' },
  { name: 'Rohan Das', xp: 1280, events: 12, hours: 36, badge: 'Active Contributor' },
  { name: 'Kavya Nair', xp: 1150, events: 11, hours: 33, badge: 'Active Contributor' },
];

const kpis = [
  { label: 'Total Members', value: '38', change: '+4 this month', up: true, icon: <Users size={22} />, color: '#C51A4A' },
  { label: 'Events Conducted', value: '24', change: '+3 vs last quarter', up: true, icon: <Calendar size={22} />, color: '#F7B500' },
  { label: 'Volunteer Hours', value: '780h', change: '+120h vs last month', up: true, icon: <Clock size={22} />, color: '#10B981' },
  { label: 'Avg. Attendance', value: '82%', change: '+7% vs last month', up: true, icon: <CheckCircle size={22} />, color: '#3B82F6' },
  { label: 'Activities Verified', value: '235', change: '+52 this month', up: true, icon: <Activity size={22} />, color: '#8B5CF6' },
  { label: 'Club Health Score', value: '91/100', change: 'Excellent', up: true, icon: <Heart size={22} />, color: '#EF4444' },
];

// ─── REPORT TEMPLATE (Hidden, captured for PDF) ─────────────────────────────

const ReportTemplate = React.forwardRef<HTMLDivElement>((_, ref) => {
  const today = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div ref={ref} style={{
      width: '900px', backgroundColor: '#ffffff', fontFamily: "'Inter', sans-serif",
      color: '#0F172A', position: 'fixed', top: '-9999px', left: '-9999px', zIndex: -1
    }}>
      {/* Report Header */}
      <div style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 60%, #C51A4A 100%)', color: 'white', padding: '48px 56px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ width: '40px', height: '40px', backgroundColor: '#C51A4A', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1rem' }}>RC</div>
              <span style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.5px' }}>RotaractEvent</span>
            </div>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-1px' }}>Club Performance Report</h1>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.7)', fontSize: '1rem' }}>Comprehensive Analytics — January to June 2025</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>Generated On</p>
            <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem' }}>{today}</p>
            <div style={{ marginTop: '12px', backgroundColor: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.5)', padding: '6px 16px', borderRadius: '20px', fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>CONFIDENTIAL</div>
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div style={{ padding: '40px 56px', backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#C51A4A', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>Executive Summary</h2>
        <p style={{ margin: 0, color: '#475569', lineHeight: 1.8, fontSize: '0.95rem' }}>
          The Rotaract Club has demonstrated <strong>exceptional performance</strong> during this reporting period. Membership grew by <strong>111%</strong> (18→38), volunteer hours crossed <strong>780 hours</strong>, and the average event attendance rate improved to <strong>82%</strong>. The club's Health Score stands at an outstanding <strong>91/100</strong>, reflecting strong leadership, consistent member engagement, and high-quality project execution. June recorded the highest ever monthly activity completions at 52, surpassing the target of 50 for the first time.
        </p>
      </div>

      {/* KPI Grid */}
      <div style={{ padding: '40px 56px' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0F172A', marginBottom: '24px', textTransform: 'uppercase', letterSpacing: '1px' }}>Key Performance Indicators</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
          {kpis.map((k) => (
            <div key={k.label} style={{ backgroundColor: '#F8FAFC', borderRadius: '16px', padding: '24px', border: '1px solid #E2E8F0' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{k.label}</p>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '2rem', fontWeight: 800, color: k.color }}>{k.value}</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>↑ {k.change}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Activity Table */}
      <div style={{ padding: '0 56px 40px' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0F172A', marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '1px' }}>Monthly Activity Progress</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#0F172A', color: 'white' }}>
              {['Month', 'Target Activities', 'Completed', 'Achievement %', 'Attendance Rate', 'Status'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthlyActivities.map((row, i) => {
              const pct = Math.round((row.completed / row.target) * 100);
              return (
                <tr key={row.month} style={{ backgroundColor: i % 2 === 0 ? '#F8FAFC' : 'white', borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 700 }}>{row.month} 2025</td>
                  <td style={{ padding: '12px 16px' }}>{row.target}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: pct >= 100 ? '#10B981' : '#0F172A' }}>{row.completed}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ backgroundColor: pct >= 100 ? '#D1FAE5' : pct >= 80 ? '#FEF3C7' : '#FEE2E2', color: pct >= 100 ? '#065F46' : pct >= 80 ? '#92400E' : '#991B1B', padding: '2px 8px', borderRadius: '8px', fontWeight: 700, fontSize: '0.85rem' }}>{pct}%</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>{row.attendance}%</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ color: pct >= 100 ? '#10B981' : '#F59E0B', fontWeight: 700, fontSize: '0.85rem' }}>{pct >= 100 ? '✓ Exceeded' : '~ On Track'}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Top Contributors */}
      <div style={{ padding: '0 56px 40px', backgroundColor: '#F8FAFC' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0F172A', marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '1px', paddingTop: '40px' }}>Top Contributors</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#C51A4A', color: 'white' }}>
              {['Rank', 'Member Name', 'XP Points', 'Events Attended', 'Volunteer Hours', 'Badge'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topMembers.map((m, i) => (
              <tr key={m.name} style={{ backgroundColor: i === 0 ? '#FFF7ED' : i % 2 === 0 ? '#F8FAFC' : 'white', borderBottom: '1px solid #E2E8F0' }}>
                <td style={{ padding: '12px 16px', fontWeight: 800, color: i === 0 ? '#F7B500' : '#94A3B8', fontSize: '1.1rem' }}>#{i + 1}</td>
                <td style={{ padding: '12px 16px', fontWeight: 700 }}>{m.name}</td>
                <td style={{ padding: '12px 16px', fontWeight: 700, color: '#C51A4A' }}>{m.xp.toLocaleString()}</td>
                <td style={{ padding: '12px 16px' }}>{m.events}</td>
                <td style={{ padding: '12px 16px' }}>{m.hours}h</td>
                <td style={{ padding: '12px 16px', fontSize: '0.8rem', color: '#0F172A', fontWeight: 600 }}>{m.badge}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={{ padding: '24px 56px', backgroundColor: '#0F172A', color: 'rgba(255,255,255,0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem' }}>RotaractEvent — Club Intelligence Platform</span>
        <span style={{ fontSize: '0.85rem' }}>Generated on {today} • Confidential</span>
      </div>
    </div>
  );
});
ReportTemplate.displayName = 'ReportTemplate';

// ─── MAIN ANALYTICS COMPONENT ───────────────────────────────────────────────

const Analytics = ({ clubId }: { clubId: string | null }) => {
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'metrics' | 'ai-summary'>('metrics');
  const reportRef = useRef<HTMLDivElement>(null);

  const handleGenerateReport = () => {
    if (generatingReport) return;
    setReportGenerated(false);
    setGeneratingReport(true);
    // Simulate report compilation
    setTimeout(() => {
      setGeneratingReport(false);
      setReportGenerated(true);
    }, 2000);
  };

  const handleDownloadPDF = async () => {
    const el = reportRef.current;
    if (!el) return;

    try {
      const { default: html2canvas } = await import('html2canvas');
      const { default: jsPDF } = await import('jspdf');

      el.style.position = 'relative';
      el.style.top = '0';
      el.style.left = '0';
      el.style.zIndex = '9999';

      const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });

      el.style.position = 'fixed';
      el.style.top = '-9999px';
      el.style.left = '-9999px';
      el.style.zIndex = '-1';

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`RotaractEvent_Club_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('PDF generation failed. Please try again.');
    }
  };

  const cardStyle = {
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '20px',
    border: '1px solid var(--border-light)',
    padding: '24px',
    boxShadow: 'var(--shadow-sm)'
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

      {/* Hidden Report for PDF Capture */}
      <ReportTemplate ref={reportRef} />

      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '8px', letterSpacing: '-0.5px' }}>Analytics Hub</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Club performance intelligence & AI analysis</p>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', backgroundColor: 'var(--bg-secondary)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
            <button 
              onClick={() => setActiveTab('metrics')}
              style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, transition: '0.2s', backgroundColor: activeTab === 'metrics' ? 'var(--bg-primary)' : 'transparent', color: activeTab === 'metrics' ? 'var(--text-primary)' : 'var(--text-secondary)', boxShadow: activeTab === 'metrics' ? 'var(--shadow-sm)' : 'none' }}
            >
              Performance Metrics
            </button>
            <button 
              onClick={() => setActiveTab('ai-summary')}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, transition: '0.2s', backgroundColor: activeTab === 'ai-summary' ? 'var(--bg-primary)' : 'transparent', color: activeTab === 'ai-summary' ? 'var(--color-cranberry)' : 'var(--text-secondary)', boxShadow: activeTab === 'ai-summary' ? 'var(--shadow-sm)' : 'none' }}
            >
              <Brain size={14} /> AI Monthly Summary
            </button>
          </div>

          {activeTab === 'metrics' && (
            <motion.button
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 24px' }}
              onClick={handleGenerateReport}
            >
              <FileText size={18} /> Generate Report
            </motion.button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'metrics' ? (
          <motion.div
            key="metrics"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
              {kpis.map((kpi, i) => (
                <motion.div
                  key={kpi.label}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  whileHover={{ y: -4, boxShadow: 'var(--shadow-md)' }}
                  style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: '16px', transition: 'all 0.2s' }}
                >
                  <div style={{ width: '50px', height: '50px', borderRadius: '14px', backgroundColor: `${kpi.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: kpi.color, flexShrink: 0 }}>
                    {kpi.icon}
                  </div>
                  <div>
                    <p style={{ margin: '0 0 2px 0', fontSize: '0.78rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{kpi.label}</p>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '1.7rem', fontWeight: 800, color: kpi.color, lineHeight: 1 }}>{kpi.value}</h3>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: kpi.up ? 'var(--color-emerald)' : 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                      {kpi.up ? <ArrowUp size={12} /> : <ArrowDown size={12} />} {kpi.change}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Row 1: Monthly Activities + Member Growth */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>

              <motion.div whileHover={{ y: -2 }} style={cardStyle}>
                <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Target size={20} color="var(--color-gold)" /> Monthly Activity Goals
                </h3>
                <div style={{ height: '280px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyActivities} barGap={6}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)' }} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                      <Legend />
                      <Bar dataKey="target" name="Target" fill="var(--bg-tertiary)" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="completed" name="Completed" fill="var(--color-cranberry)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} style={cardStyle}>
                <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={20} color="var(--color-cranberry)" /> Member Growth Trend
                </h3>
                <div style={{ height: '280px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={memberGrowth}>
                      <defs>
                        <linearGradient id="gTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#C51A4A" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#C51A4A" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gActive" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)' }} />
                      <Legend />
                      <Area type="monotone" dataKey="members" name="Total Members" stroke="#C51A4A" strokeWidth={3} fillOpacity={1} fill="url(#gTotal)" />
                      <Area type="monotone" dataKey="active" name="Active Members" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#gActive)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Row 2: Event Performance + Project Breakdown + Attendance Trend */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>

              <motion.div whileHover={{ y: -2 }} style={cardStyle}>
                <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={20} color="#3B82F6" /> Event Performance Breakdown
                </h3>
                <div style={{ height: '280px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={eventPerformance} layout="vertical" barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-light)" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} width={110} />
                      <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)' }} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                      <Legend />
                      <Bar dataKey="registrations" name="Registrations" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                      <Bar dataKey="attendance" name="Attended" fill="#10B981" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} style={cardStyle}>
                <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BarChart2 size={20} color="#8B5CF6" /> Project Categories
                </h3>
                <div style={{ height: '200px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={projectBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                        {projectBreakdown.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '1px solid var(--border-light)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                  {projectBreakdown.map(p => (
                    <div key={p.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: p.color }} />
                        <span style={{ color: 'var(--text-secondary)' }}>{p.name}</span>
                      </div>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.value}%</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Attendance Trend */}
            <div style={{ marginBottom: '24px' }}>
              <motion.div whileHover={{ y: -2 }} style={cardStyle}>
                <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Zap size={20} color="var(--color-gold)" /> Attendance Rate Over Time
                </h3>
                <div style={{ height: '200px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyActivities}>
                      <defs>
                        <linearGradient id="attGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#C51A4A" />
                          <stop offset="100%" stopColor="#F7B500" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                      <YAxis domain={[60, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                      <RechartsTooltip formatter={(v) => [`${v}%`, 'Attendance']} contentStyle={{ borderRadius: '12px', border: '1px solid var(--border-light)' }} />
                      <Line type="monotone" dataKey="attendance" stroke="url(#attGrad)" strokeWidth={4} dot={{ fill: '#C51A4A', strokeWidth: 0, r: 5 }} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Top Contributors Table */}
            <div style={{ marginBottom: '32px' }}>
              <motion.div style={cardStyle}>
                <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Award size={20} color="var(--color-gold)" /> Top Contributors — Leaderboard
                </h3>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                        {['Rank', 'Member', 'XP Points', 'Events', 'Volunteer Hours', 'Badge'].map(h => (
                          <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.78rem', color: 'var(--text-tertiary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {topMembers.map((m, i) => (
                        <motion.tr
                          key={m.name}
                          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.06 }}
                          style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: i === 0 ? 'rgba(247,181,0,0.05)' : 'transparent' }}
                        >
                          <td style={{ padding: '16px', fontWeight: 800, color: i === 0 ? '#F7B500' : i === 1 ? '#94A3B8' : i === 2 ? '#CD7F32' : 'var(--text-tertiary)', fontSize: '1.1rem' }}>#{i + 1}</td>
                          <td style={{ padding: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-navy)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', flexShrink: 0 }}>
                                {m.name[0]}
                              </div>
                              <span style={{ fontWeight: 600 }}>{m.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: '16px', fontWeight: 700, color: 'var(--color-cranberry)', fontSize: '1.05rem' }}>{m.xp.toLocaleString()}</td>
                          <td style={{ padding: '16px' }}>{m.events}</td>
                          <td style={{ padding: '16px', fontWeight: 600 }}>{m.hours}h</td>
                          <td style={{ padding: '16px' }}>
                            <span style={{ backgroundColor: 'rgba(197,26,74,0.08)', color: 'var(--color-cranberry)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                              <Star size={10} style={{ marginRight: '4px', display: 'inline' }} />{m.badge}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </div>

            {/* Report Generator Panel */}
            <AnimatePresence>
              {(reportGenerated || generatingReport) && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
                  style={{ ...cardStyle, marginBottom: '32px', border: '1px solid var(--color-cranberry)', position: 'relative', overflow: 'hidden' }}
                >
                  <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '200px', height: '200px', background: 'var(--color-cranberry)', filter: 'blur(80px)', opacity: 0.08, borderRadius: '50%' }} />

                  {generatingReport && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}>
                        <FileText size={36} color="var(--color-cranberry)" />
                      </motion.div>
                      <div>
                        <h3 style={{ margin: '0 0 4px 0' }}>Compiling Performance Report...</h3>
                        <motion.p style={{ margin: 0, color: 'var(--text-secondary)' }} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                          Aggregating member data, events, attendance, and activities...
                        </motion.p>
                      </div>
                    </div>
                  )}

                  {reportGenerated && !generatingReport && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ width: '48px', height: '48px', backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--color-emerald)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <CheckCircle size={26} />
                          </div>
                          <div>
                            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.3rem' }}>Report Ready!</h3>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Your club performance report has been compiled successfully.</p>
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05, boxShadow: '0 8px 24px rgba(197,26,74,0.35)' }}
                          whileTap={{ scale: 0.97 }}
                          onClick={handleDownloadPDF}
                          className="btn btn-primary"
                          style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 28px', fontSize: '1rem', fontWeight: 700 }}
                        >
                          <Download size={20} /> Download PDF Report
                        </motion.button>
                      </div>

                      {/* Mini Report Preview */}
                      <div style={{ backgroundColor: 'var(--bg-primary)', borderRadius: '16px', padding: '28px', border: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid var(--border-light)' }}>
                          <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #0F172A, #C51A4A)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: 'white', fontSize: '0.8rem' }}>RC</div>
                          <div>
                            <h4 style={{ margin: 0, fontSize: '1.1rem' }}>RotaractEvent Club Performance Report</h4>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>January – June 2025 • {new Date().toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
                          {[
                            { label: 'Membership Growth', value: '+111%', sub: '18 → 38 members' },
                            { label: 'Total Volunteer Hours', value: '780h', sub: 'Across 24 events' },
                            { label: 'Club Health Score', value: '91/100', sub: 'Excellent rating' },
                          ].map(s => (
                            <div key={s.label} style={{ backgroundColor: 'var(--bg-secondary)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-light)', textAlign: 'center' }}>
                              <h4 style={{ margin: '0 0 4px 0', fontSize: '1.6rem', color: 'var(--color-cranberry)', fontWeight: 800 }}>{s.value}</h4>
                              <p style={{ margin: '0 0 2px 0', fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px' }}>{s.label}</p>
                              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{s.sub}</p>
                            </div>
                          ))}
                        </div>

                        <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '0.9rem', fontStyle: 'italic' }}>
                          "The club has demonstrated exceptional performance this period. Membership grew by 111%, volunteer hours crossed 780h, and the average event attendance improved to 82%. June recorded the highest ever monthly activity completions at 52, surpassing the target for the first time. The Club Health Score stands at an outstanding 91/100."
                        </p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="ai-summary"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <AiSummaryView clubId={clubId} />
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};

export default Analytics;

