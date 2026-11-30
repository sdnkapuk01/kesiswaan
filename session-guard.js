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
