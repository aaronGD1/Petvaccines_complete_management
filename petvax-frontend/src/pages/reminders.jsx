import { useEffect, useState } from "react";
import { Bell, CalendarDays, Syringe, Stethoscope, AlertCircle, Clock3 } from "lucide-react";
import { getReminders } from "../services/api";

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [daysAhead, setDaysAhead] = useState(30);
  const [includeOverdue, setIncludeOverdue] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReminders = async (days = daysAhead, overdue = includeOverdue) => {
    try {
      setLoading(true);
      const res = await getReminders(days, overdue);
      setReminders(res.data);
      setError("");
    } catch (err) {
      setError("Failed to load reminders. Make sure your backend is running.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders(daysAhead, includeOverdue);
  }, [daysAhead, includeOverdue]);

  const overdueCount = reminders.filter((r) => r.status === "overdue").length;
  const dueSoonCount = reminders.filter((r) => r.status === "due_soon").length;
  const upcomingCount = reminders.filter((r) => r.status === "upcoming").length;

  const getBadgeStyle = (status) => {
    if (status === "overdue") {
      return { background: "#fee2e2", color: "#b91c1c" };
    }
    if (status === "due_soon") {
      return { background: "#ffedd5", color: "#c2410c" };
    }
    return { background: "#dcfce7", color: "#15803d" };
  };

  const getDaysLabel = (days) => {
    if (days < 0) {
      const abs = Math.abs(days);
      return `${abs} ${abs === 1 ? "day" : "days"} overdue`;
    }
    if (days === 0) return "Due today";
    if (days === 1) return "Due tomorrow";
    return `In ${days} days`;
  };

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">REMINDERS</div>
          <h1>Upcoming & overdue</h1>
          <p>Live schedule pulled directly from your backend reminders engine.</p>
        </div>
      </section>

      {error && (
        <p style={{ color: "#dc2626", fontWeight: 500, marginBottom: "1rem" }}>
          {error}
        </p>
      )}

      <div
        className="panel"
        style={{
          padding: "1.25rem 1.5rem",
          marginBottom: "1.5rem",
          display: "flex",
          flexWrap: "wrap",
          gap: "1rem",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1.25rem", alignItems: "center" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", fontWeight: 600 }}>
            Window:
            <select
              value={daysAhead}
              onChange={(e) => setDaysAhead(Number(e.target.value))}
              style={{
                padding: "0.45rem 0.65rem",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                fontSize: "0.9rem",
              }}
            >
              <option value={7}>Next 7 days</option>
              <option value={14}>Next 14 days</option>
              <option value={30}>Next 30 days</option>
              <option value={90}>Next 90 days</option>
              <option value={365}>Next year</option>
            </select>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.9rem", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={includeOverdue}
              onChange={(e) => setIncludeOverdue(e.target.checked)}
            />
            Include overdue
          </label>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", fontSize: "0.85rem", fontWeight: 600 }}>
          <span style={{ padding: "0.25rem 0.6rem", borderRadius: "999px", background: "#fee2e2", color: "#b91c1c" }}>
            {overdueCount} Overdue
          </span>
          <span style={{ padding: "0.25rem 0.6rem", borderRadius: "999px", background: "#ffedd5", color: "#c2410c" }}>
            {dueSoonCount} Due soon
          </span>
          <span style={{ padding: "0.25rem 0.6rem", borderRadius: "999px", background: "#dcfce7", color: "#15803d" }}>
            {upcomingCount} Upcoming
          </span>
        </div>
      </div>

      <div className="panel" style={{ padding: "1.5rem" }}>
        <div className="panel-heading" style={{ marginBottom: "1rem" }}>
          <div>
            <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Bell size={18} /> Reminders
            </h2>
            <p>
              {reminders.length} {reminders.length === 1 ? "item" : "items"} matching your filter
            </p>
          </div>
        </div>

        {loading ? (
          <p style={{ margin: 0 }}>Loading reminders...</p>
        ) : reminders.length === 0 ? (
          <p style={{ color: "#6b7280", margin: 0 }}>
            All caught up! No reminders due in this window.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {reminders.map((item) => (
              <div
                key={`${item.item_type}-${item.id}`}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  padding: "0.9rem 1rem",
                  border: "1px solid #f3f4f6",
                  borderRadius: "10px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                  <div
                    style={{
                      width: "38px",
                      height: "38px",
                      borderRadius: "10px",
                      display: "grid",
                      placeItems: "center",
                      background: item.item_type === "vaccination" ? "#eff6ff" : "#f5f3ff",
                      color: item.item_type === "vaccination" ? "#2563eb" : "#7c3aed",
                    }}
                  >
                    {item.item_type === "vaccination" ? (
                      <Syringe size={18} />
                    ) : (
                      <Stethoscope size={18} />
                    )}
                  </div>

                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>
                      {item.pet_name} · {item.title}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "0.75rem",
                        fontSize: "0.85rem",
                        color: "#6b7280",
                        marginTop: "0.2rem",
                      }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                        <CalendarDays size={13} /> {item.due_date}
                      </span>
                      <span style={{ textTransform: "capitalize" }}>
                        {item.item_type}
                      </span>
                      {item.notes && <span>· {item.notes}</span>}
                    </div>
                  </div>
                </div>

                <span
                  style={{
                    ...getBadgeStyle(item.status),
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    padding: "0.3rem 0.7rem",
                    borderRadius: "999px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                  }}
                >
                  {item.status === "overdue" ? (
                    <AlertCircle size={13} />
                  ) : (
                    <Clock3 size={13} />
                  )}
                  {getDaysLabel(item.days_until_due)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}