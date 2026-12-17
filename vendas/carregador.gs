// Quituteria: Painel de Vendas — CARREGADOR
// Cole este código no Código.gs da planilha "Vendas Quituteria" UMA ÚNICA VEZ.
// Ele busca a versão mais nova do app no GitHub (no máximo a cada 5 minutos).
// Os dados ficam nesta Planilha; a chave do Bling fica nas propriedades do script.
var FONTE = 'https://raw.githubusercontent.com/gastronomosculinaria/lista-material-eventos/main/vendas/';

function doGet(e) { carregar_(); return doGetApp_(e); }
// 1) Rode pelo editor depois de colar este código (pede as permissões e cria as abas e o gatilho).
function configurar() { carregar_(true); return configurarApp_(); }
// Chamada pelo gatilho a cada 10 minutos: busca pedidos novos no Bling.
function sincronizar() { carregar_(); return sincronizarApp_(); }
// Rode pelo editor se quiser puxar a versão nova do app na hora.
function atualizarAgora() { carregar_(true); return 'App atualizado.'; }

function carregar_(forcar) {
  if (typeof doGetApp_ === 'function' && !forcar) return;
  var cache = CacheService.getScriptCache();
  var js = cache.get('vendas_js');
  if (forcar || !cache.get('vendas_ok') || !js) {
    try {
      var r = UrlFetchApp.fetch(FONTE + 'app.js?t=' + Date.now(), { muteHttpExceptions: true });
      if (r.getResponseCode() === 200) {
        js = r.getContentText('UTF-8');
        try { cache.put('vendas_js', js, 21600); } catch (e) {}
        cache.put('vendas_ok', '1', 300);
        guardarCopia_(js);
      }
    } catch (e) {}
  }
  if (!js) js = lerCopia_();
  if (!js) throw new Error('Não consegui baixar o app do GitHub. Tente de novo em alguns minutos.');
  (0, eval)(js);
}

// Cópia de segurança nas propriedades do script, para o app funcionar mesmo se o GitHub cair.
function guardarCopia_(js) {
  var props = PropertiesService.getScriptProperties();
  var assin = String(js.length) + ':' + js.slice(-64);
  if (props.getProperty('copia_assin') === assin) return;
  var partes = {}, n = 0;
  for (var i = 0; i < js.length; i += 8000) partes['copia_' + (n++)] = js.slice(i, i + 8000);
  partes.copia_n = String(n); partes.copia_assin = assin;
  props.setProperties(partes, false);
}
function lerCopia_() {
  var props = PropertiesService.getScriptProperties(), n = +(props.getProperty('copia_n') || 0), s = '';
  for (var i = 0; i < n; i++) s += props.getProperty('copia_' + i) || '';
  return s;
}

// Nunca é executada: só lista os serviços que o app usa, para o Google pedir as permissões certas.
function permissoes_() {
  SpreadsheetApp.getActiveSpreadsheet(); ScriptApp.newTrigger('x'); LockService.getScriptLock();
  UrlFetchApp.fetch(FONTE); HtmlService.createHtmlOutput('');
}
