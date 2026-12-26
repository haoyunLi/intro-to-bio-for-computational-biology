/* Keep the existing array format shared with the home page. Each action
   applies one explicit change to the latest set, including after bfcache. */
(() => {
  window.BIOCS_PROGRESS = function progress(key, known, paint) {
    const pending = new Map();
    let current = new Set();
    function read() {
      try {
        const ids = JSON.parse(localStorage.getItem(key) || '[]');
        return new Set(Array.isArray(ids) ? ids.filter(id => known.has(id)) : []);
      } catch (_) {
        return new Set(current);
      }
    }
    function merged() {
      const next = read();
      for (const [id, done] of pending) {
        if (done) next.add(id);
        else next.delete(id);
      }
      return next;
    }
    function refresh() {
      current = merged();
      paint(current, pending.size > 0);
    }
    function change(id, done) {
      if (!known.has(id)) return;
      const commit = () => {
        pending.set(id, done);
        const next = merged();
        try {
          localStorage.setItem(key, JSON.stringify([...next]));
          pending.clear();
        } catch (_) { /* Keep unsaved edits visible on this page. */ }
        current = next;
        paint(current, pending.size > 0);
      };
      // Serialize simultaneous clicks where Web Locks is available.
      if (navigator.locks?.request) {
        return navigator.locks.request(key, commit).catch(err => {
          if (err.name === 'SecurityError' || err.name === 'NotAllowedError') commit();
          else throw err;
        });
      }
      commit();
    }
    window.addEventListener('storage', e => {
      if (e.key === key || e.key === null) refresh();
    });
    window.addEventListener('pageshow', e => { if (e.persisted) refresh(); });
    current = read();
    return {initial: current, change};
  };
})();
