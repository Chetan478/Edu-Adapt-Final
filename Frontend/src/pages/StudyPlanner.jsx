import { useState } from 'react';
import { CheckCircle2, Circle, Plus, Clock } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { images } from '../assets/images';

const weekDays = [
  { day: 'Mon', date: '07', focus: 'OS Scheduling', hours: '2.0h' },
  { day: 'Tue', date: '08', focus: 'DBMS Normalization', hours: '1.5h' },
  { day: 'Wed', date: '09', focus: 'DSA Graphs Lab', hours: '2.5h' },
  { day: 'Thu', date: '10', focus: 'Computer Networks', hours: '1.5h' },
  { day: 'Fri', date: '11', focus: 'Software Engg UML', hours: '1.0h' },
  { day: 'Sat', date: '12', focus: 'Mock Quiz & Review', hours: '3.0h' },
  { day: 'Sun', date: '13', focus: 'Light Flashcards', hours: '0.5h' },
];

const initialSessions = [
  { id: 'sp-1', time: '09:00 - 10:00 AM', subject: 'Operating Systems', task: 'CPU Scheduling & Gantt Charts', duration: '60m', done: true },
  { id: 'sp-2', time: '11:30 - 12:15 PM', subject: 'Computer Networks', task: 'TCP Congestion Window Notes', duration: '45m', done: false },
  { id: 'sp-3', time: '03:00 - 04:00 PM', subject: 'Data Structures', task: 'Solve 4 Graph BFS/DFS Problems', duration: '60m', done: false },
  { id: 'sp-4', time: '06:00 - 06:30 PM', subject: 'DBMS', task: 'Revise 3NF & BCNF Flashcards', duration: '30m', done: false },
];

export default function StudyPlanner() {
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [sessions, setSessions] = useState(initialSessions);
  const [newTask, setNewTask] = useState('');
  const [newSubject, setNewSubject] = useState('Operating Systems');

  const toggleSession = (id) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  };

  const addSession = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setSessions((prev) => [
      ...prev,
      {
        id: `sp-${Date.now()}`,
        time: '07:30 - 08:15 PM',
        subject: newSubject,
        task: newTask.trim(),
        duration: '45m',
        done: false,
      },
    ]);
    setNewTask('');
  };

  return (
    <div>
      <PageHeader
        section="Study Tools"
        title="Study Planner"
      />

      {/* Visual Summary Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
          marginBottom: 22,
        }}
      >
        <div className="edu-card edu-card--lavender" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={images.doodles.calendar} alt="Calendar" style={{ width: 46, height: 46, objectFit: 'contain' }} />
          <div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Weekly Target</span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 900 }}>12.0 Hours</h3>
          </div>
        </div>
        <div className="edu-card edu-card--blue" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={images.doodles.alarmClock} alt="Time allocation" style={{ width: 46, height: 46, objectFit: 'contain' }} />
          <div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Today’s Focus</span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 900 }}>3h 15m Planned</h3>
          </div>
        </div>
        <div className="edu-card edu-card--mint" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={images.doodles.clipboardChecklist} alt="Checklist" style={{ width: 46, height: 46, objectFit: 'contain' }} />
          <div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Tasks Completed</span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 900 }}>
              {sessions.filter((s) => s.done).length} / {sessions.length}
            </h3>
          </div>
        </div>
      </div>

      {/* Weekly Timetable */}
      <div className="edu-card" style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 14 }}>
          Weekly Timetable & Time Allocation
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))',
            gap: 10,
          }}
        >
          {weekDays.map((wd) => {
            const active = selectedDay === wd.day;
            return (
              <button
                key={wd.day}
                type="button"
                onClick={() => setSelectedDay(wd.day)}
                style={{
                  textAlign: 'left',
                  padding: 12,
                  borderRadius: 'var(--radius-md)',
                  border: active ? '2px solid var(--color-deep-navy)' : '1px solid var(--border-color)',
                  background: active ? 'var(--color-lavender)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--color-deep-navy)' : 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.86rem' }}>
                  <span>{wd.day}</span>
                  <span>Dec {wd.date}</span>
                </div>
                <div style={{ fontSize: '0.78rem', marginTop: 6, fontWeight: 600 }}>{wd.focus}</div>
                <div className="badge badge-mint" style={{ marginTop: 8 }}>
                  {wd.hours}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Schedule & Add Task */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(260px, 0.9fr)', gap: 18 }}>
        <div className="edu-card">
          <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 14 }}>
            Daily Study Sessions ({selectedDay})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sessions.map((s) => (
              <div
                key={s.id}
                onClick={() => toggleSession(s.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && toggleSession(s.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface-alt)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {s.done ? (
                    <CheckCircle2 size={20} color="#34A877" />
                  ) : (
                    <Circle size={20} color="var(--text-muted)" />
                  )}
                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        textDecoration: s.done ? 'line-through' : 'none',
                      }}
                    >
                      {s.task}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', gap: 10, marginTop: 2 }}>
                      <span><Clock size={12} style={{ verticalAlign: 'middle' }} /> {s.time}</span>
                      <span>• {s.subject}</span>
                    </div>
                  </div>
                </div>
                <span className="badge badge-blue">{s.duration}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="edu-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <img src={images.doodles.taskList} alt="" style={{ width: 32, height: 32, objectFit: 'contain' }} />
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Schedule Study Task</h2>
          </div>

          <form onSubmit={addSession} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <select
                className="select-field"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
              >
                <option>Operating Systems</option>
                <option>DBMS</option>
                <option>Data Structures</option>
                <option>Computer Networks</option>
                <option>Software Engineering</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Session Topic / Task</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Practice Banker’s Algorithm"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Add Study Session
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
