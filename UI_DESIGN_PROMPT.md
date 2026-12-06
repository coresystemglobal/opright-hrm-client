# Opright HRM - UI Design Prompt for Google Stitch

> **Product:** Opright HRM  
> **Tagline:** "Manage people, not paperwork"  
> **Design System:** Apple Human Interface Guidelines inspired  
> **Platform:** Web (Desktop + Tablet + Mobile Responsive)

---

## 🎨 Design Foundation

### Brand Identity
- **Primary Color:** Blue (#0066FF) - Trust, Professional
- **Secondary Colors:** 
  - Success Green (#34C759)
  - Warning Amber (#FF9500)
  - Error Red (#FF3B30)
  - Info Cyan (#5AC8FA)
- **Neutral Palette:** 
  - Gray 50-900 scale for text and backgrounds
  - Pure white (#FFFFFF) and near-black (#1C1C1E) for dark mode
- **Accent:** Tenant-customizable primary color (default blue)

### Typography
- **Font Family:** SF Pro Display / Inter (web fallback)
- **Scale:** 
  - Display: 34px (bold)
  - Title 1: 28px (bold)
  - Title 2: 22px (semibold)
  - Title 3: 20px (semibold)
  - Headline: 17px (semibold)
  - Body: 17px (regular)
  - Callout: 16px (regular)
  - Subhead: 15px (regular)
  - Footnote: 13px (regular)
  - Caption: 12px (regular)

### Spacing System
- Base unit: 8px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96px

### Border Radius
- Small: 8px (buttons, inputs)
- Medium: 12px (cards)
- Large: 16px (modals, panels)
- XL: 24px (feature cards)

### Shadows (Light Mode)
- Subtle: 0 1px 3px rgba(0,0,0,0.08)
- Medium: 0 4px 12px rgba(0,0,0,0.1)
- Elevated: 0 8px 24px rgba(0,0,0,0.12)
- Modal: 0 16px 48px rgba(0,0,0,0.16)

### Dark Mode
- Background: #000000 (pure black for OLED)
- Surface: #1C1C1E
- Elevated Surface: #2C2C2E
- Borders: #38383A
- Text Primary: #FFFFFF
- Text Secondary: #8E8E93

---

## 🖼️ Global Components

### Navigation Shell
Design a persistent navigation shell with:

**Desktop (1280px+):**
- Left sidebar (280px width, collapsible to 72px icon-only mode)
- Top header with search, notifications, user menu
- Main content area with breadcrumbs

**Tablet (768px - 1279px):**
- Collapsible hamburger sidebar (overlay)
- Sticky top header
- Full-width content

**Mobile (375px - 767px):**
- Bottom tab bar (5 main items)
- Top header with hamburger for secondary nav
- Full-width content with safe area padding

**Sidebar Items:**
```
├── Dashboard (home icon)
├── People
│   ├── Employee Directory
│   ├── Organization Chart
│   └── Onboarding
├── Time & Attendance
│   ├── My Attendance
│   ├── Team Attendance (managers)
│   └── Clock In/Out
├── Leave
│   ├── My Leave
│   ├── Team Leave (managers)
│   ├── Calendar
│   └── Policies (admin)
├── Payroll
│   ├── My Payslips
│   ├── Run Payroll (admin)
│   └── Salary Grades (admin)
├── Performance
│   ├── My Reviews
│   ├── Team Reviews (managers)
│   ├── Goals
│   └── Review Cycles (admin)
├── Recruitment
│   ├── Jobs
│   ├── Applications
│   ├── Candidates
│   └── Interviews
├── Training
│   ├── My Courses
│   ├── Course Catalog
│   └── Manage Courses (admin)
├── Benefits
│   ├── My Benefits
│   └── Benefit Plans (admin)
├── Reports (admin/exec)
├── Settings (admin)
└── Help & Support
```

**Animation:** Sidebar collapse with spring physics (300ms, ease-out-back)

---

## 📱 Screen-by-Screen Design Prompts

---

### SECTION 1: AUTHENTICATION

#### Screen 1.1: Login Page

**Layout:**
- Split screen on desktop (60% illustration, 40% form)
- Full-screen form on mobile with background gradient

**Elements:**
- Opright HRM logo (top center on mobile, left panel on desktop)
- Tagline: "Manage people, not paperwork"
- Email input field with floating label
- Password input with show/hide toggle
- "Remember me" checkbox
- Primary button: "Sign In"
- Divider: "or continue with"
- OAuth buttons: Google, Microsoft (outlined style)
- Links: "Forgot password?" | "Create account"
- Tenant/company selector (if multi-tenant login page)

**Animations:**
- Logo fade-in with subtle scale (0.95 → 1.0)
- Form fields stagger fade-in (50ms delay each)
- Button hover: subtle lift shadow
- Button click: scale down (0.98) with spring bounce back
- Error shake animation on invalid credentials

**Dark Mode:** 
- Dark gradient background
- Glowing blue accent on focused inputs

---

#### Screen 1.2: Registration / Sign Up

**Layout:**
- Multi-step wizard (3 steps)
- Progress indicator at top

**Step 1 - Account:**
- First name, Last name
- Work email
- Password (with strength indicator)
- Confirm password

**Step 2 - Organization:**
- Company name
- Company size dropdown
- Industry dropdown
- Country/Region

**Step 3 - Confirmation:**
- Summary of entered info
- Terms & Privacy checkbox
- "Create Account" button

**Animations:**
- Step transitions: slide left/right with fade
- Password strength bar: animated fill with color change
- Confetti burst on successful registration

---

#### Screen 1.3: Forgot Password

**Elements:**
- Back arrow to login
- Illustration (lock with key)
- Title: "Reset your password"
- Subtitle: "Enter your email and we'll send you a reset link"
- Email input
- "Send Reset Link" button
- Success state: checkmark animation with "Check your inbox"

---

#### Screen 1.4: OAuth Callback / Loading

**Elements:**
- Centered Opright logo
- Animated loading spinner (pulsing circles)
- Text: "Signing you in..."

---

### SECTION 2: DASHBOARD

#### Screen 2.1: Employee Dashboard

**Layout:**
- Greeting header: "Good morning, [First Name]" with date
- Quick actions row (4 cards)
- Stats summary row
- Recent activity feed
- Upcoming events sidebar (desktop) / section (mobile)

**Quick Action Cards:**
1. Clock In/Out (large tap target, current status indicator)
2. Request Leave (calendar icon)
3. View Payslip (document icon)
4. My Tasks (checklist icon)

**Stats Cards:**
- Leave Balance (circular progress)
- Attendance This Month (percentage)
- Pending Approvals (count badge)
- Training Progress (progress bar)

**Animations:**
- Greeting text typewriter effect on first load
- Stats numbers count up animation (500ms)
- Cards stagger fade-in from bottom
- Pull-to-refresh with custom Opright spinner

---

#### Screen 2.2: Manager Dashboard

**Additional Elements:**
- Team overview section
- Pending approvals list (swipeable cards)
- Team attendance heatmap (mini calendar)
- Direct reports quick list

**Pending Approval Cards:**
- Employee avatar, name, request type
- Swipe right to approve (green reveal)
- Swipe left to reject (red reveal)
- Tap to view details

**Animations:**
- Swipe actions with haptic feedback indication
- Approval: card slides out right with checkmark
- Rejection: card slides out left with X mark

---

#### Screen 2.3: HR Admin Dashboard

**Layout:**
- KPI cards row (4-6 metrics)
- Action items / alerts section
- Quick links grid
- Recent hires / terminations list
- Payroll status card

**KPI Cards:**
- Total Headcount (with trend arrow)
- Open Positions
- Pending Onboarding
- Payroll Status (next run date)
- Leave Requests Pending
- Attendance Rate Today

**Animations:**
- KPI numbers animate on scroll into view
- Trend arrows pulse subtly
- Alert badges bounce on new items

---

#### Screen 2.4: Executive Dashboard

**Layout:**
- Large chart area (headcount trend)
- Metric cards row
- Department breakdown
- Cost analytics section

**Charts:**
- Headcount over time (area chart)
- Turnover rate (line chart)
- Department distribution (donut chart)
- Payroll costs (bar chart)

**Interactions:**
- Charts are interactive (hover/tap for details)
- Time range selector (7D, 30D, 90D, 1Y, Custom)
- Export button for each chart

**Animations:**
- Charts draw in progressively
- Donut chart segments animate in sequence
- Numbers count up as charts complete

---

### SECTION 3: EMPLOYEE MANAGEMENT

#### Screen 3.1: Employee Directory

**Layout:**
- Search bar with filters
- View toggle: Grid / List
- Employee cards or table rows
- Pagination or infinite scroll

**Grid View Card:**
- Profile photo (circular, 80px)
- Name (bold)
- Job title
- Department badge
- Quick actions: Email, View Profile

**List/Table View:**
- Checkbox (for bulk actions)
- Avatar (40px)
- Name
- Email
- Department
- Job Title
- Status badge
- Actions dropdown

**Filters Panel (slide-in):**
- Department (multi-select)
- Employment Type
- Status (Active, On Leave, etc.)
- Location
- Manager

**Animations:**
- View toggle: cards morph into table rows
- Filter panel slides in from right
- Search results fade-update

---

#### Screen 3.2: Employee Profile

**Layout:**
- Cover photo area (optional, with gradient overlay)
- Profile header (photo, name, title, status)
- Tab navigation
- Content area

**Tabs:**
1. Overview
2. Personal Info
3. Employment
4. Documents
5. Time Off
6. Performance
7. Training
8. Activity Log (admin)

**Overview Tab:**
- Contact info card
- Reporting structure (manager + direct reports)
- Quick stats (tenure, leave balance, etc.)
- Recent activity timeline

**Personal Info Tab:**
- Editable form sections
- Emergency contact
- Bank details (masked)

**Documents Tab:**
- Document list with type icons
- Upload button
- Preview modal

**Animations:**
- Tab switch: content cross-fade
- Edit mode: fields highlight with blue border
- Save: success checkmark animation

---

#### Screen 3.3: Organization Chart

**Layout:**
- Interactive tree visualization
- Zoom controls
- Search/filter
- Mini-map (large orgs)

**Node Design:**
- Circular avatar
- Name below
- Title (smaller)
- Expand/collapse indicator
- Click to view profile

**Interactions:**
- Drag to pan
- Pinch/scroll to zoom
- Click node to focus
- Double-click to open profile
- Drag nodes to reorganize (admin)

**Animations:**
- Nodes expand/collapse with spring physics
- Focus zoom with smooth easing
- Drag-and-drop with ghost preview

---

#### Screen 3.4: Employee Onboarding

**Layout:**
- Onboarding checklist (left)
- Current task detail (right)
- Progress indicator

**Checklist Items:**
- Personal information
- Documents upload
- Policy acknowledgments
- IT setup
- Team introduction
- Training assignments

**Animations:**
- Completed items: strikethrough with checkmark
- Progress bar fills smoothly
- Confetti on 100% completion

---

### SECTION 4: LEAVE MANAGEMENT

#### Screen 4.1: My Leave Dashboard

**Layout:**
- Leave balance cards (by type)
- Quick request button (FAB on mobile)
- Upcoming leave section
- Leave history list

**Balance Cards:**
- Leave type name
- Circular progress (used/total)
- Days remaining (large number)
- "Request" button

**Animations:**
- Balance circles animate on load
- Cards have subtle hover lift

---

#### Screen 4.2: Leave Request Form

**Layout:**
- Modal or full-page form
- Leave type selector (visual cards)
- Date range picker
- Duration calculator (auto)
- Reason textarea
- Attachment upload (optional)
- Submit button

**Date Picker:**
- Calendar view
- Highlight weekends/holidays
- Show team leave overlay (optional)
- Range selection with drag

**Animations:**
- Date selection: day cells scale up
- Duration auto-calculates with number flip
- Submit: button transforms to loading spinner

---

#### Screen 4.3: Team Leave Calendar

**Layout:**
- Month calendar view
- Team member rows (Gantt-style)
- Legend for leave types
- Filter by department/team

**Calendar Cell:**
- Color-coded by leave type
- Avatar stack for multiple people
- Tap to see details

**Animations:**
- Month transition: slide left/right
- Hover on leave bar: expand with details tooltip

---

#### Screen 4.4: Leave Approval Queue (Manager)

**Layout:**
- Pending requests list
- Request detail panel (split view on desktop)
- Bulk action toolbar

**Request Card:**
- Employee avatar + name
- Leave type badge
- Date range
- Days count
- Reason preview
- Approve/Reject buttons

**Swipe Actions (Mobile):**
- Swipe right: Approve (green)
- Swipe left: Reject (red)
- Tap: View details

**Animations:**
- Approval: card flies out with checkmark trail
- Rejection: card fades with X
- Bulk approve: cards cascade out

---

### SECTION 5: ATTENDANCE & TIME TRACKING

#### Screen 5.1: Clock In/Out

**Layout:**
- Large clock display (current time)
- Status indicator (Clocked In/Out)
- Clock In/Out button (prominent)
- Today's log
- Weekly summary

**Clock Button:**
- Large circular button (120px)
- Green when clocked out (Clock In)
- Red when clocked in (Clock Out)
- Pulse animation when active

**Animations:**
- Clock in: ripple effect + confetti burst
- Clock out: satisfying "stamp" animation
- Time counter ticks in real-time

---

#### Screen 5.2: My Attendance History

**Layout:**
- Month selector
- Calendar heatmap view
- Daily breakdown list
- Summary stats

**Calendar Heatmap:**
- Green: Present/On time
- Yellow: Late
- Red: Absent
- Blue: On Leave
- Gray: Weekend/Holiday

**Daily Row:**
- Date
- Clock in time
- Clock out time
- Total hours
- Status badge
- Notes (if any)

---

#### Screen 5.3: Team Attendance (Manager)

**Layout:**
- Date selector
- Team member list with today's status
- Attendance rate chart
- Alerts (no-shows, late arrivals)

**Team Member Row:**
- Avatar
- Name
- Clock in time
- Status badge
- Hours worked (if clocked out)

---

### SECTION 6: PAYROLL

#### Screen 6.1: My Payslips

**Layout:**
- Payslip list (by month)
- Selected payslip detail
- Download button

**Payslip Card:**
- Month/Year
- Net pay (large)
- Payment date
- Status badge (Paid, Processing)

**Payslip Detail:**
- Earnings breakdown
- Deductions breakdown
- Net pay summary
- Download PDF button

**Animations:**
- Card expand to detail view
- Numbers count up in detail view
- Download button: progress indicator

---

#### Screen 6.2: Run Payroll (Admin)

**Layout:**
- Payroll wizard (multi-step)
- Employee selection
- Review & adjustments
- Approval & processing

**Steps:**
1. Select Period (month/year)
2. Review Employees (included/excluded)
3. Review Calculations (editable adjustments)
4. Approve & Process
5. Confirmation

**Animations:**
- Step progress bar fills
- Calculation rows highlight on edit
- Processing: animated progress with status updates
- Completion: success animation with summary

---

#### Screen 6.3: Payroll Reports

**Layout:**
- Report type selector
- Date range picker
- Preview area
- Export options (PDF, CSV, Excel)

**Report Types:**
- Payroll Summary
- PAYE Schedule
- Pension Schedule
- Bank Schedule
- Variance Report

---

### SECTION 7: PERFORMANCE MANAGEMENT

#### Screen 7.1: My Goals

**Layout:**
- Goals list with progress
- Add goal button
- Filter by status

**Goal Card:**
- Title
- Due date
- Progress bar (0-100%)
- Status badge
- Quick update button

**Animations:**
- Progress bar animates on update
- Completed goal: confetti + strikethrough
- Drag to reorder

---

#### Screen 7.2: Performance Review

**Layout:**
- Review header (cycle, employee, type)
- Rating sections
- Comments areas
- Submit button

**Rating Component:**
- Criteria name
- 5-star or 1-5 scale selector
- Comment field

**Animations:**
- Star selection: scale + glow
- Section completion: checkmark appears
- Submit: review card "seals" animation

---

#### Screen 7.3: Review Cycles (Admin)

**Layout:**
- Cycles list
- Cycle detail panel
- Create cycle button

**Cycle Card:**
- Name
- Date range
- Status (Draft, Active, Closed)
- Completion percentage
- Actions (Activate, Close)

---

### SECTION 8: RECRUITMENT

#### Screen 8.1: Jobs Board

**Layout:**
- Job listings
- Filters sidebar
- Create job button (admin)

**Job Card:**
- Title
- Department
- Location
- Employment type
- Posted date
- Applications count
- Status badge

---

#### Screen 8.2: Job Detail / Edit

**Layout:**
- Job header
- Description (rich text)
- Requirements
- Benefits
- Application form preview
- Publish controls

---

#### Screen 8.3: Applications Pipeline

**Layout:**
- Kanban board view
- Columns: Applied, Screening, Interview, Offer, Hired, Rejected
- Candidate cards

**Candidate Card:**
- Avatar
- Name
- Applied date
- Rating stars
- Quick actions

**Interactions:**
- Drag cards between columns
- Click to view full profile
- Bulk actions toolbar

**Animations:**
- Drag: card lifts with shadow
- Drop: card settles with bounce
- Column count updates with number flip

---

#### Screen 8.4: Candidate Profile

**Layout:**
- Header with photo, name, contact
- Resume/CV viewer
- Application history
- Interview schedule
- Notes & ratings
- Action buttons

---

### SECTION 9: TRAINING & DEVELOPMENT

#### Screen 9.1: Course Catalog

**Layout:**
- Course grid
- Categories filter
- Search
- My enrollments section

**Course Card:**
- Thumbnail image
- Title
- Provider
- Duration
- Rating
- Enroll button

---

#### Screen 9.2: Course Detail

**Layout:**
- Hero image/video
- Title, description
- Curriculum outline
- Enroll/Continue button
- Reviews section

---

#### Screen 9.3: My Learning

**Layout:**
- In-progress courses
- Completed courses
- Certificates
- Recommended courses

**Progress Card:**
- Course thumbnail
- Title
- Progress bar
- Continue button

**Animations:**
- Progress bar fills on load
- Certificate: flip card reveal
- Completion: confetti + badge animation

---

### SECTION 10: BENEFITS

#### Screen 10.1: My Benefits

**Layout:**
- Enrolled benefits list
- Available benefits
- Dependents section

**Benefit Card:**
- Plan name
- Type icon
- Coverage summary
- Cost (employee/employer)
- Status

---

#### Screen 10.2: Benefit Enrollment

**Layout:**
- Plan comparison view
- Plan detail modal
- Dependents form
- Confirmation

---

### SECTION 11: REPORTS & ANALYTICS

#### Screen 11.1: Reports Dashboard

**Layout:**
- Report categories
- Favorite reports
- Recent reports
- Schedule reports

**Categories:**
- Headcount & Demographics
- Attendance & Time
- Leave & Absence
- Payroll & Compensation
- Performance
- Recruitment
- Training

---

#### Screen 11.2: Report Viewer

**Layout:**
- Report header with filters
- Chart/visualization area
- Data table
- Export toolbar

**Interactions:**
- Interactive charts (click to drill down)
- Column sorting
- Filter persistence
- Export to PDF/CSV/Excel

---

### SECTION 12: SETTINGS & ADMINISTRATION

#### Screen 12.1: Organization Settings

**Layout:**
- Settings navigation (left)
- Settings form (right)

**Sections:**
- Company Profile
- Branding (logo, colors)
- Localization (timezone, currency, date format)
- Modules (enable/disable features)

---

#### Screen 12.2: User Management

**Layout:**
- Users table
- Invite user button
- Role management
- Bulk actions

---

#### Screen 12.3: Leave Policies

**Layout:**
- Leave types list
- Policy detail editor
- Accrual rules
- Approval workflows

---

#### Screen 12.4: Payroll Settings

**Layout:**
- Pay schedule
- Salary grades
- Payroll components
- Statutory settings (PAYE, Pension, etc.)

---

#### Screen 12.5: Integrations

**Layout:**
- Available integrations grid
- Connected integrations
- API keys management
- Webhooks configuration

---

#### Screen 12.6: Audit Logs

**Layout:**
- Logs table with filters
- Log detail modal
- Export functionality

---

### SECTION 13: NOTIFICATIONS

#### Screen 13.1: Notification Center

**Layout:**
- Notification list
- Filter tabs (All, Unread, Mentions)
- Mark all read button
- Settings link

**Notification Item:**
- Icon (by type)
- Title
- Description
- Timestamp
- Read/unread indicator
- Action button (if applicable)

**Animations:**
- New notification: slide in from top
- Mark read: fade indicator
- Delete: swipe out

---

### SECTION 14: HELP & SUPPORT

#### Screen 14.1: Help Center

**Layout:**
- Search bar
- Popular articles
- Categories
- Contact support button

---

#### Screen 14.2: AI Assistant (Chatbot)

**Layout:**
- Chat interface (bottom sheet on mobile)
- Message bubbles
- Quick action suggestions
- Typing indicator

**Animations:**
- Messages slide in
- Typing dots animate
- Quick actions fade in

---

### SECTION 15: ONBOARDING TOUR

#### Screen 15.1: Welcome Tour

**Layout:**
- Spotlight overlay on UI elements
- Tooltip with explanation
- Progress dots
- Skip / Next buttons

**Tour Steps:**
1. Welcome message
2. Navigation overview
3. Dashboard explanation
4. Quick actions
5. Profile setup prompt
6. Completion celebration

**Animations:**
- Spotlight: smooth transition between elements
- Tooltip: fade + slide in
- Completion: confetti burst

---

## 🎬 Animation Specifications

### Micro-interactions
| Element | Trigger | Animation | Duration | Easing |
|---------|---------|-----------|----------|--------|
| Button | Hover | Scale 1.02, shadow lift | 150ms | ease-out |
| Button | Click | Scale 0.98 | 100ms | ease-in |
| Button | Release | Scale 1.0 | 200ms | spring |
| Card | Hover | Y -4px, shadow increase | 200ms | ease-out |
| Input | Focus | Border color, subtle glow | 150ms | ease-out |
| Toggle | Change | Thumb slide, track color | 200ms | spring |
| Checkbox | Check | Scale bounce, checkmark draw | 300ms | spring |

### Page Transitions
| Transition | Animation | Duration | Easing |
|------------|-----------|----------|--------|
| Page forward | Slide left + fade | 300ms | ease-out |
| Page back | Slide right + fade | 300ms | ease-out |
| Modal open | Fade + scale (0.95→1) | 250ms | spring |
| Modal close | Fade + scale (1→0.95) | 200ms | ease-in |
| Drawer open | Slide from edge | 300ms | spring |
| Drawer close | Slide to edge | 250ms | ease-in |

### Celebration Animations
| Event | Animation |
|-------|-----------|
| Goal completed | Confetti burst (2s) |
| Onboarding complete | Confetti + badge reveal |
| Payroll processed | Success checkmark + pulse |
| Leave approved | Card fly-out + checkmark trail |
| Clock in | Ripple + time stamp |
| Training complete | Certificate flip + confetti |

### Loading States
| State | Animation |
|-------|-----------|
| Page load | Skeleton shimmer |
| Data fetch | Pulsing dots |
| Button loading | Spinner replace text |
| Pull refresh | Custom Opright spinner |
| Infinite scroll | Bottom loader dots |

---

## 📐 Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| Mobile | 375-767px | Bottom nav, stacked layouts, full-width cards |
| Tablet | 768-1023px | Collapsible sidebar, 2-column grids |
| Desktop | 1024-1279px | Persistent sidebar, 3-column grids |
| Large Desktop | 1280px+ | Expanded sidebar, 4-column grids, split views |

---

## ♿ Accessibility Requirements

- WCAG 2.1 Level AA compliance
- Minimum contrast ratio: 4.5:1 (text), 3:1 (UI components)
- Focus indicators on all interactive elements
- Screen reader labels for all icons and images
- Keyboard navigation support
- Reduced motion option (respects prefers-reduced-motion)
- Touch targets minimum 44x44px

---

## 🌙 Dark Mode Specifications

All screens should have dark mode variants with:
- Pure black backgrounds (#000000) for OLED efficiency
- Elevated surfaces use lighter grays (#1C1C1E, #2C2C2E)
- Primary blue adjusts for dark: #0A84FF
- Reduced shadow intensity
- Inverted illustrations where applicable

---

## 📝 Notes for Designer

1. **Tenant Customization:** Primary color should be easily swappable via CSS variables
2. **Empty States:** Design friendly empty states with illustrations for all list views
3. **Error States:** Design error states for forms, failed loads, and offline scenarios
4. **Skeleton Screens:** Create skeleton versions for all major screens
5. **Toast Notifications:** Design success, error, warning, and info toast styles
6. **Confirmation Dialogs:** Design destructive action confirmation modals

---

*This prompt is designed for Google Stitch. Generate each section as separate artboards/frames, maintaining consistency across all screens.*
