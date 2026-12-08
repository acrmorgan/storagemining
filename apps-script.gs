/**
 * Storage Mining — Google Apps Script
 *
 * Deploy as a Web App (Execute as: Me, Who has access: Anyone).
 * Paste the /exec URL into the app's Settings > Google Sheets URL.
 *
 * Each analysed entry posts one row per identified item to the sheet.
 * The first run creates headers automatically.
 */

const SHEET_NAME = 'Storage Mining';

function doPost(e) {
  try {
    let entry;
    try {
      entry = JSON.parse(e.postData.contents);
    } catch {
      return ContentService.createTextOutput('Bad JSON').setMimeType(ContentService.MimeType.TEXT);
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        'Entry ID', 'Location', 'Date', 'Item Name', 'Description',
        'Label', 'Platform', 'Sold Price', 'Sold Source', 'Status'
      ]);
      sheet.getRange(1, 1, 1, 10).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    const items = entry.items || [];
    const date = entry.createdAt
      ? new Date(entry.createdAt).toLocaleDateString('en-GB')
      : new Date().toLocaleDateString('en-GB');

    if (items.length === 0) {
      // Waiting / no items — log a placeholder row
      sheet.appendRow([
        entry.id || '', entry.location || '', date,
        '(pending analysis)', '', '', '', '', '', entry.status || ''
      ]);
    } else {
      for (const item of items) {
        sheet.appendRow([
          entry.id || '',
          entry.location || '',
          date,
          item.name || '',
          item.description || '',
          item.label || '',
          item.platform || '',
          item.soldPrice || '',
          item.soldSource || '',
          entry.status || ''
        ]);
      }
    }

    return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
  } catch (err) {
    return ContentService
      .createTextOutput('Error: ' + err.message)
      .setMimeType(ContentService.MimeType.TEXT);
  }
}

/** Optional: test from the Apps Script editor */
function testDoPost() {
  const fakeEntry = {
    id: 'test-123',
    location: 'Attic bag 3',
    createdAt: new Date().toISOString(),
    status: 'done',
    items: [
      {
        name: 'Oak dining chair',
        description: '1890s Victorian solid oak',
        label: 'Likely £50+',
        platform: '1stDibs',
        soldPrice: '£75',
        soldSource: 'https://www.ebay.co.uk/itm/example'
      },
      {
        name: 'Baby clothes',
        description: 'Mixed 0–3 months',
        label: 'Not valued',
        platform: ''
      }
    ]
  };
  const result = doPost({ postData: { contents: JSON.stringify(fakeEntry) } });
  Logger.log(result.getContent());
}
