/**
 * Google Apps Script for the alumni sign-up form on /alumni.
 * It appends each "Add yourself to the directory" entry as a row in a Google Sheet.
 *
 * Setup (once):
 *  1. Open the Google Sheet → Extensions → Apps Script. Paste this file in and save.
 *  2. Replace SECRET below with a long random string.
 *  3. Deploy → New deployment → type "Web app".
 *     Execute as: Me.  Who has access: Anyone.  Deploy, then copy the URL ending in /exec.
 *  4. In Vercel → Project → Settings → Environment Variables, add:
 *       ALUMNI_SHEET_WEBHOOK = the /exec URL
 *       ALUMNI_SHEET_SECRET  = the same string as SECRET
 *     Then redeploy the site.
 *
 * Rows go to a tab named "Alumni sign-ups" (made on the first entry):
 *   Submitted at | Name | LinkedIn | Company | Role | Program | Status
 * Status starts as "Pending". Change it once you've verified the person.
 */

const SECRET = 'CHANGE-ME-to-a-long-random-string';
const TAB = 'Alumni sign-ups';
const HEADER = ['Submitted at', 'Name', 'LinkedIn', 'Company', 'Role', 'Program', 'Status'];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.secret !== SECRET) return reply({ ok: false, error: 'unauthorised' });
    if (!Array.isArray(data.row) || data.row.length !== HEADER.length) return reply({ ok: false, error: 'bad row' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const book = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = book.getSheetByName(TAB) || book.insertSheet(TAB);
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(HEADER);
        sheet.setFrozenRows(1);
      }
      sheet.appendRow(data.row.map(String));
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
