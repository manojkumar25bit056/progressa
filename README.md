# Progessa

## 1. Application Name
**Progessa** — Modern Progress, Initiative & Productivity Dashboard (Web & Android APK)

## 2. Application ID
`io.progessa.app`

## 3. Application Features
- **Authentication & Security**: Login, Sign Up, email/password validation, Forgot Password reset flow, Remember Me session persistence, and Sign Out.
- **Role-Based Access Control (RBAC)**: Account roles for **Admin**, **Manager**, and **Team Member** with scoped permissions across initiative deletion, task assignment, and data reset.
- **Home Dashboard**: KPI cards for **Total Initiatives**, **Active Projects**, **Completed Tasks**, and **Pending Tasks**, plus interactive **Progress Overview** bar chart, **Goals by Category** donut chart, **Initiative Performance**, **Team Productivity**, **Monthly Achievements**, and **Recent Activity**.
- **Initiatives Management**: Create, view details, edit, update progress, and delete initiatives with **Title**, **Description**, **Category**, **Priority**, **Deadline**, and **Status** (`Not Started`, `In Progress`, `On Hold`, `Completed`).
- **Search, Sorting & Filtering**: Live search across titles/descriptions/categories, status filter chips, category filter dropdown, and sorting by deadline, progress, priority, or title.
- **Initiative Tracking**: Dedicated tracking view with overall completion bar and per-initiative progress bars with inline `-10%` / `+10%` controls.
- **Task Management & Auto-Progress**: Create tasks with description, deadline, priority, status, team member assignee, and optional linked initiative. Completing or deleting linked tasks automatically recalculates the initiative's progress percentage.
- **Team Member Profiles**: Member cards displaying color-coded avatars, names, roles, availability status, contact details (email, phone, location), and live task workload.
- **Team Collaboration**: Comment and discuss updates directly inside each initiative's details modal.
- **File Attachments**: Upload, preview (thumbnails for images), download, and remove documents and images (up to 1.5 MB per file) on any initiative.
- **Task Calendar**: Interactive monthly calendar showing upcoming initiative and task deadlines with chronological **Upcoming Deadlines** list.
- **Reports & Analytics**: Summary statistics KPIs, 10-week **Completion Velocity** area/line chart, **28-day Consistency Heatmap**, and **Category Performance** bars.
- **Notifications & Activity History**: Automated notifications for task assignments, approaching deadlines, and initiative updates, plus a full timestamped **Activity History** log.
- **Theme & Mobile Friendly**: Light Mode & Dark Mode switcher, responsive CSS grid layout, slide-out mobile sidebar drawer, and 44px touch-friendly controls.
- **Settings & Data**: Editable profile, role switcher, JSON data export, and reset demo data.
- **Automated Android APK Builds**: GitHub Actions workflow builds `Progessa.apk` using Eclipse Temurin JDK 17 + Gradle and publishes it to **GitHub Releases**.

## 4. End Users
- **Admins / Organization Leaders**: Manage workspace settings, oversee all initiatives, control data resets, and monitor overall performance.
- **Initiative / Project Managers**: Plan initiatives, assign tasks to team members, track deadlines on the calendar, review reports, and manage team progress.
- **Team Members**: View assigned initiatives and tasks, update completion status, collaborate via comments, and attach documents/images.

## 5. Technical Flow
```text
User Opens Progessa
        |
        v
 Active Session?
   |         |
  No        Yes
   |         |
   v         |
Login /      |
Sign Up /    |
Forgot PW    |
   |         |
   +----+----+
        |
        v
Check Approaching Deadlines
        |
        v
Load State from localStorage
        |
        v
Apply Theme & RBAC Permissions
        |
        v
Render App Shell & Active View
        |
        v
User Action (Create / Edit / Assign / Comment / Attach)
        |
        v
Auto-Recalculate Initiative Progress
        |
        v
Log Activity & Push Notifications
        |
        v
Persist State to localStorage & Re-render UI
```

### Build & Release Pipeline (Android APK)
```text
Push to main
   --> GitHub Actions Runner
   --> Setup Temurin JDK 17
   --> Install Android SDK 34 & Gradle 8.7
   --> Wrap Web Assets in WebView
   --> Build Progessa.apk
   --> Publish to GitHub Releases
```
