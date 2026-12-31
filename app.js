(() => {
  'use strict';

  const STORAGE_KEY = 'progessa_state_v1';
  const AUTH_KEY = 'progessa_auth_v1';
  const USERS_KEY = 'progessa_users_v1';

  const DEFAULT_STATE = {
    theme: 'light',
    route: 'dashboard',
    chartRange: 'week',
    goalFilter: 'all',
    goalCategoryFilter: 'all',
    goalSort: 'default',
    taskFilter: 'all',
    calYear: 2027,
    calMonth: 0,
    search: '',
    profile: {
      name: 'Alex Jordan',
      role: 'Product Lead',
      email: 'alex.jordan@progessa.io',
      weeklyTarget: 32,
      notifications: true,
      weeklyDigest: true
    },
    streak: 12,
    focusHours: 28.5,
    goals: [
      { id: 'g1', title: 'Launch v2.0 Analytics Dashboard', category: 'Product', priority: 'High', due: '2027-01-18', progress: 80 },
      { id: 'g2', title: 'Reduce API p95 Latency Under 180ms', category: 'Engineering', priority: 'High', due: '2027-01-12', progress: 65 },
      { id: 'g3', title: 'Refresh Mobile Design System', category: 'Design', priority: 'Medium', due: '2027-01-25', progress: 45 },
      { id: 'g4', title: 'Publish Q1 Growth Playbook', category: 'Growth', priority: 'Medium', due: '2027-01-30', progress: 100 },
      { id: 'g5', title: 'Complete TypeScript Architecture Course', category: 'Personal', priority: 'Low', due: '2027-02-10', progress: 30 },
      { id: 'g6', title: 'Automate End-to-End CI Pipeline', category: 'Engineering', priority: 'High', due: '2027-01-10', progress: 20 }
    ],
    tasks: [
      { id: 't1', title: 'Finalize KPI card spacing for mobile breakpoints', priority: 'High', done: true },
      { id: 't2', title: 'Review pull request for chart tooltip accessibility', priority: 'High', done: false },
      { id: 't3', title: 'Prepare sprint retrospective slides', priority: 'Medium', done: false },
      { id: 't4', title: 'Audit dark mode contrast ratios on badges', priority: 'Medium', done: true },
      { id: 't5', title: 'Draft onboarding checklist copy', priority: 'Low', done: false }
    ],
    notifications: [
      { id: 'n1', text: 'Goal "Publish Q1 Growth Playbook" reached 100%!', time: '12m ago', unread: true },
      { id: 'n2', text: 'You hit a 12-day productivity streak.', time: '2h ago', unread: true },
      { id: 'n3', text: 'Task "Audit dark mode contrast ratios" marked done.', time: 'Yesterday', unread: false }
    ],
    activity: [
      { text: 'Completed "Publish Q1 Growth Playbook"', time: '12 minutes ago', tone: 'success' },
      { text: 'Updated "Launch v2.0 Analytics Dashboard" to 80%', time: '1 hour ago', tone: 'primary' },
      { text: 'Added task "Review pull request for chart tooltip"', time: '3 hours ago', tone: 'primary' },
      { text: 'Flagged "Automate End-to-End CI Pipeline" as at risk', time: 'Yesterday', tone: 'warning' }
    ]
  };

  const CHART_DATA = {
    week: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      values: [68, 82, 74, 91, 88, 56, 62]
    },
    month: {
      labels: ['W1', 'W2', 'W3', 'W4'],
      values: [71, 79, 85, 89]
    },
    quarter: {
      labels: ['Oct', 'Nov', 'Dec'],
      values: [64, 78, 86]
    }
  };

  const CATEGORY_COLORS = {
    Product: '#4f46e5',
    Engineering: '#0ea5e9',
    Design: '#8b5cf6',
    Growth: '#10b981',
    Personal: '#f59e0b'
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function getInitials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'U';
  }

  function getGoalStatus(goal) {
    if (goal.status) return goal.status;
    if (goal.progress >= 100) return 'completed';
    if (goal.progress === 0) return 'not-started';
    return 'in-progress';
  }

  function statusLabel(status) {
    if (status === 'completed') return { text: 'Completed', cls: 'badge-success' };
    if (status === 'on-hold') return { text: 'On Hold', cls: 'badge-warning' };
    if (status === 'not-started') return { text: 'Not Started', cls: 'badge-neutral' };
    return { text: 'In Progress', cls: 'badge-primary' };
  }

  function priorityBadge(priority) {
    if (priority === 'High') return 'badge-danger';
    if (priority === 'Medium') return 'badge-warning';
    return 'badge-neutral';
  }

  function progressColor(pct) {
    if (pct >= 100) return 'success';
    if (pct < 35) return 'danger';
    if (pct < 60) return 'warning';
    return '';
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  function addActivity(text, tone = 'primary') {
    state.activity.unshift({
      text,
      actor: state.profile.name || 'Alex Jordan',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      tone
    });
    state.activity = state.activity.slice(0, 50);
  }

  function pushNotification(text, category = 'update') {
    if (state.notifications.some((n) => n.text === text && n.unread)) return;
    state.notifications.unshift({
      id: 'n' + Date.now() + Math.floor(Math.random() * 1000),
      text,
      category,
      time: 'Just now',
      unread: true
    });
    state.notifications = state.notifications.slice(0, 20);
  }

  function checkApproachingDeadlines() {
    const now = new Date();
    const soonMs = 14 * 24 * 60 * 60 * 1000;
    state.goals.forEach((g) => {
      if (!g.due || g.progress >= 100) return;
      const diff = new Date(g.due) - now;
      if (diff >= 0 && diff <= soonMs) {
        pushNotification(`Approaching deadline: "${g.title}" is due ${g.due}.`, 'deadline');
      }
    });
    state.tasks.forEach((t) => {
      if (!t.due || t.done) return;
      const diff = new Date(t.due) - now;
      if (diff >= 0 && diff <= soonMs) {
        pushNotification(`Task deadline soon: "${t.title}" is due ${t.due}.`, 'deadline');
      }
    });
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
  }

  function syncShell() {
    applyTheme();
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === state.route);
    });
    const activeGoals = state.goals.filter((g) => g.progress < 100).length;
    const pendingTasks = state.tasks.filter((t) => !t.done).length;
    const unreadNotifs = state.notifications.filter((n) => n.unread).length;
    document.getElementById('goalsCountBadge').textContent = activeGoals;
    document.getElementById('tasksCountBadge').textContent = pendingTasks;
    const notifBadge = document.getElementById('notifCountBadge');
    if (notifBadge) notifBadge.textContent = unreadNotifs;
    document.getElementById('sidebarStreak').textContent = `${state.streak}-day streak`;
    document.getElementById('sidebarUserName').textContent = state.profile.name;
    document.getElementById('sidebarUserRole').textContent = state.profile.role;
    document.getElementById('sidebarAvatar').textContent = getInitials(state.profile.name);

    const hasUnread = state.notifications.some((n) => n.unread);
    document.getElementById('notifDot').classList.toggle('hidden', !hasUnread);
    document.getElementById('notifList').innerHTML = state.notifications.map((n) => `
      <div class="notif-item ${n.unread ? 'unread' : ''}">
        <div>${escapeHtml(n.text)}</div>
        <span>${escapeHtml(n.time)}</span>
      </div>
    `).join('');
  }

  // ---------- Charts (Crisp Responsive SVG) ----------
  function renderBarChart(range) {
    const data = CHART_DATA[range] || CHART_DATA.week;
    const w = 620, h = 220, padL = 36, padR = 16, padT = 18, padB = 34;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const slotW = chartW / data.labels.length;
    const barW = Math.min(44, slotW * 0.56);

    const gridLines = [0, 25, 50, 75, 100].map((v) => {
      const y = padT + chartH - (v / 100) * chartH;
      return `
        <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="${v === 0 ? '' : '4 4'}" />
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-subtle)">${v}%</text>
      `;
    }).join('');

    const bars = data.labels.map((label, i) => {
      const val = data.values[i];
      const barH = (val / 100) * chartH;
      const x = padL + i * slotW + (slotW - barW) / 2;
      const y = padT + chartH - barH;
      return `
        <g>
          <title>${label}: ${val}%</title>
          <rect class="bar-rect" x="${x}" y="${y}" width="${barW}" height="${barH}" rx="6" fill="var(--primary)" opacity="${val >= 85 ? 1 : 0.78}" />
          <text x="${x + barW / 2}" y="${h - 12}" text-anchor="middle" font-size="12" fill="var(--text-muted)">${label}</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Progress bar chart">
        ${gridLines}
        ${bars}
      </svg>
    `;
  }

  function renderDonutChart() {
    const counts = {};
    state.goals.forEach((g) => {
      counts[g.category] = (counts[g.category] || 0) + 1;
    });
    const entries = Object.entries(counts);
    const total = state.goals.length || 1;
    const radius = 62, circumference = 2 * Math.PI * radius;
    let offset = 0;

    const segments = entries.map(([cat, count]) => {
      const frac = count / total;
      const len = frac * circumference;
      const color = CATEGORY_COLORS[cat] || '#6366f1';
      const svgSeg = `<circle cx="80" cy="80" r="${radius}" fill="none" stroke="${color}" stroke-width="20" stroke-dasharray="${len} ${circumference - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 80 80)"/>`;
      offset += len;
      return svgSeg;
    }).join('');

    const legend = entries.map(([cat, count]) => `
      <div class="legend-item">
        <span class="legend-dot" style="background:${CATEGORY_COLORS[cat] || '#6366f1'}"></span>
        <span>${escapeHtml(cat)}</span>
        <strong>${count}</strong>
      </div>
    `).join('');

    return `
      <div class="donut-layout">
        <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Goals by category donut chart">
          <circle cx="80" cy="80" r="${radius}" fill="none" stroke="var(--surface-alt)" stroke-width="20"/>
          ${segments}
          <text x="80" y="76" text-anchor="middle" font-size="24" font-weight="700" fill="var(--text)">${state.goals.length}</text>
          <text x="80" y="96" text-anchor="middle" font-size="11" fill="var(--text-muted)">Total Goals</text>
        </svg>
        <div class="donut-legend">${legend}</div>
      </div>
    `;
  }

  function renderLineChart() {
    const pts = [48, 56, 54, 68, 72, 70, 81, 86, 84, 92];
    const w = 620, h = 210, padL = 36, padR = 16, padT = 18, padB = 30;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const stepX = chartW / (pts.length - 1);

    const coords = pts.map((v, i) => [padL + i * stepX, padT + chartH - (v / 100) * chartH]);
    const polyline = coords.map((c) => c.join(',')).join(' ');
    const areaPath = `M ${coords[0][0]},${padT + chartH} L ${polyline.replace(/ /g, ' L ')} L ${coords[coords.length - 1][0]},${padT + chartH} Z`;

    return `
      <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Completion velocity trend chart">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.26"/>
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        ${[0, 50, 100].map((v) => {
          const y = padT + chartH - (v / 100) * chartH;
          return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="4 4"/>
                  <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-subtle)">${v}%</text>`;
        }).join('')}
        <path d="${areaPath}" fill="url(#areaGrad)" />
        <polyline fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${polyline}" />
        ${coords.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--primary)" stroke-width="2"><title>Week ${i + 1}: ${pts[i]}%</title></circle>`).join('')}
      </svg>
    `;
  }

  // ---------- Views ----------
  const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

  function getFilteredGoals() {
    const q = state.search.trim().toLowerCase();
    const list = state.goals.filter((g) => {
      const status = getGoalStatus(g);
      const matchesFilter = state.goalFilter === 'all' || status === state.goalFilter;
      const matchesCategory = state.goalCategoryFilter === 'all' || g.category === state.goalCategoryFilter;
      const matchesQuery = !q || g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q) || (g.description || '').toLowerCase().includes(q);
      return matchesFilter && matchesCategory && matchesQuery;
    });

    if (state.goalSort === 'deadline') list.sort((a, b) => (a.due || '').localeCompare(b.due || ''));
    else if (state.goalSort === 'progress-desc') list.sort((a, b) => b.progress - a.progress);
    else if (state.goalSort === 'progress-asc') list.sort((a, b) => a.progress - b.progress);
    else if (state.goalSort === 'priority') list.sort((a, b) => (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0));
    else if (state.goalSort === 'title') list.sort((a, b) => a.title.localeCompare(b.title));

    return list;
  }

  function renderDashboard() {
    const totalInitiatives = state.goals.length;
    const activeProjects = state.goals.filter((g) => g.progress < 100);
    const completedTasks = state.tasks.filter((t) => t.done).length;
    const pendingTasks = state.tasks.filter((t) => !t.done).length;
    const q = state.search.trim().toLowerCase();
    const visibleGoals = activeProjects.filter((g) => !q || g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q)).slice(0, 4);
    const avgCompletion = totalInitiatives ? Math.round(state.goals.reduce((s, g) => s + g.progress, 0) / totalInitiatives) : 0;

    return `
      <div class="page-header">
        <div>
          <h1>Welcome back, ${escapeHtml(state.profile.name.split(' ')[0])}</h1>
          <p>Here is an overview of your initiatives, active projects, and task progress.</p>
        </div>
        <button class="btn btn-secondary" data-nav="goals">View All Initiatives</button>
      </div>

      <section class="kpi-grid" aria-label="Key Performance Indicators">
        <article class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Initiatives</span>
            <span class="kpi-icon primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>
            </span>
          </div>
          <div class="kpi-value">${totalInitiatives}</div>
          <div class="kpi-foot"><span class="trend up">${avgCompletion}% avg</span><span>overall completion</span></div>
        </article>

        <article class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Active Projects</span>
            <span class="kpi-icon info">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            </span>
          </div>
          <div class="kpi-value">${activeProjects.length}</div>
          <div class="kpi-foot"><span class="trend up">+2</span><span>in progress now</span></div>
        </article>

        <article class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Completed Tasks</span>
            <span class="kpi-icon success">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            </span>
          </div>
          <div class="kpi-value">${completedTasks}</div>
          <div class="kpi-foot"><span class="trend up">${state.streak}d</span><span>active streak</span></div>
        </article>

        <article class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Pending Tasks</span>
            <span class="kpi-icon warning">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            </span>
          </div>
          <div class="kpi-value">${pendingTasks}</div>
          <div class="kpi-foot"><span class="trend ${pendingTasks > 0 ? 'down' : 'up'}">${pendingTasks === 0 ? 'All clear' : 'Action needed'}</span><span>to complete</span></div>
        </article>
      </section>

      <section class="dashboard-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Progress Overview</h2>
              <p class="card-subtitle">Daily completion score across active goals</p>
            </div>
            <div class="segmented" role="tablist" aria-label="Chart timeframe">
              ${['week', 'month', 'quarter'].map((r) => `
                <button class="${state.chartRange === r ? 'active' : ''}" data-range="${r}">${r[0].toUpperCase() + r.slice(1)}</button>
              `).join('')}
            </div>
          </div>
          <div class="chart-wrap">${renderBarChart(state.chartRange)}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Goals by Category</h2>
              <p class="card-subtitle">Current workload distribution</p>
            </div>
          </div>
          ${renderDonutChart()}
        </div>
      </section>

      <section class="dashboard-grid-equal">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Active Goals</h2>
              <p class="card-subtitle">Click +10% to log quick progress</p>
            </div>
            <button class="link-btn" data-nav="goals">See all →</button>
          </div>
          <div class="goal-list">
            ${visibleGoals.length ? visibleGoals.map((g) => {
              const st = statusLabel(getGoalStatus(g));
              return `
                <div class="goal-row">
                  <div class="goal-row-top">
                    <span class="goal-row-title">${escapeHtml(g.title)}</span>
                    <span class="badge ${st.cls}">${st.text}</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill ${progressColor(g.progress)}" style="width:${g.progress}%"></div>
                  </div>
                  <div class="goal-row-meta">
                    <span class="badge badge-neutral">${escapeHtml(g.category)}</span>
                    <span>Due ${escapeHtml(g.due)}</span>
                    <span style="margin-left:auto;font-weight:600;color:var(--text)">${g.progress}%</span>
                    <button class="btn btn-secondary btn-sm" data-inc="${g.id}">+10%</button>
                  </div>
                </div>
              `;
            }).join('') : '<div class="empty-state">No active goals match your search.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Recent Activity</h2>
              <p class="card-subtitle">Latest updates across your workspace</p>
            </div>
          </div>
          <div class="activity-list">
            ${state.activity.slice(0, 6).map((a) => `
              <div class="activity-item">
                <span class="activity-dot ${a.tone}"></span>
                <div class="activity-body">
                  ${escapeHtml(a.text)}
                  <span>${escapeHtml(a.time)}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="goals-grid" aria-label="Performance, Productivity, and Monthly Achievements">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Initiative Performance</h2>
              <p class="card-subtitle">Top initiatives by completion</p>
            </div>
            <button class="link-btn" data-nav="tracking">Track →</button>
          </div>
          <div class="goal-list">
            ${[...state.goals].sort((a, b) => b.progress - a.progress).slice(0, 4).map((g) => `
              <div style="display:flex;flex-direction:column;gap:5px">
                <div style="display:flex;justify-content:space-between;font-size:0.84rem;gap:8px">
                  <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(g.title)}</span>
                  <strong>${g.progress}%</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${progressColor(g.progress)}" style="width:${g.progress}%"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Team Productivity</h2>
              <p class="card-subtitle">Tasks completed per member</p>
            </div>
            <button class="link-btn" data-nav="team">Team →</button>
          </div>
          <div class="goal-list">
            ${getTeamMembers().map((m) => {
              const assigned = state.tasks.filter((t) => t.assignee === m.name);
              const done = assigned.filter((t) => t.done).length;
              const pct = assigned.length ? Math.round((done / assigned.length) * 100) : 0;
              return `
                <div style="display:flex;align-items:center;gap:10px">
                  <div class="avatar" style="width:30px;height:30px;font-size:0.72rem;background:${m.color}">${getInitials(m.name)}</div>
                  <div style="flex:1;min-width:0">
                    <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px">
                      <span>${escapeHtml(m.name)}</span>
                      <strong>${done}/${assigned.length} (${pct}%)</strong>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill ${progressColor(pct)}" style="width:${pct}%"></div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Monthly Achievements</h2>
              <p class="card-subtitle">Highlights for this month</p>
            </div>
            <span class="badge badge-success">On Track</span>
          </div>
          <div class="goal-list">
            <div class="goal-row" style="padding:10px 12px;flex-direction:row;align-items:center;justify-content:space-between">
              <span style="font-size:0.86rem;color:var(--text-muted)">Initiatives Completed</span>
              <strong style="font-size:1.05rem">${state.goals.filter((g) => getGoalStatus(g) === 'completed').length}</strong>
            </div>
            <div class="goal-row" style="padding:10px 12px;flex-direction:row;align-items:center;justify-content:space-between">
              <span style="font-size:0.86rem;color:var(--text-muted)">Tasks Finished</span>
              <strong style="font-size:1.05rem">${completedTasks}</strong>
            </div>
            <div class="goal-row" style="padding:10px 12px;flex-direction:row;align-items:center;justify-content:space-between">
              <span style="font-size:0.86rem;color:var(--text-muted)">Active Streak</span>
              <strong style="font-size:1.05rem">${state.streak} days</strong>
            </div>
            <div class="goal-row" style="padding:10px 12px;flex-direction:row;align-items:center;justify-content:space-between">
              <span style="font-size:0.86rem;color:var(--text-muted)">Focus Hours Logged</span>
              <strong style="font-size:1.05rem">${state.focusHours}h</strong>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderGoals() {
    const goals = getFilteredGoals();
    const filters = [
      { id: 'all', label: 'All' },
      { id: 'not-started', label: 'Not Started' },
      { id: 'in-progress', label: 'In Progress' },
      { id: 'on-hold', label: 'On Hold' },
      { id: 'completed', label: 'Completed' }
    ];

    return `
      <div class="page-header">
        <div>
          <h1>Goals</h1>
          <p>Track milestones, update progress, and stay ahead of deadlines.</p>
        </div>
        <button class="btn btn-primary" id="goalsPageAddBtn">+ New Goal</button>
      </div>

      <div class="filter-bar">
        <div class="chip-group">
          ${filters.map((f) => `
            <button class="chip ${state.goalFilter === f.id ? 'active' : ''}" data-goal-filter="${f.id}">${f.label}</button>
          `).join('')}
        </div>
        <span style="font-size:0.84rem;color:var(--text-muted)">${goals.length} initiative${goals.length === 1 ? '' : 's'} shown</span>
      </div>

      <div class="card" style="padding:14px">
        <div class="task-add-bar">
          <input type="text" id="initiativeSearchInput" value="${escapeHtml(state.search)}" placeholder="Search by title, description, or category..." aria-label="Search initiatives" />
          <select id="initiativeCategorySelect" aria-label="Filter by category">
            <option value="all" ${state.goalCategoryFilter === 'all' ? 'selected' : ''}>All Categories</option>
            ${['Product', 'Engineering', 'Design', 'Growth', 'Personal'].map((c) => `<option value="${c}" ${state.goalCategoryFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <select id="initiativeSortSelect" aria-label="Sort initiatives">
            <option value="default" ${state.goalSort === 'default' ? 'selected' : ''}>Sort: Default</option>
            <option value="deadline" ${state.goalSort === 'deadline' ? 'selected' : ''}>Deadline (Soonest)</option>
            <option value="progress-desc" ${state.goalSort === 'progress-desc' ? 'selected' : ''}>Progress (High → Low)</option>
            <option value="progress-asc" ${state.goalSort === 'progress-asc' ? 'selected' : ''}>Progress (Low → High)</option>
            <option value="priority" ${state.goalSort === 'priority' ? 'selected' : ''}>Priority (High → Low)</option>
            <option value="title" ${state.goalSort === 'title' ? 'selected' : ''}>Title (A → Z)</option>
          </select>
        </div>
      </div>

      ${goals.length ? `
        <div class="goals-grid">
          ${goals.map((g) => {
            const st = statusLabel(getGoalStatus(g));
            return `
              <article class="goal-card">
                <div class="goal-row-top">
                  <span class="badge ${priorityBadge(g.priority)}">${escapeHtml(g.priority)}</span>
                  <span class="badge ${st.cls}">${st.text}</span>
                </div>
                <div>
                  <h3 style="margin:0 0 4px;font-size:1.02rem;cursor:pointer" data-view="${g.id}">${escapeHtml(g.title)}</h3>
                  ${g.description ? `<p style="margin:0 0 6px;font-size:0.84rem;color:var(--text-muted);line-height:1.45">${escapeHtml(g.description)}</p>` : ''}
                  <span style="font-size:0.8rem;color:var(--text-muted)">${escapeHtml(g.category)} · Deadline ${escapeHtml(g.due)}</span>
                </div>
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:6px">
                    <span style="color:var(--text-muted)">Progress</span>
                    <strong>${g.progress}%</strong>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill ${progressColor(g.progress)}" style="width:${g.progress}%"></div>
                  </div>
                </div>
                <div class="goal-card-actions">
                  ${g.progress < 100 ? `<button class="btn btn-primary btn-sm" data-inc="${g.id}">+10%</button>` : `<span class="badge badge-success">Done</span>`}
                  <div class="spacer"></div>
                  <button class="btn btn-secondary btn-sm" data-view="${g.id}">View</button>
                  <button class="btn btn-secondary btn-sm" data-edit="${g.id}">Edit</button>
                  <button class="btn btn-danger btn-sm" data-delete="${g.id}">Delete</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : '<div class="empty-state">No goals match your current filter. Try creating a new goal.</div>'}
    `;
  }

  const ROLE_PERMISSIONS = {
    Admin: ['create_initiative', 'edit_initiative', 'delete_initiative', 'assign_tasks', 'reset_data'],
    Manager: ['create_initiative', 'edit_initiative', 'assign_tasks'],
    'Team Member': []
  };

  function getUserRole() {
    const r = state.profile.role;
    if (ROLE_PERMISSIONS[r]) return r;
    return 'Admin';
  }

  function hasPermission(action) {
    return (ROLE_PERMISSIONS[getUserRole()] || []).includes(action);
  }

  function getTeamMembers() {
    return [
      {
        name: state.profile.name,
        role: state.profile.role || 'Product Lead',
        status: 'Online',
        email: state.profile.email || 'alex.jordan@progessa.io',
        phone: '+1 (415) 555-0142',
        location: 'San Francisco, CA',
        color: 'linear-gradient(135deg, #4f46e5, #818cf8)'
      },
      {
        name: 'Priya Nair',
        role: 'Engineering Manager',
        status: 'Online',
        email: 'priya.nair@progessa.io',
        phone: '+1 (415) 555-0188',
        location: 'Seattle, WA',
        color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)'
      },
      {
        name: 'Marcus Chen',
        role: 'Senior Designer',
        status: 'In Focus',
        email: 'marcus.chen@progessa.io',
        phone: '+1 (212) 555-0164',
        location: 'New York, NY',
        color: 'linear-gradient(135deg, #8b5cf6, #c084fc)'
      },
      {
        name: 'Elena Gomez',
        role: 'Growth Lead',
        status: 'Offline',
        email: 'elena.gomez@progessa.io',
        phone: '+1 (512) 555-0193',
        location: 'Austin, TX',
        color: 'linear-gradient(135deg, #10b981, #34d399)'
      }
    ];
  }

  function getTaskStatus(task) {
    if (task.status) return task.status;
    return task.done ? 'completed' : 'not-started';
  }

  function recalculateGoalProgress(goalId) {
    if (!goalId) return;
    const g = state.goals.find((item) => item.id === goalId);
    if (!g) return;
    const linked = state.tasks.filter((t) => t.goalId === goalId);
    if (!linked.length) return;
    const done = linked.filter((t) => t.done).length;
    g.progress = Math.round((done / linked.length) * 100);
    if (g.progress === 100) g.status = 'completed';
    else if (g.progress === 0) g.status = 'not-started';
    else g.status = 'in-progress';
  }

  function renderTasks() {
    const q = state.search.trim().toLowerCase();
    const filtered = state.tasks.filter((t) => {
      const status = getTaskStatus(t);
      const okStatus = state.taskFilter === 'all'
        || (state.taskFilter === 'done' ? status === 'completed' : status !== 'completed');
      const okSearch = !q || t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q);
      return okStatus && okSearch;
    });

    return `
      <div class="page-header">
        <div>
          <h1>Tasks</h1>
          <p>Create and manage tasks with descriptions, deadlines, priorities, and status.</p>
        </div>
      </div>

      <div class="card">
        <form id="taskAddForm" style="display:flex;flex-direction:column;gap:12px">
          <div class="task-add-bar">
            <input type="text" id="newTaskInput" placeholder="Task title..." required />
            <select id="newTaskPriority" aria-label="Task priority">
              <option value="High">High Priority</option>
              <option value="Medium" selected>Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
            <select id="newTaskStatus" aria-label="Task status">
              <option value="not-started" selected>Not Started</option>
              <option value="in-progress">In Progress</option>
              <option value="on-hold">On Hold</option>
              <option value="completed">Completed</option>
            </select>
            <input type="date" id="newTaskDue" aria-label="Task deadline" style="flex:0 0 auto;min-width:150px" />
          </div>
          <div class="task-add-bar">
            <input type="text" id="newTaskDescription" placeholder="Description (optional)..." aria-label="Task description" />
            <select id="newTaskAssignee" aria-label="Assign to team member">
              <option value="">Unassigned</option>
              ${getTeamMembers().map((m) => `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)}</option>`).join('')}
            </select>
            <select id="newTaskGoal" aria-label="Link to initiative">
              <option value="">No Initiative</option>
              ${state.goals.map((g) => `<option value="${g.id}">${escapeHtml(g.title)}</option>`).join('')}
            </select>
            <button type="submit" class="btn btn-primary">Add Task</button>
          </div>
        </form>
      </div>

      <div class="filter-bar">
        <div class="chip-group">
          ${[
            { id: 'all', label: 'All' },
            { id: 'open', label: 'To Do' },
            { id: 'done', label: 'Completed' }
          ].map((f) => `<button class="chip ${state.taskFilter === f.id ? 'active' : ''}" data-task-filter="${f.id}">${f.label}</button>`).join('')}
        </div>
        <span style="font-size:0.84rem;color:var(--text-muted)">${state.tasks.filter((t) => t.done).length} of ${state.tasks.length} completed</span>
      </div>

      <div class="task-list">
        ${filtered.length ? filtered.map((t) => {
          const st = statusLabel(getTaskStatus(t));
          return `
            <div class="task-item ${t.done ? 'done' : ''}" style="align-items:flex-start">
              <input type="checkbox" data-toggle-task="${t.id}" ${t.done ? 'checked' : ''} aria-label="Mark task complete" style="margin-top:3px" />
              <div style="flex:1;min-width:0">
                <div class="task-title">${escapeHtml(t.title)}</div>
                ${t.description ? `<div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px">${escapeHtml(t.description)}</div>` : ''}
                ${t.due ? `<div style="font-size:0.76rem;color:var(--text-subtle);margin-top:4px">Deadline: ${escapeHtml(t.due)}</div>` : ''}
                ${t.goalId ? `<div style="font-size:0.75rem;color:var(--primary-text);margin-top:3px">Initiative: ${escapeHtml((state.goals.find((g) => g.id === t.goalId) || {}).title || '')}</div>` : ''}
              </div>
              <select data-assign-task="${t.id}" aria-label="Assign task" style="padding:5px 8px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--surface);font-size:0.78rem">
                <option value="">Unassigned</option>
                ${getTeamMembers().map((m) => `<option value="${escapeHtml(m.name)}" ${t.assignee === m.name ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
              </select>
              <span class="badge ${st.cls}">${st.text}</span>
              <span class="badge ${priorityBadge(t.priority)}">${escapeHtml(t.priority)}</span>
              <button class="btn btn-secondary btn-sm" data-delete-task="${t.id}" aria-label="Delete task">Delete</button>
            </div>
          `;
        }).join('') : '<div class="empty-state">No tasks in this view.</div>'}
      </div>
    `;
  }

  function renderAnalytics() {
    const heatLevels = [1, 2, 3, 2, 4, 3, 2, 0, 1, 3, 4, 4, 2, 3, 2, 3, 4, 3, 2, 1, 0, 2, 3, 4, 4, 3, 4, 3];
    const cats = ['Product', 'Engineering', 'Design', 'Growth', 'Personal'];
    const total = state.goals.length;
    const completed = state.goals.filter((g) => getGoalStatus(g) === 'completed').length;
    const inProgress = state.goals.filter((g) => getGoalStatus(g) === 'in-progress').length;
    const avgPct = total ? Math.round(state.goals.reduce((s, g) => s + g.progress, 0) / total) : 0;
    const completionRate = total ? Math.round((completed / total) * 100) : 0;

    return `
      <div class="page-header">
        <div>
          <h1>Reports</h1>
          <p>Measure initiative performance, completion velocity, and category statistics.</p>
        </div>
      </div>

      <section class="kpi-grid" aria-label="Report Statistics">
        <article class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Initiatives</span></div>
          <div class="kpi-value">${total}</div>
          <div class="kpi-foot"><span>${inProgress} currently active</span></div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Avg. Progress</span></div>
          <div class="kpi-value">${avgPct}%</div>
          <div class="kpi-foot"><span class="trend up">+8.4%</span><span>vs last month</span></div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Completed</span></div>
          <div class="kpi-value">${completed}</div>
          <div class="kpi-foot"><span>${completionRate}% completion rate</span></div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Tasks Done</span></div>
          <div class="kpi-value">${state.tasks.filter((t) => t.done).length}/${state.tasks.length}</div>
          <div class="kpi-foot"><span class="trend up">${state.streak}d</span><span>consistency streak</span></div>
        </article>
      </section>

      <div class="dashboard-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Completion Velocity</h2>
              <p class="card-subtitle">10-week rolling average progress rate</p>
            </div>
            <span class="badge badge-success">+18% QoQ</span>
          </div>
          <div class="chart-wrap">${renderLineChart()}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Consistency Heatmap</h2>
              <p class="card-subtitle">Last 28 days of logged activity</p>
            </div>
          </div>
          <div class="heatmap" aria-label="28-day activity heatmap">
            ${heatLevels.map((lvl, i) => `<div class="heat-cell ${lvl ? 'l' + lvl : ''}" title="Day ${i + 1}: Level ${lvl}"></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Category Performance</h2>
            <p class="card-subtitle">Average completion percentage by area</p>
          </div>
        </div>
        <div class="goal-list">
          ${cats.map((cat) => {
            const list = state.goals.filter((g) => g.category === cat);
            const avg = list.length ? Math.round(list.reduce((s, g) => s + g.progress, 0) / list.length) : 0;
            return `
              <div style="display:flex;flex-direction:column;gap:6px">
                <div style="display:flex;justify-content:space-between;font-size:0.88rem">
                  <strong>${cat}</strong>
                  <span style="color:var(--text-muted)">${avg}% (${list.length} goal${list.length === 1 ? '' : 's'})</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${avg}%;background:${CATEGORY_COLORS[cat]}"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <section class="goals-grid" aria-label="Initiative Activity Breakdown">
        ${[
          {
            title: 'Completed Activities',
            cls: 'badge-success',
            items: state.goals.filter((g) => getGoalStatus(g) === 'completed'),
            empty: 'No completed initiatives yet.'
          },
          {
            title: 'Ongoing Activities',
            cls: 'badge-primary',
            items: state.goals.filter((g) => getGoalStatus(g) === 'in-progress'),
            empty: 'No ongoing initiatives right now.'
          },
          {
            title: 'Pending Activities',
            cls: 'badge-warning',
            items: state.goals.filter((g) => {
              const s = getGoalStatus(g);
              return s === 'not-started' || s === 'on-hold';
            }),
            empty: 'No pending or on-hold initiatives.'
          }
        ].map((group) => `
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">${group.title}</h2>
              <span class="badge ${group.cls}">${group.items.length}</span>
            </div>
            <div class="goal-list">
              ${group.items.length ? group.items.map((g) => `
                <div class="goal-row" style="padding:10px 12px;gap:6px">
                  <div class="goal-row-top">
                    <span class="goal-row-title" style="font-size:0.88rem;cursor:pointer" data-view="${g.id}">${escapeHtml(g.title)}</span>
                    <strong style="font-size:0.84rem">${g.progress}%</strong>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill ${progressColor(g.progress)}" style="width:${g.progress}%"></div>
                  </div>
                  <span style="font-size:0.75rem;color:var(--text-muted)">${escapeHtml(g.category)} · Deadline ${escapeHtml(g.due)}</span>
                </div>
              `).join('') : `<div style="font-size:0.82rem;color:var(--text-subtle);padding:6px 0">${group.empty}</div>`}
            </div>
          </div>
        `).join('')}
      </section>
    `;
  }

  function renderSettings() {
    return `
      <div class="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your profile, appearance, and workspace data.</p>
        </div>
      </div>

      <div class="settings-grid">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Profile</h2>
          </div>
          <form id="profileForm">
            <div class="form-group">
              <label for="profName">Full Name</label>
              <input type="text" id="profName" value="${escapeHtml(state.profile.name)}" required />
            </div>
            <div class="form-group">
              <label for="profRole">Account Role (Access Level)</label>
              <select id="profRole">
                <option value="Admin" ${getUserRole() === 'Admin' ? 'selected' : ''}>Admin — Full Access</option>
                <option value="Manager" ${getUserRole() === 'Manager' ? 'selected' : ''}>Manager — Create/Edit & Assign</option>
                <option value="Team Member" ${getUserRole() === 'Team Member' ? 'selected' : ''}>Team Member — View & Update Tasks</option>
              </select>
            </div>
            <div class="form-group">
              <label for="profEmail">Email</label>
              <input type="email" id="profEmail" value="${escapeHtml(state.profile.email)}" />
            </div>
            <div class="form-group">
              <label for="profTarget">Weekly Focus Target (hours)</label>
              <input type="text" id="profTarget" value="${escapeHtml(state.profile.weeklyTarget)}" />
            </div>
            <button type="submit" class="btn btn-primary">Save Profile</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Preferences & Data</h2>
          </div>
          <div class="switch-row">
            <div>
              <strong>Dark Mode</strong>
              <span>Switch between light and dark surfaces</span>
            </div>
            <button class="btn btn-secondary btn-sm" id="settingsThemeBtn">${state.theme === 'dark' ? 'Use Light' : 'Use Dark'}</button>
          </div>
          <div class="switch-row">
            <div>
              <strong>Export Workspace Data</strong>
              <span>Download goals and tasks as JSON</span>
            </div>
            <button class="btn btn-secondary btn-sm" id="exportDataBtn">Export JSON</button>
          </div>
          <div class="switch-row">
            <div>
              <strong>Reset Demo Data</strong>
              <span>Restore default Progessa sample data</span>
            </div>
            <button class="btn btn-danger btn-sm" id="resetDataBtn">Reset</button>
          </div>
          <div class="switch-row">
            <div>
              <strong>Sign Out</strong>
              <span>Return to the login and sign up screen</span>
            </div>
            <button class="btn btn-secondary btn-sm" id="settingsLogoutBtn">Sign Out</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderTeam() {
    const members = getTeamMembers();
    return `
      <div class="page-header">
        <div>
          <h1>Team</h1>
          <p>Member profiles, roles, contact details, and live task workload.</p>
        </div>
      </div>
      <div class="goals-grid">
        ${members.map((m) => {
          const assigned = state.tasks.filter((t) => t.assignee === m.name);
          const completed = assigned.filter((t) => t.done).length;
          const pct = assigned.length ? Math.round((completed / assigned.length) * 100) : 0;
          return `
            <article class="goal-card">
              <div style="display:flex;align-items:center;gap:14px">
                <div class="avatar" style="width:52px;height:52px;font-size:1rem;background:${m.color}">${getInitials(m.name)}</div>
                <div style="min-width:0">
                  <h3 style="margin:0;font-size:1.05rem">${escapeHtml(m.name)}</h3>
                  <span style="font-size:0.82rem;color:var(--text-muted)">${escapeHtml(m.role)}</span>
                </div>
                <span class="badge ${m.status === 'Online' ? 'badge-success' : m.status === 'In Focus' ? 'badge-primary' : 'badge-neutral'}" style="margin-left:auto">${m.status}</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:var(--radius-md);background:var(--surface-alt);font-size:0.82rem">
                <div style="display:flex;justify-content:space-between;gap:8px">
                  <span style="color:var(--text-muted)">Email</span>
                  <a href="mailto:${escapeHtml(m.email)}" style="color:var(--primary-text);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(m.email)}</a>
                </div>
                <div style="display:flex;justify-content:space-between;gap:8px">
                  <span style="color:var(--text-muted)">Phone</span>
                  <span>${escapeHtml(m.phone)}</span>
                </div>
                <div style="display:flex;justify-content:space-between;gap:8px">
                  <span style="color:var(--text-muted)">Location</span>
                  <span>${escapeHtml(m.location)}</span>
                </div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:6px">
                  <span style="color:var(--text-muted)">Assigned Tasks</span>
                  <strong>${completed}/${assigned.length} (${pct}%)</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${progressColor(pct)}" style="width:${pct}%"></div>
                </div>
              </div>
              <div style="border-top:1px solid var(--border);padding-top:10px;display:flex;flex-direction:column;gap:8px">
                <strong style="font-size:0.8rem;color:var(--text-muted)">Responsibilities &amp; Deadlines</strong>
                ${assigned.length ? assigned.map((t) => `
                  <div style="padding:8px 10px;border-radius:var(--radius-sm);background:var(--surface-alt);display:flex;flex-direction:column;gap:4px;font-size:0.8rem">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                      <strong style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(t.title)}</strong>
                      <select data-team-task-status="${t.id}" aria-label="Update task status" style="padding:3px 6px;border-radius:6px;border:1px solid var(--border);background:var(--surface);font-size:0.74rem">
                        <option value="not-started" ${getTaskStatus(t) === 'not-started' ? 'selected' : ''}>Not Started</option>
                        <option value="in-progress" ${getTaskStatus(t) === 'in-progress' ? 'selected' : ''}>In Progress</option>
                        <option value="on-hold" ${getTaskStatus(t) === 'on-hold' ? 'selected' : ''}>On Hold</option>
                        <option value="completed" ${getTaskStatus(t) === 'completed' ? 'selected' : ''}>Completed</option>
                      </select>
                    </div>
                    ${t.description ? `<span style="color:var(--text-muted);font-size:0.76rem">${escapeHtml(t.description)}</span>` : ''}
                    <span style="color:var(--text-subtle);font-size:0.73rem">Deadline: ${escapeHtml(t.due || 'Not set')} · ${escapeHtml(t.priority)} Priority</span>
                  </div>
                `).join('') : '<span style="font-size:0.78rem;color:var(--text-subtle)">No tasks assigned yet. Assign tasks from the Tasks page.</span>'}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderNotifications() {
    return `
      <div class="page-header">
        <div>
          <h1>Notifications</h1>
          <p>Stay up to date with milestones, streaks, and team activity.</p>
        </div>
        <button class="btn btn-secondary" id="pageMarkAllReadBtn">Mark All Read</button>
      </div>
      <div class="card">
        <div class="goal-list">
          ${state.notifications.length ? state.notifications.map((n) => `
            <div class="goal-row" style="${n.unread ? 'background:var(--primary-soft);border-color:rgba(79,70,229,0.2)' : ''}">
              <div class="goal-row-top">
                <span class="goal-row-title">${escapeHtml(n.text)}</span>
                <span class="badge ${n.unread ? 'badge-primary' : 'badge-neutral'}">${n.unread ? 'Unread' : 'Read'}</span>
              </div>
              <span style="font-size:0.78rem;color:var(--text-muted)">${escapeHtml(n.time)}</span>
            </div>
          `).join('') : '<div class="empty-state">No notifications yet.</div>'}
        </div>
      </div>
    `;
  }

  function renderTracking() {
    const total = state.goals.length;
    const avgPct = total ? Math.round(state.goals.reduce((s, g) => s + g.progress, 0) / total) : 0;
    const completed = state.goals.filter((g) => getGoalStatus(g) === 'completed').length;
    const inProgress = state.goals.filter((g) => getGoalStatus(g) === 'in-progress').length;
    const onHold = state.goals.filter((g) => getGoalStatus(g) === 'on-hold').length;
    const notStarted = state.goals.filter((g) => getGoalStatus(g) === 'not-started').length;

    return `
      <div class="page-header">
        <div>
          <h1>Initiative Tracking</h1>
          <p>Monitor live progress bars and percentage completion across all initiatives.</p>
        </div>
        <button class="btn btn-primary" id="goalsPageAddBtn">+ New Initiative</button>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Overall Completion</h2>
            <p class="card-subtitle">${completed} completed · ${inProgress} in progress · ${onHold} on hold · ${notStarted} not started</p>
          </div>
          <strong style="font-size:1.5rem;color:var(--primary-text)">${avgPct}%</strong>
        </div>
        <div class="progress-track" style="height:12px">
          <div class="progress-fill ${progressColor(avgPct)}" style="width:${avgPct}%"></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Initiative Progress Breakdown</h2>
          <span style="font-size:0.84rem;color:var(--text-muted)">${total} initiative${total === 1 ? '' : 's'}</span>
        </div>
        <div class="goal-list">
          ${state.goals.length ? state.goals.map((g) => {
            const st = statusLabel(getGoalStatus(g));
            return `
              <div class="goal-row">
                <div class="goal-row-top">
                  <div>
                    <span class="goal-row-title" style="cursor:pointer" data-view="${g.id}">${escapeHtml(g.title)}</span>
                    <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px">${escapeHtml(g.category)} · Deadline ${escapeHtml(g.due)}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px">
                    <span class="badge ${st.cls}">${st.text}</span>
                    <strong style="min-width:42px;text-align:right;font-size:0.95rem">${g.progress}%</strong>
                  </div>
                </div>
                <div class="progress-track" style="height:10px">
                  <div class="progress-fill ${progressColor(g.progress)}" style="width:${g.progress}%"></div>
                </div>
                <div class="goal-row-meta">
                  <span class="badge ${priorityBadge(g.priority)}">${escapeHtml(g.priority)}</span>
                  <div style="margin-left:auto;display:flex;gap:6px">
                    <button class="btn btn-secondary btn-sm" data-dec="${g.id}" ${g.progress <= 0 ? 'disabled' : ''}>-10%</button>
                    <button class="btn btn-primary btn-sm" data-inc="${g.id}" ${g.progress >= 100 ? 'disabled' : ''}>+10%</button>
                  </div>
                </div>
              </div>
            `;
          }).join('') : '<div class="empty-state">No initiatives to track yet. Create your first initiative!</div>'}
        </div>
      </div>
    `;
  }

  function getPriorityQuadrant(g) {
    const highImp = g.priority === 'High' || g.priority === 'Medium';
    const soon = g.due && (new Date(g.due) - new Date('2027-01-01')) <= 20 * 24 * 60 * 60 * 1000;
    const isUrgent = g.urgency ? g.urgency === 'urgent' : (g.priority === 'High' || soon);
    const isImportant = g.importance ? g.importance === 'important' : highImp;
    if (isUrgent && isImportant) return 'do-first';
    if (!isUrgent && isImportant) return 'schedule';
    if (isUrgent && !isImportant) return 'delegate';
    return 'backlog';
  }

  function renderPriority() {
    const quadrants = [
      { id: 'do-first', title: 'Urgent & Important', subtitle: 'Do First — Critical focus', cls: 'badge-danger' },
      { id: 'schedule', title: 'Important, Not Urgent', subtitle: 'Schedule — Strategic growth', cls: 'badge-primary' },
      { id: 'delegate', title: 'Urgent, Not Important', subtitle: 'Delegate — Quick coordination', cls: 'badge-warning' },
      { id: 'backlog', title: 'Low Urgency & Importance', subtitle: 'Backlog — Plan for later', cls: 'badge-neutral' }
    ];

    return `
      <div class="page-header">
        <div>
          <h1>Priority Management</h1>
          <p>Organize initiatives by urgency and importance using the Eisenhower Matrix.</p>
        </div>
        <button class="btn btn-primary" id="goalsPageAddBtn">+ New Initiative</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px">
        ${quadrants.map((q) => {
          const items = state.goals.filter((g) => getPriorityQuadrant(g) === q.id);
          return `
            <div class="card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">${q.title}</h2>
                  <p class="card-subtitle">${q.subtitle}</p>
                </div>
                <span class="badge ${q.cls}">${items.length}</span>
              </div>
              <div class="goal-list">
                ${items.length ? items.map((g) => `
                  <div class="goal-row" style="padding:12px">
                    <div class="goal-row-top">
                      <span class="goal-row-title" style="cursor:pointer;font-size:0.9rem" data-view="${g.id}">${escapeHtml(g.title)}</span>
                      <strong style="font-size:0.84rem">${g.progress}%</strong>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill ${progressColor(g.progress)}" style="width:${g.progress}%"></div>
                    </div>
                    <div class="goal-row-meta">
                      <span>Due ${escapeHtml(g.due)}</span>
                      <select data-change-priority="${g.id}" aria-label="Change priority" style="margin-left:auto;padding:4px 8px;border-radius:6px;border:1px solid var(--border);background:var(--surface);font-size:0.75rem">
                        <option value="High" ${g.priority === 'High' ? 'selected' : ''}>High</option>
                        <option value="Medium" ${g.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                        <option value="Low" ${g.priority === 'Low' ? 'selected' : ''}>Low</option>
                      </select>
                    </div>
                  </div>
                `).join('') : '<div style="font-size:0.82rem;color:var(--text-subtle);padding:8px 0">No initiatives in this quadrant.</div>'}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderCalendar() {
    const year = state.calYear ?? 2027;
    const month = state.calMonth ?? 0;
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const events = [
      ...state.goals.filter((g) => g.due).map((g) => ({ date: g.due, title: g.title, type: 'initiative', priority: g.priority, id: g.id })),
      ...state.tasks.filter((t) => t.due).map((t) => ({ date: t.due, title: t.title, type: 'task', priority: t.priority, done: t.done }))
    ];

    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push('<div style="min-height:82px;border-radius:var(--radius-sm);background:var(--surface-alt);opacity:0.45"></div>');
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayEvents = events.filter((ev) => ev.date === iso);
      cells.push(`
        <div style="min-height:82px;padding:6px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface);display:flex;flex-direction:column;gap:4px">
          <strong style="font-size:0.78rem;color:var(--text-muted)">${d}</strong>
          ${dayEvents.slice(0, 3).map((ev) => `
            <div title="${escapeHtml(ev.title)}" ${ev.type === 'initiative' ? `data-view="${ev.id}"` : ''} style="font-size:0.7rem;padding:2px 5px;border-radius:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:${ev.type === 'initiative' ? 'pointer' : 'default'};background:${ev.type === 'initiative' ? 'var(--primary-soft)' : 'var(--warning-soft)'};color:${ev.type === 'initiative' ? 'var(--primary-text)' : 'var(--warning-text)'}">
              ${escapeHtml(ev.title)}
            </div>
          `).join('')}
          ${dayEvents.length > 3 ? `<span style="font-size:0.68rem;color:var(--text-subtle)">+${dayEvents.length - 3} more</span>` : ''}
        </div>
      `);
    }

    const upcoming = [...events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);

    return `
      <div class="page-header">
        <div>
          <h1>Task Calendar</h1>
          <p>View upcoming initiative deadlines, tasks, and important activities.</p>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <button class="btn btn-secondary btn-sm" id="calPrevBtn">← Prev</button>
          <strong style="min-width:130px;text-align:center">${monthNames[month]} ${year}</strong>
          <button class="btn btn-secondary btn-sm" id="calNextBtn">Next →</button>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card">
          <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-bottom:8px;text-align:center;font-size:0.76rem;font-weight:600;color:var(--text-muted)">
            <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">
            ${cells.join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Upcoming Deadlines</h2>
              <p class="card-subtitle">Sorted chronologically</p>
            </div>
          </div>
          <div class="goal-list">
            ${upcoming.length ? upcoming.map((ev) => `
              <div class="goal-row" style="padding:10px 12px;gap:4px">
                <div class="goal-row-top">
                  <span class="goal-row-title" style="font-size:0.86rem;${ev.type === 'initiative' ? 'cursor:pointer' : ''}" ${ev.type === 'initiative' ? `data-view="${ev.id}"` : ''}>${escapeHtml(ev.title)}</span>
                  <span class="badge ${ev.type === 'initiative' ? 'badge-primary' : 'badge-warning'}">${ev.type === 'initiative' ? 'Initiative' : 'Task'}</span>
                </div>
                <span style="font-size:0.76rem;color:var(--text-muted)">${escapeHtml(ev.date)} · ${escapeHtml(ev.priority)}</span>
              </div>
            `).join('') : '<div class="empty-state">No upcoming deadlines scheduled.</div>'}
          </div>
        </div>
      </div>
    `;
  }

  function renderActivity() {
    const counts = {};
    state.activity.forEach((a) => {
      const who = a.actor || state.profile.name || 'Alex Jordan';
      counts[who] = (counts[who] || 0) + 1;
    });
    const contributors = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    return `
      <div class="page-header">
        <div>
          <h1>Activity History</h1>
          <p>Track all changes, updates, and team member contributions.</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="clearActivityBtn">Clear History</button>
      </div>
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Member Contributions</h2>
            <p class="card-subtitle">Activity count by workspace member</p>
          </div>
          <span class="badge badge-primary">${state.activity.length} total events</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          ${contributors.length ? contributors.map(([name, count]) => `
            <div style="display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:var(--surface-alt);font-size:0.84rem">
              <div class="avatar" style="width:24px;height:24px;font-size:0.65rem">${getInitials(name)}</div>
              <strong>${escapeHtml(name)}</strong>
              <span class="badge badge-primary">${count}</span>
            </div>
          `).join('') : '<span style="font-size:0.84rem;color:var(--text-muted)">No contributions recorded yet.</span>'}
        </div>
      </div>
      <div class="card">
        <div class="activity-list">
          ${state.activity.length ? state.activity.map((a) => `
            <div class="activity-item" style="padding:10px 0;border-bottom:1px solid var(--border)">
              <span class="activity-dot ${a.tone || 'primary'}"></span>
              <div class="activity-body" style="flex:1">
                ${escapeHtml(a.text)}
                <span>${escapeHtml(a.actor || state.profile.name)} · ${escapeHtml(a.time)}</span>
              </div>
              <span class="badge ${a.tone === 'success' ? 'badge-success' : a.tone === 'warning' ? 'badge-warning' : 'badge-primary'}">
                ${a.tone === 'success' ? 'Completed' : a.tone === 'warning' ? 'Alert' : 'Update'}
              </span>
            </div>
          `).join('') : '<div class="empty-state">No activity recorded yet.</div>'}
        </div>
      </div>
    `;
  }

  function render() {
    syncShell();
    const main = document.getElementById('mainContent');
    if (state.route === 'goals') main.innerHTML = renderGoals();
    else if (state.route === 'tracking') main.innerHTML = renderTracking();
    else if (state.route === 'priority') main.innerHTML = renderPriority();
    else if (state.route === 'tasks') main.innerHTML = renderTasks();
    else if (state.route === 'calendar') main.innerHTML = renderCalendar();
    else if (state.route === 'team') main.innerHTML = renderTeam();
    else if (state.route === 'analytics') main.innerHTML = renderAnalytics();
    else if (state.route === 'notifications') main.innerHTML = renderNotifications();
    else if (state.route === 'activity') main.innerHTML = renderActivity();
    else if (state.route === 'settings') main.innerHTML = renderSettings();
    else main.innerHTML = renderDashboard();
  }

  // ---------- Goal Modal ----------
  const modalBackdrop = document.getElementById('goalModalBackdrop');
  const goalForm = document.getElementById('goalForm');
  const goalProgressInput = document.getElementById('goalProgress');
  const goalProgressValue = document.getElementById('goalProgressValue');

  function openGoalModal(goal = null) {
    document.getElementById('goalModalTitle').textContent = goal ? 'Edit Initiative' : 'Create New Initiative';
    document.getElementById('goalId').value = goal?.id || '';
    document.getElementById('goalTitle').value = goal?.title || '';
    document.getElementById('goalDescription').value = goal?.description || '';
    document.getElementById('goalCategory').value = goal?.category || 'Product';
    document.getElementById('goalPriority').value = goal?.priority || 'Medium';
    document.getElementById('goalStatus').value = goal ? getGoalStatus(goal) : 'not-started';
    document.getElementById('goalDue').value = goal?.due || '2027-01-31';
    const pct = goal?.progress ?? 0;
    goalProgressInput.value = pct;
    goalProgressValue.textContent = pct;
    modalBackdrop.classList.remove('hidden');
    document.getElementById('goalTitle').focus();
  }

  function closeGoalModal() {
    modalBackdrop.classList.add('hidden');
  }

  goalProgressInput.addEventListener('input', () => {
    goalProgressValue.textContent = goalProgressInput.value;
  });

  goalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('goalId').value;
    const status = document.getElementById('goalStatus').value;
    const progressVal = status === 'completed' ? 100 : status === 'not-started' ? 0 : Number(goalProgressInput.value);
    const payload = {
      title: document.getElementById('goalTitle').value.trim(),
      description: document.getElementById('goalDescription').value.trim(),
      category: document.getElementById('goalCategory').value,
      priority: document.getElementById('goalPriority').value,
      status,
      due: document.getElementById('goalDue').value,
      progress: progressVal
    };
    if (!payload.title) return;

    if (id) {
      const idx = state.goals.findIndex((g) => g.id === id);
      if (idx !== -1) state.goals[idx] = { ...state.goals[idx], ...payload };
      addActivity(`Updated initiative "${payload.title}" to ${payload.progress}%`);
      pushNotification(`Initiative updated: "${payload.title}" is now ${payload.progress}%.`, 'initiative');
      showToast('Initiative updated');
    } else {
      state.goals.unshift({ id: 'g' + Date.now(), ...payload });
      addActivity(`Created new initiative "${payload.title}"`);
      pushNotification(`New initiative created: "${payload.title}".`, 'initiative');
      showToast('Initiative created');
    }
    saveState();
    closeGoalModal();
    render();
  });

  // ---------- Navigation & Global Events ----------
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');

  function toggleSidebar(open) {
    sidebar.classList.toggle('open', open);
    sidebarBackdrop.classList.toggle('open', open);
  }

  function navigate(route) {
    state.route = route;
    saveState();
    toggleSidebar(false);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.dataset.route);
    });
  });

  document.getElementById('openSidebarBtn').addEventListener('click', () => toggleSidebar(true));
  document.getElementById('closeSidebarBtn').addEventListener('click', () => toggleSidebar(false));
  sidebarBackdrop.addEventListener('click', () => toggleSidebar(false));

  document.getElementById('quickAddGoalBtn').addEventListener('click', () => openGoalModal());
  document.getElementById('closeGoalModalBtn').addEventListener('click', closeGoalModal);
  document.getElementById('cancelGoalBtn').addEventListener('click', closeGoalModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeGoalModal();
  });

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
    if (state.route === 'settings') render();
  });

  document.getElementById('globalSearch').addEventListener('input', (e) => {
    state.search = e.target.value;
    render();
  });

  // Notifications popover
  const notifPopover = document.getElementById('notifPopover');
  document.getElementById('notifBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    notifPopover.classList.toggle('hidden');
  });
  document.getElementById('markAllReadBtn').addEventListener('click', () => {
    state.notifications.forEach((n) => { n.unread = false; });
    saveState();
    syncShell();
    showToast('All notifications marked read');
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.notification-wrap')) notifPopover.classList.add('hidden');
  });

  // Delegated clicks & forms inside #mainContent
  const main = document.getElementById('mainContent');

  main.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) return navigate(navBtn.dataset.nav);

    const rangeBtn = e.target.closest('[data-range]');
    if (rangeBtn) {
      state.chartRange = rangeBtn.dataset.range;
      saveState();
      return render();
    }

    const goalFilter = e.target.closest('[data-goal-filter]');
    if (goalFilter) {
      state.goalFilter = goalFilter.dataset.goalFilter;
      return render();
    }

    const taskFilter = e.target.closest('[data-task-filter]');
    if (taskFilter) {
      state.taskFilter = taskFilter.dataset.taskFilter;
      return render();
    }

    if (e.target.closest('#goalsPageAddBtn')) return openGoalModal();

    const decBtn = e.target.closest('[data-dec]');
    if (decBtn) {
      const g = state.goals.find((item) => item.id === decBtn.dataset.dec);
      if (g && g.progress > 0) {
        g.progress = Math.max(0, g.progress - 10);
        if (g.progress === 0) g.status = 'not-started';
        else if (g.status === 'completed') g.status = 'in-progress';
        addActivity(`Updated "${g.title}" to ${g.progress}%`);
        saveState();
        showToast(`${g.title}: ${g.progress}%`);
        render();
      }
      return;
    }

    const incBtn = e.target.closest('[data-inc]');
    if (incBtn) {
      const g = state.goals.find((item) => item.id === incBtn.dataset.inc);
      if (g && g.progress < 100) {
        g.progress = Math.min(100, g.progress + 10);
        addActivity(
          g.progress === 100 ? `Completed "${g.title}"` : `Updated "${g.title}" to ${g.progress}%`,
          g.progress === 100 ? 'success' : 'primary'
        );
        saveState();
        showToast(g.progress === 100 ? 'Goal completed!' : `${g.title}: ${g.progress}%`);
        render();
      }
      return;
    }

    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn) {
      const g = state.goals.find((item) => item.id === viewBtn.dataset.view);
      if (g) openDetailModal(g);
      return;
    }

    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      const g = state.goals.find((item) => item.id === editBtn.dataset.edit);
      if (g) openGoalModal(g);
      return;
    }

    const delBtn = e.target.closest('[data-delete]');
    if (delBtn) {
      if (!hasPermission('delete_initiative')) {
        return showToast('Access denied: Only Admins can delete initiatives');
      }
      const idx = state.goals.findIndex((item) => item.id === delBtn.dataset.delete);
      if (idx !== -1) {
        const [removed] = state.goals.splice(idx, 1);
        addActivity(`Deleted goal "${removed.title}"`, 'warning');
        saveState();
        showToast('Goal deleted');
        render();
      }
      return;
    }

    const delTaskBtn = e.target.closest('[data-delete-task]');
    if (delTaskBtn) {
      const target = state.tasks.find((t) => t.id === delTaskBtn.dataset.deleteTask);
      state.tasks = state.tasks.filter((t) => t.id !== delTaskBtn.dataset.deleteTask);
      if (target?.goalId) recalculateGoalProgress(target.goalId);
      saveState();
      showToast('Task removed');
      return render();
    }

    if (e.target.closest('#settingsThemeBtn')) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      return render();
    }

    if (e.target.closest('#exportDataBtn')) {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'progessa-data.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported progessa-data.json');
      return;
    }

    if (e.target.closest('#resetDataBtn')) {
      if (!hasPermission('reset_data')) {
        return showToast('Access denied: Only Admins can reset workspace data');
      }
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(DEFAULT_STATE);
      showToast('Demo data restored');
      render();
      return;
    }

    if (e.target.closest('#settingsLogoutBtn')) {
      signOut();
      return;
    }

    if (e.target.closest('#calPrevBtn')) {
      state.calMonth = (state.calMonth ?? 0) - 1;
      if (state.calMonth < 0) { state.calMonth = 11; state.calYear = (state.calYear ?? 2027) - 1; }
      return render();
    }

    if (e.target.closest('#calNextBtn')) {
      state.calMonth = (state.calMonth ?? 0) + 1;
      if (state.calMonth > 11) { state.calMonth = 0; state.calYear = (state.calYear ?? 2027) + 1; }
      return render();
    }

    if (e.target.closest('#clearActivityBtn')) {
      state.activity = [];
      saveState();
      showToast('Activity history cleared');
      return render();
    }

    if (e.target.closest('#pageMarkAllReadBtn')) {
      state.notifications.forEach((n) => { n.unread = false; });
      saveState();
      showToast('All notifications marked read');
      render();
    }
  });

  main.addEventListener('change', (e) => {
    if (e.target.id === 'initiativeCategorySelect') {
      state.goalCategoryFilter = e.target.value;
      return render();
    }
    if (e.target.id === 'initiativeSortSelect') {
      state.goalSort = e.target.value;
      return render();
    }
    const assignSelect = e.target.closest('[data-assign-task]');
    if (assignSelect) {
      if (!hasPermission('assign_tasks')) {
        showToast('Access denied: Only Admins or Managers can assign tasks');
        return render();
      }
      const t = state.tasks.find((item) => item.id === assignSelect.dataset.assignTask);
      if (t) {
        t.assignee = assignSelect.value;
        addActivity(t.assignee ? `Assigned "${t.title}" to ${t.assignee}` : `Unassigned "${t.title}"`);
        if (t.assignee) pushNotification(`Task assigned: "${t.title}" → ${t.assignee}.`, 'assignment');
        saveState();
        showToast(t.assignee ? `Assigned to ${t.assignee}` : 'Task unassigned');
        render();
      }
      return;
    }
    const prioritySelect = e.target.closest('[data-change-priority]');
    if (prioritySelect) {
      const g = state.goals.find((item) => item.id === prioritySelect.dataset.changePriority);
      if (g) {
        g.priority = prioritySelect.value;
        addActivity(`Changed priority of "${g.title}" to ${g.priority}`);
        saveState();
        showToast(`${g.title}: ${g.priority} Priority`);
        render();
      }
      return;
    }
    const teamStatusSelect = e.target.closest('[data-team-task-status]');
    if (teamStatusSelect) {
      const t = state.tasks.find((item) => item.id === teamStatusSelect.dataset.teamTaskStatus);
      if (t) {
        t.status = teamStatusSelect.value;
        t.done = t.status === 'completed';
        if (t.goalId) recalculateGoalProgress(t.goalId);
        addActivity(`Updated task "${t.title}" status to ${statusLabel(t.status).text}`, t.done ? 'success' : 'primary');
        saveState();
        showToast(`${t.title}: ${statusLabel(t.status).text}`);
        render();
      }
      return;
    }
    const toggleTask = e.target.closest('[data-toggle-task]');
    if (toggleTask) {
      const t = state.tasks.find((item) => item.id === toggleTask.dataset.toggleTask);
      if (t) {
        t.done = !t.done;
        t.status = t.done ? 'completed' : 'in-progress';
        if (t.goalId) recalculateGoalProgress(t.goalId);
        if (t.done) addActivity(`Completed task "${t.title}"`, 'success');
        saveState();
        render();
      }
    }
  });

  main.addEventListener('input', (e) => {
    if (e.target.id === 'initiativeSearchInput') {
      state.search = e.target.value;
      document.getElementById('globalSearch').value = state.search;
      const pos = e.target.selectionStart;
      render();
      const restored = document.getElementById('initiativeSearchInput');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    }
  });

  main.addEventListener('submit', (e) => {
    if (e.target.id === 'taskAddForm') {
      e.preventDefault();
      const input = document.getElementById('newTaskInput');
      const title = input.value.trim();
      if (!title) return;
      const status = document.getElementById('newTaskStatus').value;
      const goalId = document.getElementById('newTaskGoal').value;
      state.tasks.unshift({
        id: 't' + Date.now(),
        title,
        description: document.getElementById('newTaskDescription').value.trim(),
        due: document.getElementById('newTaskDue').value,
        priority: document.getElementById('newTaskPriority').value,
        assignee: document.getElementById('newTaskAssignee').value,
        goalId,
        status,
        done: status === 'completed'
      });
      if (goalId) recalculateGoalProgress(goalId);
      addActivity(`Added task "${title}"`);
      if (document.getElementById('newTaskAssignee').value) {
        pushNotification(`Task assigned: "${title}" → ${document.getElementById('newTaskAssignee').value}.`, 'assignment');
      }
      saveState();
      showToast('Task added');
      render();
    }

    if (e.target.id === 'profileForm') {
      e.preventDefault();
      state.profile.name = document.getElementById('profName').value.trim() || state.profile.name;
      state.profile.role = document.getElementById('profRole').value.trim();
      state.profile.email = document.getElementById('profEmail').value.trim();
      state.profile.weeklyTarget = Number(document.getElementById('profTarget').value) || 32;
      saveState();
      showToast('Profile saved');
      render();
    }
  });

  // ---------- Initiative Details Modal ----------
  const detailModalBackdrop = document.getElementById('detailModalBackdrop');
  const detailModalBody = document.getElementById('detailModalBody');

  function openDetailModal(g) {
    const st = statusLabel(getGoalStatus(g));
    detailModalBody.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <span class="badge ${priorityBadge(g.priority)}">${escapeHtml(g.priority)} Priority</span>
        <span class="badge ${st.cls}">${st.text}</span>
        <span class="badge badge-neutral">${escapeHtml(g.category)}</span>
      </div>
      <h3 style="margin:0 0 8px;font-size:1.25rem">${escapeHtml(g.title)}</h3>
      <p style="margin:0 0 18px;font-size:0.9rem;color:var(--text-muted);line-height:1.55">
        ${escapeHtml(g.description || 'No description provided for this initiative yet.')}
      </p>
      <div style="padding:14px;border-radius:var(--radius-md);background:var(--surface-alt);margin-bottom:18px">
        <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:8px">
          <span>Deadline: <strong>${escapeHtml(g.due)}</strong></span>
          <strong>${g.progress}% Complete</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill ${progressColor(g.progress)}" style="width:${g.progress}%"></div>
        </div>
      </div>
      <div class="modal-footer" style="padding-top:0;margin-bottom:18px">
        ${g.progress < 100 ? `<button type="button" class="btn btn-primary" data-detail-inc="${g.id}">+10% Progress</button>` : ''}
        <button type="button" class="btn btn-secondary" data-detail-edit="${g.id}">Edit</button>
        <button type="button" class="btn btn-danger" data-detail-delete="${g.id}">Delete</button>
      </div>
      <div style="border-top:1px solid var(--border);padding-top:14px;margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <strong style="font-size:0.9rem">Attachments</strong>
          <label class="btn btn-secondary btn-sm" style="cursor:pointer">
            + Upload File
            <input type="file" id="detailFileInput" data-attach-goal="${g.id}" accept="image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx,.zip" hidden />
          </label>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${(g.attachments || []).length ? g.attachments.map((f) => `
            <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:var(--radius-sm);background:var(--surface-alt);font-size:0.82rem">
              ${f.type && f.type.startsWith('image/') ? `<img src="${f.dataUrl}" alt="${escapeHtml(f.name)}" style="width:36px;height:36px;border-radius:6px;object-fit:cover;flex-shrink:0" />` : `<span class="badge badge-neutral">DOC</span>`}
              <div style="flex:1;min-width:0">
                <a href="${f.dataUrl}" download="${escapeHtml(f.name)}" style="color:var(--primary-text);text-decoration:none;font-weight:500;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(f.name)}</a>
                <span style="font-size:0.72rem;color:var(--text-subtle)">${Math.max(1, Math.round((f.size || 0) / 1024))} KB</span>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-remove-attachment="${f.id}" data-attach-goal="${g.id}" aria-label="Remove attachment">Remove</button>
            </div>
          `).join('') : '<div style="font-size:0.82rem;color:var(--text-subtle)">No files attached yet. Upload documents or images above.</div>'}
        </div>
      </div>
      <div style="border-top:1px solid var(--border);padding-top:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <strong style="font-size:0.9rem">Team Discussion</strong>
          <span style="font-size:0.78rem;color:var(--text-muted)">${(g.comments || []).length} comment${(g.comments || []).length === 1 ? '' : 's'}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:170px;overflow-y:auto;margin-bottom:12px">
          ${(g.comments || []).length ? g.comments.map((c) => `
            <div style="display:flex;gap:10px;padding:9px 11px;border-radius:var(--radius-sm);background:var(--surface-alt);font-size:0.84rem">
              <div class="avatar" style="width:28px;height:28px;font-size:0.7rem">${getInitials(c.author)}</div>
              <div style="flex:1;min-width:0">
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:2px">
                  <strong>${escapeHtml(c.author)}</strong>
                  <span style="font-size:0.74rem;color:var(--text-subtle)">${escapeHtml(c.time)}</span>
                </div>
                <div style="color:var(--text-muted);line-height:1.4">${escapeHtml(c.text)}</div>
              </div>
            </div>
          `).join('') : '<div style="font-size:0.82rem;color:var(--text-subtle);padding:6px 0">No comments yet. Start the discussion below!</div>'}
        </div>
        <form id="detailCommentForm" data-comment-goal="${g.id}" style="display:flex;gap:8px">
          <input type="text" id="detailCommentInput" placeholder="Write an update or comment..." required style="flex:1;padding:8px 12px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--surface);outline:none;font-size:0.86rem" />
          <button type="submit" class="btn btn-primary btn-sm">Post</button>
        </form>
      </div>
    `;
    detailModalBackdrop.classList.remove('hidden');
  }

  function closeDetailModal() {
    detailModalBackdrop.classList.add('hidden');
  }

  document.getElementById('closeDetailModalBtn').addEventListener('click', closeDetailModal);
  detailModalBackdrop.addEventListener('click', (e) => {
    if (e.target === detailModalBackdrop) closeDetailModal();
  });

  detailModalBody.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-detail-inc]');
    if (inc) {
      const g = state.goals.find((item) => item.id === inc.dataset.detailInc);
      if (g && g.progress < 100) {
        g.progress = Math.min(100, g.progress + 10);
        addActivity(g.progress === 100 ? `Completed "${g.title}"` : `Updated "${g.title}" to ${g.progress}%`, g.progress === 100 ? 'success' : 'primary');
        saveState();
        showToast(g.progress === 100 ? 'Initiative completed!' : `${g.title}: ${g.progress}%`);
        openDetailModal(g);
        render();
      }
      return;
    }
    const edit = e.target.closest('[data-detail-edit]');
    if (edit) {
      const g = state.goals.find((item) => item.id === edit.dataset.detailEdit);
      closeDetailModal();
      if (g) openGoalModal(g);
      return;
    }
    const remAtt = e.target.closest('[data-remove-attachment]');
    if (remAtt) {
      const g = state.goals.find((item) => item.id === remAtt.dataset.attachGoal);
      if (g && Array.isArray(g.attachments)) {
        g.attachments = g.attachments.filter((f) => f.id !== remAtt.dataset.removeAttachment);
        saveState();
        showToast('Attachment removed');
        openDetailModal(g);
      }
      return;
    }
    const del = e.target.closest('[data-detail-delete]');
    if (del) {
      const idx = state.goals.findIndex((item) => item.id === del.dataset.detailDelete);
      if (idx !== -1) {
        const [removed] = state.goals.splice(idx, 1);
        addActivity(`Deleted initiative "${removed.title}"`, 'warning');
        saveState();
        closeDetailModal();
        showToast('Initiative deleted');
        render();
      }
    }
  });

  detailModalBody.addEventListener('change', (e) => {
    if (e.target.id === 'detailFileInput') {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 1.5 * 1024 * 1024) {
        showToast('File must be under 1.5 MB for local storage');
        e.target.value = '';
        return;
      }
      const g = state.goals.find((item) => item.id === e.target.dataset.attachGoal);
      if (!g) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (!Array.isArray(g.attachments)) g.attachments = [];
        g.attachments.push({
          id: 'f' + Date.now(),
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl: reader.result
        });
        addActivity(`Attached "${file.name}" to "${g.title}"`);
        saveState();
        showToast(`Attached ${file.name}`);
        openDetailModal(g);
      };
      reader.readAsDataURL(file);
    }
  });

  detailModalBody.addEventListener('submit', (e) => {
    if (e.target.id === 'detailCommentForm') {
      e.preventDefault();
      const g = state.goals.find((item) => item.id === e.target.dataset.commentGoal);
      const input = document.getElementById('detailCommentInput');
      const text = input?.value.trim();
      if (!g || !text) return;
      if (!Array.isArray(g.comments)) g.comments = [];
      g.comments.push({
        id: 'c' + Date.now(),
        author: state.profile.name,
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      addActivity(`${state.profile.name} commented on "${g.title}"`);
      saveState();
      showToast('Comment posted');
      openDetailModal(g);
    }
  });

  // Escape key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeGoalModal();
      closeDetailModal();
      notifPopover.classList.add('hidden');
    }
  });

  // ---------- Authentication (Login / Sign Up) ----------
  const authScreen = document.getElementById('authScreen');
  const appShell = document.getElementById('appShell');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const forgotForm = document.getElementById('forgotForm');
  const authError = document.getElementById('authError');
  const authTitle = document.getElementById('authTitle');
  const authSubtitle = document.getElementById('authSubtitle');

  const DEMO_USER = {
    name: 'Alex Jordan',
    email: 'demo@progessa.io',
    role: 'Product Lead',
    password: 'progessa123'
  };

  function loadUsers() {
    try {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      if (!users.some((u) => u.email.toLowerCase() === DEMO_USER.email)) {
        users.push(DEMO_USER);
        saveUsers(users);
      }
      return users;
    } catch {
      return [DEMO_USER];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {
      // Ignore storage errors
    }
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function setSession(user, remember = true) {
    const payload = JSON.stringify({ email: user.email, name: user.name, role: user.role || 'Member' });
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    if (remember) localStorage.setItem(AUTH_KEY, payload);
    else sessionStorage.setItem(AUTH_KEY, payload);
  }

  function showAuthError(msg) {
    authError.textContent = msg;
    authError.classList.remove('hidden');
  }

  function clearAuthError() {
    authError.textContent = '';
    authError.classList.add('hidden');
  }

  function switchAuthTab(tab) {
    clearAuthError();
    const isSignup = tab === 'signup';
    const isForgot = tab === 'forgot';
    loginForm.classList.toggle('hidden', isSignup || isForgot);
    signupForm.classList.toggle('hidden', !isSignup);
    forgotForm.classList.toggle('hidden', !isForgot);
    document.querySelectorAll('.auth-tab').forEach((btn) => {
      const active = btn.dataset.authTab === (isForgot ? 'login' : tab);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    if (isForgot) {
      authTitle.textContent = 'Reset your password';
      authSubtitle.textContent = 'Enter your email and choose a new password.';
    } else if (isSignup) {
      authTitle.textContent = 'Create your account';
      authSubtitle.textContent = 'Start tracking goals and tasks with Progessa.';
    } else {
      authTitle.textContent = 'Welcome back';
      authSubtitle.textContent = 'Sign in to continue to your Progessa dashboard.';
    }
  }

  function enterApp(user) {
    state.profile.name = user.name || state.profile.name;
    state.profile.email = user.email || state.profile.email;
    if (user.role) state.profile.role = user.role;
    checkApproachingDeadlines();
    saveState();
    authScreen.classList.add('hidden');
    appShell.classList.remove('hidden');
    render();
  }

  function signOut() {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    toggleSidebar(false);
    appShell.classList.add('hidden');
    authScreen.classList.remove('hidden');
    loginForm.reset();
    signupForm.reset();
    forgotForm.reset();
    switchAuthTab('login');
    showToast('Signed out');
  }

  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePw);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAuthError();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    const remember = document.getElementById('rememberMe').checked;

    if (!email || !email.includes('@')) return showAuthError('Please enter a valid email address.');
    if (!password) return showAuthError('Please enter your password.');

    const users = loadUsers();
    const match = users.find((u) => u.email.toLowerCase() === email);
    if (!match) {
      return showAuthError('No account found with this email. Please sign up first.');
    }
    if (match.password !== password) {
      return showAuthError('Incorrect password. Try again or use Forgot password.');
    }

    setSession(match, remember);
    enterApp(match);
    showToast(`Welcome back, ${match.name.split(' ')[0]}!`);
  });

  forgotForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAuthError();
    const email = document.getElementById('forgotEmail').value.trim().toLowerCase();
    const newPassword = document.getElementById('forgotNewPassword').value;
    const confirmPassword = document.getElementById('forgotConfirmPassword').value;

    if (!email || !email.includes('@')) return showAuthError('Please enter a valid email address.');
    if (newPassword.length < 6) return showAuthError('New password must be at least 6 characters.');
    if (newPassword !== confirmPassword) return showAuthError('Passwords do not match.');

    const users = loadUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === email);
    if (idx === -1) {
      return showAuthError('No account found with this email address.');
    }

    users[idx].password = newPassword;
    saveUsers(users);
    forgotForm.reset();
    switchAuthTab('login');
    document.getElementById('loginEmail').value = email;
    showToast('Password reset successful. Please log in.');
  });

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAuthError();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const role = document.getElementById('signupRole').value.trim() || 'Member';
    const password = document.getElementById('signupPassword').value;

    if (!name) return showAuthError('Please enter your full name.');
    if (!email || !email.includes('@')) return showAuthError('Please enter a valid email address.');
    if (password.length < 6) return showAuthError('Password must be at least 6 characters.');

    const users = loadUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return showAuthError('An account with this email already exists. Please log in.');
    }

    const newUser = { name, email, role, password };
    users.push(newUser);
    saveUsers(users);
    setSession(newUser, true);
    enterApp(newUser);
    showToast(`Account created! Welcome, ${name.split(' ')[0]}.`);
  });

  document.getElementById('sidebarLogoutBtn').addEventListener('click', signOut);

  // Initial boot: show Auth screen first unless a session exists
  applyTheme();
  const activeSession = getSession();
  if (activeSession) {
    enterApp(activeSession);
  } else {
    appShell.classList.add('hidden');
    authScreen.classList.remove('hidden');
  }
})();
