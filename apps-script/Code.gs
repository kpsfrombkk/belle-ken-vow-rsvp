/**
 * BK VOW · RSVP receiver
 * Google Apps Script web app that writes each RSVP from ken-belle-rsvp.html into the Google Sheet.
 *
 * Setup: see SETUP.md. In short: paste this file into Extensions > Apps Script, run setup() once,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone) and copy the /exec URL.
 */
const SHEET_ID = '1_UB39HLgaeVBmk2Gsc4J2frcmgVmPxZGQvd4x9TgDvo'; // "BK VOW Guest RSVP"
const TAB = 'RSVP';        // created automatically
const GUESTS_TAB = 'Guests'; // optional: code | name | maxParty  (see SETUP.md)
const TZ = 'Asia/Bangkok';

const HEADERS = [
  'Submitted at', 'Submission ID', 'Guest code', 'Attending', 'Adults', 'Plus one', 'Children',
  'Total party', 'Guest 1', 'Guest 2 (plus one)', 'Dietary', 'Phone', 'Email', 'Note', 'Children (nickname, age)', 'Nannies'
];
// Columns kept as plain text so phone numbers keep their leading 0 and nothing is read as a formula.
const TEXT_COLS = [1, 2, 3, 9, 10, 11, 12, 13, 14];

function setup() { sheet_(); }

function sheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    const blank = ss.getSheetByName('Sheet1');
    if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);
  }
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
      .setFontWeight('bold').setBackground('#691010').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    TEXT_COLS.forEach(c => sh.getRange(1, c, sh.getMaxRows(), 1).setNumberFormat('@'));
    sh.getRange(1, 1, 1, HEADERS.length).setNumberFormat('@');
    sh.setColumnWidths(1, 2, 150); sh.setColumnWidth(14, 280);
    sh.getRange(2, 4, sh.getMaxRows() - 1, 1).setDataValidation(null);
  }
  const hdr = sh.getLastRow() ? sh.getRange(1, 1, 1, HEADERS.length).getValues()[0] : [];
  if (sh.getLastRow() && hdr.join('|') !== HEADERS.join('|')) { // sheet from an older version: refresh header cells
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#691010').setFontColor('#ffffff');
  }
  return sh;
}

const clean_ = v => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, 500);
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    const sh = sheet_();
    const attending = d.attending === true;
    const names = Array.isArray(d.guest_names) ? d.guest_names : [];
    const c = d.contact || {};
    const row = [
      Utilities.formatDate(new Date(d.submitted_at || Date.now()), TZ, 'yyyy-MM-dd HH:mm:ss'),
      clean_(d.submission_id), clean_(d.guest_code),
      attending ? 'Yes' : 'No',
      attending ? Number(d.adults) || 0 : 0,
      attending ? (d.plus_one ? 'Yes' : 'No') : '',
      attending ? Number(d.children) || 0 : 0,
      attending ? Number(d.party_size) || 0 : 0,
      clean_(names[0]), clean_(names[1]),
      clean_(Array.isArray(d.dietary) ? d.dietary.join(', ') : d.dietary),
      clean_(c.phone), clean_(c.email), clean_(d.note),
      attending ? clean_(Array.isArray(d.children_info) ? d.children_info.join(', ') : '') : '',
      attending ? (Number(d.nannies) || 0) : 0
    ];
    // Same submission_id again (a retry, or the guest used "edit answer") updates its row instead of adding one.
    let target = 0;
    const id = row[1];
    if (id && sh.getLastRow() > 1) {
      const ids = sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (ids[i][0] === id) { target = i + 2; break; }
    }
    const isUpdate = !!target;
    if (!target) target = sh.getLastRow() + 1;
    sh.getRange(target, 1, 1, row.length).setValues([row]);
    return json_({ ok: true, updated: isUpdate });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/** GET ?code=ABC123 -> { name, maxParty } from the optional "Guests" tab; otherwise {}. */
function doGet(e) {
  const code = e && e.parameter && e.parameter.code;
  if (!code) return json_({ ok: true });
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(GUESTS_TAB);
  if (!sh || sh.getLastRow() < 2) return json_({});
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
  for (const r of rows) {
    if (String(r[0]).trim().toLowerCase() === String(code).trim().toLowerCase()) {
      return json_({ name: String(r[1] || ''), maxParty: Number(r[2]) || 2 });
    }
  }
  return json_({});
}
