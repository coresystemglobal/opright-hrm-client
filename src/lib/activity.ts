/** Turns audit-log actions into feed items (icon, tint, sentence) for dashboards. */
const ACTIVITY: Record<string, { icon: string; tint: string; text: string }> = {
  "employee.created": { icon: "person_add", tint: "bg-secondary-container/30 text-secondary", text: "added a new employee" },
  "employee.updated": { icon: "edit", tint: "bg-surface-container-high text-on-surface-variant", text: "updated an employee profile" },
  "employee.terminated": { icon: "person_remove", tint: "bg-error-container/50 text-error", text: "recorded an employee exit" },
  "employee.account_created": { icon: "key", tint: "bg-primary-fixed text-primary", text: "gave an employee access" },
  "leave.approved": { icon: "event_available", tint: "bg-success/15 text-success", text: "approved a leave request" },
  "leave.rejected": { icon: "event_busy", tint: "bg-error-container/50 text-error", text: "declined a leave request" },
  "payroll.run_created": { icon: "calculate", tint: "bg-primary-fixed text-primary", text: "started a payroll run" },
  "payroll.run_approved": { icon: "task_alt", tint: "bg-primary-fixed text-primary", text: "approved a payroll run" },
  "payroll.run_paid": { icon: "payments", tint: "bg-success/15 text-success", text: "marked payroll as paid" },
  "payroll.config_updated": { icon: "tune", tint: "bg-surface-container-high text-on-surface-variant", text: "changed payroll settings" },
  "review_cycle.launched": { icon: "rocket_launch", tint: "bg-tertiary-fixed/60 text-tertiary", text: "launched a review cycle" },
  "review_cycle.completed": { icon: "flag", tint: "bg-tertiary-fixed/60 text-tertiary", text: "completed a review cycle" },
  "benefit.enrolled": { icon: "health_and_safety", tint: "bg-secondary-container/30 text-secondary", text: "enrolled in a benefit plan" },
  "benefit.approved": { icon: "verified", tint: "bg-success/15 text-success", text: "approved a benefit enrollment" },
  "integration.connected": { icon: "hub", tint: "bg-primary-fixed text-primary", text: "connected an integration" },
  // Actions logged by the recruitment module's audit interceptor.
  application_create: { icon: "person_search", tint: "bg-secondary-container/30 text-secondary", text: "added a job applicant" },
  candidate_stage_update: { icon: "swap_horiz", tint: "bg-primary-fixed text-primary", text: "moved a candidate to a new stage" },
  job_publish: { icon: "campaign", tint: "bg-success/15 text-success", text: "published a job" },
  job_close: { icon: "work_off", tint: "bg-surface-container-high text-on-surface-variant", text: "closed a job" },
  "user.role_changed": { icon: "admin_panel_settings", tint: "bg-surface-container-high text-on-surface-variant", text: "changed a user's role" },
};

export function describeActivity(action: string) {
  return ACTIVITY[action] ?? { icon: "history", tint: "bg-surface-container-high text-on-surface-variant", text: action.replace(/[._]/g, " ") };
}
