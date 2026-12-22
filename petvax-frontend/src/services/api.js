
import axios from "axios";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000",
});

// GET: Retrieve all pets
export const getPets = () => {
    return api.get("/pets/");
};

// POST: Register a new pet
export const createPet = (petData) => {
    return api.post("/pets/", petData);
};

export default api;
