const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync('Code.gs', 'utf8');
const sample = {name:' Sam ', email:'sam@example.org', message:'Hello'};

function fixture() {
  const rows = [], mail = [], config = {};
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: row => rows.push(Array.from(row)),
    getRange: () => ({
      getValues: () => rows,
      setBackground() { return this }, setFontColor() { return this }, setFontWeight() {}
    }),
    setFrozenRows() {}, setColumnWidths() {}, setColumnWidth() {}
  };
  const book = {getSheetByName: () => sheet, getId: () => 'test'};
  const context = vm.createContext({
    SpreadsheetApp: {getActiveSpreadsheet: () => book, openById: () => book, flush() {}},
    Session: {getEffectiveUser: () => ({getEmail: () => 'owner@example.org'})},
    PropertiesService: {getScriptProperties: () => ({
      getProperty: key => config[key], getProperties: () => config,
      setProperties: values => Object.assign(config, values)
    })},
    MailApp: {sendEmail: data => mail.push(data)},
    ContentService: {MimeType: {}, createTextOutput: text => ({setMimeType: () => JSON.parse(text)})}
  });
  vm.runInContext(source, context);
  context.setup();
  context.setup();
  return {rows, mail, context, post: changes => context.doPost({parameter:{...sample,...changes}})};
}

test('setup is repeatable and the visitor cannot redirect mail', () => {
  const {rows, mail, post} = fixture();
  assert.equal(post({to:'other@example.org'}).ok, true);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[1].slice(1), ['Sam','Hello',sample.email,'']);
  assert.equal(mail[0].to, 'owner@example.org');
  assert.equal(mail[0].replyTo, sample.email);
});

test('rejects invalid submissions before writing or mailing', () => {
  const {rows, mail, post} = fixture();
  for (const data of [{website:'spam'}, {phone:'abc'}, {email:'a@b.co,b@c.co'}, {name:' '}, {message:'x'.repeat(4001)}])
    assert.equal(post(data).ok, false);
  assert.equal(rows.length, 1);
  assert.equal(mail.length, 0);
});

test('stores formula-like text literally', () => {
  const {rows, post} = fixture();
  post({message:' =1+2'});
  assert.equal(rows[1][2], "'=1+2");
});

test('phone stays text in Sheets and appears in the notification', () => {
  for (const phone of ['0123456789', '+1 (416) 555-0100 ext. 2']) {
    const {rows, mail, post} = fixture();
    assert.equal(post({phone}).ok, true);
    assert.equal(rows[0][4], 'phone');
    assert.equal(rows[1][4], "'" + phone);
    assert.ok(mail[0].body.includes('Phone: ' + phone));
  }
});

test('header mismatch blocks writes and email', () => {
  const {rows, mail, post} = fixture();
  rows[0].reverse();
  assert.equal(post().ok, false);
  assert.equal(mail.length, 0);
  assert.equal(rows.length, 1);
});

test('mail failure leaves a confirmed response', () => {
  const {rows, context, post} = fixture();
  context.MailApp.sendEmail = () => { throw Error('quota') };
  assert.equal(post().ok, true);
  assert.equal(rows.length, 2);
});
