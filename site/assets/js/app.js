var tipo = 'EGRESO';
var cfg = null;
try { cfg = JSON.parse(localStorage.getItem('cfg') || 'null'); } catch (e) { cfg = null; }

function $(i){ return document.getElementById(i); }

function api(action, data){
  return fetch(cfg.url, { method: 'POST', body: JSON.stringify({ token: cfg.token, action: action, data: data }) })
    .then(function(r){ return r.json(); })
    .then(function(r){ if (!r.ok) throw new Error(r.error || 'Error'); return r.data; });
}

function mostrar(vista){
  $('setup').classList.toggle('hide', vista !== 'setup');
  $('app').classList.toggle('hide', vista !== 'app');
}

function conectar(){
  var url = $('cUrl').value.trim(), token = $('cToken').value.trim();
  if (!url || !token){ $('cmsg').textContent = 'Completa los dos campos'; return; }
  cfg = { url: url, token: token };
  $('cGo').disabled = true; $('cmsg').textContent = 'Conectando';
  api('datos').then(function(r){
    localStorage.setItem('cfg', JSON.stringify(cfg));
    $('cGo').disabled = false; $('cmsg').textContent = '';
    iniciar(r);
  }).catch(function(e){
    cfg = null; $('cGo').disabled = false;
    $('cmsg').textContent = e.message === 'Failed to fetch' ? 'No se pudo conectar' : e.message;
  });
}

function desconectar(){
  localStorage.removeItem('cfg'); cfg = null;
  $('cToken').value = '';
  mostrar('setup');
}

function setNow(){
  var n = new Date();
  n.setMinutes(n.getMinutes() - n.getTimezoneOffset());
  $('fecha').value = n.toISOString().slice(0,16);
}

function setTipo(t){
  tipo = t;
  var bs = document.querySelectorAll('#seg button');
  for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-t') === t);
  var conRestante = (t === 'DEUDA') || (t === 'EGRESO' && $('esDeuda').checked);
  $('wRestante').classList.toggle('hide', !conRestante);
  $('lRestante').textContent = t === 'DEUDA' ? 'Saldo pendiente' : 'Restante';
  $('wEsDeuda').classList.toggle('hide', t !== 'EGRESO');
  $('wFilaDeuda').classList.toggle('hide', t !== 'ABONO');
  $('wConcepto').classList.toggle('hide', t === 'ABONO');
  $('wMonto').classList.toggle('hide', t === 'DEUDA');
}

function cargar(r){
  var dl = $('origenes'); dl.innerHTML = '';
  r.origenes.forEach(function(o){ var op = document.createElement('option'); op.value = o; dl.appendChild(op); });
  var sel = $('filaDeuda'); sel.innerHTML = '';
  if (!r.deudas.length){ var x = document.createElement('option'); x.value = ''; x.textContent = 'Sin deudas activas'; sel.appendChild(x); }
  r.deudas.forEach(function(d){
    var op = document.createElement('option');
    op.value = d.fila;
    op.textContent = d.concepto + ' (debes $' + d.restante.toFixed(2) + ')';
    sel.appendChild(op);
  });
}

function iniciar(r){
  mostrar('app');
  setNow(); setTipo(tipo);
  cargar(r);
}

function limpiar(){
  $('monto').value = ''; $('concepto').value = ''; $('restante').value = '';
  $('esDeuda').checked = false; $('go').disabled = false;
  setNow(); setTipo(tipo);
}

function enviar(){
  var d = {
    tipo: tipo, monto: $('monto').value, concepto: $('concepto').value.trim(),
    esDeuda: $('esDeuda').checked, restante: $('restante').value,
    origen: $('origen').value.trim(), fecha: $('fecha').value, filaDeuda: $('filaDeuda').value
  };
  $('go').disabled = true; $('msg').textContent = 'Guardando';
  api('guardar', d).then(function(){
    $('msg').textContent = 'Guardado';
    limpiar();
    return api('datos').then(cargar);
  }).catch(function(e){
    $('msg').textContent = e.message === 'Failed to fetch' ? 'Sin conexión, no se guardó' : e.message;
    $('go').disabled = false;
  });
}

var bs = document.querySelectorAll('#seg button');
for (var i = 0; i < bs.length; i++) bs[i].addEventListener('click', function(){ setTipo(this.getAttribute('data-t')); });
$('esDeuda').addEventListener('change', function(){ setTipo(tipo); });

if (cfg && cfg.url && cfg.token){
  mostrar('app'); setNow(); setTipo('EGRESO');
  api('datos').then(cargar).catch(function(e){ $('msg').textContent = e.message === 'Failed to fetch' ? 'Sin conexión' : e.message; });
} else {
  mostrar('setup');
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
