/* Travel Hull — Wave 14F R2: 12-Month AU School-Holiday Calendar & Airline Link Builder
   + Direct Multi-Hub Airline Deep-Link Builder (BNE | SYD | MEL | OOL)
   $0 API fees, zero ghost OTAs, cross-references 2026–2027 QLD/NSW/VIC/NZ school-holiday dates,
   mapped regional wet/dry seasons (never defaulting unmapped places), and BITRE load-factor rhythm
   clearly labelled by departure hub from l3f.js. */
(function () {
  'use strict';

  var root = document.getElementById('thFlightHeatmap');
  if (!root) return;

  var STORAGE_KEY = 'th_heatmap_pref_v1';
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MFULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  var HUBS = [
    { code: 'BNE', name: 'Brisbane' },
    { code: 'SYD', name: 'Sydney' },
    { code: 'MEL', name: 'Melbourne' },
    { code: 'OOL', name: 'Gold Coast' }
  ];

  /* 2027 AU/NZ public school-holiday reference dates (QLD, NSW, VIC, NZ) */
  var SCHOOL_HOLIDAYS = [
    { peak: true, day: 12, dates: '1–26 Jan (QLD/VIC/NSW/NZ)', note: 'Summer holidays (QLD/VIC to 25 Jan; NSW/NZ to late Jan)' },
    { peak: false, day: 12, dates: 'Term 1 school weeks', note: 'Term 1 back to school across AU & NZ' },
    { peak: true, day: 27, dates: 'QLD/VIC from 26 Mar 2027', note: 'Term 1 weeks early Mar; QLD/VIC holidays start 26 Mar 2027 (Easter)' },
    { peak: true, day: 12, dates: '1–26 Apr (QLD/VIC/NSW/NZ)', note: 'Term 1 / Easter school holidays (QLD/VIC to 11 Apr; NSW 10–26 Apr)' },
    { peak: false, day: 12, dates: 'Term 2 school weeks', note: 'Term 2 school weeks — outside AU/NZ breaks' },
    { peak: false, day: 12, dates: 'Term 2 (QLD/VIC from 26 Jun)', note: 'Term 2 weeks (QLD/VIC winter break begins 26 Jun)' },
    { peak: true, day: 10, dates: '26 Jun–18 Jul (QLD/VIC/NSW/NZ)', note: 'Winter school holidays (QLD/VIC to 11 Jul; NSW 3–18 Jul)' },
    { peak: false, day: 12, dates: 'Term 3 school weeks', note: 'Term 3 school weeks across AU & NZ' },
    { peak: true, day: 19, dates: 'QLD/VIC from 18 Sep; NSW/NZ late Sep', note: 'Spring school holidays (QLD/VIC from 18 Sep; NSW/NZ from 25 Sep)' },
    { peak: false, day: 14, dates: 'Term 4 after early-Oct tail', note: 'Early-Oct NSW/NZ break tail (to 10 Oct), then Term 4' },
    { peak: false, day: 12, dates: 'Term 4 school weeks', note: 'Term 4 pre-summer school weeks' },
    { peak: true, day: 12, dates: 'Mid-late Dec (QLD/NSW/VIC/NZ)', note: 'Christmas & summer holidays (QLD from 11 Dec; NSW/VIC from 18 Dec)' }
  ];

  /* Mapped regional wet/monsoon profiles (0-indexed: 0=Jan .. 11=Dec).
     Unmapped destinations get NO seasonal climate claim. */
  var WET_PROFILE = {
    bali_wet: { months: [0, 1, 2, 10, 11], label: 'Wet season (Nov–Mar)', dryLabel: 'Drier seasonal window (Apr–Oct)' },
    thailand_sw: { months: [4, 5, 6, 7, 8, 9], label: 'SW monsoon wet (May–Oct)', dryLabel: 'Drier seasonal window (Nov–Apr)' },
    samui_ne: { months: [9, 10, 11], label: 'NE monsoon wet (Oct–Dec)', dryLabel: 'Drier seasonal window (Jan–Sep)' },
    trop_au: { months: [0, 1, 2, 11], label: 'Tropical wet (Dec–Mar)', dryLabel: 'Tropical dry season (Apr–Nov)' },
    pacific_wet: { months: [0, 1, 2, 3, 10, 11], label: 'South Pacific wet (Nov–Apr)', dryLabel: 'Drier trade-wind season (May–Oct)' },
    vietnam_n: { months: [4, 5, 6, 7, 8], label: 'Summer rain (May–Sep)', dryLabel: 'Drier seasonal window (Oct–Apr)' },
    vietnam_s: { months: [4, 5, 6, 7, 8, 9], label: 'Wet season (May–Oct)', dryLabel: 'Drier seasonal window (Nov–Apr)' },
    vietnam_c: { months: [8, 9, 10, 11], label: 'Central rain (Sep–Dec)', dryLabel: 'Drier seasonal window (Jan–Aug)' },
    japan_rain: { months: [5, 8], label: 'Tsuyu rain (Jun) / typhoon (Sep)', dryLabel: 'Outside peak rain months' },
    korea_rain: { months: [6, 7], label: 'Monsoon rain (Jul–Aug)', dryLabel: 'Outside monsoon months' },
    hk_rain: { months: [4, 5, 6, 7, 8], label: 'Humid typhoon wet (May–Sep)', dryLabel: 'Drier cooler season (Oct–Apr)' },
    equatorial: { months: [10, 11, 0], label: 'NE monsoon rain (Nov–Jan)', dryLabel: 'Lower-rain window (Feb–Oct)' },
    eu_winter: { months: [10, 11, 0, 1], label: 'Cooler wet winter (Nov–Feb)', dryLabel: 'Warmer drier window (Mar–Oct)' },
    au_south_wet: { months: [5, 6, 7], label: 'Cooler winter rain (Jun–Aug)', dryLabel: 'Warmer drier months (Sep–May)' },
    arid: { months: [], label: 'Arid / mostly dry year-round', dryLabel: 'Arid / mostly dry year-round' }
  };

  var DEST_WET = {
    bali: 'bali_wet', ubud: 'bali_wet',
    phuket: 'thailand_sw', bangkok: 'thailand_sw', chiangmai: 'thailand_sw', kohsamui: 'samui_ne',
    cairns: 'trop_au', portdouglas: 'trop_au', whitsundays: 'trop_au', townsville: 'trop_au', darwin: 'trop_au', broome: 'trop_au',
    nadi: 'pacific_wet', portvila: 'pacific_wet', noumea: 'pacific_wet', rarotonga: 'pacific_wet',
    hanoi: 'vietnam_n', hcmc: 'vietnam_s', hoian: 'vietnam_c',
    tokyo: 'japan_rain', osaka: 'japan_rain', kyoto: 'japan_rain', niseko: 'japan_rain',
    seoul: 'korea_rain', hongkong: 'hk_rain',
    singapore: 'equatorial', kl: 'equatorial',
    london: 'eu_winter', paris: 'eu_winter', rome: 'eu_winter', barcelona: 'eu_winter', athens: 'eu_winter',
    perth: 'au_south_wet', margaretriver: 'au_south_wet', adelaide: 'au_south_wet', melbourne: 'au_south_wet',
    greatoceanroad: 'au_south_wet', phillipisland: 'au_south_wet', hobart: 'au_south_wet', launceston: 'au_south_wet',
    auckland: 'au_south_wet', wellington: 'au_south_wet', rotorua: 'au_south_wet', christchurch: 'au_south_wet', queenstown: 'au_south_wet',
    dubai: 'arid', uluru: 'arid', alice: 'arid', lasvegas: 'arid'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function loadPref() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function savePref(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  var pref = loadPref();
  var state = {
    hub: ['BNE', 'SYD', 'MEL', 'OOL'].indexOf(pref.hub) >= 0 ? pref.hub : 'BNE',
    month: typeof pref.month === 'number' && pref.month >= 0 && pref.month <= 11 ? pref.month : 4,
    nights: [4, 7, 10, 14].indexOf(pref.nights) >= 0 ? pref.nights : 7,
    isOpen: location.hash === '#flight-heatmap'
  };

  function getDestRecord() {
    if (window.THAirportPack && window.THAirportPack.getDest) {
      return window.THAirportPack.getDest();
    }
    return ['sydney', 'Sydney', 'Australia', 'AU', 'AUD', 1, 'SYD'];
  }

  function hubName(code) {
    for (var i = 0; i < HUBS.length; i++) {
      if (HUBS[i].code === code) return HUBS[i].name;
    }
    return code;
  }

  /* Compute next sensible travel dates aligned to holiday/month timing,
     capped inside a realistic ~11-month (~325-day) airline booking window. */
  function travelWindow(monthIdx, nights) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var hol = SCHOOL_HOLIDAYS[monthIdx] || { day: 12 };
    var targetDay = hol.day || 12;
    var yr = today.getFullYear();
    var dep = new Date(yr, monthIdx, targetDay);
    if (dep <= new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3)) {
      yr += 1;
      dep = new Date(yr, monthIdx, targetDay);
    }

    var maxDep = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 325);
    var capped = false;
    if (dep > maxDep) {
      dep = maxDep;
      capped = true;
    }
    var ret = new Date(dep.getFullYear(), dep.getMonth(), dep.getDate() + nights);

    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function iso(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
    function mmddyyyy(dt) { return pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()) + '-' + dt.getFullYear(); }
    function yymmdd(dt) { return String(dt.getFullYear()).slice(-2) + pad(dt.getMonth() + 1) + pad(dt.getDate()); }
    function human(dt) { return dt.getDate() + ' ' + MONTHS[dt.getMonth()] + ' ' + dt.getFullYear(); }

    return {
      year: dep.getFullYear(),
      depIso: iso(dep),
      retIso: iso(ret),
      depVirgin: mmddyyyy(dep),
      retVirgin: mmddyyyy(ret),
      depSky: yymmdd(dep),
      retSky: yymmdd(ret),
      capped: capped,
      label: human(dep) + ' – ' + human(ret)
    };
  }

  /* Build 5 direct pre-filled airline / flight search URLs ($0 API fees, zero ghost OTAs) */
  function buildDeepLinks(hub, destIata, destName, win) {
    var city = destName.replace(/ \(.*/, '');
    var originLabel = hubName(hub) + ' (' + hub + ')';
    var destLabel = city + ' (' + destIata + ')';
    var qGf = 'Flights from ' + originLabel + ' to ' + destLabel + ' on ' + win.depIso + ' returning ' + win.retIso;
    return [
      {
        id: 'google',
        name: 'Google Flights',
        primary: true,
        url: 'https://www.google.com/travel/flights?q=' + encodeURIComponent(qGf) + '&curr=AUD&hl=en-AU'
      },
      {
        id: 'skyscanner',
        name: 'Skyscanner AU',
        primary: false,
        url: 'https://www.skyscanner.com.au/transport/flights/' + hub.toLowerCase() + '/' + destIata.toLowerCase() + '/' + win.depSky + '/' + win.retSky + '/?adults=1&cabinclass=economy&rtn=1&currency=AUD'
      },
      {
        id: 'qantas',
        name: 'Qantas Direct',
        primary: false,
        url: 'https://www.qantas.com/au/en/book-a-trip/flights.html?departureAirportCode=' + encodeURIComponent(hub) + '&arrivalAirportCode=' + encodeURIComponent(destIata) + '&departureDate=' + win.depIso + '&returnDate=' + win.retIso + '&travelClass=ECO&adults=1&tripType=R'
      },
      {
        id: 'jetstar',
        name: 'Jetstar Direct',
        primary: false,
        url: 'https://booking.jetstar.com/au/en/booking/search-flights?Origin1=' + encodeURIComponent(hub) + '&Destination1=' + encodeURIComponent(destIata) + '&DepartureDate1=' + win.depIso + '&Origin2=' + encodeURIComponent(destIata) + '&Destination2=' + encodeURIComponent(hub) + '&DepartureDate2=' + win.retIso + '&Adults=1&Currency=AUD'
      },
      {
        id: 'virgin',
        name: 'Virgin Australia',
        primary: false,
        url: 'https://book.virginaustralia.com/dx/VADX/#/flight-selection?journeyType=round-trip&origin=' + encodeURIComponent(hub) + '&destination=' + encodeURIComponent(destIata) + '&date=' + win.depVirgin + '&date1=' + win.retVirgin + '&ADT=1&class=Economy&currency=AUD'
      }
    ];
  }

  function routeMedianDelta(r) {
    if (!r || !r.rhythm) return 0;
    var vals = MONTHS.map(function (m) { return r.rhythm[m]; }).filter(function (v) { return typeof v === 'number'; });
    if (!vals.length) return 0;
    vals.sort(function (a, b) { return a - b; });
    var mid = Math.floor(vals.length / 2);
    return vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
  }

  function classifyMonth(destId, mIdx) {
    var hol = SCHOOL_HOLIDAYS[mIdx];
    var wetKey = Object.prototype.hasOwnProperty.call(DEST_WET, destId) ? DEST_WET[destId] : null;
    var wetProf = wetKey ? WET_PROFILE[wetKey] : null;
    var isWet = !!(wetProf && wetProf.months.indexOf(mIdx) >= 0);

    var r = (window.QUIET && window.QUIET.routes && window.QUIET.routes[destId]) || null;
    var delta = r && typeof r.rhythm[MONTHS[mIdx]] === 'number' ? r.rhythm[MONTHS[mIdx]] : null;
    var medDelta = r ? routeMedianDelta(r) : null;
    var bitreFrom = r && r.from ? r.from : '';
    var bitreNote = '';
    var bitreShort = '';
    if (r && delta !== null) {
      var rel = delta < 0
        ? Math.abs(delta).toFixed(1) + ' pts quieter'
        : delta > 0
          ? '+' + delta.toFixed(1) + ' pts busier'
          : 'usual fullness';
      if (r.noPct || r.usual == null) {
        bitreNote = bitreFrom + ' BITRE rhythm: ' + rel;
        bitreShort = bitreFrom + ' BITRE: ' + rel;
      } else {
        var full = Math.round(r.usual + delta);
        bitreNote = bitreFrom + ' BITRE guide: ' + full + '% full (' + rel + ')';
        bitreShort = bitreFrom + ' BITRE: ' + full + '% (' + rel + ')';
      }
    }

    var tone = 'is-neutral';
    var badge = 'Outside school holidays';
    if (hol.peak && isWet) {
      tone = 'is-peak';
      badge = 'Peak · Wet';
    } else if (hol.peak) {
      tone = 'is-peak';
      badge = 'School peak';
    } else if (isWet) {
      tone = 'is-wet';
      badge = 'Wet season';
    } else if (delta !== null && delta <= 0 && delta <= medDelta) {
      tone = 'is-shoulder';
      badge = 'Quieter off-peak';
    } else if (delta !== null && delta > 0) {
      tone = 'is-busy';
      badge = 'Busier off-peak';
    }

    var climateMeta = '';
    if (wetProf) {
      climateMeta = isWet ? wetProf.label : wetProf.dryLabel;
    }

    return {
      tone: tone,
      badge: badge,
      isPeak: hol.peak,
      isWet: isWet,
      holNote: hol.note,
      holDates: hol.dates,
      wetLabel: wetProf ? wetProf.label : '',
      climateMeta: climateMeta,
      bitreFrom: bitreFrom,
      bitreNote: bitreNote,
      bitreShort: bitreShort
    };
  }

  function render() {
    var existingDetails = root.querySelector('details[data-th-fold="heatmap"]');
    if (existingDetails) {
      state.isOpen = existingDetails.open;
    }

    var d = getDestRecord();
    var destId = d[0], destName = d[1], destIata = d[6], isDom = !!d[5];
    var win = travelWindow(state.month, state.nights);
    var links = buildDeepLinks(state.hub, destIata, destName, win);
    var selInfo = classifyMonth(destId, state.month);
    var sameAirport = state.hub === destIata;
    var r = (window.QUIET && window.QUIET.routes && window.QUIET.routes[destId]) || null;

    var gridHtml = MONTHS.map(function (m, i) {
      var c = classifyMonth(destId, i);
      var metaText = c.bitreShort || c.climateMeta;
      return '<button type="button" class="thhm-cell ' + c.tone + '" data-hm-month="' + i + '" aria-pressed="' + (i === state.month ? 'true' : 'false') + '">' +
        '<div class="thhm-cell-top"><b>' + MFULL[i] + '</b><span class="thhm-cell-tag">' + esc(c.badge) + '</span></div>' +
        '<div class="thhm-cell-hol">' + esc(c.holNote) + '</div>' +
        (metaText ? '<div class="thhm-cell-meta">' + esc(metaText) + '</div>' : '') +
      '</button>';
    }).join('');

    var hubHtml = HUBS.map(function (h) {
      return '<button type="button" class="thhm-hub" data-hm-hub="' + h.code + '" aria-pressed="' + (state.hub === h.code ? 'true' : 'false') + '">' +
        h.code + ' <small>' + h.name + '</small></button>';
    }).join('');

    var nightsHtml = [4, 7, 10, 14].map(function (n) {
      return '<button type="button" class="thap-chip" data-hm-nights="' + n + '" aria-pressed="' + (state.nights === n ? 'true' : 'false') + '">' + n + ' nights</button>';
    }).join('');

    var longHaulNote = !isDom && ['LHR', 'CDG', 'FCO', 'BCN', 'ATH', 'JFK', 'LAS', 'LAX', 'DXB'].indexOf(destIata) >= 0
      ? 'Note: Long-haul routes may connect via SYD/MEL/BNE or partner carriers; Jetstar/Virgin focus on domestic &amp; short-haul Asia-Pacific.'
      : 'Zero ghost OTAs &amp; $0 API fees — every button opens the official airline or major flight search pre-filled with your airports &amp; dates.';

    var bitreOriginBanner = r && r.from
      ? 'Historical BITRE plane-fullness figures below are measured on the <strong>' + esc(r.from) + ' → ' + esc(destName) + '</strong> route (shown as a seasonal rhythm guide regardless of which Aussie home hub you pick).'
      : 'No historical BITRE fullness curve is mapped for ' + esc(destName) + ' yet — badges below reflect 2027 AU/NZ school-holiday dates' + (Object.prototype.hasOwnProperty.call(DEST_WET, destId) ? ' and regional rainfall.' : ' only.');

    var capNote = win.capped
      ? ' <strong>11-month booking cap applied:</strong> dates set to ' + esc(win.label) + ' so airline booking engines stay inside their ~330-day schedule window.'
      : '';

    root.innerHTML =
      '<details class="thap-fold" data-th-fold="heatmap" id="flight-heatmap"' + (state.isOpen ? ' open' : '') + '>' +
        '<summary class="thap-fold-sum">' +
          '<div class="thap-fold-copy">' +
            '<span class="thap-eyebrow">2026–2027 AU/NZ School-Holiday Calendar &amp; Multi-Hub Builder</span>' +
            '<strong>12-Month Heatmap &amp; Direct Links: <em>' + esc(destName) + '</em></strong>' +
            '<span class="thap-fold-meta thap-num">' + esc(state.hub) + ' → ' + esc(destIata) + ' · ' + esc(MFULL[state.month]) + ' (' + esc(selInfo.badge) + ')' + (selInfo.bitreFrom ? ' · ' + esc(selInfo.bitreFrom) + ' BITRE guide' : '') + '</span>' +
          '</div>' +
          '<span class="thap-fold-cta">' + (state.isOpen ? 'Close Heatmap' : 'Open Heatmap') + '</span>' +
        '</summary>' +
        '<section class="thhm-shell is-nested" aria-label="12-Month AU School-Holiday Heatmap and Direct Multi-Hub Airline Builder">' +
          '<div class="thhm-head">' +
            '<div>' +
              '<h2>12-Month Calendar: <em>' + esc(destName) + '</em></h2>' +
              '<p class="thhm-sub">' + bitreOriginBanner + '</p>' +
            '</div>' +
            '<span class="thap-pill is-dark thap-num">' + esc(state.hub) + ' → ' + esc(destIata) + ' · ' + esc(win.label) + '</span>' +
          '</div>' +

          '<div class="thhm-controls">' +
            '<div class="thhm-group">' +
              '<span class="thhm-group-lbl">Your Aussie Home Airport</span>' +
              '<div class="thhm-hubs" role="group" aria-label="Aussie departure airport">' + hubHtml + '</div>' +
            '</div>' +
            '<div class="thhm-group">' +
              '<span class="thhm-group-lbl">Trip Length</span>' +
              '<div class="thhm-nights" role="group" aria-label="Trip length">' + nightsHtml + '</div>' +
            '</div>' +
          '</div>' +

          '<div class="thhm-legend" aria-label="Heatmap legend">' +
            '<span class="thhm-leg-item"><i class="thhm-swatch is-shoulder"></i>Quieter off-peak (outside school breaks &amp; BITRE ≤ median)</span>' +
            '<span class="thhm-leg-item"><i class="thhm-swatch is-neutral"></i>Outside school holidays</span>' +
            '<span class="thhm-leg-item"><i class="thhm-swatch is-busy"></i>Busier off-peak (BITRE above usual)</span>' +
            '<span class="thhm-leg-item"><i class="thhm-swatch is-peak"></i>School-holiday peak (QLD/NSW/VIC/NZ)</span>' +
            '<span class="thhm-leg-item"><i class="thhm-swatch is-wet"></i>Wet / monsoon season</span>' +
          '</div>' +

          '<div class="thhm-grid" role="group" aria-label="12-month travel calendar">' + gridHtml + '</div>' +

          '<div class="thhm-builder">' +
            '<div class="thhm-builder-top">' +
              '<div>' +
                '<h3>Direct links: <em>' + esc(state.hub) + ' → ' + esc(destIata) + '</em> (' + esc(MFULL[state.month]) + ' ' + win.year + ')</h3>' +
                '<p class="thhm-builder-sub">' + esc(win.label) + ' (' + state.nights + ' nights) · ' + esc(selInfo.badge) + ' — ' + esc(selInfo.holDates) + (selInfo.bitreNote ? ' · ' + esc(selInfo.bitreNote) : '') + '</p>' +
              '</div>' +
            '</div>' +
            (sameAirport
              ? '<div class="thhm-warn">Your selected home airport (<strong>' + esc(state.hub) + '</strong>) matches <strong>' + esc(destName) + '</strong>. Pick a different departure hub above (e.g. ' + (state.hub === 'SYD' ? 'BNE or MEL' : 'SYD or MEL') + ') to compare flights.</div>'
              : '<div class="thhm-links">' +
                  links.map(function (l) {
                    return '<a class="thhm-link' + (l.primary ? ' is-primary' : '') + '" data-hm-link="' + esc(l.id) + '" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.name) + ' ↗</a>';
                  }).join('') +
                '</div>') +
            '<p class="thhm-note"><strong>Guide only:</strong> Combines 2027 QLD, NSW, VIC &amp; NZ public school-holiday dates, mapped rainfall seasons, and historical BITRE plane-fullness rhythm (not live fares).' + capNote + ' ' + longHaulNote + '</p>' +
          '</div>' +
        '</section>' +
      '</details>';
  }

  root.addEventListener('toggle', function (ev) {
    if (ev.target && ev.target.matches && ev.target.matches('details[data-th-fold="heatmap"]')) {
      state.isOpen = ev.target.open;
    }
  }, true);

  root.addEventListener('click', function (ev) {
    var mBtn = ev.target.closest && ev.target.closest('[data-hm-month]');
    if (mBtn) {
      state.month = parseInt(mBtn.getAttribute('data-hm-month'), 10) || 0;
      state.isOpen = true;
      pref.month = state.month;
      savePref(pref);
      render();
      return;
    }
    var hBtn = ev.target.closest && ev.target.closest('[data-hm-hub]');
    if (hBtn) {
      state.hub = hBtn.getAttribute('data-hm-hub');
      state.isOpen = true;
      pref.hub = state.hub;
      savePref(pref);
      render();
      return;
    }
    var nBtn = ev.target.closest && ev.target.closest('[data-hm-nights]');
    if (nBtn) {
      state.nights = parseInt(nBtn.getAttribute('data-hm-nights'), 10) || 7;
      state.isOpen = true;
      pref.nights = state.nights;
      savePref(pref);
      render();
    }
  });

  window.addEventListener('hashchange', function () {
    if (location.hash === '#flight-heatmap') {
      state.isOpen = true;
      render();
    }
  });

  window.addEventListener('th:destchange', function () {
    render();
  });

  window.THFlightHeatmap = {
    getState: function () { return { hub: state.hub, month: state.month, nights: state.nights, isOpen: state.isOpen }; },
    open: function () { state.isOpen = true; render(); },
    render: render
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
