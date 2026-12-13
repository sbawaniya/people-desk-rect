import { createAsyncThunk } from "@reduxjs/toolkit";
import { employeeService } from "../../services/employeeService.js";

export const fetchEmployees = createAsyncThunk(
  "employees/fetchEmployees",
  (_, { signal }) => employeeService.getAll(signal),
);

export const addEmployee = createAsyncThunk(
  "employees/addEmployee",
  async (employee, { getState, rejectWithValue, signal }) => {
    const { addedEmployees, records } = getState().employees;
    const email = employee.email.trim().toLowerCase();
    const duplicate = [...addedEmployees, ...records].some(
      (record) => record.email?.trim().toLowerCase() === email,
    );
    if (duplicate) {
      return rejectWithValue(
        "An employee with this email has already been added.",
      );
    }

    try {
      return await employeeService.create(employee, signal);
    } catch (error) {
      if (signal.aborted) throw error;
      return rejectWithValue(
        error instanceof Error ? error.message : "Unable to add this employee.",
      );
    }
  },
  {
    condition: (_, { getState }) =>
      getState().employees.addStatus !== "loading",
  },
);
