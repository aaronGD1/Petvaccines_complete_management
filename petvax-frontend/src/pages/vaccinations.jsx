import { useEffect, useState } from "react";
import { Plus, Trash2, Syringe, CalendarDays, Pencil, X } from "lucide-react";
import {
  getPets,
  getVaccinations,
  createVaccination,
  updateVaccination,
  deleteVaccination,
} from "../services/api";

export default function Vaccinations() {
  const [pets, setPets] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    pet_id: "",
    vaccine_name: "",
    date_administered: "",
    next_due_date: "",
    notes: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [petsRes, vaxRes] = await Promise.all([
        getPets(),
        getVaccinations(),
      ]);
      setPets(petsRes.data);
      setVaccinations(vaxRes.data);
      if (petsRes.data.length > 0 && !formData.pet_id) {
        setFormData((prev) => ({ ...prev, pet_id: String(petsRes.data[0].id) }));
      }
      setError("");
    } catch (err) {
      setError("Failed to load pets or vaccinations. Make sure your backend is running.");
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
      vaccine_name: "",
      date_administered: "",
      next_due_date: "",
      notes: "",
    }));
  };

  const handleEdit = (vax) => {
    setError("");
    setMessage("");
    setEditingId(vax.id);
    setFormData({
      pet_id: String(vax.pet_id),
      vaccine_name: vax.vaccine_name,
      date_administered: vax.date_administered,
      next_due_date: vax.next_due_date || "",
      notes: vax.notes || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!formData.pet_id || !formData.vaccine_name.trim() || !formData.date_administered) {
      setError("Please select a pet, vaccine name, and date administered.");
      return;
    }

    if (
      formData.next_due_date &&
      formData.next_due_date < formData.date_administered
    ) {
      setError("Next due date cannot be earlier than the date administered.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        vaccine_name: formData.vaccine_name.trim(),
        date_administered: formData.date_administered,
        next_due_date: formData.next_due_date || null,
        notes: formData.notes.trim() || null,
      };

      if (editingId) {
        await updateVaccination(editingId, payload);
        setMessage(`Updated ${payload.vaccine_name} record!`);
      } else {
        await createVaccination(Number(formData.pet_id), payload);
        setMessage(`Saved ${payload.vaccine_name} record!`);
      }

      resetForm();
      await fetchData();
    } catch (err) {
      setError(
        editingId
          ? "Failed to update vaccination. Check your backend PATCH route."
          : "Failed to save vaccination. Please check your inputs and backend connection."
      );
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (vax) => {
    const confirmed = window.confirm(
      `Delete ${vax.vaccine_name} record for ${getPetName(vax.pet_id)}?`
    );
    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await deleteVaccination(vax.id);
      if (editingId === vax.id) resetForm();
      setVaccinations((prev) => prev.filter((item) => item.id !== vax.id));
    } catch (err) {
      setError("Failed to delete vaccination.");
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
        <p>Loading vaccinations...</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">VACCINATIONS</div>
          <h1>Vaccination records</h1>
          <p>Track every vaccine, dose date, and next due date in one place.</p>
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
              <Syringe size={18} />
              {editingId ? "Edit vaccination" : "Log new vaccination"}
            </h2>
            <p>
              {editingId
                ? `Updating record for ${getPetName(formData.pet_id)}.`
                : "Add a completed dose and optional booster reminder date."}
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
              <label htmlFor="vax-pet" style={labelStyle}>
                Pet *
              </label>
              <select
                id="vax-pet"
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
              <label htmlFor="vax-name" style={labelStyle}>
                Vaccine Name *
              </label>
              <input
                id="vax-name"
                type="text"
                name="vaccine_name"
                value={formData.vaccine_name}
                onChange={handleChange}
                placeholder="e.g., Rabies"
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="vax-date" style={labelStyle}>
                Date Administered *
              </label>
              <input
                id="vax-date"
                type="date"
                name="date_administered"
                value={formData.date_administered}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="vax-due" style={labelStyle}>
                Next Due Date (optional)
              </label>
              <input
                id="vax-due"
                type="date"
                name="next_due_date"
                value={formData.next_due_date}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="vax-notes" style={labelStyle}>
                Notes (optional)
              </label>
              <input
                id="vax-notes"
                type="text"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="e.g., Annual booster"
                style={inputStyle}
              />
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="submit" className="primary-btn" disabled={saving}>
                <Plus size={17} />{" "}
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "Add Vaccination"}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="panel" style={{ padding: "1.5rem" }}>
        <div className="panel-heading" style={{ marginBottom: "1rem" }}>
          <div>
            <h2>Recorded vaccinations</h2>
            <p>
              {vaccinations.length}{" "}
              {vaccinations.length === 1 ? "record" : "records"} total
            </p>
          </div>
        </div>

        {vaccinations.length === 0 ? (
          <p style={{ color: "#6b7280", margin: 0 }}>
            No vaccinations recorded yet. Use the form above to add one!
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
                  <th style={{ padding: "0.75rem" }}>Vaccine</th>
                  <th style={{ padding: "0.75rem" }}>Date Administered</th>
                  <th style={{ padding: "0.75rem" }}>Next Due</th>
                  <th style={{ padding: "0.75rem" }}>Notes</th>
                  <th style={{ padding: "0.75rem", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vaccinations.map((vax) => (
                  <tr
                    key={vax.id}
                    style={{ borderBottom: "1px solid #f3f4f6" }}
                  >
                    <td style={{ padding: "0.75rem", fontWeight: 600 }}>
                      {getPetName(vax.pet_id)}
                    </td>
                    <td style={{ padding: "0.75rem" }}>
                      <span className="status-pill scheduled">
                        {vax.vaccine_name}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem" }}>{vax.date_administered}</td>
                    <td style={{ padding: "0.75rem" }}>
                      {vax.next_due_date ? (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                          <CalendarDays size={14} /> {vax.next_due_date}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td style={{ padding: "0.75rem", color: "#6b7280" }}>
                      {vax.notes || "—"}
                    </td>
                    <td style={{ padding: "0.75rem", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "0.35rem" }}>
                        <button
                          className="icon-btn"
                          aria-label={`Edit ${vax.vaccine_name}`}
                          title={`Edit ${vax.vaccine_name}`}
                          onClick={() => handleEdit(vax)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="icon-btn"
                          aria-label={`Delete ${vax.vaccine_name}`}
                          title={`Delete ${vax.vaccine_name}`}
                          onClick={() => handleDelete(vax)}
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