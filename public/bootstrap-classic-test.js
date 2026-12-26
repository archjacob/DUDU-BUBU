// Minimal external classic JavaScript test (NO type="module", NO imports, NO dependencies)
(function () {
  window.__diagBootstrapTest = true;
  if (typeof window.__diagMark === 'function') {
    window.__diagMark('extjs', 'ok', 'bootstrap-classic-test.js executed (classic JS, 0 deps)');
  }
  console.log('CLASSIC BOOTSTRAP TEST PASSED');
})();
