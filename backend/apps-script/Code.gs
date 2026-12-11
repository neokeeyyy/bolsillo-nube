const HOJA = 'Movimientos';
const RESUMEN = 'Resumen';
const MAX = 5000;
const FMT_FECHA = 'yyyy-mm-dd"T"hh:mm:ss';
const FMT_MONEDA = '$#,##0.00;[Red]-$#,##0.00';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Finanzas')
    .addItem('Configurar hojas y tablero', 'configurar')
    .addItem('Reconstruir tablero', 'crearDashboard')
    .addToUi();
}

function configurar() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone('America/Mexico_City');

  const sh = ss.getSheetByName(HOJA) || ss.insertSheet(HOJA, 0);
  if (sh.getMaxRows() < MAX + 1) sh.insertRowsAfter(sh.getMaxRows(), MAX + 1 - sh.getMaxRows());

  sh.getRange(1, 1, 1, 7)
    .setValues([['FECHA', 'MONTO', 'CONCEPTO', 'ESADEUDO', 'RESTANTEADEUDO', 'ACTIVO', 'ORIGEN']])
    .setFontWeight('bold').setBackground('#1f2937').setFontColor('#ffffff');
  sh.setFrozenRows(1);

  sh.getRange(2, 1, MAX - 1, 1).setNumberFormat(FMT_FECHA);
  sh.getRange(2, 2, MAX - 1, 1).setNumberFormat(FMT_MONEDA);
  sh.getRange(2, 5, MAX - 1, 1).setNumberFormat('$#,##0.00');

  const chk = SpreadsheetApp.newDataValidation().requireCheckbox().build();
  sh.getRange(2, 4, MAX - 1, 1).setDataValidation(chk);
  sh.getRange(2, 6, MAX - 1, 1).setDataValidation(chk);

  sh.setColumnWidth(1, 160);
  sh.setColumnWidth(3, 260);
  sh.setColumnWidth(7, 180);

  crearDashboard();
}

function crearDashboard() {
  const ss = SpreadsheetApp.getActive();
  let rs = ss.getSheetByName(RESUMEN);
  if (rs) {
    rs.getCharts().forEach(c => rs.removeChart(c));
    rs.clear();
  } else {
    rs = ss.insertSheet(RESUMEN, 1);
  }

  const R = col => `${HOJA}!$${col}$2:$${col}$${MAX}`;
  const A = R('A'), B = R('B'), C = R('C'), D = R('D'), E = R('E'), F = R('F'), G = R('G');

  const kpiLabels = ['Ingresos del mes', 'Gastos del mes', 'Flujo de efectivo del mes', '% ahorro del mes', 'Deuda activa', 'Saldo en efectivo'];
  rs.getRange(3, 1, 1, 6).setValues([kpiLabels]).setFontWeight('bold').setBackground('#e5e7eb').setWrap(true);
  rs.getRange('A4').setFormula('=B19');
  rs.getRange('B4').setFormula('=C19');
  rs.getRange('C4').setFormula('=F19');
  rs.getRange('D4').setFormula('=H19');
  rs.getRange('E4').setFormula(`=SUMIFS(${E},${D},TRUE,${F},TRUE)`);
  rs.getRange('F4').setFormula(`=SUM(${B})-SUMIFS(${B},${D},TRUE)`);
  rs.getRange('A4:C4').setNumberFormat('$#,##0.00');
  rs.getRange('D4').setNumberFormat('0.0%');
  rs.getRange('E4:F4').setNumberFormat('$#,##0.00');
  rs.getRange('A4:F4').setFontSize(14).setFontWeight('bold').setHorizontalAlignment('center');

  rs.getRange(7, 1, 1, 8)
    .setValues([['Mes', 'Ingresos', 'Gastos', 'Pagos de deuda', 'Cargos a crédito', 'Flujo efectivo', 'Acumulado', '% ahorro']])
    .setFontWeight('bold').setBackground('#1f2937').setFontColor('#ffffff');

  for (let r = 8; r <= 19; r++) {
    const rango = `${A},">="&$A${r},${A},"<"&EDATE($A${r},1)`;
    rs.getRange(r, 1).setFormula(r === 8
      ? '=EDATE(DATE(YEAR(TODAY()),MONTH(TODAY()),1),-11)'
      : `=EDATE(A${r - 1},1)`);
    rs.getRange(r, 2).setFormula(`=SUMIFS(${B},${rango},${B},">0")`);
    rs.getRange(r, 3).setFormula(`=-SUMIFS(${B},${rango},${B},"<0",${C},"<>PAGO DEUDA*")`);
    rs.getRange(r, 4).setFormula(`=-SUMIFS(${B},${rango},${B},"<0",${C},"PAGO DEUDA*")`);
    rs.getRange(r, 5).setFormula(`=-SUMIFS(${B},${rango},${B},"<0",${D},TRUE)`);
    rs.getRange(r, 6).setFormula(`=B${r}-(C${r}+D${r}-E${r})`);
    rs.getRange(r, 7).setFormula(`=SUM($F$8:F${r})`);
    rs.getRange(r, 8).setFormula(`=IF(B${r}=0,0,(B${r}-C${r})/B${r})`);
  }
  rs.getRange('A8:A19').setNumberFormat('mmm yyyy');
  rs.getRange('B8:G19').setNumberFormat('$#,##0.00;[Red]-$#,##0.00');
  rs.getRange('H8:H19').setNumberFormat('0.0%');

  const CORTE = `"&YEAR($A$19)&"-"&TEXT(MONTH($A$19),"00")&"-01 00:00:00`;
  const base = `{${A},ARRAYFORMULA(-${B}),${C},${G}}`;

  rs.getRange('J7').setValue('Gasto por origen').setFontWeight('bold');
  rs.getRange('J8').setFormula(
    `=QUERY(${base},"select Col4, sum(Col2) where Col2 > 0 and Col1 >= datetime '${CORTE}' and not (Col3 starts with 'PAGO DEUDA') group by Col4 order by sum(Col2) desc limit 8 label Col4 'Origen', sum(Col2) 'Gasto'",0)`);

  rs.getRange('M7').setValue('Gasto por concepto').setFontWeight('bold');
  rs.getRange('M8').setFormula(
    `=QUERY(${base},"select Col3, sum(Col2) where Col2 > 0 and Col1 >= datetime '${CORTE}' and not (Col3 starts with 'PAGO DEUDA') group by Col3 order by sum(Col2) desc limit 8 label Col3 'Concepto', sum(Col2) 'Gasto'",0)`);

  rs.getRange('P7').setValue('Deudas activas').setFontWeight('bold');
  rs.getRange('P8').setFormula(
    `=QUERY({${C},${D},${E},${F},${G}},"select Col1, Col3, Col5 where Col2 = true and Col4 = true and Col3 > 0 order by Col3 desc limit 8 label Col1 'Deuda', Col3 'Restante', Col5 'Origen'",0)`);

  rs.getRange('K9:K16').setNumberFormat('$#,##0.00');
  rs.getRange('N9:N16').setNumberFormat('$#,##0.00');
  rs.getRange('Q9:Q16').setNumberFormat('$#,##0.00');
  ['J8:K8', 'M8:N8', 'P8:R8'].forEach(a =>
    rs.getRange(a).setFontWeight('bold').setBackground('#1f2937').setFontColor('#ffffff'));

  rs.setColumnWidths(1, 8, 110);
  rs.setColumnWidth(10, 150);
  rs.setColumnWidth(13, 170);
  rs.setColumnWidth(16, 170);
  rs.setRowHeight(3, 40);

  const W = 640, H = 300;
  const opt = (chart, titulo) => chart
    .setOption('title', titulo)
    .setOption('width', W)
    .setOption('height', H)
    .setOption('legend', { position: 'bottom' });

  rs.insertChart(opt(rs.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(rs.getRange('A7:C19')).setNumHeaders(1)
    .setPosition(22, 1, 0, 0), 'Ingresos y gastos por mes').build());

  rs.insertChart(opt(rs.newChart()
    .setChartType(Charts.ChartType.LINE)
    .addRange(rs.getRange('A7:A19')).addRange(rs.getRange('F7:G19')).setNumHeaders(1)
    .setPosition(38, 1, 0, 0), 'Flujo de efectivo').build());

  rs.insertChart(opt(rs.newChart()
    .setChartType(Charts.ChartType.AREA)
    .addRange(rs.getRange('A7:A19')).addRange(rs.getRange('H7:H19')).setNumHeaders(1)
    .setOption('vAxis.format', '0%')
    .setPosition(54, 1, 0, 0), 'Porcentaje de ahorro').build());

  rs.insertChart(opt(rs.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(rs.getRange('A7:A19')).addRange(rs.getRange('D7:E19')).setNumHeaders(1)
    .setPosition(70, 1, 0, 0), 'Pagos de deuda y cargos a crédito').build());

  rs.insertChart(opt(rs.newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(rs.getRange('J8:K16')).setNumHeaders(1)
    .setOption('pieHole', 0.4)
    .setPosition(86, 1, 0, 0), 'Gasto por origen').build());

  rs.insertChart(opt(rs.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(rs.getRange('M8:N16')).setNumHeaders(1)
    .setOption('legend', { position: 'none' })
    .setPosition(102, 1, 0, 0), 'Gasto por concepto').build());

  rs.insertChart(opt(rs.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(rs.getRange('P8:Q16')).setNumHeaders(1)
    .setOption('legend', { position: 'none' })
    .setPosition(118, 1, 0, 0), 'Deudas activas').build());
}

function doGet() {
  return ContentService.createTextOutput('ok');
}

function doPost(e) {
  let out;
  try {
    const p = JSON.parse(e.postData.contents);
    const t = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!t || p.token !== t) throw new Error('No autorizado');
    if (p.action === 'datos') out = { ok: true, data: obtenerDatos() };
    else if (p.action === 'guardar') out = { ok: true, data: guardarMovimiento(p.data) };
    else throw new Error('Accion desconocida');
  } catch (err) {
    out = { ok: false, error: String(err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function crearToken() {
  const t = Utilities.getUuid() + Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty('TOKEN', t);
  Logger.log(t);
}

function ultimaFila(sh) {
  const v = sh.getRange(1, 1, MAX, 1).getValues();
  for (let i = v.length - 1; i >= 0; i--) if (v[i][0] !== '') return i + 1;
  return 1;
}

function parseFecha(s) {
  if (!s) return new Date();
  const m = String(s).match(/(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : new Date();
}

function obtenerDatos() {
  const sh = SpreadsheetApp.getActive().getSheetByName(HOJA);
  const v = sh.getRange(2, 1, MAX - 1, 7).getValues();
  const origenes = new Set();
  const deudas = [];
  v.forEach((r, i) => {
    if (r[0] === '') return;
    if (r[6]) origenes.add(String(r[6]));
    if (r[3] === true && r[5] === true && Number(r[4]) > 0) {
      deudas.push({ fila: i + 2, concepto: String(r[2]), restante: Number(r[4]) });
    }
  });
  return { origenes: Array.from(origenes), deudas: deudas };
}

function guardarMovimiento(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.getActive().getSheetByName(HOJA);
    const fecha = parseFecha(d.fecha);
    const origen = d.origen || '';
    const concepto = d.concepto || '';
    const monto = Math.abs(Number(d.monto));
    let row;

    if (d.tipo === 'INGRESO') {
      if (!(monto > 0)) throw new Error('Monto invalido');
      if (!concepto) throw new Error('Falta el concepto');
      row = [fecha, monto, concepto, false, '', false, origen];

    } else if (d.tipo === 'EGRESO') {
      if (!(monto > 0)) throw new Error('Monto invalido');
      if (!concepto) throw new Error('Falta el concepto');
      const esDeuda = !!d.esDeuda;
      const restante = esDeuda ? (Number(d.restante) > 0 ? Number(d.restante) : monto) : '';
      row = [fecha, -monto, concepto, esDeuda, restante, esDeuda, origen];

    } else if (d.tipo === 'ABONO') {
      if (!(monto > 0)) throw new Error('Monto invalido');
      const fd = Number(d.filaDeuda);
      if (!fd) throw new Error('Elige la deuda');
      const celdaRestante = sh.getRange(fd, 5);
      const nuevo = Math.max(0, Number(celdaRestante.getValue()) - monto);
      celdaRestante.setValue(nuevo);
      if (nuevo === 0) sh.getRange(fd, 6).setValue(false);
      const nombre = sh.getRange(fd, 3).getValue();
      row = [fecha, -monto, 'PAGO DEUDA: ' + nombre, false, '', false, origen];

    } else if (d.tipo === 'DEUDA') {
      const restante = Number(d.restante);
      if (!(restante > 0)) throw new Error('Indica el saldo pendiente');
      if (!concepto) throw new Error('Falta el nombre de la deuda');
      row = [fecha, 0, concepto, true, restante, true, origen];

    } else {
      throw new Error('Tipo desconocido');
    }

    const fila = ultimaFila(sh) + 1;
    sh.getRange(fila, 1, 1, 7).setValues([row]);
    return { ok: true, fila: fila };
  } finally {
    lock.releaseLock();
  }
}
