const CONFIG = {
  spreadsheetName: 'Data Kuesioner Project Brief Kesehatan Digital',
  sheetName: 'Respons',
  propertyKey: 'RESPONSE_SPREADSHEET_ID'
};

const QUESTIONS = [
  'Nama Kelompok / Kelas', 'Nama Ketua Kelompok & Kontak (WhatsApp)', 'Deadline pengumpulan/presentasi', 'Luaran wajib',
  'Nama aplikasi/website', 'Masalah kesehatan yang ingin diselesaikan', 'Target pengguna utama', 'Platform prioritas',
  'Fitur utama MVP', 'User flow', 'Kebutuhan penyimpanan data', 'Status desain UI/UX', 'Kesiapan materi kesehatan',
  'Data sensitif yang akan diinput', 'Pengalaman HTML, CSS, JavaScript (1–5)', 'Pembagian peran tim', 'Bantuan teknis yang dibutuhkan'
];
const REQUIRED = ['1', '2', '3', '5', '6', '10']; // pertanyaan teks wajib

// Buat / buka spreadsheet + sheet + header secara otomatis (aman dipanggil berulang)
function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(CONFIG.propertyKey);
  let ss = null;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create(CONFIG.spreadsheetName);
    props.setProperty(CONFIG.propertyKey, ss.getId());
  }
  let sheet = ss.getSheetByName(CONFIG.sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.sheetName);
    const first = ss.getSheets()[0];
    if (first.getName() !== CONFIG.sheetName && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
  }
  const headers = ['Waktu pengiriman'].concat(QUESTIONS);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#e9f5ef');
    sheet.autoResizeColumns(1, headers.length);
  }
  Logger.log('Spreadsheet respons: ' + ss.getUrl());
  return ss.getUrl();
}

// Cek status (buka URL /exec di browser) — frontend ada di Netlify, jadi tidak lagi menyajikan HTML
function doGet() {
  return json_({ ok: true, message: 'API kuesioner aktif. Kirim data dengan POST.' });
}

// Endpoint untuk form di Netlify (fetch POST)
function doPost(e) {
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return json_(saveResponse_(payload));
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

// Dipakai juga jika halaman dibuka langsung lewat google.script.run
function submitResponse(payload) {
  return saveResponse_(payload);
}

function saveResponse_(payload) {
  if (!payload || !payload.answers) throw new Error('Data formulir tidak ditemukan.');
  const a = payload.answers;
  REQUIRED.forEach(function (k) {
    if (!a[k] || !String(a[k]).trim()) throw new Error('Pertanyaan ' + k + ' wajib diisi.');
  });

  // Cegah data ganda akibat retry otomatis
  const cache = CacheService.getScriptCache();
  const dedupeKey = payload.submissionId ? 'sub_' + String(payload.submissionId).slice(0, 80) : null;
  if (dedupeKey && cache.get(dedupeKey)) return { ok: true, duplicate: true };

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (dedupeKey && cache.get(dedupeKey)) return { ok: true, duplicate: true };
    let id = PropertiesService.getScriptProperties().getProperty(CONFIG.propertyKey);
    if (!id) { setup(); id = PropertiesService.getScriptProperties().getProperty(CONFIG.propertyKey); }
    let ss;
    try { ss = SpreadsheetApp.openById(id); } catch (err) { setup(); ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(CONFIG.propertyKey)); }
    let sheet = ss.getSheetByName(CONFIG.sheetName);
    if (!sheet) { setup(); sheet = ss.getSheetByName(CONFIG.sheetName); }
    const row = [new Date()].concat(QUESTIONS.map(function (_, i) { return cleanCell(a[String(i + 1)]); }));
    sheet.appendRow(row);
    SpreadsheetApp.flush();
    if (dedupeKey) cache.put(dedupeKey, '1', 21600);
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function cleanCell(value) {
  if (Array.isArray(value)) value = value.join(', ');
  if (value === null || value === undefined) return '';
  const text = String(value).slice(0, 5000);
  // Cegah eksekusi formula dari input pengguna
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}