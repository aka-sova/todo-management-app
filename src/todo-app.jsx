import { useState, useEffect } from "react";

const TEAM = ["Alex Rivera", "Sam Chen", "Jordan Lee", "Morgan Wu", "Taylor Kim"];

const PRIORITIES = {
  high:   { label: "High",   color: "#e07b54" },
  medium: { label: "Medium", color: "#e0b954" },
  low:    { label: "Low",    color: "#54c99f" },
};

const INITIAL_TASKS = [
  {
    id: 1,
    title: "Design system audit",
    description: "Review all components for consistency across the platform.",
    createdAt: new Date(Date.now() - 3600000 * 5),
    initiatedBy: "Alex Rivera",
    assignedTo: "Jordan Lee",
    finished: false,
    priority: "high",
    dueDate: new Date(Date.now() + 3600000 * 24 * 3),
  },
  {
    id: 2,
    title: "Fix login page bug",
    description: "Users are getting stuck on the auth redirect loop.",
    createdAt: new Date(Date.now() - 3600000 * 2),
    initiatedBy: "Morgan Wu",
    assignedTo: "Sam Chen",
    finished: false,
    priority: "medium",
    dueDate: new Date(Date.now() - 3600000 * 24),
  },
  {
    id: 3,
    title: "Write Q2 release notes",
    description: "Summarise all shipped features for the changelog.",
    createdAt: new Date(Date.now() - 3600000 * 48),
    initiatedBy: "Taylor Kim",
    assignedTo: "Alex Rivera",
    finished: true,
    priority: "low",
    dueDate: null,
  },
];

// ─── Date helpers ────────────────────────────────────────────────────────────

function formatDate(date) {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
function formatDateInput(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function parseDateInput(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function isOverdue(date) {
  if (!date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

// ─── Avatar ──────────────────────────────────────────────────────────────────

function initials(name) {
  return name.split(" ").map((n) => n[0]).join("");
}
const COLORS = ["#e07b54", "#5b8dee", "#54c99f", "#e0b954", "#c95482"];
function avatarColor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return COLORS[Math.abs(h) % COLORS.length];
}
function Avatar({ name, size = 28 }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: size, height: size, borderRadius: "50%",
      background: avatarColor(name), color: "#fff",
      fontSize: size * 0.38, fontWeight: 700, letterSpacing: 0.5,
      flexShrink: 0, fontFamily: "'DM Mono', monospace",
    }}>
      {initials(name)}
    </span>
  );
}

// ─── Priority badge ───────────────────────────────────────────────────────────

function PriorityBadge({ priority }) {
  const p = PRIORITIES[priority];
  return (
    <span style={{
      fontFamily: "'DM Mono', monospace", fontSize: 10,
      color: p.color, background: `${p.color}22`,
      border: `1px solid ${p.color}44`,
      borderRadius: 4, padding: "2px 7px",
      letterSpacing: "0.05em", textTransform: "uppercase", flexShrink: 0,
    }}>
      {p.label}
    </span>
  );
}

// ─── MetaChip ────────────────────────────────────────────────────────────────

function MetaChip({ icon, label, color, children }) {
  if (children) return <div>{children}</div>;
  return (
    <span style={{
      fontFamily: "'DM Mono', monospace", fontSize: 11,
      color: color || "rgba(255,255,255,0.38)",
      display: "flex", alignItems: "center", gap: 4,
    }}>
      {icon && <span>{icon}</span>}
      {label}
    </span>
  );
}

// ─── TaskCard ────────────────────────────────────────────────────────────────

function TaskCard({ task, onDelete, onComplete, onEdit, draggable, onDragStart, onDragOver, onDrop, onDragEnd, isDragOver }) {
  const [hovered, setHovered] = useState(false);
  const overdue = !task.finished && isOverdue(task.dueDate);

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={e => { e.preventDefault(); onDragOver(); }}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: task.finished ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.06)",
        border: `1px solid ${isDragOver ? "#5b8dee" : task.finished ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.13)"}`,
        borderRadius: 12,
        padding: "18px 20px",
        marginBottom: 12,
        transition: "transform 0.18s, box-shadow 0.18s, background 0.18s, border-color 0.15s",
        transform: hovered && !task.finished ? "translateY(-2px)" : "none",
        boxShadow: hovered && !task.finished ? "0 8px 32px rgba(0,0,0,0.32)" : "none",
        opacity: task.finished ? 0.6 : 1,
        cursor: draggable ? "grab" : "default",
      }}
    >
      {/* Top row */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        {/* Drag handle */}
        {draggable && (
          <div style={{ color: "rgba(255,255,255,0.18)", flexShrink: 0, marginTop: 4, cursor: "grab", paddingTop: 1 }}>
            <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor">
              <circle cx="3" cy="3"  r="1.4"/><circle cx="7" cy="3"  r="1.4"/>
              <circle cx="3" cy="8"  r="1.4"/><circle cx="7" cy="8"  r="1.4"/>
              <circle cx="3" cy="13" r="1.4"/><circle cx="7" cy="13" r="1.4"/>
            </svg>
          </div>
        )}
        {/* Checkbox */}
        <button
          onClick={() => !task.finished && onComplete(task.id)}
          title={task.finished ? "Completed" : "Mark as done"}
          style={{
            width: 22, height: 22, borderRadius: 6,
            border: `2px solid ${task.finished ? "#54c99f" : "rgba(255,255,255,0.25)"}`,
            background: task.finished ? "#54c99f22" : "transparent",
            cursor: task.finished ? "default" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, marginTop: 2, transition: "all 0.2s",
          }}
        >
          {task.finished && (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <polyline points="2,6 5,9 10,3" stroke="#54c99f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>

        {/* Title + description */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
            <div style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 16, fontWeight: 600,
              color: task.finished ? "rgba(255,255,255,0.45)" : "#f0ece4",
              textDecoration: task.finished ? "line-through" : "none",
              lineHeight: 1.3,
            }}>
              {task.title}
            </div>
            <PriorityBadge priority={task.priority} />
          </div>
          {task.description && (
            <div style={{
              fontFamily: "'DM Mono', monospace", fontSize: 12,
              color: "rgba(255,255,255,0.38)", lineHeight: 1.6,
            }}>
              {task.description}
            </div>
          )}
        </div>

        {/* Edit button */}
        {!task.finished && (
          <button
            onClick={() => onEdit(task)}
            title="Edit task"
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "rgba(255,255,255,0.2)", padding: 4, borderRadius: 6,
              transition: "color 0.15s, background 0.15s", flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.color = "#5b8dee"; e.currentTarget.style.background = "rgba(91,141,238,0.12)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.2)"; e.currentTarget.style.background = "none"; }}
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M10.5 2.5l2 2-8 8H2.5v-2l8-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}

        {/* Delete button */}
        <button
          onClick={() => onDelete(task.id)}
          title="Delete task"
          style={{
            background: "none", border: "none", cursor: "pointer",
            color: "rgba(255,255,255,0.2)", padding: 4, borderRadius: 6,
            transition: "color 0.15s, background 0.15s", flexShrink: 0,
          }}
          onMouseEnter={e => { e.currentTarget.style.color = "#e07b54"; e.currentTarget.style.background = "rgba(224,123,84,0.12)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.2)"; e.currentTarget.style.background = "none"; }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 4h10M6 4V3h4v1M5 4l1 9h4l1-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Meta row */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 18px", marginTop: 14, alignItems: "center" }}>
        <MetaChip icon="🕐" label={`Created ${formatDate(task.createdAt)}`} />
        {task.dueDate && (
          <MetaChip
            icon={overdue ? "⚠" : "📅"}
            label={`${overdue ? "Overdue · " : "Due "}${formatDate(task.dueDate)}`}
            color={overdue ? "#e07b54" : undefined}
          />
        )}
        <MetaChip>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Avatar name={task.initiatedBy} size={18} />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "rgba(255,255,255,0.4)" }}>
              by <span style={{ color: "rgba(255,255,255,0.6)" }}>{task.initiatedBy}</span>
            </span>
          </div>
        </MetaChip>
        <MetaChip>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Avatar name={task.assignedTo} size={18} />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "rgba(255,255,255,0.4)" }}>
              → <span style={{ color: "#5b8dee" }}>{task.assignedTo}</span>
            </span>
          </div>
        </MetaChip>
      </div>
    </div>
  );
}

// ─── Task Modal (add + edit) ──────────────────────────────────────────────────

function TaskModal({ task, onClose, onSave }) {
  const isEdit = !!task;
  const [title, setTitle]       = useState(task?.title ?? "");
  const [desc, setDesc]         = useState(task?.description ?? "");
  const [initiator, setInitiator] = useState(task?.initiatedBy ?? TEAM[0]);
  const [assignee, setAssignee] = useState(task?.assignedTo ?? TEAM[1]);
  const [priority, setPriority] = useState(task?.priority ?? "medium");
  const [dueDate, setDueDate]   = useState(task?.dueDate ? formatDateInput(task.dueDate) : "");
  const [error, setError]       = useState("");

  const handleSubmit = () => {
    if (!title.trim()) { setError("Task title is required."); return; }
    onSave({
      title: title.trim(),
      description: desc.trim(),
      initiatedBy: initiator,
      assignedTo: assignee,
      priority,
      dueDate: dueDate ? parseDateInput(dueDate) : null,
    });
    onClose();
  };

  const inputStyle = {
    width: "100%", boxSizing: "border-box",
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 8, padding: "10px 14px", color: "#f0ece4",
    fontFamily: "'DM Mono', monospace", fontSize: 13, outline: "none",
    transition: "border 0.15s",
  };
  const labelStyle = {
    fontFamily: "'DM Mono', monospace", fontSize: 11, color: "rgba(255,255,255,0.45)",
    letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6, display: "block",
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20,
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: "#1a1a1f", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 16,
        padding: "32px 28px", width: "100%", maxWidth: 500,
        boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
        animation: "slideUp 0.22s ease",
        maxHeight: "90vh", overflowY: "auto",
      }}>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, color: "#f0ece4", marginBottom: 24 }}>
          {isEdit ? "Edit Task" : "New Task"}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <label style={labelStyle}>Title *</label>
            <input
              autoFocus value={title}
              onChange={e => { setTitle(e.target.value); setError(""); }}
              placeholder="What needs to be done?"
              style={inputStyle}
              onFocus={e => e.target.style.border = "1px solid rgba(91,141,238,0.6)"}
              onBlur={e => e.target.style.border = "1px solid rgba(255,255,255,0.12)"}
            />
            {error && <div style={{ color: "#e07b54", fontSize: 11, marginTop: 5, fontFamily: "'DM Mono', monospace" }}>{error}</div>}
          </div>

          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              value={desc} onChange={e => setDesc(e.target.value)}
              placeholder="Optional details..."
              rows={3}
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }}
              onFocus={e => e.target.style.border = "1px solid rgba(91,141,238,0.6)"}
              onBlur={e => e.target.style.border = "1px solid rgba(255,255,255,0.12)"}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={labelStyle}>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
                {Object.entries(PRIORITIES).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Due Date</label>
              <input
                type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark" }}
                onFocus={e => e.target.style.border = "1px solid rgba(91,141,238,0.6)"}
                onBlur={e => e.target.style.border = "1px solid rgba(255,255,255,0.12)"}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={labelStyle}>Initiated by</label>
              <select value={initiator} onChange={e => setInitiator(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
                {TEAM.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Assigned to</label>
              <select value={assignee} onChange={e => setAssignee(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
                {TEAM.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 28, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{
            padding: "10px 20px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.12)",
            background: "transparent", color: "rgba(255,255,255,0.5)", cursor: "pointer",
            fontFamily: "'DM Mono', monospace", fontSize: 13,
          }}>Cancel</button>
          <button onClick={handleSubmit} style={{
            padding: "10px 24px", borderRadius: 8, border: "none",
            background: "linear-gradient(135deg, #5b8dee, #4a7adc)",
            color: "#fff", cursor: "pointer", fontFamily: "'DM Mono', monospace", fontSize: 13,
            fontWeight: 600, boxShadow: "0 4px 16px rgba(91,141,238,0.35)",
          }}>{isEdit ? "Save Changes" : "Add Task"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ icon, message }) {
  return (
    <div style={{
      textAlign: "center", padding: "80px 20px",
      fontFamily: "'DM Mono', monospace", color: "rgba(255,255,255,0.2)",
    }}>
      <div style={{ fontSize: 36, marginBottom: 16, opacity: 0.4 }}>{icon}</div>
      <div style={{ fontSize: 13 }}>{message}</div>
    </div>
  );
}

// ─── localStorage ─────────────────────────────────────────────────────────────

const STORAGE_KEY = "todo_app_tasks";

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved).map(t => ({
        ...t,
        createdAt: new Date(t.createdAt),
        dueDate: t.dueDate ? new Date(t.dueDate) : null,
        priority: t.priority ?? "medium",
      }));
    }
  } catch {}
  return INITIAL_TASKS;
}

// ─── App ──────────────────────────────────────────────────────────────────────

const selectStyle = {
  background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 8, padding: "7px 12px", color: "rgba(255,255,255,0.6)",
  fontFamily: "'DM Mono', monospace", fontSize: 12, outline: "none", cursor: "pointer",
};

export default function App() {
  const [tasks, setTasks]           = useState(loadTasks);
  const [showModal, setShowModal]   = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeTab, setActiveTab]   = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy]         = useState("manual");
  const [filterPriority, setFilterPriority] = useState("all");
  const [draggedId, setDraggedId]   = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (data) =>
    setTasks(prev => [{ id: Date.now(), ...data, createdAt: new Date(), finished: false }, ...prev]);

  const editTask = (id, data) =>
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));

  const deleteTask  = (id) => setTasks(prev => prev.filter(t => t.id !== id));
  const completeTask = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, finished: true } : t));

  const handleDrop = () => {
    if (draggedId == null || dragOverId == null || draggedId === dragOverId) {
      setDraggedId(null); setDragOverId(null); return;
    }
    setTasks(prev => {
      const next = [...prev];
      const from = next.findIndex(t => t.id === draggedId);
      const to   = next.findIndex(t => t.id === dragOverId);
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setDraggedId(null); setDragOverId(null);
  };

  const getDisplayed = (list) => {
    let result = list;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.assignedTo.toLowerCase().includes(q) ||
        t.initiatedBy.toLowerCase().includes(q)
      );
    }
    if (filterPriority !== "all") result = result.filter(t => t.priority === filterPriority);
    if (sortBy === "createdAt") {
      result = [...result].sort((a, b) => b.createdAt - a.createdAt);
    } else if (sortBy === "dueDate") {
      result = [...result].sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate - b.dueDate;
      });
    } else if (sortBy === "priority") {
      const order = { high: 0, medium: 1, low: 2 };
      result = [...result].sort((a, b) => order[a.priority] - order[b.priority]);
    }
    return result;
  };

  const activeTasks    = tasks.filter(t => !t.finished);
  const finishedTasks  = tasks.filter(t => t.finished);
  const displayedActive   = getDisplayed(activeTasks);
  const displayedFinished = getDisplayed(finishedTasks);
  const isFiltered = searchQuery.trim() || filterPriority !== "all";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,400&family=DM+Mono:wght@300;400;500&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #111116; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        select option { background: #1a1a1f; color: #f0ece4; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.5); cursor: pointer; }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div style={{
        minHeight: "100vh", background: "#111116",
        backgroundImage: "radial-gradient(ellipse 70% 50% at 60% -10%, rgba(91,141,238,0.12) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 10% 80%, rgba(224,123,84,0.08) 0%, transparent 60%)",
        padding: "0 0 80px 0",
      }}>
        {/* Header */}
        <header style={{
          borderBottom: "1px solid rgba(255,255,255,0.07)",
          padding: "28px 40px 0",
          background: "rgba(17,17,22,0.9)", backdropFilter: "blur(12px)",
          position: "sticky", top: 0, zIndex: 10,
        }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>

            {/* Title row */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <div style={{
                  fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 700,
                  color: "#f0ece4", letterSpacing: "-0.02em", lineHeight: 1,
                }}>
                  Task Board
                </div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 5 }}>
                  {activeTasks.length} active · {finishedTasks.length} done
                </div>
              </div>
              <button
                onClick={() => setShowModal(true)}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 18px", borderRadius: 10, border: "none",
                  background: "linear-gradient(135deg, #5b8dee, #4a7adc)",
                  color: "#fff", cursor: "pointer",
                  fontFamily: "'DM Mono', monospace", fontSize: 13, fontWeight: 500,
                  boxShadow: "0 4px 20px rgba(91,141,238,0.3)",
                  transition: "transform 0.15s, box-shadow 0.15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 28px rgba(91,141,238,0.45)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(91,141,238,0.3)"; }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 2v10M2 7h10" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                New Task
              </button>
            </div>

            {/* Search + Sort + Filter row */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center" }}>
              <div style={{ flex: 1, position: "relative" }}>
                <svg style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.25)", pointerEvents: "none" }} width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search tasks, people..."
                  style={{
                    width: "100%", boxSizing: "border-box",
                    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 8, padding: "8px 12px 8px 32px",
                    color: "#f0ece4", fontFamily: "'DM Mono', monospace", fontSize: 12, outline: "none",
                  }}
                  onFocus={e => e.target.style.border = "1px solid rgba(91,141,238,0.5)"}
                  onBlur={e => e.target.style.border = "1px solid rgba(255,255,255,0.1)"}
                />
              </div>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={selectStyle}>
                <option value="manual">Manual order</option>
                <option value="createdAt">Created date</option>
                <option value="dueDate">Due date</option>
                <option value="priority">Priority</option>
              </select>
              <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={selectStyle}>
                <option value="all">All priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            {/* Tabs */}
            <div style={{ display: "flex" }}>
              {[{ key: "active", label: "Active", count: activeTasks.length }, { key: "finished", label: "Finished", count: finishedTasks.length }].map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                  padding: "10px 20px", border: "none", background: "none", cursor: "pointer",
                  fontFamily: "'DM Mono', monospace", fontSize: 13,
                  color: activeTab === tab.key ? "#f0ece4" : "rgba(255,255,255,0.3)",
                  borderBottom: `2px solid ${activeTab === tab.key ? "#5b8dee" : "transparent"}`,
                  transition: "color 0.15s, border-color 0.15s",
                  display: "flex", alignItems: "center", gap: 8,
                }}>
                  {tab.label}
                  <span style={{
                    background: activeTab === tab.key ? "rgba(91,141,238,0.2)" : "rgba(255,255,255,0.07)",
                    color: activeTab === tab.key ? "#5b8dee" : "rgba(255,255,255,0.3)",
                    borderRadius: 20, padding: "1px 8px", fontSize: 11,
                  }}>{tab.count}</span>
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ maxWidth: 720, margin: "0 auto", padding: "32px 40px 0" }}>
          {activeTab === "active" && (
            <div style={{ animation: "fadeIn 0.2s ease" }}>
              {displayedActive.length === 0 ? (
                <EmptyState icon="✦" message={isFiltered ? "No tasks match your filters." : "No active tasks. Add one to get started."} />
              ) : displayedActive.map(task => (
                <TaskCard
                  key={task.id} task={task}
                  onDelete={deleteTask} onComplete={completeTask}
                  onEdit={t => setEditingTask(t)}
                  draggable={sortBy === "manual"}
                  onDragStart={() => setDraggedId(task.id)}
                  onDragOver={() => setDragOverId(task.id)}
                  onDrop={handleDrop}
                  onDragEnd={() => { setDraggedId(null); setDragOverId(null); }}
                  isDragOver={dragOverId === task.id && draggedId !== task.id}
                />
              ))}
            </div>
          )}
          {activeTab === "finished" && (
            <div style={{ animation: "fadeIn 0.2s ease" }}>
              {displayedFinished.length === 0 ? (
                <EmptyState icon="○" message={isFiltered ? "No tasks match your filters." : "No completed tasks yet."} />
              ) : displayedFinished.map(task => (
                <TaskCard
                  key={task.id} task={task}
                  onDelete={deleteTask} onComplete={completeTask}
                  onEdit={t => setEditingTask(t)}
                  draggable={false}
                  onDragStart={() => {}} onDragOver={() => {}} onDrop={() => {}} onDragEnd={() => {}}
                  isDragOver={false}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {showModal && (
        <TaskModal task={null} onClose={() => setShowModal(false)} onSave={addTask} />
      )}
      {editingTask && (
        <TaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={data => editTask(editingTask.id, data)}
        />
      )}
    </>
  );
}
