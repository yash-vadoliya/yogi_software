class AppHeader extends HTMLElement {
  connectedCallback() {
    const path = (window.location.pathname || '').toLowerCase();
    const isActive = (page) => path.includes(page.toLowerCase());

    let user = null;
    try {
      user = JSON.parse(localStorage.getItem('yogi_user') || 'null');
    } catch {
      user = null;
    }

    const username = user?.username || 'Staff';
    const role = (user?.role || 'manager').toUpperCase();
    const initials = username.slice(0, 2).toUpperCase();

    const navItems = [
      {
        href: './Dashboard.html',
        key: 'dashboard',
        label: 'Dashboard',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 shrink-0"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
      },
      {
        href: './Customer.html',
        key: 'customer',
        label: 'Patients & Chalans',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 shrink-0"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      },
      {
        href: './Reminder.html',
        key: 'reminder',
        label: 'Follow-up Reminders',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 shrink-0"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>`,
      },
      {
        href: './whatsapp.html',
        key: 'whatsapp',
        label: 'WhatsApp Desk',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 shrink-0"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
      },
      {
        href: './Settings.html',
        key: 'settings',
        label: 'Settings & Backup',
        badge: 'CSV',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 shrink-0"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
      },
    ];

    const renderNavLinks = () =>
      navItems
        .map((item) => {
          const active = isActive(item.key);
          return `
            <a href="${item.href}"
              class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-sm text-sm font-medium transition-all ${active
              ? 'bg-primary text-white shadow-sm'
              : 'text-slate-200 hover:bg-sidebar-hover hover:text-white'
            }">
              <span class="flex items-center gap-3 min-w-0">
                ${item.icon}
                <span class="truncate">${item.label}</span>
              </span>
              ${item.badge
              ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-teal-500/20 text-teal-200'
              }">${item.badge}</span>`
              : ''
            }
            </a>
          `;
        })
        .join('');

    this.innerHTML = `
      <!-- Mobile / Tablet Header -->
      <header class="lg:hidden bg-sidebar text-white border-b border-sidebar-border px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <a href="./Dashboard.html" class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0">
            <img src="../assets/image.png" class="w-8 h-8 object-contain rounded-full" alt="Yogi Orthopaedic">
          </div>
          <div>
            <p class="font-bold text-base leading-tight text-white">Yogi Orthopaedic</p>
            <p class="text-[11px] text-teal-200/80">Appliances & Care Shop</p>
          </div>
        </a>
        <button type="button" id="mobileNavToggle"
          class="p-2 rounded-sm bg-sidebar-hover text-white hover:bg-primary transition-colors"
          aria-label="Open navigation">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-5 h-5">
            <path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>
          </svg>
        </button>
      </header>

      <!-- Mobile Drawer -->
      <div id="mobileNavBackdrop" class="hidden fixed inset-0 bg-scrim/60 z-50 lg:hidden">
        <div class="w-72 max-w-[85vw] h-full bg-sidebar text-white flex flex-col p-5 shadow-xl">
          <div class="flex items-center justify-between pb-5 border-b border-sidebar-border">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-white p-0.5 flex items-center justify-center">
                <img src="../assets/image.png" class="w-9 h-9 object-contain rounded-full" alt="Yogi Orthopaedic">
              </div>
              <div>
                <p class="font-bold text-base text-white">Yogi Orthopaedic</p>
                <p class="text-xs text-teal-200/80">Medical & Appliances</p>
              </div>
            </div>
            <button type="button" id="mobileNavClose" class="p-1.5 rounded-sm text-slate-300 hover:text-white hover:bg-sidebar-hover">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-5 h-5">
                <path d="M18 6 6 18"/><path d="M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <a href="./Customer.html?new=1"
            class="mt-5 flex items-center justify-center gap-2 bg-primary hover:bg-primary-active text-white text-sm font-semibold px-4 py-2.5 rounded-sm transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4">
              <path d="M12 5v14"/><path d="M5 12h14"/>
            </svg>
            New Patient Chalan
          </a>

          <nav class="mt-5 space-y-1.5 flex-1">
            ${renderNavLinks()}
          </nav>

          <div class="pt-4 border-t border-sidebar-border">
            <div class="flex items-center justify-between gap-3 bg-sidebar-hover/80 rounded-sm p-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 flex items-center justify-center font-bold text-xs shrink-0">${initials}</div>
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-white truncate">${username}</p>
                  <p class="text-[11px] text-teal-200/80 tracking-wide">${role}</p>
                </div>
              </div>
              <button type="button" onclick="window.handleAppLogout()" title="Log out"
                class="p-2 rounded-sm text-slate-300 hover:text-white hover:bg-red-500/20 transition-colors">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Desktop Persistent Clinical Sidebar -->
      <aside class="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-sidebar text-white border-r border-sidebar-border">
        <div class="px-5 py-6 border-b border-sidebar-border">
          <a href="./Dashboard.html" class="flex items-center gap-3.5">
            <div class="w-11 h-11 rounded-full bg-white p-0.5 shadow-sm flex items-center justify-center shrink-0">
              <img src="../assets/image.png" class="w-10 h-10 object-contain rounded-full" alt="Yogi Orthopaedic Logo">
            </div>
            <div class="min-w-0">
              <p class="font-bold text-lg tracking-tight text-white leading-tight">Yogi Orthopaedic</p>
              <p class="text-xs text-teal-200/80 mt-0.5">Appliances & Care Shop</p>
            </div>
          </a>

          <a href="./Customer.html?new=1"
            class="mt-5 w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-active text-white text-sm font-semibold px-4 py-2.5 rounded-sm transition-colors shadow-sm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4">
              <path d="M12 5v14"/><path d="M5 12h14"/>
            </svg>
            New Patient Chalan
          </a>
        </div>

        <nav class="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
          <p class="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-teal-200/60">Clinic & Shop Desk</p>
          ${renderNavLinks()}
        </nav>

        <div class="px-4 pb-3">
          <div class="rounded-sm bg-sidebar-hover/60 border border-sidebar-border p-3.5">
            <div class="flex items-center gap-2 text-xs font-semibold text-teal-200">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4 shrink-0">
                <path d="M12 2v20"/><path d="M5 9h14"/><path d="M7 15h10"/>
              </svg>
              Orthopaedic Care Desk
            </div>
            <p class="mt-1.5 text-[11px] leading-relaxed text-slate-300">
              Braces, splints, spinal belts, prosthetics & post-op rehab fittings.
            </p>
          </div>
        </div>

        <div class="p-4 border-t border-sidebar-border">
          <div class="flex items-center justify-between gap-3 bg-sidebar-hover/80 rounded-sm p-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 flex items-center justify-center font-bold text-xs shrink-0">${initials}</div>
              <div class="min-w-0">
                <p class="text-sm font-semibold text-white truncate">${username}</p>
                <p class="text-[11px] text-teal-200/80 font-medium">${role}</p>
              </div>
            </div>
            <button type="button" onclick="window.handleAppLogout()" title="Log out"
              class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-medium text-slate-200 hover:text-white hover:bg-red-500/20 transition-colors shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>
    `;

    const toggleBtn = this.querySelector('#mobileNavToggle');
    const closeBtn = this.querySelector('#mobileNavClose');
    const backdrop = this.querySelector('#mobileNavBackdrop');

    if (toggleBtn && backdrop) {
      toggleBtn.addEventListener('click', () => backdrop.classList.remove('hidden'));
    }
    if (closeBtn && backdrop) {
      closeBtn.addEventListener('click', () => backdrop.classList.add('hidden'));
    }
    if (backdrop) {
      backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) backdrop.classList.add('hidden');
      });
    }
  }
}

window.handleAppLogout = async function handleAppLogout() {
  const token = localStorage.getItem('yogi_token');
  if (token && typeof BASE_URL !== 'undefined') {
    try {
      await fetch(`${BASE_URL}/users/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Ignore network errors during logout
    }
  }
  localStorage.removeItem('yogi_user');
  localStorage.removeItem('yogi_token');
  window.location.href = './login.html';
};

customElements.define('app-header', AppHeader);
