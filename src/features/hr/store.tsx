import { useCallback, useRef, useState, type ReactNode } from "react";
import { initialJobs, demoPayrollRows, normalizePayrollRow, type PayrollRow } from "./data";
import { initialCandidates, candidateEmployee } from "./recruitment-data";
import { demoEmployees, type Employee } from "./db";
import { useCloudState } from "@/lib/cloud-state";
import {
  HRContext,
  type ActivityEntry,
  type EmployeeCredential,
  type EmployeeModuleAccess,
  type PayrollCorrectionRequest,
  type Role,
} from "./context";
import { createDemoAttendance, createDemoTimeOff } from "./time-off-data";
import type { EmployeeDocument } from "./employee-documents-data";
/** State saved in this browser under "hr.suite.<name>", so HR edits survive a reload. */
function useSaved<T>(name: string, initial: T | (() => T)) {
  const [first] = useState(initial);
  return useCloudState<T>(`hr.suite.${name}`, first);
}

export function HRProvider({
  children,
  initialRole = "Admin",
}: {
  children: ReactNode;
  initialRole?: Role;
}) {
  const [candidates, setCandidates] = useSaved("candidates", initialCandidates);
  const [sessionEmployees, setSessionEmployees] = useSaved<Employee[]>("hires", () =>
    initialCandidates
      .filter((c) => c.employeeId)
      .map((c) => {
        const job = initialJobs.find((j) => j.id === c.jobId);
        return candidateEmployee(c, job?.title ?? "", job?.department ?? "", "2026-11-24");
      }),
  );
  const [savedEmployees, setSavedEmployees] = useSaved<Employee[]>("employees", demoEmployees);
  const [jobs, setJobs] = useSaved("jobs", initialJobs);
  const [payroll, setPayroll] = useSaved<PayrollRow[]>("payroll", () =>
    demoPayrollRows.map(normalizePayrollRow),
  );
  const [payrollSheets, setPayrollSheets] = useSaved<Record<string, PayrollRow[]>>(
    "payrollSheets",
    () => ({
      [new Date().toISOString().slice(0, 7)]: demoPayrollRows.map(normalizePayrollRow),
    }),
  );
  const [savedPayroll, setSavedPayroll] = useSaved<PayrollRow[] | null>("savedPayroll", () =>
    demoPayrollRows.map(normalizePayrollRow),
  );
  const [payrollCorrectionRequests, setPayrollCorrectionRequests] = useSaved<
    PayrollCorrectionRequest[]
  >("payrollCorrections", []);
  const [leaveRequests, setLeaveRequests] = useSaved("leave", createDemoTimeOff);
  const [attendance, setAttendance] = useSaved("attendance", createDemoAttendance);
  const [employeeDocuments, setEmployeeDocuments] = useState<EmployeeDocument[]>([]);
  const [employeeModuleAccess, setEmployeeModuleAccess] = useSaved<EmployeeModuleAccess[]>(
    "moduleAccess",
    [],
  );
  const [employeeCredentials, setEmployeeCredentials] = useState<EmployeeCredential[]>([]);
  const [role, setRole] = useState<Role>(initialRole);
  const [activity, setActivity] = useSaved<ActivityEntry[]>("activity", [
    {
      id: "seed-1",
      at: "2026-11-24T09:30:00Z",
      who: "HR Manager",
      action: "Hired candidate",
      detail: "Neha Joshi joined as Marketing Manager",
    },
    {
      id: "seed-2",
      at: "2026-11-23T10:00:00Z",
      who: "Team Lead",
      action: "Added interview note",
      detail: "Arjun Patel · screening completed",
    },
    {
      id: "seed-3",
      at: "2026-11-22T15:20:00Z",
      who: "Recruiter",
      action: "Moved candidate",
      detail: "Rohan Kapoor advanced to Offer",
    },
    {
      id: "seed-4",
      at: "2026-11-21T11:45:00Z",
      who: "Finance Lead",
      action: "Updated payroll",
      detail: "November payroll review started",
    },
  ]);
  const logActivity = useCallback(
    (action: string, detail: string) =>
      setActivity((old) => [
        {
          id: `${Date.now()}-${old.length}`,
          at: new Date().toISOString(),
          who: roleRef.current,
          action,
          detail,
        },
        ...old,
      ]),
    [],
  );
  const roleRef = useRef(role);
  roleRef.current = role;
  return (
    <HRContext.Provider
      value={{
        candidates,
        setCandidates,
        savedEmployees,
        setSavedEmployees,
        sessionEmployees,
        setSessionEmployees,
        jobs,
        setJobs,
        payroll,
        setPayroll,
        payrollSheets,
        setPayrollSheets,
        savedPayroll,
        setSavedPayroll,
        payrollCorrectionRequests,
        setPayrollCorrectionRequests,
        leaveRequests,
        setLeaveRequests,
        attendance,
        setAttendance,
        employeeDocuments,
        setEmployeeDocuments,
        employeeModuleAccess,
        setEmployeeModuleAccess,
        employeeCredentials,
        setEmployeeCredentials,
        role,
        setRole,
        activity,
        logActivity,
      }}
    >
      {children}
    </HRContext.Provider>
  );
}
