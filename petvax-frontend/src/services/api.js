import axios from "axios";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000",
});

// Automatically attach the JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// GET: Retrieve all pets
export const getPets = () => {
    return api.get("/pets/");
};

// POST: Register a new pet
export const createPet = (petData) => {
    return api.post("/pets/", petData);
};

// PATCH: Update an existing pet
export const updatePet = (petId, petData) => {
    return api.patch(`/pets/${petId}`, petData);
};

// DELETE: Remove a pet by id
export const deletePet = (petId) => {
    return api.delete(`/pets/${petId}`);
};

export const getVaccinations = () => api.get("/vaccinations/");

export const getPetVaccinations = (petId) =>
  api.get(`/pets/${petId}/vaccinations/`);

export const createVaccination = (petId, vaccinationData) =>
  api.post(`/pets/${petId}/vaccinations/`, vaccinationData);

export const updateVaccination = (vaccinationId, vaccinationData) =>
  api.patch(`/vaccinations/${vaccinationId}`, vaccinationData);

export const deleteVaccination = (vaccinationId) =>
  api.delete(`/vaccinations/${vaccinationId}`);

export const getAppointments = () => api.get("/appointments/");

export const createAppointment = (petId, appointmentData) =>
  api.post(`/pets/${petId}/appointments/`, appointmentData);

export const updateAppointment = (appointmentId, appointmentData) =>
  api.patch(`/appointments/${appointmentId}`, appointmentData);

export const deleteAppointment = (appointmentId) =>
  api.delete(`/appointments/${appointmentId}`);

export const getReminders = (daysAhead = 30, includeOverdue = true) =>
  api.get("/reminders/", {
    params: { days_ahead: daysAhead, include_overdue: includeOverdue },
  });

export default api;