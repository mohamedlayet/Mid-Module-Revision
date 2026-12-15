/* ---------- boot ---------- */
applyTheme(); shell(); topBtn();
addEventListener('hashchange', e => { try { PREVH = new URL(e.oldURL).hash || '#/'; } catch (x) {} if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(render); else render(); });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette(); } else if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && route().v !== 'session') { e.preventDefault(); palette(); } });
render();
syncBoot();
setTimeout(syncTip, 3800);
