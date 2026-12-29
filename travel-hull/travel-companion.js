/* Travel Hull — All-in-One Travel Companion (travel-companion.js)
   Unites 6 offline-first capabilities inside the approved Coastal Magazine look:
     1. Private Travel Docs Safe (AES-256-GCM + PBKDF2-SHA256 310k passphrase vault in IndexedDB, 100% on-device)
     2. Offline Saves & Downloads Pack (verified CacheStorage + IndexedDB asset count, never fakes saved)
     3. 15-Language Verified Offline Phrase & Sign Deck (Everyday + Medical/Emergency + Signs/Menus, zero fake live API claims)
     4. 100% Offline Currency & Tipping Quick-Reference Card (Manual offline rate entered before flight + AU/NZ/US/EU/JP/Bali/Fiji tipping guide)
     5. Offline Map Pin & Export Saver (IndexedDB pins + offline GPS bearing/distance + GPX/GeoJSON export)
     6. AU / NZ / Global Travel Headache Solvers (Dell-verified emergency numbers incl. Cook Islands/Indonesia/South Africa/Fiji, ABF/TRS customs, baggage/delay rights, eSIM checklist) */
(function () {
  'use strict';

  var root = document.getElementById('thCompanion');
  if (!root) return;

  var mode = root.getAttribute('data-thc-mode') || 'full';
  var DB_NAME = 'th_companion_v1';
  var STORE_SAFE_CFG = 'safe_cfg';
  var STORE_SAFE_ITEMS = 'safe_items';
  var STORE_PINS = 'map_pins';
  var STORE_META = 'offline_meta';
  var PACK_CACHE = 'th-offline-pack-v2';
  var PBKDF2_ITER = 310000;
  var LOCK_MS = 180000;

  var PACK_FILES = [
    './',
    'index.html',
    'trip.html',
    'tools.html',
    'flights.html',
    'weather.html',
    'money.html',
    'travel-companion.css',
    'travel-companion.js',
    'l3.css',
    'l3.js',
    'fx.js',
    'toolfix.js',
    'rough/skin.css',
    'rough/skin-pages.css',
    'rough/skin-pages.js',
    'rough/fonts/fraunces.woff2',
    'rough/fonts/fraunces-italic.woff2',
    'fonts/sora.woff2',
    'fonts/inter.woff2'
  ];

  /* 100% Verified emergency numbers matching live origin/main 559b5f7 (Cook Islands, Indonesia/Bali, South Africa, Fiji, Thailand, etc.) */
  var EMERGENCY = {
    AU: { name: 'Australia', nums: [['000', 'Police, Fire & Ambulance'], ['112', 'Mobile emergency (GSM)'], ['131 444', 'Police non-urgent']] },
    NZ: { name: 'New Zealand', nums: [['111', 'Police, Fire & Ambulance'], ['105', 'Police non-urgent']] },
    ID: { name: 'Indonesia (incl. Bali)', nums: [['110', 'Police'], ['119', 'Medical emergency'], ['113', 'Fire'], ['118', 'Ambulance & rescue'], ['112', 'General emergency']] },
    TH: { name: 'Thailand', nums: [['191', 'Police'], ['1669', 'Ambulance / Medical'], ['199', 'Fire'], ['1155', 'Tourist Police (English)']] },
    CK: { name: 'Cook Islands', nums: [['999', 'Emergency'], ['22664', 'Hospital (Rarotonga)'], ['22499', 'Police'], ['996', 'Fire'], ['998', 'Ambulance']] },
    FJ: { name: 'Fiji', nums: [['917', 'Police'], ['911', 'Ambulance'], ['910', 'Fire']] },
    ZA: { name: 'South Africa', nums: [['10111', 'Police'], ['10177', 'Ambulance & Fire'], ['112', 'Mobile emergency']] },
    JP: { name: 'Japan', nums: [['110', 'Police'], ['119', 'Fire & Ambulance'], ['050-3816-2787', 'JNTO 24h Visitor Hotline']] },
    SG: { name: 'Singapore', nums: [['999', 'Police'], ['995', 'Ambulance & Fire']] },
    VN: { name: 'Vietnam', nums: [['113', 'Police'], ['115', 'Ambulance'], ['114', 'Fire']] },
    MY: { name: 'Malaysia', nums: [['999', 'Police, Fire & Ambulance'], ['112', 'Mobile emergency']] },
    KR: { name: 'South Korea', nums: [['112', 'Police'], ['119', 'Fire & Ambulance'], ['1330', 'Travel Hotline']] },
    HK: { name: 'Hong Kong', nums: [['999', 'Police, Fire & Ambulance']] },
    AE: { name: 'United Arab Emirates (Dubai)', nums: [['999', 'Police (any emergency)'], ['998', 'Ambulance'], ['997', 'Fire']] },
    VU: { name: 'Vanuatu (Port Vila)', nums: [['111', 'Police'], ['113', 'Fire'], ['115', 'Ambulance (Port Vila, Luganville)']] },
    NC: { name: 'New Caledonia (Noumea)', nums: [['17', 'Police'], ['15', 'Ambulance'], ['18', 'Fire'], ['16', 'Sea rescue']] },
    GB: { name: 'United Kingdom', nums: [['999', 'Police, Fire & Ambulance'], ['112', 'Emergency (mobile)'], ['111', 'NHS non-urgent medical']] },
    US: { name: 'United States & Canada', nums: [['911', 'Police, Fire & Ambulance']] },
    EU: { name: 'Europe (EU / Schengen)', nums: [['112', 'Police, Fire & Ambulance (all EU)']] }
  };

  var DEST_TO_CC = {
    goldcoast: 'AU', sunshinecoast: 'AU', noosa: 'AU', brisbane: 'AU', cairns: 'AU', portdouglas: 'AU',
    whitsundays: 'AU', townsville: 'AU', byron: 'AU', sydney: 'AU', bluemountains: 'AU', huntervalley: 'AU',
    portstephens: 'AU', canberra: 'AU', melbourne: 'AU', greatoceanroad: 'AU', phillipisland: 'AU',
    hobart: 'AU', launceston: 'AU', adelaide: 'AU', perth: 'AU', margaretriver: 'AU', broome: 'AU',
    darwin: 'AU', alice: 'AU', uluru: 'AU',
    bali: 'ID', ubud: 'ID', phuket: 'TH', bangkok: 'TH', chiangmai: 'TH', kohsamui: 'TH',
    rarotonga: 'CK', tokyo: 'JP', osaka: 'JP', kyoto: 'JP', niseko: 'JP', nadi: 'FJ',
    singapore: 'SG', hanoi: 'VN', hcmc: 'VN', hoian: 'VN', kl: 'MY', seoul: 'KR',
    hongkong: 'HK', dubai: 'AE', portvila: 'VU', noumea: 'NC',
    auckland: 'NZ', queenstown: 'NZ', rotorua: 'NZ', christchurch: 'NZ', wellington: 'NZ',
    london: 'GB', la: 'US', nyc: 'US', honolulu: 'US', lasvegas: 'US',
    paris: 'EU', rome: 'EU', barcelona: 'EU', athens: 'EU'
  };

  var DEST_TO_LANG = {
    bali: 'id', ubud: 'id', tokyo: 'ja', osaka: 'ja', kyoto: 'ja', niseko: 'ja',
    phuket: 'th', bangkok: 'th', chiangmai: 'th', kohsamui: 'th', nadi: 'fj',
    rome: 'it', paris: 'fr', noumea: 'fr', barcelona: 'es', athens: 'el',
    seoul: 'ko', hanoi: 'vi', hcmc: 'vi', hoian: 'vi', hongkong: 'zh', dubai: 'ar',
    auckland: 'mi', queenstown: 'mi', rotorua: 'mi', christchurch: 'mi', wellington: 'mi', rarotonga: 'mi'
  };

  var DEST_TO_FX = {
    bali: 'ID', ubud: 'ID', tokyo: 'JP', osaka: 'JP', kyoto: 'JP', niseko: 'JP',
    nadi: 'FJ', auckland: 'NZ', queenstown: 'NZ', rotorua: 'NZ', christchurch: 'NZ', wellington: 'NZ', rarotonga: 'NZ',
    la: 'US', nyc: 'US', honolulu: 'US', lasvegas: 'US',
    paris: 'EU', rome: 'EU', barcelona: 'EU', athens: 'EU'
  };

  /* 15 High-Use Verified Offline Travel Languages (Everyday + Medical/Emergency + Signs/Menus)
     Phrase tuple: [English, Local script, Phonetic guide, Category ('everyday' | 'medical')] */
  var LANGS = {
    id: {
      name: 'Indonesian (Bali)',
      bcp: 'id-ID',
      phrases: [
        ['Hello / Good morning', 'Halo / Selamat pagi', 'hah-loh / se-lah-mat pah-gee', 'everyday'],
        ['Thank you', 'Terima kasih', 'te-ree-mah kah-see', 'everyday'],
        ['How much is this?', 'Berapa harganya?', 'be-rah-pah har-gah-nyah', 'everyday'],
        ['Too expensive — lower price?', 'Terlalu mahal, bisa kurang?', 'ter-lah-loo mah-hal, bee-sah koo-rang', 'everyday'],
        ['Please use the meter', 'Tolong pakai argo', 'toh-long pah-kai ar-goh', 'everyday'],
        ['Not spicy, please', 'Tidak pedas, ya', 'tee-dak pe-das, yah', 'everyday'],
        ['Where is the toilet?', 'Di mana toilet?', 'dee mah-nah toy-let', 'everyday'],
        ['No ice / bottled water only', 'Tanpa es / air mineral botol', 'tan-pah ess / ah-eer mee-ne-ral', 'everyday'],
        ['Help! / Please help me', 'Tolong! Tolong saya', 'toh-long! toh-long sah-yah', 'medical'],
        ['I need a doctor / hospital', 'Saya perlu dokter / rumah sakit', 'sah-yah per-loo dok-ter / roo-mah sah-kit', 'medical'],
        ['I have a food allergy', 'Saya alergi makanan', 'sah-yah ah-ler-gee mah-kah-nan', 'medical'],
        ['Where is a pharmacy?', 'Di mana apotek?', 'dee mah-nah ah-poh-tek', 'medical']
      ],
      signs: [
        ['Keluar', 'Exit'],
        ['Masuk', 'Entrance'],
        ['Dilarang Masuk', 'Do not enter'],
        ['Tunai Saja', 'Cash only'],
        ['Apotek', 'Pharmacy / Chemist'],
        ['Rumah Sakit / UGD', 'Hospital / Emergency'],
        ['Buka / Tutup', 'Open / Closed'],
        ['Hati-Hati', 'Caution / Be careful']
      ]
    },
    ja: {
      name: 'Japanese (Japan)',
      bcp: 'ja-JP',
      phrases: [
        ['Excuse me / Sorry', 'すみません', 'su-mi-ma-sen', 'everyday'],
        ['Thank you very much', 'ありがとうございます', 'a-ri-ga-tou go-za-i-ma-su', 'everyday'],
        ['How much is this?', 'これはいくらですか？', 'ko-re wa i-ku-ra de-su ka', 'everyday'],
        ['Where is the toilet?', 'トイレはどこですか？', 'to-i-re wa do-ko de-su ka', 'everyday'],
        ['Please take me to this address', 'この住所までお願いします', 'ko-no juu-sho ma-de o-ne-ga-i shi-ma-su', 'everyday'],
        ['Where is the train station?', '駅はどこですか？', 'e-ki wa do-ko de-su ka', 'everyday'],
        ['The bill, please', 'お会計をお願いします', 'o-ka-i-ke-i o o-ne-ga-i shi-ma-su', 'everyday'],
        ['Help me, please!', '助けてください！', 'ta-su-ke-te ku-da-sa-i', 'medical'],
        ['Please call an ambulance / doctor', '救急車を呼んでください', 'kyuu-kyuu-sha o yon-de ku-da-sa-i', 'medical'],
        ['I have a food allergy (nuts/shellfish)', '食べ物アレルギーがあります', 'ta-be-mo-no a-re-ru-gii ga a-ri-ma-su', 'medical'],
        ['Where is a pharmacy?', '薬局はどこですか？', 'yak-kyo-ku wa do-ko de-su ka', 'medical']
      ],
      signs: [
        ['出口', 'Exit (Deguchi)'],
        ['入口', 'Entrance (Iriguchi)'],
        ['お手洗い / トイレ', 'Toilet / Restroom'],
        ['現金のみ', 'Cash only (No cards)'],
        ['禁煙', 'No smoking'],
        ['非常口', 'Emergency exit'],
        ['満席 / 満車', 'Full (seats / parking)'],
        ['免税', 'Tax-free shopping']
      ]
    },
    th: {
      name: 'Thai (Thailand)',
      bcp: 'th-TH',
      phrases: [
        ['Hello', 'สวัสดีครับ / ค่ะ', 'sa-wat-dee krap / ka', 'everyday'],
        ['Thank you', 'ขอบคุณครับ / ค่ะ', 'khop-khun krap / ka', 'everyday'],
        ['How much is this?', 'เท่าไหร่ครับ / คะ?', 'thao-rai krap / ka', 'everyday'],
        ['Not spicy, please', 'ไม่เผ็ดครับ / ค่ะ', 'mai phet krap / ka', 'everyday'],
        ['Where is the toilet?', 'ห้องน้ำอยู่ที่ไหน?', 'hong-nam yoo tee nai', 'everyday'],
        ['Please turn on the meter', 'เปิดมิเตอร์ด้วยครับ / ค่ะ', 'purt mi-ter duay', 'everyday'],
        ['The bill, please', 'เก็บเงินด้วยครับ / ค่ะ', 'gep ngern duay krap / ka', 'everyday'],
        ['Help! / Call a doctor', 'ช่วยด้วย / เรียกหมอ', 'chuay duay / riak mor', 'medical'],
        ['Take me to the hospital', 'พาไปโรงพยาบาลหน่อย', 'pah pai rohng-pa-ya-bahn noy', 'medical'],
        ['No peanuts (allergy)', 'แพ้ถั่ว ไม่ใส่ถั่ว', 'pae tua, mai sai tua', 'medical'],
        ['Where is a pharmacy?', 'ร้านขายยาอยู่ที่ไหน?', 'rahn kai yah yoo tee nai', 'medical']
      ],
      signs: [
        ['ทางออก', 'Exit'],
        ['ทางเข้า', 'Entrance'],
        ['ห้องน้ำ', 'Toilet'],
        ['รับเฉพาะเงินสด', 'Cash only'],
        ['ห้ามเข้า', 'No entry'],
        ['ร้านขายยา', 'Pharmacy'],
        ['โรงพยาบาล', 'Hospital'],
        ['ทางออกฉุกเฉิน', 'Emergency exit']
      ]
    },
    fj: {
      name: 'Fijian (Fiji)',
      bcp: 'en-AU',
      phrases: [
        ['Hello / Warm welcome', 'Bula! / Bula vinaka!', 'boo-lah / boo-lah vee-nah-kah', 'everyday'],
        ['Thank you very much', 'Vinaka vakalevu', 'vee-nah-kah vah-kah-leh-voo', 'everyday'],
        ['Please', 'Yalovinaka', 'yah-loh-vee-nah-kah', 'everyday'],
        ['Goodbye', 'Moce', 'moh-they', 'everyday'],
        ['Excuse me / Sorry', 'Tulou / Vosoti au', 'too-low / voh-soh-tee ow', 'everyday'],
        ['How much is this?', 'E vica na kena isau?', 'eh vee-thah nah keh-nah ee-sow', 'everyday'],
        ['Where is the toilet?', 'E vei na valelailai?', 'eh vay nah vah-leh-lai-lai', 'everyday'],
        ['Yes / No', 'Io / Sega', 'ee-oh / seng-ah', 'everyday'],
        ['Please help me', 'Yalovinaka vukei au', 'yah-loh-vee-nah-kah voo-kay ow', 'medical'],
        ['I need a doctor / hospital', 'Au gadreva e dua na vuniwai / valenibula', 'ow ngah-ndre-vah eh doo-ah nah voo-nee-wai', 'medical'],
        ['Emergency — call an ambulance (911)', 'Leqa tubukoso — qirita na lori ni valenibula', 'leng-ah too-boo-koh-soh', 'medical'],
        ['I have a food allergy', 'Au dau mate ena so na kakana', 'ow dow mah-teh eh-nah soh nah kah-kah-nah', 'medical']
      ],
      signs: [
        ['Curu ki tautuba / Exit', 'Exit'],
        ['Curu mai / Entrance', 'Entrance'],
        ['Valelailai', 'Toilet / Restroom'],
        ['Valenibula', 'Hospital / Clinic'],
        ['Sitote ni Wainimate', 'Pharmacy / Chemist'],
        ['Bula Vinaka', 'Warm welcome greeting'],
        ['Vinaka', 'Thank you']
      ]
    },
    it: {
      name: 'Italian (Italy)',
      bcp: 'it-IT',
      phrases: [
        ['Hello / Good morning', 'Buongiorno', 'bwon-jor-no', 'everyday'],
        ['Thank you very much', 'Grazie mille', 'graht-syeh mee-leh', 'everyday'],
        ['Excuse me / Sorry', 'Scusi / Mi scusi', 'skoo-zee / mee skoo-zee', 'everyday'],
        ['How much is it?', 'Quanto costa?', 'kwan-to kos-tah', 'everyday'],
        ['Where is the toilet?', "Dov'è il bagno?", 'doh-veh eel bahn-yo', 'everyday'],
        ['The bill, please', 'Il conto, per favore', 'eel kon-to pair fah-vo-reh', 'everyday'],
        ['Where is the train station?', "Dov'è la stazione?", 'doh-veh lah stat-syo-neh', 'everyday'],
        ['Help!', 'Aiuto!', 'ah-yoo-toh', 'medical'],
        ['Call an ambulance, please', "Chiami un'ambulanza, per favore", 'kyah-mee oon am-boo-lan-tsah', 'medical'],
        ['I need a doctor', 'Ho bisogno di un medico', 'oh bee-zohn-yo dee oon meh-dee-ko', 'medical'],
        ['I have a food allergy', "Ho un'allergia alimentare", 'oh oon al-lair-jee-ah ah-lee-men-tah-reh', 'medical']
      ],
      signs: [
        ['Uscita', 'Exit'],
        ['Ingresso / Entrata', 'Entrance'],
        ['Solo contanti', 'Cash only'],
        ['Vietato entrare', 'No entry'],
        ['Farmacia', 'Pharmacy'],
        ['Pronto Soccorso', 'Hospital emergency'],
        ['Coperto', 'Table cover charge']
      ]
    },
    fr: {
      name: 'French (France / New Caledonia)',
      bcp: 'fr-FR',
      phrases: [
        ['Hello / Good day', 'Bonjour', 'bon-zhoor', 'everyday'],
        ['Thank you very much', 'Merci beaucoup', 'mair-see boh-koo', 'everyday'],
        ['Excuse me', 'Excusez-moi', 'ex-koo-zay mwah', 'everyday'],
        ['How much does it cost?', "C'est combien ?", 'seh kom-byen', 'everyday'],
        ['Where are the toilets?', 'Où sont les toilettes ?', 'oo sohn lay twah-let', 'everyday'],
        ['Tap water carafe, please', "Une carafe d'eau, s'il vous plaît", 'oon ka-raf doh, seel voo pleh', 'everyday'],
        ['The bill, please', "L'addition, s'il vous plaît", 'la-dee-syohn, seel voo pleh', 'everyday'],
        ['Help!', 'Au secours !', 'oh suh-koor', 'medical'],
        ['Call an ambulance', 'Appelez une ambulance', 'ah-play oon om-boo-lahns', 'medical'],
        ['I need a doctor', "J'ai besoin d'un médecin", 'zhay buh-zwan duhn mayd-san', 'medical'],
        ['I am allergic to...', 'Je suis allergique à...', 'zhuh swee a-lair-zheek ah', 'medical']
      ],
      signs: [
        ['Sortie', 'Exit'],
        ['Entrée', 'Entrance'],
        ['Sortie de secours', 'Emergency exit'],
        ['Espèces uniquement', 'Cash only'],
        ['Sens interdit', 'No entry'],
        ['Pharmacie', 'Pharmacy'],
        ['Urgences', 'Hospital emergency']
      ]
    },
    es: {
      name: 'Spanish (Spain / Latin America)',
      bcp: 'es-ES',
      phrases: [
        ['Hello / Please', 'Hola / Por favor', 'oh-lah / por fah-vor', 'everyday'],
        ['Thank you very much', 'Muchas gracias', 'moo-chahs grah-syahs', 'everyday'],
        ['Excuse me / Sorry', 'Disculpe / Perdón', 'dees-kool-peh / pair-dohn', 'everyday'],
        ['How much is it?', '¿Cuánto cuesta?', 'kwan-to kwes-tah', 'everyday'],
        ['Where is the toilet?', '¿Dónde está el baño?', 'don-deh es-tah el bahn-yo', 'everyday'],
        ['The bill, please', 'La cuenta, por favor', 'lah kwen-tah por fah-vor', 'everyday'],
        ['Take me to this address', 'Lléveme a esta dirección, por favor', 'yeh-veh-meh ah es-tah dee-rek-syon', 'everyday'],
        ['Help!', '¡Ayuda! / ¡Socorro!', 'ah-yoo-dah / soh-koh-roh', 'medical'],
        ['Call an ambulance', 'Llame a una ambulancia', 'yah-meh ah oo-nah am-boo-lan-syah', 'medical'],
        ['I need a doctor', 'Necesito un médico', 'neh-seh-see-toh oon meh-dee-koh', 'medical'],
        ['I am allergic to...', 'Soy alérgico/a a...', 'soy ah-lair-hee-ko ah', 'medical']
      ],
      signs: [
        ['Salida', 'Exit'],
        ['Entrada', 'Entrance'],
        ['Solo efectivo', 'Cash only'],
        ['Prohibido el paso', 'No entry'],
        ['Farmacia', 'Pharmacy'],
        ['Urgencias', 'Hospital emergency'],
        ['Baños / Servicios', 'Toilet / Restroom']
      ]
    },
    de: {
      name: 'German (Germany / Austria / CH)',
      bcp: 'de-DE',
      phrases: [
        ['Hello', 'Guten Tag / Hallo', 'goo-ten tahg / hah-loh', 'everyday'],
        ['Thank you very much', 'Vielen Dank', 'fee-len dahnk', 'everyday'],
        ['Excuse me', 'Entschuldigung', 'ent-shool-dee-goong', 'everyday'],
        ['How much is this?', 'Was kostet das?', 'vas kos-tet dahs', 'everyday'],
        ['Where is the toilet?', 'Wo ist die Toilette?', 'voh ist dee toy-let-teh', 'everyday'],
        ['The bill, please', 'Die Rechnung, bitte', 'dee rekh-noong bit-teh', 'everyday'],
        ['Tap water, please', 'Leitungswasser, bitte', 'ly-toongs-vas-ser bit-teh', 'everyday'],
        ['Help!', 'Hilfe!', 'hil-feh', 'medical'],
        ['I need a doctor', 'Ich brauche einen Arzt', 'ikh brow-kheh eye-nen ahrtst', 'medical'],
        ['Please call an ambulance', 'Bitte rufen Sie einen Krankenwagen', 'bit-teh roo-fen zee eye-nen krahn-ken-vah-gen', 'medical'],
        ['I have a food allergy', 'Ich habe eine Lebensmittelallergie', 'ikh hah-beh eye-neh lay-bens-mit-tel-ah-lair-gee', 'medical']
      ],
      signs: [
        ['Ausgang', 'Exit'],
        ['Eingang', 'Entrance'],
        ['Nur Barzahlung', 'Cash only'],
        ['Notausgang', 'Emergency exit'],
        ['Apotheke', 'Pharmacy'],
        ['Notaufnahme', 'Hospital emergency'],
        ['Kein Zutritt', 'No entry']
      ]
    },
    el: {
      name: 'Greek (Greece)',
      bcp: 'el-GR',
      phrases: [
        ['Hello', 'Γεια σας', 'yah-sahs', 'everyday'],
        ['Thank you', 'Ευχαριστώ', 'ef-ha-ree-stoh', 'everyday'],
        ['Please / You are welcome', 'Παρακαλώ', 'pah-rah-kah-loh', 'everyday'],
        ['Excuse me', 'Συγγνώμη', 'see-gnoh-mee', 'everyday'],
        ['How much is this?', 'Πόσο κάνει;', 'po-so kah-nee', 'everyday'],
        ['Where is the toilet?', 'Πού είναι η τουαλέτα;', 'poo ee-neh ee too-ah-leh-tah', 'everyday'],
        ['The bill, please', 'Τον λογαριασμό, παρακαλώ', 'ton lo-ga-ryaz-mo pah-rah-kah-loh', 'everyday'],
        ['Help!', 'Βοήθεια!', 'voh-ee-thee-ah', 'medical'],
        ['Call an ambulance', 'Καλέστε ασθενοφόρο', 'kah-les-teh as-theh-noh-foh-roh', 'medical'],
        ['I need a doctor', 'Χρειάζομαι γιατρό', 'hree-ah-zoh-meh yah-troh', 'medical'],
        ['I have a food allergy', 'Έχω αλλεργία σε τρόφιμα', 'eh-hoh ah-lair-yee-ah seh troh-fee-mah', 'medical']
      ],
      signs: [
        ['Έξοδος', 'Exit'],
        ['Είσοδος', 'Entrance'],
        ['Τουαλέτα', 'Toilet'],
        ['Φαρμακείο', 'Pharmacy'],
        ['Έξοδος Κινδύνου', 'Emergency exit'],
        ['Μόνο μετρητά', 'Cash only'],
        ['Νοσοκομείο', 'Hospital']
      ]
    },
    pt: {
      name: 'Portuguese (Portugal / Brazil)',
      bcp: 'pt-PT',
      phrases: [
        ['Hello / Good day', 'Olá / Bom dia', 'oh-lah / bohm dee-ah', 'everyday'],
        ['Thank you', 'Obrigado (m) / Obrigada (f)', 'oh-bree-gah-doo / oh-bree-gah-dah', 'everyday'],
        ['Please', 'Por favor', 'por fah-vor', 'everyday'],
        ['Excuse me / Sorry', 'Com licença / Desculpe', 'kohm lee-sen-sah / des-kool-peh', 'everyday'],
        ['How much is this?', 'Quanto custa isto?', 'kwan-toh koos-tah eesh-toh', 'everyday'],
        ['Where is the toilet?', 'Onde fica a casa de banho / o banheiro?', 'ohn-deh fee-kah ah kah-zah deh bahn-yoh', 'everyday'],
        ['The bill, please', 'A conta, por favor', 'ah kon-tah por fah-vor', 'everyday'],
        ['Help!', 'Socorro! / Ajuda!', 'soh-koh-hoo / ah-zhoo-dah', 'medical'],
        ['Call an ambulance', 'Chame uma ambulância', 'shah-meh oo-mah am-boo-lan-syah', 'medical'],
        ['I need a doctor', 'Preciso de um médico', 'preh-see-zoh deh oom meh-dee-koh', 'medical'],
        ['I have a food allergy', 'Tenho alergia alimentar', 'ten-yoh ah-lair-zhee-ah ah-lee-men-tar', 'medical']
      ],
      signs: [
        ['Saída', 'Exit'],
        ['Entrada', 'Entrance'],
        ['Apenas dinheiro', 'Cash only'],
        ['Entrada proibida', 'No entry'],
        ['Farmácia', 'Pharmacy'],
        ['Urgências / Pronto-Socorro', 'Hospital emergency'],
        ['Casa de banho / Banheiro', 'Toilet / Restroom']
      ]
    },
    ko: {
      name: 'Korean (South Korea)',
      bcp: 'ko-KR',
      phrases: [
        ['Hello', '안녕하세요', 'an-nyeong-ha-se-yo', 'everyday'],
        ['Thank you', '감사합니다', 'gam-sa-ham-ni-da', 'everyday'],
        ['Excuse me / Sorry', '저기요 / 죄송합니다', 'jeo-gi-yo / jwe-song-ham-ni-da', 'everyday'],
        ['How much is this?', '얼마예요?', 'eol-ma-ye-yo', 'everyday'],
        ['Where is the toilet?', '화장실이 어디예요?', 'hwa-jang-sil-i eo-di-ye-yo', 'everyday'],
        ['Please take me here', '이 주소로 가 주세요', 'ee ju-so-ro ga ju-se-yo', 'everyday'],
        ['The bill, please', '계산해 주세요', 'gye-san-hae ju-se-yo', 'everyday'],
        ['Help me!', '도와주세요!', 'do-wa-ju-se-yo', 'medical'],
        ['Please call an ambulance', '구급차를 불러 주세요', 'gu-geup-cha-reul bul-leo ju-se-yo', 'medical'],
        ['I need a doctor / hospital', '병원에 가야 해요', 'byeong-won-e ga-ya hae-yo', 'medical'],
        ['I have a food allergy', '음식 알레르기가 있어요', 'eum-sik al-le-reu-gi-ga i-sseo-yo', 'medical']
      ],
      signs: [
        ['출구', 'Exit'],
        ['입구', 'Entrance'],
        ['화장실', 'Toilet'],
        ['현금만 가능', 'Cash only'],
        ['비상구', 'Emergency exit'],
        ['약국', 'Pharmacy'],
        ['병원 / 응급실', 'Hospital / Emergency room']
      ]
    },
    vi: {
      name: 'Vietnamese (Vietnam)',
      bcp: 'vi-VN',
      phrases: [
        ['Hello', 'Xin chào', 'sin chow', 'everyday'],
        ['Thank you', 'Cảm ơn', 'gahm uhn', 'everyday'],
        ['Excuse me / Sorry', 'Xin lỗi', 'sin loy', 'everyday'],
        ['How much is this?', 'Cái này bao nhiêu tiền?', 'kai nai bow nyew tee-en', 'everyday'],
        ['Where is the toilet?', 'Nhà vệ sinh ở đâu?', 'nyah veh sin uh dow', 'everyday'],
        ['Take me to this address', 'Làm ơn đưa tôi đến địa chỉ này', 'lahm uhn doo-ah toy den dee-ah chee nai', 'everyday'],
        ['Not spicy', 'Không cay', 'khom kai', 'everyday'],
        ['Bill please', 'Tính tiền', 'tin tee-en', 'everyday'],
        ['Help me!', 'Cứu tôi với!', 'koo toy voy', 'medical'],
        ['I need a doctor', 'Tôi cần bác sĩ', 'toy kuhn bahk see', 'medical'],
        ['Please call an ambulance', 'Gọi xe cấp cứu giúp tôi', 'goy seh kup koo zoop toy', 'medical'],
        ['I have a food allergy', 'Tôi bị dị ứng thức ăn', 'toy bee zee ung tuk ahn', 'medical']
      ],
      signs: [
        ['Lối ra', 'Exit'],
        ['Lối vào', 'Entrance'],
        ['Nhà vệ sinh / WC', 'Toilet'],
        ['Chỉ nhận tiền mặt', 'Cash only'],
        ['Cấm vào', 'No entry'],
        ['Nhà thuốc', 'Pharmacy'],
        ['Bệnh viện / Cấp cứu', 'Hospital / Emergency']
      ]
    },
    zh: {
      name: 'Mandarin (China / Taiwan / SG)',
      bcp: 'zh-CN',
      phrases: [
        ['Hello', '你好', 'nee-how', 'everyday'],
        ['Thank you', '谢谢', 'shyeh-shyeh', 'everyday'],
        ['Excuse me / Sorry', '不好意思 / 对不起', 'boo-how ee-suh / dway-boo-chee', 'everyday'],
        ['How much is this?', '这个多少钱？', 'jeh-geh dwo-shao chyen', 'everyday'],
        ['Where is the toilet?', '洗手间在哪里？', 'shee-show-jyen dzai na-lee', 'everyday'],
        ['Take me to this address', '请带我去这个地址', 'ching dai wo chyoo jeh-geh dee-juh', 'everyday'],
        ['Bill please', '买单', 'my-dan', 'everyday'],
        ['Help! / Please help me', '救命！/ 请帮帮我', 'jyoh-ming / ching bahng-bahng woh', 'medical'],
        ['Please call an ambulance', '请叫救护车', 'ching jyow jyoh-hoo-cheh', 'medical'],
        ['I need a doctor / hospital', '我需要看医生 / 去医院', 'woh shyoo-yow kahn ee-shung', 'medical'],
        ['I have a food allergy', '我对食物过敏', 'woh dway shuh-woo gwoh-min', 'medical']
      ],
      signs: [
        ['出口', 'Exit'],
        ['入口', 'Entrance'],
        ['洗手间 / 卫生间', 'Toilet'],
        ['仅收现金', 'Cash only'],
        ['安全出口', 'Emergency exit'],
        ['药店', 'Pharmacy'],
        ['医院 / 急诊', 'Hospital / Emergency']
      ]
    },
    ar: {
      name: 'Arabic (UAE / Middle East)',
      bcp: 'ar-SA',
      rtl: true,
      phrases: [
        ['Hello / Peace be upon you', 'مرحباً / السلام عليكم', 'mar-ha-ban / as-sa-laa-mu a-lay-kum', 'everyday'],
        ['Thank you very much', 'شكراً جزيلاً', 'shuk-ran ja-zee-lan', 'everyday'],
        ['Please', 'من فضلك', 'min fad-lak', 'everyday'],
        ['Excuse me / Sorry', 'عفواً / لو سمحت', 'af-wan / law sa-maht', 'everyday'],
        ['How much is this?', 'بكم هذا؟', 'bi-kam haa-za', 'everyday'],
        ['Where is the toilet?', 'أين الحمام؟', 'ay-na al-ham-mam', 'everyday'],
        ['The bill, please', 'الحساب من فضلك', 'al-hi-saab min fad-lak', 'everyday'],
        ['Help me!', 'ساعدني! / النجدة!', 'saa-id-nee / an-naj-dah', 'medical'],
        ['Call an ambulance', 'اتصل بالإسعاف', 'it-ta-sil bil-is-aaf', 'medical'],
        ['I need a doctor', 'أحتاج إلى طبيب', 'ah-taaj i-laa ta-beeb', 'medical'],
        ['I have a food allergy', 'لدي حساسية من الطعام', 'la-day-ya ha-saa-see-ya min at-ta-aam', 'medical']
      ],
      signs: [
        ['خروج', 'Exit'],
        ['دخول', 'Entrance'],
        ['دورات المياه / حمام', 'Toilet / Restroom'],
        ['نقداً فقط', 'Cash only'],
        ['صيدلية', 'Pharmacy'],
        ['مستشفى / طوارئ', 'Hospital / Emergency'],
        ['مخرج طوارئ', 'Emergency exit']
      ]
    },
    mi: {
      name: 'Māori & Pacific (NZ / Islands)',
      bcp: 'en-NZ',
      phrases: [
        ['Hello / Be well (Te Reo Māori)', 'Kia ora', 'kee-ah oh-rah', 'everyday'],
        ['Good morning (Te Reo Māori)', 'Mōrena', 'moh-reh-nah', 'everyday'],
        ['Thank you (Te Reo Māori)', 'Ngā mihi / Kia ora', 'ngah mee-hee', 'everyday'],
        ['Welcome (Te Reo Māori)', 'Haere mai', 'hai-reh mai', 'everyday'],
        ['Goodbye — to one leaving (Māori)', 'Haere rā', 'hai-reh rah', 'everyday'],
        ['Hello (Cook Islands Māori)', 'Kia orana', 'kee-ah oh-rah-nah', 'everyday'],
        ['Thank you (Cook Islands Māori)', "Meitaki ma'ata", 'may-tah-kee mah-ah-tah', 'everyday'],
        ['Hello / Thank you (Samoan)', "Talofa / Fa'afetai", 'tah-loh-fah / fah-ah-feh-tai', 'everyday'],
        ['Hello / Thank you (Tongan)', 'Mālō e lelei / Mālō', 'mah-loh eh leh-lay / mah-loh', 'everyday'],
        ['Please help me (Te Reo Māori)', 'Āwhinatia mai au, koa', 'ah-fee-nah-tee-ah mai ow, koh-ah', 'medical'],
        ['I need a doctor / hospital (Māori)', 'Me kite au i tētahi tākuta / hōhipera', 'meh kee-teh ow ee teh-tah-hee tah-koo-tah', 'medical'],
        ['Emergency in NZ: Dial 111 (Cook Islands: 999)', 'Waea 111 mō te ohotata', 'wai-ah 111 moh teh oh-hoh-tah-tah', 'medical']
      ],
      signs: [
        ['Wharepaku', 'Toilet / Restroom (NZ)'],
        ['Puta / Putanga', 'Exit (NZ)'],
        ['Tomokanga', 'Entrance (NZ)'],
        ['Hōhipera', 'Hospital (NZ)'],
        ['Whare rongoā', 'Pharmacy (NZ)'],
        ['Rāhui', 'Temporary conservation restriction — respect & stay out'],
        ['Tapu', 'Sacred / restricted area — observe local guidance']
      ]
    }
  };

  /* 100% Offline Currency & Tipping Quick-Reference Data (AU / NZ / US / EU / JP / Bali / Fiji)
     ZERO hardcoded fake live rates — users enter today's rate manually before boarding! */
  var FX_REGIONS = {
    AU: {
      label: 'Australia (AUD)',
      short: 'AU · AUD',
      code: 'AUD',
      sym: 'A$',
      isHome: true,
      steps: [10, 20, 50, 100, 200, 500],
      tipVerdict: 'Not expected',
      tipTone: 'is-no',
      tipSummary: 'Award wages cover staff. Tipping is never mandatory in Australia.',
      tipDetails: [
        ['Restaurants & cafés', 'No tip expected. Rounding up or 5–10% for standout sit-down service is optional.'],
        ['Taxis & rideshare', 'Not expected — fare is metered or upfront in the app.'],
        ['Hotels & tours', 'Optional for private guides; not expected for check-in or housekeeping.'],
        ['Bill watch-out', 'Many cafés & venues add 10–15% weekend or public-holiday surcharges automatically.']
      ]
    },
    NZ: {
      label: 'New Zealand (NZD)',
      short: 'NZ · NZD',
      code: 'NZD',
      sym: 'NZ$',
      steps: [10, 20, 50, 100, 200, 500],
      tipVerdict: 'Not expected',
      tipTone: 'is-no',
      tipSummary: 'Tipping is not customary in New Zealand; service staff are paid standard wages.',
      tipDetails: [
        ['Restaurants & cafés', 'No tip expected. Optional 5–10% only for exceptional fine-dining service.'],
        ['Taxis & rideshare', 'Not expected — pay the metered or quoted fare.'],
        ['Hotels & tours', 'Optional for multi-day or private guides; never pressured.'],
        ['Card tip', 'Choose NZD (not AUD) on EFTPOS terminals to avoid dynamic currency conversion fees.']
      ]
    },
    US: {
      label: 'United States (USD)',
      short: 'US · USD',
      code: 'USD',
      sym: 'US$',
      steps: [5, 10, 20, 50, 100, 250],
      tipVerdict: 'Expected (15–20%)',
      tipTone: 'is-expected',
      tipSummary: 'Tipping is standard and forms a core part of hospitality wages in the US.',
      tipDetails: [
        ['Sit-down restaurants', '15–20% calculated on the pre-tax food & drink subtotal.'],
        ['Bars & coffee', 'US$1–$2 per drink at a bar; $1 or optional jar at counter cafés.'],
        ['Taxis & rideshare', '10–15% of the fare (in-app or cash).'],
        ['Hotels & porters', 'US$2–$5 per bag for bellhops; US$2–$5/night for housekeeping.'],
        ['Bill watch-out', 'Check for an auto-added "gratuity" or "service charge" (common for groups of 6+) so you do not tip twice.']
      ]
    },
    EU: {
      label: 'Europe / Eurozone (EUR)',
      short: 'EU · EUR',
      code: 'EUR',
      sym: '€',
      steps: [5, 10, 20, 50, 100, 200],
      tipVerdict: 'Small round-up (5–10%)',
      tipTone: '',
      tipSummary: 'Service is usually included by law; small cash round-ups for good table service are polite.',
      tipDetails: [
        ['Sit-down restaurants', 'Round up the bill or leave 5–10% in cash for attentive service.'],
        ['Cafés & bars', 'Leave small change or round up to the nearest Euro at table service; nothing at the counter.'],
        ['Taxis & tours', 'Round up to the nearest Euro; EUR 5–10 for full-day guided tours.'],
        ['Bill watch-out', 'In Italy, "coperto" is a standard per-person cover charge, not a tip. In France, "service compris" means service is already in the menu price.']
      ]
    },
    JP: {
      label: 'Japan (JPY)',
      short: 'JP · JPY',
      code: 'JPY',
      sym: '¥',
      decimals: 0,
      steps: [500, 1000, 2000, 5000, 10000, 20000],
      tipVerdict: 'Do not tip',
      tipTone: 'is-no',
      tipSummary: 'Tipping is not part of Japanese culture and can cause confusion or awkwardness.',
      tipDetails: [
        ['Restaurants & bars', 'Do not leave cash on the table — staff may run after you to return it.'],
        ['Taxis & hotels', 'Never expected; polite thanks ("Arigatou gozaimasu") is the right way to show appreciation.'],
        ['Ryokan / izakaya note', 'Some izakaya add a small fixed "otoshi" appetiser/seat charge, and upscale ryokan include a set service charge on the bill.'],
        ['Cash readiness', 'Smaller ramen shops, shrines, and rural buses can still be cash-only (7-Bank / Post Office ATMs accept foreign cards).']
      ]
    },
    ID: {
      label: 'Bali / Indonesia (IDR)',
      short: 'Bali · IDR',
      code: 'IDR',
      sym: 'Rp',
      decimals: 0,
      steps: [20000, 50000, 100000, 200000, 500000, 1000000],
      tipVerdict: 'Optional / check ++',
      tipTone: '',
      tipSummary: 'Not mandatory — many venues add tax + service ("++"), while small cash tips for drivers & warungs are appreciated.',
      tipDetails: [
        ['Restaurants & cafés', 'Look for "++" on menus (often 10% government tax + 5–10% service already added). At small warungs without service charge, rounding up or Rp 10k–20k is kind.'],
        ['Private day drivers & guides', 'Rp 50,000–100,000 for a full day of great service is warmly appreciated.'],
        ['Spas & porters', 'Rp 10,000–30,000 cash in clean notes for good service.'],
        ['Money changer rule', 'Use licensed money changers only, count cash yourself at the counter, and refuse AUD conversion on card terminals.']
      ]
    },
    FJ: {
      label: 'Fiji (FJD)',
      short: 'Fiji · FJD',
      code: 'FJD',
      sym: 'FJ$',
      steps: [10, 20, 50, 100, 200, 500],
      tipVerdict: 'Not expected (staff box)',
      tipTone: 'is-no',
      tipSummary: 'Fijian hospitality comes without expectation of tips; resort staff boxes are preferred over individual tipping.',
      tipDetails: [
        ['Resorts & hotels', 'Many resorts keep a shared Staff Christmas / Community Fund box at reception so kitchen, housekeeping, and grounds teams share fairly.'],
        ['Restaurants & cafés', 'Not expected — menus are priced inclusively (check card surcharges).'],
        ['Private boat & tour guides', 'Small FJD cash notes or sincere thanks ("Vinaka vakalevu") for standout private tours are welcomed.'],
        ['Cash tip', 'Keep small FJD notes for local markets, buses, and outer-island villages.']
      ]
    }
  };

  var ROAMING_CHECKLIST = [
    ['roam_off', 'Switch OFF Australian carrier Data Roaming before landing (prevents $5–$15/day auto-charges).'],
    ['esim_unlock', 'Confirm phone is network-unlocked and eSIM-ready before buying a travel eSIM.'],
    ['wifi_call', 'Enable Wi-Fi Calling on your AU SIM and test banking 2FA codes via app (not SMS-only).'],
    ['offline_pack', 'Save the Travel Hull Offline Pack & download your city in Organic Maps / Google Maps on home Wi-Fi.'],
    ['qr_save', 'Screenshot boarding passes, e-Visa PDFs, and digital arrival QR codes (Visit Japan, TDAC, SGAC, NZTD).'],
    ['safe_backup', 'Store passport expiry, insurer 24h emergency phone, and booking refs in your Private Travel Docs Safe.']
  ];

  /* ---- State ---- */
  var state = {
    tab: 'safe',
    cc: 'ID',
    lang: 'id',
    phraseMode: 'phrases',
    phraseCat: 'all',
    phraseQ: '',
    fxRegion: 'JP',
    fxDir: 'toAud',
    fxAmt: '1000',
    fxRates: {},
    safeCfg: null,
    safeKey: null,
    safeSalt: null,
    safeItems: [],
    safeMsg: '',
    safeLocked: true,
    pins: [],
    gps: null,
    gpsErr: '',
    packMeta: null,
    packBusy: false,
    packPct: 0,
    roamChecks: {}
  };

  var dbPromise = null;
  var lockTimer = null;

  try {
    state.roamChecks = JSON.parse(localStorage.getItem('thc_roam_v1') || '{}') || {};
  } catch (e) {
    state.roamChecks = {};
  }
  try {
    state.fxRates = JSON.parse(localStorage.getItem('thc_manual_fx_v1') || '{}') || {};
  } catch (e) {
    state.fxRates = {};
  }

  function saveFxRates() {
    try { localStorage.setItem('thc_manual_fx_v1', JSON.stringify(state.fxRates)); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtNum(v, dp) {
    if (!isFinite(v)) return '—';
    try {
      return new Intl.NumberFormat('en-AU', { minimumFractionDigits: dp, maximumFractionDigits: dp }).format(v);
    } catch (e) {
      return v.toFixed(dp);
    }
  }

  function toast(msg) {
    var el = document.getElementById('thcToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'thcToast';
      el.className = 'thc-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 2400);
  }

  /* ---- IndexedDB Helpers ---- */
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        var req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function (ev) {
          var db = ev.target.result;
          if (!db.objectStoreNames.contains(STORE_SAFE_CFG)) db.createObjectStore(STORE_SAFE_CFG, { keyPath: 'id' });
          if (!db.objectStoreNames.contains(STORE_SAFE_ITEMS)) db.createObjectStore(STORE_SAFE_ITEMS, { keyPath: 'id' });
          if (!db.objectStoreNames.contains(STORE_PINS)) db.createObjectStore(STORE_PINS, { keyPath: 'id' });
          if (!db.objectStoreNames.contains(STORE_META)) db.createObjectStore(STORE_META, { keyPath: 'id' });
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
    return dbPromise;
  }

  function idbOp(store, modeName, fn) {
    return openDB().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(store, modeName);
          var st = tx.objectStore(store);
          var req = fn(st);
          if (req && typeof req === 'object' && 'onsuccess' in req) {
            req.onsuccess = function () { resolve(req.result); };
            req.onerror = function () { resolve(null); };
          } else {
            tx.oncomplete = function () { resolve(true); };
            tx.onerror = function () { resolve(null); };
          }
        } catch (e) { resolve(null); }
      });
    });
  }

  /* ---- Web Crypto AES-256-GCM + PBKDF2-SHA256 ---- */
  function hasCrypto() {
    return !!(window.crypto && window.crypto.subtle && window.TextEncoder);
  }
  function b64Enc(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64Dec(str) {
    var bin = atob(str);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function deriveKey(pin, saltBytes, iter) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveKey']).then(function (baseKey) {
      return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: saltBytes, iterations: iter || PBKDF2_ITER, hash: 'SHA-256' },
        baseKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
    });
  }
  function encryptObj(key, obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var data = new TextEncoder().encode(JSON.stringify(obj));
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, data).then(function (buf) {
      return { iv: b64Enc(iv), ct: b64Enc(new Uint8Array(buf)) };
    });
  }
  function decryptObj(key, payload) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64Dec(payload.iv) }, key, b64Dec(payload.ct)).then(function (buf) {
      return JSON.parse(new TextDecoder().decode(new Uint8Array(buf)));
    });
  }

  function resetLockTimer() {
    clearTimeout(lockTimer);
    if (!state.safeLocked) {
      lockTimer = setTimeout(function () {
        lockSafe('Safe auto-locked after 3 minutes of inactivity.');
      }, LOCK_MS);
    }
  }
  function lockSafe(msg) {
    state.safeKey = null;
    state.safeItems = [];
    state.safeLocked = true;
    state.safeMsg = msg || 'Locked.';
    clearTimeout(lockTimer);
    render();
  }

  function createSafe(pin) {
    if (typeof pin !== 'string' || pin.trim().length < 8) {
      state.safeMsg = 'Choose a passphrase of at least 8 characters (letters, numbers or words).';
      render();
      return;
    }
    var salt = crypto.getRandomValues(new Uint8Array(16));
    state.safeMsg = 'Setting up encrypted safe...';
    render();
    deriveKey(pin, salt, PBKDF2_ITER).then(function (key) {
      return encryptObj(key, { check: 'TH_SAFE_OK', created: Date.now() }).then(function (verifier) {
        var cfg = { id: 'main', v: 1, iter: PBKDF2_ITER, salt: b64Enc(salt), verifier: verifier };
        return idbOp(STORE_SAFE_CFG, 'readwrite', function (st) { st.put(cfg); }).then(function () {
          state.safeCfg = cfg;
          state.safeKey = key;
          state.safeLocked = false;
          state.safeItems = [];
          state.safeMsg = 'Encrypted Safe created on this device. Nothing is uploaded.';
          resetLockTimer();
          render();
        });
      });
    }).catch(function () {
      state.safeMsg = 'Could not initialise Web Crypto in this browser.';
      render();
    });
  }

  function unlockSafe(pin) {
    if (!state.safeCfg) return;
    if (typeof pin !== 'string' || pin.trim().length < 4) {
      state.safeMsg = 'Enter your Safe passphrase.';
      render();
      return;
    }
    state.safeMsg = 'Unlocking...';
    render();
    deriveKey(pin, b64Dec(state.safeCfg.salt), state.safeCfg.iter).then(function (key) {
      return decryptObj(key, state.safeCfg.verifier).then(function (ok) {
        if (!ok || ok.check !== 'TH_SAFE_OK') throw new Error('bad');
        state.safeKey = key;
        state.safeLocked = false;
        state.safeMsg = '';
        resetLockTimer();
        return loadSafeItems();
      });
    }).catch(function () {
      state.safeMsg = 'Wrong passphrase. Try again.';
      render();
    });
  }

  function loadSafeItems() {
    return idbOp(STORE_SAFE_ITEMS, 'readonly', function (st) { return st.getAll(); }).then(function (rows) {
      var list = rows || [];
      return Promise.all(list.map(function (r) {
        return decryptObj(state.safeKey, r.enc).then(function (plain) {
          return Object.assign({ id: r.id }, plain);
        }).catch(function () { return null; });
      })).then(function (decoded) {
        state.safeItems = decoded.filter(Boolean).sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
        render();
      });
    });
  }

  function addSafeItem(cat, title, ref, expiry, notes) {
    if (!state.safeKey || !title) return;
    var id = 'doc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    var plain = { cat: cat, title: title, ref: ref, expiry: expiry, notes: notes, updatedAt: Date.now() };
    encryptObj(state.safeKey, plain).then(function (enc) {
      return idbOp(STORE_SAFE_ITEMS, 'readwrite', function (st) { st.put({ id: id, enc: enc }); });
    }).then(function () {
      resetLockTimer();
      toast('Encrypted and saved on this device');
      return loadSafeItems();
    });
  }

  function deleteSafeItem(id) {
    idbOp(STORE_SAFE_ITEMS, 'readwrite', function (st) { st.delete(id); }).then(function () {
      resetLockTimer();
      toast('Removed from Safe');
      return loadSafeItems();
    });
  }

  function exportSafeBackup() {
    if (!state.safeCfg) return;
    idbOp(STORE_SAFE_ITEMS, 'readonly', function (st) { return st.getAll(); }).then(function (rows) {
      var payload = {
        app: 'TravelHull',
        kind: 'travel-docs-safe-backup',
        v: 1,
        exportedAt: new Date().toISOString(),
        cfg: state.safeCfg,
        items: rows || []
      };
      downloadText('travel-hull-docs-safe-' + new Date().toISOString().slice(0, 10) + '.thsafe.json', JSON.stringify(payload, null, 2), 'application/json');
      toast('Encrypted safe backup downloaded');
    });
  }

  function importSafeBackup(fileText) {
    try {
      var parsed = JSON.parse(fileText);
      if (!parsed || parsed.kind !== 'travel-docs-safe-backup' || !parsed.cfg || !Array.isArray(parsed.items)) {
        state.safeMsg = 'That file is not a valid Travel Hull Safe backup.';
        render();
        return;
      }
      idbOp(STORE_SAFE_CFG, 'readwrite', function (st) { st.put(parsed.cfg); }).then(function () {
        return idbOp(STORE_SAFE_ITEMS, 'readwrite', function (st) {
          st.clear();
          parsed.items.forEach(function (it) { st.put(it); });
        });
      }).then(function () {
        state.safeCfg = parsed.cfg;
        state.safeKey = null;
        state.safeLocked = true;
        state.safeItems = [];
        state.safeMsg = 'Backup restored (' + parsed.items.length + ' encrypted record(s)). Enter your passphrase to unlock.';
        render();
      });
    } catch (e) {
      state.safeMsg = 'Could not read that backup file.';
      render();
    }
  }

  /* ---- Offline Pack Manager (Strict Verified Count — Never Fakes Saved) ---- */
  function checkPackStatus() {
    return idbOp(STORE_META, 'readonly', function (st) { return st.get('pack'); }).then(function (meta) {
      if (!('caches' in window)) {
        state.packMeta = { supported: false, verified: 0, total: PACK_FILES.length };
        render();
        return;
      }
      return caches.open(PACK_CACHE).then(function (cache) {
        return cache.keys().then(function (keys) {
          state.packMeta = {
            supported: true,
            verified: keys.length,
            total: PACK_FILES.length,
            savedAt: meta && meta.savedAt ? meta.savedAt : null
          };
          render();
        });
      }).catch(function () {
        state.packMeta = { supported: false, verified: 0, total: PACK_FILES.length };
        render();
      });
    });
  }

  function downloadOfflinePack() {
    if (!('caches' in window)) {
      toast('Offline cache storage is not available in this browser.');
      return;
    }
    state.packBusy = true;
    state.packPct = 5;
    render();
    var okCount = 0;
    caches.open(PACK_CACHE).then(function (cache) {
      return PACK_FILES.reduce(function (p, url, idx) {
        return p.then(function () {
          return fetch(url, { cache: 'reload' }).then(function (resp) {
            if (resp && resp.ok) {
              okCount++;
              return cache.put(url, resp.clone());
            }
          }).catch(function () {}).then(function () {
            state.packPct = Math.round(((idx + 1) / PACK_FILES.length) * 100);
            var bar = root.querySelector('.thc-prog i');
            if (bar) bar.style.width = state.packPct + '%';
          });
        });
      }, Promise.resolve());
    }).then(function () {
      var savedAt = Date.now();
      return idbOp(STORE_META, 'readwrite', function (st) {
        st.put({ id: 'pack', savedAt: savedAt, verified: okCount, total: PACK_FILES.length });
      }).then(function () {
        state.packBusy = false;
        state.packMeta = { supported: true, verified: okCount, total: PACK_FILES.length, savedAt: savedAt };
        toast(okCount === PACK_FILES.length
          ? 'Offline Pack ready (' + okCount + '/' + PACK_FILES.length + ' verified)'
          : 'Saved ' + okCount + ' of ' + PACK_FILES.length + ' files — retry on Wi-Fi for full offline pack');
        render();
      });
    }).catch(function () {
      state.packBusy = false;
      toast('Offline save interrupted. Check your signal and try again.');
      render();
    });
  }

  function clearOfflinePack() {
    if (!('caches' in window)) return;
    caches.delete(PACK_CACHE).then(function () {
      return idbOp(STORE_META, 'readwrite', function (st) { st.delete('pack'); });
    }).then(function () {
      state.packMeta = { supported: true, verified: 0, total: PACK_FILES.length, savedAt: null };
      toast('Offline Pack cleared');
      render();
    });
  }

  /* ---- Offline Map Pins + Bearing/Distance + GPX / GeoJSON Export ---- */
  function loadPins() {
    return idbOp(STORE_PINS, 'readonly', function (st) { return st.getAll(); }).then(function (rows) {
      state.pins = (rows || []).sort(function (a, b) { return (b.savedAt || 0) - (a.savedAt || 0); });
      render();
    });
  }

  function savePin(name, cat, lat, lon, note) {
    var pin = {
      id: 'pin-' + Date.now().toString(36),
      name: name.slice(0, 60),
      cat: cat || 'Hotel',
      lat: isFinite(lat) ? +lat.toFixed(6) : null,
      lon: isFinite(lon) ? +lon.toFixed(6) : null,
      note: (note || '').slice(0, 180),
      savedAt: Date.now()
    };
    idbOp(STORE_PINS, 'readwrite', function (st) { st.put(pin); }).then(function () {
      toast('Pin saved offline');
      loadPins();
    });
  }

  function deletePin(id) {
    idbOp(STORE_PINS, 'readwrite', function (st) { st.delete(id); }).then(function () {
      toast('Pin removed');
      loadPins();
    });
  }

  function haversineM(lat1, lon1, lat2, lon2) {
    var r = Math.PI / 180;
    var dLat = (lat2 - lat1) * r;
    var dLon = (lon2 - lon1) * r;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 12742000 * Math.asin(Math.sqrt(a));
  }

  function bearingDeg(lat1, lon1, lat2, lon2) {
    var r = Math.PI / 180;
    var y = Math.sin((lon2 - lon1) * r) * Math.cos(lat2 * r);
    var x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lon2 - lon1) * r);
    return (Math.atan2(y, x) / r + 360) % 360;
  }

  function cardinal(deg) {
    var dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function fmtDist(m) {
    return m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(1) + ' km';
  }

  function exportPinsGPX() {
    var geoPins = state.pins.filter(function (p) { return p.lat != null && p.lon != null; });
    if (!geoPins.length) { toast('Add a pin with GPS coordinates first.'); return; }
    var xml = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<gpx version="1.1" creator="Travel Hull Offline Map Saver" xmlns="http://www.topografix.com/GPX/1/1">'];
    geoPins.forEach(function (p) {
      xml.push('  <wpt lat="' + p.lat + '" lon="' + p.lon + '"><name>' + esc(p.name) + '</name><type>' + esc(p.cat) + '</type>' + (p.note ? '<desc>' + esc(p.note) + '</desc>' : '') + '</wpt>');
    });
    xml.push('</gpx>');
    downloadText('travel-hull-pins-' + new Date().toISOString().slice(0, 10) + '.gpx', xml.join('\n'), 'application/gpx+xml');
    toast('Exported ' + geoPins.length + ' pin(s) to GPX (ready for Organic Maps / OsmAnd)');
  }

  function exportPinsGeoJSON() {
    var geoPins = state.pins.filter(function (p) { return p.lat != null && p.lon != null; });
    if (!geoPins.length) { toast('Add a pin with GPS coordinates first.'); return; }
    var fc = {
      type: 'FeatureCollection',
      features: geoPins.map(function (p) {
        return {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
          properties: { name: p.name, category: p.cat, note: p.note }
        };
      })
    };
    downloadText('travel-hull-pins-' + new Date().toISOString().slice(0, 10) + '.geojson', JSON.stringify(fc, null, 2), 'application/geo+json');
    toast('Exported ' + geoPins.length + ' pin(s) to GeoJSON');
  }

  function downloadText(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var u = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = u;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 1500);
  }

  /* ---- Passport 6-Month Validity Helper ---- */
  function passportAlert(expiry) {
    if (!expiry) return '';
    var ts = Date.parse(expiry);
    if (isNaN(ts)) return '';
    var months = (ts - Date.now()) / (30.44 * 86400000);
    if (months < 0) return '<div class="thc-notice warn">Expired passport — renew immediately before travel.</div>';
    if (months < 6) return '<div class="thc-notice warn">Only ' + Math.max(0, Math.floor(months)) + ' month(s) validity left — many international destinations require 6+ months.</div>';
    return '<div class="thc-notice">Valid for ~' + Math.floor(months) + ' months (clears the 6-month entry rule).</div>';
  }

  /* ---- Speech Read-Aloud & Big Flip Card ---- */
  function speakPhrase(text, bcp) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      toast('Read-aloud is not available in this browser — use Big Card instead.');
      return;
    }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = bcp || 'en-AU';
    u.rate = 0.88;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  function showBigCard(loc, ph, en, isRtl) {
    var ov = document.createElement('div');
    ov.className = 'thc-bigcard';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML =
      '<div class="loc"' + (isRtl ? ' dir="rtl"' : '') + '>' + esc(loc) + '</div>' +
      (ph ? '<div class="ph">' + esc(ph) + '</div>' : '') +
      '<div class="en">' + esc(en) + '</div>' +
      '<button type="button" class="thc-btn" style="background:#F5F0E5;color:#14332A;border-color:#F5F0E5">Close</button>';
    ov.addEventListener('click', function () { ov.remove(); });
    document.body.appendChild(ov);
  }

  /* ---- Filtered Phrase Helper ---- */
  function getFilteredPhraseList() {
    var lang = LANGS[state.lang] || LANGS.id;
    var q = state.phraseQ.trim().toLowerCase();
    var src = state.phraseMode === 'signs' ? lang.signs : lang.phrases;
    return src.filter(function (row) {
      if (state.phraseMode === 'phrases' && state.phraseCat !== 'all') {
        var cat = row[3] || 'everyday';
        if (cat !== state.phraseCat) return false;
      }
      return !q || row.join(' ').toLowerCase().indexOf(q) >= 0;
    });
  }

  /* ---- Sync Destination With Page Picker ---- */
  function syncDestFromPage() {
    var sel = document.getElementById('pDest');
    if (!sel) return;
    var val = sel.value;
    var mappedCc = DEST_TO_CC[val];
    if (mappedCc && EMERGENCY[mappedCc]) state.cc = mappedCc;
    else if (val) state.cc = '';

    var mappedLang = DEST_TO_LANG[val];
    if (mappedLang && LANGS[mappedLang]) state.lang = mappedLang;

    var mappedFx = DEST_TO_FX[val];
    if (mappedFx && FX_REGIONS[mappedFx]) {
      state.fxRegion = mappedFx;
      state.fxAmt = String(FX_REGIONS[mappedFx].steps[1] || 100);
    }
  }

  /* ---- Render Tab Panels ---- */
  function renderSafePanel() {
    if (!hasCrypto()) {
      return '<div class="thc-card"><h3>Private Travel Docs Safe</h3><p>Web Crypto encryption requires a secure browser context (HTTPS or localhost).</p></div>';
    }
    if (!state.safeCfg) {
      return (
        '<div class="thc-grid2">' +
          '<div class="thc-card">' +
            '<h3>Set Up Your On-Device Docs Safe</h3>' +
            '<p>Encrypt passport details, travel insurance policy numbers, flight PNRs, and hotel confirmations using AES-256-GCM + PBKDF2 directly in your phone\'s IndexedDB. <strong>100% on-device — never uploaded to any server.</strong></p>' +
            '<div class="thc-field"><label for="thcNewPin">Choose a passphrase (8+ characters)</label><input id="thcNewPin" class="thc-input" type="password" maxlength="64" autocomplete="off" placeholder="e.g. reef-coral-4829"></div>' +
            '<div class="thc-field"><label for="thcNewPin2">Confirm passphrase</label><input id="thcNewPin2" class="thc-input" type="password" maxlength="64" autocomplete="off" placeholder="Re-enter passphrase"></div>' +
            (state.safeMsg ? '<div class="thc-notice warn" role="status">' + esc(state.safeMsg) + '</div>' : '') +
            '<div class="thc-row">' +
              '<button type="button" class="thc-btn" data-thc-create-safe="1">Create Encrypted Safe</button>' +
              '<label class="thc-btn alt" style="cursor:pointer">Restore Backup<input type="file" accept=".json,.thsafe.json" data-thc-import-safe="1" hidden></label>' +
            '</div>' +
          '</div>' +
          '<div class="thc-card">' +
            '<h3>How Your Privacy Is Protected</h3>' +
            '<p>Every record is encrypted with a key derived from your passphrase (310,000 PBKDF2-SHA256 rounds) before touching IndexedDB storage.</p>' +
            '<div class="thc-notice warn">Keep a written note of your passphrase. Because nothing is uploaded, nobody can reset a forgotten passphrase.</div>' +
            '<p style="margin-top:8px">Auto-locks after 3 minutes or when you switch tabs. Export an encrypted backup file anytime.</p>' +
          '</div>' +
        '</div>'
      );
    }

    if (state.safeLocked) {
      return (
        '<div class="thc-grid2">' +
          '<div class="thc-card">' +
            '<h3>Unlock Private Travel Docs Safe</h3>' +
            '<p>Your encrypted passport, insurance, and booking vault is locked on this device.</p>' +
            '<div class="thc-field"><label for="thcUnlockPin">Enter passphrase</label><input id="thcUnlockPin" class="thc-input" type="password" maxlength="64" autocomplete="off" placeholder="Your 8+ char passphrase"></div>' +
            (state.safeMsg ? '<div class="thc-notice warn" role="status">' + esc(state.safeMsg) + '</div>' : '') +
            '<div class="thc-row">' +
              '<button type="button" class="thc-btn" data-thc-unlock-safe="1">Unlock Safe</button>' +
              '<button type="button" class="thc-btn alt" data-thc-export-safe="1">Export Encrypted Backup</button>' +
            '</div>' +
          '</div>' +
          '<div class="thc-card">' +
            '<h3>Backup &amp; Restore</h3>' +
            '<p>Moving to a new phone? Export your encrypted <code>.thsafe.json</code> file and restore it anytime — it stays unreadable without your passphrase.</p>' +
            '<label class="thc-btn alt" style="cursor:pointer">Restore Encrypted Backup<input type="file" accept=".json,.thsafe.json" data-thc-import-safe="1" hidden></label>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="thc-grid2">' +
        '<div class="thc-card">' +
          '<div class="thc-row" style="justify-content:space-between;margin:0 0 10px">' +
            '<h3 style="margin:0">Add Encrypted Travel Record</h3>' +
            '<button type="button" class="thc-btn alt sm" data-thc-lock-safe="1">Lock Safe</button>' +
          '</div>' +
          '<div class="thc-field"><label for="thcDocCat">Category</label>' +
            '<select id="thcDocCat" class="thc-select"><option value="Passport">Passport</option><option value="Insurance">Travel Insurance</option><option value="Flight / PNR">Flight / PNR Ref</option><option value="Accommodation">Hotel / Stay Booking</option><option value="Emergency">Emergency Contact / Card</option></select>' +
          '</div>' +
          '<div class="thc-field"><label for="thcDocTitle">Label</label><input id="thcDocTitle" class="thc-input" maxlength="60" placeholder="e.g. AU Passport, Cover-More Policy, QF1 Booking"></div>' +
          '<div class="thc-field"><label for="thcDocRef">Reference / Policy / Passport Number</label><input id="thcDocRef" class="thc-input" maxlength="60" autocomplete="off" placeholder="e.g. P1234567 or PNR ABC123"></div>' +
          '<div class="thc-field"><label for="thcDocExp">Expiry / Travel Date (optional)</label><input id="thcDocExp" class="thc-input" type="date"></div>' +
          '<div class="thc-field"><label for="thcDocNotes">Notes (24h claim line, pin codes, address)</label><textarea id="thcDocNotes" class="thc-textarea" maxlength="400" placeholder="Stored encrypted on this device only"></textarea></div>' +
          '<div class="thc-row"><button type="button" class="thc-btn" data-thc-add-doc="1">Encrypt &amp; Save</button><button type="button" class="thc-btn alt" data-thc-export-safe="1">Export Backup</button></div>' +
        '</div>' +
        '<div class="thc-card">' +
          '<h3>Your Encrypted Safe (' + state.safeItems.length + ')</h3>' +
          (state.safeMsg ? '<div class="thc-notice" role="status">' + esc(state.safeMsg) + '</div>' : '') +
          (state.safeItems.length
            ? state.safeItems.map(function (it) {
                return (
                  '<div class="thc-item">' +
                    '<div>' +
                      '<span class="thc-item-cat">' + esc(it.cat) + '</span>' +
                      '<b>' + esc(it.title) + '</b>' +
                      (it.ref ? '<div class="thc-item-body"><strong>Ref:</strong> ' + esc(it.ref) + '</div>' : '') +
                      (it.expiry ? '<div class="thc-item-body"><strong>Date:</strong> ' + esc(it.expiry) + '</div>' : '') +
                      (it.cat === 'Passport' && it.expiry ? passportAlert(it.expiry) : '') +
                      (it.notes ? '<div class="thc-item-body">' + esc(it.notes) + '</div>' : '') +
                    '</div>' +
                    '<div class="thc-row" style="margin:0;flex-direction:column;align-items:flex-end">' +
                      (it.ref ? '<button type="button" class="thc-btn alt sm" data-thc-copy="' + esc(it.ref) + '">Copy Ref</button>' : '') +
                      '<button type="button" class="thc-btn alt sm" data-thc-del-doc="' + esc(it.id) + '">Delete</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('')
            : '<p>No records yet. Add your passport expiry, insurer 24h emergency phone, or flight booking refs on the left.</p>') +
        '</div>' +
      '</div>'
    );
  }

  function renderOfflinePanel() {
    var m = state.packMeta || { supported: true, verified: 0, total: PACK_FILES.length, savedAt: null };
    var fullOk = m.verified >= m.total && m.total > 0;
    var online = navigator.onLine !== false;
    var savedStr = m.savedAt ? new Date(m.savedAt).toLocaleString('en-AU', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Not saved yet';

    return (
      '<div class="thc-grid2">' +
        '<div class="thc-card">' +
          '<h3>Offline Saves &amp; Downloads Pack</h3>' +
          '<p>Download core Travel Hull pages, fonts, styles, and offline tools into CacheStorage before you board so everything opens cleanly in Airplane Mode.</p>' +
          '<div class="thc-row" style="margin-bottom:8px">' +
            '<span class="thc-pill ' + (fullOk ? 'is-ok' : 'is-warn') + '">' + (fullOk ? 'Verified Ready' : m.verified > 0 ? 'Partial Save' : 'Not Saved') + ': ' + m.verified + ' / ' + m.total + ' assets</span>' +
            '<span class="thc-pill">' + (online ? 'Online' : 'Offline / Airplane Mode') + '</span>' +
          '</div>' +
          '<p style="font-size:15px">Last verified save: <strong>' + esc(savedStr) + '</strong></p>' +
          (state.packBusy ? '<div class="thc-prog"><i style="width:' + state.packPct + '%"></i></div><p>Saving verified files (' + state.packPct + '%)...</p>' : '') +
          '<div class="thc-row">' +
            '<button type="button" class="thc-btn" data-thc-save-pack="1"' + (state.packBusy ? ' disabled' : '') + '>' + (fullOk ? 'Refresh Offline Pack' : 'Download Offline Pack') + '</button>' +
            (m.verified > 0 ? '<button type="button" class="thc-btn alt" data-thc-clear-pack="1">Clear Pack</button>' : '') +
          '</div>' +
          '<div class="thc-notice" style="margin-top:12px">Strict count honesty: Travel Hull verifies every file in CacheStorage and never displays "Ready" unless all ' + m.total + ' pack files are confirmed stored.</div>' +
        '</div>' +
        '<div class="thc-card">' +
          '<h3>What Works With Zero Signal</h3>' +
          '<ul style="margin:6px 0 0;padding-left:20px;line-height:1.65;font-size:16px">' +
            '<li><strong>Private Travel Docs Safe</strong> — AES-256-GCM encrypted passport, insurance &amp; booking vault in IndexedDB.</li>' +
            '<li><strong>15-Language Offline Phrase Deck</strong> — verified everyday &amp; medical phrases, phonetics, signs, and full-screen Big Cards.</li>' +
            '<li><strong>Manual Offline Currency &amp; Tipping Card</strong> — enter today\'s rate before flight + honest AU/NZ/US/EU/JP/Bali/Fiji tipping guide.</li>' +
            '<li><strong>Offline Map Pins &amp; GPS Bearing</strong> — saved hotel/car pins + GPX export for Organic Maps / OsmAnd.</li>' +
            '<li><strong>AU/NZ/Global Headache Solvers</strong> — verified emergency digits, ABF TRS rules, and airline delay rights.</li>' +
          '</ul>' +
        '</div>' +
      '</div>'
    );
  }

  function renderTranslatePanel() {
    var langKeys = Object.keys(LANGS);
    var lang = LANGS[state.lang] || LANGS.id;
    var filtered = getFilteredPhraseList();
    var isRtl = !!lang.rtl;

    return (
      '<div class="thc-card">' +
        '<div class="thc-lang-meta">' +
          '<h3 style="margin:0">Offline Phrasebook &amp; Sign Deck (' + langKeys.length + ' Languages)</h3>' +
          '<span class="thc-pill is-ok">100% Offline Deck &middot; No Live Translation API Needed</span>' +
        '</div>' +
        '<p>Pre-loaded, verified everyday and medical/emergency phrases with plain pronunciation and common travel signs — tap <strong>Big Card</strong> to show a driver, chemist, or clinic with zero mobile signal.</p>' +
        '<div class="thc-row">' +
          '<select id="thcLangSel" class="thc-select" style="max-width:340px" aria-label="Choose language (' + langKeys.length + ' offline languages)">' +
            langKeys.map(function (k) {
              return '<option value="' + k + '"' + (k === state.lang ? ' selected' : '') + '>' + esc(LANGS[k].name) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" class="thc-btn ' + (state.phraseMode === 'phrases' ? '' : 'alt') + ' sm" data-thc-pmode="phrases">Spoken Phrases (' + lang.phrases.length + ')</button>' +
          '<button type="button" class="thc-btn ' + (state.phraseMode === 'signs' ? '' : 'alt') + ' sm" data-thc-pmode="signs">Signs &amp; Menus (' + lang.signs.length + ')</button>' +
          '<input id="thcPhraseQ" class="thc-input" style="max-width:270px" type="search" value="' + esc(state.phraseQ) + '" placeholder="Search (help, doctor, exit)...">' +
        '</div>' +
        (state.phraseMode === 'phrases'
          ? '<div class="thc-row" role="group" aria-label="Filter phrase category">' +
              '<button type="button" class="thc-btn ' + (state.phraseCat === 'all' ? '' : 'alt') + ' sm" data-thc-pcat="all">All Phrases</button>' +
              '<button type="button" class="thc-btn ' + (state.phraseCat === 'everyday' ? '' : 'alt') + ' sm" data-thc-pcat="everyday">Everyday</button>' +
              '<button type="button" class="thc-btn ' + (state.phraseCat === 'medical' ? '' : 'alt') + ' sm" data-thc-pcat="medical">Medical &amp; Emergency</button>' +
            '</div>'
          : '') +
        '<div class="thc-phrase-grid">' +
          (filtered.length
            ? filtered.map(function (row, idx) {
                if (state.phraseMode === 'signs') {
                  return (
                    '<div class="thc-phrase">' +
                      '<span class="loc"' + (isRtl ? ' dir="rtl"' : '') + '>' + esc(row[0]) + '</span>' +
                      '<span class="en">' + esc(row[1]) + '</span>' +
                      '<div class="thc-phrase-acts"><button type="button" class="thc-btn alt sm" data-thc-big="' + idx + '">Big Card</button></div>' +
                    '</div>'
                  );
                }
                var isMed = row[3] === 'medical';
                return (
                  '<div class="thc-phrase' + (isMed ? ' is-med' : '') + '">' +
                    '<div class="thc-phrase-top">' +
                      '<span class="en">' + esc(row[0]) + '</span>' +
                      (isMed ? '<span class="thc-item-cat is-med">Medical / SOS</span>' : '') +
                    '</div>' +
                    '<span class="loc"' + (isRtl ? ' dir="rtl"' : '') + '>' + esc(row[1]) + '</span>' +
                    '<span class="ph">' + esc(row[2]) + '</span>' +
                    '<div class="thc-phrase-acts">' +
                      '<button type="button" class="thc-btn sm" data-thc-say="' + idx + '">Speak</button>' +
                      '<button type="button" class="thc-btn alt sm" data-thc-big="' + idx + '">Big Card</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('')
            : '<p style="margin-top:10px">No matching phrases or signs in this language. Clear the filter to see all.</p>') +
        '</div>' +
      '</div>'
    );
  }

  function buildCurrencyOutput(reg) {
    var saved = state.fxRates[reg.code] || null;
    var rateVal = reg.isHome ? 1 : (saved && isFinite(saved.rate) && saved.rate > 0 ? saved.rate : null);
    var dp = reg.decimals != null ? reg.decimals : 2;
    var amtVal = parseFloat(state.fxAmt);
    var amtOk = isFinite(amtVal) && amtVal >= 0;

    var convBlock = '';
    var tableHtml = '';

    if (reg.isHome) {
      convBlock =
        '<div class="thc-fx-result" id="thcFxOut">' +
          '<span class="big">Home currency: Australian Dollar (AUD)</span>' +
          '<span class="meta">Pick NZ, US, EU, Japan, Bali, or Fiji above to plug in today\'s manual exchange rate before your flight.</span>' +
        '</div>';
    } else if (rateVal) {
      var resStr = '';
      var metaStr = '';
      if (amtOk) {
        if (state.fxDir === 'toAud') {
          var audOut = amtVal / rateVal;
          resStr = esc(reg.sym) + ' ' + fmtNum(amtVal, dp) + ' ' + reg.code + ' = A$' + fmtNum(audOut, 2) + ' AUD';
          metaStr = 'Using your saved manual rate: 1 AUD = ' + fmtNum(rateVal, dp > 0 ? 4 : 2) + ' ' + reg.code;
        } else {
          var forOut = amtVal * rateVal;
          resStr = 'A$' + fmtNum(amtVal, 2) + ' AUD = ' + esc(reg.sym) + ' ' + fmtNum(forOut, dp) + ' ' + reg.code;
          metaStr = 'Using your saved manual rate: 1 AUD = ' + fmtNum(rateVal, dp > 0 ? 4 : 2) + ' ' + reg.code;
        }
      } else {
        resStr = 'Enter an amount above to convert offline';
        metaStr = 'Manual rate saved: 1 AUD = ' + fmtNum(rateVal, dp > 0 ? 4 : 2) + ' ' + reg.code;
      }
      var savedDate = saved && saved.at ? ' · Saved on device ' + new Date(saved.at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }) : '';
      convBlock =
        '<div class="thc-fx-result" id="thcFxOut" role="status">' +
          '<span class="big">' + resStr + '</span>' +
          '<span class="meta">' + esc(metaStr + savedDate) + ' (Manual offline rate — not a live feed)</span>' +
        '</div>';

      tableHtml =
        '<h4 style="margin:14px 0 4px;font:700 13px/1.25 var(--ed-sans,Inter,sans-serif);text-transform:uppercase;letter-spacing:.07em;color:var(--ed-mut,#4C5F55)">Pocket Quick-Reference Cheat Sheet (' + esc(reg.code) + ' &rarr; AUD)</h4>' +
        '<table class="thc-fx-table" aria-label="Offline pocket conversion table">' +
          '<thead><tr><th>Local price (' + esc(reg.code) + ')</th><th>Approx. AUD (at your rate)</th></tr></thead>' +
          '<tbody>' +
            reg.steps.map(function (st) {
              return '<tr><td>' + esc(reg.sym) + ' ' + fmtNum(st, dp) + '</td><td>A$' + fmtNum(st / rateVal, 2) + '</td></tr>';
            }).join('') +
          '</tbody>' +
        '</table>';
    } else {
      convBlock =
        '<div class="thc-notice warn" id="thcFxOut" role="status">' +
          '<strong>No rate entered for ' + esc(reg.code) + ' yet.</strong> Check your bank or travel card app before boarding, then type today\'s <strong>1 AUD = ? ' + esc(reg.code) + '</strong> rate above to unlock instant offline conversions and your pocket cheat sheet.' +
        '</div>';
    }

    return { convBlock: convBlock, tableHtml: tableHtml, rateVal: rateVal };
  }

  function renderCurrencyPanel() {
    var rKeys = Object.keys(FX_REGIONS);
    var reg = FX_REGIONS[state.fxRegion] || FX_REGIONS.JP;
    var calc = buildCurrencyOutput(reg);
    var rateVal = calc.rateVal;
    var dp = reg.decimals != null ? reg.decimals : 2;

    return (
      '<div class="thc-fx-banner" role="note">' +
        '<div><strong>Manual offline rate — enter today\'s rate before flight.</strong> Zero live FX feed claims: you plug in your card or cash rate on Wi-Fi, and Travel Hull stores it on this device for 100% offline math in the air or at local markets.</div>' +
      '</div>' +
      '<div class="thc-fx-chips" role="group" aria-label="Choose destination currency and tipping guide">' +
        rKeys.map(function (k) {
          var item = FX_REGIONS[k];
          return '<button type="button" class="thc-fx-chip" data-thc-fx-reg="' + k + '" aria-pressed="' + (state.fxRegion === k ? 'true' : 'false') + '">' + esc(item.short) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="thc-grid2">' +
        '<div class="thc-card">' +
          '<h3>Offline Currency Quick-Calc (' + esc(reg.code) + ')</h3>' +
          (reg.isHome
            ? '<p>Australia uses AUD as your base currency. Tap <strong>NZ, US, EU, JP, Bali, or Fiji</strong> above to save a custom manual rate before boarding.</p><div id="thcFxDynamic">' + calc.convBlock + '</div>'
            : '<div class="thc-field">' +
                '<label for="thcFxRate">Manual rate: 1 AUD equals how many ' + esc(reg.code) + '?</label>' +
                '<input id="thcFxRate" class="thc-input" type="number" step="any" min="0" inputmode="decimal" value="' + (rateVal ? esc(String(rateVal)) : '') + '" placeholder="Enter today\'s ' + esc(reg.code) + ' per 1 AUD before flight">' +
              '</div>' +
              '<div class="thc-row" style="margin-top:0;margin-bottom:10px">' +
                '<button type="button" class="thc-btn ' + (state.fxDir === 'toAud' ? '' : 'alt') + ' sm" data-thc-fx-dir="toAud">' + esc(reg.code) + ' &rarr; AUD</button>' +
                '<button type="button" class="thc-btn ' + (state.fxDir === 'fromAud' ? '' : 'alt') + ' sm" data-thc-fx-dir="fromAud">AUD &rarr; ' + esc(reg.code) + '</button>' +
                '<button type="button" class="thc-btn alt sm" data-thc-fx-clear="1">Clear Rate</button>' +
              '</div>' +
              '<div class="thc-field">' +
                '<label for="thcFxAmt">Amount in ' + (state.fxDir === 'toAud' ? esc(reg.code) : 'AUD') + '</label>' +
                '<input id="thcFxAmt" class="thc-input" type="number" step="any" min="0" inputmode="decimal" value="' + esc(state.fxAmt) + '" placeholder="Type price to convert">' +
              '</div>' +
              '<div class="thc-row" style="margin-top:0;margin-bottom:6px">' +
                reg.steps.slice(0, 4).map(function (st) {
                  var lbl = state.fxDir === 'toAud' ? (reg.sym + fmtNum(st, dp)) : ('A$' + st);
                  return '<button type="button" class="thc-btn alt sm" data-thc-fx-amt="' + st + '">' + esc(lbl) + '</button>';
                }).join('') +
              '</div>' +
              '<div id="thcFxDynamic">' + calc.convBlock + calc.tableHtml + '</div>') +
        '</div>' +
        '<div class="thc-card">' +
          '<div class="thc-tip-head">' +
            '<h3 style="margin:0">Tipping Etiquette: ' + esc(reg.label) + '</h3>' +
            '<span class="thc-tip-badge ' + esc(reg.tipTone) + '">' + esc(reg.tipVerdict) + '</span>' +
          '</div>' +
          '<p>' + esc(reg.tipSummary) + '</p>' +
          '<ul class="thc-tip-list">' +
            reg.tipDetails.map(function (row) {
              return '<li><strong>' + esc(row[0]) + ':</strong> ' + esc(row[1]) + '</li>';
            }).join('') +
          '</ul>' +
          '<div class="thc-notice" style="margin-top:12px">Card terminal rule everywhere: always choose to pay in <strong>local currency (' + esc(reg.code) + ')</strong>, not AUD, to avoid poor dynamic conversion markups.</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPinsPanel() {
    return (
      '<div class="thc-grid2">' +
        '<div class="thc-card">' +
          '<h3>Save Offline Map Pin</h3>' +
          '<p>Save your hotel, parked rental car, airport meeting bay, or embassy into IndexedDB. Export to GPX or GeoJSON for offline map apps (Organic Maps / OsmAnd).</p>' +
          '<div class="thc-field"><label for="thcPinName">Spot Name</label><input id="thcPinName" class="thc-input" maxlength="60" placeholder="e.g. Hotel entrance, Level 3 car bay, Airport Grab zone"></div>' +
          '<div class="thc-field"><label for="thcPinCat">Type</label><select id="thcPinCat" class="thc-select"><option>Hotel</option><option>Car Parked</option><option>Transport / Station</option><option>Airport Pickup</option><option>Embassy / Medical</option><option>Favourite Spot</option></select></div>' +
          '<div class="thc-row" style="margin-top:0;margin-bottom:10px">' +
            '<input id="thcPinLat" class="thc-input" style="flex:1 1 120px" inputmode="decimal" placeholder="Latitude (optional)" value="' + (state.gps ? esc(state.gps.lat.toFixed(6)) : '') + '">' +
            '<input id="thcPinLon" class="thc-input" style="flex:1 1 120px" inputmode="decimal" placeholder="Longitude (optional)" value="' + (state.gps ? esc(state.gps.lon.toFixed(6)) : '') + '">' +
            '<button type="button" class="thc-btn alt sm" data-thc-gps="1">Use Current GPS</button>' +
          '</div>' +
          (state.gpsErr ? '<div class="thc-notice warn">' + esc(state.gpsErr) + '</div>' : '') +
          '<div class="thc-field"><label for="thcPinNote">Address or Landmark Note</label><input id="thcPinNote" class="thc-input" maxlength="160" placeholder="Street address, floor, gate or nearby corner"></div>' +
          '<div class="thc-row">' +
            '<button type="button" class="thc-btn" data-thc-add-pin="1">Save Pin Offline</button>' +
            '<button type="button" class="thc-btn alt" data-thc-gpx="1">Export GPX</button>' +
            '<button type="button" class="thc-btn alt" data-thc-geojson="1">Export GeoJSON</button>' +
          '</div>' +
        '</div>' +
        '<div class="thc-card">' +
          '<h3>Saved Offline Pins (' + state.pins.length + ')</h3>' +
          (state.pins.length
            ? state.pins.map(function (p) {
                var distHtml = '';
                if (state.gps && p.lat != null && p.lon != null) {
                  var m = haversineM(state.gps.lat, state.gps.lon, p.lat, p.lon);
                  var b = bearingDeg(state.gps.lat, state.gps.lon, p.lat, p.lon);
                  distHtml = '<div class="thc-item-body"><strong>From here:</strong> ' + esc(fmtDist(m)) + ' ' + esc(cardinal(b)) + ' (' + Math.round(b) + '&deg;)</div>';
                }
                var mapsUrl = (p.lat != null && p.lon != null)
                  ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.lat + ',' + p.lon)
                  : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.name + ' ' + p.note);
                return (
                  '<div class="thc-item">' +
                    '<div>' +
                      '<span class="thc-item-cat">' + esc(p.cat) + '</span>' +
                      '<b>' + esc(p.name) + '</b>' +
                      (p.lat != null && p.lon != null ? '<div class="thc-item-body">' + p.lat.toFixed(5) + ', ' + p.lon.toFixed(5) + '</div>' : '') +
                      distHtml +
                      (p.note ? '<div class="thc-item-body">' + esc(p.note) + '</div>' : '') +
                    '</div>' +
                    '<div class="thc-row" style="margin:0;flex-direction:column;align-items:flex-end">' +
                      '<a class="thc-btn alt sm" href="' + esc(mapsUrl) + '" target="_blank" rel="noopener">Open Maps</a>' +
                      '<button type="button" class="thc-btn alt sm" data-thc-del-pin="' + esc(p.id) + '">Remove</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('')
            : '<p>No pins saved yet. Tap <strong>Use Current GPS</strong> or type coordinates/notes to store pins offline in IndexedDB.</p>') +
        '</div>' +
      '</div>'
    );
  }

  function renderSolversPanel() {
    var em = EMERGENCY[state.cc] || null;
    var roamDone = ROAMING_CHECKLIST.filter(function (x) { return !!state.roamChecks[x[0]]; }).length;

    return (
      '<div class="thc-grid2">' +
        '<div class="thc-card">' +
          '<h3>Verified Local Emergency Numbers</h3>' +
          '<div class="thc-field"><label for="thcCcSel">Country / Destination</label>' +
            '<select id="thcCcSel" class="thc-select">' +
              (!em ? '<option value="" selected>Not listed — choose a country</option>' : '') +
              Object.keys(EMERGENCY).map(function (k) {
                return '<option value="' + k + '"' + (k === state.cc ? ' selected' : '') + '>' + esc(EMERGENCY[k].name) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          (em ? em.nums.map(function (n) {
            return (
              '<div class="thc-sos-row">' +
                '<div><a class="thc-sos-num" href="tel:' + esc(n[0].replace(/[^+\d]/g, '')) + '">' + esc(n[0]) + '</a><div style="font-size:14.5px;color:var(--ed-mut)">' + esc(n[1]) + '</div></div>' +
                '<button type="button" class="thc-btn alt sm" data-thc-copy="' + esc(n[0]) + '">Copy</button>' +
              '</div>'
            );
          }).join('') : '<div class="thc-notice warn">Local emergency numbers for this destination are not listed here. Check Smartraveller or local signage (112 works on most GSM mobiles).</div>') +
          '<div class="thc-notice" style="margin-top:12px">' +
            '<strong>24h Australian Consular Emergency Centre:</strong><br>' +
            'Overseas: <a href="tel:+61262613305"><strong>+61 2 6261 3305</strong></a> &middot; Inside AU: <a href="tel:1300555135"><strong>1300 555 135</strong></a>' +
          '</div>' +
        '</div>' +
        '<div class="thc-card">' +
          '<h3>ABF / TRS Customs &amp; Biosecurity (Australia)</h3>' +
          '<ul style="margin:6px 0 10px;padding-left:20px;line-height:1.58;font-size:15.5px">' +
            '<li><strong>Tourist Refund Scheme (TRS):</strong> Claim GST back on goods <strong>A$300+ (GST-incl.)</strong> bought from one ABN within <strong>60 days</strong> of leaving Australia. Keep the original tax invoice, pre-enter via the official ABF My TRS Claim app, and present goods at the TRS counter (or ABF oversized desk before check-in).</li>' +
            '<li><strong>Returning Duty-Free Concession:</strong> Up to <strong>A$900</strong> general goods per adult (<strong>A$450</strong> under 18), <strong>2.25 L</strong> alcohol, and <strong>25 cigarettes</strong> (plus 1 open packet) per adult.</li>' +
            '<li><strong>Biosecurity "Declare or Dispose":</strong> Always tick YES on your Incoming Passenger Card for food, dairy, meat, wooden souvenirs, seeds, or soil on shoes/camping gear. Declaring items avoids on-the-spot infringement notices.</li>' +
          '</ul>' +
          '<p style="font-size:14px">Verify live ABF rules at <a href="https://www.abf.gov.au" target="_blank" rel="noopener">abf.gov.au</a> before flying.</p>' +
        '</div>' +
        '<div class="thc-card">' +
          '<h3>Airline Baggage &amp; Delay Rights</h3>' +
          '<ul style="margin:6px 0 10px;padding-left:20px;line-height:1.58;font-size:15.5px">' +
            '<li><strong>Australian Consumer Law:</strong> If an airline cancels your flight, you can choose a <strong>full refund to your payment method</strong> or rebooking — you do not have to accept a travel credit voucher.</li>' +
            '<li><strong>Montreal Convention Bag Deadlines:</strong> Report missing/damaged bags <em>before leaving the baggage hall</em> and get a <strong>PIR file number</strong>. Written claim deadlines: <strong>7 days</strong> for damaged bags, <strong>21 days</strong> for delayed bags (after delivery).</li>' +
            '<li><strong>EU / UK Flights (EU261 / UK261):</strong> Delays of 3+ hours or short-notice cancellations leaving EU/UK (or EU/UK carriers flying in) may qualify for fixed compensation (EUR 250–600 / GBP 220–520) unless extraordinary circumstances apply.</li>' +
            '<li><strong>AU Cabin Carry-On Check:</strong> Typical domestic economy limits are 7 kg (Jetstar/Virgin/Rex) or 7–14 kg depending on Qantas piece rules — always check your ticket fare class before heading to the gate.</li>' +
          '</ul>' +
        '</div>' +
        '<div class="thc-card">' +
          '<h3>Roaming &amp; eSIM Pre-Flight Checklist (' + roamDone + '/' + ROAMING_CHECKLIST.length + ')</h3>' +
          '<p>Tick these off on home Wi-Fi so you avoid bill shock and lost banking 2FA codes overseas.</p>' +
          ROAMING_CHECKLIST.map(function (item) {
            var on = !!state.roamChecks[item[0]];
            return '<label class="thc-check"><input type="checkbox" data-thc-roam="' + esc(item[0]) + '"' + (on ? ' checked' : '') + '><span>' + esc(item[1]) + '</span></label>';
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function renderStrip() {
    var m = state.packMeta || { verified: 0, total: PACK_FILES.length };
    var ok = m.verified >= m.total && m.total > 0;
    root.innerHTML =
      '<div class="thc-strip" role="region" aria-label="Travel Hull Offline Companion">' +
        '<div>' +
          '<b>Private Travel Docs Safe &amp; Offline Companion</b>' +
          '<span>Encrypted passphrase passport/insurance vault, 15-language offline phrase deck, manual Currency &amp; Tipping card, GPX map pins, and verified SOS numbers — 100% on-device.</span>' +
        '</div>' +
        '<div class="thc-row">' +
          '<span class="thc-pill ' + (ok ? 'is-ok' : 'is-warn') + '">' + (ok ? 'Offline Pack Ready (' + m.verified + '/' + m.total + ')' : 'Offline Pack: ' + m.verified + '/' + m.total) + '</span>' +
          '<a class="thc-btn" href="tools.html#companion-safe">Open Docs Safe</a>' +
          '<a class="thc-btn alt" href="tools.html#companion-translate">15-Lang Phrases</a>' +
          '<a class="thc-btn alt" href="tools.html#companion-currency">Currency &amp; Tipping</a>' +
        '</div>' +
      '</div>';
  }

  function renderCurrencyStandalone() {
    root.innerHTML =
      '<section class="thc-shell" id="companion-currency-card" aria-label="Offline Currency and Tipping Quick-Reference Card">' +
        '<div class="thc-head">' +
          '<div>' +
            '<span class="thc-eyebrow">100% Offline Quick-Reference &middot; Works in Airplane Mode</span>' +
            '<h2>Offline Currency &amp; <em>Tipping Card</em></h2>' +
            '<p class="thc-sub">Plug in today\'s bank or cash rate before boarding for instant offline conversions and honest tipping etiquette across AU, NZ, US, EU, Japan, Bali, and Fiji.</p>' +
          '</div>' +
          '<div class="thc-status-bar">' +
            '<span class="thc-pill is-warn">Manual Offline Rate</span>' +
            '<a class="thc-btn alt sm" href="tools.html#companion-safe">Open Full Companion</a>' +
          '</div>' +
        '</div>' +
        renderCurrencyPanel() +
      '</section>';
  }

  function render() {
    if (mode === 'strip') {
      renderStrip();
      return;
    }
    if (mode === 'currency') {
      renderCurrencyStandalone();
      return;
    }

    var m = state.packMeta || { verified: 0, total: PACK_FILES.length };
    var packOk = m.verified >= m.total && m.total > 0;
    var tabs = [
      ['safe', 'Private Docs Safe'],
      ['offline', 'Offline Saves (' + m.verified + '/' + m.total + ')'],
      ['translate', 'Phrases & Signs (' + Object.keys(LANGS).length + ')'],
      ['currency', 'Currency & Tipping'],
      ['pins', 'Offline Map Pins (' + state.pins.length + ')'],
      ['solvers', 'Customs, Rights & SOS']
    ];

    var panelHtml = '';
    if (state.tab === 'safe') panelHtml = renderSafePanel();
    else if (state.tab === 'offline') panelHtml = renderOfflinePanel();
    else if (state.tab === 'translate') panelHtml = renderTranslatePanel();
    else if (state.tab === 'currency') panelHtml = renderCurrencyPanel();
    else if (state.tab === 'pins') panelHtml = renderPinsPanel();
    else panelHtml = renderSolversPanel();

    root.innerHTML =
      '<section class="thc-shell" id="companion-hub" aria-label="All-in-One Travel Companion">' +
        '<div class="thc-head">' +
          '<div>' +
            '<span class="thc-eyebrow">All-in-One Offline Companion &middot; 100% On-Device</span>' +
            '<h2>Every travel headache, <em>solved in one place.</em></h2>' +
            '<p class="thc-sub">Encrypted passphrase Travel Docs Safe, verified offline pack downloads, 15-language offline phrase &amp; sign deck, manual Currency &amp; Tipping card, GPX map pins, and real AU/NZ/Global rules.</p>' +
          '</div>' +
          '<div class="thc-status-bar">' +
            '<span class="thc-pill ' + (state.safeLocked ? '' : 'is-ok') + '">Safe: ' + (!state.safeCfg ? 'Not set up' : state.safeLocked ? 'Locked' : 'Unlocked') + '</span>' +
            '<span class="thc-pill ' + (packOk ? 'is-ok' : 'is-warn') + '">Offline: ' + m.verified + '/' + m.total + '</span>' +
            '<span class="thc-pill">' + (navigator.onLine === false ? 'Airplane Mode' : 'Online') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="thc-tabs" role="tablist" aria-label="Companion tools">' +
          tabs.map(function (t) {
            return '<button type="button" class="thc-tab" role="tab" data-thc-tab="' + t[0] + '" aria-selected="' + (state.tab === t[0] ? 'true' : 'false') + '">' + esc(t[1]) + '</button>';
          }).join('') +
        '</div>' +
        panelHtml +
      '</section>';
  }

  /* ---- Events ---- */
  root.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-thc-tab]');
    if (t) { state.tab = t.getAttribute('data-thc-tab'); render(); return; }

    if (ev.target.closest && ev.target.closest('[data-thc-create-safe]')) {
      var p1 = (document.getElementById('thcNewPin') || {}).value || '';
      var p2 = (document.getElementById('thcNewPin2') || {}).value || '';
      if (p1 !== p2) { state.safeMsg = 'Passphrases do not match. Try again.'; render(); return; }
      createSafe(p1);
      return;
    }
    if (ev.target.closest && ev.target.closest('[data-thc-unlock-safe]')) {
      var pu = (document.getElementById('thcUnlockPin') || {}).value || '';
      unlockSafe(pu);
      return;
    }
    if (ev.target.closest && ev.target.closest('[data-thc-lock-safe]')) { lockSafe('Safe locked.'); return; }
    if (ev.target.closest && ev.target.closest('[data-thc-add-doc]')) {
      var cat = (document.getElementById('thcDocCat') || {}).value || 'Passport';
      var title = ((document.getElementById('thcDocTitle') || {}).value || '').trim();
      var ref = ((document.getElementById('thcDocRef') || {}).value || '').trim();
      var exp = ((document.getElementById('thcDocExp') || {}).value || '').trim();
      var notes = ((document.getElementById('thcDocNotes') || {}).value || '').trim();
      if (!title) { toast('Add a label first (e.g. AU Passport)'); return; }
      addSafeItem(cat, title, ref, exp, notes);
      return;
    }
    var delDoc = ev.target.closest && ev.target.closest('[data-thc-del-doc]');
    if (delDoc) { deleteSafeItem(delDoc.getAttribute('data-thc-del-doc')); return; }
    if (ev.target.closest && ev.target.closest('[data-thc-export-safe]')) { exportSafeBackup(); return; }

    if (ev.target.closest && ev.target.closest('[data-thc-save-pack]')) { downloadOfflinePack(); return; }
    if (ev.target.closest && ev.target.closest('[data-thc-clear-pack]')) { clearOfflinePack(); return; }

    var pm = ev.target.closest && ev.target.closest('[data-thc-pmode]');
    if (pm) { state.phraseMode = pm.getAttribute('data-thc-pmode'); render(); return; }

    var pc = ev.target.closest && ev.target.closest('[data-thc-pcat]');
    if (pc) { state.phraseCat = pc.getAttribute('data-thc-pcat'); render(); return; }

    var fxReg = ev.target.closest && ev.target.closest('[data-thc-fx-reg]');
    if (fxReg) {
      var rk = fxReg.getAttribute('data-thc-fx-reg');
      if (FX_REGIONS[rk]) {
        state.fxRegion = rk;
        state.fxAmt = String(FX_REGIONS[rk].steps[1] || 100);
        render();
      }
      return;
    }
    var fxDir = ev.target.closest && ev.target.closest('[data-thc-fx-dir]');
    if (fxDir) {
      state.fxDir = fxDir.getAttribute('data-thc-fx-dir');
      var regNow = FX_REGIONS[state.fxRegion] || FX_REGIONS.JP;
      state.fxAmt = state.fxDir === 'fromAud' ? '100' : String(regNow.steps[1] || 100);
      render();
      return;
    }
    var fxAmtBtn = ev.target.closest && ev.target.closest('[data-thc-fx-amt]');
    if (fxAmtBtn) {
      state.fxAmt = fxAmtBtn.getAttribute('data-thc-fx-amt');
      render();
      return;
    }
    if (ev.target.closest && ev.target.closest('[data-thc-fx-clear]')) {
      var regClr = FX_REGIONS[state.fxRegion];
      if (regClr) {
        delete state.fxRates[regClr.code];
        saveFxRates();
        toast('Cleared manual rate for ' + regClr.code);
        render();
      }
      return;
    }

    var sayBtn = ev.target.closest && ev.target.closest('[data-thc-say]');
    if (sayBtn) {
      var lObj = LANGS[state.lang] || LANGS.id;
      var list1 = getFilteredPhraseList();
      var row1 = list1[+sayBtn.getAttribute('data-thc-say')];
      if (row1) speakPhrase(row1[1], lObj.bcp);
      return;
    }

    var bigBtn = ev.target.closest && ev.target.closest('[data-thc-big]');
    if (bigBtn) {
      var lObj2 = LANGS[state.lang] || LANGS.id;
      var list2 = getFilteredPhraseList();
      var row2 = list2[+bigBtn.getAttribute('data-thc-big')];
      if (row2) {
        if (state.phraseMode === 'signs') showBigCard(row2[0], '', row2[1], !!lObj2.rtl);
        else showBigCard(row2[1], row2[2], row2[0], !!lObj2.rtl);
      }
      return;
    }

    if (ev.target.closest && ev.target.closest('[data-thc-gps]')) {
      if (!navigator.geolocation) { state.gpsErr = 'GPS is unavailable in this browser. Type coordinates or an address note instead.'; render(); return; }
      state.gpsErr = 'Finding GPS location...';
      render();
      navigator.geolocation.getCurrentPosition(function (pos) {
        state.gps = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        state.gpsErr = '';
        render();
        toast('GPS coordinates captured');
      }, function () {
        state.gpsErr = 'Location permission denied or unavailable. Enter coordinates or address manually.';
        render();
      }, { enableHighAccuracy: true, timeout: 12000 });
      return;
    }

    if (ev.target.closest && ev.target.closest('[data-thc-add-pin]')) {
      var name = ((document.getElementById('thcPinName') || {}).value || '').trim();
      var catP = (document.getElementById('thcPinCat') || {}).value || 'Hotel';
      var latV = parseFloat((document.getElementById('thcPinLat') || {}).value);
      var lonV = parseFloat((document.getElementById('thcPinLon') || {}).value);
      var noteP = ((document.getElementById('thcPinNote') || {}).value || '').trim();
      if (!name) { toast('Enter a spot name first'); return; }
      savePin(name, catP, latV, lonV, noteP);
      return;
    }

    var delPin = ev.target.closest && ev.target.closest('[data-thc-del-pin]');
    if (delPin) { deletePin(delPin.getAttribute('data-thc-del-pin')); return; }
    if (ev.target.closest && ev.target.closest('[data-thc-gpx]')) { exportPinsGPX(); return; }
    if (ev.target.closest && ev.target.closest('[data-thc-geojson]')) { exportPinsGeoJSON(); return; }

    var cp = ev.target.closest && ev.target.closest('[data-thc-copy]');
    if (cp) {
      var val = cp.getAttribute('data-thc-copy');
      if (navigator.clipboard) navigator.clipboard.writeText(val).then(function () { toast('Copied: ' + val); }, function () { toast(val); });
      else toast(val);
      return;
    }
  });

  root.addEventListener('change', function (ev) {
    var tgt = ev.target;
    if (!tgt) return;
    if (tgt.id === 'thcLangSel') { state.lang = tgt.value; render(); return; }
    if (tgt.id === 'thcCcSel') { state.cc = tgt.value; render(); return; }
    if (tgt.hasAttribute && tgt.hasAttribute('data-thc-roam')) {
      state.roamChecks[tgt.getAttribute('data-thc-roam')] = !!tgt.checked;
      try { localStorage.setItem('thc_roam_v1', JSON.stringify(state.roamChecks)); } catch (e) {}
      render();
      return;
    }
    if (tgt.hasAttribute && tgt.hasAttribute('data-thc-import-safe') && tgt.files && tgt.files[0]) {
      tgt.files[0].text().then(importSafeBackup).catch(function () {
        state.safeMsg = 'Could not read that file.';
        render();
      });
    }
  });

  root.addEventListener('input', function (ev) {
    var tgt = ev.target;
    if (!tgt) return;
    if (tgt.id === 'thcPhraseQ') {
      var pos = tgt.selectionStart;
      state.phraseQ = tgt.value;
      render();
      var again = document.getElementById('thcPhraseQ');
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
      return;
    }
    if (tgt.id === 'thcFxRate') {
      var reg = FX_REGIONS[state.fxRegion];
      if (!reg || reg.isHome) return;
      var v = parseFloat(tgt.value);
      if (isFinite(v) && v > 0) {
        state.fxRates[reg.code] = { rate: v, at: Date.now() };
      } else {
        delete state.fxRates[reg.code];
      }
      saveFxRates();
      var dyn1 = document.getElementById('thcFxDynamic');
      if (dyn1) {
        var c1 = buildCurrencyOutput(reg);
        dyn1.innerHTML = c1.convBlock + c1.tableHtml;
      }
      return;
    }
    if (tgt.id === 'thcFxAmt') {
      state.fxAmt = tgt.value;
      var reg2 = FX_REGIONS[state.fxRegion];
      var dyn2 = document.getElementById('thcFxDynamic');
      if (dyn2 && reg2) {
        var c2 = buildCurrencyOutput(reg2);
        dyn2.innerHTML = c2.convBlock + c2.tableHtml;
      }
      return;
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && !state.safeLocked) lockSafe('Locked when switching away.');
  });

  window.addEventListener('online', render);
  window.addEventListener('offline', render);

  var pDest = document.getElementById('pDest');
  if (pDest) {
    pDest.addEventListener('change', function () {
      syncDestFromPage();
      render();
    });
  }
  document.addEventListener('click', function (ev) {
    if (ev.target.closest && ev.target.closest('[data-dest]')) {
      setTimeout(function () { syncDestFromPage(); render(); }, 40);
    }
  });

  /* Support deep-links like tools.html#companion-safe, #companion-translate, #companion-currency, #companion-solvers */
  var hashMatch = /^#companion-(safe|offline|translate|currency|pins|solvers)$/.exec(location.hash || '');
  if (hashMatch) state.tab = hashMatch[1];

  /* Expose language count & read-only metadata for verification */
  window.TH_COMPANION_INFO = {
    version: 'wave5-2026-12-28',
    languages: Object.keys(LANGS),
    languageCount: Object.keys(LANGS).length,
    tippingRegions: Object.keys(FX_REGIONS),
    emergencyCountries: Object.keys(EMERGENCY)
  };

  /* Boot */
  syncDestFromPage();
  Promise.all([
    idbOp(STORE_SAFE_CFG, 'readonly', function (st) { return st.get('main'); }).then(function (cfg) { state.safeCfg = cfg || null; }),
    loadPins(),
    checkPackStatus()
  ]).then(function () {
    render();
    if (hashMatch) {
      var el = document.getElementById('companion-hub');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
})();
