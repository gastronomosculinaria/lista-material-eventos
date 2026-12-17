// Quituteria: Painel de Vendas — servidor (Google Apps Script).
// Os dados ficam na Planilha onde o carregador foi colado. Os pedidos vêm direto da API v3 do Bling.
// Este arquivo é baixado do GitHub pelo carregador (vendas/carregador.gs); não cole ele no Apps Script.

var VENDAS_PAGES = 'https://gastronomosculinaria.github.io/lista-material-eventos/vendas/';
var VENDAS_INICIO_PADRAO = '2026-01-01';
var BLING_API = 'https://api.bling.com.br/Api/v3';
var BLING_OAUTH = 'https://www.bling.com.br/Api/v3/oauth/';
var TABELAS_V = {
  pedidos: ['id', 'data', 'numero', 'conf', 'json'],
  pessoas: ['id', 'nome', 'senha_hash', 'master', 'ativo', 'criado_em'],
  sessoes: ['token_hash', 'pessoa_id', 'expira'],
  config: ['id', 'valor'],
  log: ['quando', 'quem', 'acao']
};
var FISCAL_V = { 1: 'Dinheiro', 2: 'Cheque', 3: 'Cartão de crédito', 4: 'Cartão de débito', 5: 'Crédito loja', 10: 'Vale alimentação',
  11: 'Vale refeição', 12: 'Vale presente', 13: 'Vale combustível', 15: 'Boleto', 16: 'Depósito', 17: 'PIX', 18: 'Transferência',
  19: 'Cashback', 20: 'PIX', 90: 'Sem pagamento', 99: 'Outros' };
var NOTA_OK_V = [5, 6, 7];
var GRUPOS_V = ['Congelados', 'Cafeteria', 'Eventos / por unidade', 'Brasil Tropical', 'A classificar'];

// ---------- entrada ----------
function doGetApp_(e) {
  var q = (e && e.parameter) || {};
  if (q.acao) return respostaJson_(apiApp_(q.acao, lerPayload_(q.p)));
  if (q.code || q.error) return paginaOauth_(q);
  return HtmlService.createHtmlOutput('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<body style="font-family:sans-serif;text-align:center;padding:40px 20px;background:#fffaf3;color:#2a1a12">' +
    '<h1 style="font-size:22px">Quituteria: Painel de Vendas</h1><p><a href="' + VENDAS_PAGES + '" target="_top" ' +
    'style="display:inline-block;background:#3b2116;color:#fff;padding:14px 24px;border-radius:12px;text-decoration:none;font-weight:600">Abrir o app</a></p>' +
    '<script>try{window.top.location.href=' + JSON.stringify(VENDAS_PAGES) + '}catch(e){}</script></body>')
    .setTitle('Quituteria: Painel de Vendas').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function lerPayload_(p) { try { return JSON.parse(p || '{}'); } catch (e) { return {}; } }
function respostaJson_(r) { return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON); }

// Rode pelo editor uma vez: cria as abas e o gatilho que busca pedidos no Bling a cada 10 minutos.
function configurarApp_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TABELAS_V).forEach(function (t) { abaV_(ss, t); });
  var ja = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'sincronizar'; });
  if (!ja) ScriptApp.newTrigger('sincronizar').timeBased().everyMinutes(10).create();
  var p = PropertiesService.getScriptProperties();
  var falta = [];
  if (!p.getProperty('BLING_CLIENT_ID')) falta.push('BLING_CLIENT_ID');
  if (!p.getProperty('BLING_CLIENT_SECRET')) falta.push('BLING_CLIENT_SECRET');
  return 'Abas e gatilho prontos. ' + (falta.length ? 'Ainda faltam as propriedades do script: ' + falta.join(' e ') + '. ' : '') +
    'Agora publique: Implantar > Nova implantação > App da Web (Executar como: eu; Quem pode acessar: Qualquer pessoa).';
}

// Chamado pelo gatilho de tempo (função sincronizar do carregador).
function sincronizarApp_() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('BLING_REFRESH')) return 'Bling ainda não conectado.';
  // de madrugada (0h às 6h) não busca, para poupar a cota diária do Google
  var h = +Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'H');
  if (h < 6 && !p.getProperty('SYNC_INICIAL_PENDENTE')) return 'Madrugada: sem busca.';
  var r = sincronizarLote_(270000, 'automático');
  return JSON.stringify(r);
}

// ---------- API ----------
var ABERTAS_V = { estado: 1, login: 1, primeiroAcesso: 1 };
function apiApp_(acao, p) {
  try {
    p = p || {};
    var db = dbV_();
    var s = null;
    if (!ABERTAS_V[acao]) {
      s = sessao_(db, p.token);
      if (!s) return { ok: false, erro: 'Sessão expirada. Entre de novo.', sair: true };
    }
    var fn = ACOES_V[acao];
    if (!fn) throw new Error('Ação desconhecida.');
    return { ok: true, data: fn(db, p, s) };
  } catch (e) {
    return { ok: false, erro: e && e.message ? e.message : String(e) };
  }
}
function exigeMaster_(s) { if (!s || !s.master) throw new Error('Só o Master pode fazer isso.'); }

var ACOES_V = {
  estado: function (db) { return { temMaster: db.all('pessoas').some(function (x) { return x.master === 'sim'; }) }; },

  primeiroAcesso: function (db, p) {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      db.esquecer('pessoas');
      if (db.all('pessoas').some(function (x) { return x.master === 'sim'; })) throw new Error('O Master já foi criado. Entre com a senha.');
      var nome = txt_(p.nome, 60) || 'Master', senha = txt_(p.senha, 100);
      if (senha.length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
      var pes = { id: uid_(), nome: nome, senha_hash: hashV_(senha), master: 'sim', ativo: 'sim', criado_em: agoraV_() };
      db.insert('pessoas', pes);
      logV_(db, nome, 'Criou o acesso Master');
      return novaSessao_(db, pes);
    } finally { lock.releaseLock(); }
  },

  login: function (db, p) {
    var cache = CacheService.getScriptCache(), erros = +(cache.get('login_erros') || 0);
    if (erros >= 12) throw new Error('Muitas tentativas erradas. Espere 10 minutos.');
    var senha = txt_(p.senha, 100);
    if (!senha) throw new Error('Digite a senha.');
    var h = hashV_(senha);
    var pes = db.all('pessoas').filter(function (x) { return x.ativo === 'sim' && x.senha_hash === h; })[0];
    if (!pes) { cache.put('login_erros', String(erros + 1), 600); throw new Error('Senha incorreta.'); }
    return novaSessao_(db, pes);
  },

  sair: function (db, p) {
    var h = hashV_('sessao:' + p.token);
    db.removeWhere('sessoes', function (x) { return x.token_hash === h; });
    return true;
  },

  carregar: function (db, p, s) {
    var cfg = configV_(db);
    var versao = cfg.versao || '0';
    var out = { sessao: { nome: s.nome, master: s.master }, versao: versao };
    if (s.master) {
      out.pessoas = db.all('pessoas').map(function (x) { return { id: x.id, nome: x.nome, master: x.master === 'sim', ativo: x.ativo === 'sim' }; });
      out.bling = statusBling_();
    }
    if (p.versao && p.versao === versao) { out.igual = true; return out; }
    out.pedidos = db.all('pedidos').map(function (x) { try { return JSON.parse(x.json); } catch (e) { return null; } }).filter(Boolean);
    out.formas = jsonV_(cfg.formas, {});
    out.cats = jsonV_(cfg.cats, {});
    out.inicio = cfg.inicio || VENDAS_INICIO_PADRAO;
    out.ultima = cfg.ultima || '';
    out.erroSync = cfg.erro_sync || '';
    return out;
  },

  sincronizar: function (db, p, s) {
    if (!PropertiesService.getScriptProperties().getProperty('BLING_REFRESH')) throw new Error('O Bling ainda não foi conectado. O Master conecta em "Equipe e Bling".');
    return sincronizarLote_(40000, s.nome, !!p.tudo && s.master);
  },

  salvarGrupo: function (db, p, s) {
    exigeMaster_(s);
    var k = txt_(p.key, 80), g = txt_(p.grupo, 40);
    if (!k || GRUPOS_V.indexOf(g) < 0) throw new Error('Grupo inválido.');
    var cats = jsonV_(configV_(db).cats, {}); cats[k] = g;
    setConfigV_(db, 'cats', JSON.stringify(cats)); tocarVersao_(db);
    return true;
  },

  salvarInicio: function (db, p, s) {
    exigeMaster_(s);
    var v = txt_(p.inicio, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error('Data inválida.');
    setConfigV_(db, 'inicio', v); tocarVersao_(db);
    logV_(db, s.nome, 'Mudou o início do período para ' + v);
    return true;
  },

  salvarPessoa: function (db, p, s) {
    exigeMaster_(s);
    var nome = txt_(p.nome, 60), senha = txt_(p.senha, 100);
    if (!nome) throw new Error('Digite o nome.');
    var todas = db.all('pessoas');
    if (senha) {
      if (senha.length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
      var h = hashV_(senha);
      if (todas.some(function (x) { return x.senha_hash === h && x.id !== p.id; })) throw new Error('Essa senha já é de outra pessoa. Escolha outra.');
    }
    var master = p.master ? 'sim' : 'nao', ativo = p.ativo === false ? 'nao' : 'sim';
    if (p.id) {
      var x = todas.filter(function (y) { return y.id === p.id; })[0];
      if (!x) throw new Error('Pessoa não encontrada.');
      if (x.id === s.id && (master !== 'sim' || ativo !== 'sim')) throw new Error('Você não pode tirar o seu próprio acesso Master.');
      var patch = { nome: nome, master: master, ativo: ativo };
      if (senha) patch.senha_hash = hashV_(senha);
      db.update('pessoas', x.id, patch);
      if (ativo !== 'sim' || senha) db.removeWhere('sessoes', function (z) { return z.pessoa_id === x.id; });
      logV_(db, s.nome, 'Alterou ' + nome + ' (master: ' + master + ', ativo: ' + ativo + (senha ? ', senha trocada' : '') + ')');
    } else {
      if (!senha) throw new Error('Defina uma senha para a pessoa.');
      db.insert('pessoas', { id: uid_(), nome: nome, senha_hash: hashV_(senha), master: master, ativo: 'sim', criado_em: agoraV_() });
      logV_(db, s.nome, 'Cadastrou ' + nome + ' (master: ' + master + ')');
    }
    return true;
  },

  blingConectar: function (db, p, s) {
    exigeMaster_(s);
    var pr = PropertiesService.getScriptProperties();
    var id = pr.getProperty('BLING_CLIENT_ID');
    if (!id || !pr.getProperty('BLING_CLIENT_SECRET')) throw new Error('Faltam o Client ID e o Client Secret do aplicativo do Bling nas propriedades do script.');
    var state = Utilities.getUuid().replace(/-/g, '');
    pr.setProperty('BLING_STATE', state);
    return { url: BLING_OAUTH + 'authorize?response_type=code&client_id=' + encodeURIComponent(id) + '&state=' + state, retorno: urlApp_() };
  }
};

// ---------- sessões e pessoas ----------
function novaSessao_(db, pes) {
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  var exp = new Date(Date.now() + 90 * 86400000).toISOString();
  var agora = new Date().toISOString();
  db.removeWhere('sessoes', function (x) { return x.expira < agora; });
  db.insert('sessoes', { token_hash: hashV_('sessao:' + token), pessoa_id: pes.id, expira: exp });
  logV_(db, pes.nome, 'Entrou');
  return { token: token, nome: pes.nome, master: pes.master === 'sim' };
}
function sessao_(db, token) {
  if (!token) return null;
  var h = hashV_('sessao:' + token), agora = new Date().toISOString();
  var se = db.all('sessoes').filter(function (x) { return x.token_hash === h && x.expira > agora; })[0];
  if (!se) return null;
  var pes = db.all('pessoas').filter(function (x) { return x.id === se.pessoa_id && x.ativo === 'sim'; })[0];
  return pes ? { id: pes.id, nome: pes.nome, master: pes.master === 'sim' } : null;
}

// ---------- Bling: conexão ----------
function urlApp_() { try { return ScriptApp.getService().getUrl(); } catch (e) { return ''; } }
function statusBling_() {
  var pr = PropertiesService.getScriptProperties();
  return { credenciais: !!(pr.getProperty('BLING_CLIENT_ID') && pr.getProperty('BLING_CLIENT_SECRET')),
    conectado: !!pr.getProperty('BLING_REFRESH'), conectadoEm: pr.getProperty('BLING_CONECTADO_EM') || '', retorno: urlApp_() };
}
function paginaOauth_(q) {
  var msg, ok = false;
  try {
    var pr = PropertiesService.getScriptProperties();
    if (q.error) throw new Error('O Bling não autorizou (' + q.error + ').');
    if (!q.state || q.state !== pr.getProperty('BLING_STATE')) throw new Error('Link de autorização antigo. Volte ao app e clique de novo em "Conectar ao Bling".');
    var t = tokenPost_({ grant_type: 'authorization_code', code: q.code });
    guardarToken_(t);
    pr.deleteProperty('BLING_STATE');
    pr.setProperty('BLING_CONECTADO_EM', new Date().toISOString());
    msg = 'Bling conectado. Pode fechar esta aba e voltar ao app: os pedidos começam a chegar em instantes.'; ok = true;
  } catch (e) { msg = e.message || String(e); }
  return HtmlService.createHtmlOutput('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<body style="font-family:sans-serif;text-align:center;padding:40px 20px;background:#fffaf3;color:#2a1a12"><h1 style="font-size:22px">' +
    (ok ? 'Pronto!' : 'Não deu certo') + '</h1><p>' + escV_(msg) + '</p><p><a href="' + VENDAS_PAGES + '" target="_top">Abrir o app</a></p></body>')
    .setTitle('Conexão com o Bling');
}
function tokenPost_(payload) {
  var pr = PropertiesService.getScriptProperties();
  var id = pr.getProperty('BLING_CLIENT_ID'), sec = pr.getProperty('BLING_CLIENT_SECRET');
  var r = UrlFetchApp.fetch(BLING_OAUTH + 'token', { method: 'post', payload: payload, muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(id + ':' + sec), Accept: '1.0', 'enable-jwt': '1' } });
  var c = r.getResponseCode(), b = {};
  try { b = JSON.parse(r.getContentText()); } catch (e) {}
  if (c >= 300 || !b.access_token) {
    var d = b.error && (b.error.description || b.error.message || b.error_description || b.error.type) || b.error_description || ('código ' + c);
    throw new Error('O Bling recusou a conexão: ' + d);
  }
  return b;
}
function guardarToken_(t) {
  var pr = PropertiesService.getScriptProperties();
  var props = { BLING_ACCESS: t.access_token, BLING_EXP: String(Date.now() + (+t.expires_in || 21600) * 1000) };
  if (t.refresh_token) props.BLING_REFRESH = t.refresh_token;
  pr.setProperties(props);
}
function tokenBling_(forcar) {
  var pr = PropertiesService.getScriptProperties();
  var acc = pr.getProperty('BLING_ACCESS'), exp = +(pr.getProperty('BLING_EXP') || 0);
  if (!forcar && acc && exp > Date.now() + 120000) return acc;
  var rt = pr.getProperty('BLING_REFRESH');
  if (!rt) throw new Error('O Bling não está conectado.');
  try { guardarToken_(tokenPost_({ grant_type: 'refresh_token', refresh_token: rt })); }
  catch (e) {
    // refresh token vencido ou revogado: precisa conectar de novo
    if (/invalid_grant|inválid|invalid/i.test(e.message)) { pr.deleteProperty('BLING_REFRESH'); pr.deleteProperty('BLING_ACCESS'); throw new Error('A conexão com o Bling expirou. O Master precisa clicar em "Conectar ao Bling" de novo.'); }
    throw e;
  }
  return pr.getProperty('BLING_ACCESS');
}
var ultimaChamada_ = 0;
function bling_(caminho, params) {
  var qs = Object.keys(params || {}).filter(function (k) { return params[k] !== '' && params[k] != null; })
    .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
  var url = BLING_API + caminho + (qs ? '?' + qs : '');
  var renovou = false;
  for (var t = 0; t < 5; t++) {
    var espera = 350 - (Date.now() - ultimaChamada_); if (espera > 0) Utilities.sleep(espera); // limite do Bling: 3 por segundo
    ultimaChamada_ = Date.now();
    var r;
    try { r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + tokenBling_(), Accept: 'application/json', 'enable-jwt': '1' } }); }
    catch (e) { Utilities.sleep(1500); continue; }
    var c = r.getResponseCode();
    if (c === 200) return JSON.parse(r.getContentText());
    if (c === 404) return null;
    if (c === 401 && !renovou) { tokenBling_(true); renovou = true; continue; }
    if (c === 429 || c >= 500) { Utilities.sleep(1500 + t * 1000); continue; }
    var b = r.getContentText().slice(0, 300);
    throw new Error('Bling respondeu ' + c + ' em ' + caminho + ': ' + b);
  }
  throw new Error('O Bling não respondeu (' + caminho + '). Tento de novo na próxima atualização.');
}
function listarTodos_(caminho, params) {
  var out = [];
  for (var pg = 1; pg <= 300; pg++) {
    var p = {}; Object.keys(params).forEach(function (k) { p[k] = params[k]; }); p.pagina = pg; p.limite = 100;
    var r = bling_(caminho, p);
    var d = (r && r.data) || [];
    out = out.concat(d);
    if (d.length < 100) break;
  }
  return out;
}

// ---------- sincronização ----------
function padV_(n) { return ('0' + n).slice(-2); }
function hojeV_() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd'); }
function addDiasV_(s, n) { var d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function mesesV_(ini, fim) {
  var out = [], y = +ini.slice(0, 4), m = +ini.slice(5, 7), fy = +fim.slice(0, 4), fm = +fim.slice(5, 7);
  while (y < fy || (y === fy && m <= fm)) {
    var a = y + '-' + padV_(m) + '-01', last = new Date(Date.UTC(y, m, 0)).getUTCDate(), b = y + '-' + padV_(m) + '-' + padV_(last);
    if (b > fim) b = fim;
    out.push([a < ini ? ini : a, b, y + '-' + padV_(m)]);
    m++; if (m > 12) { m = 1; y++; }
  }
  return out;
}

function sincronizarLote_(limiteMs, quem, tudo) {
  var t0 = Date.now();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return { ocupado: true, pendente: true, lidos: 0, msg: 'Outra atualização já está rodando.' };
  var db = dbV_();
  try {
    var cfg = configV_(db);
    var ini = cfg.inicio || VENDAS_INICIO_PADRAO, fim = hojeV_();
    var feitos = jsonV_(cfg.sync_meses, {});
    if (tudo) { feitos = {}; setConfigV_(db, 'refazer', 'sim'); }
    var refazer = tudo || cfg.refazer === 'sim';
    var formas = jsonV_(cfg.formas, {});
    if (!cfg.formas_em || cfg.formas_em < addDiasV_(fim, -1)) {
      try { formas = carregarFormas_(formas, ini, fim); setConfigV_(db, 'formas', JSON.stringify(formas)); setConfigV_(db, 'formas_em', fim); } catch (e) {}
    }
    var pedidos = {};
    db.all('pedidos').forEach(function (x) { try { pedidos[x.id] = JSON.parse(x.json); } catch (e) {} });
    var curYm = fim.slice(0, 7), prevYm = addDiasV_(fim.slice(0, 7) + '-01', -1).slice(0, 7);
    var lista = mesesV_(ini, fim).filter(function (m) { return m[2] === curYm || m[2] === prevYm || !feitos[m[2]]; });
    // meses ainda não buscados primeiro, do mais novo para o mais antigo; depois o mês atual e o anterior
    var novosMeses = lista.filter(function (m) { return !feitos[m[2]]; }).reverse(), conferir = lista.filter(function (m) { return feitos[m[2]]; });
    lista = conferir.concat(novosMeses);
    var lidos = 0, pendente = false, mudou = false, faltam = 0;
    for (var mi = 0; mi < lista.length; mi++) {
      if (Date.now() - t0 > limiteMs) { pendente = true; break; }
      var a = lista[mi][0], b = lista[mi][1], ym = lista[mi][2];
      var lst = listarTodos_('/pedidos/vendas', { dataInicial: a, dataFinal: b });
      var ids = {};
      lst.forEach(function (o) { ids[String(o.id)] = 1; });
      var need = lst.filter(function (o) {
        var c = pedidos[String(o.id)];
        return refazer && !feitos[ym] || !c || !c.conf || c.conf === 'pendente' || c.conf === 'nota_invalida' ||
          c.sit !== (o.situacao && o.situacao.id) || Math.abs(c.total - (+o.total || 0)) > 0.001;
      });
      var completo = true;
      if (need.length) {
        var horaMap = mapasNotas_(a, b);
        for (var i = 0; i < need.length; i++) {
          if (Date.now() - t0 > limiteMs) { completo = false; pendente = true; faltam += need.length - i; break; }
          var d = bling_('/pedidos/vendas/' + need[i].id, {});
          if (!d) continue;
          var doc = montarPedido_(d.data || d, horaMap, formas);
          var old = pedidos[String(doc.id)];
          if (!doc.hora && old && old.hora) doc.hora = old.hora;
          pedidos[String(doc.id)] = doc; lidos++; mudou = true;
        }
      }
      // pedidos excluídos no Bling
      Object.keys(pedidos).forEach(function (id) { var o = pedidos[id]; if (o.data >= a && o.data <= b && !ids[id]) { delete pedidos[id]; mudou = true; } });
      if (completo) feitos[ym] = { at: new Date().toISOString(), pedidos: lst.length };
      else break;
    }
    var mesesFaltando = mesesV_(ini, fim).filter(function (m) { return !feitos[m[2]]; }).length;
    if (mesesFaltando) pendente = true;
    if (!pendente && refazer) setConfigV_(db, 'refazer', '');
    var pr = PropertiesService.getScriptProperties();
    if (mesesFaltando) pr.setProperty('SYNC_INICIAL_PENDENTE', '1'); else pr.deleteProperty('SYNC_INICIAL_PENDENTE');
    if (mudou) gravarPedidos_(db, pedidos);
    setConfigV_(db, 'sync_meses', JSON.stringify(feitos));
    setConfigV_(db, 'ultima', new Date().toISOString());
    setConfigV_(db, 'erro_sync', '');
    tocarVersao_(db);
    return { pendente: pendente, lidos: lidos, faltam: faltam, mesesFaltando: mesesFaltando, total: Object.keys(pedidos).length };
  } catch (e) {
    try { setConfigV_(db, 'erro_sync', (e && e.message) || String(e)); tocarVersao_(db); } catch (x) {}
    throw e;
  } finally { lock.releaseLock(); }
}

function carregarFormas_(formas, ini, fim) {
  var novo = {}, achou = false;
  try {
    var fs = listarTodos_('/formas-pagamentos', {});
    fs.forEach(function (f) {
      var tp = f.tipoPagamento != null ? f.tipoPagamento : f.codigoFiscal;
      var nome = FISCAL_V[+tp] || f.descricao || f.nome;
      if (f.id && nome) { novo[f.id] = nome; achou = true; }
    });
  } catch (e) {}
  if (!achou) {
    var cs = listarTodos_('/contas/receber', { dataInicial: addDiasV_(fim, -60), dataFinal: fim, tipoFiltroData: 'E' });
    cs.forEach(function (c) { var f = c.formaPagamento; if (f && f.id && !formas[f.id] && !novo[f.id]) novo[f.id] = FISCAL_V[f.codigoFiscal] || ('Forma ' + f.id); });
  }
  Object.keys(novo).forEach(function (k) { formas[k] = novo[k]; });
  return formas;
}

function mapasNotas_(ini, fim) {
  var horaMap = {}, ok = 0;
  var hj = hojeV_(), fimNotas = addDiasV_(fim, 40); if (fimNotas > hj) fimNotas = hj;
  [['/nfce', 'NFC-e', {}], ['/nfe', 'NF-e', { tipo: 1 }]].forEach(function (x) {
    try {
      var p = { dataEmissaoInicial: ini + ' 00:00:00', dataEmissaoFinal: fimNotas + ' 23:59:59' };
      Object.keys(x[2]).forEach(function (k) { p[k] = x[2][k]; });
      listarTodos_(x[0], p).forEach(function (n) {
        if (NOTA_OK_V.indexOf(+n.situacao) >= 0 && n.dataEmissao)
          horaMap[n.id] = { tipo: x[1], num: String(n.numero || ''), data: n.dataEmissao.slice(0, 10), hora: n.dataEmissao.slice(11, 16) };
      });
      ok++;
    } catch (e) {}
  });
  horaMap.__ok = ok;
  return horaMap;
}

function prevDeObs_(obs, dataPed) {
  if (!obs) return { d: '', h: '' };
  var linhas = obs.split(/\n+/);
  var chave = linhas.filter(function (l) { return /entreg|retir|buscar|hor[aá]|agend/i.test(l); }).join(' ');
  var srcs = chave ? [chave, obs] : [obs];
  var d = '', h = '';
  for (var i = 0; i < srcs.length; i++) {
    var s = srcs[i];
    if (!d) {
      var m = s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
      if (m) {
        var dd = +m[1], mm = +m[2];
        if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12) {
          var y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : +dataPed.slice(0, 4);
          if (!m[3] && mm < +dataPed.slice(5, 7) - 1) y++;
          d = y + '-' + padV_(mm) + '-' + padV_(dd);
        }
      }
    }
    if (!h) {
      var m2 = s.match(/\b([01]?\d|2[0-3])\s*(?:h|:)\s*([0-5]\d)?\s*(?:h|hs|min)?\b/i) || s.match(/\b([01]?\d|2[0-3])\s*(?:hs|horas)\b/i);
      if (m2 && !/\d\/\s*$/.test(s.slice(0, m2.index))) h = padV_(m2[1]) + ':' + (m2[2] || '00');
    }
    if (d && h) break;
  }
  return { d: d, h: h };
}

function montarPedido_(o, horaMap, formas) {
  var obs = ((o.observacoes || '') + (o.observacoesInternas ? '\n' + o.observacoesInternas : '')).trim();
  var frete = +(o.transporte && o.transporte.frete) || 0;
  var end = o.transporte && o.transporte.etiqueta && o.transporte.etiqueta.endereco;
  var tipo = 'Loja';
  if (/retir|buscar/i.test(obs)) tipo = 'Retirada';
  else if (frete > 0 || /entreg/i.test(obs) || end) tipo = 'Entrega';
  var pv = prevDeObs_(obs, o.data);
  var prevData = pv.d;
  if (!prevData && o.dataPrevista && o.dataPrevista !== '0000-00-00' && tipo !== 'Loja') prevData = o.dataPrevista;
  var nf = o.notaFiscal && o.notaFiscal.id;
  var pags = [];
  (o.parcelas || []).forEach(function (p) { var f = p.formaPagamento && p.formaPagamento.id; if (f && pags.indexOf(f) < 0) pags.push(f); });
  var nt = nf ? horaMap[nf] : null;
  var sit = o.situacao && o.situacao.id;
  var soDinheiro = pags.length > 0 && pags.every(function (f) { return formas[f] === 'Dinheiro'; });
  var conf = 'pendente';
  if (sit === 12) conf = 'cancelado';
  else if (nt) conf = 'nota';
  else if (soDinheiro) conf = 'dinheiro';
  else if (nf && horaMap.__ok === 2) conf = 'nota_invalida';
  return {
    id: o.id, numero: o.numero, data: o.data, hora: (nt && nt.data === o.data) ? nt.hora : '', sit: sit, conf: conf,
    notaTipo: nt ? nt.tipo : '', notaNum: nt ? nt.num : '', notaData: nt ? nt.data : '', notaHora: nt ? nt.hora : '',
    total: +o.total || 0, totalProdutos: +o.totalProdutos || 0, frete: frete,
    cliente: (o.contato && o.contato.nome) || '', tipo: tipo, prevData: tipo === 'Loja' ? '' : prevData, prevHora: tipo === 'Loja' ? '' : pv.h,
    formas: pags, obs: obs.slice(0, 600), nota: nf || 0,
    itens: (o.itens || []).map(function (i) { return { p: (i.descricao || '').trim(), pid: (i.produto && i.produto.id) || 0, q: +i.quantidade || 0, u: i.unidade || '', v: +i.valor || 0, d: +i.desconto || 0 }; }),
    sync: new Date().toISOString()
  };
}

function gravarPedidos_(db, pedidos) {
  var cab = TABELAS_V.pedidos;
  var linhas = Object.keys(pedidos).map(function (id) { var o = pedidos[id]; return [String(o.id), o.data, String(o.numero), o.conf, JSON.stringify(o)]; });
  linhas.sort(function (a, b) { return a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0; });
  var sh = abaV_(SpreadsheetApp.getActiveSpreadsheet(), 'pedidos');
  var n = sh.getLastRow();
  if (n > 1) sh.getRange(2, 1, n - 1, cab.length).clearContent();
  if (linhas.length) { var rg = sh.getRange(2, 1, linhas.length, cab.length); rg.setNumberFormat('@'); rg.setValues(linhas); }
  db.esquecer('pedidos');
}

// ---------- planilha ----------
function abaV_(ss, nome) {
  var sh = ss.getSheetByName(nome), cab = TABELAS_V[nome];
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), cab.length).setNumberFormat('@');
  }
  return sh;
}
function dbV_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), cache = {};
  function ler(t) {
    if (cache[t]) return cache[t];
    var sh = abaV_(ss, t), cab = TABELAS_V[t], n = sh.getLastRow() - 1;
    var linhas = n > 0 ? sh.getRange(2, 1, n, cab.length).getValues() : [];
    cache[t] = linhas.map(function (r, i) { var o = { _linha: i + 2 }; cab.forEach(function (c, j) { o[c] = r[j] == null ? '' : String(r[j]); }); return o; })
      .filter(function (o) { return o[cab[0]]; });
    return cache[t];
  }
  function linhaDe(t, o) { return TABELAS_V[t].map(function (c) { return o[c] == null ? '' : String(o[c]); }); }
  return {
    all: ler,
    esquecer: function (t) { delete cache[t]; },
    insert: function (t, o) { abaV_(ss, t).appendRow(linhaDe(t, o)); delete cache[t]; },
    update: function (t, id, patch) {
      var o = ler(t).filter(function (x) { return x.id === id; })[0]; if (!o) return;
      Object.keys(patch).forEach(function (k) { o[k] = patch[k]; });
      abaV_(ss, t).getRange(o._linha, 1, 1, TABELAS_V[t].length).setValues([linhaDe(t, o)]);
    },
    removeWhere: function (t, fn) {
      var alvo = ler(t).filter(fn).map(function (o) { return o._linha; }).sort(function (a, b) { return b - a; });
      var sh = abaV_(ss, t); alvo.forEach(function (n) { sh.deleteRow(n); }); delete cache[t];
    }
  };
}
function configV_(db) { var o = {}; db.all('config').forEach(function (x) { o[x.id] = x.valor; }); return o; }
function setConfigV_(db, id, valor) {
  var x = db.all('config').filter(function (y) { return y.id === id; })[0];
  if (x) db.update('config', id, { valor: valor }); else db.insert('config', { id: id, valor: valor });
}
function tocarVersao_(db) { setConfigV_(db, 'versao', String(Date.now())); }
function logV_(db, quem, acao) { try { db.insert('log', { quando: agoraV_(), quem: quem, acao: acao }); } catch (e) {} }
function jsonV_(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }
function txt_(v, n) { return String(v == null ? '' : v).trim().slice(0, n); }
function uid_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 12); }
function agoraV_() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd HH:mm:ss'); }
function escV_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function hashV_(s) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'quituteria-vendas:' + s, Utilities.Charset.UTF_8);
  return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join('');
}
