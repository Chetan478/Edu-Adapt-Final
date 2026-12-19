import { useState } from 'react';
import { CheckCircle2, Circle, Plus, Edit3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { images } from '../../assets/images';
import { initialTodayTasks } from '../../data/mockData';
import ProgressRing from '../common/ProgressRing';

export default function TodaysPlanCard() {
  const [tasks, setTasks] = useState(initialTodayTasks);
  const [editing, setEditing] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const completedCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        title: newTaskTitle.trim(),
        time: '07:00 PM',
        done: false,
        subject: 'Study',
      },
    ]);
    setNewTaskTitle('');
  };

  return (
    <div className="edu-card">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src={images.doodles.calendar}
            alt=""
            style={{ width: 32, height: 32, objectFit: 'contain' }}
          />
          <div>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Today’s Plan</h2>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Mon, Dec 07 • Daily Schedule
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setEditing((v) => !v)}
        >
          <Edit3 size={14} /> {editing ? 'Done' : 'Edit Plan'}
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <ProgressRing
          size={86}
          strokeWidth={8}
          percentage={pct}
          label={`${completedCount}/${tasks.length}`}
          sublabel="tasks"
          color="var(--color-lavender-deep)"
        />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => toggleTask(task.id)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                background: 'transparent',
                border: 'none',
                padding: '3px 0',
                textAlign: 'left',
                cursor: 'pointer',
                color: task.done ? 'var(--text-muted)' : 'var(--text-primary)',
              }}
            >
              {task.done ? (
                <CheckCircle2 size={17} color="#34A877" style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <Circle size={17} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.83rem',
                    fontWeight: 600,
                    textDecoration: task.done ? 'line-through' : 'none',
                  }}
                >
                  {task.title}
                </div>
                <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>{task.time}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {editing && (
        <form onSubmit={addTask} style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <input
            type="text"
            className="input-field"
            style={{ padding: '7px 12px', fontSize: '0.84rem' }}
            placeholder="Add study task..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={15} /> Add
          </button>
        </form>
      )}

      <div style={{ marginTop: 12, textAlign: 'right' }}>
        <Link
          to="/study-planner"
          style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-lavender-deep)' }}
        >
          Open Study Planner →
        </Link>
      </div>
    </div>
  );
}
