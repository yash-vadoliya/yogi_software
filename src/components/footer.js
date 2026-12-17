class AppFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="bg-surface border-t border-hairline mt-auto py-4 px-5 sm:px-8">
        <div class="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3 text-xs text-muted">
          <div class="flex flex-wrap items-center justify-center lg:justify-start gap-2">
            <span class="font-semibold text-ink">Yogi Orthopaedic Appliances & Medical Shop</span>
            <span class="hidden sm:inline text-border-strong">•</span>
            <span>Patient Chalan, Fitting & Follow-up System</span>
          </div>

          <div class="flex flex-wrap items-center justify-center lg:justify-end gap-3 sm:gap-4">
            <span id="footerDbStatus" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-soft border border-hairline text-muted font-medium">
              <span class="w-2 h-2 rounded-full bg-amber-400"></span>
              Checking server...
            </span>
            <a href="./terms.html" class="text-muted hover:text-primary font-medium hover:underline">Terms &amp; Conditions</a>
            <a href="./privacy.html" class="text-muted hover:text-primary font-medium hover:underline">Privacy Policy</a>
            <a href="./Settings.html" class="text-primary hover:text-primary-active font-semibold hover:underline">Settings &amp; Backup</a>
            <span class="hidden sm:inline text-border-strong">|</span>
            <span class="inline-flex items-center gap-1.5 text-ink">
              <span class="text-muted">Developed by</span>
              <span class="font-bold tracking-wide text-primary uppercase">Silverlines</span>
            </span>
          </div>
        </div>
      </footer>
    `;

    this.checkServerStatus();
    this._statusTimer = setInterval(() => {
      if (!document.hidden) {
        this.checkServerStatus();
      }
    }, 15000);
  }

  disconnectedCallback() {
    if (this._statusTimer) {
      clearInterval(this._statusTimer);
      this._statusTimer = null;
    }
  }

  async checkServerStatus() {
    const badge = this.querySelector('#footerDbStatus');
    if (!badge || typeof BASE_URL === 'undefined') return;
    try {
      const res = await fetch(`${BASE_URL}/`);
      if (res.ok) {
        badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Server Live`;
        badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold';
      } else {
        throw new Error('Bad status');
      }
    } catch {
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-red-500"></span> API Offline`;
      badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 font-semibold';
    }
  }
}

customElements.define('app-footer', AppFooter);
