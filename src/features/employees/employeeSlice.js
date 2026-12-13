import { createSelector, createSlice } from "@reduxjs/toolkit";
import { addEmployee, fetchEmployees } from "./employeeThunks.js";

const initialState = {
  records: [],
  addedEmployees: [],
  fetchStatus: "idle",
  fetchError: null,
  fetchRequestId: null,
  addStatus: "idle",
  addError: null,
  lastRefreshed: null,
};

const employeeSlice = createSlice({
  name: "employees",
  initialState,
  reducers: {
    clearAddStatus(state) {
      state.addStatus = "idle";
      state.addError = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchEmployees.pending, (state, action) => {
        state.fetchStatus = "loading";
        state.fetchError = null;
        state.fetchRequestId = action.meta.requestId;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return;
        state.fetchStatus = "succeeded";
        state.records = action.payload;
        state.lastRefreshed = new Date().toISOString();
        state.fetchRequestId = null;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return;
        state.fetchRequestId = null;
        if (action.meta.aborted) {
          state.fetchStatus = "idle";
          return;
        }
        state.fetchStatus = "failed";
        state.fetchError = action.error.message || "Unable to load employees.";
      })
      .addCase(addEmployee.pending, (state) => {
        state.addStatus = "loading";
        state.addError = null;
      })
      .addCase(addEmployee.fulfilled, (state, action) => {
        state.addStatus = "succeeded";
        state.addedEmployees.unshift(action.payload);
      })
      .addCase(addEmployee.rejected, (state, action) => {
        if (action.meta.aborted || action.meta.condition) {
          state.addStatus = "idle";
          state.addError = null;
          return;
        }
        state.addStatus = "failed";
        state.addError =
          action.payload ||
          action.error.message ||
          "Unable to add this employee.";
      });
  },
});

export const { clearAddStatus } = employeeSlice.actions;
export const selectEmployees = createSelector(
  [
    (state) => state.employees.addedEmployees,
    (state) => state.employees.records,
  ],
  (localRecords, records) => {
    const localIds = new Set(localRecords.map((employee) => employee.id));
    return [
      ...localRecords,
      ...records.filter((employee) => !localIds.has(employee.id)),
    ];
  },
);
export default employeeSlice.reducer;
