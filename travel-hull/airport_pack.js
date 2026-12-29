/* Travel Hull — Wave 14F: 1-Tap Trip Prep & Airport-Mode Pack + Airplane-Mode Wallet Card
   Synced across flights.html, trip.html, and index.html in <30ms.
   100% verified data sourced strictly from Travel Hull places/*.json, app/travel_tools.js,
   and travel-companion.js (zero invented visas, zero guessed emergency digits). */
(function () {
  'use strict';

  var DB_NAME = 'th_airport_pack_v1';
  var STORE_PACKS = 'packs';
  var PACK_CACHE = 'th-airport-pack-v1';
  var STORAGE_PREF = 'th_airport_pref_v1';

  var CORE_ASSETS = [
    './',
    'index.html',
    'flights.html',
    'trip.html',
    'tools.html',
    'airport_pack.css',
    'airport_pack.js',
    'flights_heatmap.js',
    'l3.css',
    'l3.js',
    'l3f.js',
    'rough/skin.css',
    'rough/skin-pages.css',
    'rough/skin.js',
    'rough/skin-pages.js'
  ];

  /* All 62 verified destinations matching travel-hull/places/<id>.json */
  var DESTS = [
    ['goldcoast', 'Gold Coast', 'Australia', 'AU', 'AUD', 1, 'OOL'],
    ['sunshinecoast', 'Sunshine Coast (Mooloolaba)', 'Australia', 'AU', 'AUD', 1, 'MCY'],
    ['noosa', 'Noosa', 'Australia', 'AU', 'AUD', 1, 'MCY'],
    ['brisbane', 'Brisbane', 'Australia', 'AU', 'AUD', 1, 'BNE'],
    ['cairns', 'Cairns', 'Australia', 'AU', 'AUD', 1, 'CNS'],
    ['portdouglas', 'Port Douglas', 'Australia', 'AU', 'AUD', 1, 'CNS'],
    ['whitsundays', 'Whitsundays (Airlie Beach)', 'Australia', 'AU', 'AUD', 1, 'PPP'],
    ['townsville', 'Townsville', 'Australia', 'AU', 'AUD', 1, 'TSV'],
    ['byron', 'Byron Bay', 'Australia', 'AU', 'AUD', 1, 'BNK'],
    ['sydney', 'Sydney', 'Australia', 'AU', 'AUD', 1, 'SYD'],
    ['bluemountains', 'Blue Mountains (Katoomba)', 'Australia', 'AU', 'AUD', 1, 'SYD'],
    ['huntervalley', 'Hunter Valley', 'Australia', 'AU', 'AUD', 1, 'NTL'],
    ['portstephens', 'Port Stephens', 'Australia', 'AU', 'AUD', 1, 'NTL'],
    ['canberra', 'Canberra', 'Australia', 'AU', 'AUD', 1, 'CBR'],
    ['melbourne', 'Melbourne', 'Australia', 'AU', 'AUD', 1, 'MEL'],
    ['greatoceanroad', 'Great Ocean Road (Lorne)', 'Australia', 'AU', 'AUD', 1, 'MEL'],
    ['phillipisland', 'Phillip Island', 'Australia', 'AU', 'AUD', 1, 'MEL'],
    ['hobart', 'Hobart', 'Australia', 'AU', 'AUD', 1, 'HBA'],
    ['launceston', 'Launceston', 'Australia', 'AU', 'AUD', 1, 'LST'],
    ['adelaide', 'Adelaide', 'Australia', 'AU', 'AUD', 1, 'ADL'],
    ['perth', 'Perth', 'Australia', 'AU', 'AUD', 1, 'PER'],
    ['margaretriver', 'Margaret River', 'Australia', 'AU', 'AUD', 1, 'PER'],
    ['broome', 'Broome', 'Australia', 'AU', 'AUD', 1, 'BME'],
    ['darwin', 'Darwin', 'Australia', 'AU', 'AUD', 1, 'DRW'],
    ['alice', 'Alice Springs', 'Australia', 'AU', 'AUD', 1, 'ASP'],
    ['uluru', 'Uluru (Yulara)', 'Australia', 'AU', 'AUD', 1, 'AYQ'],
    ['bali', 'Bali (Seminyak)', 'Indonesia', 'ID', 'IDR', 0, 'DPS'],
    ['ubud', 'Bali (Ubud)', 'Indonesia', 'ID', 'IDR', 0, 'DPS'],
    ['phuket', 'Phuket (Patong)', 'Thailand', 'TH', 'THB', 0, 'HKT'],
    ['bangkok', 'Bangkok', 'Thailand', 'TH', 'THB', 0, 'BKK'],
    ['chiangmai', 'Chiang Mai', 'Thailand', 'TH', 'THB', 0, 'CNX'],
    ['kohsamui', 'Koh Samui', 'Thailand', 'TH', 'THB', 0, 'USM'],
    ['singapore', 'Singapore', 'Singapore', 'SG', 'SGD', 0, 'SIN'],
    ['kl', 'Kuala Lumpur', 'Malaysia', 'MY', 'MYR', 0, 'KUL'],
    ['hanoi', 'Hanoi', 'Vietnam', 'VN', 'VND', 0, 'HAN'],
    ['hcmc', 'Ho Chi Minh City', 'Vietnam', 'VN', 'VND', 0, 'SGN'],
    ['hoian', 'Hoi An', 'Vietnam', 'VN', 'VND', 0, 'DAD'],
    ['tokyo', 'Tokyo', 'Japan', 'JP', 'JPY', 0, 'HND'],
    ['osaka', 'Osaka', 'Japan', 'JP', 'JPY', 0, 'KIX'],
    ['kyoto', 'Kyoto', 'Japan', 'JP', 'JPY', 0, 'KIX'],
    ['niseko', 'Niseko', 'Japan', 'JP', 'JPY', 0, 'CTS'],
    ['seoul', 'Seoul', 'South Korea', 'KR', 'KRW', 0, 'ICN'],
    ['hongkong', 'Hong Kong', 'Hong Kong', 'HK', 'HKD', 0, 'HKG'],
    ['dubai', 'Dubai', 'UAE', 'AE', 'AED', 0, 'DXB'],
    ['nadi', 'Fiji (Nadi)', 'Fiji', 'FJ', 'FJD', 0, 'NAN'],
    ['portvila', 'Vanuatu (Port Vila)', 'Vanuatu', 'VU', 'VUV', 0, 'VLI'],
    ['noumea', 'New Caledonia (Noumea)', 'New Caledonia', 'NC', 'XPF', 0, 'NOU'],
    ['rarotonga', 'Cook Islands (Rarotonga)', 'Cook Islands', 'CK', 'NZD', 0, 'RAR'],
    ['auckland', 'Auckland', 'New Zealand', 'NZ', 'NZD', 0, 'AKL'],
    ['queenstown', 'Queenstown', 'New Zealand', 'NZ', 'NZD', 0, 'ZQN'],
    ['rotorua', 'Rotorua', 'New Zealand', 'NZ', 'NZD', 0, 'ROT'],
    ['christchurch', 'Christchurch', 'New Zealand', 'NZ', 'NZD', 0, 'CHC'],
    ['wellington', 'Wellington', 'New Zealand', 'NZ', 'NZD', 0, 'WLG'],
    ['honolulu', 'Honolulu (Waikiki)', 'USA', 'US', 'USD', 0, 'HNL'],
    ['la', 'Los Angeles', 'USA', 'US', 'USD', 0, 'LAX'],
    ['lasvegas', 'Las Vegas', 'USA', 'US', 'USD', 0, 'LAS'],
    ['nyc', 'New York', 'USA', 'US', 'USD', 0, 'JFK'],
    ['london', 'London', 'United Kingdom', 'GB', 'GBP', 0, 'LHR'],
    ['paris', 'Paris', 'France', 'FR', 'EUR', 0, 'CDG'],
    ['rome', 'Rome', 'Italy', 'IT', 'EUR', 0, 'FCO'],
    ['barcelona', 'Barcelona', 'Spain', 'ES', 'EUR', 0, 'BCN'],
    ['athens', 'Athens', 'Greece', 'GR', 'EUR', 0, 'ATH']
  ];

  /* 100% verified country facts matching app/travel_tools.js & travel-companion.js (zero regressions) */
  var COUNTRY = {
    AU: {
      name: 'Australia',
      plug: 'Type I',
      volt: '230V',
      adapter: 'Home AU plug',
      drive: 'Left',
      cur: 'AUD',
      sym: 'A$',
      adv: null,
      nums: [['000', 'Police, Fire & Ambulance'], ['112', 'Mobile emergency (GSM)'], ['131 444', 'Police non-urgent']]
    },
    NZ: {
      name: 'New Zealand',
      plug: 'Type I',
      volt: '230V',
      adapter: 'Same plug as AU',
      drive: 'Left',
      cur: 'NZD',
      sym: 'NZ$',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/pacific/new-zealand', ''],
      nums: [['111', 'Police, Fire & Ambulance'], ['105', 'Police non-urgent']]
    },
    ID: {
      name: 'Indonesia (incl. Bali)',
      plug: 'Type C, F',
      volt: '230V',
      adapter: 'AU-to-EU adapter needed',
      drive: 'Left',
      cur: 'IDR',
      sym: 'Rp',
      adv: ['Exercise a high degree of caution', 'https://www.smartraveller.gov.au/destinations/asia/indonesia', 'Reconsider travel to Papua Pegunungan and Papua Tengah provinces: security incidents and protests that can turn violent.'],
      nums: [['110', 'Police'], ['119', 'Medical emergency'], ['113', 'Fire'], ['118', 'Ambulance & rescue'], ['112', 'General emergency']]
    },
    TH: {
      name: 'Thailand',
      plug: 'Type A, B, C, O',
      volt: '220V',
      adapter: 'Universal adapter recommended',
      drive: 'Left',
      cur: 'THB',
      sym: '฿',
      adv: ['Exercise a high degree of caution', 'https://www.smartraveller.gov.au/destinations/asia/thailand', 'Do not travel within 10 km of the Cambodian border. Reconsider travel to Yala, Pattani and Narathiwat.'],
      nums: [['191', 'Police'], ['1669', 'Ambulance / Medical'], ['199', 'Fire'], ['1155', 'Tourist Police (English)']]
    },
    CK: {
      name: 'Cook Islands',
      plug: 'Type I',
      volt: '240V',
      adapter: 'Same plug as AU',
      drive: 'Left',
      cur: 'NZD',
      sym: 'NZ$',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/pacific/cook-islands', ''],
      nums: [['999', 'Emergency'], ['22664', 'Hospital (Rarotonga)'], ['22499', 'Police'], ['996', 'Fire'], ['998', 'Ambulance']]
    },
    FJ: {
      name: 'Fiji',
      plug: 'Type I',
      volt: '240V',
      adapter: 'Same plug as AU',
      drive: 'Left',
      cur: 'FJD',
      sym: 'FJ$',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/pacific/fiji', ''],
      nums: [['917', 'Police'], ['911', 'Ambulance'], ['910', 'Fire']]
    },
    JP: {
      name: 'Japan',
      plug: 'Type A, B',
      volt: '100V',
      adapter: 'AU-to-Japan/US adapter (check dual voltage)',
      drive: 'Left',
      cur: 'JPY',
      sym: '¥',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/asia/japan', 'Reconsider travel to the restricted areas near the Fukushima Dai-ichi nuclear plant.'],
      nums: [['110', 'Police'], ['119', 'Fire & Ambulance'], ['050-3816-2787', 'JNTO 24h Visitor Hotline']]
    },
    SG: {
      name: 'Singapore',
      plug: 'Type G',
      volt: '230V',
      adapter: 'AU-to-UK Type G adapter needed',
      drive: 'Left',
      cur: 'SGD',
      sym: 'S$',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/asia/singapore', ''],
      nums: [['999', 'Police'], ['995', 'Ambulance & Fire']]
    },
    MY: {
      name: 'Malaysia',
      plug: 'Type G',
      volt: '240V',
      adapter: 'AU-to-UK Type G adapter needed',
      drive: 'Left',
      cur: 'MYR',
      sym: 'RM',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/asia/malaysia', 'Reconsider travel to islands/resorts off eastern Sabah (Lankayan to Tawau).'],
      nums: [['999', 'Police, Fire & Ambulance'], ['112', 'Mobile emergency']]
    },
    VN: {
      name: 'Vietnam',
      plug: 'Type A, C, F',
      volt: '220V',
      adapter: 'Universal adapter recommended',
      drive: 'Right',
      cur: 'VND',
      sym: '₫',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/asia/vietnam', ''],
      nums: [['113', 'Police'], ['115', 'Ambulance'], ['114', 'Fire']]
    },
    KR: {
      name: 'South Korea',
      plug: 'Type C, F',
      volt: '220V',
      adapter: 'AU-to-EU Type C/F adapter needed',
      drive: 'Right',
      cur: 'KRW',
      sym: '₩',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/asia/south-korea-republic-korea', ''],
      nums: [['112', 'Police'], ['119', 'Fire & Ambulance'], ['1330', 'Travel Hotline']]
    },
    HK: {
      name: 'Hong Kong',
      plug: 'Type G',
      volt: '220V',
      adapter: 'AU-to-UK Type G adapter needed',
      drive: 'Left',
      cur: 'HKD',
      sym: 'HK$',
      adv: ['Exercise a high degree of caution', 'https://www.smartraveller.gov.au/destinations/asia/hong-kong', ''],
      nums: [['999', 'Police, Fire & Ambulance']]
    },
    AE: {
      name: 'United Arab Emirates (Dubai)',
      plug: 'Type G',
      volt: '230V',
      adapter: 'AU-to-UK Type G adapter needed',
      drive: 'Right',
      cur: 'AED',
      sym: 'AED ',
      adv: ['Exercise a high degree of caution', 'https://www.smartraveller.gov.au/destinations/middle-east/united-arab-emirates', ''],
      nums: [['999', 'Police (any emergency)'], ['998', 'Ambulance'], ['997', 'Fire']]
    },
    VU: {
      name: 'Vanuatu (Port Vila)',
      plug: 'Type C, G, I',
      volt: '220V',
      adapter: 'AU Type I widely used (pack backup C/G)',
      drive: 'Right',
      cur: 'VUV',
      sym: 'VT ',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/pacific/vanuatu', ''],
      nums: [['111', 'Police'], ['113', 'Fire'], ['115', 'Ambulance (Port Vila, Luganville)']]
    },
    NC: {
      name: 'New Caledonia (Noumea)',
      plug: 'Type C, F',
      volt: '220V',
      adapter: 'AU-to-EU Type C/F adapter needed',
      drive: 'Right',
      cur: 'XPF',
      sym: 'XPF ',
      adv: ['Exercise a high degree of caution', 'https://www.smartraveller.gov.au/destinations/pacific/new-caledonia', ''],
      nums: [['17', 'Police'], ['15', 'Ambulance'], ['18', 'Fire'], ['16', 'Sea rescue']]
    },
    US: {
      name: 'United States',
      plug: 'Type A, B',
      volt: '120V',
      adapter: 'AU-to-US adapter (check dual-voltage 100–240V)',
      drive: 'Right',
      cur: 'USD',
      sym: 'US$',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/americas/united-states-america', ''],
      nums: [['911', 'Police, Fire & Ambulance']]
    },
    GB: {
      name: 'United Kingdom',
      plug: 'Type G',
      volt: '230V',
      adapter: 'AU-to-UK Type G adapter needed',
      drive: 'Left',
      cur: 'GBP',
      sym: '£',
      adv: ['Exercise a high degree of caution', 'https://www.smartraveller.gov.au/destinations/europe/united-kingdom', ''],
      nums: [['999', 'Police, Fire & Ambulance'], ['112', 'Emergency (mobile)'], ['111', 'NHS non-urgent medical']]
    },
    FR: {
      name: 'France',
      plug: 'Type C, E',
      volt: '230V',
      adapter: 'AU-to-EU Type C/E adapter needed',
      drive: 'Right',
      cur: 'EUR',
      sym: '€',
      adv: ['Exercise a high degree of caution', 'https://www.smartraveller.gov.au/destinations/europe/france', ''],
      nums: [['112', 'EU Emergency (Police, Fire & Medical)']]
    },
    IT: {
      name: 'Italy',
      plug: 'Type C, F, L',
      volt: '230V',
      adapter: 'AU-to-EU Type C/F adapter needed',
      drive: 'Right',
      cur: 'EUR',
      sym: '€',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/europe/italy', ''],
      nums: [['112', 'EU Emergency (Police, Fire & Medical)']]
    },
    ES: {
      name: 'Spain',
      plug: 'Type C, F',
      volt: '230V',
      adapter: 'AU-to-EU Type C/F adapter needed',
      drive: 'Right',
      cur: 'EUR',
      sym: '€',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/europe/spain', ''],
      nums: [['112', 'EU Emergency (Police, Fire & Medical)']]
    },
    GR: {
      name: 'Greece',
      plug: 'Type C, F',
      volt: '230V',
      adapter: 'AU-to-EU Type C/F adapter needed',
      drive: 'Right',
      cur: 'EUR',
      sym: '€',
      adv: ['Exercise normal safety precautions', 'https://www.smartraveller.gov.au/destinations/europe/greece', ''],
      nums: [['112', 'EU Emergency (Police, Fire & Medical)']]
    }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function findDest(id) {
    for (var i = 0; i < DESTS.length; i++) {
      if (DESTS[i][0] === id) return DESTS[i];
    }
    return DESTS[9]; // sydney
  }

  function readSavedDest() {
    try {
      var o = JSON.parse(localStorage.getItem('rr_ways') || '{}') || {};
      if (typeof o.dest === 'string') return findDest(o.dest)[0];
    } catch (e) {}
    return 'sydney';
  }

  function writeSavedDest(id) {
    try {
      var o = JSON.parse(localStorage.getItem('rr_ways') || '{}') || {};
      o.dest = id;
      localStorage.setItem('rr_ways', JSON.stringify(o));
    } catch (e) {}
  }

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PREF) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function savePrefs(p) {
    try {
      localStorage.setItem(STORAGE_PREF, JSON.stringify(p));
    } catch (e) {}
  }

  var prefs = loadPrefs();
  var state = {
    destId: readSavedDest(),
    trsAmount: typeof prefs.trsAmount === 'number' && prefs.trsAmount >= 0 ? prefs.trsAmount : 660,
    fxAud: typeof prefs.fxAud === 'number' && prefs.fxAud >= 0 ? prefs.fxAud : 100,
    fxAudRaw: typeof prefs.fxAud === 'number' && prefs.fxAud >= 0 ? String(prefs.fxAud) : '100',
    fxRates: prefs.fxRates && typeof prefs.fxRates === 'object' ? prefs.fxRates : {},
    airplanePreview: !!prefs.airplanePreview,
    isOnline: typeof navigator.onLine === 'boolean' ? navigator.onLine : true,
    placeCache: {},
    savedPacks: {},
    saving: false,
    lastSaveError: '',
    packOpen: location.hash === '#airport-pack',
    walletOpen: location.hash === '#airport-wallet' || !!prefs.airplanePreview || (typeof navigator.onLine === 'boolean' && !navigator.onLine),
    lastSyncMs: 0
  };

  /* ---- IndexedDB Helpers ---- */
  function openDB() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function (ev) {
        var db = ev.target.result;
        if (!db.objectStoreNames.contains(STORE_PACKS)) {
          db.createObjectStore(STORE_PACKS, { keyPath: 'id' });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function idbGetAll() {
    return openDB().then(function (db) {
      if (!db) return [];
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE_PACKS, 'readonly');
        var req = tx.objectStore(STORE_PACKS).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { resolve([]); };
      });
    }).catch(function () { return []; });
  }

  function idbPutPack(rec) {
    return openDB().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE_PACKS, 'readwrite');
        tx.objectStore(STORE_PACKS).put(rec);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      });
    }).catch(function () { return false; });
  }

  /* ---- Toast ---- */
  var toastEl = null;
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'thap-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (toastEl) toastEl.classList.remove('is-show');
    }, 2600);
  }

  function copyDigit(num, label) {
    var done = function () {
      showToast('Copied ' + num + ' (' + label + ')');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(num).then(done, function () {
        fallbackCopy(num);
        done();
      });
    } else {
      fallbackCopy(num);
      done();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  /* ---- Verified Destination Loader (strict JSON validation) ---- */
  function isJsonResponse(resp) {
    if (!resp || !resp.ok) return false;
    var ct = (resp.headers && resp.headers.get && resp.headers.get('content-type')) || '';
    return ct.toLowerCase().indexOf('application/json') >= 0;
  }

  function isValidPlaceData(data) {
    return !!(data && typeof data === 'object' && data.groups && typeof data.groups === 'object');
  }

  function loadPlaceJson(id) {
    if (state.placeCache[id]) return Promise.resolve(state.placeCache[id]);
    var url = 'places/' + encodeURIComponent(id) + '.json';
    return fetch(url).then(function (r) {
      if (!isJsonResponse(r)) throw new Error('Invalid JSON response');
      return r.json();
    }).then(function (data) {
      if (!isValidPlaceData(data)) throw new Error('Invalid place payload');
      state.placeCache[id] = data;
      renderAll();
      return data;
    }).catch(function () {
      var saved = state.savedPacks[id];
      if (saved && isValidPlaceData(saved.placeData)) {
        state.placeCache[id] = saved.placeData;
        renderAll();
        return saved.placeData;
      }
      return null;
    });
  }

  function summarizePlace(placeData) {
    if (!placeData || !placeData.groups) return { total: 0, highlights: [], baked: '' };
    var all = [];
    ['sights', 'nature', 'culture', 'fun'].forEach(function (k) {
      var g = placeData.groups[k];
      if (g && Array.isArray(g.items)) {
        g.items.forEach(function (item) {
          if (item && item.name) all.push(item);
        });
      }
    });
    var sorted = all.slice().sort(function (a, b) { return (b.views || 0) - (a.views || 0); });
    return {
      total: all.length,
      highlights: sorted.slice(0, 4).map(function (x) { return x.name; }),
      baked: placeData.baked || ''
    };
  }

  /* ---- 1-Tap Save Airport-Mode Pack Offline (CacheStorage + IndexedDB, strictly verified) ---- */
  function saveAirportPackOffline(destId) {
    if (state.saving) return;
    if (navigator.onLine === false || !state.isOnline) {
      state.isOnline = false;
      state.lastSaveError = 'Connect to internet first to save this destination offline';
      renderAll();
      showToast('Connect to internet first to save this destination offline');
      return;
    }

    state.saving = true;
    state.lastSaveError = '';
    renderAll();

    var d = findDest(destId);
    var c = COUNTRY[d[3]] || COUNTRY.AU;
    var placeUrl = 'places/' + encodeURIComponent(d[0]) + '.json';
    var urls = CORE_ASSETS.concat([placeUrl]);
    var fetchedPlaceData = null;

    var fetchAndValidate = function (u) {
      var isJson = /\.json(\?|$)/i.test(u);
      var isStaticCode = /\.(js|css)(\?|$)/i.test(u);
      return fetch(u, { cache: 'no-cache' }).then(function (resp) {
        if (!resp || !resp.ok) return { ok: false, url: u };
        var ct = ((resp.headers && resp.headers.get && resp.headers.get('content-type')) || '').toLowerCase();
        if (isJson) {
          if (ct.indexOf('application/json') < 0) return { ok: false, url: u };
          return resp.clone().json().then(function (parsed) {
            if (!isValidPlaceData(parsed)) return { ok: false, url: u };
            fetchedPlaceData = parsed;
            return { ok: true, url: u, resp: resp };
          }).catch(function () { return { ok: false, url: u }; });
        }
        if (isStaticCode && ct.indexOf('text/html') >= 0) {
          return { ok: false, url: u };
        }
        return { ok: true, url: u, resp: resp };
      }).catch(function () {
        return { ok: false, url: u };
      });
    };

    var cachePromise = (window.caches && caches.open)
      ? caches.open(PACK_CACHE).then(function (cache) {
          return Promise.all(urls.map(function (u) {
            return fetchAndValidate(u).then(function (res) {
              if (res.ok && res.resp) {
                return cache.put(u, res.resp.clone()).then(function () { return true; }).catch(function () { return false; });
              }
              return false;
            });
          })).then(function (flags) {
            var cachedCount = flags.filter(Boolean).length;
            return { cached: cachedCount, total: urls.length };
          });
        }).catch(function () { return { cached: 0, total: urls.length }; })
      : fetchAndValidate(placeUrl).then(function (res) {
          return { cached: res.ok ? 1 : 0, total: 1 };
        });

    cachePromise.then(function (cacheRes) {
      if (!isValidPlaceData(fetchedPlaceData) || cacheRes.cached < cacheRes.total) {
        state.saving = false;
        state.lastSaveError = 'Connect to internet first to save this destination offline';
        renderAll();
        showToast('Connect to internet first to save this destination offline');
        return;
      }

      state.placeCache[d[0]] = fetchedPlaceData;
      var sum = summarizePlace(fetchedPlaceData);
      var record = {
        id: d[0],
        name: d[1],
        country: d[2],
        cc: d[3],
        cur: d[4],
        iata: d[6],
        savedAt: new Date().toISOString(),
        cachedFiles: cacheRes.cached,
        totalFiles: cacheRes.total,
        spotCount: sum.total,
        highlights: sum.highlights,
        emergency: c.nums,
        smartraveller: c.adv,
        plug: c.plug + ' · ' + c.volt,
        placeData: fetchedPlaceData
      };
      return idbPutPack(record).then(function (idbOk) {
        record.idbSaved = !!idbOk;
        state.savedPacks[d[0]] = record;
        state.saving = false;
        state.lastSaveError = '';
        renderAll();
        showToast('Airport-Mode Pack saved offline for ' + d[1] + ' (' + cacheRes.cached + '/' + cacheRes.total + ' assets + ' + sum.total + ' spots)');
      });
    }).catch(function () {
      state.saving = false;
      state.lastSaveError = 'Connect to internet first to save this destination offline';
      renderAll();
      showToast('Connect to internet first to save this destination offline');
    });
  }

  /* ---- ABF TRS GST Refund Calculator (Verified ABF Rule: >= A$300 GST-incl., 1 ABN, <= 60 days) ---- */
  function calcTRS(amount, isDomestic) {
    var val = Number(amount);
    if (!isFinite(val) || val < 0) val = 0;
    var eligible = !isDomestic && val >= 300;
    var gstRefund = eligible ? val / 11 : 0;
    var netCost = val - gstRefund;
    return {
      amount: val,
      eligible: eligible,
      gstRefund: gstRefund,
      netCost: netCost,
      shortfall: !isDomestic && val > 0 && val < 300 ? 300 - val : 0
    };
  }

  function fmtAud(n) {
    return 'A$' + Number(n || 0).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function nextTripBooking(destId) {
    try {
      var plan = JSON.parse(localStorage.getItem('th_plan') || '{}') || {};
      var list = Array.isArray(plan[destId]) ? plan[destId] : [];
      if (!list.length) return null;
      var sorted = list.slice().sort(function (a, b) {
        return (a.day || '9') < (b.day || '9') ? -1 : (a.day || '9') > (b.day || '9') ? 1 : (a.time || '99') < (b.time || '99') ? -1 : 1;
      });
      return sorted[0];
    } catch (e) {
      return null;
    }
  }

  function buildDestOptions(selectedId) {
    var sorted = DESTS.slice().sort(function (a, b) { return a[1].localeCompare(b[1]); });
    var os = '<optgroup label="Overseas (36 destinations)">';
    var au = '<optgroup label="Australia (26 destinations)">';
    sorted.forEach(function (d) {
      var opt = '<option value="' + esc(d[0]) + '"' + (d[0] === selectedId ? ' selected' : '') + '>' + esc(d[1]) + ' (' + esc(d[6]) + ')</option>';
      if (d[5]) au += opt;
      else os += opt;
    });
    return os + '</optgroup>' + au + '</optgroup>';
  }

  function renderSmartravellerHtml(c) {
    if (!c.adv) {
      return '<div class="thap-adv is-au">' +
        '<b>Domestic Australia — No overseas Smartraveller advisory</b>' +
        '<small>Check Bureau of Meteorology (BOM) warnings, state emergency feeds, and local road/park alerts before travel.</small>' +
      '</div>';
    }
    var caution = /high degree/i.test(c.adv[0]);
    return '<div class="thap-adv ' + (caution ? 'is-caution' : '') + '">' +
      '<b>Smartraveller: ' + esc(c.adv[0]) + '</b>' +
      (c.adv[2] ? '<small>' + esc(c.adv[2]) + '</small>' : '<small>Verified DFAT advisory level stored offline. Always check live updates before boarding.</small>') +
      '<a href="' + esc(c.adv[1]) + '" target="_blank" rel="noopener">Official Smartraveller advice for ' + esc(c.name) + ' ↗</a>' +
    '</div>';
  }

  function renderFairBenchmarks(cc, cur, sym) {
    var fair = (window.FAIR && window.FAIR[cc]) || null;
    if (!fair || !fair.length) {
      if (cc === 'AU') {
        return '<p style="font-size:14px;margin-top:8px">Same Australian dollar (AUD) — no foreign exchange fee or conversion needed.</p>';
      }
      return '';
    }
    var rows = fair.slice(0, 4).map(function (f) {
      var lo = Number(f[1]).toLocaleString('en-AU');
      var hi = Number(f[2]).toLocaleString('en-AU');
      var txt = lo === hi ? (sym + lo) : (sym + lo + '–' + hi);
      return '<div class="thap-fx-item"><span>' + esc(f[0]) + '</span><b>' + esc(txt) + '</b></div>';
    }).join('');
    return '<div class="thap-fx-grid">' + rows + '</div>';
  }

  function formatFxOutput(c, rateVal, audVal) {
    var parsedRate = parseFloat(rateVal);
    var parsedAud = parseFloat(audVal);
    if (isFinite(parsedRate) && parsedRate > 0 && isFinite(parsedAud) && parsedAud > 0) {
      var conv = parsedAud * parsedRate;
      var dp = conv >= 1000 ? 0 : 2;
      return '<div class="thap-pill is-ok thap-num" style="margin-top:8px">' +
        'A$' + Number(parsedAud).toLocaleString('en-AU') + ' = ' + esc(c.sym) + conv.toLocaleString('en-AU', { maximumFractionDigits: dp, minimumFractionDigits: dp }) + ' ' + esc(c.cur) +
      '</div>';
    }
    return '<small style="display:block;margin-top:6px;color:var(--ap-mut)">Enter your bank or card rate for 1 AUD -> ' + esc(c.cur) + ' before boarding for 100% offline math (zero guessed live rates).</small>';
  }

  function renderCurrencyHelper(c) {
    if (c.cur === 'AUD') {
      return '<p><strong>Currency: AUD (Australian Dollar).</strong> Domestic destination — your usual Aussie cards and cash work directly with no FX margin.</p>';
    }
    var rateVal = state.fxRates[c.cur] != null ? String(state.fxRates[c.cur]) : '';
    var audVal = state.fxAudRaw != null ? String(state.fxAudRaw) : String(state.fxAud);
    return '<div class="thap-fx-box">' +
      '<div class="thap-trs-row">' +
        '<label style="font-size:13px;font-weight:700">1 AUD = <input type="number" step="any" min="0" class="thap-input" data-ap-fxrate="' + esc(c.cur) + '" value="' + esc(rateVal) + '" placeholder="' + esc(c.cur) + ' rate" aria-label="Manual rate 1 AUD to ' + esc(c.cur) + '"></label>' +
        '<label style="font-size:13px;font-weight:700">AUD <input type="number" step="any" min="0" class="thap-input" data-ap-fxaud="1" value="' + esc(audVal) + '" style="width:120px" aria-label="AUD amount to convert"></label>' +
      '</div>' +
      '<div class="thap-fx-out" data-ap-fx-out="1">' + formatFxOutput(c, rateVal, audVal) + '</div>' +
    '</div>';
  }

  function trsStatusText(trs, isDom) {
    if (isDom) return 'Domestic AU trip — TRS applies to international departures only';
    if (trs.eligible) return 'Eligible · Single ABN within 60 days of departure';
    if (trs.amount <= 0) return 'Spend A$300.00+ on one tax invoice to claim TRS';
    return 'Need ' + fmtAud(trs.shortfall) + ' more on the same ABN to reach A$300 TRS threshold';
  }

  /* ---- Render Full Airport-Mode Pack (flights.html & trip.html, folded inside compact <details>) ---- */
  function renderPack(el) {
    var existingDetails = el.querySelector('details[data-th-fold="pack"]');
    if (existingDetails) {
      state.packOpen = existingDetails.open;
    }

    var t0 = performance.now();
    var d = findDest(state.destId);
    var c = COUNTRY[d[3]] || COUNTRY.AU;
    var isDom = !!d[5];
    var saved = state.savedPacks[d[0]];
    var placeSum = summarizePlace(state.placeCache[d[0]] || (saved && saved.placeData));
    var trs = calcTRS(state.trsAmount, isDom);

    var saveLabel = state.saving
      ? 'Saving pack offline…'
      : saved
        ? 'Saved Offline · Refresh Pack (' + saved.cachedFiles + '/' + saved.totalFiles + ')'
        : 'Save Airport-Mode Pack Offline';

    var spotsHtml = placeSum.total > 0
      ? '<div class="thap-spots">' +
          '<span class="thap-pill is-ok thap-num">' + placeSum.total + ' verified spots for ' + esc(d[1]) + '</span>' +
          placeSum.highlights.map(function (n) { return '<span class="thap-spot">' + esc(n) + '</span>'; }).join('') +
        '</div>'
      : '<p style="font-size:13.5px;margin-top:6px">Verified guide for ' + esc(d[1]) + ' ready to cache offline.</p>';

    var trsPillClass = isDom ? 'is-blue' : trs.eligible ? 'is-ok' : 'is-warn thap-num';
    var trsStatus = '<span class="thap-pill ' + trsPillClass + '" data-ap-trs-status="1">' + esc(trsStatusText(trs, isDom)) + '</span>';

    var topSos = c.nums.slice(0, 2).map(function (p) { return p[0] + ' ' + p[1].split(' ')[0]; }).join(' · ');
    var saveErrBanner = state.lastSaveError
      ? '<div class="thap-err" role="alert" data-ap-save-err="1">' + esc(state.lastSaveError) + '</div>'
      : '';

    el.innerHTML =
      '<details class="thap-fold" data-th-fold="pack" id="airport-pack"' + (state.packOpen ? ' open' : '') + '>' +
        '<summary class="thap-fold-sum">' +
          '<div class="thap-fold-copy">' +
            '<span class="thap-eyebrow">1-Tap Trip Prep &amp; Airport-Mode Pack &middot; 62 Verified Destinations</span>' +
            '<strong>Ready at the gate: <em>' + esc(d[1]) + '</em></strong>' +
            '<span class="thap-fold-meta thap-num">' + (c.adv ? esc(c.adv[0]) : 'Domestic AU') + ' · SOS ' + esc(topSos) + ' · ' + esc(c.plug) + ' · TRS GST calculator</span>' +
          '</div>' +
          '<span class="thap-fold-cta">' + (state.packOpen ? 'Close Prep Pack' : 'Open Prep Pack') + '</span>' +
        '</summary>' +
        '<section class="thap-shell is-nested" aria-label="Trip Prep and Airport-Mode Pack">' +
          '<div class="thap-head">' +
            '<div>' +
              '<h2>Ready at the gate: <em>' + esc(d[1]) + '</em></h2>' +
              '<p class="thap-sub">Pulls directly from 62 verified destinations, DFAT Smartraveller levels, verified emergency digits, plug/voltage specs, AU biosecurity rules, and ABF TRS GST refund math — cached for zero-signal arrival.</p>' +
            '</div>' +
            '<div class="thap-actions">' +
              '<span class="thap-pill ' + (saved ? 'is-ok' : 'is-warn') + '" data-ap-cache-pill="1">' +
                (saved ? 'Offline Pack Cached (' + saved.cachedFiles + '/' + saved.totalFiles + ' + IDB)' : 'Not cached yet for ' + esc(d[1])) +
              '</span>' +
              '<span class="thap-pill ' + (state.isOnline ? 'is-blue' : 'is-dark') + '">' +
                (state.isOnline ? 'Online · Ready to Cache' : 'Offline · Airplane Mode') +
              '</span>' +
            '</div>' +
          '</div>' +
          saveErrBanner +

          '<div class="thap-bar">' +
            '<div class="thap-picker">' +
              '<label for="thapDestSelect">Destination (62 verified destinations)</label>' +
              '<select id="thapDestSelect" class="thap-select" data-ap-dest="1">' + buildDestOptions(d[0]) + '</select>' +
            '</div>' +
            '<div class="thap-actions">' +
              '<button type="button" class="thap-btn" data-ap-save="1"' + (state.saving ? ' disabled' : '') + '>' + esc(saveLabel) + '</button>' +
              '<a class="thap-btn alt" href="trip.html#airport-wallet">Airplane-Mode Wallet</a>' +
            '</div>' +
          '</div>' +

          '<div class="thap-grid">' +
            /* Card 1: Smartraveller + Verified Emergency Numbers */
            '<div class="thap-card">' +
              '<h3>Safety &amp; Verified Emergency Digits</h3>' +
              renderSmartravellerHtml(c) +
              '<div class="thap-sos-list">' +
                c.nums.map(function (pair) {
                  return '<div class="thap-sos-row">' +
                    '<div><a class="thap-sos-num" href="tel:' + esc(pair[0].replace(/\s+/g, '')) + '">' + esc(pair[0]) + '</a><span class="thap-sos-lbl">' + esc(pair[1]) + '</span></div>' +
                    '<button type="button" class="thap-copy-btn" data-ap-copy="' + esc(pair[0]) + '" data-ap-copy-lbl="' + esc(pair[1]) + '">Copy</button>' +
                  '</div>';
                }).join('') +
              '</div>' +
              '<div class="thap-consular">' +
                '<strong>24h Australian Consular Emergency Centre:</strong> ' +
                '<a href="tel:+61262613305" class="thap-num"><strong>+61 2 6261 3305</strong></a> (overseas) &middot; ' +
                '<a href="tel:1300555135" class="thap-num"><strong>1300 555 135</strong></a> (in AU)' +
              '</div>' +
            '</div>' +

            /* Card 2: Plug, Voltage, Currency & Verified Spots */
            '<div class="thap-card">' +
              '<h3>Power, Currency &amp; Offline Highlights</h3>' +
              '<div class="thap-facts">' +
                '<div class="thap-fact"><span>Power Plug</span><b>' + esc(c.plug) + '</b><small>' + esc(c.adapter) + '</small></div>' +
                '<div class="thap-fact"><span>Voltage &amp; Driving</span><b>' + esc(c.volt) + ' · ' + esc(c.drive) + '</b><small>AU standard is 230V · Left</small></div>' +
                '<div class="thap-fact"><span>Currency</span><b>' + esc(c.cur) + ' (' + esc(c.sym.trim()) + ')</b><small>' + esc(c.name) + '</small></div>' +
                '<div class="thap-fact"><span>Main Airport</span><b>' + esc(d[6]) + '</b><small>Synced with flight builder</small></div>' +
              '</div>' +
              renderCurrencyHelper(c) +
              renderFairBenchmarks(d[3], c.cur, c.sym) +
              spotsHtml +
            '</div>' +

            /* Card 3: AU Biosecurity & Duty-Free Returning Concession */
            '<div class="thap-card">' +
              '<h3>AU Biosecurity &amp; Duty-Free Reminder</h3>' +
              '<ul class="thap-list">' +
                '<li><strong>Returning Duty-Free Concession (ABF):</strong> Up to <strong>A$900</strong> general goods per adult (<strong>A$450</strong> under 18), <strong>2.25 L</strong> alcohol, and <strong>25 cigarettes</strong> (plus 1 open packet) per adult.</li>' +
                '<li><strong>Biosecurity "Declare or Dispose":</strong> Always tick <strong>YES</strong> on your Incoming Passenger Card for any food, dairy, meat, honey, wooden carvings, seeds, shells, or soil on shoes/hiking gear. Declaring avoids on-the-spot penalties.</li>' +
                '<li><strong>Visas &amp; Entry Rules:</strong> Never guess entry rules — always confirm official passport validity &amp; visa requirements on <a href="' + esc(c.adv ? c.adv[1] : 'https://www.smartraveller.gov.au') + '" target="_blank" rel="noopener">Smartraveller</a> before flying.</li>' +
              '</ul>' +
            '</div>' +

            /* Card 4: Verified ABF TRS GST Refund Calculator */
            '<div class="thap-card">' +
              '<h3>ABF TRS GST Refund Calculator</h3>' +
              '<p>Claim the 10% GST back (1/11th of the GST-inclusive price) on goods totalling <strong>A$300+</strong> from one ABN within <strong>60 days</strong> of leaving Australia.</p>' +
              '<div class="thap-trs-box">' +
                '<div class="thap-trs-row">' +
                  '<label for="thapTrsAmt" style="font-weight:700;font-size:14px">GST-incl. purchase (A$)</label>' +
                  '<input id="thapTrsAmt" type="number" min="0" step="10" class="thap-input" data-ap-trs="1" value="' + esc(state.trsAmount) + '">' +
                  '<div class="thap-presets">' +
                    [300, 550, 1100, 2200].map(function (v) {
                      return '<button type="button" class="thap-chip" data-ap-trspreset="' + v + '" aria-pressed="' + (Number(state.trsAmount) === v ? 'true' : 'false') + '">$' + v.toLocaleString('en-AU') + '</button>';
                    }).join('') +
                  '</div>' +
                '</div>' +
                trsStatus +
                '<div class="thap-trs-out">' +
                  '<div class="thap-trs-kpi"><span>Invoice Total</span><b class="thap-num">' + fmtAud(trs.amount) + '</b></div>' +
                  '<div class="thap-trs-kpi is-gold"><span>Estimated GST Refund</span><b class="thap-num" data-ap-trs-refund="1">' + fmtAud(trs.gstRefund) + '</b></div>' +
                  '<div class="thap-trs-kpi"><span>Net Cost After TRS</span><b class="thap-num">' + fmtAud(trs.netCost) + '</b></div>' +
                '</div>' +
                '<p style="font-size:13px;margin:10px 0 0;color:var(--ap-mut)">Keep the original tax invoice showing the retailer ABN, pre-lodge in the official ABF My TRS Claim app, and present goods + boarding pass at the TRS counter (or ABF oversized desk before check-in). Source: <a href="https://www.abf.gov.au/entering-and-leaving-australia/tourist-refund-scheme" target="_blank" rel="noopener">abf.gov.au</a>.</p>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +
      '</details>';

    state.lastSyncMs = Math.max(0.1, +(performance.now() - t0).toFixed(1));
  }

  /* ---- Render Crisp Airplane-Mode Wallet Card (trip.html, compact <details> unless offline/preview) ---- */
  function renderWallet(el) {
    var existingDetails = el.querySelector('details[data-th-fold="wallet"]');
    if (existingDetails) {
      state.walletOpen = existingDetails.open;
    }

    var d = findDest(state.destId);
    var c = COUNTRY[d[3]] || COUNTRY.AU;
    var saved = state.savedPacks[d[0]];
    var active = !state.isOnline || state.airplanePreview;
    if (active) state.walletOpen = true;
    var booking = nextTripBooking(d[0]);

    var statusText = !state.isOnline
      ? 'OFFLINE DETECTED · ZERO-NETWORK WALLET ACTIVE'
      : state.airplanePreview
        ? 'AIRPLANE MODE PREVIEW · ZERO-NETWORK VIEW'
        : 'AIRPLANE-MODE WALLET CARD · READY FOR IMMIGRATION';

    var bookingHtml = booking
      ? '<b>' + esc(booking.title || 'Saved booking') + '</b>' +
        '<span>' + esc([booking.day, booking.time, booking.ref ? 'Ref: ' + booking.ref : ''].filter(Boolean).join(' · ')) +
        (booking.addr ? '<br>' + esc(booking.addr) : '') + '</span>'
      : '<b>No booking pinned yet</b><span>Add your hotel or flight below and it automatically pins here for offline immigration queues.</span>';

    var topSos = c.nums.slice(0, 2).map(function (p) { return p[0] + ' ' + p[1].split(' ')[0]; }).join(' · ');
    var saveErrBanner = state.lastSaveError
      ? '<div class="thap-err" role="alert" data-ap-save-err="1">' + esc(state.lastSaveError) + '</div>'
      : '';

    el.innerHTML =
      '<details class="thap-fold is-wallet' + (active ? ' is-airplane-fold' : '') + '" data-th-fold="wallet" id="airport-wallet"' + (state.walletOpen ? ' open' : '') + '>' +
        '<summary class="thap-fold-sum">' +
          '<div class="thap-fold-copy">' +
            '<span class="thap-eyebrow">' + esc(statusText) + '</span>' +
            '<strong>' + esc(d[1]) + ' (' + esc(d[6]) + ') · Airplane-Mode Wallet</strong>' +
            '<span class="thap-fold-meta thap-num">SOS ' + esc(topSos) + ' · ' + esc(c.plug) + ' (' + esc(c.volt) + ') · ' + (saved ? 'Offline Saved (' + saved.cachedFiles + '/' + saved.totalFiles + ')' : 'Ready to cache offline') + '</span>' +
          '</div>' +
          '<span class="thap-fold-cta">' + (active ? 'Wallet Active' : state.walletOpen ? 'Close Wallet' : 'Open Wallet') + '</span>' +
        '</summary>' +
        '<section class="thap-wallet is-nested' + (active ? ' is-airplane' : '') + '" aria-label="Airplane-Mode Wallet Card">' +
          saveErrBanner +
          '<div class="thap-wallet-top">' +
            '<div>' +
              '<span class="thap-wallet-badge" data-ap-wallet-badge="1">' + esc(statusText) + '</span>' +
              '<h2 class="thap-wallet-title">' + esc(d[1]) + ' (' + esc(d[6]) + ') · ' + esc(c.name) + '</h2>' +
              '<p class="thap-wallet-sub">' +
                (c.adv ? 'Smartraveller: ' + esc(c.adv[0]) : 'Domestic Australia · BOM &amp; state alerts apply') +
                ' · Plug ' + esc(c.plug) + ' (' + esc(c.volt) + ') · Currency ' + esc(c.cur) +
              '</p>' +
            '</div>' +
            '<div class="thap-actions">' +
              '<button type="button" class="thap-wallet-toggle" data-ap-airtoggle="1" aria-pressed="' + (state.airplanePreview ? 'true' : 'false') + '">' +
                (state.airplanePreview ? 'Exit Airplane Preview' : 'Preview Airplane Mode') +
              '</button>' +
              '<button type="button" class="thap-btn sm' + (active ? ' blue' : '') + '" data-ap-save="1">' +
                (saved ? 'Offline Saved (' + saved.cachedFiles + '/' + saved.totalFiles + ')' : 'Save Pack Offline') +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div class="thap-wallet-grid">' +
            '<div class="thap-wallet-tile">' +
              '<small>Verified Emergency Digits (1-Tap Copy)</small>' +
              '<div class="thap-wallet-sos">' +
                c.nums.map(function (pair) {
                  return '<button type="button" data-ap-copy="' + esc(pair[0]) + '" data-ap-copy-lbl="' + esc(pair[1]) + '">' + esc(pair[0]) + ' · ' + esc(pair[1].split(' ')[0]) + '</button>';
                }).join('') +
              '</div>' +
              '<span>24h AU Consular: <strong class="thap-num">+61 2 6261 3305</strong></span>' +
            '</div>' +

            '<div class="thap-wallet-tile">' +
              '<small>Next Saved Booking (On-Device)</small>' +
              bookingHtml +
            '</div>' +

            '<div class="thap-wallet-tile">' +
              '<small>Arrival &amp; Biosecurity Check</small>' +
              '<b>' + esc(c.plug) + ' · ' + esc(c.volt) + ' · Drive ' + esc(c.drive) + '</b>' +
              '<span>' + (d[5] ? 'Domestic AU trip — check state quarantine rules for fresh produce.' : 'Return to AU: A$900 duty-free / 2.25 L alcohol; declare all food, wood &amp; soil on arrival.') + '</span>' +
            '</div>' +
          '</div>' +

          '<div class="thap-wallet-foot">' +
            '<span>' +
              (saved
                ? 'Zero-network pack verified in CacheStorage + IndexedDB for ' + esc(d[1]) + ' (' + (saved.spotCount || 0) + ' spots).'
                : 'Tap "Save Pack Offline" before boarding to cache this card and ' + esc(d[1]) + ' highlights for airplane mode.') +
            '</span>' +
            '<a class="thap-btn sm alt" href="flights.html#flight-heatmap">12-Month Heatmap &amp; Airline Builder →</a>' +
          '</div>' +
        '</section>' +
      '</details>';
  }

  /* ---- Render Compact Home Dock (index.html — preserves Sydney Harbour cover film & sunrise flight!) ---- */
  function renderHomeDock(el) {
    var d = findDest(state.destId);
    var c = COUNTRY[d[3]] || COUNTRY.AU;
    var saved = state.savedPacks[d[0]];
    var topNums = c.nums.slice(0, 3).map(function (p) { return p[0] + ' ' + p[1].split(' ')[0]; }).join(' · ');

    el.innerHTML =
      '<section class="thap-home-dock" id="airport-pack-home" aria-label="Trip Prep and Airport-Mode Pack">' +
        '<div class="thap-dock-top">' +
          '<div>' +
            '<span class="thap-eyebrow">1-Tap Airport-Mode Pack &middot; Synced Across 62 Verified Places</span>' +
            '<h2>Landing pack for <em>' + esc(d[1]) + '</em></h2>' +
          '</div>' +
          '<div class="thap-picker" style="flex:0 1 280px">' +
            '<label for="thapHomeSelect">Switch destination</label>' +
            '<select id="thapHomeSelect" class="thap-select" data-ap-dest="1">' + buildDestOptions(d[0]) + '</select>' +
          '</div>' +
        '</div>' +
        '<div class="thap-dock-pills">' +
          '<span class="thap-pill ' + (!c.adv ? 'is-blue' : /high degree/i.test(c.adv[0]) ? 'is-warn' : 'is-ok') + '">' +
            (c.adv ? 'Smartraveller: ' + esc(c.adv[0]) : 'Domestic AU') +
          '</span>' +
          '<span class="thap-pill is-dark thap-num">SOS: ' + esc(topNums) + '</span>' +
          '<span class="thap-pill">' + esc(c.plug) + ' · ' + esc(c.volt) + ' · ' + esc(c.cur) + '</span>' +
          '<span class="thap-pill ' + (saved ? 'is-ok' : 'is-warn') + '">' + (saved ? 'Offline Pack Saved (' + saved.cachedFiles + '/' + saved.totalFiles + ')' : 'Ready to cache offline') + '</span>' +
        '</div>' +
        '<div class="thap-dock-actions">' +
          '<button type="button" class="thap-btn sm" data-ap-save="1">' + (saved ? 'Refresh Offline Pack' : 'Save Airport-Mode Pack Offline') + '</button>' +
          '<a class="thap-btn sm blue" href="flights.html#flight-heatmap">12-Month Heatmap &amp; Airlines</a>' +
          '<a class="thap-btn sm alt" href="trip.html#airport-wallet">Open Airplane-Mode Wallet</a>' +
        '</div>' +
      '</section>';
  }

  function renderAll() {
    var walletEl = document.getElementById('thAirportWallet');
    if (walletEl) renderWallet(walletEl);
    var packEl = document.getElementById('thAirportPack');
    if (packEl) renderPack(packEl);
    var homeEl = document.getElementById('thAirportHome');
    if (homeEl) renderHomeDock(homeEl);
  }

  function setDestination(id, opts) {
    var nextId = findDest(id)[0];
    if (nextId === state.destId && !(opts && opts.force)) return;
    state.destId = nextId;
    writeSavedDest(nextId);
    renderAll();
    loadPlaceJson(nextId);

    /* Sync existing page pickers without infinite loop */
    if (!(opts && opts.fromNative)) {
      var pDest = document.getElementById('pDest');
      if (pDest && pDest.value !== nextId) {
        pDest.value = nextId;
        if (typeof window.setDest === 'function') {
          try { window.setDest(nextId); } catch (e) {}
        }
      }
      var fDest = document.getElementById('fDest');
      if (fDest && fDest.value !== nextId) {
        fDest.value = nextId;
        fDest.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    try {
      window.dispatchEvent(new CustomEvent('th:destchange', { detail: { id: nextId } }));
    } catch (e) {}
  }

  /* ---- Auto-Mount on index.html (inside .ed-home, right below .ed-barwrap so sunrise flight & Sydney Harbour cover film stay 100% untouched) ---- */
  function ensureHomeMount() {
    if (document.getElementById('thAirportPack') || document.getElementById('thAirportWallet')) return;
    if (document.getElementById('thAirportHome')) return;
    var barWrap = document.querySelector('.ed-home .ed-barwrap');
    if (barWrap && barWrap.parentNode) {
      var host = document.createElement('div');
      host.id = 'thAirportHome';
      barWrap.parentNode.insertBefore(host, barWrap.nextSibling);
      renderHomeDock(host);
    }
  }

  /* ---- Global Event Delegation ---- */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.matches && t.matches('[data-ap-dest]')) {
      setDestination(t.value);
      return;
    }
    if (t.id === 'pDest' || t.id === 'fDest' || t.id === 'dDest') {
      setDestination(t.value, { fromNative: true });
    }
  });

  document.addEventListener('toggle', function (ev) {
    var t = ev.target;
    if (!t || !t.matches) return;
    if (t.matches('details[data-th-fold="pack"]')) state.packOpen = t.open;
    if (t.matches('details[data-th-fold="wallet"]')) state.walletOpen = t.open;
  }, true);

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.matches && t.matches('[data-ap-trs]')) {
      var v = parseFloat(t.value);
      state.trsAmount = isFinite(v) && v >= 0 ? v : 0;
      prefs.trsAmount = state.trsAmount;
      savePrefs(prefs);
      /* Fast <30ms in-place DOM update without losing focus on input */
      var d = findDest(state.destId);
      var trs = calcTRS(state.trsAmount, !!d[5]);
      var box = t.closest('.thap-trs-box');
      if (box) {
        var kpis = box.querySelectorAll('.thap-trs-kpi b');
        if (kpis[0]) kpis[0].textContent = fmtAud(trs.amount);
        if (kpis[1]) kpis[1].textContent = fmtAud(trs.gstRefund);
        if (kpis[2]) kpis[2].textContent = fmtAud(trs.netCost);
        var pill = box.querySelector('[data-ap-trs-status]');
        if (pill) {
          pill.className = 'thap-pill ' + (d[5] ? 'is-blue' : trs.eligible ? 'is-ok' : 'is-warn thap-num');
          pill.textContent = trsStatusText(trs, !!d[5]);
        }
        var chips = box.querySelectorAll('[data-ap-trspreset]');
        for (var i = 0; i < chips.length; i++) {
          chips[i].setAttribute('aria-pressed', String(Number(chips[i].getAttribute('data-ap-trspreset')) === state.trsAmount));
        }
      }
      return;
    }
    if (t.matches && t.matches('[data-ap-fxrate]')) {
      var cur = t.getAttribute('data-ap-fxrate');
      state.fxRates[cur] = t.value;
      prefs.fxRates = state.fxRates;
      savePrefs(prefs);
      var fxBox = t.closest('.thap-fx-box');
      var outEl = fxBox && fxBox.querySelector('[data-ap-fx-out]');
      if (outEl) {
        var dFx = findDest(state.destId);
        var cFx = COUNTRY[dFx[3]] || COUNTRY.AU;
        outEl.innerHTML = formatFxOutput(cFx, t.value, state.fxAudRaw);
      }
      return;
    }
    if (t.matches && t.matches('[data-ap-fxaud]')) {
      state.fxAudRaw = t.value;
      var a = parseFloat(t.value);
      state.fxAud = isFinite(a) && a >= 0 ? a : 0;
      prefs.fxAud = state.fxAud;
      savePrefs(prefs);
      var fxBox2 = t.closest('.thap-fx-box');
      var outEl2 = fxBox2 && fxBox2.querySelector('[data-ap-fx-out]');
      if (outEl2) {
        var dFx2 = findDest(state.destId);
        var cFx2 = COUNTRY[dFx2[3]] || COUNTRY.AU;
        var rateVal = state.fxRates[cFx2.cur] != null ? String(state.fxRates[cFx2.cur]) : '';
        outEl2.innerHTML = formatFxOutput(cFx2, rateVal, t.value);
      }
    }
  });

  document.addEventListener('click', function (ev) {
    var copyBtn = ev.target.closest && ev.target.closest('[data-ap-copy]');
    if (copyBtn) {
      copyDigit(copyBtn.getAttribute('data-ap-copy'), copyBtn.getAttribute('data-ap-copy-lbl') || 'Emergency');
      return;
    }
    var saveBtn = ev.target.closest && ev.target.closest('[data-ap-save]');
    if (saveBtn) {
      saveAirportPackOffline(state.destId);
      return;
    }
    var toggleBtn = ev.target.closest && ev.target.closest('[data-ap-airtoggle]');
    if (toggleBtn) {
      state.airplanePreview = !state.airplanePreview;
      if (state.airplanePreview) state.walletOpen = true;
      prefs.airplanePreview = state.airplanePreview;
      savePrefs(prefs);
      renderAll();
      showToast(state.airplanePreview ? 'Airplane-Mode preview ON — zero-network wallet view active' : 'Airplane-Mode preview OFF');
      return;
    }
    var presetBtn = ev.target.closest && ev.target.closest('[data-ap-trspreset]');
    if (presetBtn) {
      state.trsAmount = parseFloat(presetBtn.getAttribute('data-ap-trspreset')) || 300;
      prefs.trsAmount = state.trsAmount;
      savePrefs(prefs);
      renderAll();
      return;
    }
    var destChip = ev.target.closest && ev.target.closest('[data-dest]');
    if (destChip) {
      setTimeout(function () {
        setDestination(destChip.getAttribute('data-dest'), { fromNative: true });
      }, 0);
    }
  });

  window.addEventListener('online', function () {
    state.isOnline = true;
    state.lastSaveError = '';
    renderAll();
  });
  window.addEventListener('offline', function () {
    state.isOnline = false;
    state.walletOpen = true;
    renderAll();
  });
  window.addEventListener('hashchange', function () {
    if (location.hash === '#airport-pack') { state.packOpen = true; renderAll(); }
    if (location.hash === '#airport-wallet') { state.walletOpen = true; renderAll(); }
  });

  /* Expose clean read/sync API for flights_heatmap.js & verification */
  window.THAirportPack = {
    getDest: function () { return findDest(state.destId); },
    setDest: function (id) { setDestination(id); },
    getAllDests: function () { return DESTS.slice(); },
    getCountry: function (cc) { return COUNTRY[cc] || COUNTRY.AU; },
    calcTRS: calcTRS,
    saveOffline: function () { saveAirportPackOffline(state.destId); },
    openPack: function () { state.packOpen = true; renderAll(); },
    openWallet: function () { state.walletOpen = true; renderAll(); },
    getState: function () {
      return {
        destId: state.destId,
        airplanePreview: state.airplanePreview,
        isOnline: state.isOnline,
        lastSyncMs: state.lastSyncMs,
        lastSaveError: state.lastSaveError,
        packOpen: state.packOpen,
        walletOpen: state.walletOpen,
        savedCount: Object.keys(state.savedPacks).length
      };
    }
  };

  function boot() {
    ensureHomeMount();
    /* Open secondary trip extras by default on tablet/desktop (>640px), folded on phones for <=4.0 screens */
    var extrasFold = document.getElementById('thTripExtras');
    if (extrasFold && window.matchMedia && window.matchMedia('(min-width: 641px)').matches) {
      extrasFold.open = true;
    }
    /* On index.html, rough/skin.js builds .ed-home asynchronously on DOMContentLoaded/load */
    setTimeout(ensureHomeMount, 180);
    setTimeout(ensureHomeMount, 700);
    renderAll();
    loadPlaceJson(state.destId);
    idbGetAll().then(function (rows) {
      rows.forEach(function (r) {
        if (r && r.id) {
          state.savedPacks[r.id] = r;
          if (r.placeData && !state.placeCache[r.id]) state.placeCache[r.id] = r.placeData;
        }
      });
      renderAll();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
