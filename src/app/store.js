import { configureStore } from "@reduxjs/toolkit";
import employeeReducer from "../features/employees/employeeSlice.js";

export const store = configureStore({
  reducer: {
    employees: employeeReducer,
  },
});
