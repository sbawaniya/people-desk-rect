import { apiClient } from "./apiClient.js";

export const employeeService = {
  async getAll(signal) {
    const data = await apiClient.get("/users", {
      params: { limit: 0 },
      signal,
    });
    if (!data || !Array.isArray(data.users)) {
      throw new Error("The server returned an invalid employee list.");
    }
    return data.users;
  },

  async create(employee, signal) {
    const createdEmployee = await apiClient.post("/users/add", employee, {
      signal,
    });
    if (!createdEmployee || typeof createdEmployee.id === "undefined") {
      throw new Error("The server did not confirm the employee was created.");
    }
    return createdEmployee;
  },
};
