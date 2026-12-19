import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { TrendingUp, Clock, Award, Target } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ProgressRing from '../components/common/ProgressRing';
import { analyticsChartData } from '../data/mockData';
import { images } from '../assets/images';

export default function ProgressInsights() {
  return (
    <div>
      <PageHeader
        section="Progress & Settings"
        title="Progress & Insights"
      />

      {/* Top KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 14,
          marginBottom: 22,
        }}
      >
        <div className="edu-card edu-card--lavender" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <ProgressRing size={66} strokeWidth={7} percentage={64} label="64%" color="var(--color-lavender-deep)" />
          <div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Overall Mastery</span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>35 / 56 Lessons</h3>
          </div>
        </div>

        <div className="edu-card edu-card--blue" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="icon-btn" style={{ width: 48, height: 48, background: 'var(--bg-surface)' }}>
            <Clock size={22} color="#3B7DDD" />
          </span>
          <div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Weekly Study Time</span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>17.6 Hours</h3>
          </div>
        </div>

        <div className="edu-card edu-card--mint" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="icon-btn" style={{ width: 48, height: 48, background: 'var(--bg-surface)' }}>
            <Award size={22} color="#289468" />
          </span>
          <div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Quiz Average</span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>86.4% (+4%)</h3>
          </div>
        </div>

        <div className="edu-card edu-card--peach" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="icon-btn" style={{ width: 48, height: 48, background: 'var(--bg-surface)' }}>
            <TrendingUp size={22} color="#D8653A" />
          </span>
          <div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Active Streak</span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>6 Days Running</h3>
          </div>
        </div>
      </div>

      {/* Recharts Visualizations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 18, marginBottom: 22 }}>
        <div className="edu-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Weekly Study Activity</h2>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Hours studied per day</span>
            </div>
            <img src={images.icons.analyticsChart} alt="" style={{ width: 32, height: 32, objectFit: 'contain' }} />
          </div>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
              <AreaChart data={analyticsChartData.weeklyHours}>
                <defs>
                  <linearGradient id="lavGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C5AC2" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#D9C7F7" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(36,35,74,0.08)" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#7C5AC2"
                  strokeWidth={3}
                  fill="url(#lavGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="edu-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Subject-wise Quiz Performance</h2>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Average score (%) vs completion (%)</span>
            </div>
            <span className="badge badge-lavender">5 Subjects</span>
          </div>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={analyticsChartData.subjectPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(36,35,74,0.08)" />
                <XAxis dataKey="subject" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" name="Quiz Score %" fill="#7C5AC2" radius={[8, 8, 0, 0]} />
                <Bar dataKey="completion" name="Completion %" fill="#B7D8F7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Strengths & Improvement Areas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
        <div className="edu-card edu-card--mint">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <img src={images.doodles.achievementMedal} alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Key Strengths</h2>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.88rem' }}>
            <li><strong>Software Engineering (92%)</strong> — High accuracy in UML & Agile sprint modeling.</li>
            <li><strong>Data Structures (89%)</strong> — Consistent speed on Tree & Stack problems.</li>
            <li><strong>DBMS (87%)</strong> — Strong grasp of SQL joins and 3NF decomposition.</li>
          </ul>
        </div>

        <div className="edu-card edu-card--peach">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <Target size={22} color="#D8653A" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Areas to Improve</h2>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.88rem' }}>
            <li><strong>Computer Networks Subnetting</strong> — Try 10 CIDR drill questions in Quizzes & Tests.</li>
            <li><strong>OS Page Replacement</strong> — Review Belady’s Anomaly flashcards for 10 mins.</li>
            <li><strong>Graph Shortest Paths</strong> — Solve 2 medium Dijkstra tasks in Practice Lab.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
