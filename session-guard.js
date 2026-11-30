const PORTAL_URL = 'https://sdnkapuk01.github.io/hebat/';
const SESSION_STORAGE_KEY = 'sdnkapuk01_portal_session_v1';

const PortalGuard = (() => {
  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session || !session.token || Date.now() > Number(session.expiresAt)) {
        localStorage.removeItem(SESSION_STORAGE_KEY);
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
    const allowed = Array.isArray(session.allowedModules) ? session.allowedModules : [];
    const hasAccess = role === 'admin' || allowed.includes('ALL') || allowed.includes(moduleKey);

    if (!hasAccess) {
      window.location.replace(PORTAL_URL);
      return null;
    }

    // Teruskan token & role ke iframe GAS saat DOM siap
    window.addEventListener('DOMContentLoaded', () => {
      const iframe = document.querySelector('iframe');
      if (iframe && iframe.src) {
        const url = new URL(iframe.src);
        url.searchParams.set('token', session.token);
        url.searchParams.set('role', role);
        iframe.src = url.toString();
      }
    });

    return session;
  }

  return { init, getSession };
})();
