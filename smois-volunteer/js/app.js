/* ==========================================================================
   SMOIS VOLUNTEER - MAIN APPLICATION CONTROLLER
   Features: Student Activity Hours Accumulation, KKU Mail Auth & Admin Approval
   ========================================================================== */

// Retrieve saved auth session if any
const savedSession = JSON.parse(localStorage.getItem('smois_kku_session') || 'null');

// Application State
const appState = {
  auth: {
    isLoggedIn: savedSession ? true : true, // Default logged in with preset for instant test
    user: savedSession ? savedSession.user : { ...initialData.currentUser }
  },
  role: savedSession ? savedSession.user.role : 'student', // 'student' | 'admin'
  activeTab: 'dashboard', // 'dashboard' | 'catalog' | 'my-activities' | 'certificate' | 'admin-approvals' | 'admin-events' | 'admin-analytics'
  selectedCategory: 'all',
  searchQuery: '',
  theme: localStorage.getItem('smois_theme') || 'dark',
  
  // Data state copied from initialData
  currentUser: savedSession ? savedSession.user : { ...initialData.currentUser },
  categories: [...initialData.categories],
  activities: [...initialData.activities],
  registeredActivities: [...initialData.registeredActivities],
  claims: [...initialData.claims],
  badges: [...initialData.badges]
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initEventListeners();
  renderApp();
});

// Theme Management
function initTheme() {
  document.documentElement.setAttribute('data-theme', appState.theme);
  updateThemeIcon();
}

function toggleTheme() {
  appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('smois_theme', appState.theme);
  document.documentElement.setAttribute('data-theme', appState.theme);
  updateThemeIcon();
}

function updateThemeIcon() {
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.innerHTML = appState.theme === 'dark' 
      ? '<i class="fas fa-sun"></i>' 
      : '<i class="fas fa-moon"></i>';
  }
}

// Calculate Earned Hours
function getEarnedHours() {
  const breakdown = {};
  let total = 0;

  appState.categories.forEach(cat => {
    breakdown[cat.id] = 0;
  });

  appState.claims.forEach(claim => {
    if (claim.status === 'approved') {
      breakdown[claim.category] = (breakdown[claim.category] || 0) + Number(claim.hours);
      total += Number(claim.hours);
    }
  });

  return { breakdown, total };
}

// Global Event Listeners Setup
function initEventListeners() {
  // Role Switcher
  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      appState.role = e.target.dataset.role;
      appState.currentUser.role = appState.role;
      
      // Auto switch to default tab for role
      appState.activeTab = appState.role === 'student' ? 'dashboard' : 'admin-approvals';
      showToast(`สลับไปที่มุมมอง: ${appState.role === 'student' ? 'นิสิต/นักศึกษา' : 'ผู้ดูแลระบบ/สโมสร'}`);
      renderApp();
    });
  });

  // Theme Toggle Button
  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', toggleTheme);
  }

  // Claim Hours Button
  const claimBtn = document.getElementById('openClaimModalBtn');
  if (claimBtn) {
    claimBtn.addEventListener('click', openClaimModal);
  }
}

// Main Render Function
function renderApp() {
  renderNavbar();
  
  const bannerContainer = document.getElementById('headerBannerContainer');
  const contentArea = document.getElementById('mainContentArea');

  // Check if logged in
  if (!appState.auth.isLoggedIn) {
    if (bannerContainer) bannerContainer.innerHTML = '';
    if (contentArea) contentArea.innerHTML = renderLoginScreenHTML();
    return;
  }

  renderHeaderBanner();
  renderMainContent();
}

// Render Navigation Bar Tabs & Auth Status
function renderNavbar() {
  const navContainer = document.getElementById('navLinksContainer');
  const navActionsContainer = document.getElementById('navActionsContainer');
  if (!navContainer) return;

  if (!appState.auth.isLoggedIn) {
    navContainer.innerHTML = '';
    if (navActionsContainer) {
      navActionsContainer.innerHTML = `
        <button class="theme-toggle-btn" id="themeToggleBtn" onclick="toggleTheme()" title="สลับธีม">
          <i class="fas ${appState.theme === 'dark' ? 'fa-sun' : 'fa-moon'}"></i>
        </button>
      `;
    }
    return;
  }

  let links = [];
  if (appState.role === 'student') {
    links = [
      { id: 'dashboard', label: 'ภาพรวมชั่วโมง', icon: 'fa-chart-pie' },
      { id: 'catalog', label: 'ค้นหากิจกรรม', icon: 'fa-calendar-alt' },
      { id: 'my-activities', label: 'กิจกรรมของฉัน & คำร้อง', icon: 'fa-folder-open' },
      { id: 'certificate', label: 'ใบรับรองชั่วโมง (Certificate)', icon: 'fa-certificate' }
    ];
  } else {
    links = [
      { id: 'admin-approvals', label: 'รายการรออนุมัติ', icon: 'fa-tasks', badge: countPendingClaims() },
      { id: 'admin-events', label: 'สร้าง/จัดการกิจกรรม', icon: 'fa-plus-circle' },
      { id: 'admin-analytics', label: 'รายงาน & สถิติ', icon: 'fa-chart-bar' }
    ];
  }

  navContainer.innerHTML = links.map(link => `
    <button class="nav-btn ${appState.activeTab === link.id ? 'active' : ''}" onclick="switchTab('${link.id}')">
      <i class="fas ${link.icon}"></i>
      ${link.label}
      ${link.badge ? `<span style="background:var(--accent-amber); color:#000; font-size:0.7rem; font-weight:700; padding:1px 6px; border-radius:10px;">${link.badge}</span>` : ''}
    </button>
  `).join('');

  if (navActionsContainer) {
    navActionsContainer.innerHTML = `
      <div class="role-switcher" title="สลับมุมมองระบบ">
        <button class="role-btn ${appState.role === 'student' ? 'active' : ''}" onclick="setRole('student')">นิสิต</button>
        <button class="role-btn ${appState.role === 'admin' ? 'active' : ''}" onclick="setRole('admin')">สโมสร/Admin</button>
      </div>

      <div class="user-menu-dropdown">
        <button class="user-profile-btn" onclick="logout()" title="คลิกเพื่อออกจากระบบ">
          <div class="user-avatar-mini">${appState.currentUser.avatar}</div>
          <span style="font-size:0.82rem; font-weight:600;" class="no-mobile">${appState.currentUser.email.split('@')[0]}</span>
          <i class="fas fa-sign-out-alt" style="font-size:0.85rem; color:var(--accent-rose);"></i>
        </button>
      </div>

      <button class="theme-toggle-btn" id="themeToggleBtn" onclick="toggleTheme()" title="สลับธีม">
        <i class="fas ${appState.theme === 'dark' ? 'fa-sun' : 'fa-moon'}"></i>
      </button>
    `;
  }
}

function setRole(roleName) {
  appState.role = roleName;
  appState.currentUser.role = roleName;
  appState.activeTab = roleName === 'student' ? 'dashboard' : 'admin-approvals';
  showToast(`สลับไปที่มุมมอง: ${roleName === 'student' ? 'นิสิต/นักศึกษา' : 'ผู้ดูแลระบบ/สโมสร'}`);
  renderApp();
}

function countPendingClaims() {
  return appState.claims.filter(c => c.status === 'pending').length;
}

function switchTab(tabId) {
  appState.activeTab = tabId;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ==========================================================================
   AUTHENTICATION: KKU MAIL LOGIN SCREEN
   ========================================================================== */
function renderLoginScreenHTML() {
  return `
    <div class="login-wrapper animate-fade-in">
      <div class="login-card">
        <div class="login-header">
          <div class="kku-logo-badge">
            <i class="fas fa-graduation-cap"></i>
          </div>
          <h2 class="login-title">เข้าสู่ระบบ KKU Volunteer</h2>
          <p class="login-subtitle">ระบบสะสมชั่วโมงกิจกรรมนักศึกษา มหาวิทยาลัยขอนแก่น</p>
        </div>

        <!-- KKU Mail SSO Button -->
        <button class="btn-kku-sso" onclick="loginWithKKUMail(0)">
          <i class="fas fa-university" style="font-size:1.2rem;"></i>
          <span>เข้าสู่ระบบด้วย KKU Mail (SSO)</span>
        </button>

        <!-- Google Sign-In Button -->
        <button class="btn-google-sso" onclick="loginWithGoogle()">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>เข้าสู่ระบบด้วย Google Account</span>
        </button>

        <div class="login-divider">
          <span>หรือเข้าสู่ระบบด้วยอีเมลมหาวิทยาลัย</span>
        </div>

        <!-- Manual Email Login Form -->
        <form onsubmit="handleManualLogin(event)" style="text-align:left;">
          <div class="form-group">
            <label class="form-label" style="font-size:0.82rem;">อีเมล KKUMail / KKU Email / Google</label>
            <input type="email" class="form-input" id="loginEmail" required placeholder="username@kkumail.com หรือ @kku.ac.th" value="nattapat.w@kkumail.com">
          </div>
          <div class="form-group">
            <label class="form-label" style="font-size:0.82rem;">รหัสผ่าน (Password)</label>
            <input type="password" class="form-input" id="loginPassword" required value="12345678" placeholder="••••••••">
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%; margin-top:0.5rem;">
            <i class="fas fa-sign-in-alt"></i> เข้าสู่ระบบ
          </button>
        </form>

        <!-- Quick Demo Accounts -->
        <div class="demo-account-list">
          <div class="demo-account-title"><i class="fas fa-user-shield"></i> บัญชีทดสอบด่วน (Quick Demo Login)</div>
          
          <button class="demo-acc-btn" onclick="loginWithKKUMail(0)">
            <div>
              <strong>🎓 นิสิต: ${initialData.presetAccounts[0].name}</strong>
              <div style="font-size:0.75rem; color:var(--text-secondary);">${initialData.presetAccounts[0].email}</div>
            </div>
            <span style="color:var(--primary); font-weight:700;">เข้าใช้งาน →</span>
          </button>

          <button class="demo-acc-btn" onclick="loginWithKKUMail(1)">
            <div>
              <strong>🛡️ Admin: ${initialData.presetAccounts[1].name}</strong>
              <div style="font-size:0.75rem; color:var(--text-secondary);">${initialData.presetAccounts[1].email}</div>
            </div>
            <span style="color:var(--accent-amber); font-weight:700;">เข้าใช้งาน →</span>
          </button>
        </div>

      </div>
    </div>
  `;
}

function loginWithGoogle() {
  const account = {
    id: `STD-GMAIL-${Math.floor(100000 + Math.random() * 900000)}`,
    name: "นาย ณัฐภัทร วงศ์สวัสดิ์ (Google Account)",
    studentId: "663040123-4",
    email: "nattapat.w@kkumail.com",
    faculty: "คณะวิทยาศาสตร์ (Google Workspace, KKU)",
    major: "สาขาวิทยาการคอมพิวเตอร์",
    year: "ชั้นปีที่ 3",
    avatar: "G",
    role: "student",
    requiredTotalHours: 100
  };

  appState.auth.isLoggedIn = true;
  appState.auth.user = account;
  appState.currentUser = account;
  appState.role = account.role;
  appState.activeTab = 'dashboard';

  localStorage.setItem('smois_kku_session', JSON.stringify({
    user: account,
    provider: 'google',
    loggedInAt: new Date().toISOString()
  }));

  showToast(`🌐 ยืนยันตัวตนสำเร็จด้วย Google Account (${account.email})`);
  renderApp();
}

function loginWithKKUMail(presetIndex = 0) {
  const account = initialData.presetAccounts[presetIndex] || initialData.presetAccounts[0];
  
  appState.auth.isLoggedIn = true;
  appState.auth.user = { ...account };
  appState.currentUser = { ...account };
  appState.role = account.role;
  appState.activeTab = account.role === 'student' ? 'dashboard' : 'admin-approvals';

  localStorage.setItem('smois_kku_session', JSON.stringify({
    user: account,
    provider: 'kku_sso',
    loggedInAt: new Date().toISOString()
  }));

  showToast(`✅ ยืนยันตัวตนสำเร็จด้วย KKU Mail (SSO)`);
  renderApp();
}

function handleManualLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  
  if (!email.endsWith('@kkumail.com') && !email.endsWith('@kku.ac.th')) {
    showToast('⚠️ กรุณาใช้อีเมลโดเมน @kkumail.com หรือ @kku.ac.th');
  }

  const isAdmin = email.includes('admin') || email.includes('staff') || email.endsWith('@kku.ac.th');
  const userAcc = {
    id: `STD-${Date.now().toString().slice(-6)}`,
    name: email.split('@')[0].toUpperCase(),
    studentId: email.endsWith('@kkumail.com') ? '663040' + Math.floor(100 + Math.random() * 900) + '-4' : 'STAFF-KKU',
    email: email,
    faculty: isAdmin ? 'สโมสรนักศึกษา มหาวิทยาลัยขอนแก่น' : 'คณะวิทยาศาสตร์ (KKU)',
    major: isAdmin ? 'ฝ่ายกิจกรรมนักศึกษา' : 'สาขาวิทยาการคอมพิวเตอร์',
    year: isAdmin ? 'บุคลากร' : 'ชั้นปีที่ 3',
    avatar: email[0].toUpperCase(),
    role: isAdmin ? 'admin' : 'student',
    requiredTotalHours: 100
  };

  appState.auth.isLoggedIn = true;
  appState.auth.user = userAcc;
  appState.currentUser = userAcc;
  appState.role = userAcc.role;
  appState.activeTab = userAcc.role === 'student' ? 'dashboard' : 'admin-approvals';

  localStorage.setItem('smois_kku_session', JSON.stringify({
    user: userAcc,
    loggedInAt: new Date().toISOString()
  }));

  showToast(`เข้าสู่ระบบสำเร็จในชื่อ: ${userAcc.name}`);
  renderApp();
}

function logout() {
  if (confirm('คุณต้องการออกจากระบบหรือไม่?')) {
    appState.auth.isLoggedIn = false;
    appState.auth.user = null;
    localStorage.removeItem('smois_kku_session');
    showToast('ออกจากระบบเรียบร้อยแล้ว');
    renderApp();
  }
}

// Render Top Header Banner (Student Profile Summary)
function renderHeaderBanner() {
  const bannerContainer = document.getElementById('headerBannerContainer');
  if (!bannerContainer) return;

  const { total } = getEarnedHours();
  const reqTotal = appState.currentUser.requiredTotalHours;
  const pct = Math.min(100, Math.round((total / reqTotal) * 100));

  // Determine Level Badge
  let badgeLevel = "Bronze";
  if (total >= 100) badgeLevel = "Platinum";
  else if (total >= 75) badgeLevel = "Gold";
  else if (total >= 50) badgeLevel = "Silver";

  bannerContainer.innerHTML = `
    <div class="user-banner glass-panel animate-fade-in">
      <div class="banner-profile">
        <div class="profile-info">
          <div class="avatar-wrapper">
            <div class="avatar">${appState.currentUser.avatar}</div>
            <div class="badge-level">${badgeLevel}</div>
          </div>
          <div class="profile-details">
            <h2>${appState.currentUser.name} <span style="font-size:0.8rem; font-weight:normal; background:var(--primary-light); color:var(--primary); padding:2px 8px; border-radius:12px; border:1px solid var(--primary);"><i class="fas fa-check-circle"></i> KKU Mail Verified</span></h2>
            <div class="profile-meta">
              <span class="meta-tag"><i class="fas fa-envelope"></i> ${appState.currentUser.email}</span>
              <span class="meta-tag"><i class="fas fa-id-card"></i> รหัสประจำตัว: ${appState.currentUser.studentId}</span>
              <span class="meta-tag"><i class="fas fa-graduation-cap"></i> ${appState.currentUser.faculty}</span>
            </div>
          </div>
        </div>

        <div class="banner-stats">
          <div class="stat-pill">
            <div class="stat-value">${total} <span style="font-size:0.9rem;">/ ${reqTotal}</span></div>
            <div class="stat-label">ชั่วโมงรวมสะสม</div>
          </div>
          <div class="stat-pill">
            <div class="stat-value" style="color:var(--accent-blue);">${pct}%</div>
            <div class="stat-label">ความสำเร็จความก้าวหน้า</div>
          </div>
          ${appState.role === 'student' ? `
            <button class="btn btn-primary" onclick="openClaimModal()">
              <i class="fas fa-plus"></i> ยื่นสะสมชั่วโมง
            </button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

// Render Main Body Content according to active Tab
function renderMainContent() {
  const contentArea = document.getElementById('mainContentArea');
  if (!contentArea) return;

  switch (appState.activeTab) {
    case 'dashboard':
      contentArea.innerHTML = renderStudentDashboardHTML();
      break;
    case 'catalog':
      contentArea.innerHTML = renderActivityCatalogHTML();
      break;
    case 'my-activities':
      contentArea.innerHTML = renderMyActivitiesHTML();
      break;
    case 'certificate':
      contentArea.innerHTML = renderCertificateHTML();
      break;
    case 'admin-approvals':
      contentArea.innerHTML = renderAdminApprovalsHTML();
      break;
    case 'admin-events':
      contentArea.innerHTML = renderAdminEventsHTML();
      break;
    case 'admin-analytics':
      contentArea.innerHTML = renderAdminAnalyticsHTML();
      break;
    default:
      contentArea.innerHTML = renderStudentDashboardHTML();
  }
}

/* ==========================================================================
   VIEW 1: STUDENT DASHBOARD
   ========================================================================== */
function renderStudentDashboardHTML() {
  const { breakdown, total } = getEarnedHours();

  return `
    <div class="animate-fade-in">
      <div class="dashboard-grid">
        
        <!-- Left Column: Category Progress Breakdown -->
        <div class="glass-panel" style="padding:1.5rem;">
          <div class="section-title">
            <span><i class="fas fa-tasks" style="color:var(--primary);"></i> ความก้าวหน้าจำแนกตามหมวดหมู่</span>
            <span style="font-size:0.85rem; font-weight:normal; color:var(--text-secondary);">กำหนดขั้นต่ำ 100 ชั่วโมง</span>
          </div>

          <div class="category-progress-list">
            ${appState.categories.map(cat => {
              const earned = breakdown[cat.id] || 0;
              const req = cat.requiredHours;
              const percent = Math.min(100, Math.round((earned / req) * 100));

              return `
                <div class="cat-progress-item">
                  <div class="cat-header">
                    <div class="cat-name">
                      <div class="cat-icon" style="background:${cat.color}20; color:${cat.color};">
                        <i class="fas ${cat.icon}"></i>
                      </div>
                      ${cat.name}
                    </div>
                    <div class="cat-hours">
                      <span style="color:${cat.color}; font-size:1.1rem; font-weight:700;">${earned}</span> / ${req} ชม.
                    </div>
                  </div>
                  <div class="progress-track">
                    <div class="progress-bar-fill" style="width: ${percent}%; background: ${cat.color};"></div>
                  </div>
                  <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.4rem; display:flex; justify-content:space-between;">
                    <span>${cat.description}</span>
                    <span>${percent}%</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Right Column: Badges & Recent Approved Activity -->
        <div style="display:flex; flex-direction:column; gap:1.5rem;">
          
          <!-- Badges Showcase -->
          <div class="glass-panel" style="padding:1.5rem;">
            <div class="section-title">
              <span><i class="fas fa-trophy" style="color:var(--accent-amber);"></i> เหรียญรางวัลเกียรติยศ</span>
            </div>
            <div class="badges-grid">
              ${appState.badges.map(b => {
                const unlocked = total >= b.threshold;
                return `
                  <div class="badge-card ${unlocked ? 'unlocked' : 'locked'}">
                    <div class="badge-icon">${b.icon}</div>
                    <div class="badge-title">${b.title}</div>
                    <div class="badge-desc">${b.desc}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Quick Action Card -->
          <div class="glass-panel" style="padding:1.5rem; background:linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(16, 185, 129, 0.1));">
            <h4 style="font-size:1.05rem; font-weight:700; margin-bottom:0.5rem;"><i class="fas fa-file-signature"></i> ทำกิจกรรมนอกมหาวิทยาลัย?</h4>
            <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:1rem;">
              สามารถยื่นหลักฐานรูปภาพ และรายละเอียดเพื่อขอรับการอนุมัติสะสมชั่วโมงย้อนหลังได้เลย
            </p>
            <button class="btn btn-primary" style="width:100%;" onclick="openClaimModal()">
              <i class="fas fa-upload"></i> ส่งคำร้องขออนุมัติชั่วโมง
            </button>
          </div>

        </div>

      </div>

      <!-- Recent Approved Claims Section -->
      <div class="glass-panel" style="padding:1.5rem; margin-bottom:2rem;">
        <div class="section-title">
          <span><i class="fas fa-history" style="color:var(--accent-purple);"></i> ประวัติชั่วโมงกิจกรรมที่ได้รับการอนุมัติล่าสุด</span>
          <button class="btn btn-secondary btn-sm" onclick="switchTab('my-activities')">ดูทั้งหมด <i class="fas fa-arrow-right"></i></button>
        </div>

        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>ชือกิจกรรม / รายละเอียด</th>
                <th>หมวดหมู่</th>
                <th>จำนวนชั่วโมง</th>
                <th>วันที่ทำกิจกรรม</th>
                <th>ผู้อนุมัติ</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              ${appState.claims.slice(0, 4).map(claim => {
                const cat = appState.categories.find(c => c.id === claim.category);
                return `
                  <tr>
                    <td>
                      <strong style="color:var(--text-primary); display:block;">${claim.title}</strong>
                      <span style="font-size:0.78rem; color:var(--text-secondary);">${claim.organization || 'กิจกรรมทั่วไป'}</span>
                    </td>
                    <td>
                      <span style="color:${cat ? cat.color : '#fff'}; font-size:0.82rem; font-weight:600;">
                        <i class="fas ${cat ? cat.icon : 'fa-tag'}"></i> ${cat ? cat.name : claim.category}
                      </span>
                    </td>
                    <td><strong style="color:var(--primary); font-size:1rem;">+${claim.hours} ชม.</strong></td>
                    <td>${claim.date}</td>
                    <td>${claim.approvedBy || '-'}</td>
                    <td>
                      <span class="status-badge status-${claim.status}">
                        <i class="fas ${claim.status === 'approved' ? 'fa-check-circle' : claim.status === 'pending' ? 'fa-clock' : 'fa-times-circle'}"></i>
                        ${claim.status === 'approved' ? 'อนุมัติแล้ว' : claim.status === 'pending' ? 'รอตรวจสอบ' : 'ปฏิเสธ'}
                      </span>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `;
}

/* ==========================================================================
   VIEW 2: ACTIVITY CATALOG
   ========================================================================== */
function renderActivityCatalogHTML() {
  const filtered = appState.activities.filter(act => {
    const matchCat = appState.selectedCategory === 'all' || act.category === appState.selectedCategory;
    const matchSearch = act.title.toLowerCase().includes(appState.searchQuery.toLowerCase()) ||
                        act.organizer.toLowerCase().includes(appState.searchQuery.toLowerCase()) ||
                        act.location.toLowerCase().includes(appState.searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return `
    <div class="animate-fade-in">
      <div class="filter-bar">
        <div class="search-box">
          <i class="fas fa-search search-icon"></i>
          <input type="text" placeholder="ค้นหากิจกรรม, สถานที่, หรือผู้จัดงาน..." value="${appState.searchQuery}" oninput="handleSearch(this.value)">
        </div>

        <div class="category-tags">
          <button class="tag-btn ${appState.selectedCategory === 'all' ? 'active' : ''}" onclick="filterCategory('all')">
            ทั้งหมด
          </button>
          ${appState.categories.map(cat => `
            <button class="tag-btn ${appState.selectedCategory === cat.id ? 'active' : ''}" onclick="filterCategory('${cat.id}')">
              <i class="fas ${cat.icon}"></i> ${cat.name}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="activity-grid">
        ${filtered.length === 0 ? `
          <div style="grid-column: 1/-1; text-align:center; padding:3rem;" class="glass-panel">
            <i class="fas fa-search-minus" style="font-size:3rem; color:var(--text-muted); margin-bottom:1rem;"></i>
            <h3>ไม่พบกิจกรรมที่ค้นหา</h3>
            <p style="color:var(--text-secondary);">ลองเปลี่ยนคำค้นหา หรือเลือกหมวดหมู่อื่น</p>
          </div>
        ` : filtered.map(act => {
          const cat = appState.categories.find(c => c.id === act.category);
          const isRegistered = appState.registeredActivities.some(r => r.activityId === act.id);
          const isFull = act.registeredSeats >= act.totalSeats;

          return `
            <div class="activity-card glass-panel">
              <div class="card-img-wrapper">
                <img src="${act.image}" alt="${act.title}" onerror="this.src='assets/images/volunteer_mangrove.png'">
                <div class="category-badge" style="background:${cat ? cat.color : '#10b981'};">
                  ${cat ? cat.name : 'กิจกรรม'}
                </div>
                <div class="hours-badge">+${act.hours} ชม.</div>
              </div>

              <div class="card-body">
                <h3 class="card-title">${act.title}</h3>
                <p class="card-desc">${act.description}</p>

                <div class="card-meta-list">
                  <div class="card-meta-item"><i class="far fa-calendar-alt"></i> ${act.date} (${act.time})</div>
                  <div class="card-meta-item"><i class="fas fa-map-marker-alt"></i> ${act.location}</div>
                  <div class="card-meta-item"><i class="fas fa-users"></i> ผู้จัด: ${act.organizer}</div>
                </div>

                <div class="card-footer">
                  <div class="seats-info">
                    ที่นั่งว่าง: <span>${act.totalSeats - act.registeredSeats}</span> / ${act.totalSeats}
                  </div>

                  ${isRegistered ? `
                    <button class="btn btn-secondary btn-sm" onclick="showEPassModal('${act.id}')">
                      <i class="fas fa-qrcode" style="color:var(--primary);"></i> บัตรเข้างาน
                    </button>
                  ` : isFull ? `
                    <button class="btn btn-secondary btn-sm" disabled style="opacity:0.6;">
                      <i class="fas fa-ban"></i> ที่นั่งเต็ม
                    </button>
                  ` : `
                    <button class="btn btn-primary btn-sm" onclick="registerActivity('${act.id}')">
                      <i class="fas fa-user-plus"></i> สมัครเข้าร่วม
                    </button>
                  `}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function filterCategory(catId) {
  appState.selectedCategory = catId;
  renderApp();
}

function handleSearch(val) {
  appState.searchQuery = val;
  renderApp();
}

function registerActivity(actId) {
  const act = appState.activities.find(a => a.id === actId);
  if (!act) return;

  if (act.registeredSeats >= act.totalSeats) {
    showToast('ขออภัย กิจกรรมนี้ที่นั่งเต็มแล้ว');
    return;
  }

  act.registeredSeats += 1;
  appState.registeredActivities.push({
    activityId: actId,
    registeredAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    qrCodeData: `SMOIS-PASS-${appState.currentUser.studentId}-${actId}`,
    status: 'ready'
  });

  showToast(`สมัครเข้าร่วม "${act.title}" สำเร็จแล้ว!`);
  showEPassModal(actId);
  renderApp();
}

/* ==========================================================================
   VIEW 3: MY ACTIVITIES & CLAIMS
   ========================================================================== */
function renderMyActivitiesHTML() {
  const myRegistered = appState.registeredActivities.map(reg => {
    const act = appState.activities.find(a => a.id === reg.activityId);
    return { ...reg, activity: act };
  }).filter(r => r.activity);

  return `
    <div class="animate-fade-in">
      
      <!-- Section A: Registered Upcoming Activities E-Pass -->
      <div class="glass-panel" style="padding:1.5rem; margin-bottom:2rem;">
        <div class="section-title">
          <span><i class="fas fa-ticket-alt" style="color:var(--primary);"></i> กิจกรรมที่ลงทะเบียนไว้ (E-Pass & Check-in)</span>
        </div>

        ${myRegistered.length === 0 ? `
          <p style="color:var(--text-secondary); text-align:center; padding:2rem;">ท่านยังไม่ได้ลงทะเบียนเข้าร่วมกิจกรรมใดๆ คุณสามารถเลือกกิจกรรมได้จากเมนู "ค้นหากิจกรรม"</p>
        ` : `
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:1.25rem;">
            ${myRegistered.map(reg => `
              <div style="background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:1.25rem; display:flex; flex-direction:column; justify-space-between;">
                <div>
                  <span class="category-badge" style="position:static; margin-bottom:0.5rem; display:inline-block; background:var(--primary);">
                    +${reg.activity.hours} ชั่วโมง
                  </span>
                  <h4 style="font-size:1rem; font-weight:700; margin-bottom:0.4rem;">${reg.activity.title}</h4>
                  <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:0.75rem;">
                    <i class="far fa-calendar"></i> ${reg.activity.date}<br>
                    <i class="fas fa-map-marker-alt"></i> ${reg.activity.location}
                  </p>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="showEPassModal('${reg.activity.id}')" style="margin-top:0.5rem; width:100%;">
                  <i class="fas fa-qrcode" style="color:var(--primary);"></i> แสดง QR Code บัตรเข้างาน
                </button>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <!-- Section B: Submitted Custom Claim Requests History -->
      <div class="glass-panel" style="padding:1.5rem;">
        <div class="section-title">
          <span><i class="fas fa-file-invoice" style="color:var(--accent-amber);"></i> ประวัติคำร้องขออนุมัติสะสมชั่วโมงทั้งหมด</span>
          <button class="btn btn-primary btn-sm" onclick="openClaimModal()">
            <i class="fas fa-plus"></i> ยื่นคำร้องใหม่
          </button>
        </div>

        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>รหัสคำร้อง</th>
                <th>ชื่อกิจกรรม / องค์กร</th>
                <th>หมวดหมู่</th>
                <th>จำนวนชั่วโมง</th>
                <th>วันที่ทำกิจกรรม</th>
                <th>สถานะคำร้อง</th>
                <th>หมายเหตุ / ผู้อนุมัติ</th>
              </tr>
            </thead>
            <tbody>
              ${appState.claims.length === 0 ? `
                <tr><td colspan="7" style="text-align:center;">ยังไม่มีประวัติคำร้อง</td></tr>
              ` : appState.claims.map(claim => {
                const cat = appState.categories.find(c => c.id === claim.category);
                return `
                  <tr>
                    <td><code style="color:var(--text-muted);">${claim.id}</code></td>
                    <td>
                      <strong style="color:var(--text-primary);">${claim.title}</strong>
                      <div style="font-size:0.75rem; color:var(--text-secondary);">${claim.organization || '-'}</div>
                    </td>
                    <td>
                      <span style="color:${cat ? cat.color : '#fff'}; font-weight:600; font-size:0.82rem;">
                        ${cat ? cat.name : claim.category}
                      </span>
                    </td>
                    <td><strong style="color:var(--primary);">+${claim.hours} ชม.</strong></td>
                    <td>${claim.date}</td>
                    <td>
                      <span class="status-badge status-${claim.status}">
                        <i class="fas ${claim.status === 'approved' ? 'fa-check-circle' : claim.status === 'pending' ? 'fa-clock' : 'fa-times-circle'}"></i>
                        ${claim.status === 'approved' ? 'อนุมัติแล้ว' : claim.status === 'pending' ? 'รออนุมัติ' : 'ถูกปฏิเสธ'}
                      </span>
                    </td>
                    <td style="font-size:0.8rem; color:var(--text-secondary);">
                      ${claim.comment ? `<div style="color:var(--text-primary);">${claim.comment}</div>` : ''}
                      <div>${claim.approvedBy ? `โดย: ${claim.approvedBy}` : '-'}</div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `;
}

/* ==========================================================================
   VIEW 4: DIGITAL CERTIFICATE GENERATOR
   ========================================================================== */
function renderCertificateHTML() {
  const { breakdown, total } = getEarnedHours();
  const certDate = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
  const isEligible = total >= 100;

  return `
    <div class="animate-fade-in" style="max-width:900px; margin:0 auto;">
      
      <div class="glass-panel no-print" style="padding:1.25rem 1.5rem; margin-bottom:1.5rem; display:flex; align-items:center; justify-content:space-between;">
        <div>
          <h3 style="font-size:1.1rem; font-weight:700;">หนังสือรับรองการสะสมชั่วโมงกิจกรรมนักศึกษา (Official Certificate)</h3>
          <p style="font-size:0.85rem; color:var(--text-secondary);">
            ${isEligible ? '✅ ท่านสะสมชั่วโมงกิจกรรมครบตามเกณฑ์หลักสูตรเรียบร้อยแล้ว' : '⚠️ ยังสะสมไม่ครบ 100 ชั่วโมง (ขณะนี้สะสมได้ ' + total + ' ชั่วโมง)'}
          </p>
        </div>
        <button class="btn btn-primary" onclick="window.print()">
          <i class="fas fa-print"></i> พิมพ์ / พิมพ์เป็น PDF
        </button>
      </div>

      <!-- Printable Official Certificate Box -->
      <div class="certificate-preview-container">
        <div class="cert-header">
          <div class="cert-emblem">
            <i class="fas fa-university"></i>
          </div>
          <h1 class="cert-title">มหาวิทยาลัยขอนแก่น (KKU)</h1>
          <p class="cert-subtitle">STUDENT VOLUNTEER & ACTIVITY HOURS CERTIFICATION</p>
          <div style="font-size:0.85rem; font-weight:600; color:#059669; margin-top:0.5rem; letter-spacing:2px;">
            CERTIFICATE OF COMPLETED ACTIVITY HOURS
          </div>
        </div>

        <div class="cert-body">
          <p style="font-size:1.1rem; color:#475569;">หนังสือรับรองฉบับนี้ให้ไว้เพื่อแสดงว่า</p>
          
          <div class="cert-recipient">${appState.currentUser.name}</div>
          
          <div style="font-size:0.95rem; color:#475569; margin-bottom:1.5rem;">
            รหัสนิสิต: <strong>${appState.currentUser.studentId}</strong> | ${appState.currentUser.email} | ${appState.currentUser.faculty}
          </div>

          <p class="cert-text">
            ได้เข้าร่วมและสะสมชั่วโมงกิจกรรมการเรียนรู้ หมวดวิชาการ จิตอาสา กีฬา ศิลปวัฒนธรรม และกิจกรรมทั่วไป
            เพื่อมุ่งสู่การเป็นบัณฑิตที่สมบูรณ์ มีคุณธรรม และสร้างประโยชน์แก่สังคม ตามเกณฑ์มหาวิทยาลัยขอนแก่น
          </p>

          <!-- Summary Breakdown Box inside Certificate -->
          <div class="cert-summary-box">
            <div class="cert-stat-badge">
              <div class="cert-stat-num">${total}</div>
              <div class="cert-stat-lbl">ชั่วโมงสะสมรวม</div>
            </div>
            ${appState.categories.map(cat => `
              <div class="cert-stat-badge">
                <div class="cert-stat-num">${breakdown[cat.id] || 0}</div>
                <div class="cert-stat-lbl">${cat.name.split(' ')[0]}</div>
              </div>
            `).join('')}
          </div>

          <p style="font-size:0.9rem; color:#64748b;">
            ให้ไว้ ณ วันที่ ${certDate}
          </p>
        </div>

        <div class="cert-footer">
          <div style="text-align:left;">
            <div class="cert-qr" id="certQrContainer">
              <!-- Inline Verification QR Code SVG -->
              <svg viewBox="0 0 100 100" width="80" height="80">
                <rect width="100" height="100" fill="#fff"/>
                <path d="M10,10 h30 v30 h-30 z M20,20 h10 v10 h-10 z M60,10 h30 v30 h-30 z M70,20 h10 v10 h-10 z M10,60 h30 v30 h-30 z M20,70 h10 v10 h-10 z M50,50 h10 v10 h-10 z M70,50 h20 v10 h-20 z M50,70 h10 v20 h-10 z M70,70 h20 v20 h-20 z" fill="#0f172a"/>
              </svg>
            </div>
            <div style="font-size:0.65rem; color:#94a3b8; margin-top:4px;">KKU VERIFY ID: ${appState.currentUser.studentId}</div>
          </div>

          <div class="cert-signature">
            <div style="height:35px; font-family:'Brush Script MT', cursive; font-size:1.8rem; color:#1e293b;">Somchai J.</div>
            <div class="sig-line"></div>
            <div class="sig-name">(อาจารย์ ดร. สมชาย ใจดี)</div>
            <div class="sig-title">ประธานคณะกรรมการฝ่ายพัฒนานักศึกษา KKU</div>
          </div>
        </div>
      </div>

    </div>
  `;
}

/* ==========================================================================
   VIEW 5: ADMIN APPROVALS QUEUE
   ========================================================================== */
function renderAdminApprovalsHTML() {
  const pendingList = appState.claims.filter(c => c.status === 'pending');
  const processedList = appState.claims.filter(c => c.status !== 'pending');

  return `
    <div class="animate-fade-in">
      <div class="glass-panel" style="padding:1.5rem; margin-bottom:2rem;">
        <div class="section-title">
          <span><i class="fas fa-user-check" style="color:var(--primary);"></i> รายการคำร้องที่รอการอนุมัติ (${pendingList.length} รายการ)</span>
        </div>

        ${pendingList.length === 0 ? `
          <div style="text-align:center; padding:3rem;">
            <i class="fas fa-check-circle" style="font-size:3rem; color:var(--primary); margin-bottom:1rem;"></i>
            <h3>ไม่มีคำร้องค้างตรวจสอบ</h3>
            <p style="color:var(--text-secondary);">คำร้องขอสะสมชั่วโมงจากนักศึกษาได้รับการพิจารณาครบถ้วนแล้ว</p>
          </div>
        ` : `
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>รหัสคำร้อง</th>
                  <th>นักศึกษา</th>
                  <th>ชื่อกิจกรรมที่ยื่นขอ</th>
                  <th>หมวดหมู่</th>
                  <th>ชั่วโมง</th>
                  <th>วันที่ทำกิจกรรม</th>
                  <th>การดำเนินการ</th>
                </tr>
              </thead>
              <tbody>
                ${pendingList.map(claim => {
                  const cat = appState.categories.find(c => c.id === claim.category);
                  return `
                    <tr>
                      <td><code>${claim.id}</code></td>
                      <td>
                        <strong>${appState.currentUser.name}</strong><br>
                        <span style="font-size:0.78rem; color:var(--text-secondary);">${appState.currentUser.studentId}</span>
                      </td>
                      <td>
                        <strong style="color:var(--text-primary);">${claim.title}</strong>
                        <div style="font-size:0.78rem; color:var(--text-secondary);">${claim.organization || '-'} | ${claim.description || ''}</div>
                      </td>
                      <td>
                        <span style="color:${cat ? cat.color : '#fff'}; font-weight:600;">
                          ${cat ? cat.name : claim.category}
                        </span>
                      </td>
                      <td><strong style="color:var(--primary); font-size:1.05rem;">+${claim.hours} ชม.</strong></td>
                      <td>${claim.date}</td>
                      <td>
                        <div style="display:flex; gap:0.5rem;">
                          <button class="btn btn-primary btn-sm" onclick="approveClaim('${claim.id}')">
                            <i class="fas fa-check"></i> อนุมัติ
                          </button>
                          <button class="btn btn-danger btn-sm" onclick="rejectClaim('${claim.id}')">
                            <i class="fas fa-times"></i> ปฏิเสธ
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <!-- Processed Claims Log -->
      <div class="glass-panel" style="padding:1.5rem;">
        <div class="section-title">
          <span><i class="fas fa-history" style="color:var(--text-muted);"></i> ประวัติการอนุมัติย้อนหลัง</span>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>รหัสคำร้อง</th>
                <th>กิจกรรม</th>
                <th>ชั่วโมง</th>
                <th>ผู้อนุมัติ</th>
                <th>สถานะ</th>
                <th>หมายเหตุ</th>
              </tr>
            </thead>
            <tbody>
              ${processedList.map(claim => `
                <tr>
                  <td><code>${claim.id}</code></td>
                  <td><strong>${claim.title}</strong></td>
                  <td>+${claim.hours} ชม.</td>
                  <td>${claim.approvedBy || 'Admin'}</td>
                  <td>
                    <span class="status-badge status-${claim.status}">
                      ${claim.status === 'approved' ? 'อนุมัติแล้ว' : 'ถูกปฏิเสธ'}
                    </span>
                  </td>
                  <td>${claim.comment || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function approveClaim(claimId) {
  const claim = appState.claims.find(c => c.id === claimId);
  if (!claim) return;

  const note = prompt('ข้อความอนุมัติ (Optional):', 'อนุมัติสะสมชั่วโมงเรียบร้อย');
  claim.status = 'approved';
  claim.approvedBy = `${appState.currentUser.name} (Admin)`;
  claim.approvedAt = new Date().toLocaleDateString('th-TH');
  claim.comment = note || 'อนุมัติเรียบร้อย';

  showToast(`อนุมัติคำร้อง ${claim.id} (+${claim.hours} ชั่วโมง) สำเร็จ!`);
  renderApp();
}

function rejectClaim(claimId) {
  const claim = appState.claims.find(c => c.id === claimId);
  if (!claim) return;

  const reason = prompt('ระบุเหตุผลในการปฏิเสธคำร้อง:', 'หลักฐานรูปภาพไม่ชัดเจน / ข้อมูลไม่ตรงตามเกณฑ์');
  if (reason === null) return; // cancelled

  claim.status = 'rejected';
  claim.approvedBy = `${appState.currentUser.name} (Admin)`;
  claim.comment = reason || 'ข้อมูลไม่ตรงเกณฑ์';

  showToast(`ปฏิเสธคำร้อง ${claim.id} เรียบร้อยแล้ว`);
  renderApp();
}

/* ==========================================================================
   VIEW 6: ADMIN CREATE ACTIVITY
   ========================================================================== */
function renderAdminEventsHTML() {
  return `
    <div class="animate-fade-in" style="max-width:800px; margin:0 auto;">
      <div class="glass-panel" style="padding:2rem;">
        <h3 style="font-size:1.25rem; font-weight:700; margin-bottom:1.5rem;">
          <i class="fas fa-plus-circle" style="color:var(--primary);"></i> สร้างกิจกรรมใหม่ (Add New Activity)
        </h3>

        <form id="createActivityForm" onsubmit="handleCreateActivity(event)">
          <div class="form-group">
            <label class="form-label">ชื่อกิจกรรม</label>
            <input type="text" class="form-input" id="actTitle" required placeholder="เช่น อบรมเชิงปฏิบัติการ AI Developer 2026">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">หมวดหมู่กิจกรรม</label>
              <select class="form-select" id="actCategory" required>
                ${appState.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">จำนวนชั่วโมงที่จะได้รับ</label>
              <input type="number" class="form-input" id="actHours" min="1" max="50" value="6" required>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">วันที่จัดกิจกรรม</label>
              <input type="text" class="form-input" id="actDate" placeholder="เช่น 28 สิงหาคม 2026" required>
            </div>
            <div class="form-group">
              <label class="form-label">เวลา</label>
              <input type="text" class="form-input" id="actTime" placeholder="เช่น 09:00 - 16:00 น." required>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">สถานที่จัดงาน</label>
              <input type="text" class="form-input" id="actLocation" placeholder="เช่น อาคารศูนย์สารสนเทศ KKU" required>
            </div>
            <div class="form-group">
              <label class="form-label">จำนวนรับสมัคร (ที่นั่ง)</label>
              <input type="number" class="form-input" id="actSeats" min="5" value="50" required>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">หน่วยงาน/ผู้จัดงาน</label>
            <input type="text" class="form-input" id="actOrganizer" placeholder="เช่น สโมสรนักศึกษา KKU" required>
          </div>

          <div class="form-group">
            <label class="form-label">รายละเอียดกิจกรรม</label>
            <textarea class="form-textarea" id="actDesc" rows="3" placeholder="อธิบายวัตถุประสงค์ และสิ่งที่ผู้เข้าร่วมจะได้รับ..." required></textarea>
          </div>

          <button type="submit" class="btn btn-primary" style="width:100%; margin-top:1rem;">
            <i class="fas fa-save"></i> บันทึกและเปิดรับสมัครกิจกรรม
          </button>
        </form>
      </div>
    </div>
  `;
}

function handleCreateActivity(e) {
  e.preventDefault();
  const newAct = {
    id: `act-${Date.now().toString().slice(-4)}`,
    title: document.getElementById('actTitle').value,
    category: document.getElementById('actCategory').value,
    hours: Number(document.getElementById('actHours').value),
    date: document.getElementById('actDate').value,
    time: document.getElementById('actTime').value,
    location: document.getElementById('actLocation').value,
    organizer: document.getElementById('actOrganizer').value,
    image: 'assets/images/tech_workshop.png',
    totalSeats: Number(document.getElementById('actSeats').value),
    registeredSeats: 0,
    status: 'open',
    description: document.getElementById('actDesc').value
  };

  appState.activities.unshift(newAct);
  showToast(`เพิ่มกิจกรรม "${newAct.title}" เรียบร้อยแล้ว`);
  switchTab('catalog');
}

/* ==========================================================================
   VIEW 7: ADMIN ANALYTICS
   ========================================================================== */
function renderAdminAnalyticsHTML() {
  return `
    <div class="animate-fade-in">
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:1.25rem; margin-bottom:2rem;">
        <div class="glass-panel" style="padding:1.25rem; text-align:center;">
          <div style="font-size:2rem; font-weight:700; color:var(--primary);">1,420</div>
          <div style="font-size:0.85rem; color:var(--text-secondary);">ชั่วโมงกิจกรรมอนุมัติสะสมรวม</div>
        </div>
        <div class="glass-panel" style="padding:1.25rem; text-align:center;">
          <div style="font-size:2rem; font-weight:700; color:var(--accent-blue);">345</div>
          <div style="font-size:0.85rem; color:var(--text-secondary);">นักศึกษา KKU ในระบบ</div>
        </div>
        <div class="glass-panel" style="padding:1.25rem; text-align:center;">
          <div style="font-size:2rem; font-weight:700; color:var(--accent-purple);">${appState.activities.length}</div>
          <div style="font-size:0.85rem; color:var(--text-secondary);">โครงการกิจกรรมทั้งหมด</div>
        </div>
        <div class="glass-panel" style="padding:1.25rem; text-align:center;">
          <div style="font-size:2rem; font-weight:700; color:var(--accent-amber);">98.5%</div>
          <div style="font-size:0.85rem; color:var(--text-secondary);">อัตราการอนุมัติคำร้อง</div>
        </div>
      </div>

      <!-- Category Distribution Progress Summary -->
      <div class="glass-panel" style="padding:1.5rem; margin-bottom:2rem;">
        <div class="section-title">
          <span><i class="fas fa-chart-pie" style="color:var(--primary);"></i> สัดส่วนชั่วโมงจำแนกรายหมวดกิจกรรม</span>
          <button class="btn btn-secondary btn-sm" onclick="showToast('ส่งออกไฟล์ Excel/CSV เรียบร้อย')">
            <i class="fas fa-download"></i> Export CSV
          </button>
        </div>

        <div style="display:flex; flex-direction:column; gap:1rem;">
          ${appState.categories.map(cat => `
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.9rem; margin-bottom:0.3rem;">
                <span style="font-weight:600;"><i class="fas ${cat.icon}" style="color:${cat.color};"></i> ${cat.name}</span>
                <span style="font-weight:700; color:${cat.color};">${Math.floor(Math.random() * 200 + 150)} ชั่วโมง</span>
              </div>
              <div class="progress-track">
                <div class="progress-bar-fill" style="width: ${Math.floor(Math.random() * 40 + 60)}%; background:${cat.color};"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   MODAL CONTROLLERS & TOAST NOTIFICATIONS
   ========================================================================== */
function openClaimModal() {
  const modal = document.getElementById('claimModalOverlay');
  if (modal) modal.classList.add('active');
}

function closeClaimModal() {
  const modal = document.getElementById('claimModalOverlay');
  if (modal) modal.classList.remove('active');
}

function handleClaimSubmit(e) {
  e.preventDefault();
  const newClaim = {
    id: `CLM-2026-${(appState.claims.length + 1).toString().padStart(3, '0')}`,
    title: document.getElementById('claimTitle').value,
    category: document.getElementById('claimCategory').value,
    hours: Number(document.getElementById('claimHours').value),
    date: document.getElementById('claimDate').value,
    organization: document.getElementById('claimOrg').value,
    description: document.getElementById('claimDesc').value,
    status: 'pending',
    submittedAt: new Date().toLocaleDateString('th-TH')
  };

  appState.claims.unshift(newClaim);
  closeClaimModal();
  showToast(`ยื่นคำร้อง "${newClaim.title}" สำเร็จแล้ว รอการตรวจสอบจาก Admin`);
  switchTab('my-activities');
}

function showEPassModal(actId) {
  const act = appState.activities.find(a => a.id === actId);
  if (!act) return;

  const content = document.getElementById('ePassModalBody');
  if (content) {
    content.innerHTML = `
      <div style="text-align:center;">
        <div style="font-size:0.8rem; color:var(--primary); font-weight:700; text-transform:uppercase; letter-spacing:1px; margin-bottom:0.25rem;">
          OFFICIAL KKU EVENT E-PASS
        </div>
        <h3 style="font-size:1.2rem; font-weight:700; margin-bottom:1rem;">${act.title}</h3>

        <div style="background:#ffffff; padding:1.25rem; border-radius:12px; display:inline-block; margin-bottom:1rem;">
          <svg viewBox="0 0 100 100" width="160" height="160">
            <rect width="100" height="100" fill="#fff"/>
            <path d="M10,10 h30 v30 h-30 z M20,20 h10 v10 h-10 z M60,10 h30 v30 h-30 z M70,20 h10 v10 h-10 z M10,60 h30 v30 h-30 z M20,70 h10 v10 h-10 z M50,50 h15 v15 h-15 z M70,50 h15 v15 h-15 z M50,75 h20 v15 h-20 z" fill="#0f172a"/>
          </svg>
        </div>

        <div style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:1rem;">
          <p><strong>ผู้ถือบัตร:</strong> ${appState.currentUser.name} (${appState.currentUser.email})</p>
          <p><strong>รหัสประจำตัว:</strong> ${appState.currentUser.studentId}</p>
          <p><strong>วันเวลา:</strong> ${act.date} | ${act.time}</p>
          <p><strong>สถานที่:</strong> ${act.location}</p>
        </div>

        <button class="btn btn-secondary" onclick="closeEPassModal()" style="width:100%;">
          ปิดหน้าจอ
        </button>
      </div>
    `;
  }

  const modal = document.getElementById('ePassModalOverlay');
  if (modal) modal.classList.add('active');
}

function closeEPassModal() {
  const modal = document.getElementById('ePassModalOverlay');
  if (modal) modal.classList.remove('active');
}

// Toast Notification Popup
function showToast(msg) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = 'position:fixed; bottom:20px; right:20px; z-index:9999; display:flex; flex-direction:column; gap:10px;';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.style.cssText = 'background:var(--bg-card); border:1px solid var(--primary); color:var(--text-primary); padding:0.85rem 1.25rem; border-radius:10px; font-size:0.9rem; font-weight:500; box-shadow:0 10px 20px rgba(0,0,0,0.3); backdrop-filter:blur(10px); animation:fadeIn 0.3s forwards; display:flex; align-items:center; gap:8px;';
  toast.innerHTML = `<i class="fas fa-info-circle" style="color:var(--primary);"></i> ${msg}`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
