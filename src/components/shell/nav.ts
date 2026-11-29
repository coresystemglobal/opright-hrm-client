/** Who may see an entry: everyone (default), line managers and HR, or HR only. */
export type Access = "all" | "manager" | "hr";
export type NavLink = { label: string; href: string; access?: Access };
export type NavSection = { label: string; icon: string; href: string; match: string; access?: Access; children?: NavLink[] };

/** Consolidated navigation; Stitch generated a slightly different sidebar per screen. */
export const MAIN_NAV: NavSection[] = [
  {
    label: "Dashboard",
    icon: "dashboard",
    href: "/dashboard",
    match: "/dashboard",
    children: [
      { label: "Overview", href: "/dashboard", access: "hr" },
      { label: "My dashboard", href: "/dashboard/employee" },
      { label: "Manager", href: "/dashboard/manager", access: "manager" },
      { label: "Executive", href: "/dashboard/executive", access: "hr" },
      { label: "HR admin", href: "/dashboard/admin", access: "hr" },
    ],
  },
  {
    label: "People",
    icon: "group",
    href: "/people",
    match: "/people",
    children: [
      { label: "Directory", href: "/people" },
      { label: "Org chart", href: "/people/org-chart" },
    ],
  },
  {
    label: "Time & Attendance",
    icon: "schedule",
    href: "/time/clock",
    match: "/time",
    children: [
      { label: "Clock in/out", href: "/time/clock" },
      { label: "My attendance", href: "/time/attendance" },
      { label: "Team attendance", href: "/time/team", access: "manager" },
    ],
  },
  {
    label: "Leave",
    icon: "calendar_today",
    href: "/leave",
    match: "/leave",
    children: [
      { label: "Overview", href: "/leave" },
      { label: "My leave", href: "/leave/my" },
      { label: "Request leave", href: "/leave/request" },
      { label: "Team calendar", href: "/leave/calendar" },
      { label: "Policies", href: "/leave/policies" },
    ],
  },
  { label: "Approvals", icon: "fact_check", href: "/approvals", match: "/approvals", access: "manager" },
  {
    label: "Payroll",
    icon: "payments",
    href: "/payroll",
    match: "/payroll",
    children: [
      { label: "Run payroll", href: "/payroll", access: "hr" },
      { label: "Reports", href: "/payroll/reports", access: "hr" },
      { label: "My payslips", href: "/payroll/payslips" },
      { label: "Settings", href: "/payroll/settings", access: "hr" },
    ],
  },
  {
    label: "Performance",
    icon: "trending_up",
    href: "/performance",
    match: "/performance",
    children: [
      { label: "My goals", href: "/performance" },
      { label: "Review cycles", href: "/performance/cycles" },
    ],
  },
  {
    label: "Recruitment",
    icon: "person_add",
    href: "/recruitment",
    match: "/recruitment",
    access: "manager",
    children: [
      { label: "Jobs board", href: "/recruitment" },
      { label: "Pipeline", href: "/recruitment/pipeline" },
    ],
  },
  {
    label: "Training",
    icon: "school",
    href: "/training",
    match: "/training",
    children: [
      { label: "Course catalog", href: "/training" },
      { label: "My learning", href: "/training/my" },
    ],
  },
  {
    label: "Benefits",
    icon: "card_giftcard",
    href: "/benefits",
    match: "/benefits",
    children: [
      { label: "My benefits", href: "/benefits" },
      { label: "Enrollment", href: "/benefits/enroll" },
    ],
  },
  { label: "Reports", icon: "analytics", href: "/reports", match: "/reports", access: "hr" },
  { label: "AI Assistant", icon: "auto_awesome", href: "/assistant", match: "/assistant" },
];

export const FOOTER_NAV: NavSection[] = [
  {
    label: "Settings",
    icon: "settings",
    href: "/settings",
    match: "/settings",
    access: "hr",
    children: [
      { label: "Organization", href: "/settings" },
      { label: "Users & roles", href: "/settings/users" },
      { label: "Organization structure", href: "/settings/structure" },
      { label: "Integrations", href: "/settings/integrations" },
      { label: "Audit logs", href: "/settings/audit-logs" },
    ],
  },
  { label: "Help", icon: "help", href: "/help", match: "/help" },
];

export function isActive(pathname: string, match: string) {
  return pathname === match || pathname.startsWith(`${match}/`);
}

/** The most specific child link matching the path (so /leave does not also light up /leave/my). */
export function activeChild(pathname: string, children: NavLink[]) {
  return children
    .filter((c) => pathname === c.href || pathname.startsWith(`${c.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

function allowed(access: Access | undefined, role: string) {
  const hr = ["ADMIN", "HR_MANAGER", "HR_OFFICER"].includes(role);
  const manager = hr || role === "MANAGER" || role === "HIRING_MANAGER";
  return !access || access === "all" || (access === "hr" ? hr : manager);
}

/** Navigation filtered to what the role can open; a section links to its first visible child. */
export function navFor(sections: NavSection[], role: string): NavSection[] {
  return sections
    .filter((s) => allowed(s.access, role))
    .map((s) => {
      if (!s.children) return s;
      const children = s.children.filter((c) => allowed(c.access, role));
      const href = children.some((c) => c.href === s.href) ? s.href : children[0]?.href ?? s.href;
      return { ...s, href, children };
    });
}
