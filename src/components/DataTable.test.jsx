import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DataTable from "./DataTable.jsx";

const employees = [
  {
    id: 1,
    firstName: "Alex",
    lastName: "Morgan",
    email: "alex@example.com",
    company: { department: "Engineering" },
  },
  {
    id: 2,
    firstName: "Jamie",
    lastName: "Lee",
    email: "jamie@example.com",
    company: { department: "Design" },
  },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("DataTable", () => {
  it("debounces global search while keeping the entered value immediate", () => {
    vi.useFakeTimers();
    render(<DataTable employees={employees} loading={false} />);

    const searchInput = screen.getByPlaceholderText(
      "Search by name, email, department...",
    );
    fireEvent.change(searchInput, { target: { value: "Engineering" } });

    expect(searchInput.value).toBe("Engineering");
    expect(screen.getByText("Jamie")).toBeTruthy();

    act(() => vi.advanceTimersByTime(299));
    expect(screen.getByText("Jamie")).toBeTruthy();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByText("Alex")).toBeTruthy();
    expect(screen.queryByText("Jamie")).toBeNull();
  });
});
