import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import employeeReducer from "./employeeSlice.js";
import { addEmployee, fetchEmployees } from "./employeeThunks.js";
import { employeeService } from "../../services/employeeService.js";

const employee = {
  id: 1,
  firstName: "Alex",
  lastName: "Morgan",
  email: "alex@example.com",
};

function createStore() {
  return configureStore({ reducer: { employees: employeeReducer } });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("employee reducer and thunks", () => {
  it("keeps the newest fetch result when an older request finishes later", () => {
    const olderPending = fetchEmployees.pending("older");
    const newerPending = fetchEmployees.pending("newer");
    const olderResult = fetchEmployees.fulfilled([employee], "older");
    const newerResult = fetchEmployees.fulfilled(
      [{ ...employee, id: 2 }],
      "newer",
    );

    let state = employeeReducer(undefined, olderPending);
    state = employeeReducer(state, newerPending);
    state = employeeReducer(state, olderResult);
    expect(state.records).toEqual([]);
    expect(state.fetchStatus).toBe("loading");

    state = employeeReducer(state, newerResult);
    expect(state.records).toEqual([{ ...employee, id: 2 }]);
    expect(state.fetchStatus).toBe("succeeded");
    expect(state.fetchRequestId).toBeNull();
  });

  it("does not submit an employee with a duplicate email", async () => {
    const store = createStore();
    store.dispatch(fetchEmployees.pending("fetch"));
    store.dispatch(fetchEmployees.fulfilled([employee], "fetch"));
    const createSpy = vi.spyOn(employeeService, "create");

    const result = await store.dispatch(
      addEmployee({ ...employee, email: "  ALEX@EXAMPLE.COM " }),
    );

    expect(addEmployee.rejected.match(result)).toBe(true);
    expect(result.payload).toMatch(/already been added/i);
    expect(createSpy).not.toHaveBeenCalled();
  });

  it("allows only one add request at a time", async () => {
    const store = createStore();
    let finishRequest;
    vi.spyOn(employeeService, "create").mockReturnValue(
      new Promise((resolve) => {
        finishRequest = resolve;
      }),
    );

    const firstRequest = store.dispatch(addEmployee(employee));
    const secondRequest = await store.dispatch(
      addEmployee({ ...employee, email: "another@example.com" }),
    );
    expect(addEmployee.rejected.match(secondRequest)).toBe(true);
    expect(secondRequest.meta.condition).toBe(true);
    expect(employeeService.create).toHaveBeenCalledTimes(1);

    finishRequest({ ...employee, id: 2 });
    await firstRequest;
    expect(store.getState().employees.addedEmployees).toHaveLength(1);
  });
});
