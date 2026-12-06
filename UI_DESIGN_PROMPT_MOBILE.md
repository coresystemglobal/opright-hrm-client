# Opright HRM - Mobile App UI Design Prompt

> **Product:** Opright HRM Mobile  
> **Tagline:** "Manage people, not paperwork"  
> **Platforms:** iOS (iPhone) & Android  
> **Design System:** Apple Human Interface Guidelines + Material Design 3 hybrid

---

## 🎨 Mobile Design Foundation

### Platform-Specific Considerations

**iOS:**
- Safe area insets (notch, home indicator)
- SF Pro font family
- SF Symbols icons
- Native iOS components (sheets, action sheets)
- Haptic feedback patterns

**Android:**
- Edge-to-edge design
- Roboto / Google Sans font
- Material Icons
- Bottom sheets, snackbars
- Ripple touch feedback

### Color System
- **Primary:** #0066FF (iOS) / #0066FF (Android)
- **On Primary:** #FFFFFF
- **Surface:** #FFFFFF (light) / #000000 (dark)
- **Background:** #F2F2F7 (iOS light) / #121212 (Android dark)
- Tenant-customizable accent color

### Typography (iOS)
| Style | Size | Weight |
|-------|------|--------|
| Large Title | 34pt | Bold |
| Title 1 | 28pt | Bold |
| Title 2 | 22pt | Bold |
| Title 3 | 20pt | Semibold |
| Headline | 17pt | Semibold |
| Body | 17pt | Regular |
| Callout | 16pt | Regular |
| Subhead | 15pt | Regular |
| Footnote | 13pt | Regular |
| Caption 1 | 12pt | Regular |
| Caption 2 | 11pt | Regular |

### Touch Targets
- Minimum: 44x44pt (iOS) / 48x48dp (Android)
- Recommended: 48x48pt / 56x56dp for primary actions

---

## 📱 Navigation Structure

### Tab Bar (5 items)
```
┌─────────────────────────────────────────┐
│  Home  │  Time  │  Leave  │  Pay  │ More │
│   🏠   │   ⏱️   │   🏖️   │  💰  │  ⋯   │
└─────────────────────────────────────────┘
```

### "More" Menu Items
- My Profile
- Performance
- Training
- Benefits
- Team (Managers)
- Notifications
- Settings
- Help & Support
- Logout

---

## 📲 Screen-by-Screen Mobile Design

---

### SECTION 1: AUTHENTICATION

#### Screen 1.1: Splash Screen
**Elements:**
- Opright logo (centered, animated)
- Tagline fade-in below
- Loading indicator (subtle)

**Animation:**
- Logo scales from 0.8 → 1.0 with spring
- Tagline fades in after 500ms
- Transition to login after 2s or auth check

---

#### Screen 1.2: Login Screen
**Layout:**
- Logo at top (smaller)
- Welcome text
- Email input
- Password input (with show/hide)
- "Forgot Password?" link
- "Sign In" button (full width)
- Divider "or"
- Social login buttons (Google, Microsoft, Apple on iOS)
- "Don't have an account? Sign Up" link

**Biometric Prompt:**
- Face ID / Touch ID button (iOS)
- Fingerprint button (Android)
- "Use [Biometric] to sign in"

**Animations:**
- Keyboard-aware scrolling
- Button loading state (spinner)
- Error shake on invalid input
- Success: screen slides up to reveal app

---

#### Screen 1.3: Biometric Setup
**Elements:**
- Biometric icon (large, animated)
- Title: "Enable Face ID?"
- Description: "Sign in faster and more securely"
- "Enable" button (primary)
- "Not Now" link

---

### SECTION 2: HOME TAB

#### Screen 2.1: Home Dashboard
**Layout:**
- Greeting header with avatar
- Quick actions grid (2x2)
- Today's summary card
- Upcoming section
- Recent activity list

**Greeting Header:**
```
┌─────────────────────────────────────────┐
│ Good morning, John 👋                   │
│ Tuesday, January 14                     │
│                                    [👤] │
└─────────────────────────────────────────┘
```

**Quick Actions Grid:**
```
┌──────────────┬──────────────┐
│   Clock In   │  Request     │
│     ⏱️       │   Leave 🏖️   │
├──────────────┼──────────────┤
│   Payslip    │   My Tasks   │
│     💰       │     ✓        │
└──────────────┴──────────────┘
```

**Today's Summary Card:**
- Clock in time (or "Not clocked in")
- Hours worked today
- Leave balance preview
- Pending approvals count (managers)

**Animations:**
- Pull-to-refresh with custom spinner
- Quick action cards: press scale (0.95)
- Numbers count up on load
- Greeting text typewriter effect (first load only)

---

#### Screen 2.2: Notifications List
**Access:** Bell icon in header or More menu

**Layout:**
- Segmented control: All | Unread
- Notification list
- Empty state if none

**Notification Cell:**
```
┌─────────────────────────────────────────┐
│ 🔵 Leave Request Approved               │
│ Your annual leave for Jan 20-22 has     │
│ been approved by Sarah Manager          │
│                              2 hours ago │
└─────────────────────────────────────────┘
```

**Swipe Actions:**
- Swipe left: Delete (red)
- Swipe right: Mark read/unread

---

### SECTION 3: TIME TAB

#### Screen 3.1: Clock In/Out
**Layout:**
- Large digital clock (current time)
- Status indicator
- Clock button (prominent)
- Today's timeline
- Weekly summary

**Clock Button States:**
```
Not Clocked In:          Clocked In:
┌─────────────┐          ┌─────────────┐
│             │          │             │
│   CLOCK IN  │          │  CLOCK OUT  │
│     ▶️      │          │     ⏹️      │
│             │          │   4h 32m    │
└─────────────┘          └─────────────┘
   (Green)                   (Red)
```

**Today's Timeline:**
```
09:00 ──●── Clocked In
        │
12:30 ──●── Break Start
        │
13:00 ──●── Break End
        │
 Now  ──○── Working...
```

**Animations:**
- Clock in: Ripple effect + haptic + confetti
- Clock out: Stamp animation + haptic
- Timer counts up in real-time
- Button color transition (green ↔ red)

---

#### Screen 3.2: Attendance History
**Layout:**
- Month selector (horizontal scroll)
- Calendar heatmap
- Daily list below

**Calendar Heatmap:**
- Color-coded days
- Tap day to see details
- Legend at bottom

**Daily Detail (Bottom Sheet):**
- Date header
- Clock in/out times
- Total hours
- Status
- Notes (if any)

---

### SECTION 4: LEAVE TAB

#### Screen 4.1: Leave Dashboard
**Layout:**
- Balance cards (horizontal scroll)
- "Request Leave" button (FAB)
- Upcoming leave section
- Recent requests list

**Balance Card:**
```
┌─────────────────────┐
│ Annual Leave        │
│                     │
│    ╭───────╮        │
│    │  12   │        │
│    │ days  │        │
│    ╰───────╯        │
│                     │
│ 8 used · 4 pending  │
└─────────────────────┘
```

**Animations:**
- Balance circles animate on appear
- Cards have parallax scroll effect
- FAB bounces on first visit

---

#### Screen 4.2: Request Leave (Bottom Sheet → Full Screen)
**Step 1 - Leave Type:**
- Visual cards for each leave type
- Shows available balance

**Step 2 - Dates:**
- Calendar picker
- Start date → End date
- Auto-calculate days
- Show conflicts/holidays

**Step 3 - Details:**
- Reason (optional textarea)
- Attachment (optional)
- Covering person (optional)

**Step 4 - Review:**
- Summary of request
- Submit button

**Animations:**
- Steps slide left/right
- Date selection: day pops
- Submit: button → loading → success check

---

#### Screen 4.3: Leave Request Detail
**Layout:**
- Status header (color-coded)
- Request details
- Approval timeline
- Cancel button (if pending)

**Status Header:**
```
Pending:  🟡 Awaiting Approval
Approved: 🟢 Approved by Sarah
Rejected: 🔴 Rejected
```

---

#### Screen 4.4: Team Leave (Managers)
**Layout:**
- Pending requests section
- Team calendar view
- Filter by team member

**Pending Request Card:**
```
┌─────────────────────────────────────────┐
│ [👤] John Smith                         │
│ Annual Leave · Jan 20-22 (3 days)       │
│ "Family vacation"                       │
│                                         │
│  [Reject]              [Approve ✓]      │
└─────────────────────────────────────────┘
```

**Swipe Actions:**
- Swipe right: Approve (green)
- Swipe left: Reject (red)

**Animations:**
- Approve: card slides right + checkmark
- Reject: card slides left + X mark
- Haptic feedback on action

---

### SECTION 5: PAY TAB

#### Screen 5.1: Payslips List
**Layout:**
- Current/Latest payslip (featured card)
- Previous payslips list
- Year filter

**Featured Payslip Card:**
```
┌─────────────────────────────────────────┐
│ December 2024                    [PDF]  │
│                                         │
│ Net Pay                                 │
│ ₦ 450,000.00                           │
│                                         │
│ Paid on Dec 28, 2024                    │
│                                         │
│ [View Details →]                        │
└─────────────────────────────────────────┘
```

---

#### Screen 5.2: Payslip Detail
**Layout:**
- Header with month/year
- Net pay (large)
- Earnings section (expandable)
- Deductions section (expandable)
- Download PDF button

**Earnings Section:**
```
▼ Earnings                    ₦ 520,000.00
  ├── Basic Salary            ₦ 350,000.00
  ├── Housing Allowance       ₦ 100,000.00
  ├── Transport Allowance     ₦  50,000.00
  └── Other Allowances        ₦  20,000.00
```

**Animations:**
- Sections expand/collapse with spring
- Numbers count up on load
- PDF download: progress indicator

---

### SECTION 6: MORE TAB

#### Screen 6.1: More Menu
**Layout:**
- Profile header (avatar, name, role)
- Menu sections with icons
- App version at bottom

**Menu Structure:**
```
┌─────────────────────────────────────────┐
│ [Avatar]  John Smith                    │
│           Software Engineer             │
│           View Profile →                │
├─────────────────────────────────────────┤
│ 👤  My Profile                          │
│ 📊  Performance                         │
│ 📚  Training                            │
│ 🎁  Benefits                            │
├─────────────────────────────────────────┤
│ 👥  My Team (Managers only)             │
│ 📋  Approvals (Managers only)           │
├─────────────────────────────────────────┤
│ 🔔  Notification Settings               │
│ ⚙️  App Settings                        │
│ ❓  Help & Support                      │
├─────────────────────────────────────────┤
│ 🚪  Sign Out                            │
└─────────────────────────────────────────┘
```

---

#### Screen 6.2: My Profile
**Layout:**
- Profile header (large avatar, edit button)
- Info sections (collapsible)
- Edit mode toggle

**Sections:**
- Personal Information
- Contact Details
- Emergency Contact
- Employment Details
- Documents

---

#### Screen 6.3: Performance - My Goals
**Layout:**
- Goals list with progress
- Add goal FAB
- Filter: All | Active | Completed

**Goal Card:**
```
┌─────────────────────────────────────────┐
│ Complete AWS Certification              │
│ Due: March 15, 2025                     │
│                                         │
│ ████████████░░░░░░░░  60%              │
│                                         │
│ [Update Progress]                       │
└─────────────────────────────────────────┘
```

**Animations:**
- Progress bar animates on update
- Completed: confetti + strikethrough
- Swipe to delete (with confirmation)

---

#### Screen 6.4: Performance - Reviews
**Layout:**
- Active review cycle banner
- My reviews list
- Review detail view

---

#### Screen 6.5: Training - My Courses
**Layout:**
- In Progress section
- Completed section
- Certificates section
- Browse Catalog button

**Course Card:**
```
┌─────────────────────────────────────────┐
│ [Thumbnail Image]                       │
│                                         │
│ Leadership Fundamentals                 │
│ LinkedIn Learning · 4 hours             │
│                                         │
│ ████████░░░░░░░░░░░░  40%              │
│                                         │
│ [Continue →]                            │
└─────────────────────────────────────────┘
```

---

#### Screen 6.6: Benefits
**Layout:**
- Enrolled benefits cards
- Coverage details
- Dependents section

---

#### Screen 6.7: My Team (Managers)
**Layout:**
- Direct reports list
- Team stats summary
- Quick actions per person

**Team Member Cell:**
```
┌─────────────────────────────────────────┐
│ [👤] Sarah Johnson                      │
│      Product Designer                   │
│      🟢 Active · Clocked in at 9:00 AM  │
│                                    [>]  │
└─────────────────────────────────────────┘
```

---

#### Screen 6.8: Approvals Hub (Managers)
**Layout:**
- Tabs: Leave | Expenses | Other
- Pending items list
- Bulk approve option

---

#### Screen 6.9: Settings
**Layout:**
- Appearance (Light/Dark/System)
- Notifications toggles
- Biometric login toggle
- Language selector
- Privacy & Security
- About

---

#### Screen 6.10: Help & Support
**Layout:**
- Search FAQs
- Popular articles
- Contact support button
- AI Chat assistant

---

### SECTION 7: AI ASSISTANT

#### Screen 7.1: Chat Interface
**Access:** FAB on home or Help section

**Layout:**
- Chat messages list
- Quick suggestions chips
- Text input with send button
- Voice input option

**Message Bubbles:**
```
┌─────────────────────────────────────────┐
│                    How much leave do I  │
│                    have remaining? [You]│
├─────────────────────────────────────────┤
│ [🤖] You have 12 days of annual leave   │
│ remaining. Would you like to request    │
│ some time off?                          │
│                                         │
│ [Request Leave]  [View Balance]         │
└─────────────────────────────────────────┘
```

**Animations:**
- Messages slide in from bottom
- Typing indicator (3 dots)
- Quick actions fade in after response

---

### SECTION 8: ONBOARDING

#### Screen 8.1: Welcome Carousel
**Slides:**
1. Welcome to Opright HRM
2. Track your time effortlessly
3. Manage leave in seconds
4. Access payslips anytime
5. Get started!

**Layout per slide:**
- Illustration (top 60%)
- Title
- Description
- Page dots
- Skip / Next buttons

**Animations:**
- Swipe between slides
- Illustrations have subtle parallax
- Final slide: "Get Started" button pulses

---

#### Screen 8.2: Permission Requests
**Sequence:**
1. Notifications permission
2. Location permission (if needed for clock-in)
3. Biometric setup

**Layout:**
- Icon (large)
- Title
- Description of why needed
- Allow / Not Now buttons

---

#### Screen 8.3: Profile Setup
**Steps:**
1. Profile photo (optional)
2. Verify personal info
3. Emergency contact
4. Notification preferences

---

## 🎬 Mobile Animation Specifications

### Gesture Interactions
| Gesture | Action | Feedback |
|---------|--------|----------|
| Tap | Select/Activate | Haptic (light) |
| Long Press | Context menu | Haptic (medium) |
| Swipe Right | Approve/Positive | Haptic + green reveal |
| Swipe Left | Reject/Delete | Haptic + red reveal |
| Pull Down | Refresh | Custom spinner |
| Pinch | Zoom (where applicable) | Smooth scale |

### Haptic Patterns (iOS)
| Event | Haptic Type |
|-------|-------------|
| Button tap | Light impact |
| Toggle switch | Light impact |
| Success action | Success notification |
| Error | Error notification |
| Clock in/out | Heavy impact |
| Swipe action | Medium impact |

### Screen Transitions
| Transition | iOS | Android |
|------------|-----|---------|
| Push | Slide from right | Slide from right |
| Modal | Slide from bottom | Slide from bottom |
| Tab switch | Cross-fade | Cross-fade |
| Back | Slide to right | Slide to right |

### Loading States
| State | Animation |
|-------|-----------|
| Initial load | Skeleton shimmer |
| Pull refresh | Custom Opright spinner |
| Button loading | Spinner replaces text |
| Infinite scroll | Bottom dots loader |
| Image loading | Blur → sharp |

### Celebration Animations
| Event | Animation | Haptic |
|-------|-----------|--------|
| Clock in | Ripple + confetti | Heavy impact |
| Leave approved | Checkmark + pulse | Success |
| Goal completed | Confetti burst | Success |
| Training complete | Badge reveal | Success |
| First login | Welcome confetti | Success |

---

## 📐 iOS Specific Guidelines

### Safe Areas
- Respect notch/Dynamic Island
- Home indicator padding (34pt bottom)
- Status bar height consideration

### Native Components
- Use UINavigationBar for navigation
- UITabBar for bottom tabs
- UIAlertController for alerts
- UIActivityViewController for sharing
- SFSafariViewController for external links

### iOS Widgets (Future)
- Small: Clock in/out status
- Medium: Leave balance + quick action
- Large: Today's summary

---

## 📐 Android Specific Guidelines

### System UI
- Edge-to-edge design
- Gesture navigation support
- 3-button navigation support

### Native Components
- Material 3 components
- Bottom sheets (standard)
- Snackbars for feedback
- Navigation drawer (optional)

### Android Widgets (Future)
- Clock in/out widget
- Leave balance widget

---

## 🌙 Dark Mode (Mobile)

### iOS Dark Mode
- Pure black (#000000) for OLED
- System blur materials
- Elevated surfaces: #1C1C1E

### Android Dark Mode
- Surface: #121212
- Elevated: #1E1E1E
- Primary container adjustments

---

## ♿ Mobile Accessibility

- Dynamic Type support (iOS)
- Font scaling (Android)
- VoiceOver / TalkBack labels
- Sufficient touch targets (44pt minimum)
- Color contrast compliance
- Reduce Motion support
- Bold Text support

---

## 📝 Mobile-Specific Notes

1. **Offline Support:** Consider caching critical data (profile, recent payslips)
2. **Push Notifications:** Design notification payloads for rich notifications
3. **Deep Links:** Support deep linking to specific screens
4. **App Clips / Instant Apps:** Consider lightweight clock-in experience
5. **Watch App (Future):** Apple Watch for quick clock in/out

---

*This prompt is designed for mobile app UI generation. Create separate artboards for iOS and Android where platform-specific differences exist.*
