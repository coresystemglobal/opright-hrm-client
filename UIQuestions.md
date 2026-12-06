# HRMS UI Design - Clarification Questions

Please answer the following questions to help create a comprehensive UI design prompt for Google Stitch.

---

## 1. Target Users & Roles

**1.1 Who are the primary users of the system?**
- [ ] HR Administrators
- [ ] Employees (Self-service)
- [ ] Managers/Supervisors
- [ ] Executives/C-Suite
- [ ] Recruiters
- [ ] Finance/Payroll Team
- [x] All of the above

**1.2 Dashboard Approach:**
- [x] Separate dashboards/views per role
- [x] Unified interface with role-based visibility
- [ ] Hybrid (shared layout with role-specific widgets)

**1.3 What is the expected company size for typical users?**
- [ ] Small (1-50 employees)
- [ ] Medium (50-500 employees)
- [ ] Enterprise (500+ employees)
- [x] All sizes (scalable design)

---

## 2. Branding & Visual Identity

**2.1 Do you have existing brand guidelines?**
- [ ] Yes (please provide colors, fonts, logo)
- [x] No, suggest a palette(Customisable to the brand of the tenant)

**2.2 If no brand guidelines, preferred color direction:**
- [x] Blue tones (Trust, Professional)
- [ ] Green tones (Growth, Fresh)
- [ ] Purple tones (Modern, Creative)
- [ ] Neutral/Monochrome (Minimal, Elegant)
- [ ] Custom suggestion: _________________

**2.3 Company/Product Name for the UI:**
```
Name: Opright HRM
Tagline (optional): _____"Manage people, not paperwork"____________
```

**2.4 Preferred Design Mood:**
- [ ] Corporate/Professional
- [ ] Modern/Startup
- [ ] Friendly/Approachable
- [ ] Minimal/Clean
- [ ] Bold/Expressive
- [x] "Modern Professional" - Clean, trustworthy corporate feel with friendly touches and modern UI patterns. Not stuffy, not playful.
---

## 3. Priority Modules

**Rank these modules by design priority (1 = highest):**

| Module | Priority (1-10) | Notes |
|--------|-----------------|-------|
| Authentication (Login, Register, OAuth) |1 | |
| Dashboard (KPIs, Quick Actions) |1| |
| Employee Directory & Profiles | 2| |
| Leave Management | 1| |
| Attendance & Time Tracking |5 | |
| Payroll & Payslips |2 | |
| Performance Management |1 | |
| Recruitment/ATS | 1| |
| Training & Development | 2| |
| Benefits Management | 1| |
| Reports & Analytics | 2| |
| Settings & Administration |1 | |
| Notifications Center | 2| |
| Organization Chart |3 | |

---

## 4. Device & Platform Priority

**4.1 Primary Platform:**
- [] Desktop-first (responsive to mobile)
- [ ] Mobile-first (responsive to desktop)
- [x] Equal priority for both

**4.2 Mobile Experience:**
- [x] Responsive web only
- [x] Dedicated mobile app design (iOS/Android) (write the prompt separately for the mobile app design)
- [ ] Progressive Web App (PWA)

**4.3 Minimum supported screen sizes:**
- [x] Desktop: 1280px+
- [x] Tablet: 768px+
- [x] Mobile: 375px+

---

## 5. Key Workflows to Highlight

**5.1 Employee Self-Service (rank importance 1-5):**

| Workflow | Importance | Include? |
|----------|------------|----------|
| View and download payslips |3| [x] Yes [ ] No |
| Request leave/time off |1| [x] Yes [ ] No |
| Clock in/out (attendance) |2| [x] Yes [ ] No |
| Update personal information | 2| [x] Yes [ ] No |
| View benefits enrollment | 2| [x] Yes [ ] No |
| Access training courses |2 | [x] Yes [ ] No |
| Submit expense claims | 2| [x] Yes [ ] No |
| View team calendar | 3| [x] Yes [ ] No |

**5.2 Manager Workflows (rank importance 1-5):**

| Workflow | Importance | Include? |
|----------|------------|----------|
| Approve/reject leave requests |1 | [x] Yes [ ] No |
| View team attendance |2| [x] Yes [ ] No |
| Conduct performance reviews |1| [x] Yes [ ] No |
| View team analytics |2| [x] Yes [ ] No |
| Manage direct reports |1| [x] Yes [ ] No |

**5.3 HR Admin Workflows (rank importance 1-5):**

| Workflow | Importance | Include? |
|----------|------------|----------|
| Employee onboarding |1 | [x] Yes [ ] No |
| Run payroll |2 | [x] Yes [ ] No |
| Generate reports | 1| [x] Yes [ ] No |
| Manage organization structure |1 | [x] Yes [ ] No |
| Configure leave policies |1 | [x] Yes [ ] No |
| Bulk employee import |1 | [x] Yes [ ] No |

**5.4 Executive Workflows:**

| Workflow | Importance | Include? |
|----------|------------|----------|
| Headcount dashboard |2 | [x] Yes [ ] No |
| Payroll cost analytics | 1| [x] Yes [ ] No |
| Turnover/retention metrics | 1| [x] Yes [ ] No |
| Department comparisons |2 | [x] Yes [ ] No |

---

## 6. Animation & Interaction Preferences

**6.1 Animation Level:**
- [ ] Minimal (subtle micro-interactions only)
- [x] Moderate (page transitions + micro-interactions)
- [ ] Expressive (rich animations throughout)

**6.2 Specific Interactions Desired:**
- [x] Swipe gestures (e.g., swipe to approve)
- [x] Drag-and-drop (e.g., org chart, kanban boards)
- [x] Pull-to-refresh
- [x] Skeleton loading states
- [x] Confetti/celebration on achievements
- [x] Smooth number counting animations
- [x] Card flip animations
- [ ] Parallax scrolling
- [ ] Other: _________________

**6.3 Transition Preferences:**
- [x] Fade transitions
- [x] Slide transitions
- [x] Scale/zoom transitions
- [ ] Shared element transitions
- [x] Spring/bounce physics

---

## 7. Reference & Inspiration

**7.1 HR Platforms you admire (select any):**
- [x] BambooHR
- [ ] Gusto
- [ ] Rippling
- [x] Deel
- [ ] Remote.com
- [ ] Personio
- [x] HiBob
- [ ] Workday
- [x] Other: seamlesshr.com

**7.2 Non-HR apps with design you like:**
```
- Linear - Clean task management, great animations

- Notion - Flexible layouts, good data density

- Stripe Dashboard - Excellent data visualization

- Apple Fitness - Beautiful charts, celebration animations
```

**7.3 Design elements to AVOID:**
```
- Cluttered interfaces with too many CTAs

- Overly colorful/rainbow dashboards

- Tiny fonts and cramped spacing

- Outdated skeuomorphic elements

- Aggressive upsell banners
```

---

## 8. Special Features & Requirements

**8.1 Theme Support:**
- [ ] Light mode only
- [ ] Dark mode only
- [x] Both (user toggle)
- [x] System preference detection

**8.2 Internationalization:**
- [ ] English only
- [x] Multi-language support
- [ ] RTL (Right-to-Left) language support

**8.3 Accessibility Requirements:**
- [ ] WCAG 2.1 Level A
- [x] WCAG 2.1 Level AA (recommended)
- [ ] WCAG 2.1 Level AAA
- [ ] No specific requirements

**8.4 Additional Features:**
- [x] Onboarding tour for new users
- [x] Contextual help tooltips
- [ ] Keyboard shortcuts
- [ ] Voice commands
- [x] Chatbot/AI assistant
- [x] Real-time notifications (push)
- [ ] Offline support
- [x] Biometric authentication (mobile)

---

## 9. Content & Data Display

**9.1 Data Density Preference:**
- [ ] Spacious (more whitespace, fewer items per view)
- [x] Balanced (moderate density)
- [ ] Compact (more information visible at once)

**9.2 Table/List Preferences:**
- [ ] Card-based layouts
- [ ] Traditional tables
- [x] Hybrid (cards on mobile, tables on desktop)

**9.3 Chart/Graph Preferences:**
- [ ] Minimal (simple bar/line charts)
- [x] Rich (interactive, multiple chart types)
- [x] Dashboard-heavy (real-time updating)

---

## 10. Technical Considerations

**10.1 Frontend Framework Preference:**
- [ ] React
- [x] Next.js
- [ ] Vue.js
- [ ] Angular
- [ ] No preference

**10.2 Component Library Preference:**
- [ ] Custom components
- [x] Tailwind CSS
- [x] Material UI
- [ ] Ant Design
- [ ] Chakra UI
- [ ] shadcn/ui
- [ ] No preference

**10.3 Icon Style Preference:**
- [ ] Outlined (SF Symbols style)
- [ ] Filled/Solid
- [ ] Duotone
- [ ] Hand-drawn/Illustrated
- [x] Mix based on context

---

## 11. Additional Notes

**Any other requirements, preferences, or context:**
```
I want what gives power to management to customise the operational experience



```

---

## How to Submit

1. Fill in all sections above
2. For checkboxes, replace `[ ]` with `[x]` to select
3. Add any additional notes in the provided spaces
4. Return this completed document

---

*Once completed, a comprehensive UI design prompt will be generated for Google Stitch following Apple's Human Interface Guidelines with creative animations.*
