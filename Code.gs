// Paste into the Apps Script project attached to your spreadsheet.
const HEADERS = ['Timestamp', 'name', 'message', 'email', 'phone'];
const EMAIL = /^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName('responses') || book.insertSheet('responses');
  if (!sheet.getLastRow()) {
    sheet.appendRow(HEADERS);
    sheet.getRange('A1:E1').setBackground('#154f46').setFontColor('white').setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, 5, 180);
    sheet.setColumnWidth(3, 400);
  }
  checkHeaders(sheet);
  const props = PropertiesService.getScriptProperties();
  const recipient = props.getProperty('RECIPIENT') || Session.getEffectiveUser().getEmail();
  if (!EMAIL.test(recipient)) throw Error('Set RECIPIENT to a single email address.');
  props.setProperties({BOOK_ID: book.getId(), RECIPIENT: recipient});
}

function checkHeaders(sheet) {
  const row = sheet.getRange('A1:E1').getValues()[0];
  if (HEADERS.some((key, i) => row[i] !== key)) throw Error('Check the responses headers.');
}

function safeCell(value) {
  return /^[=+@'-]/.test(value) ? "'" + value : value;
}

function result(ok, message) {
  return ContentService.createTextOutput(JSON.stringify({ok, message}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(event) {
  const data = event.parameter;
  const [name, message, email, phone] = HEADERS.slice(1).map(key => (data[key] || '').trim());
  if (data.website || !name || name.length > 100 || !message || message.length > 4000 ||
      email.length > 254 || !EMAIL.test(email)) {
    return result(false, 'Check your name, email and message, then try again.');
  }

  if (phone && (phone.length > 40 || !/^\+?[\d ().-]+(?:\s*(?:ext\.?|x)\s*\d+)?$/i.test(phone) ||
      phone.replace(/\D/g, '').length < 5)) {
    return result(false, 'Check your phone number or leave it blank.');
  }

  const config = PropertiesService.getScriptProperties().getProperties();
  try {
    const sheet = SpreadsheetApp.openById(config.BOOK_ID).getSheetByName('responses');
    checkHeaders(sheet);
    // Force text so Sheets retains leading zeros and international prefixes.
    const phoneText = phone ? "'" + phone : '';
    sheet.appendRow([new Date(), safeCell(name), safeCell(message), safeCell(email), phoneText]);
    SpreadsheetApp.flush();
  } catch (error) {
    console.error('Could not save response. Check setup and sheet access.');
    return result(false, 'We could not confirm receipt. Please contact us directly.');
  }

  // A notification failure must never prompt a duplicate submission.
  try {
    MailApp.sendEmail({
      to: config.RECIPIENT,
      replyTo: email,
      subject: 'New website enquiry',
      body: [name, email, phone && 'Phone: ' + phone].filter(Boolean).join('\n') + '\n\n' + message
    });
  } catch (error) {
    console.error('Response saved but email failed. Check RECIPIENT and mail quota.');
  }
  return result(true, 'Thanks! We received your message.');
}
