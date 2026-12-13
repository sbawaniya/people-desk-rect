import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { fetchEmployees } from "../features/employees/employeeThunks.js";

const REFRESH_INTERVAL = 60_000;

export function useEmployeePolling() {
  const dispatch = useDispatch();

  useEffect(() => {
    let activeRequest = null;
    let intervalId;

    const refresh = () => {
      if (activeRequest) return;
      const request = dispatch(fetchEmployees());
      activeRequest = request;
      request.finally(() => {
        if (activeRequest === request) activeRequest = null;
      });
    };

    const kickoffId = window.setTimeout(() => {
      refresh();
      intervalId = window.setInterval(refresh, REFRESH_INTERVAL);
    }, 0);

    return () => {
      window.clearTimeout(kickoffId);
      window.clearInterval(intervalId);
      activeRequest?.abort();
    };
  }, [dispatch]);
}
