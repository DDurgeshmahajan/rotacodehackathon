import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Download, Sparkles, TrendingUp, Users, Calendar, 
  Clock, CheckCircle, AlertTriangle, ArrowRight, Zap, Target, Star
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

interface AiSummaryViewProps {
  clubId: string | null;
}

// Demo data matching selected month
const summaryDatabase: Record<string, any> = {
  "June 2026": {
    monthName: "June 2026",
    kpis: [
      { label: "Active Members", value: "34", change: "+5 growth", icon: <Users size={18} />, color: "#3B82F6" },
      { label: "Volunteer Hours", value: "142 hrs", change: "+18% vs May", icon: <Clock size={18} />, color: "#10B981" },
      { label: "Attendance Rate", value: "88%", change: "+7% improvement", icon: <CheckCircle size={18} />, color: "#C51A4A" },
      { label: "Tasks Completed", value: "52", change: "104% of monthly target", icon: <Target size={18} />, color: "#F7B500" }
    ],
    achievements: [
      "Successfully executed 5 community projects, including the flagship Annual Blood Drive which gathered 120 registrations.",
      "Achieved a record-high average attendance rate of 88% across all activities.",
      "100% of verified tasks in the critical path completed ahead of schedule."
    ],
    growthChartData: [
      { name: 'Attendance', value: 88, fullMark: 100 },
      { name: 'Task Completion', value: 104, fullMark: 100 },
      { name: 'Volunteer Hours', value: 95, fullMark: 100 },
      { name: 'Member Activity', value: 91, fullMark: 100 },
      { name: 'Retention', value: 98, fullMark: 100 }
    ],
    improvements: [
      "Mid-week task completion rates drop by 22% compared to weekend milestones.",
      "Environment category events (e.g., Tree Plantation) receive 15% fewer RSVPs than Health campaigns.",
      "Pending member approvals are lingering in the system for an average of 4.2 days."
    ],
    recommendations: [
      "Shift environmental drives to Saturday mornings and bundle them with breakfast socials to boost RSVP rates.",
      "Introduce a mid-week 'XP Multiplier' event on Wednesdays to incentivize mid-week task completion.",
      "Appoint Arjun Mehta (June's co-MVP) to lead the next professional development workshop to capitalize on his high momentum.",
      "Set up automatic daily Slack/Email notifications for pending member approvals to reduce sign-up friction."
    ],
    topMembers: [
      { name: 'Priya Sharma', xp: 450, hours: 15, role: 'Secretary' },
      { name: 'Arjun Mehta', xp: 410, hours: 12, role: 'Member' },
      { name: 'Sneha Patil', xp: 380, hours: 11, role: 'Member' }
    ]
  },
  "May 2026": {
    monthName: "May 2026",
    kpis: [
      { label: "Active Members", value: "29", change: "+3 growth", icon: <Users size={18} />, color: "#3B82F6" },
      { label: "Volunteer Hours", value: "120 hrs", change: "+10% vs April", icon: <Clock size={18} />, color: "#10B981" },
      { label: "Attendance Rate", value: "81%", change: "+2% improvement", icon: <CheckCircle size={18} />, color: "#C51A4A" },
      { label: "Tasks Completed", value: "47", change: "94% of monthly target", icon: <Target size={18} />, color: "#F7B500" }
    ],
    achievements: [
      "Organized a highly-rated Career Fair with 80+ registrations.",
      "Verified active membership grew to 29 members.",
      "Successfully launched the digital check-in web scanner app."
    ],
    growthChartData: [
      { name: 'Attendance', value: 81, fullMark: 100 },
      { name: 'Task Completion', value: 94, fullMark: 100 },
      { name: 'Volunteer Hours', value: 80, fullMark: 100 },
      { name: 'Member Activity', value: 85, fullMark: 100 },
      { name: 'Retention', value: 92, fullMark: 100 }
    ],
    improvements: [
      "Volunteer hours per member are highly concentrated among the top 15% of members.",
      "QR code scanning issues delayed event check-in by 10 minutes at the Career Fair."
    ],
    recommendations: [
      "Rotate event leads to distribute responsibility and boost engagement across less active members.",
      "Conduct a pre-event dry run of the QR Check-in system to ensure smooth participant flow."
    ],
    topMembers: [
      { name: 'Arjun Mehta', xp: 390, hours: 14, role: 'Member' },
      { name: 'Priya Sharma', xp: 350, hours: 10, role: 'Secretary' },
      { name: 'Rohan Das', xp: 320, hours: 9, role: 'Member' }
    ]
  }
};

export const AiSummaryView: React.FC<AiSummaryViewProps> = ({ clubId }) => {
  const [selectedMonth, setSelectedMonth] = useState("June 2026");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [summaryData, setSummaryData] = useState<any>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const steps = [
    "Analyzing club attendance logs...",
    "Correlating volunteer hours and task completions...",
    "Synthesizing engagement trends and member leaderboard...",
    "Generating strategic recommendations with LLM...",
    "Finalizing monthly report layout..."
  ];

  const handleGenerate = () => {
    setIsGenerating(true);
    setGenerationStep(0);
    setSummaryData(null);

    // Run step-by-step progress simulation
    const interval = setInterval(() => {
      setGenerationStep(prev => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setSummaryData(summaryDatabase[selectedMonth] || summaryDatabase["June 2026"]);
            setIsGenerating(false);
          }, 600);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleDownloadPDF = async () => {
    const el = reportRef.current;
    if (!el) return;

    try {
      const { default: html2canvas } = await import('html2canvas');
      const { default: jsPDF } = await import('jspdf');

      // Temporarily style container for crisp snapshot
      const originalStyle = el.style.cssText;
      el.style.backgroundColor = '#0b0f19'; // Deep Navy background for PDF
      el.style.color = '#f1f5f9';
      el.style.padding = '40px';
      el.style.borderRadius = '0px';

      const canvas = await html2canvas(el, { 
        scale: 2, 
        useCORS: true, 
        backgroundColor: '#0b0f19' 
      });

      // Restore style
      el.style.cssText = originalStyle;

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

      pdf.save(`Rotaract_AI_Monthly_Summary_${selectedMonth.replace(' ', '_')}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('PDF generation failed. Please try again.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Configuration Action Bar */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px', padding: '24px', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(197, 26, 74, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-cranberry)' }}>
            <Brain size={24} />
          </div>
          <div>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem' }}>AI Club Performance Analyst</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Compile, analyze, and get strategic insights from your club activities.</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <select 
            value={selectedMonth} 
            onChange={e => setSelectedMonth(e.target.value)} 
            className="input-field" 
            style={{ width: '160px', margin: 0, padding: '10px 14px', borderRadius: '12px' }}
          >
            <option value="June 2026">June 2026</option>
            <option value="May 2026">May 2026</option>
          </select>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleGenerate}
            disabled={isGenerating}
            className="btn btn-primary"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              padding: '12px 24px',
              background: 'linear-gradient(135deg, var(--color-cranberry) 0%, var(--color-navy) 100%)',
              border: 'none',
              boxShadow: '0 4px 15px rgba(197, 26, 74, 0.25)'
            }}
          >
            <Sparkles size={18} />
            {isGenerating ? "Analyzing..." : "Generate AI Summary"}
          </motion.button>
        </div>
      </div>

      {/* Loading State / Progress Screen */}
      <AnimatePresence mode="wait">
        {isGenerating && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0 }}
            className="card" 
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 40px', minHeight: '350px', background: 'var(--bg-glass)', border: '1px solid var(--border-light)', backdropFilter: 'blur(8px)', textAlign: 'center' }}
          >
            <div style={{ position: 'relative', width: '90px', height: '90px', marginBottom: '32px' }}>
              <motion.div 
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '50%', backgroundColor: 'var(--color-cranberry)', filter: 'blur(15px)' }}
              />
              <div style={{ position: 'relative', width: '90px', height: '90px', borderRadius: '50%', border: '2px solid var(--color-cranberry)', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-secondary)' }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                  style={{ position: 'absolute', width: '70px', height: '70px', border: '2px dashed var(--color-gold)', borderRadius: '50%' }}
                />
                <Brain size={36} className="text-cranberry" style={{ color: 'var(--color-cranberry)' }} />
              </div>
            </div>

            <h3 style={{ fontSize: '1.4rem', marginBottom: '16px' }}>Processing Club Ledger</h3>
            
            <div style={{ width: '100%', maxWidth: '400px', height: '6px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', marginBottom: '24px', overflow: 'hidden' }}>
              <motion.div 
                layoutId="progress-bar"
                style={{ height: '100%', backgroundColor: 'var(--color-cranberry)' }}
                animate={{ width: `${((generationStep + 1) / steps.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.p 
                key={generationStep} 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -5 }}
                style={{ color: 'var(--text-secondary)', fontSize: '1rem', height: '24px', fontWeight: 500 }}
              >
                {steps[generationStep]}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generated Report View */}
      {summaryData && !isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
        >
          {/* Action Header */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleDownloadPDF}
              className="btn btn-outline"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px' }}
            >
              <Download size={18} /> Export as PDF Report
            </motion.button>
          </div>

          {/* Core Captured Container */}
          <div ref={reportRef} className="card" style={{ padding: '40px', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* Header Banner */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px', borderBottom: '1px solid var(--border-light)', paddingBottom: '32px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '0.75rem', padding: '4px 12px', background: 'linear-gradient(135deg, rgba(197, 26, 74, 0.15), rgba(247, 181, 0, 0.15))', color: 'var(--color-cranberry)', borderRadius: '20px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px', border: '1px solid rgba(197, 26, 74, 0.2)' }}>
                    <Sparkles size={12} /> AI ANALYZED REPORT
                  </span>
                  <span style={{ fontSize: '0.75rem', padding: '4px 12px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '20px', color: 'var(--text-tertiary)', fontWeight: 600 }}>
                    {summaryData.monthName}
                  </span>
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>Monthly Performance Summary</h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Automated executive intelligence synthesis based on verified club activity registers.</p>
              </div>

              <div style={{ textAlign: 'right', minWidth: '150px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', display: 'block', marginBottom: '4px' }}>Analyst Engine</span>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>RotaractOS v1.2</span>
              </div>
            </div>

            {/* KPI Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              {summaryData.kpis.map((kpi: any) => (
                <div key={kpi.label} style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-light)', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: `${kpi.color}15`, color: kpi.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {kpi.icon}
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, display: 'block' }}>{kpi.label}</span>
                    <h4 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '2px 0', color: 'var(--text-primary)' }}>{kpi.value}</h4>
                    <span style={{ fontSize: '0.72rem', color: 'var(--color-emerald)', fontWeight: 600 }}>{kpi.change}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts & Top Performers Panel */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '28px', flexWrap: 'wrap' }}>
              
              {/* Radar Chart Section */}
              <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-light)', borderRadius: '20px', padding: '24px' }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={18} color="var(--color-cranberry)" /> Performance Dimension Index
                </h4>
                <div style={{ height: '240px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={summaryData.growthChartData}>
                      <PolarGrid stroke="var(--border-light)" />
                      <PolarAngleAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 110]} tick={{ fill: 'var(--text-tertiary)', fontSize: 9 }} />
                      <Radar name="Index Score" dataKey="value" stroke="var(--color-cranberry)" fill="var(--color-cranberry)" fillOpacity={0.25} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Leaderboard Panel */}
              <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-light)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column' }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Star size={18} color="var(--color-gold)" /> Month MVP Leaderboard
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1, justifyContent: 'center' }}>
                  {summaryData.topMembers.map((member: any, index: number) => (
                    <div key={member.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontWeight: 800, color: index === 0 ? 'var(--color-gold)' : 'var(--text-tertiary)', width: '20px' }}>#{index + 1}</span>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block' }}>{member.name}</span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>{member.role}</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 700, color: 'var(--color-cranberry)', fontSize: '0.9rem', display: 'block' }}>+{member.xp} XP</span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>{member.hours} volunteer hrs</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Strategic Action Insights Group */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px' }}>
              
              {/* Left Block: What Went Well */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-emerald)', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px' }}>
                  <CheckCircle size={18} /> Strategic Successes
                </h4>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '20px', margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  {summaryData.achievements.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Right Block: Areas of Concern */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px' }}>
                  <AlertTriangle size={18} /> Performance Concerns
                </h4>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '20px', margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  {summaryData.improvements.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

            </div>

            {/* Bottom Insight Recommendations */}
            <div style={{ background: 'linear-gradient(135deg, rgba(197, 26, 74, 0.05) 0%, rgba(247, 181, 0, 0.05) 100%)', border: '1px solid rgba(197, 26, 74, 0.15)', borderRadius: '20px', padding: '28px' }}>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Sparkles size={18} className="text-cranberry" style={{ color: 'var(--color-cranberry)' }} /> Actionable Recommendations for Next Month
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {summaryData.recommendations.map((rec: string, index: number) => (
                  <div key={index} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <div style={{ minWidth: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'rgba(197, 26, 74, 0.1)', color: 'var(--color-cranberry)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>
                      {index + 1}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{rec}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </motion.div>
      )}

    </div>
  );
};
