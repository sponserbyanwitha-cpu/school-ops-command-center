import { useHR } from "./context";

export type Employee = {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  manager: string;
  joining_date: string | null;
  basic_salary: number;
  status: string;
  created_by: string | null;
  created_at: string;
};
export type EmployeeInput = Partial<Employee>;

const departmentMappings: Record<string, string> = {
  finance: "Management",
  it: "DevOps",
  marketing: "Sales",
  operations: "Management",
};

export const demoEmployees: Employee[] = [
  {
    id: "demo-1",
    code: "EMP001",
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+91 98765 41001",
    department: "IT",
    role: "Software Engineer",
    manager: "Amit Sharma",
    joining_date: "2024-04-08",
    basic_salary: 78000,
    status: "Active",
    created_by: null,
    created_at: "2024-04-08T09:00:00Z",
  },
  {
    id: "demo-2",
    code: "EMP002",
    name: "Jane Smith",
    email: "jane.smith@example.com",
    phone: "+91 98765 41002",
    department: "Marketing",
    role: "Marketing Manager",
    manager: "Sunita Rao",
    joining_date: "2023-08-14",
    basic_salary: 92000,
    status: "Active",
    created_by: null,
    created_at: "2023-08-14T09:00:00Z",
  },
  {
    id: "demo-3",
    code: "EMP003",
    name: "Bob Johnson",
    email: "bob.johnson@example.com",
    phone: "+91 98765 41003",
    department: "Finance",
    role: "Accountant",
    manager: "Neha Mehta",
    joining_date: "2022-11-21",
    basic_salary: 68000,
    status: "On Leave",
    created_by: null,
    created_at: "2022-11-21T09:00:00Z",
  },
  {
    id: "demo-4",
    code: "EMP004",
    name: "Alice Brown",
    email: "alice.brown@example.com",
    phone: "+91 98765 41004",
    department: "Operations",
    role: "Operations Analyst",
    manager: "Ravi Kumar",
    joining_date: "2024-01-15",
    basic_salary: 61000,
    status: "Active",
    created_by: null,
    created_at: "2024-01-15T09:00:00Z",
  },
  {
    id: "demo-5",
    code: "EMP005",
    name: "Charlie Wilson",
    email: "charlie.wilson@example.com",
    phone: "+91 98765 41005",
    department: "IT",
    role: "Senior Developer",
    manager: "Amit Sharma",
    joining_date: "2021-06-02",
    basic_salary: 105000,
    status: "Active",
    created_by: null,
    created_at: "2021-06-02T09:00:00Z",
  },
];

type MutateOptions = { onSuccess?: () => void; onError?: (error: Error) => void };

/** Employees are kept in this browser (see HRProvider); the hooks keep the query-style shape the pages use. */
export function useEmployees() {
  const { savedEmployees, sessionEmployees } = useHR();
  const employees = [...savedEmployees, ...sessionEmployees].map((employee) => ({
    ...employee,
    department:
      departmentMappings[employee.department?.trim().toLowerCase() ?? ""] ?? employee.department,
  }));
  return { data: employees, isLoading: false, isError: false, isDemoData: false };
}

export function useSaveEmployee() {
  const { sessionEmployees, setSessionEmployees, setSavedEmployees } = useHR();
  return {
    isPending: false,
    mutate(e: EmployeeInput, options?: MutateOptions) {
      if (e.id && sessionEmployees.some((row) => row.id === e.id)) {
        setSessionEmployees((old) => old.map((row) => (row.id === e.id ? { ...row, ...e } : row)));
      } else if (e.id) {
        setSavedEmployees((old) => old.map((row) => (row.id === e.id ? { ...row, ...e } : row)));
      } else {
        setSavedEmployees((old) => [
          ...old,
          {
            code: "",
            name: "",
            email: "",
            phone: "",
            department: "",
            role: "",
            manager: "",
            joining_date: null,
            basic_salary: 0,
            status: "Active",
            created_by: null,
            ...e,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
          },
        ]);
      }
      options?.onSuccess?.();
    },
  };
}

export function useDeleteEmployee() {
  const { setSessionEmployees, setSavedEmployees } = useHR();
  return {
    isPending: false,
    mutate(id: string, options?: MutateOptions) {
      setSessionEmployees((old) => old.filter((row) => row.id !== id));
      setSavedEmployees((old) => old.filter((row) => row.id !== id));
      options?.onSuccess?.();
    },
  };
}

/** Inclusive calendar days between two ISO dates (0 if invalid or reversed). */
export function leaveDays(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Number.isFinite(ms) && ms >= 0 ? Math.round(ms / 86400000) + 1 : 0;
}
