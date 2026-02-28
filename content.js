// Llama Old Netflix Icon's — content.js v1.0 PRODUCTION
// 829 icons, alphabetical carousels, search & filter.
(function () {
  'use strict';

  window.__NCI_INSTANCE_COUNT = (window.__NCI_INSTANCE_COUNT || 0) + 1;
  var INSTANCE_ID = window.__NCI_INSTANCE_COUNT;
  if (window.__NCI_CS_OWNER && window.__NCI_CS_OWNER !== INSTANCE_ID) return;
  window.__NCI_CS_OWNER = INSTANCE_ID;

  var _bridgeLoaded = document.documentElement.getAttribute('data-nci-bridge') === 'ready';

  var URL_MAP_KEY = '__NCI_URL_MAP';

  // Tag data for filtering
  var tagData = (typeof NCI_TAGS !== 'undefined') ? NCI_TAGS : {};
  var activeFilters = {};
  var searchQuery = '';
  var nativeIconNames = {}; // Snapshot of native icon names, built before hiding

  // ═══════════════════════════════════════════════════════════════════════════
  // THEME DETECTION
  // ═══════════════════════════════════════════════════════════════════════════
  function getTheme() {
    var theme = { dark: false, textColor: '#333', bgColor: '#fff', mutedColor: '#666', borderColor: 'rgba(0,0,0,0.15)' };
    var bg = window.getComputedStyle(document.body).backgroundColor;
    if (bg) {
      var match = bg.match(/\d+/g);
      if (match && match.length >= 3) {
        var brightness = (parseInt(match[0]) * 299 + parseInt(match[1]) * 587 + parseInt(match[2]) * 114) / 1000;
        theme.dark = brightness < 128;
      }
    }
    var nativeHeading = document.querySelector('[data-uia="profile-icon-carousel+title"]');
    if (nativeHeading) {
      theme.textColor = window.getComputedStyle(nativeHeading).color;
    } else {
      theme.textColor = theme.dark ? '#fff' : '#333';
    }
    theme.mutedColor = theme.dark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.45)';
    theme.borderColor = theme.dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)';
    theme.bgColor = theme.dark ? '#141414' : '#fff';
    theme.arrowBg = theme.dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)';
    theme.arrowHoverBg = theme.dark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)';
    theme.arrowColor = theme.dark ? '#fff' : '#333';
    theme.gradientFrom = theme.dark ? 'rgba(20,20,20,1)' : 'rgba(255,255,255,1)';
    theme.gradientTo = theme.dark ? 'rgba(20,20,20,0)' : 'rgba(255,255,255,0)';
    return theme;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // IMAGE URL LOOKUP
  // ═══════════════════════════════════════════════════════════════════════════
  var imgCache = (typeof NCI_IMAGE_CACHE !== 'undefined') ? NCI_IMAGE_CACHE : {};

  function findImageURL(icon) {
    var urlMap = getUrlMap();
    if (urlMap['uuid:' + icon.uuid]) return urlMap['uuid:' + icon.uuid];
    if (imgCache['uuid:' + icon.uuid]) return imgCache['uuid:' + icon.uuid];
    return null;
  }

  function getUrlMap() {
    try { var m = localStorage.getItem(URL_MAP_KEY); return m ? JSON.parse(m) : {}; } catch (e) { return {}; }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // DYNAMIC DEDUPLICATION
  // ═══════════════════════════════════════════════════════════════════════════
  function buildNativeIconSet() {
    var nativeNames = {};
    var rows = document.querySelectorAll('[data-uia="profile-icon-carousel"]:not([' + NCI_ATTR + '])');
    for (var ri = 0; ri < rows.length; ri++) {
      if (ri === 0) continue;
      var btns = rows[ri].querySelectorAll('button[data-uia*="profile-icon-carousel+button"]');
      for (var i = 0; i < btns.length; i++) {
        var uia = (btns[i].getAttribute('data-uia') || '').replace('profile-icon-carousel+button+', '');
        var img = btns[i].querySelector('img');
        var alt = img ? (img.alt || '') : '';
        if (uia) nativeNames[uia.toLowerCase()] = true;
        if (alt) nativeNames[alt.toLowerCase()] = true;
      }
    }
    return nativeNames;
  }

  function isAlreadyOnPage(icon, nativeSet) {
    return !!(nativeSet[icon.name.toLowerCase()] || nativeSet[icon.name.replace(/[\s']/g, '').toLowerCase()]);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // HIDE NATIVE DUPLICATES — hide Netflix icons we already provide
  // ═══════════════════════════════════════════════════════════════════════════
  function buildOurImageUrlSet() {
    var urls = {};
    // Build lookup from image cache — both the static cache and localStorage
    var urlMap = getUrlMap();
    for (var i = 0; i < CLASSIC_ICONS.length; i++) {
      var uuid = CLASSIC_ICONS[i].uuid;
      var url = imgCache['uuid:' + uuid] || urlMap['uuid:' + uuid];
      if (url) urls[url] = true;
    }
    return urls;
  }

  function snapshotNativeIcons() {
    nativeIconNames = {};
    var btns = document.querySelectorAll('[data-uia="profile-icon-carousel"]:not([' + NCI_ATTR + ']) button[data-uia*="profile-icon-carousel+button"]:not([data-nci-id])');
    for (var i = 0; i < btns.length; i++) {
      var uia = (btns[i].getAttribute('data-uia') || '').replace('profile-icon-carousel+button+', '').toLowerCase().replace(/[\s'.\-?!]/g, '');
      if (uia) nativeIconNames[uia] = true;
      var img = btns[i].querySelector('img');
      if (img) {
        var alt = (img.alt || '').trim().toLowerCase().replace(/[\s'.\-?!]/g, '');
        if (alt) nativeIconNames[alt] = true;
        if (img.src) nativeIconNames[img.src] = true;
      }
    }
  }

  function hideNativeDuplicates() {
    var ourUrls = buildOurImageUrlSet();
    var hidden = 0;

    // Build a set of our icon names (lowercase, with and without spaces/punctuation)
    var ourNames = {};
    for (var i = 0; i < CLASSIC_ICONS.length; i++) {
      var n = CLASSIC_ICONS[i].name;
      ourNames[n.toLowerCase()] = true;
      ourNames[n.replace(/[\s'.\-?!]/g, '').toLowerCase()] = true;
      var noPre = n.replace(/^S\d+\s+/, '');
      if (noPre !== n) {
        ourNames[noPre.toLowerCase()] = true;
        ourNames[noPre.replace(/[\s'.\-?!]/g, '').toLowerCase()] = true;
      }
    }

    // Build list of our categories for matching generic icons (prefix matching)
    var ourCategoryList = [];
    for (var ci = 0; ci < CLASSIC_ICONS.length; ci++) {
      var cat = CLASSIC_ICONS[ci].category.toLowerCase();
      if (ourCategoryList.indexOf(cat) === -1) ourCategoryList.push(cat);
    }
    var GENERIC_NAMES = { 'profileavatar': true, 'profile avatar': true, 'avatar': true };

    var rows = document.querySelectorAll('[data-uia="profile-icon-carousel"]:not([' + NCI_ATTR + '])');

    for (var ri = 0; ri < rows.length; ri++) {
      if (ri === 0) continue; // Skip History row

      // Check if this native row's title matches one of our categories
      var heading = rows[ri].querySelector('[data-uia="profile-icon-carousel+title"]');
      var rowTitle = heading ? heading.textContent.trim().toLowerCase() : '';
      var rowMatchesOurCategory = false;
      for (var ci2 = 0; ci2 < ourCategoryList.length; ci2++) {
        if (rowTitle === ourCategoryList[ci2] ||
            ourCategoryList[ci2].indexOf(rowTitle) === 0 ||
            rowTitle.indexOf(ourCategoryList[ci2]) === 0) {
          rowMatchesOurCategory = true; break;
        }
      }

      var btns = rows[ri].querySelectorAll('button[data-uia*="profile-icon-carousel+button"]');
      var rowHiddenCount = 0;
      var rowTotalCount = btns.length;

      for (var bi = 0; bi < btns.length; bi++) {
        var btn = btns[bi];
        if (btn.hasAttribute('data-nci-id')) continue;

        var isDup = false;

        // 1. Match by exact image URL
        var img = btn.querySelector('img');
        if (img && img.src && ourUrls[img.src]) isDup = true;

        // 2. Match by name from data-uia attribute
        var uia = '';
        if (!isDup) {
          uia = (btn.getAttribute('data-uia') || '').replace('profile-icon-carousel+button+', '');
          if (uia && (ourNames[uia.toLowerCase()] || ourNames[uia.replace(/[\s'.\-?!]/g, '').toLowerCase()])) {
            isDup = true;
          }
        }

        // 3. Match by img alt text
        var alt = '';
        if (!isDup && img) {
          alt = (img.alt || '').trim();
          if (alt && (ourNames[alt.toLowerCase()] || ourNames[alt.replace(/[\s'.\-?!]/g, '').toLowerCase()])) {
            isDup = true;
          }
        }

        // 4. Generic icons in rows matching our categories (e.g. "ProfileAvatar" in Lucifer row)
        if (!isDup && rowMatchesOurCategory) {
          var iconName = (uia || alt || '').toLowerCase().replace(/[\s]/g, '');
          if (GENERIC_NAMES[iconName]) isDup = true;
        }

        if (isDup) {
          btn.style.display = 'none';
          btn.setAttribute('data-nci-hidden-dup', 'true');
          hidden++;
          rowHiddenCount++;
        }
      }

      // If ALL icons in this native row are hidden, hide the entire row
      if (rowTotalCount > 0 && rowHiddenCount >= rowTotalCount) {
        rows[ri].style.display = 'none';
      } else {
        fixNativeArrows(rows[ri]);
      }
    }
  }

  function fixNativeArrows(row) {
    // After hiding duplicate icons, native rows may no longer need scroll arrows.
    // Netflix uses various patterns for arrows — hide anything that looks navigational.
    setTimeout(function () {
      var itemsContainer = row.querySelector('[data-uia="profile-icon-carousel+row+items"]');
      if (!itemsContainer) return;
      var canScroll = itemsContainer.scrollWidth > itemsContainer.clientWidth + 4;
      if (canScroll) return; // Still needs arrows

      // Method 1: Hide any sibling elements of the items container that contain SVGs (arrows)
      var parent = itemsContainer.parentElement;
      if (parent) {
        var siblings = parent.children;
        for (var si = 0; si < siblings.length; si++) {
          if (siblings[si] === itemsContainer) continue;
          // If this sibling contains an SVG or has pointer cursor, it's likely a nav arrow
          if (siblings[si].querySelector('svg') ||
              siblings[si].querySelector('[role="button"]') ||
              siblings[si].tagName === 'BUTTON') {
            siblings[si].style.display = 'none';
          }
        }
      }

      // Method 2: Hide any absolutely/fixed positioned descendants (gradient overlays, arrow buttons)
      var allEls = row.querySelectorAll('*');
      for (var ai = 0; ai < allEls.length; ai++) {
        if (allEls[ai] === itemsContainer || itemsContainer.contains(allEls[ai])) continue;
        var cs = window.getComputedStyle(allEls[ai]);
        if ((cs.position === 'absolute' || cs.position === 'fixed') && 
            allEls[ai].tagName !== 'H2' && allEls[ai].tagName !== 'H3') {
          allEls[ai].style.display = 'none';
        }
      }

      // Method 3: Inject CSS to hide Netflix's native arrow classes within this row
      row.style.overflow = 'hidden';
    }, 200);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // BRIDGE EVENTS
  // ═══════════════════════════════════════════════════════════════════════════
  window.addEventListener('__NCI_evt', function (e) {
    var d = e.detail || {};
    if (d.event === 'bridgeReady') {
      _bridgeLoaded = true;
    }
    else if (d.event === 'saved') {
      if (d.ok) {
        showToast('Icon saved! (' + (d.name || '?') + ')', 'success');
      } else {
        showToast('Save failed — HTTP ' + d.status, 'warn');
      }
    }
    else if (d.event === 'iconApplied') {
      swapPreview(d.iconURL);
      // Also try with our cached URL which is more reliable
      for (var ci = 0; ci < CLASSIC_ICONS.length; ci++) {
        if (CLASSIC_ICONS[ci].uuid === d.uuid) {
          var cached = findImageURL(CLASSIC_ICONS[ci]);
          if (cached) {
            swapPreview(cached);
            setTimeout(function () { swapPreview(cached); }, 200);
            setTimeout(function () { swapPreview(cached); }, 600);
          }
          break;
        }
      }
    }
    else if (d.event === 'cdnDiscovered') {
      /* CDN base discovered */
    }
  });

  function cmd(name, data) {
    var d = { cmd: name };
    if (data) { var ks = Object.keys(data); for (var i = 0; i < ks.length; i++) d[ks[i]] = data[ks[i]]; }
    window.dispatchEvent(new CustomEvent('__NCI_cmd', { detail: d }));
  }

  function swapPreview(iconURL) {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.closest && img.closest('[data-uia="profile-icon-carousel"]')) continue;
      if (img.hasAttribute('data-nci-uuid')) continue;
      if (img.src && img.src.indexOf('nflxso.net') !== -1 && img.src.indexOf('/dnm/api/v6/') !== -1)
        img.src = iconURL;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SUPPORT BANNER — permanently at the bottom of all carousels
  // ═══════════════════════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════════════════════
  // SUPPORT BANNER — shown after applying a classic icon (popup)
  // ═══════════════════════════════════════════════════════════════════════════
  var SUPPORT_BANNER_ID = 'nci-support-banner-popup';

  function isRetiredIcon(icon) {
    var nameLower = icon.name.toLowerCase().replace(/[\s'.\-?!]/g, '');
    if (nativeIconNames[nameLower]) return false;
    var noPre = icon.name.replace(/^S\d+\s+/, '');
    if (noPre !== icon.name && nativeIconNames[noPre.toLowerCase().replace(/[\s'.\-?!]/g, '')]) return false;
    var url = findImageURL(icon);
    if (url && nativeIconNames[url]) return false;
    return true;
  }

  function showSupportBanner(icon) {
    var existing = document.getElementById(SUPPORT_BANNER_ID);
    if (existing) existing.remove();

    var retired = isRetiredIcon(icon);
    var bannerLabel = retired ? 'Retired Icon Selected' : 'Icon Selected';

    var imgUrl = findImageURL(icon);
    var imgHtml = imgUrl
      ? '<img src="' + imgUrl + '" style="width:80px;height:80px;border-radius:6px;box-shadow:0 4px 20px rgba(229,9,20,0.5);flex-shrink:0;" />'
      : '<div style="width:80px;height:80px;border-radius:6px;background:#333;flex-shrink:0;"></div>';

    var banner = document.createElement('div');
    banner.id = SUPPORT_BANNER_ID;
    banner.innerHTML =
      '<div style="position:relative;max-width:420px;margin:0 auto;background:linear-gradient(135deg,#1a1a1a 0%,#2d0a0a 50%,#1a1a1a 100%);border:1px solid #e50914;border-radius:12px;padding:20px;box-shadow:0 8px 32px rgba(229,9,20,0.3),0 0 60px rgba(229,9,20,0.08);font-family:Netflix Sans,Helvetica Neue,Segoe UI,Roboto,sans-serif;animation:nci-banner-in 0.4s ease-out;">' +
        '<div style="display:flex;align-items:center;gap:16px;margin-bottom:14px;">' +
          imgHtml +
          '<div>' +
            '<div style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#e50914;font-weight:700;margin-bottom:4px;">' + bannerLabel + '</div>' +
            '<div style="font-size:18px;font-weight:700;color:#fff;line-height:1.2;">' + icon.name + '</div>' +
            '<div style="font-size:12px;color:#999;margin-top:2px;">' + icon.category + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="height:1px;background:linear-gradient(90deg,transparent,#e50914,transparent);margin:0 -4px 14px;"></div>' +
        '<div style="font-size:13px;color:#ccc;line-height:1.5;margin-bottom:14px;text-align:center;">' +
          'This extension is <span style="color:#fff;font-weight:600;">free &amp; community-supported</span>. ' +
          'If these retired icons bring you joy, consider fueling the project!' +
        '</div>' +
        '<a href="https://buymeacoffee.com/backslashrobotics" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:10px 0;background:linear-gradient(90deg,#e50914,#b20710);color:#fff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:700;letter-spacing:0.3px;transition:transform 0.15s,box-shadow 0.15s;box-shadow:0 4px 12px rgba(229,9,20,0.4);" onmouseover="this.style.transform=\'scale(1.02)\';this.style.boxShadow=\'0 6px 20px rgba(229,9,20,0.6)\'" onmouseout="this.style.transform=\'scale(1)\';this.style.boxShadow=\'0 4px 12px rgba(229,9,20,0.4)\'">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 010 8h-1"/><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>' +
          'Buy Me A Coffee!' +
        '</a>' +
      '</div>';

    banner.style.cssText = 'position:relative;z-index:2;margin:12px auto 16px;padding:0 16px;';

    if (!document.getElementById('nci-banner-style')) {
      var style = document.createElement('style');
      style.id = 'nci-banner-style';
      style.textContent = '@keyframes nci-banner-in{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}';
      document.head.appendChild(style);
    }

    var avatarSection = document.querySelector('button[data-uia="avatar+edit-button"]');
    var profileTopSection = null;
    if (avatarSection) {
      var parent = avatarSection.parentElement;
      for (var pi = 0; pi < 6 && parent; pi++) {
        if (parent.querySelector('input[data-uia="profile-name-entry"]') ||
            parent.querySelector('input[type="text"]') ||
            (parent.tagName === 'SECTION') ||
            (parent.getAttribute && parent.getAttribute('data-uia') === 'edit-profile-page')) {
          profileTopSection = parent;
          break;
        }
        parent = parent.parentElement;
      }
    }

    if (profileTopSection) {
      profileTopSection.appendChild(banner);
    } else {
      var editPage = document.querySelector('[data-uia="edit-profile-page"]');
      if (editPage) {
        if (editPage.firstChild) editPage.insertBefore(banner, editPage.children[1] || editPage.firstChild);
        else editPage.appendChild(banner);
      }
    }

    // Scroll to top so user sees the selected icon preview, not the footer
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // BOTTOM FOOTER BANNER — always visible below carousels
  // ═══════════════════════════════════════════════════════════════════════════
  var SCARLET_UUID = 'b6ee13b1-35c8-11ec-addf-122acdf951f1';

  function createBottomBanner(theme) {
    var banner = document.createElement('div');
    banner.setAttribute(NCI_ATTR, 'true');
    banner.id = 'nci-bottom-banner';
    banner.style.cssText = 'padding:24px 16px 40px;';

    var inner = document.createElement('div');
    inner.style.cssText = 'max-width:480px;margin:0 auto;background:linear-gradient(135deg,#1a1a1a 0%,#2d0a0a 50%,#1a1a1a 100%);border:1px solid #e50914;border-radius:12px;padding:20px 24px;box-shadow:0 8px 32px rgba(229,9,20,0.15),0 0 60px rgba(229,9,20,0.05);font-family:Netflix Sans,Helvetica Neue,Segoe UI,Roboto,sans-serif;';

    // Top row: icon + text
    var topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;align-items:center;gap:16px;margin-bottom:14px;';

    // Create image element — find src from the already-rendered Scarlet Chilleez in our carousel
    var footerImg = document.createElement('img');
    footerImg.style.cssText = 'width:64px;height:64px;border-radius:6px;box-shadow:0 4px 20px rgba(229,9,20,0.5);flex-shrink:0;';
    footerImg.alt = 'Scarlet Chilleez';

    // Try to find the already-loaded Scarlet icon in our carousel
    var scarletRendered = document.querySelector('img[data-nci-uuid="' + SCARLET_UUID + '"]');
    if (scarletRendered && scarletRendered.src) {
      footerImg.src = scarletRendered.src;
    } else {
      // Fallback to cache
      var scarletUrl = (imgCache['uuid:' + SCARLET_UUID]) || '';
      if (scarletUrl) footerImg.src = scarletUrl;
    }

    // Poll for the image if it hasn't loaded — carousel images load async
    var pollCount = 0;
    var pollTimer = setInterval(function () {
      pollCount++;
      if (pollCount > 20) { clearInterval(pollTimer); return; }
      if (footerImg.naturalWidth > 0 && footerImg.naturalHeight > 0) { clearInterval(pollTimer); return; }
      var rendered = document.querySelector('img[data-nci-uuid="' + SCARLET_UUID + '"]');
      if (rendered && rendered.src && rendered.naturalWidth > 0) {
        footerImg.src = rendered.src;
        clearInterval(pollTimer);
      }
    }, 1000);

    var textCol = document.createElement('div');
    textCol.innerHTML =
      '<div style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#e50914;font-weight:700;margin-bottom:4px;">Restore Retired Netflix Profile Icons</div>' +
      '<div style="font-size:15px;font-weight:700;color:#fff;line-height:1.3;">Enjoy these retired icons?</div>' +
      '<div style="font-size:12px;color:#999;margin-top:2px;">Help keep this extension running!</div>';

    topRow.appendChild(footerImg);
    topRow.appendChild(textCol);
    inner.appendChild(topRow);

    // Divider
    var hr = document.createElement('div');
    hr.style.cssText = 'height:1px;background:linear-gradient(90deg,transparent,#e50914,transparent);margin:0 -4px 14px;';
    inner.appendChild(hr);

    // Text
    var desc = document.createElement('div');
    desc.style.cssText = 'font-size:13px;color:#ccc;line-height:1.5;margin-bottom:14px;text-align:center;';
    desc.innerHTML = 'This extension is <span style="color:#fff;font-weight:600;">free & community-supported</span>. If these retired icons bring you joy, consider fueling the project!';
    inner.appendChild(desc);

    // CTA button
    var cta = document.createElement('a');
    cta.href = 'https://buymeacoffee.com/backslashrobotics';
    cta.target = '_blank';
    cta.rel = 'noopener';
    cta.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:10px 0;background:linear-gradient(90deg,#e50914,#b20710);color:#fff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:700;letter-spacing:0.3px;transition:transform 0.15s,box-shadow 0.15s;box-shadow:0 4px 12px rgba(229,9,20,0.4);';
    cta.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 010 8h-1"/><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>Buy Me A Coffee!';
    cta.addEventListener('mouseenter', function () { cta.style.transform = 'scale(1.02)'; cta.style.boxShadow = '0 6px 20px rgba(229,9,20,0.6)'; });
    cta.addEventListener('mouseleave', function () { cta.style.transform = 'scale(1)'; cta.style.boxShadow = '0 4px 12px rgba(229,9,20,0.4)'; });
    inner.appendChild(cta);

    banner.appendChild(inner);
    return banner;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // APPLY ICON
  // ═══════════════════════════════════════════════════════════════════════════
  function applyIcon(icon) {
    if (!_bridgeLoaded) { showToast('Extension loading...', 'warn'); return; }

    cmd('setToken', { uuid: icon.uuid, name: icon.name, key: icon.key });

    // Swap the preview image on the edit profile page with our cached image
    var cachedURL = findImageURL(icon);
    if (cachedURL) swapPreview(cachedURL);

    // Find a VISIBLE native button to click — hidden dups won't trigger Netflix's React handlers
    var nativeBtns = document.querySelectorAll('button[data-uia*="profile-icon-carousel+button"]:not([data-nci-id])');
    var nativeBtn = null;
    for (var nbi = 0; nbi < nativeBtns.length; nbi++) {
      if (nativeBtns[nbi].style.display !== 'none' && !nativeBtns[nbi].hasAttribute('data-nci-hidden-dup')) {
        nativeBtn = nativeBtns[nbi];
        break;
      }
    }
    if (nativeBtn) {
      nativeBtn.click();
      // Swap again after native click may have changed the preview back
      if (cachedURL) setTimeout(function () { swapPreview(cachedURL); }, 100);
      showToast('Selected "' + icon.name + '" — click Save to apply!', 'success');
    } else {
      showToast('"' + icon.name + '" armed — find Save button', 'success');
    }

    setTimeout(function () {
      showSupportBanner(icon);
      // Aggressively scroll to top — Netflix's click handler may fight us
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 300);
    // Repeat in case Netflix's handlers scroll after us
    setTimeout(function () { window.scrollTo(0, 0); }, 500);
    setTimeout(function () { window.scrollTo(0, 0); }, 800);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PLACEHOLDER GENERATOR
  // ═══════════════════════════════════════════════════════════════════════════
  function strColor(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
    return 'hsl(' + (h % 360) + ',45%,35%)';
  }

  function makePlaceholder(icon) {
    var c = document.createElement('canvas');
    c.width = 160; c.height = 160;
    var ctx = c.getContext('2d');
    ctx.fillStyle = strColor(icon.category);
    ctx.fillRect(0, 0, 160, 160);
    var grad = ctx.createLinearGradient(0, 0, 0, 160);
    grad.addColorStop(0, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1, 'rgba(0,0,0,0.15)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 160, 160);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var name = icon.name;
    if (name.length > 12) {
      ctx.font = 'bold 16px -apple-system,sans-serif';
      var words = name.split(/[\s\-]+/);
      var lines = [], cur = '';
      for (var wi = 0; wi < words.length; wi++) {
        var test = cur ? cur + ' ' + words[wi] : words[wi];
        if (test.length > 11 && cur) { lines.push(cur); cur = words[wi]; } else cur = test;
      }
      if (cur) lines.push(cur);
      var startY = 80 - ((lines.length - 1) * 11);
      for (var li = 0; li < lines.length; li++) ctx.fillText(lines[li], 80, startY + li * 22);
    } else {
      ctx.font = 'bold 20px -apple-system,sans-serif';
      ctx.fillText(name, 80, 80);
    }
    ctx.font = '11px -apple-system,sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText(icon.category, 80, 145);
    return c.toDataURL();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCROLL ARROWS
  // ═══════════════════════════════════════════════════════════════════════════
  var CHEVRON_LEFT = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" fill-rule="evenodd" d="m8.414 12 7.293 7.293-1.414 1.414-8-8a1 1 0 0 1 0-1.414l8-8 1.414 1.414z" clip-rule="evenodd"/></svg>';
  var CHEVRON_RIGHT = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" fill-rule="evenodd" d="m15.586 12-7.293 7.293 1.414 1.414 8-8a1 1 0 0 0 0-1.414l-8-8-1.414 1.414z" clip-rule="evenodd"/></svg>';

  function makeArrow(direction, theme, scrollTarget) {
    var isLeft = direction === 'left';
    var span = document.createElement('span');
    span.className = 'nci-arrow nci-arrow-' + direction;
    span.style.cssText = 'position:absolute;top:0;' + (isLeft ? 'left:0' : 'right:0') +
      ';height:100%;z-index:2;display:none;align-items:center;pointer-events:none;';

    var gradDiv = document.createElement('div');
    gradDiv.style.cssText = 'display:flex;align-items:center;padding:0 4px;height:100%;' +
      'background:linear-gradient(to ' + (isLeft ? 'right' : 'left') + ',' + theme.gradientFrom + ' 0%,' +
      theme.gradientFrom.replace('1)', '0.7)').replace(',1,', ',0.7,') + ' 40%,' + theme.gradientTo + ' 100%);';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.title = isLeft ? 'Scroll previous' : 'Scroll next';
    btn.style.cssText = 'pointer-events:auto;width:36px;height:36px;border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;' +
      'background:' + theme.arrowBg + ';color:' + theme.arrowColor + ';transition:background 0.15s;padding:0;';
    btn.innerHTML = isLeft ? CHEVRON_LEFT : CHEVRON_RIGHT;
    btn.addEventListener('mouseenter', function () { btn.style.background = theme.arrowHoverBg; });
    btn.addEventListener('mouseleave', function () { btn.style.background = theme.arrowBg; });
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      scrollTarget.scrollBy({ left: isLeft ? -400 : 400, behavior: 'smooth' });
    });

    gradDiv.appendChild(btn);
    span.appendChild(gradDiv);
    return span;
  }

  function updateArrowVisibility(region, items) {
    var leftArrow = region.querySelector('.nci-arrow-left');
    var rightArrow = region.querySelector('.nci-arrow-right');
    if (!leftArrow || !rightArrow) return;
    var canScroll = items.scrollWidth > items.clientWidth + 4;
    if (!canScroll) { leftArrow.style.display = 'none'; rightArrow.style.display = 'none'; return; }
    leftArrow.style.display = items.scrollLeft > 8 ? 'flex' : 'none';
    rightArrow.style.display = (items.scrollLeft + items.clientWidth < items.scrollWidth - 8) ? 'flex' : 'none';
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // CAROUSEL INJECTION
  // ═══════════════════════════════════════════════════════════════════════════
  var injected = false, paused = false, observer = null;
  var NCI_ATTR = 'data-nci-injected';

  function findPickerContainer() {
    var first = document.querySelector('[data-uia="profile-icon-carousel"]');
    if (!first) return null;
    var el = first.parentElement;
    while (el && el !== document.body) {
      if (el.querySelectorAll('[data-uia="profile-icon-carousel"]').length >= 2) return el;
      el = el.parentElement;
    }
    return first.parentElement;
  }

  function getByCategory() {
    var cats = {}, order = [];
    for (var i = 0; i < CLASSIC_ICONS.length; i++) {
      var ic = CLASSIC_ICONS[i];
      if (!cats[ic.category]) { cats[ic.category] = []; order.push(ic.category); }
      cats[ic.category].push(ic);
    }
    // Sort categories alphabetically
    order.sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
    return { cats: cats, order: order };
  }

  function buildRow(templateRow, catName, icons, theme) {
    var row = templateRow.cloneNode(true);
    row.setAttribute(NCI_ATTR, 'true');

    var heading = row.querySelector('[data-uia="profile-icon-carousel+title"]');
    if (heading) {
      var catId = 'nci-' + catName.replace(/[^a-zA-Z0-9]/g, '');
      heading.textContent = catName;
      heading.id = catId;
      heading.style.cssText = 'color:' + theme.textColor + ' !important;visibility:visible !important;opacity:1 !important;display:block !important;';
    }

    var region = row.querySelector('[data-uia="profile-icon-carousel+row"]');
    if (region && heading) region.setAttribute('aria-labelledby', heading.id);

    var items = row.querySelector('[data-uia="profile-icon-carousel+row+items"]');
    if (!items) return null;

    if (region) {
      var regionKids = Array.from(region.children);
      for (var rk = 0; rk < regionKids.length; rk++) {
        if (regionKids[rk].tagName === 'SPAN') regionKids[rk].remove();
      }
      region.style.position = 'relative';
    }

    var existingBtns = items.querySelectorAll('button');
    for (var ri = 0; ri < existingBtns.length; ri++) existingBtns[ri].remove();

    items.style.cssText = 'display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;overflow-y:hidden !important;height:128px;padding:0 16px;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;scrollbar-width:none;';

    var templateBtn = templateRow.querySelector('button[data-uia*="profile-icon-carousel+button"]');
    var templateImg = templateBtn ? templateBtn.querySelector('img') : null;
    var btnClass = templateBtn ? templateBtn.className : '';
    var imgClass = templateImg ? templateImg.className : '';

    var withImages = 0;
    for (var ii = 0; ii < icons.length; ii++) {
      (function (icon) {
        var btn = document.createElement('button');
        btn.setAttribute('data-uia', 'profile-icon-carousel+button+' + icon.name.replace(/[\s']/g, ''));
        btn.setAttribute('data-cl-view', 'editProfile');
        btn.setAttribute('data-nci-id', icon.id);
        btn.setAttribute('data-nci-cat', catName);
        btn.className = btnClass;
        btn.style.cssText = 'width:128px;height:128px;min-width:128px;max-width:128px;flex-shrink:0;padding:0;margin:0 16px 0 0;border:none;background:transparent;cursor:pointer;display:flex;box-sizing:border-box;';

        var img = document.createElement('img');
        img.className = imgClass;
        img.alt = icon.name;
        img.setAttribute('data-nci-uuid', icon.uuid);
        img.style.cssText = 'width:128px;height:128px;border-radius:4px;display:block;object-fit:fill;';

        var cachedURL = findImageURL(icon);
        if (cachedURL) { img.src = cachedURL; withImages++; }
        else { img.src = makePlaceholder(icon); }

        btn.appendChild(img);
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          var all = document.querySelectorAll('[data-uia*="profile-icon-carousel+button"]');
          for (var bi = 0; bi < all.length; bi++) all[bi].removeAttribute('aria-pressed');
          btn.setAttribute('aria-pressed', 'true');
          applyIcon(icon);
        });
        items.appendChild(btn);
      })(icons[ii]);
    }

    if (region) {
      region.appendChild(makeArrow('left', theme, items));
      region.appendChild(makeArrow('right', theme, items));
      items.addEventListener('scroll', function () { updateArrowVisibility(region, items); });
      setTimeout(function () { updateArrowVisibility(region, items); }, 100);
      setTimeout(function () { updateArrowVisibility(region, items); }, 500);
    }

    return { row: row, withImages: withImages };
  }

  function createDivider(theme) {
    var divider = document.createElement('div');
    divider.setAttribute(NCI_ATTR, 'true');
    divider.setAttribute('data-nci-divider', 'true');
    divider.style.cssText = 'padding:32px 16px 12px 16px;';

    var header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;gap:14px;';

    var line1 = document.createElement('div');
    line1.style.cssText = 'flex:1;height:3px;background:linear-gradient(to right, transparent, #e50914);border-radius:2px;';

    var badge = document.createElement('div');
    badge.style.cssText = 'display:flex;align-items:center;gap:12px;padding:10px 24px;border:2px solid #e50914;border-radius:8px;background:' +
      (theme.dark ? 'rgba(229,9,20,0.1)' : 'rgba(229,9,20,0.06)') + ';';
    var title = document.createElement('span');
    title.style.cssText = 'font-size:27px;font-weight:800;color:#e50914;letter-spacing:0.3px;white-space:nowrap;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
    title.textContent = 'Retired Icons';
    var ver = document.createElement('span');
    ver.style.cssText = 'font-size:11px;font-weight:700;color:' + (theme.dark ? 'rgba(229,9,20,0.8)' : '#e50914') + ';white-space:nowrap;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:3px 8px;border-radius:6px;border:1px solid ' + (theme.dark ? 'rgba(229,9,20,0.3)' : 'rgba(229,9,20,0.25)') + ';background:' + (theme.dark ? 'rgba(229,9,20,0.08)' : 'rgba(229,9,20,0.05)') + ';letter-spacing:0.5px;';
    ver.textContent = 'v1.0';
    badge.appendChild(title);
    badge.appendChild(ver);

    var line2 = document.createElement('div');
    line2.style.cssText = 'flex:1;height:3px;background:linear-gradient(to left, transparent, #e50914);border-radius:2px;';

    header.appendChild(line1);
    header.appendChild(badge);
    header.appendChild(line2);
    divider.appendChild(header);

    // Icon count stats
    var nativeCount = document.querySelectorAll('[data-uia="profile-icon-carousel"]:not([' + NCI_ATTR + ']) button[data-uia*="profile-icon-carousel+button"]').length;
    var ourCount = CLASSIC_ICONS.length;
    var stats = document.createElement('div');
    stats.style.cssText = 'text-align:center;margin-top:8px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:18px;color:' + (theme.dark ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.55)') + ';letter-spacing:0.3px;font-weight:500;';
    var statsText = ourCount + ' total icons';
    if (nativeCount > 0) statsText += '  ·  ' + (ourCount - nativeCount) + ' icons retired by Netflix';
    stats.textContent = statsText;
    divider.appendChild(stats);

    return divider;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SEARCH & FILTER BAR
  // ═══════════════════════════════════════════════════════════════════════════
  var FILTER_DEFS = [
    { group: 'Row1',  filters: [
      { id: 'male',     label: 'Men',          icon: '👨' },
      { id: 'female',   label: 'Women',        icon: '👩' },
      { id: 'kids',     label: 'For Kids',     icon: '🧒' },
      { id: 'animated', label: 'Animated',     icon: '🎨' },
      { id: 'live',     label: 'Live Action',  icon: '🎬' },
    ]},
    { group: 'Row2', filters: [
      { id: 'animal',   label: 'Animals',      icon: '🐾' },
      { id: 'cat',      label: 'Cats',         icon: '🐱' },
      { id: 'dog',      label: 'Dogs',         icon: '🐶' },
      { id: 'object',   label: 'Objects',      icon: '🔮' },
    ]},
  ];

  function createSearchFilter(theme) {
    var wrapper = document.createElement('div');
    wrapper.setAttribute(NCI_ATTR, 'true');
    wrapper.id = 'nci-search-filter';
    wrapper.style.cssText = 'padding:12px 16px 6px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';

    // Main layout: left column (search + filters) + right column (support banner)
    var mainRow = document.createElement('div');
    mainRow.style.cssText = 'display:flex;align-items:stretch;justify-content:center;gap:20px;max-width:1000px;margin:0 auto;flex-wrap:wrap;';

    // Left column: search + filters + counter
    var leftCol = document.createElement('div');
    leftCol.style.cssText = 'flex:1;min-width:300px;max-width:600px;';

    // Search input row
    var searchRow = document.createElement('div');
    searchRow.style.cssText = 'position:relative;margin-bottom:14px;';

    var searchIcon = document.createElement('span');
    searchIcon.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="' + (theme.dark ? '#999' : '#666') + '" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
    searchIcon.style.cssText = 'position:absolute;left:14px;top:50%;transform:translateY(-50%);pointer-events:none;display:flex;';

    var input = document.createElement('input');
    input.type = 'text';
    input.id = 'nci-search-input';
    input.placeholder = 'Search by name, show, or movie...';
    input.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 14px 10px 40px;border-radius:8px;border:1.5px solid ' + (theme.dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)') + ';background:' + (theme.dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)') + ';color:' + theme.textColor + ';font-size:14px;outline:none;transition:border-color 0.2s,box-shadow 0.2s;font-family:inherit;';

    var clearBtn = document.createElement('button');
    clearBtn.id = 'nci-search-clear';
    clearBtn.innerHTML = '\u2715';
    clearBtn.style.cssText = 'position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;color:' + (theme.dark ? '#999' : '#666') + ';font-size:16px;cursor:pointer;padding:4px 6px;display:none;line-height:1;';

    input.addEventListener('focus', function () {
      input.style.borderColor = '#e50914';
      input.style.boxShadow = '0 0 0 3px rgba(229,9,20,0.15)';
    });
    input.addEventListener('blur', function () {
      input.style.borderColor = theme.dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)';
      input.style.boxShadow = 'none';
    });

    var debounceTimer = null;
    input.addEventListener('input', function () {
      clearBtn.style.display = input.value ? 'block' : 'none';
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        searchQuery = input.value.trim().toLowerCase();
        applyFilters();
      }, 150);
    });
    clearBtn.addEventListener('click', function () {
      input.value = '';
      clearBtn.style.display = 'none';
      searchQuery = '';
      applyFilters();
      input.focus();
    });

    searchRow.appendChild(searchIcon);
    searchRow.appendChild(input);
    searchRow.appendChild(clearBtn);
    leftCol.appendChild(searchRow);

    // Filter pills area
    var filtersWrap = document.createElement('div');
    filtersWrap.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:6px;';

    // "All" reset pill
    var allPill = document.createElement('button');
    allPill.id = 'nci-filter-all';
    allPill.textContent = 'All';
    allPill.style.cssText = makePillStyle(true, theme);
    allPill.addEventListener('click', function () {
      activeFilters = {};
      searchQuery = '';
      input.value = '';
      clearBtn.style.display = 'none';
      updatePillStates(filtersWrap, theme);
      applyFilters();
    });
    filtersWrap.appendChild(allPill);

    for (var gi = 0; gi < FILTER_DEFS.length; gi++) {
      var group = FILTER_DEFS[gi];

      // Line break between groups
      if (gi > 0) {
        var br = document.createElement('div');
        br.style.cssText = 'width:100%;height:0;';
        filtersWrap.appendChild(br);
      }

      for (var fi = 0; fi < group.filters.length; fi++) {
        (function (f) {
          var pill = document.createElement('button');
          pill.setAttribute('data-nci-filter', f.id);
          pill.innerHTML = f.icon + ' ' + f.label;
          pill.style.cssText = makePillStyle(false, theme);
          pill.addEventListener('click', function () {
            var wasActive = !!activeFilters[f.id];
            activeFilters = {}; // Clear all — single select only
            if (!wasActive) { activeFilters[f.id] = true; }
            updatePillStates(filtersWrap, theme);
            applyFilters();
          });
          filtersWrap.appendChild(pill);
        })(group.filters[fi]);
      }
    }

    leftCol.appendChild(filtersWrap);

    // Results counter
    var counter = document.createElement('div');
    counter.id = 'nci-filter-count';
    counter.style.cssText = 'text-align:center;font-size:12px;color:' + theme.mutedColor + ';margin-top:8px;min-height:18px;transition:opacity 0.2s;';
    leftCol.appendChild(counter);

    mainRow.appendChild(leftCol);

    // Right column: support banner (matches bottom banner style)
    var rightCol = document.createElement('div');
    rightCol.style.cssText = 'flex-shrink:0;width:280px;display:flex;align-items:stretch;';

    var inner = document.createElement('div');
    inner.style.cssText = 'width:100%;background:linear-gradient(135deg,#1a1a1a 0%,#2d0a0a 50%,#1a1a1a 100%);border:1px solid #e50914;border-radius:12px;padding:20px 24px;box-shadow:0 8px 32px rgba(229,9,20,0.15),0 0 60px rgba(229,9,20,0.05);font-family:Netflix Sans,Helvetica Neue,Segoe UI,Roboto,sans-serif;display:flex;flex-direction:column;justify-content:center;';

    // Top row: icon + text
    var bannerTop = document.createElement('div');
    bannerTop.style.cssText = 'display:flex;align-items:center;gap:14px;margin-bottom:12px;';

    var bannerImg = document.createElement('img');
    bannerImg.style.cssText = 'width:56px;height:56px;border-radius:6px;box-shadow:0 4px 20px rgba(229,9,20,0.5);flex-shrink:0;';
    bannerImg.alt = 'Scarlet Chilleez';

    var scarletRendered = document.querySelector('img[data-nci-uuid="' + SCARLET_UUID + '"]');
    if (scarletRendered && scarletRendered.src) {
      bannerImg.src = scarletRendered.src;
    } else {
      var scarletUrl = (imgCache['uuid:' + SCARLET_UUID]) || '';
      if (scarletUrl) bannerImg.src = scarletUrl;
    }

    var pollCount = 0;
    var pollTimer = setInterval(function () {
      pollCount++;
      if (pollCount > 20) { clearInterval(pollTimer); return; }
      if (bannerImg.naturalWidth > 0 && bannerImg.naturalHeight > 0) { clearInterval(pollTimer); return; }
      var rendered = document.querySelector('img[data-nci-uuid="' + SCARLET_UUID + '"]');
      if (rendered && rendered.src && rendered.naturalWidth > 0) {
        bannerImg.src = rendered.src;
        clearInterval(pollTimer);
      }
    }, 1000);

    var bannerTextCol = document.createElement('div');
    bannerTextCol.innerHTML =
      '<div style="font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#e50914;font-weight:700;margin-bottom:3px;">Retired Icons</div>' +
      '<div style="font-size:14px;font-weight:700;color:#fff;line-height:1.3;">Enjoy these icons?</div>' +
      '<div style="font-size:11px;color:#999;margin-top:2px;">Help keep it running!</div>';

    bannerTop.appendChild(bannerImg);
    bannerTop.appendChild(bannerTextCol);
    inner.appendChild(bannerTop);

    // Divider
    var bannerHr = document.createElement('div');
    bannerHr.style.cssText = 'height:1px;background:linear-gradient(90deg,transparent,#e50914,transparent);margin:0 -4px 12px;';
    inner.appendChild(bannerHr);

    // Description
    var bannerDesc = document.createElement('div');
    bannerDesc.style.cssText = 'font-size:12px;color:#ccc;line-height:1.5;margin-bottom:12px;text-align:center;';
    bannerDesc.innerHTML = 'This extension is <span style="color:#fff;font-weight:600;">free & community-supported</span>.';
    inner.appendChild(bannerDesc);

    // CTA button
    var bannerCta = document.createElement('a');
    bannerCta.href = 'https://buymeacoffee.com/backslashrobotics';
    bannerCta.target = '_blank';
    bannerCta.rel = 'noopener';
    bannerCta.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:9px 0;background:linear-gradient(90deg,#e50914,#b20710);color:#fff;text-decoration:none;border-radius:6px;font-size:13px;font-weight:700;letter-spacing:0.3px;transition:transform 0.15s,box-shadow 0.15s;box-shadow:0 4px 12px rgba(229,9,20,0.4);';
    bannerCta.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 010 8h-1"/><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>Buy Me A Coffee!';
    bannerCta.addEventListener('mouseenter', function () { bannerCta.style.transform = 'scale(1.02)'; bannerCta.style.boxShadow = '0 6px 20px rgba(229,9,20,0.6)'; });
    bannerCta.addEventListener('mouseleave', function () { bannerCta.style.transform = 'scale(1)'; bannerCta.style.boxShadow = '0 4px 12px rgba(229,9,20,0.4)'; });
    inner.appendChild(bannerCta);

    rightCol.appendChild(inner);
    mainRow.appendChild(rightCol);

    wrapper.appendChild(mainRow);

    return wrapper;
  }


  function makePillStyle(isActive, theme) {
    if (isActive) {
      return 'display:inline-flex;align-items:center;gap:3px;padding:6px 14px;border-radius:20px;border:1.5px solid #e50914;cursor:pointer;font-size:12px;font-weight:600;font-family:inherit;transition:all 0.15s;background:#e50914;color:#fff;box-shadow:0 2px 8px rgba(229,9,20,0.3);';
    }
    return 'display:inline-flex;align-items:center;gap:3px;padding:6px 14px;border-radius:20px;border:1.5px solid ' + (theme.dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)') + ';cursor:pointer;font-size:12px;font-weight:500;font-family:inherit;transition:all 0.15s;background:' + (theme.dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)') + ';color:' + (theme.dark ? '#ccc' : '#444') + ';box-shadow:none;';
  }

  function updatePillStates(filtersWrap, theme) {
    var hasActive = Object.keys(activeFilters).length > 0;
    var allBtn = document.getElementById('nci-filter-all');
    if (allBtn) allBtn.style.cssText = makePillStyle(!hasActive, theme);

    var pills = filtersWrap.querySelectorAll('[data-nci-filter]');
    for (var i = 0; i < pills.length; i++) {
      var fid = pills[i].getAttribute('data-nci-filter');
      pills[i].style.cssText = makePillStyle(!!activeFilters[fid], theme);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // APPLY FILTERS — hide/show icons & carousels
  // ═══════════════════════════════════════════════════════════════════════════
  function getIconTags(uuid) {
    var raw = tagData[uuid];
    return raw ? raw.split(',') : [];
  }

  function applyFilters() {
    var filterKeys = Object.keys(activeFilters);
    var hasFilters = filterKeys.length > 0;
    var hasSearch = searchQuery.length > 0;
    var isFiltering = hasFilters || hasSearch;

    var totalVisible = 0;

    // Process each NCI carousel row
    var rows = document.querySelectorAll('[data-uia="profile-icon-carousel"][' + NCI_ATTR + ']');
    for (var ri = 0; ri < rows.length; ri++) {
      var row = rows[ri];
      var btns = row.querySelectorAll('button[data-nci-id]');
      var rowVisibleCount = 0;

      for (var bi = 0; bi < btns.length; bi++) {
        var btn = btns[bi];
        var img = btn.querySelector('img[data-nci-uuid]');
        if (!img) continue;
        var uuid = img.getAttribute('data-nci-uuid');
        var name = (img.alt || '').toLowerCase();
        var cat = (btn.getAttribute('data-nci-cat') || '').toLowerCase();

        var show = true;

        // Search match: name OR category contains the query
        if (hasSearch) {
          show = name.indexOf(searchQuery) !== -1 || cat.indexOf(searchQuery) !== -1;
        }

        // Filter match: icon must have ALL selected filters (AND logic)
        if (show && hasFilters) {
          var tags = ',' + getIconTags(uuid) + ','; // Wrap with commas for whole-word match
          for (var fi = 0; fi < filterKeys.length; fi++) {
            if (tags.indexOf(',' + filterKeys[fi] + ',') === -1) { show = false; break; }
          }
        }

        btn.style.display = show ? 'flex' : 'none';
        if (show) rowVisibleCount++;
      }

      // Hide the entire carousel row if no icons are visible
      row.style.display = (isFiltering && rowVisibleCount === 0) ? 'none' : '';
      totalVisible += rowVisibleCount;

      // Update scroll arrows for this row since visible content changed
      var region = row.querySelector('[data-uia="profile-icon-carousel+row"]');
      var items = row.querySelector('[data-uia="profile-icon-carousel+row+items"]');
      if (region && items) {
        setTimeout((function (r, it) { return function () { updateArrowVisibility(r, it); }; })(region, items), 50);
      }
    }

    // Update counter
    var counter = document.getElementById('nci-filter-count');
    if (counter) {
      if (isFiltering) {
        counter.textContent = totalVisible + ' of ' + CLASSIC_ICONS.length + ' icons';
        counter.style.opacity = '1';
      } else {
        counter.textContent = '';
        counter.style.opacity = '0';
      }
    }
  }

  function inject() {
    if (injected) return;
    var container = findPickerContainer();
    if (!container) return;
    if (container.querySelector('[' + NCI_ATTR + ']')) { injected = true; return; }

    var nativeRows = container.querySelectorAll('[data-uia="profile-icon-carousel"]:not([' + NCI_ATTR + '])');
    var templateRow = null;
    for (var ri = 0; ri < nativeRows.length; ri++) {
      if (nativeRows[ri].querySelectorAll('button[data-uia*="profile-icon-carousel+button"]').length > 0) {
        templateRow = nativeRows[ri]; break;
      }
    }
    if (!templateRow) return;

    var theme = getTheme();

    paused = true;
    injected = true;

    var catData = getByCategory();
    var fragment = document.createDocumentFragment();
    var totalAdded = 0, totalImages = 0;

    fragment.appendChild(createDivider(theme));
    fragment.appendChild(createSearchFilter(theme));

    for (var ci = 0; ci < catData.order.length; ci++) {
      var catName = catData.order[ci];
      var icons = catData.cats[catName];
      if (icons.length === 0) continue;

      var result = buildRow(templateRow, catName, icons, theme);
      if (result && result.row) {
        fragment.appendChild(result.row);
        totalAdded += icons.length;
        totalImages += result.withImages;
      }
    }

    container.appendChild(fragment);
    container.appendChild(createBottomBanner(theme));
    snapshotNativeIcons();
    hideNativeDuplicates();
    setTimeout(function () { paused = false; }, 600);
    showToast(totalAdded + ' retired icons added', 'success');
  }

  function startObserver() {
    if (observer) return;
    observer = new MutationObserver(function () {
      if (paused) return;
      if (!document.querySelector('[' + NCI_ATTR + ']')) injected = false;
      if (!injected) inject();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // BRIDGE INJECTION — inject page-bridge.js into page context
  // ═══════════════════════════════════════════════════════════════════════════
  function injectBridge() {
    if (document.getElementById('nci-page-bridge')) return;
    var s = document.createElement('script');
    s.id = 'nci-page-bridge';
    s.src = chrome.runtime.getURL('page-bridge.js');
    (document.head || document.documentElement).appendChild(s);
  }

  function shouldActivate() {
    return /netflix\.com\/(settings\/profile|profiles\/edit|ManageProfiles|EditProfiles|YourAccount|profile)/i.test(location.href);
  }

  function activate() {
    injectBridge();
    injected = false;
    startObserver();
    inject();
    [800, 2000, 4000].forEach(function (d) { setTimeout(inject, d); });
  }

  var lastUrl = location.href;
  new MutationObserver(function () {
    if (location.href !== lastUrl) { lastUrl = location.href; injected = false; if (shouldActivate()) activate(); }
  }).observe(document.body, { childList: true, subtree: true });

  // ═══════════════════════════════════════════════════════════════════════════
  // TOAST
  // ═══════════════════════════════════════════════════════════════════════════
  function showToast(msg, type) {
    var existing = document.getElementById('nci-toast');
    if (existing) existing.remove();
    var t = document.createElement('div'); t.id = 'nci-toast';
    t.className = 'nci-toast nci-toast-' + (type || 'info'); t.textContent = msg;
    document.body.appendChild(t); t.offsetHeight; t.classList.add('nci-toast-visible');
    setTimeout(function () {
      t.classList.remove('nci-toast-visible');
      setTimeout(function () { if (t.parentNode) t.remove(); }, 400);
    }, 4000);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // INIT
  // ═══════════════════════════════════════════════════════════════════════════
  console.log('[Llama Old Netflix Icons] v1.0 — ' + CLASSIC_ICONS.length + ' icons ready');
  if (shouldActivate()) {
    activate();
  }
})();
