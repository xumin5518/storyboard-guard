(function () {
  'use strict';

  function clickById(id) {
    var el = document.getElementById(id);
    if (el && typeof el.click === 'function') {
      el.click();
    }
  }

  function getParams() {
    var result = {};
    var search = window.location.search || '';

    if (typeof URLSearchParams === 'function') {
      var params = new URLSearchParams(search);
      result.demo = params.get('demo');
      result.view = params.get('view');
      return result;
    }

    search.replace(/^\?/, '').split('&').forEach(function (pair) {
      if (!pair) return;
      var idx = pair.indexOf('=');
      var key = idx === -1 ? pair : pair.slice(0, idx);
      var value = idx === -1 ? '' : pair.slice(idx + 1);
      try {
        key = decodeURIComponent(key.replace(/\+/g, ' '));
        value = decodeURIComponent(value.replace(/\+/g, ' '));
      } catch (e) {
        return;
      }
      if (!(key in result)) {
        result[key] = value;
      }
    });
    return result;
  }

  function init() {
    var params = getParams();

    if (params.demo === 'report') {
      setTimeout(function () { clickById('sample-btn'); }, 300);
      setTimeout(function () { clickById('run-btn'); }, 900);
    }

    if (params.view === 'rules') {
      setTimeout(function () { clickById('tab-rules'); }, 300);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
