import { useEffect, useState } from "react";
import { Plus, Trash2, CalendarDays, Clock3, Pencil, X, Stethoscope } from "lucide-react";
import {
  getPets,
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from "../services/api";

export default function Appointments() {
  const [pets, setPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    pet_id: "",
    vet_name: "",
    reason: "",
    appointment_date: "",
    appointment_time: "",
    status: "Scheduled",
    notes: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [petsRes, apptRes] = await Promise.all([
        getPets(),
        getAppointments(),
      ]);
      setPets(petsRes.data);
      setAppointments(apptRes.data);
      if (petsRes.data.length > 0 && !formData.pet_id) {
        setFormData((prev) => ({ ...prev, pet_id: String(petsRes.data[0].id) }));
      }
      setError("");
    } catch (err) {
      setError("Failed to load appointments. Make sure your backend is running.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData((prev) => ({
      pet_id: prev.pet_id || (pets[0] ? String(pets[0].id) : ""),
      vet_name: "",
      reason: "",
      appointment_date: "",
      appointment_time: "",
      status: "Scheduled",
      notes: "",
    }));
  };

  const handleEdit = (appt) => {
    setError("");
    setMessage("");
    setEditingId(appt.id);
    setFormData({
      pet_id: String(appt.pet_id),
      vet_name: appt.vet_name,
      reason: appt.reason,
      appointment_date: appt.appointment_date,
      appointment_time: appt.appointment_time || "",
      status: appt.status || "Scheduled",
      notes: appt.notes || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!formData.pet_id || !formData.vet_name.trim() || !formData.reason.trim() || !formData.appointment_date) {
      setError("Please fill in pet, vet/clinic name, reason, and date.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        vet_name: formData.vet_name.trim(),
        reason: formData.reason.trim(),
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time.trim() || null,
        status: formData.status,
        notes: formData.notes.trim() || null,
      };

      if (editingId) {
        await updateAppointment(editingId, payload);
        setMessage("Appointment updated!");
      } else {
        await createAppointment(Number(formData.pet_id), payload);
        setMessage("Appointment scheduled!");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      setError("Failed to save appointment. Please check your inputs and backend connection.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (appt) => {
    const confirmed = window.confirm(
      `Delete appointment for ${getPetName(appt.pet_id)} on ${appt.appointment_date}?`
    );
    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await deleteAppointment(appt.id);
      if (editingId === appt.id) resetForm();
      setAppointments((prev) => prev.filter((item) => item.id !== appt.id));
    } catch (err) {
      setError("Failed to delete appointment.");
      console.error(err);
    }
  };

  const getPetName = (petId) => {
    const pet = pets.find((p) => p.id === Number(petId));
    return pet ? pet.name : `Pet #${petId}`;
  };

  const inputStyle = {
    width: "100%",
    padding: "0.6rem 0.75rem",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "0.95rem",
  };

  const labelStyle = {
    display: "block",
    fontWeight: 600,
    marginBottom: "0.35rem",
    fontSize: "0.9rem",
  };

  if (loading) {
    return (
      <div className="page-content">
        <p>Loading appointments...</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">APPOINTMENTS</div>
          <h1>Vet appointments</h1>
          <p>Schedule and manage veterinary visits for all your pets.</p>
        </div>
      </section>

      {error && (
        <p style={{ color: "#dc2626", fontWeight: 500, marginBottom: "1rem" }}>
          {error}
        </p>
      )}
      {message && (
        <p style={{ color: "#059669", fontWeight: 500, marginBottom: "1rem" }}>
          {message}
        </p>
      )}

      <div className="panel" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
        <div className="panel-heading" style={{ marginBottom: "1rem" }}>
          <div>
            <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Stethoscope size={18} />
              {editingId ? "Edit appointment" : "Schedule appointment"}
            </h2>
            <p>
              {editingId
                ? `Updating appointment for ${getPetName(formData.pet_id)}.`
                : "Book a check-up, booster visit, or consultation."}
            </p>
          </div>
          {editingId && (
            <button type="button" className="text-btn" onClick={resetForm}>
              <X size={15} /> Cancel
            </button>
          )}
        </div>

        {pets.length === 0 ? (
          <p style={{ margin: 0, color: "#6b7280" }}>
            No pets registered yet. Go to <strong>My pets</strong> to add a pet first.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
              alignItems: "end",
            }}
          >
            <div>
              <label htmlFor="appt-pet" style={labelStyle}>Pet *</label>
              <select
                id="appt-pet"
                name="pet_id"
                value={formData.pet_id}
                onChange={handleChange}
                required
                disabled={Boolean(editingId)}
                style={{
                  ...inputStyle,
                  backgroundColor: editingId ? "#f3f4f6" : "#fff",
                }}
              >
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.name} ({pet.species})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="appt-vet" style={labelStyle}>Vet / Clinic *</label>
              <input
                id="appt-vet"
                type="text"
                name="vet_name"
                value={formData.vet_name}
                onChange={handleChange}
                placeholder="e.g., Dr. Sharma / Paws Clinic"
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="appt-reason" style={labelStyle}>Reason *</label>
              <input
                id="appt-reason"
                type="text"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                placeholder="e.g., Annual check-up"
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="appt-date" style={labelStyle}>Date *</label>
              <input
                id="appt-date"
                type="date"
                name="appointment_date"
                value={formData.appointment_date}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="appt-time" style={labelStyle}>Time (optional)</label>
              <input
                id="appt-time"
                type="text"
                name="appointment_time"
                value={formData.appointment_time}
                onChange={handleChange}
                placeholder="e.g., 10:30 AM"
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="appt-status" style={labelStyle}>Status</label>
              <select
                id="appt-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label htmlFor="appt-notes" style={labelStyle}>Notes (optional)</label>
              <input
                id="appt-notes"
                type="text"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="e.g., Bring previous records"
                style={inputStyle}
              />
            </div>

            <div>
              <button type="submit" className="primary-btn" disabled={saving}>
                <Plus size={17} />{" "}
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "Add Appointment"}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="panel" style={{ padding: "1.5rem" }}>
        <div className="panel-heading" style={{ marginBottom: "1rem" }}>
          <div>
            <h2>Scheduled visits</h2>
            <p>
              {appointments.length}{" "}
              {appointments.length === 1 ? "appointment" : "appointments"} total
            </p>
          </div>
        </div>

        {appointments.length === 0 ? (
          <p style={{ color: "#6b7280", margin: 0 }}>
            No appointments scheduled yet. Use the form above to add one!
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "left",
                fontSize: "0.95rem",
              }}
            >
              <thead>
                <tr style={{ borderBottom: "1px solid #e5e7eb", color: "#6b7280" }}>
                  <th style={{ padding: "0.75rem" }}>Pet</th>
                  <th style={{ padding: "0.75rem" }}>Vet / Clinic</th>
                  <th style={{ padding: "0.75rem" }}>Reason</th>
                  <th style={{ padding: "0.75rem" }}>Date & Time</th>
                  <th style={{ padding: "0.75rem" }}>Status</th>
                  <th style={{ padding: "0.75rem", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr
                    key={appt.id}
                    style={{ borderBottom: "1px solid #f3f4f6" }}
                  >
                    <td style={{ padding: "0.75rem", fontWeight: 600 }}>
                      {getPetName(appt.pet_id)}
                    </td>
                    <td style={{ padding: "0.75rem" }}>{appt.vet_name}</td>
                    <td style={{ padding: "0.75rem" }}>{appt.reason}</td>
                    <td style={{ padding: "0.75rem" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                          <CalendarDays size={14} /> {appt.appointment_date}
                        </span>
                        {appt.appointment_time && (
                          <small style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", color: "#6b7280" }}>
                            <Clock3 size={12} /> {appt.appointment_time}
                          </small>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: "0.75rem" }}>
                      <span className="status-pill scheduled">
                        {appt.status || "Scheduled"}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "0.35rem" }}>
                        <button
                          className="icon-btn"
                          aria-label={`Edit appointment for ${getPetName(appt.pet_id)}`}
                          title="Edit"
                          onClick={() => handleEdit(appt)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="icon-btn"
                          aria-label={`Delete appointment for ${getPetName(appt.pet_id)}`}
                          title="Delete"
                          onClick={() => handleDelete(appt)}
                          style={{ color: "#dc2626" }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}