// Tangkap sesi SSO yang dikirim oleh Portal Utama GAS melalui URL (?token=...&role=...&user=...&nama=...)
(function syncSsoFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search || window.location.hash.replace(/^#/, '?'));
    const token = params.get('token') || params.get('sso_token');
    if (token) {
      const sessionObj = {
        token: token,
        role: (params.get('role') || 'viewer').toLowerCase(),
        username: params.get('user') || '',
        nama: params.get('nama') || 'Pengguna Portal',
        allowedModules: (params.get('modules') || 'ALL').split(',').filter(Boolean),
        expiresAt: Number(params.get('expires') || (Date.now() + 12 * 60 * 60 * 1000)),
      };
      localStorage.setItem('sdnkapuk01_portal_session_v1', JSON.stringify(sessionObj));

      // Bersihkan token dari address bar setelah tersimpan di localStorage GitHub Pages
      if (window.history && window.history.replaceState) {
        const cleanUrl = new URL(window.location.href);
        ['token', 'sso_token', 'role', 'user', 'nama', 'modules', 'expires'].forEach((k) => cleanUrl.searchParams.delete(k));
        cleanUrl.hash = '';
        window.history.replaceState({}, document.title, cleanUrl.toString());
      }
    }
  } catch (e) {}
})();
(function (global) {
  const STORAGE_KEY = 'sdnkapuk01_portal_session_v1';
  const PORTAL_URL = 'https://sdnkapuk01.github.io/hebat/';

  function getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session || !session.token) return null;
      if (session.expiresAt && Date.now() > Number(session.expiresAt)) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return session;
    } catch (e) {
      return null;
    }
  }

  function init(moduleKey) {
    const session = getSession();
    if (!session) {
      window.location.replace(PORTAL_URL);
      return null;
    }

    const role = String(session.role || 'viewer').toLowerCase();
    const allowed = Array.isArray(session.allowedModules)
      ? session.allowedModules
      : String(session.allowedModules || 'ALL').split(',').map(m => m.trim()).filter(Boolean);

    if (moduleKey && role !== 'admin' && !allowed.includes('ALL') && !allowed.includes(moduleKey)) {
      return null;
    }

    return session;
  }

  global.PortalGuard = {
    STORAGE_KEY,
    PORTAL_URL,
    getSession,
    init
  };
})(window);
