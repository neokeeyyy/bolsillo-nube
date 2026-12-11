function doGet() {
  return HtmlService.createHtmlOutputFromFile('Bridge')
    .setTitle('Bolsillo Nube bridge')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getExpenses(token) {
  authorize_(token);
  const sheet = getSheet_();
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, 5).getValues().map(function(row) {
    return {id: String(row[0]), date: String(row[1]), description: String(row[2]), category: String(row[3]), amount: Number(row[4])};
  });
}

function addExpense(token, expense) {
  authorize_(token);
  if (!expense || typeof expense !== 'object') throw new Error('Gasto no válido.');
  const description = String(expense.description || '').trim();
  const category = String(expense.category || '').trim();
  const date = String(expense.date || '');
  const amount = Number(expense.amount);
  if (!description || description.length > 100 || !category || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(amount) || amount <= 0) {
    throw new Error('Revisa el concepto, la categoría, la fecha y el importe.');
  }
  const id = Utilities.getUuid();
  getSheet_().appendRow([id, date, description, category, amount]);
  return {id: id};
}

function deleteExpense(token, id) {
  authorize_(token);
  const sheet = getSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error('No hay gastos para eliminar.');
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === String(id)) {
      sheet.deleteRow(i + 2);
      return {deleted: true};
    }
  }
  throw new Error('No se encontró ese gasto.');
}

function authorize_(token) {
  const expected = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
  if (!expected || !token || !constantTimeEquals_(String(token), expected)) {
    throw new Error('Token incorrecto. Revisa la configuración de Apps Script.');
  }
}

function getSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Falta la propiedad de script SPREADSHEET_ID.');
  const spreadsheet = SpreadsheetApp.openById(id);
  let sheet = spreadsheet.getSheetByName('Gastos');
  if (!sheet) sheet = spreadsheet.insertSheet('Gastos');
  if (sheet.getLastRow() === 0) sheet.appendRow(['ID', 'Fecha', 'Concepto', 'Categoría', 'Importe']);
  return sheet;
}

function constantTimeEquals_(a, b) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}
