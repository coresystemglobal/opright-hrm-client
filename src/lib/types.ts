/** Shapes returned by the Nest API (dates arrive as ISO strings, Decimals as strings). */

export type Paged<T> = { data: T[]; meta: { total: number; page: number; limit: number; totalPages: number } };
export type Person = { id: string; firstName: string; lastName: string; avatarUrl?: string | null; jobTitle?: string | null };

export type EmployeeListItem = Person & {
  employeeNumber: string;
  email: string;
  phone: string | null;
  status: string;
  employmentType: string;
  location: string | null;
  workMode: string | null;
  hireDate: string;
  department: { id: string; name: string } | null;
  manager: { id: string; firstName: string; lastName: string } | null;
};

export type EmployeeDetail = EmployeeListItem & {
  userId: string | null;
  departmentId: string | null;
  jobTitleId: string | null;
  managerId: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  address?: Record<string, string> | null;
  emergencyContact?: Record<string, string> | null;
  bankDetails?: Record<string, string> | null;
  skills: string[];
  baseSalary?: string | null;
  salaryCurrency: string;
  payFrequency: string;
  terminationDate: string | null;
  manager: (Person & { jobTitle: string }) | null;
  directReports: Person[];
};

export type Department = { id: string; name: string; code: string | null; description: string | null; headcount: number; head: Person | null; parentId: string | null };
export type OrgNode = Person & { managerId: string | null; department: { name: string } | null; reports: OrgNode[] };

export type LeaveType = { id: string; name: string; code: string; description: string | null; color: string | null; isPaid: boolean; annualAllowance: number; carryOverLimit: number; requiresApproval: boolean; minNoticeDays: number; maxConsecutiveDays: number | null; isActive: boolean };
export type LeaveBalance = { leaveType: LeaveType; year: number; entitled: number; carriedOver: number; used: number; pending: number; available: number };
export type LeaveRequest = {
  id: string;
  startDate: string;
  endDate: string;
  days: number;
  halfDay: boolean;
  reason: string | null;
  status: string;
  decisionNote: string | null;
  createdAt: string;
  decidedAt: string | null;
  leaveType: { id: string; name: string; code: string; color: string | null; isPaid: boolean };
  employee: Person & { department: { name: string } | null };
  approver: { id: string; firstName: string; lastName: string } | null;
};
export type Holiday = { id: string; name: string; date: string; isRecurring: boolean };

export type AttendanceRecord = { id: string; date: string; clockIn: string; clockOut: string | null; status: string; breakMinutes: number; notes: string | null; hours: number | null; source: string };
export type AttendanceToday = { clockedIn: boolean; currentSession: AttendanceRecord | null; todayRecords: AttendanceRecord[]; todayHours: number; weekHours: number; policy: { workDayStart: string; timezone: string } };
export type AttendanceHistory = { from: string; to: string; records: AttendanceRecord[]; summary: { workingDays: number; daysPresent: number; attendanceRate: number; lateDays: number; totalHours: number; averageHours: number } };
export type TeamAttendance = {
  date: string;
  summary: { total: number; present: number; late: number; onLeave: number; absent: number };
  employees: (Person & { department: { name: string } | null; state: string; status: string | null; leaveType: string | null; clockIn: string | null; clockOut: string | null; hours: number })[];
};

export type PayLine = { code: string; name: string; amount: number };
export type Payslip = {
  id: string;
  currency: string;
  grossPay: string;
  totalDeductions: string;
  netPay: string;
  earnings: PayLine[];
  deductions: PayLine[];
  payrollRun: { periodStart: string; periodEnd: string; payDate: string; status: string };
  employee?: Person & { employeeNumber: string; department: { name: string } | null; bankDetails?: Record<string, string> | null };
};
export type PayrollRun = { id: string; periodStart: string; periodEnd: string; payDate: string; status: string; currency: string; employeeCount: number; totalGross: string; totalDeductions: string; totalNet: string; notes: string | null; approvedAt: string | null; paidAt: string | null; createdAt: string };
export type PayComponent = { id?: string; code: string; name: string; type: "EARNING" | "DEDUCTION"; calc: "PERCENT_OF_BASE" | "FIXED"; value: number; taxable?: boolean; preTax?: boolean };
export type PayrollConfig = { currency: string; payFrequency: string; payDay: number; components: PayComponent[]; taxBands: { upTo: number | null; rate: number }[] };

export type Goal = { id: string; title: string; description: string | null; category: string | null; progress: number; status: string; dueDate: string | null; keyResults: { title: string; current: number; target: number; unit?: string }[]; cycle: { id: string; name: string } | null };
export type ReviewCycle = { id: string; name: string; type: string; startDate: string; endDate: string; selfReviewDue: string | null; managerReviewDue: string | null; status: string; competencies: string[]; progress: { total: number; submitted: number; percent: number } };
export type Review = {
  id: string;
  type: string;
  status: string;
  ratings: Record<string, { rating: number; comment?: string }>;
  overallRating: number | null;
  strengths: string | null;
  improvements: string | null;
  submittedAt: string | null;
  employee: Person;
  reviewer: Person;
  cycle: ReviewCycle & { competencies: string[] };
  goals?: Goal[];
};

export type Course = { id: string; title: string; description: string; category: string; level: string; format: string; durationMinutes: number; instructor: string | null; thumbnailUrl: string | null; isMandatory: boolean; isPublished: boolean; lessonCount: number; enrolledCount: number; averageRating: number | null; myEnrollment: { status: string; progress: number } | null; modules?: { title: string; lessons: { id: string; title: string; durationMinutes?: number }[] }[] };
export type Enrollment = { id: string; status: string; progress: number; completedLessons: string[]; dueDate: string | null; rating: number | null; completedAt: string | null; course: { id: string; title: string; category: string; thumbnailUrl: string | null; durationMinutes: number; isMandatory: boolean; format: string } };

export type BenefitPlan = { id: string; name: string; category: string; provider: string | null; description: string | null; coverageOptions: { level: string; employeeCost: number; employerCost: number }[]; enrollmentOpen: boolean; enrollmentEnd: string | null; isActive: boolean; myEnrollment: BenefitEnrollment | null };
export type BenefitEnrollment = { id: string; planId: string; coverageLevel: string; status: string; employeeCost: string; employerCost: string; effectiveDate: string; dependents: { name: string; relationship: string }[]; plan?: BenefitPlan };

export type Notification = { id: string; type: string; title: string; message: string; isRead: boolean; createdAt: string; metadata: { link?: string } & Record<string, unknown> };
export type AuditEntry = { id: string; action: string; entityType: string; entityId: string; createdAt: string; ipAddress: string | null; newValues: unknown; actor: { firstName: string; lastName: string; email: string; avatarUrl: string | null } | null };

export type Job = { id: string; title: string; department: string | null; location: string; employmentType: string; experienceLevel: string; status: string; description: string; requirements: string; salaryMin: number | null; salaryMax: number | null; currency: string; createdAt: string; publishedAt: string | null; customFields: Record<string, unknown>; _count?: { applications: number } };
export type Application = {
  id: string;
  stage: string;
  rating: number | null;
  appliedAt: string;
  candidate: { id: string; firstName: string; lastName: string; email: string; currentTitle: string | null; currentCompany: string | null; tags: string[] };
  job: { id: string; title: string; department: string | null };
  interviews: { id: string; title: string; scheduledAt: string }[];
  _count: { comments: number };
};

export type JobTitle = { id: string; name: string; code: string; departmentId: string; department: { id: string; name: string } | null; isActive: boolean; employeeCount?: number };
