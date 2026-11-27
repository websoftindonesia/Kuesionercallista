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

function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(CONFIG.propertyKey);
  let ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { id = ''; }
  }
  if (!id) {
    ss = SpreadsheetApp.create(CONFIG.spreadsheetName);
    props.setProperty(CONFIG.propertyKey, ss.getId());
  }
  let sheet = ss.getSheetByName(CONFIG.sheetName);
  if (!sheet) sheet = ss.insertSheet(CONFIG.sheetName);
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

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Kuesioner Project Brief Kesehatan Digital')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function submitResponse(payload) {
  if (!payload || !payload.answers) throw new Error('Data formulir tidak ditemukan.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let id = PropertiesService.getScriptProperties().getProperty(CONFIG.propertyKey);
    if (!id) {
      setup();
      id = PropertiesService.getScriptProperties().getProperty(CONFIG.propertyKey);
    }
    const sheet = SpreadsheetApp.openById(id).getSheetByName(CONFIG.sheetName);
    const row = [new Date()].concat(QUESTIONS.map((_, i) => cleanCell(payload.answers[String(i + 1)])));
    sheet.appendRow(row);
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function cleanCell(value) {
  if (Array.isArray(value)) value = value.join(', ');
  if (value === null || value === undefined) return '';
  // Prevent spreadsheet formula execution from user-entered text.
  const text = String(value).slice(0, 5000);
  return /^[=+@]/.test(text) ? "'" + text : text;
}
