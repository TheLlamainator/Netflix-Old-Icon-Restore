// Restore Retired Netflix Profile Icons — page-bridge.js v6.0 PRODUCTION
// Arms an avatarKey in sessionStorage. When the user clicks Save,
// intercepts the updateProfileInfo GraphQL mutation and swaps in our key.
(function () {
  if (window.__NCI_BRIDGE) return;
  window.__NCI_BRIDGE = true;

  var PENDING_KEY  = '__NCI_PENDING_KEY';
  var PENDING_NAME = '__NCI_PENDING_NAME';
  var PENDING_IMG  = '__NCI_PENDING_IMG';
  var cdnBase = null;

  function getPK()   { try { return sessionStorage.getItem(PENDING_KEY); } catch (e) { return null; } }
  function getPN()   { try { return sessionStorage.getItem(PENDING_NAME); } catch (e) { return null; } }
  function getPI()   { try { return sessionStorage.getItem(PENDING_IMG); } catch (e) { return null; } }
  function setPending(key, name, img) {
    try {
      if (key) {
        sessionStorage.setItem(PENDING_KEY, key);
        sessionStorage.setItem(PENDING_NAME, name || '');
        if (img) sessionStorage.setItem(PENDING_IMG, img);
      } else {
        sessionStorage.removeItem(PENDING_KEY);
        sessionStorage.removeItem(PENDING_NAME);
        sessionStorage.removeItem(PENDING_IMG);
      }
    } catch (e) {}
  }

  function toCS(event, detail) {
    var payload = { event: event };
    if (detail) { var ks = Object.keys(detail); for (var i = 0; i < ks.length; i++) payload[ks[i]] = detail[ks[i]]; }
    window.dispatchEvent(new CustomEvent('__NCI_evt', { detail: payload }));
  }

  function sniffCDN(url) {
    if (cdnBase) return;
    var m = url.match(/(https:\/\/occ-[^\/]+\.1\.nflxso\.net\/dnm\/api\/v6\/[^\/]+)\//);
    if (m) { cdnBase = m[1]; toCS('cdnDiscovered', { base: cdnBase }); }
  }

  var CDN_FALLBACK = 'https://occ-0-2773-2774.1.nflxso.net/dnm/api/v6/K6hjPJd6cR6FpVELC5Pd6ovHRSk';
  function buildAvatarKey(uuid) { return 'AVATAR|' + uuid + '|en|US|0'; }
  function buildIconURL(uuid) { return (cdnBase || CDN_FALLBACK) + '/' + uuid + '.png'; }

  function updatePreviewImages(iconURL) {
    if (!iconURL) return;
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.closest && img.closest('[data-uia="profile-icon-carousel"]')) continue;
      if (img.hasAttribute('data-nci-uuid')) continue;
      if (img.src && img.src.indexOf('nflxso.net') !== -1 && img.src.indexOf('/dnm/api/v6/') !== -1) {
        var sz = Math.max(img.width || 0, img.naturalWidth || 0, img.clientWidth || 0);
        if (sz >= 50 || sz === 0) img.src = iconURL;
      }
    }
  }

  function maybePatch(bodyStr) {
    var pk = getPK();
    if (!bodyStr || !pk) return null;
    if (bodyStr.indexOf('updateProfileInfo') === -1) return null;
    try {
      var body = JSON.parse(bodyStr);
      if (body.operationName !== 'updateProfileInfo' || !body.variables) return null;
      body.variables.avatarKey = pk;
      setPending(null);
      return JSON.stringify(body);
    } catch (e) { return null; }
  }

  function extractBody(input, init) {
    if (init && init.body != null) {
      if (typeof init.body === 'string') return init.body;
      if (init.body instanceof URLSearchParams) return init.body.toString();
      if (init.body instanceof ArrayBuffer) { try { return new TextDecoder().decode(init.body); } catch (e) {} }
      if (ArrayBuffer.isView(init.body)) { try { return new TextDecoder().decode(init.body); } catch (e) {} }
    }
    return '';
  }

  // ── Fetch intercept ─────────────────────────────────────────────────────
  var _fetch = window.fetch;
  window.fetch = function (input, init) {
    var url = input instanceof Request ? input.url : String(input);
    var method = ((init && init.method) || (input instanceof Request ? input.method : 'GET')).toUpperCase();

    if (url.indexOf('nflxso.net') !== -1 && url.indexOf('.png') !== -1) sniffCDN(url);

    // SAVE HANDLER — intercept profile updates and swap avatarKey
    if (method === 'POST' && url.indexOf('graphql') !== -1 && getPK()) {
      var bs = extractBody(input, init);
      var patched = maybePatch(bs);
      if (patched) {
        var newInit = {};
        if (init) { var ks = Object.keys(init); for (var i = 0; i < ks.length; i++) newInit[ks[i]] = init[ks[i]]; }
        newInit.method = method;
        newInit.body = patched;
        var savedName = getPN();
        return _fetch.call(this, url, newInit).then(function (res) {
          toCS('saved', { ok: res.ok, status: res.status, name: savedName });
          return res;
        }, function (err) {
          toCS('saved', { ok: false, status: 0, name: savedName, error: err.message });
          throw err;
        });
      }
    }

    // Pass through — wrap in catch to avoid unhandled rejection noise
    var result = _fetch.apply(this, arguments);
    if (result && typeof result.catch === 'function') {
      result.catch(function () { /* suppress unhandled rejection from Netflix's own failed fetches */ });
    }
    return result;
  };

  // ── Beacon + XHR (fallback) ─────────────────────────────────────────────
  var _sendBeacon = navigator.sendBeacon.bind(navigator);
  navigator.sendBeacon = function (url, data) {
    if (String(url || '').indexOf('graphql') !== -1 && getPK()) {
      var bs = typeof data === 'string' ? data : '';
      var patched = maybePatch(bs);
      if (patched) return _sendBeacon(url, patched);
    }
    return _sendBeacon(url, data);
  };
  var _xOpen = XMLHttpRequest.prototype.open, _xSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__nci_u = u; return _xOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) {
    if ((this.__nci_u || '').indexOf('graphql') !== -1 && getPK()) {
      var patched = maybePatch(body ? String(body) : '');
      if (patched) return _xSend.call(this, patched);
    }
    return _xSend.apply(this, arguments);
  };

  // ── Commands from content script ────────────────────────────────────────
  window.addEventListener('__NCI_cmd', function (e) {
    var d = e.detail || {};
    if (d.cmd === 'setToken') {
      var ak = d.key || buildAvatarKey(d.uuid);
      var iconURL = buildIconURL(d.uuid);
      setPending(ak, d.name, iconURL);
      toCS('iconApplied', { uuid: d.uuid, name: d.name, iconURL: iconURL });
    } else if (d.cmd === 'clearToken') {
      setPending(null);
    } else if (d.cmd === 'getCDN') {
      toCS('cdnInfo', { base: cdnBase });
    } else if (d.cmd === 'updatePreview') {
      updatePreviewImages(d.iconURL || getPI());
    }
  });

  // ── On page load: if we have a pending icon, swap preview ───────────────
  var restored = getPK();
  if (restored) {
    var pi = getPI();
    if (pi) {
      var trySwap = function () { updatePreviewImages(pi); };
      trySwap();
      setTimeout(trySwap, 500);
      setTimeout(trySwap, 1500);
    }
  }

  // ── Init ────────────────────────────────────────────────────────────────
  toCS('bridgeReady', {});
  try { document.documentElement.setAttribute('data-nci-bridge', 'ready'); } catch (e) {}
  var _ac = 0, _ai = setInterval(function () { toCS('bridgeReady', {}); if (++_ac >= 10) clearInterval(_ai); }, 500);
})();
