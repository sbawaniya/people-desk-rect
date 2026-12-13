import { configureStore } from "@reduxjs/toolkit";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import employeeReducer from "../features/employees/employeeSlice.js";
import { employeeService } from "../services/employeeService.js";
import AddEmployee from "./AddEmployee.jsx";

function renderAddEmployee() {
  const store = configureStore({ reducer: { employees: employeeReducer } });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <AddEmployee />
      </MemoryRouter>
    </Provider>,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("AddEmployee", () => {
  it("asks for confirmation before clearing entered form data", () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    renderAddEmployee();

    const firstName = screen.getByLabelText(/first name/i);
    fireEvent.change(firstName, { target: { value: "Alex" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear form" }));

    expect(confirm).toHaveBeenCalledWith("Clear all entered employee details?");
    expect(firstName.value).toBe("Alex");
  });

  it("aborts an in-flight create request when leaving the form", () => {
    let requestSignal;
    vi.spyOn(employeeService, "create").mockImplementation((_, signal) => {
      requestSignal = signal;
      return new Promise(() => {});
    });
    const { unmount } = renderAddEmployee();

    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Alex" },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Morgan" },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "alex@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/phone number/i), {
      target: { value: "555-0100" },
    });
    fireEvent.change(screen.getByLabelText("Age *"), {
      target: { value: "30" },
    });
    fireEvent.change(screen.getByLabelText("Gender *"), {
      target: { value: "Male" },
    });
    fireEvent.change(screen.getByLabelText(/department/i), {
      target: { value: "Engineering" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add employee" }));

    expect(requestSignal.aborted).toBe(false);
    unmount();
    expect(requestSignal.aborted).toBe(true);
  });
});
