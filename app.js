// Regras do app de inventário. O mesmo código roda no Google Apps Script
// (versão real, dados na Planilha) e no navegador (versão de demonstração).
var CORE = (function () {
  var CATEGORIAS = ['Copos', 'Taças de vidro', 'Taças de cristal', 'Bandejas', 'Pratos', 'Talheres',
    'Equipamentos', 'Gás', 'Utensílios', 'Outros'];
  var SENHA_MASTER_INICIAL = 'trocar123';
  var GRUPOS = ['Material', 'Caixa de secos', 'Caixa de talher', 'Caixa de limpeza', 'Bebidas'];
  // Grupos de consumo: se voltar menos, a justificativa é opcional (o que faltou foi consumido).
  var CONSUMO = ['Caixa de limpeza', 'Bebidas', 'Caixa de secos'];
  // Motivos padronizados quando volta menos do que saiu (ou na baixa avulsa).
  var MOTIVOS = ['Quebrou', 'Sumiu / extraviado', 'Danificado (precisa de conserto)', 'Ficou com o cliente', 'Contagem errada no buffet', 'Consumido', 'Outro'];
  var SUBGRUPOS = { Bebidas: ['Água', 'Refrigerantes', 'Cerveja', 'Sucos', 'Matte', 'Matte Zero', 'Matte Limão', 'Café', 'Chá', 'Leite'] };
  // Itens incluídos automaticamente uma única vez (pedidos pelo usuário).
  var PACOTES = [
    { id: 'bebidas-agua-2026-11-07', grupo: 'Bebidas', subgrupo: 'Água', itens: ['Galão de água 20 l', 'Água mineral sem gás (lata)',
      'Água mineral com gás (lata)', 'Água mineral sem gás (1,5 l)', 'Água mineral com gás (1,5 l)', 'Água mineral sem gás (500 ml)',
      'Água mineral com gás (500 ml)', 'Água mineral sem gás (em caixa)'] },
    { id: 'bebidas-cerveja-2026-11-07', grupo: 'Bebidas', subgrupo: 'Cerveja', itens: ['Cerveja Heineken', 'Cerveja Antarctica',
      'Cerveja Brahma', 'Cerveja Original', 'Cerveja Spaten', 'Cerveja Amstel', 'Cerveja Zero (sem álcool)'] },
    { id: 'bebidas-sucos-2026-11-07', grupo: 'Bebidas', subgrupo: 'Sucos', itens: ['Suco de uva', 'Suco de morango', 'Suco de laranja',
      'Suco de abacaxi com hortelã'] },
    // Listas das planilhas da equipe (Material para evento, Material de Cozinha, Lista Jessica)
    { id: "planilha-material-2026-11-07", grupo: "Material", subgrupo: "", itens: ["Abacaxi de cristal", "Altura de bandeja cobre", "Altura de bandeja madeira", "Altura de bandeja prata", "Avental", "Bandeja de prata retangular com alça", "Bandeja de prata renda bordada", "Bandeja de prata renda caracol", "Bandeja de ardosia", "Bandeja de bambu", "Bandeja de barro", "Bandeja de cobre", "Bandeja de cristal com pé", "Bandeja de cristal sem pé", "Bandeja de espelho", "Bandeja de garçom preta", "Bandeja de inox", "Bandeja de louça branca", "Bandeja de louça verde", "Bandeja de madeira", "Bandeja de madeira com vidro", "Bandeja de madeira preta", "Bandeja de melamina", "Bandeja de palha", "Bandeja de pedra sabão G", "Bandeja de pedra sabão M", "Bandeja de pedra sabão P", "Bandeja de porcelana", "Bandeja de prata", "Bandeja de prata com alça de latão", "Bandeja de prata concha oval", "Bandeja de prata oval com alça", "Bandeja de prata quiche", "Bandeja de prata rebda", "Bandeja de prata terrine com madeira", "Bandeja de prato com espelho", "Bandeja de vidro colorida", "Bandeja de vidro P", "Bandeja de vidro preta", "Bandeja de vidro redonda", "Bandeja de vime", "Bandeja infantil", "Bool de barro", "Bool de cristal G", "Garfinho de mini comidinha", "Garfo de mesa", "Garfo de peixe", "Garfo de serviço", "Garfo de sobremesa", "Garfo prata", "Garfos de petisco prata", "Garrafa de café", "Gravatas", "Jarra de cristal", "Lenço", "Malheira triangular prata", "Mini garfo", "Mini jarra de cristal", "Mini pratos", "Molheira de cobre com pé", "Paejeira com pé de cobre", "Panela bordada prata", "Panela de barro G", "Panela de barro M", "Panela de barro P", "Panela de cobre com pé", "Panela de pedra sabão G", "Panela de pedra sabão M", "Panela de pedra sabão P", "Panelinha de cobre canapé", "Panelinha sem tampa prata", "Pegador de massa prata", "Pegador de salada prata", "Pegadores G", "Pegadores M", "Pegadores P", "Pranchão", "Prato de brunch", "Prato de massa", "Prato de mesa", "Prato de pão", "Prato de pedra sabão", "Prato de sobremesa", "Prato folha", "Prato quadrado", "Ramequinho azul", "Ramequinho canelado", "Ramequinho canoa", "Ramequinho concha", "Bool de cristal M", "Bool de cristal P", "Bool de louça", "Bool de pedra sabão G", "Bool de pedra sabão M", "Bool de pedra sabão P", "Bool de sobremesa vidro", "Bool para café", "Bool para molho", "Castiçal", "Castiçal duplo", "Cesta de palha", "Cestinha richaud prata", "Colher concha prata", "Colher de arroz", "Colher de café", "Colher de chá", "Colher de mesa", "Colher de prata arroz", "Colher de serviço", "Colher de sobremesa", "Colher de sopa", "Concha G prata", "Concha M prata", "Concha P prata", "Copinho de bolinha", "Copinho de cachaça", "Copinho de caldo", "Copo de whisky", "Copo tubo", "Copos de bar", "Copos tubinho", "Dolma", "Espatula de bolo", "Espatula de bolo prata", "Espatula M", "Espatula P", "Estante de madeira", "Faca de mesa", "Faca de peixe", "Faca de serviço", "Faca de sobremesa", "Frigideira de cobre canapé", "Garfinho 3 dentes", "Ramequinho de massa", "Ramequinho panelinha quadrada", "Ramequinho preto canapé", "Ramequinho quadrado canapé", "Ramequinho redondo canapé", "Ramequinho redondo comidinha", "Ramequinho tigela", "Richard barro", "Richard inox", "Richard pedra sabão", "Richard pirex", "Richard prata", "Richaud chapa com alça bordada", "Richaud chapa liza 2 fogareiro", "Richaud panela prata com madeira", "Saladeira prata", "Saladeira prata com alcça de madeira", "Salva com alçca prata", "Salva M prata", "Salva oitavada prata", "Salva P prata", "Samovar", "Suqueira G", "Suqueira P", "Taça de água", "Taça de cerveja", "Taça de espumante", "Taça de margarita", "Taça de martini", "Taça de martini P", "Taça de vinho branco", "Taça de vinho tinto", "Tacinha de licor", "Talher de peixe prata( par)", "Travessa de barro G", "Travessa de barro M", "Travessa de barro P", "Travessa de pedra sabão M", "Travessa de pedra sabão P", "Tronco com pé", "Tronco de madeira", "Xicara de café", "Xicara de chá"] },
    { id: "planilha-cozinha-2026-11-07", grupo: "Material", subgrupo: "Cozinha", itens: ["Butijão de gás", "Caixa branca", "Caixa preta G", "Caixa preta M", "Caixa preta P", "Caixa térmica azul", "Carrinho", "Chapa", "Cooler", "Estufa", "Fogareiro", "Forno", "Fritadeira", "Galão de água", "Grade vasada", "Isopor", "Lixeira", "Microondas", "Mini caixa preta", "Pá", "Paletes", "Rodo", "Tina", "Vassoura", "Bandeja de apoio", "Caixa de limpeza", "Caixa de secos", "Caixa de talher", "Cesto de fritura", "Galão de suco", "Jarras de apoio", "Panela de cozinha", "Pano de limpeza", "Peneira", "Tabua de carne", "Tabuleiros", "Toalha de apoio"] },
    { id: "planilha-talher-2026-11-07", grupo: "Caixa de talher", subgrupo: "", itens: ["Colheres grandes", "Espátulas", "Saco de confeiteiro", "Bico de confeiteiro", "Ralador", "Peneira", "Garfos pequenos", "Facas pequenas", "Colheres pequenas", "Pegadores"] },
    { id: "planilha-cafe-2026-11-07", grupo: "Caixa de secos", subgrupo: "Café", itens: ["Açúcar", "Adoçante liquido", "Adoçante sachê", "Grão de café decoração", "Chá - quando tiver mesa de chá e café"] },
    { id: "planilha-limpeza-2026-11-07", grupo: "Caixa de limpeza", subgrupo: "", itens: ["Plástico filme", "Perfex", "Pano de limpeza", "Papel toalha", "Saco de lixo", "Alcool", "Detergente", "Guardanapo", "Jarras de apoio", "Sabão em pasta", "Esponja", "Bombril", "Touca + Luva", "Palitos quando for stick", "Bombonas azuis"] }
  ];
  // Itens excluídos por engano que o usuário pediu de volta (uma vez).
  var RESTAURAR = [{ id: 'restaurar-abacaxi-2026-11-10', nome: 'Abacaxi de cristal', grupo: 'Material' }];
  function aplicarPacotes(db) {
    var feitos = json(getConfig(db, 'pacotes'), []), mudou = false;
    if (PACOTES.concat(RESTAURAR).every(function (pc) { return feitos.indexOf(pc.id) >= 0; })) return;
    if (db.travar) { db.travar(); if (db.esquecer) db.esquecer('config'); feitos = json(getConfig(db, 'pacotes'), []); }
    PACOTES.forEach(function (pc) {
      if (feitos.indexOf(pc.id) >= 0) return;
      var existentes = {};
      db.all('itens').forEach(function (i) { if (sim(i.ativo)) existentes[String(i.nome).trim().toLowerCase()] = true; });
      var novos = pc.itens.filter(function (n) { return !existentes[n.toLowerCase()]; }).map(function (n) {
        return { id: uid(), nome: n, categoria: pc.subgrupo || pc.grupo, descricao: '', foto: '', grupo: pc.grupo, subgrupo: pc.subgrupo, qtd_total: '0', ativo: 'sim', criado_em: agora() };
      });
      if (novos.length) {
        if (db.insertMany) db.insertMany('itens', novos); else novos.forEach(function (n) { db.insert('itens', n); });
        log(db, { nome: 'Sistema', telefone: '' }, 'Incluiu itens sugeridos', pc.grupo + (pc.subgrupo ? ' / ' + pc.subgrupo : '') + ': ' + novos.map(function (n) { return n.nome; }).join(', '));
      }
      feitos.push(pc.id); mudou = true;
    });
    RESTAURAR.forEach(function (r) {
      if (feitos.indexOf(r.id) >= 0) return;
      var mesmos = db.all('itens').filter(function (i) { return String(i.nome).trim().toLowerCase() === r.nome.toLowerCase(); });
      if (!mesmos.some(function (i) { return sim(i.ativo); })) {
        var ult = mesmos[mesmos.length - 1];
        if (ult) db.update('itens', ult.id, { ativo: 'sim' });
        else db.insert('itens', { id: uid(), nome: r.nome, categoria: r.grupo, descricao: '', foto: '', grupo: r.grupo, subgrupo: '', qtd_total: '0', ativo: 'sim', criado_em: agora() });
        log(db, { nome: 'Sistema', telefone: '' }, 'Devolveu item ao inventário', r.nome + ' (pedido da coordenação)');
      }
      feitos.push(r.id); mudou = true;
    });
    if (mudou) setConfig(db, 'pacotes', JSON.stringify(feitos));
  }
  function mapaSubgrupos(db, itens) {
    var m = {}, extra = json(getConfig(db, 'subgrupos'), {});
    Object.keys(SUBGRUPOS).forEach(function (g) { m[g] = SUBGRUPOS[g].slice(); });
    Object.keys(extra).forEach(function (g) { m[g] = m[g] || []; extra[g].forEach(function (x) { if (m[g].indexOf(x) < 0) m[g].push(x); }); });
    itens.forEach(function (i) { var g = grupoDe(i); if (i.subgrupo) { m[g] = m[g] || []; if (m[g].indexOf(i.subgrupo) < 0) m[g].push(i.subgrupo); } });
    return m;
  }
  function grupoDe(i) { return i.grupo || 'Material'; }
  function listaGrupos(db, itens) {
    var g = GRUPOS.slice();
    json(getConfig(db, 'grupos'), []).forEach(function (x) { if (g.indexOf(x) < 0) g.push(x); });
    itens.forEach(function (i) { var x = grupoDe(i); if (g.indexOf(x) < 0) g.push(x); });
    return g;
  }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function agora() { return new Date().toISOString(); }
  function num(v) { v = Number(String(v).replace(',', '.')); return isFinite(v) ? v : 0; }
  function digitos(s) { return String(s || '').replace(/\D/g, ''); }
  function sim(v) { return v === true || v === 'sim' || v === 'true'; }
  function falha(msg) { throw new Error(msg); }
  function texto(v, max) { return String(v == null ? '' : v).trim().slice(0, max || 500); }
  function porId(lista, id) { for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i]; return null; }
  function json(s, padrao) { try { return s ? JSON.parse(s) : padrao; } catch (e) { return padrao; } }

  function getConfig(db, chave) { var c = porId(db.all('config'), chave); return c ? c.valor : ''; }
  function setConfig(db, chave, valor) {
    if (porId(db.all('config'), chave)) db.update('config', chave, { valor: valor });
    else db.insert('config', { id: chave, valor: valor });
  }

  function sessao(db, token) {
    if (!token) return null;
    var s = porId(db.all('sessoes'), token);
    if (!s) return null;
    if (String(s.pessoa_id).indexOf('ev:') === 0) {
      var ev = porId(db.all('eventos'), s.pessoa_id.slice(3));
      if (!ev) return null;
      if (ev.status === 'concluido' && Date.now() - new Date(ev.concluido_em).getTime() > 3 * 86400000) return null;
      // Versão 28.6: quem tem o link do grupo abre a lista mesmo sem estar na equipe; bloqueado continua de fora
      var pq = naLista(ev, s.nome);
      if (bloqueadoNoLink(db, pq, s.nome, s.telefone)) return null;
      return { papel: 'prestador', evento_id: ev.id, nome: s.nome, telefone: s.telefone || '', coord: !!(pq && pq.coord), fora: !pq };
    }
    if (s.pessoa_id === 'master') return { papel: 'master', nome: 'Master', inventario: true, equipe: true, escala: true, estoque: true };
    var p = porId(db.all('pessoas'), s.pessoa_id);
    if (!p || !sim(p.ativo)) return null;
    if (sim(p.coordenador)) return { papel: 'master', nome: p.nome, id: p.id, inventario: true, equipe: true, escala: true, estoque: true };
    var est = p.estoque !== 'nao';
    // Estoquista: inventário geral, grupos, itens, separação, retorno e contagem (2026-11-10).
    // Coordenação da equipe (2026-11-10): cadastro da equipe e escala; lista de material só se o Master autorizar (separa).
    return { papel: est ? 'estoquista' : 'escala', nome: p.nome, id: p.id, inventario: est, equipe: true, escala: sim(p.escala), estoque: est, separa: est || sim(p.separa) };
  }

  function log(db, quem, acao, detalhe) {
    db.insert('log', {
      id: uid(), em: agora(), nome: texto(quem && quem.nome, 80), telefone: texto(quem && quem.telefone, 30),
      acao: acao, detalhe: texto(detalhe, 20000)
    });
  }

  // Quanto de cada item está comprometido em eventos ainda não concluídos (qualquer data).
  function reservas(db, exceto) {
    var ativos = {};
    db.all('eventos').forEach(function (e) { if (e.status !== 'concluido' && e.id !== exceto) ativos[e.id] = true; });
    var r = {};
    db.all('evento_itens').forEach(function (l) { if (ativos[l.evento_id]) r[l.item_id] = (r[l.item_id] || 0) + totalLinha(l); });
    return r;
  }
  // Evento de vários dias (mesma lista repetida): os dias da mesma série usam o MESMO material,
  // então dentro da série vale o maior número de cada item, e não a soma.
  function serieDe(e) { return e.serie || e.id; }
  function somarPorSerie(db, evs) {
    var porSerie = {}, nomes = {};
    db.all('evento_itens').forEach(function (l) {
      var y = evs[l.evento_id]; if (!y) return;
      var k = serieDe(y), m = porSerie[l.item_id] || (porSerie[l.item_id] = {});
      m[k] = Math.max(m[k] || 0, totalLinha(l));
      var n = nomes[l.item_id] || (nomes[l.item_id] = []); if (n.indexOf(y.nome) < 0) n.push(y.nome);
    });
    var r = {};
    Object.keys(porSerie).forEach(function (id) {
      var q = 0; Object.keys(porSerie[id]).forEach(function (k) { q += porSerie[id][k]; });
      r[id] = { qtd: q, eventos: nomes[id] };
    });
    return r;
  }
  // O que conflita com um evento: material que já saiu (em outro evento) ou que está separado
  // para outro evento na MESMA data. Outros dias do mesmo evento (mesma série) não contam.
  // Devolve { item_id: { qtd, eventos: [nomes] } }.
  function comprometido(db, ev) {
    var conf = {};
    db.all('eventos').forEach(function (y) {
      if (y.status === 'concluido' || (ev && y.id === ev.id)) return;
      // o primeiro dia da série pode ainda não ter a coluna serie preenchida (ela é o id dele): também não conta
      if (ev && ev.serie && (y.serie === ev.serie || y.id === ev.serie)) return;
      if (y.status === 'em_evento' || (ev && ev.data && y.data === ev.data)) conf[y.id] = y;
    });
    return somarPorSerie(db, conf);
  }
  // Material fora do depósito agora (eventos com saída confirmada).
  function foraDoDeposito(db) {
    var fora = {}, r = {}, c;
    db.all('eventos').forEach(function (e) { if (e.status === 'em_evento') fora[e.id] = e; });
    c = somarPorSerie(db, fora);
    Object.keys(c).forEach(function (id) { r[id] = c[id].qtd; });
    return r;
  }
  // Quanto foi para o evento: a lista fechada (qtd_saida) mais os extras enviados depois.
  function totalLinha(l) { return num(l.qtd_saida) + num(l.qtd_extra); }
  function dataCurta(d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? m[3] + '/' + m[2] : String(d || 'sem data'); }
  function nomeItem(it) { return it ? it.nome + (it.numero ? ' nº ' + it.numero : '') : ''; }
  // Lista de material do evento em ordem alfabética pelo nome do item (nº 2 antes de nº 10).
  function cmpTexto(x, y) {
    try { return String(x).localeCompare(String(y), 'pt', { numeric: true, sensitivity: 'base' }); }
    catch (e) { x = String(x).toLowerCase(); y = String(y).toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
  }
  function ordemItens(l) { return l.slice().sort(function (a, b) { return cmpTexto(a.item_nome, b.item_nome); }); }
  function confere(db, ev, linhas, itens) {
    var comp = comprometido(db, ev);
    linhas.forEach(function (l) {
      var it = porId(itens, l.item_id); if (!it) return;
      var total = num(it.qtd_total); if (total <= 0) return; // estoque não contado: sem limite
      var c = comp[it.id] || { qtd: 0, eventos: [] }, disp = Math.max(0, total - c.qtd), q = l.qtd != null ? num(l.qtd) : totalLinha(l);
      if (q > disp) falha(!c.eventos.length ? 'O estoque tem só ' + total + ' de "' + nomeItem(it) + '".' : disp ? 'Só há ' + disp + ' livres de "' + nomeItem(it) + '" para esta data. O resto está em: ' + c.eventos.join(', ') + '.'
        : '"' + nomeItem(it) + '" já está reservado para ' + c.eventos.join(', ') + (it.tipo === 'equipamento' ? '' : ' (todas as ' + total + ' unidades)') + '.');
    });
  }
  function semCochete(nome) { return texto(String(nome || '').replace(/\s*\[.*\]\s*$/, ''), 80).toLowerCase(); }
  function conferente(p, quem) {
    var c = texto(p.conferido, 80);
    if (!c) falha('Informe quem conferiu o material junto com você.');
    if (c.toLowerCase() === semCochete(quem.nome) || p.sozinho) return texto(String(quem.nome || '').replace(/\s*\[.*\]\s*$/, ''), 60) + ' (conferiu sozinho)';
    return c;
  }
  // Conferência dividida (2026-11-21): cada pessoa conta uma parte. Quem anota guarda o nome; ninguém apaga
  // sem saber o número que um colega já gravou (x.base = hora da anotação que a pessoa viu na tela).
  function semNomeExtra(n) { return texto(String(n || '').replace(/\s*\[.*\]\s*$/, ''), 80); }
  function chaveP(n) { return String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function outraPessoa(ant, por) { return !!(ant && ant.por && chaveP(ant.por) !== chaveP(por)); }
  function conflitoAnot(ant, x, por) { return x.base !== undefined && outraPessoa(ant, por) && String(x.base || '') !== String(ant.em || ''); }
  // quem contou cada item: vale a anotação se o número enviado é o mesmo; senão, quem enviou
  function contouItem(ant, q, quem) { return ant && ant.por && num(ant.q) === q ? texto(ant.por, 80) : semNomeExtra(quem.nome); }
  function resumoQuem(nomes) {
    var c = {}, ordem = [];
    nomes.forEach(function (n) { if (!n) return; if (!c[n]) { c[n] = 0; ordem.push(n); } c[n]++; });
    return ordem.map(function (n) { return n + ' (' + c[n] + (c[n] > 1 ? ' itens' : ' item') + ')'; }).join(', ');
  }
  function moeda(v) { return 'R$ ' + (Math.round(v * 100) / 100).toFixed(2).replace('.', ','); }

  function pedeEquipe(s) { if (!s) falha('Entre com sua senha na Área da equipe para fazer isso.'); }
  function pedeInventario(s) { pedeEquipe(s); if (!s.inventario) falha('Sua senha não tem permissão para alterar o inventário. Peça ao Master.'); }
  function pedeEstoque(s) { pedeEquipe(s); if (!s.estoque) falha('Sua senha é só da escala. O estoque fica com os estoquistas.'); }
  function pedeEscala(s) { pedeEquipe(s); if (!s.escala) falha('Só quem monta a escala (ou o Master) pode mexer na equipe dos eventos.'); }
  // Prazo para confirmar a escala: a terça-feira que fecha a semana do evento (semana de quarta a terça).
  function prazoEscala(data) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(data || ''); if (!m) return '';
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    d.setUTCDate(d.getUTCDate() + ((2 - d.getUTCDay() + 7) % 7));
    return d.toISOString().slice(0, 10);
  }
  // Nome da semana como no Montador de Escala: quarta a terça, "dd.mm a dd.mm.aaaa".
  function semanaEscala(data) {
    var fim = prazoEscala(data); if (!fim) return '';
    var f = new Date(fim + 'T00:00:00Z'), i = new Date(f.getTime() - 6 * 86400000);
    function dm(d) { return ('0' + d.getUTCDate()).slice(-2) + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2); }
    return dm(i) + ' a ' + dm(f) + '.' + f.getUTCFullYear();
  }
  function pedeCoord(s) { pedeEquipe(s); if (s.papel !== 'master') falha('Só o Master pode fazer isso.'); }
  // Lista de material de um evento: estoque/Master ou o coordenador (maître) marcado nesse evento.
  // Lista feita pelo estoque (lista_estoque = sim): o coordenador do evento e a coordenação não mexem nem reabrem (2026-11-13).
  function pedeListaEv(s, conv, ev) {
    if (s && (s.estoque || s.separa)) return;
    if (ev && ev.lista_estoque === 'sim') falha('Esta lista foi separada pelo estoque. Só o estoque pode alterar ou reabrir. No evento, use “Conferir chegada” ou “Adicionar extra”.');
    pedeLista(s, conv, ev && ev.id);
  }
  function pedeLista(s, conv, evId) {
    if (s && (s.estoque || s.separa)) return;
    if (s) falha('Separar material só com autorização do Master.');
    if (conv && conv.coord && conv.evento_id === evId) return;
    falha('Só o estoque ou o coordenador deste evento pode mexer na lista de material.');
  }

  function quemDe(p, s) {
    var q = { nome: texto(p.who && p.who.nome, 80), telefone: texto(p.who && p.who.telefone, 30) };
    if (s) q.nome = q.nome + ' [' + (s.papel === 'master' ? 'master' + (s.id ? ' ' + s.nome : '') : (s.estoque ? 'estoquista ' : 'coordenação ') + s.nome) + ']';
    return q;
  }

  // Nome sem acento, minúsculo, sem "de/da/dos…"
  function partesNome(n) {
    return String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\s]/g, ' ')
      .split(/\s+/).filter(function (w) { return w && ['de', 'da', 'do', 'das', 'dos', 'e'].indexOf(w) < 0; });
  }
  // "Ana Souza" confere com "Ana Paula de Souza Lima": primeiro nome igual e o sobrenome digitado faz parte do nome cadastrado.
  function mesmoNome(digitado, cadastrado) {
    var t = partesNome(digitado), r = partesNome(cadastrado);
    if (!t.length || !r.length || t[0] !== r[0]) return false;
    if (r.length === 1) return true;
    return t.length > 1 && t.slice(1).every(function (w) { return r.indexOf(w) >= 0; });
  }
  // Quem tentou abrir o link do evento sem estar na equipe (some quando a pessoa entra na equipe)
  function tentativasDe(ev) {
    return json(ev.tentativas, []).filter(function (x) { return x && x.nome && !naLista(ev, x.nome); })
      .sort(function (a, b) { return String(a.nome).localeCompare(String(b.nome), 'pt'); });
  }
  function naLista(ev, nome) { return json(ev.prestadores, []).filter(function (pr) { return mesmoNome(nome, pr.nome); })[0] || null; }
  function perdasPendentes(db) {
    var evs = {}, its = {};
    db.all('eventos').forEach(function (e) { evs[e.id] = e; });
    db.all('itens').forEach(function (i) { its[i.id] = i; });
    // Versão 29.3: também o que voltou a mais (evento encerrado), para o estoque confirmar que foi enviado a mais.
    return db.all('evento_itens').filter(function (l) {
      if (l.perda === 'pendente') return true;
      var e = evs[l.evento_id];
      return !l.perda && e && e.status === 'concluido' && l.qtd_retorno !== '' && l.qtd_retorno != null && num(l.qtd_retorno) > totalLinha(l);
    }).map(function (l) {
      var e = evs[l.evento_id] || {}, it = its[l.item_id], f = totalLinha(l) - num(l.qtd_retorno);
      return { id: l.id, evento_id: l.evento_id, evento: e.nome || '', data: e.data || '', retorno_por: e.retorno_por || '', item_id: l.item_id,
        amais: f < 0 ? -f : 0, saida: num(l.qtd_saida), extra: num(l.qtd_extra), retorno: num(l.qtd_retorno),
        nome: it ? nomeItem(it) : l.item_nome, falta: f, motivo: l.motivo || '', justificativa: l.justificativa || '', fotos: json(l.fotos, []),
        equipamento: !!(it && it.tipo === 'equipamento'), custo: it ? num(it.custo) * f : 0, estoque: it ? num(it.qtd_total) : 0 };
    });
  }
  // Até 3 fotos por item que não voltou (endereços devolvidos por fotoRetorno).
  function fotosValidas(l) {
    return (Array.isArray(l) ? l : []).filter(function (u) {
      return typeof u === 'string' && (/^https:\/\/drive\.google\.com\/[\w?=&\/.-]+$/.test(u) || /^data:image\/jpeg;base64,[\w+\/=]+$/.test(u));
    }).slice(0, 3);
  }
  // Material alugado (fora do nosso estoque): fotos da folha do fornecedor + itens, com conferência na chegada e no retorno.
  function aluguelDe(ev) { var a = json(ev && ev.aluguel, null); return a && typeof a === 'object' ? { fornecedor: a.fornecedor || '', obs: a.obs || '', fotos: fotosAluguel(a.fotos), itens: Array.isArray(a.itens) ? a.itens : [], por: a.por || '', em: a.em || '', chegada_ok: a.chegada_ok || '', retorno_ok: a.retorno_ok || '' } : null; }
  // Lê o texto da foto da folha do fornecedor (OCR) e tira o nome da locadora e os itens com quantidade.
  // É uma leitura aproximada: o estoque sempre confere e corrige antes de salvar.
  function lerFolha(txt) {
    var fora = /total|valor|desconto|frete|entrega|retirada|devolu|cnpj|cpf|insc|telefone|\btel\b|fone|whats|\bcep\b|\bpix\b|e-?mail|@|www\.|http|\bdata\b|pedido|or[çc]amento|contrato|cliente|endere[çc]o|\brua\b|\bav\.|avenida|bairro|assinatura|\bobs\b|pagamento|vencimento|\d{1,2}\/\d{1,2}(\/\d{2,4})?|\(\d{2}\)\s*\d{4}/i;
    var ls = String(txt || '').replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/[|_]+/g, ' ').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    function letras(t) { return (t.match(/[A-Za-zÀ-ÿ]/g) || []).length; }
    function limpa(n) { return n.replace(/\s*(R\$\s*)?\d{1,3}(\.\d{3})*,\d{2}.*$/, '').replace(/^[-–:.xX)\s]+|[-–:.\s]+$/g, '').trim(); }
    function item(l) {
      if (fora.test(l)) return null;
      var m = /^(\d{1,4})\s*(?:x|un|und|unid|unidades?|p[çc]s?|pe[çc]as?)?\.?\s*[-–:)]?\s+(.+)$/i.exec(l), q, n;
      if (m) { q = +m[1]; n = limpa(m[2]); }
      else {
        var s = limpa(l); m = /^(.+?)\s*[-–:xX]?\s*(\d{1,4})\s*(?:un|und|unid|unidades?|p[çc]s?|pe[çc]as?)?\.?$/i.exec(s);
        if (!m) return null; q = +m[2]; n = limpa(m[1]);
      }
      return q > 0 && letras(n) >= 3 ? { nome: n.charAt(0).toUpperCase() + n.slice(1), qtd: String(q) } : null;
    }
    var itens = [], usados = {};
    for (var i = 0; i < ls.length; i++) {
      var it = item(ls[i]);
      // tabela lida em colunas: a quantidade numa linha e o nome na seguinte
      if (!it && /^\d{1,4}$/.test(ls[i]) && ls[i + 1] && !fora.test(ls[i + 1]) && !/\d/.test(ls[i + 1]) && letras(ls[i + 1]) >= 3) { it = { nome: limpa(ls[i + 1]), qtd: String(+ls[i]) }; usados[i + 1] = 1; i++; }
      if (it && +it.qtd > 0) { itens.push(it); usados[i] = 1; }
    }
    var cab = ls.slice(0, 8).filter(function (l, k) { return !usados[k] && !fora.test(l) && letras(l) >= 4 && letras(l) >= l.replace(/\s/g, '').length * 0.6; });
    var forn = cab.filter(function (l) { return /loca|festa|evento|alugu|decor|buffet/i.test(l); })[0] || cab[0] || '';
    return { fornecedor: texto(forn, 120), itens: itens.slice(0, 80) };
  }
  function fotosAluguel(l) {
    return (Array.isArray(l) ? l : []).filter(function (u) {
      return typeof u === 'string' && (/^https:\/\/drive\.google\.com\/[\w?=&\/.-]+$/.test(u) || /^data:image\/jpeg;base64,[\w+\/=]+$/.test(u));
    }).slice(0, 6);
  }
  // Próximo dia do mesmo evento (vários dias) que ainda espera o material
  function proximoDiaDaSerie(db, ev) {
    if (!ev.serie) return null;
    return db.all('eventos').filter(function (y) { return y.id !== ev.id && y.serie === ev.serie && y.status === 'montando' && String(y.data) > String(ev.data); })
      .sort(function (a, b) { return String(a.data).localeCompare(String(b.data)); })[0] || null;
  }
  function naEquipeDoEvento(s, conv, ev) {
    if (s) return;
    if (!(conv && conv.evento_id === ev.id)) falha('Só quem está na equipe deste evento pode fazer isso. Abra pelo link enviado no grupo do evento.');
  }
  // O que sobrou na contagem do fim do dia passa a ser o material do dia seguinte (mesmo evento, mesmo local).
  // O que estava planejado para o dia seguinte e não está no local fica de fora: quando chegar, entra como extra.
  function passarAdiante(db, ev, prox, alu, quem) {
    var ficou = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id && num(l.qtd_retorno) > 0; });
    var plano = {}, faltam = [];
    db.all('evento_itens').forEach(function (l) { if (l.evento_id === prox.id) plano[l.item_id] = l; });
    ficou.forEach(function (l) { var pl = plano[l.item_id]; if (pl && num(pl.qtd_saida) > num(l.qtd_retorno)) faltam.push((num(pl.qtd_saida) - num(l.qtd_retorno)) + ' × ' + l.item_nome); delete plano[l.item_id]; });
    Object.keys(plano).forEach(function (k) { faltam.push(plano[k].qtd_saida + ' × ' + plano[k].item_nome); });
    db.removeWhere('evento_itens', function (l) { return l.evento_id === prox.id; });
    ficou.forEach(function (l) { db.insert('evento_itens', { id: uid(), evento_id: prox.id, item_id: l.item_id, item_nome: l.item_nome, qtd_saida: String(num(l.qtd_retorno)), qtd_retorno: '', justificativa: '', motivo: '', qtd_extra: '', extra_por: '', extra_em: '', qtd_chegada: '' }); });
    var dados = { status: 'em_evento', separado_por: texto(String(quem.nome || '').replace(/\s*\[.*\]\s*$/, ''), 80), conferido_saida: 'Continuou no local desde ' + dataCurta(ev.data) + ' (contagem do fim do dia)',
      lista_estoque: ev.lista_estoque || prox.lista_estoque || '', chegada_por: '', chegada_em: '', chegada_status: '', chegada_obs: '', chegada_revisao: '' };
    if (alu && (alu.itens.length || alu.fotos.length)) dados.aluguel = JSON.stringify({ fornecedor: alu.fornecedor, obs: alu.obs, fotos: alu.fotos, por: alu.por, em: alu.em, chegada_ok: '', retorno_ok: '',
      itens: alu.itens.map(function (x) { return { id: x.id, nome: x.nome, qtd: x.retorno != null ? x.retorno : x.qtd }; }).filter(function (x) { return num(x.qtd) > 0; }) });
    db.update('eventos', prox.id, dados);
    sincEscalas(db, porId(db.all('eventos'), prox.id), dados.separado_por);
    return ' | Ficou no local para ' + dataCurta(prox.data) + ': ' + ficou.map(function (l) { return l.qtd_retorno + ' × ' + l.item_nome; }).join(', ') +
      (faltam.length ? ' | Planejado para ' + dataCurta(prox.data) + ' e não está no local (entra como extra quando chegar): ' + faltam.join(', ') : '');
  }
  function chaveNova() { return (uid() + uid()).replace(/[^a-z0-9]/g, '').slice(0, 14); }
  // CPF com dígitos verificadores
  function cpfOk(c) {
    c = digitos(c); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
    for (var t = 9; t < 11; t++) {
      var sm = 0; for (var i = 0; i < t; i++) sm += +c[i] * (t + 1 - i);
      if (((sm * 10) % 11) % 10 !== +c[t]) return false;
    }
    return true;
  }
  function fmtCpf(c) { c = digitos(c); return c.slice(0, 3) + '.' + c.slice(3, 6) + '.' + c.slice(6, 9) + '-' + c.slice(9); }
  // Link de cadastro de uso único: ainda não usado nem cancelado.
  function conviteValido(db, chave) {
    var c = porId(db.all('convites'), texto(chave, 40));
    if (!c || c.usado_em || c.cancelado) falha('Este link de cadastro já foi usado ou não vale mais. Peça um link novo à Shirlei, à Fabiana ou ao Master.');
    return c;
  }
  function porCpf(db, cpf, exceto) { var d = digitos(cpf); return d ? db.all('equipe').filter(function (x) { return x.id !== exceto && digitos(x.cpf) === d; })[0] || null : null; }
  // Dados pessoais (RG, CPF, Pix) não vão no carregar: só pela ficha, para a coordenação.
  function resumoEquipe(x) {
    return { id: x.id, nome: x.nome, telefone: x.telefone || '', funcao: x.funcao || '', bloqueado: x.bloqueado === 'sim', motivo: x.bloqueado === 'sim' ? x.motivo_bloqueio || '' : '',
      novo: x.origem === 'link' && x.revisado !== 'sim', completo: !!(x.rg && x.cpf && x.pix), escala: nomeEscala(x), atualizado: x.link_em ? String(x.link_em).slice(0, 10) : '', pendente: !!x.pendente };
  }
  // Nome como é chamado no Montador de Escala ("Ana Souza"); sem cadastro, primeiro + último nome.
  // Equipe do evento sempre em ordem alfabética pelo nome que aparece na escala.
  function ordemNome(l) {
    var k = function (x) { return String(x.apelido || curto(x.nome)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
    return l.slice().sort(function (a, b) { var x = k(a), y = k(b); return x < y ? -1 : x > y ? 1 : 0; });
  }
  // O que a pessoa faz no evento. Texto do cadastro só com setores ("Salão/Cozinha/Frete") não é função.
  var SETORES = ['Salão', 'Cozinha', 'Lavagem', 'Frete', 'Barman'];
  // Frete de cada dia na escala (pedidos do usuário, 2026-11-25 e 2026-12-15): para cada motorista, somente ida,
  // ida e volta ou somente volta, e o valor combinado quando houver.
  var FRETE = { ida: 'Somente ida', ida_volta: 'Ida e volta', volta: 'Somente volta' };
  function freteTxt(x) { return x && (FRETE[x.frete] || x.valor) ? [FRETE[x.frete] || '', x.valor ? 'R$ ' + String(x.valor).replace('.', ',') : ''].filter(Boolean).join(': ') : ''; }
  // Hora extra do evento (pedido do usuário, 2026-12-15): quem ficou depois do horário e quantas horas.
  // Aceita "2", "1,5", "1:30", "1h30", "2h", "30min". Devolve horas em decimal (0 se não entendeu).
  function lerHoras(v) {
    var t = String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, ''), m;
    if (!t) return 0;
    if ((m = /^(\d+)min$/.exec(t))) return +m[1] / 60;
    if ((m = /^(\d+)(?:h|:)(\d{1,2})?(?:min|m)?$/.exec(t))) return +m[1] + (m[2] ? +m[2] / 60 : 0);
    if ((m = /^(\d+(?:[.,]\d+)?)h?$/.exec(t))) return +m[1].replace(',', '.');
    return 0;
  }
  function horasTxt(h) { h = Math.round(num(h) * 60); var a = Math.floor(h / 60), b = h % 60; return h ? (a ? a + 'h' : '') + (b ? (b < 10 && a ? '0' : '') + b + (a ? '' : 'min') : '') : ''; }
  function soSetor(f) { return /^\s*((Salão|Cozinha|Lavagem|Frete|Barman)\s*\/?\s*)+$/i.test(String(f || '')); }
  function curto(n) { var w = String(n || '').trim().split(/\s+/); return w.length > 2 ? w[0] + ' ' + w[w.length - 1] : w.join(' '); }
  function nomeEscala(x) { return x.nome_escala || curto(x.nome); }
  // Liga os nomes usados no Montador ao cadastro: primeiro nome igual e todas as palavras contidas no nome completo.
  // Só preenche quando há uma única pessoa possível e ela ainda não tem nome na escala.
  function aplicarApelidos(db, lista) {
    var eq = db.all('equipe'), feitos = 0, usados = {}, ambiguos = [];
    eq.forEach(function (x) { if (x.nome_escala) usados[x.id] = 1; });
    lista.forEach(function (ap) {
      ap = texto(ap, 80); var t = partesNome(ap); if (!t.length) return;
      var c = eq.filter(function (x) { var r = partesNome(x.nome); return r[0] === t[0] && t.every(function (w) { return r.indexOf(w) >= 0; }); });
      if (c.length !== 1) { if (c.length > 1) ambiguos.push(ap); return; }
      if (usados[c[0].id]) return;
      usados[c[0].id] = 1; c[0].nome_escala = ap; db.update('equipe', c[0].id, { nome_escala: ap }); feitos++;
    });
    return { ligados: feitos, ambiguos: ambiguos };
  }
  // Importação única dos cadastros antigos (planilhas de pagamento e liberação de acesso): só preenche o que está vazio.
  // Registro: [nome completo, [outros nomes], rg, cpf, pix, funcao, motivo do bloqueio]
  function importarCadastro(db, regs) {
    var eq = db.all('equipe'), r = { completados: 0, novos: 0, nomes: 0 }, novos = [];
    function chave(n) { return partesNome(n).join(' '); }
    function achar(nomes) {
      var ks = nomes.map(chave), x = eq.filter(function (e) { return ks.indexOf(chave(e.nome)) >= 0; });
      if (x.length === 1) return x[0];
      var t = partesNome(nomes[0]);
      x = eq.filter(function (e) { var p = partesNome(e.nome); if (!p.length || p[0] !== t[0] || p.length < 2) return false;
        var a = p.length <= t.length ? p : t, b = a === p ? t : p; return a.every(function (w) { return b.indexOf(w) >= 0; }); });
      return x.length === 1 ? x[0] : null;
    }
    (regs || []).forEach(function (g) {
      var nome = texto(g[0], 120), alt = (g[1] || []).map(function (n) { return texto(n, 120); });
      if (partesNome(nome).length < 2) return;
      var cpf = cpfOk(g[3]) ? fmtCpf(g[3]) : '', d = {};
      var x = achar([nome].concat(alt));
      if (cpf && porCpf(db, cpf, x && x.id)) cpf = '';
      if (x) {
        if (!x.rg && g[2]) d.rg = texto(g[2], 30);
        if (!x.cpf && cpf) d.cpf = cpf;
        if (!x.pix && g[4]) d.pix = texto(g[4], 120);
        if (!x.funcao && g[5]) d.funcao = texto(g[5], 40);
        if (g[6] && x.bloqueado !== 'sim') { d.bloqueado = 'sim'; d.motivo_bloqueio = texto(g[6], 500); d.bloqueado_por = 'cadastro antigo'; }
        var pa = partesNome(x.nome), pn = partesNome(nome);
        if (pn.length > pa.length && pa.every(function (w) { return pn.indexOf(w) >= 0; })) { d.nome = nome; r.nomes++; }
        if (Object.keys(d).length) { d.atualizado_em = agora(); db.update('equipe', x.id, d); Object.keys(d).forEach(function (k) { x[k] = d[k]; }); r.completados++; }
      } else {
        x = { id: uid(), nome: nome, telefone: '', funcao: texto(g[5], 40), ativo: 'sim', criado_em: agora(), rg: texto(g[2], 30), cpf: cpf, pix: texto(g[4], 120),
          bloqueado: g[6] ? 'sim' : '', motivo_bloqueio: texto(g[6], 500), bloqueado_por: g[6] ? 'cadastro antigo' : '', origem: 'importado', revisado: 'sim', atualizado_em: agora() };
        novos.push(x); eq.push(x); r.novos++;
      }
    });
    if (novos.length) { if (db.insertMany) db.insertMany('equipe', novos); else novos.forEach(function (n) { db.insert('equipe', n); }); }
    return r;
  }
  // Leva nome e telefone novos para a equipe dos eventos que ainda não terminaram e para a aba de pagamentos.
  function espalharCadastro(db, id, d) {
    var c = porId(db.all('equipe'), id) || d;
    db.all('eventos').forEach(function (ev) {
      if (ev.status === 'concluido') return;
      var l = json(ev.prestadores, []), mudou = false;
      var he = json(ev.hora_extra, null), heMudou = false;
      l.forEach(function (x) {
        if (x.id !== id) return;
        if (he && he.pessoas) he.pessoas.forEach(function (h) { if (h.nome === x.nome && h.nome !== d.nome) { h.nome = d.nome; h.apelido = nomeEscala(c); heMudou = true; } });
        if (x.nome !== d.nome) { x.nome = d.nome; mudou = true; }
        if (d.telefone && x.telefone !== d.telefone) { x.telefone = d.telefone; mudou = true; }
        var ap = nomeEscala(c); if (x.apelido !== ap) { x.apelido = ap; mudou = true; }
      });
      if (!mudou) return;
      var muda = { prestadores: JSON.stringify(l) }; if (heMudou) muda.hora_extra = JSON.stringify(he);
      db.update('eventos', ev.id, muda);
      if (ev.status !== 'montando' || ev.escala_status === 'enviada') sincEscalas(db, { id: ev.id, nome: ev.nome, data: ev.data, prestadores: JSON.stringify(l), hora_extra: heMudou ? muda.hora_extra : ev.hora_extra || '' }, ev.escala_por || '');
    });
  }
  // Aba "escalas" da planilha: uma linha por pessoa do evento; o Montador de Escala lê daqui para montar os pagamentos da semana.
  function sincEscalas(db, ev, por) {
    var prest = ordemNome(json(ev.prestadores, [])), em = agora(), sem = semanaEscala(ev.data);
    var he = horaExtraDe(ev.hora_extra != null ? ev : porId(db.all('eventos'), ev.id));
    var linhas = prest.map(function (x, i) {
      var h = he.pessoas.filter(function (y) { return y.nome === x.nome; })[0];
      return { id: ev.id + '-' + i, evento_id: ev.id, semana: sem, data: ev.data, evento: ev.nome, nome: x.apelido || x.nome, secao: x.secao || 'Salão',
        funcao: (soSetor(x.funcao) ? '' : x.funcao) || (x.coord ? 'Maitre' : ''), coordenador: x.coord ? 'sim' : '', enviado_em: em, enviado_por: por,
        frete: FRETE[x.frete] || '', valor: x.valor || '',
        hora_extra: h ? String(h.horas) : '' };
    });
    db.removeWhere('escalas', function (r) { return r.evento_id === ev.id; });
    if (!linhas.length) return;
    if (db.insertMany) db.insertMany('escalas', linhas); else linhas.forEach(function (r) { db.insert('escalas', r); });
  }
  function horaExtraDe(ev) {
    var o = json(ev && ev.hora_extra, null) || {};
    return { pessoas: (o.pessoas || []).filter(function (x) { return x && x.nome && num(x.horas) > 0; }), obs: o.obs || '', por: o.por || '', em: o.em || '' };
  }
  function pixIgual(a, b) { var f = function (v) { return String(v || '').toLowerCase().replace(/[\s.()\-+]/g, ''); }; return f(a) === f(b); }
  function equipeAtiva(db) { return db.all('equipe').filter(function (x) { return x.ativo !== 'nao'; }); }
  // Bloqueio vale pelo nome na equipe do evento, pelo nome no cadastro ou pelo telefone (últimos 8 dígitos)
  function bloqueadoNoLink(db, pr, nome, tel) {
    var x = pr && pr.id ? porId(db.all('equipe'), pr.id) : acharNaEquipe(db, pr ? pr.nome : nome);
    if (x && x.bloqueado === 'sim') return true;
    var d = digitos(tel).slice(-8);
    return !!(d.length === 8 && db.all('equipe').some(function (e) { return e.bloqueado === 'sim' && digitos(e.telefone).slice(-8) === d; }));
  }
  function acharNaEquipe(db, nome) {
    var alvo = partesNome(nome).join(' ');
    return db.all('equipe').filter(function (x) { return partesNome(x.nome).join(' ') === alvo; })[0] || null;
  }
  function incluirNaEquipe(db, nome, telefone, funcao, quem) {
    var x = acharNaEquipe(db, nome);
    if (x) { if (telefone && !x.telefone) db.update('equipe', x.id, { telefone: telefone }); return x; }
    x = { id: uid(), nome: nome, telefone: telefone || '', funcao: funcao || '', ativo: 'sim', criado_em: agora() };
    db.insert('equipe', x);
    return x;
  }

  var STATUS_TXT = { montando: 'Separando material', em_evento: 'Material no evento', concluido: 'Material retornado' };
  // Atualiza (ou cria) o evento na Agenda Google com a lista de material. Falha na agenda não impede o app.
  function sincAgenda(db, evId, quem) {
    if (!db.agenda) return;
    var ev = porId(db.all('eventos'), evId);
    if (!ev) return;
    try {
      var linhas = ordemItens(db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; }));
      var prest = json(ev.prestadores, []);
      var t = 'Status: ' + (STATUS_TXT[ev.status] || ev.status) + '\n' +
        (prest.length ? 'Prestadores: ' + prest.map(function (x) { return x.nome + ' ' + x.telefone; }).join(', ') + '\n' : '') +
        (linhas.length ? 'Material:\n' + linhas.map(function (l) {
          return '• ' + l.qtd_saida + (num(l.qtd_extra) ? ' + ' + num(l.qtd_extra) + ' extra' : '') + ' × ' + l.item_nome + (l.qtd_retorno !== '' && l.qtd_retorno != null ? ' (voltou ' + l.qtd_retorno + ')' : '');
        }).join('\n') : 'Material: lista ainda não montada');
      var r = db.agenda.salvar(ev, t);
      if (r.id && (r.id !== ev.agenda_id || (r.criado ? 'sim' : 'nao') !== ev.agenda_criado))
        db.update('eventos', ev.id, { agenda_id: r.id, agenda_criado: r.criado ? 'sim' : 'nao' });
    } catch (e) {
      log(db, quem, 'Não consegui atualizar a Agenda', ev.nome + ': ' + (e && e.message));
    }
  }

  var acoes = {
    entrar: function (db, p, s, quem) {
      if (texto(p.who && p.who.nome).length < 2 || digitos(p.who && p.who.telefone).length < 8)
        falha('Informe seu nome e um telefone com DDD.');
      log(db, quem, 'Acessou o app', '');
      return true;
    },

    carregar: function (db, p, s, quem, conv) {
      if (!s && !conv) return { itens: [], eventos: [], sessao: null, grupos: [], subgrupos: {}, consumo: CONSUMO, motivos: MOTIVOS };
      aplicarPacotes(db);
      // Importação única colocada na aba config (cadastro antigo + nomes do Montador). Depois de aplicada, é apagada.
      var imp = getConfig(db, 'importar_cadastro');
      if (imp) {
        if (db.travar) { db.travar(); if (db.esquecer) db.esquecer('config'); imp = getConfig(db, 'importar_cadastro'); }
        var dj = json(imp, null);
        function fnv(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
        if (dj && dj.p && dj.p.length === dj.n && fnv(JSON.stringify([dj.p, dj.e || []])) === dj.h) {
          var ri = importarCadastro(db, dj.p), ra = aplicarApelidos(db, dj.e || []);
          setConfig(db, 'importar_cadastro', '');
          log(db, { nome: 'Sistema', telefone: '' }, 'Importou cadastro antigo da equipe', ri.completados + ' completados, ' + ri.novos + ' novos, ' + ri.nomes + ' nomes completos; ' + ra.ligados + ' nomes do Montador');
        } else if (imp) {
          setConfig(db, 'importar_cadastro', '');
          log(db, { nome: 'Sistema', telefone: '' }, 'Importação do cadastro antigo recusada', 'os dados chegaram diferentes do conferido; nada foi alterado');
        }
      }
      var fora = foraDoDeposito(db);
      var itens = db.all('itens').filter(function (i) { return sim(i.ativo); }).map(function (i) {
        var total = num(i.qtd_total);
        return { id: i.id, nome: i.nome, categoria: i.categoria, descricao: i.descricao, foto: i.foto, grupo: grupoDe(i), subgrupo: i.subgrupo || '',
          tipo: i.tipo || '', numero: i.numero || '', custo: num(i.custo),
          qtd_total: total, fora: fora[i.id] || 0, disponivel: total - (fora[i.id] || 0) };
      });
      var linhas = db.all('evento_itens');
      var outros = [];
      if (conv) {
        var usados = {}, todasL = linhas, meu = porId(db.all('eventos'), conv.evento_id) || {};
        linhas = linhas.filter(function (l) { return l.evento_id === conv.evento_id; });
        linhas.forEach(function (l) { usados[l.item_id] = 1; });
        db.all('eventos').forEach(function (e) {
          if (e.id === conv.evento_id) return;
          // Outros dias do mesmo evento (lista repetida): a equipe do dia vê em que pé está o material.
          var mesmo = meu.serie && e.serie === meu.serie;
          if (!mesmo && (!conv.coord || e.status === 'concluido')) return;
          var le = todasL.filter(function (l) { return l.evento_id === e.id; });
          if (mesmo) le.forEach(function (l) { usados[l.item_id] = 1; });
          outros.push({ id: e.id, nome: e.nome, data: e.data, status: e.status, serie: e.serie || '', outro: true, prestadores: [],
            retorno_por: mesmo && e.status === 'concluido' && /^Ficou no local/.test(e.retorno_por || '') ? 'Ficou no local' : '',
            aluguel: mesmo && e.status === 'em_evento' ? aluguelDe(e) : null,
            linhas: le.map(function (l) { return { item_id: l.item_id, nome: l.item_nome, qtd_saida: num(l.qtd_saida), qtd_extra: num(l.qtd_extra) }; }) });
        });
      }
      var eventos = db.all('eventos').filter(function (e) { return !conv || e.id === conv.evento_id; }).map(function (e) {
        return { id: e.id, nome: e.nome, data: e.data, local: e.local, status: e.status, obs: e.obs, serie: e.serie || '',
          hora_inicio: e.hora_inicio || '', hora_fim: e.hora_fim || '', na_agenda: !!e.agenda_id,
          carga: s || (conv && conv.coord) ? e.carga || '' : '', descarga: s || (conv && conv.coord) ? e.descarga || '' : '',
          hora_extra: s || (conv && conv.coord) ? horaExtraDe(e) : null,
          prestadores: ordemNome(json(e.prestadores, [])).map(function (x) { return s ? x : { nome: x.nome, coord: !!x.coord, apelido: x.apelido || curto(x.nome) }; }), chave: s ? e.chave || '' : undefined, criado_por: e.criado_por, concluido_em: e.concluido_em,
          retorno_por: e.retorno_por, escala_status: e.escala_status || '', escala_por: e.escala_por || '', escala_em: e.escala_em || '', prazo_escala: prazoEscala(e.data), separado_por: e.separado_por || '', conferido_saida: e.conferido_saida || '', conferido_retorno: e.conferido_retorno || '',
          lista_estoque: e.lista_estoque === 'sim', chegada_por: e.chegada_por || '', chegada_em: e.chegada_em || '', chegada_status: e.chegada_status || '', chegada_obs: e.chegada_obs || '', chegada_revisao: e.chegada_revisao || '',
          aluguel: aluguelDe(e), tentativas: s && s.escala && e.status !== 'concluido' ? tentativasDe(e) : [],
          linhas: ordemItens(linhas.filter(function (l) { return l.evento_id === e.id; })).map(function (l) {
            return { id: l.id, item_id: l.item_id, nome: l.item_nome, qtd_saida: num(l.qtd_saida), qtd_extra: num(l.qtd_extra),
              qtd_chegada: l.qtd_chegada === '' || l.qtd_chegada == null ? null : num(l.qtd_chegada), extra_por: l.extra_por || '',
              qtd_retorno: l.qtd_retorno === '' || l.qtd_retorno == null ? null : num(l.qtd_retorno),
              justificativa: l.justificativa, motivo: l.motivo || '', perda: l.perda || '', perda_por: l.perda === 'contagem' ? l.perda_por || '' : '', fotos: json(l.fotos, []),
              parcial: e.status === 'em_evento' ? json(l.parcial, null) : null, parcial_chegada: e.status === 'em_evento' ? json(l.parcial_chegada, null) : null,
              contou_chegada: l.contou_chegada || '', contou_retorno: l.contou_retorno || '',
              sep: e.status === 'montando' ? json(l.sep, null) : null };
          }) };
      }).concat(outros);
      var out = { itens: itens, eventos: eventos, sessao: s, convite: conv, categorias: CATEGORIAS, agenda: !!db.agenda, grupos: listaGrupos(db, itens), subgrupos: mapaSubgrupos(db, itens), consumo: CONSUMO, motivos: MOTIVOS,
        ultimaContagem: json(getConfig(db, 'ultima_contagem'), null) };
      // Coordenação também recebe os itens: todos podem pedir material extra no evento (2026-11-13).
      // Versão 29.2: a coordenação (e o coordenador do evento, pelo link) vê as perdas e as diferenças de chegada que esperam o estoque,
      // mas só o estoquista e o Master confirmam a perda ou marcam como encontrado.
      if (s) out.perdas = perdasPendentes(db);
      else if (conv && conv.coord) out.perdas = perdasPendentes(db).filter(function (x) { return x.evento_id === conv.evento_id; });
      if (s) out.chegadas = db.all('eventos').filter(function (e) { return e.chegada_status === 'diferenca'; }).map(function (e) { return e.id; });
      if (s && s.escala) { out.equipe = equipeAtiva(db).map(resumoEquipe); out.equipeFora = db.all('equipe').filter(function (x) { return x.ativo === 'nao'; }).map(resumoEquipe); }
      if (s && s.papel === 'master') {
        out.pessoas = db.all('pessoas').map(function (x) {
          return { id: x.id, nome: x.nome, telefone: x.telefone, ativo: sim(x.ativo), pode_inventario: sim(x.pode_inventario), coordenador: sim(x.coordenador), escala: sim(x.escala), estoque: x.estoque !== 'nao', separa: sim(x.separa) };
        });
        out.masterPadrao = !getConfig(db, 'master_hash');
      }
      return out;
    },

    entrarEvento: function (db, p, s, quem) {
      var m = /^([a-z0-9]+)\.([a-z0-9]+)$/.exec(texto(p.e, 80));
      var ev = m && porId(db.all('eventos'), m[1]);
      if (!ev || !ev.chave || ev.chave !== m[2]) falha('Link do evento inválido ou antigo. Peça o link certo no grupo do evento.');
      var nome = texto(p.who && p.who.nome, 80), tel = texto(p.who && p.who.telefone, 30);
      if (partesNome(nome).length < 2) falha('Digite seu nome e sobrenome.');
      if (digitos(tel).length < 8) falha('Informe seu telefone com DDD.');
      var pr = naLista(ev, nome);
      if (bloqueadoNoLink(db, pr, nome, tel)) {
        log(db, { nome: nome, telefone: tel }, 'Tentou abrir evento estando bloqueado', ev.nome);
        falha('Seu acesso está bloqueado. Fale com a coordenação.');
      }
      if (!pr) {
        // Versão 28.6: abre a lista pelo link do grupo mesmo sem estar na equipe.
        // Fica registrado no evento para a coordenação ver quem abriu e ainda não está na escala.
        var tt = tentativasDe(ev).filter(function (x) { return partesNome(x.nome).join(' ') !== partesNome(nome).join(' '); });
        tt.push({ nome: nome, telefone: tel, em: agora() });
        db.update('eventos', ev.id, { tentativas: JSON.stringify(tt.slice(-20)) });
        var tk = uid() + uid();
        db.insert('sessoes', { id: tk, pessoa_id: 'ev:' + ev.id, criado_em: agora(), nome: nome, telefone: tel });
        log(db, { nome: nome, telefone: tel }, 'Abriu o evento pelo link sem estar na equipe', ev.nome);
        return { token: tk, evento_id: ev.id, nome: nome, coord: false, fora: true };
      }
      var lista = json(ev.prestadores, []);
      lista.forEach(function (x) { if (x === pr || (x.nome === pr.nome)) x.telefone = tel; });
      db.update('eventos', ev.id, { prestadores: JSON.stringify(lista) });
      var x = pr.id ? porId(db.all('equipe'), pr.id) : acharNaEquipe(db, pr.nome);
      if (x && digitos(x.telefone) !== digitos(tel)) db.update('equipe', x.id, { telefone: tel });
      var token = uid() + uid();
      db.insert('sessoes', { id: token, pessoa_id: 'ev:' + ev.id, criado_em: agora(), nome: pr.nome, telefone: tel });
      log(db, { nome: pr.nome, telefone: tel }, 'Abriu o evento pelo link', ev.nome + (partesNome(nome).join(' ') !== partesNome(pr.nome).join(' ') ? ' (digitou ' + nome + ')' : ''));
      return { token: token, evento_id: ev.id, nome: pr.nome, coord: !!pr.coord };
    },

    linkEvento: function (db, p, s, quem) {
      pedeEquipe(s);
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      if (!ev.chave) { ev.chave = chaveNova(); db.update('eventos', ev.id, { chave: ev.chave }); }
      return { e: ev.id + '.' + ev.chave };
    },

    // Cadastro da equipe: coordenação (escala) ou Master. Pessoa nova precisa de nome completo, RG, CPF e Pix.
    salvarEquipe: function (db, p, s, quem) {
      pedeEscala(s);
      var x = p.pessoa || {}, nome = texto(x.nome, 120);
      if (partesNome(nome).length < 2) falha('Informe o nome completo.');
      var dados = { nome: nome, telefone: texto(x.telefone, 30), funcao: texto(x.funcao, 40), ativo: x.ativo === false ? 'nao' : 'sim', atualizado_em: agora() };
      if (x.nome_escala !== undefined) dados.nome_escala = texto(x.nome_escala, 60);
      if (x.rg !== undefined) dados.rg = texto(x.rg, 30);
      if (x.cpf !== undefined) dados.cpf = texto(x.cpf, 20);
      if (x.pix !== undefined) dados.pix = texto(x.pix, 120);
      if (dados.cpf) { if (!cpfOk(dados.cpf)) falha('CPF inválido. Confira os números.'); dados.cpf = fmtCpf(dados.cpf); }
      var dup = dados.cpf ? porCpf(db, dados.cpf, x.id) : null;
      // Quem foi tirado do cadastro volta com os dados novos, em vez de travar pelo CPF repetido.
      if (dup && dup.ativo === 'nao' && !x.id) {
        dados.ativo = 'sim'; dados.revisado = 'sim';
        if (!dados.rg) delete dados.rg; if (!dados.pix) delete dados.pix;
        db.update('equipe', dup.id, dados);
        log(db, quem, 'Voltou ao cadastro da equipe de eventos', nome);
        return { id: dup.id };
      }
      if (dup) falha('Esse CPF já está no cadastro de ' + dup.nome + (dup.ativo === 'nao' ? ' (tirado do cadastro)' : '') + '.');
      if (x.revisado) dados.revisado = 'sim';
      if (x.id) {
        if (!porId(db.all('equipe'), x.id)) falha('Pessoa não encontrada.');
        db.update('equipe', x.id, dados);
        log(db, quem, 'Alterou cadastro da equipe de eventos', nome + (dados.ativo === 'nao' ? ' (tirado do cadastro)' : ''));
        return { id: x.id };
      }
      if (!dados.rg || !dados.cpf || !dados.pix) falha('Para cadastrar pessoa nova informe nome completo, RG, CPF e chave Pix. Ou mande o link de cadastro para ela preencher.');
      var ja = acharNaEquipe(db, nome);
      if (ja && !ja.cpf) { db.update('equipe', ja.id, dados); log(db, quem, 'Completou cadastro da equipe de eventos', nome); return { id: ja.id }; }
      dados.id = uid(); dados.criado_em = agora(); dados.origem = 'manual'; dados.revisado = 'sim';
      db.insert('equipe', dados);
      log(db, quem, 'Cadastrou na equipe de eventos', nome);
      return { id: dados.id };
    },

    // Cola a lista de nomes do Montador de Escala (um por linha) para ligar ao cadastro.
    importarApelidos: function (db, p, s, quem) {
      pedeEscala(s);
      var r = aplicarApelidos(db, String(p.texto || '').split(/\r?\n/));
      log(db, quem, 'Ligou nomes do Montador de Escala ao cadastro', r.ligados + ' pessoas');
      return r;
    },

    fichaEquipe: function (db, p, s, quem) {
      pedeEscala(s);
      var x = porId(db.all('equipe'), p.id);
      if (!x) falha('Pessoa não encontrada.');
      log(db, quem, 'Consultou cadastro completo', x.nome);
      return { id: x.id, nome: x.nome, nome_escala: x.nome_escala || '', escala: nomeEscala(x), telefone: x.telefone || '', funcao: x.funcao || '', rg: x.rg || '', cpf: x.cpf || '', pix: x.pix || '',
        bloqueado: x.bloqueado === 'sim', motivo: x.motivo_bloqueio || '', bloqueado_por: x.bloqueado_por || '', origem: x.origem || '', novo: x.origem === 'link' && x.revisado !== 'sim',
        criado_em: x.criado_em || '', atualizado_em: x.atualizado_em || '', link_em: x.link_em || '', pix_anterior: x.pix_anterior || '', fora: x.ativo === 'nao', pendente: x.pendente ? json(x.pendente, null) : null };
    },

    // Atualização pedida pelo link: só vale depois de aprovada pela coordenação ou pelo Master.
    aprovarCadastro: function (db, p, s, quem) {
      pedeEscala(s);
      var x = porId(db.all('equipe'), p.id), n = x && x.pendente ? json(x.pendente, null) : null;
      if (!x || !n) falha('Não há atualização para aprovar neste cadastro.');
      if (!p.aprovar) { db.update('equipe', x.id, { pendente: '' }); log(db, quem, 'Recusou atualização de cadastro', x.nome); return true; }
      var d = { nome: texto(n.nome, 120) || x.nome, rg: texto(n.rg, 30) || x.rg, telefone: texto(n.telefone, 30) || x.telefone, funcao: texto(n.funcao, 40) || x.funcao, pix: texto(n.pix, 120) || x.pix,
        pendente: '', atualizado_em: agora(), link_em: agora(), revisado: 'sim' };
      var trocou = x.pix && !pixIgual(x.pix, d.pix);
      if (trocou) d.pix_anterior = x.pix;
      db.update('equipe', x.id, d);
      espalharCadastro(db, x.id, d);
      log(db, quem, 'Aprovou atualização de cadastro', d.nome + (trocou ? ' (trocou o Pix)' : ''));
      return true;
    },

    bloquearEquipe: function (db, p, s, quem) {
      pedeEscala(s);
      var x = porId(db.all('equipe'), p.id);
      if (!x) falha('Pessoa não encontrada.');
      if (p.bloquear) {
        var mot = texto(p.motivo, 500);
        if (mot.length < 3) falha('Escreva a justificativa do bloqueio.');
        db.update('equipe', x.id, { bloqueado: 'sim', motivo_bloqueio: mot, bloqueado_por: texto(p.who && p.who.nome, 80) + ' em ' + agora().slice(0, 10) });
        log(db, quem, 'Bloqueou pessoa da equipe', x.nome + ' — ' + mot);
      } else {
        db.update('equipe', x.id, { bloqueado: '', motivo_bloqueio: '', bloqueado_por: '' });
        log(db, quem, 'Desbloqueou pessoa da equipe', x.nome);
      }
      return true;
    },

    // Links de cadastro de uso único. Só a coordenação da equipe e o Master geram.
    // Com equipe_id, o link serve para atualizar o cadastro daquela pessoa; sem, para uma pessoa nova.
    // Cada link vale para um cadastro só e para de funcionar depois do envio.
    linkCadastro: function (db, p, s, quem) {
      pedeEscala(s);
      var alvo = p.equipe_id ? porId(db.all('equipe'), p.equipe_id) : null;
      if (p.equipe_id && !alvo) falha('Pessoa não encontrada.');
      if (alvo && alvo.bloqueado === 'sim') falha('Esta pessoa está bloqueada. Desbloqueie antes de mandar o link.');
      var c = { id: chaveNova(), equipe_id: alvo ? alvo.id : '', para: alvo ? alvo.nome : texto(p.para, 80), criado_por: texto(s.nome || semCochete(quem.nome), 80), criado_em: agora(), usado_em: '', usado_por: '', cancelado: '' };
      db.insert('convites', c);
      log(db, quem, alvo ? 'Gerou link para atualizar cadastro' : 'Gerou link de cadastro de pessoa nova', (c.para || 'sem nome') + ' (vale para um cadastro só)');
      return { chave: c.id, para: c.para, atualizar: !!alvo };
    },

    linksCadastro: function (db, p, s) {
      pedeEscala(s);
      return db.all('convites').filter(function (c) { return !c.usado_em && !c.cancelado; })
        .sort(function (a, b) { return String(b.criado_em).localeCompare(String(a.criado_em)); })
        .map(function (c) { return { chave: c.id, para: c.para || '', atualizar: !!c.equipe_id, criado_por: c.criado_por || '', criado_em: c.criado_em || '' }; });
    },

    cancelarLink: function (db, p, s, quem) {
      pedeEscala(s);
      var c = porId(db.all('convites'), texto(p.chave, 40));
      if (!c || c.usado_em || c.cancelado) falha('Este link já foi usado ou cancelado.');
      db.update('convites', c.id, { cancelado: agora() });
      log(db, quem, 'Cancelou link de cadastro', c.para || 'sem nome');
      return true;
    },

    // O formulário público confere o link antes de mostrar os campos.
    verCadastro: function (db, p) {
      var c = conviteValido(db, p.chave);
      var alvo = c.equipe_id ? porId(db.all('equipe'), c.equipe_id) : null;
      return { atualizar: !!alvo, nome: alvo ? String(alvo.nome).trim().split(/\s+/)[0] : '' };
    },

    cadastroNovo: function (db, p, s, quem) {
      var conv = conviteValido(db, p.chave);
      var x = p.pessoa || {}, nome = texto(x.nome, 120).replace(/\s+/g, ' ');
      var d = { nome: nome, rg: texto(x.rg, 30), cpf: texto(x.cpf, 20), telefone: texto(x.telefone, 30), funcao: texto(x.funcao, 40), pix: texto(x.pix, 120) };
      if (partesNome(nome).length < 2) falha('Digite seu nome completo.');
      if (d.rg.replace(/[^0-9a-z]/gi, '').length < 5) falha('Digite seu RG.');
      if (!cpfOk(d.cpf)) falha('CPF inválido. Confira os números.');
      if (digitos(d.telefone).length < 10) falha('Digite o telefone com DDD.');
      if (!d.funcao) falha('Informe sua função.');
      if (d.pix.length < 5) falha('Digite sua chave Pix.');
      d.cpf = fmtCpf(d.cpf);
      var quemC = { nome: nome + ' [cadastro pelo link de ' + (conv.criado_por || 'coordenação') + ']', telefone: d.telefone };
      function usado() { db.update('convites', conv.id, { usado_em: agora(), usado_por: nome }); }
      var alvo = conv.equipe_id ? porId(db.all('equipe'), conv.equipe_id) : null;
      var ja = porCpf(db, d.cpf);
      if (alvo) {
        // Link feito para uma pessoa: só ela usa (o CPF tem que ser o do cadastro).
        if (alvo.cpf && digitos(alvo.cpf) !== digitos(d.cpf) || ja && ja.id !== alvo.id) {
          log(db, quemC, 'Link de atualização recusado (CPF não confere)', alvo.nome);
          falha('O CPF não confere com o cadastro para o qual este link foi feito. Fale com quem mandou o link.');
        }
        ja = alvo;
      }
      if (ja && ja.bloqueado === 'sim') { log(db, quemC, 'Cadastro pelo link recusado (pessoa bloqueada)', nome); falha('Não foi possível concluir o cadastro. Fale com a coordenação.'); }
      if (ja && ja.ativo === 'nao') {
        // Tinha sido tirado do cadastro: volta com os dados novos, para a coordenação conferir.
        d.ativo = 'sim'; d.origem = 'link'; d.revisado = ''; d.pendente = ''; d.atualizado_em = agora();
        db.update('equipe', ja.id, d); usado();
        log(db, quemC, 'Voltou ao cadastro pelo link (tinha sido tirado)', nome);
        return { atualizado: true, aguardando: true };
      }
      if (ja && ja.cpf) {
        // Já tinha cadastro: os dados novos ficam guardados e só valem depois que a coordenação ou o Master aprovar.
        db.update('equipe', ja.id, { pendente: JSON.stringify({ nome: d.nome, rg: d.rg, telefone: d.telefone, funcao: d.funcao, pix: d.pix, em: agora() }) }); usado();
        log(db, quemC, 'Pediu atualização do próprio cadastro pelo link', ja.nome + (pixIgual(ja.pix, d.pix) ? '' : ' (quer trocar o Pix)'));
        return { atualizado: true, aguardando: true };
      }
      var mesmo = ja || acharNaEquipe(db, nome);
      if (mesmo && mesmo.bloqueado === 'sim') { log(db, quemC, 'Cadastro pelo link recusado (pessoa bloqueada)', nome); falha('Não foi possível concluir o cadastro. Fale com a coordenação.'); }
      d.ativo = 'sim'; d.origem = 'link'; d.revisado = ''; d.atualizado_em = agora();
      if (mesmo && !mesmo.cpf) { db.update('equipe', mesmo.id, d); usado(); log(db, quemC, 'Completou o próprio cadastro pelo link', nome); return true; }
      d.id = uid(); d.criado_em = agora();
      db.insert('equipe', d); usado();
      log(db, quemC, 'Fez o próprio cadastro pelo link', nome);
      return true;
    },

    importarEquipe: function (db, p, s, quem) {
      pedeCoord(s);
      var novos = [], vistos = {}, atual = 0;
      db.all('equipe').forEach(function (x) { vistos[partesNome(x.nome).join(' ')] = 1; });
      String(p.texto || '').split(/\r?\n/).forEach(function (linha) {
        var c = linha.split(/[;\t]/).map(function (v) { return texto(v, 80); });
        var nome = c[0].replace(/^[-•*\d.)\s]+/, '');
        var k = partesNome(nome).join(' ');
        if (!k || vistos[k]) return;
        vistos[k] = 1;
        novos.push({ id: uid(), nome: nome, telefone: c[1] || '', funcao: c[2] || '', ativo: 'sim', criado_em: agora() });
      });
      if (db.insertMany) db.insertMany('equipe', novos); else novos.forEach(function (n) { db.insert('equipe', n); });
      log(db, quem, 'Importou equipe de eventos', novos.length + ' pessoas');
      return { incluidos: novos.length };
    },

    login: function (db, p, s, quem) {
      var senha = texto(p.senha, 100);
      if (!senha) falha('Digite a senha.');
      var h = db.hash(senha);
      var master = getConfig(db, 'master_hash') || db.hash(SENHA_MASTER_INICIAL);
      var pessoaId = null, nome = '';
      if (h === master) { pessoaId = 'master'; nome = 'Master'; }
      else {
        var p2 = db.all('pessoas').filter(function (x) { return sim(x.ativo) && x.senha_hash === h; })[0];
        if (p2) { pessoaId = p2.id; nome = (sim(p2.coordenador) ? 'Master ' : p2.estoque !== 'nao' ? 'estoquista ' : 'coordenação ') + p2.nome; }
      }
      if (!pessoaId) { log(db, quem, 'Senha incorreta', ''); falha('Senha incorreta.'); }
      var token = uid() + uid();
      db.insert('sessoes', { id: token, pessoa_id: pessoaId, criado_em: agora() });
      log(db, quem, 'Entrou na área da equipe', 'como ' + nome);
      return { token: token };
    },

    sair: function (db, p, s, quem) {
      if (p.token && porId(db.all('sessoes'), p.token)) db.remove('sessoes', p.token);
      if (s) log(db, quem, 'Saiu da área da equipe', '');
      return true;
    },

    salvarItem: function (db, p, s, quem) {
      pedeInventario(s);
      var it = p.item || {};
      var nome = texto(it.nome, 120);
      if (!nome) falha('Dê um nome ao item.');
      var equip = it.tipo === 'equipamento';
      var dados = { nome: nome, categoria: texto(it.categoria, 60) || 'Outros', descricao: texto(it.descricao, 500), grupo: texto(it.grupo, 60) || 'Material', subgrupo: texto(it.subgrupo, 60),
        tipo: equip ? 'equipamento' : '', numero: equip ? texto(it.numero, 20) : '', custo: it.custo === '' || it.custo == null ? '' : String(Math.max(0, num(it.custo))),
        qtd_total: equip ? '1' : String(Math.max(0, Math.round(num(it.qtd_total)))) };
      if (it.fotoNova) dados.foto = db.salvarFoto(it.fotoNova, nome);
      var todos = db.all('itens').filter(function (x) { return sim(x.ativo); });
      function numeroUsado(n, exceto) {
        return todos.some(function (x) { return x.id !== exceto && x.tipo === 'equipamento' && x.nome.toLowerCase() === nome.toLowerCase() && String(x.numero) === String(n); });
      }
      if (it.id) {
        var antes = porId(db.all('itens'), it.id);
        if (!antes) falha('Item não encontrado.');
        if (equip && dados.numero && numeroUsado(dados.numero, it.id)) falha('Já existe "' + nome + '" com o número ' + dados.numero + '.');
        db.update('itens', it.id, dados);
        var mud = [];
        ['nome', 'numero', 'grupo', 'subgrupo', 'categoria', 'descricao', 'qtd_total', 'custo'].forEach(function (k) {
          if (String(antes[k] || '') !== String(dados[k] || '')) mud.push(k + ': "' + (antes[k] || '') + '" → "' + dados[k] + '"');
        });
        if (dados.foto) mud.push('nova foto');
        log(db, quem, 'Editou item do inventário', nomeItem(dados) + (mud.length ? ' (' + mud.join('; ') + ')' : ''));
        return { id: it.id };
      }
      dados.ativo = 'sim'; dados.criado_em = agora(); dados.foto = dados.foto || '';
      var chaveNome = function (x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); };
      var igual = !equip && todos.filter(function (x) { return x.tipo !== 'equipamento' && chaveNome(x.nome) === chaveNome(nome); })[0];
      if (igual) falha('Já existe "' + igual.nome + '" no inventário (grupo ' + (igual.grupo || 'Material') + '). Use o item que já existe.');
      if (!equip) {
        dados.id = uid(); db.insert('itens', dados);
        log(db, quem, 'Incluiu item no inventário', nome + ' (' + dados.qtd_total + ' un., ' + dados.categoria + ')');
        return { id: dados.id };
      }
      // equipamento: uma linha por unidade, cada uma com seu número
      var n = Math.min(50, Math.max(1, Math.round(num(it.unidades) || 1)));
      var maior = 0;
      todos.forEach(function (x) { if (x.tipo === 'equipamento' && x.nome.toLowerCase() === nome.toLowerCase()) maior = Math.max(maior, Math.round(num(x.numero))); });
      var ini = dados.numero ? Math.round(num(dados.numero)) : maior + 1;
      var novos = [], k = ini;
      while (novos.length < n) {
        var rotulo = dados.numero && n === 1 ? dados.numero : (k < 10 ? '0' + k : String(k));
        if (!numeroUsado(rotulo)) novos.push(Object.assign({}, dados, { id: uid(), numero: rotulo }));
        else if (n === 1 && dados.numero) falha('Já existe "' + nome + '" com o número ' + rotulo + '.');
        k++;
      }
      if (db.insertMany) db.insertMany('itens', novos); else novos.forEach(function (x) { db.insert('itens', x); });
      log(db, quem, 'Incluiu equipamento no inventário', nome + ' nº ' + novos.map(function (x) { return x.numero; }).join(', '));
      return { id: novos[0].id, criados: novos.length };
    },

    salvarVarios: function (db, p, s, quem) {
      pedeInventario(s);
      var grupo = texto(p.grupo, 60) || 'Material', cat = texto(p.categoria, 60) || 'Outros', sub = texto(p.subgrupo, 60);
      var existentes = {};
      db.all('itens').forEach(function (i) { if (sim(i.ativo)) existentes[String(i.nome).trim().toLowerCase()] = true; });
      var novos = [], repetidos = 0;
      String(p.texto || '').split(/\r?\n/).forEach(function (linha) {
        var partes = linha.split(/\t|;/);
        var nome = texto(partes[0], 120).replace(/\s+/g, ' ');
        if (!nome) return;
        var k = nome.toLowerCase();
        if (existentes[k]) { repetidos++; return; }
        existentes[k] = true;
        var q = Math.max(0, Math.round(num(partes[1] || 0)));
        novos.push({ id: uid(), nome: nome.charAt(0).toUpperCase() + nome.slice(1), categoria: cat, descricao: '', foto: '', grupo: grupo, subgrupo: sub,
          qtd_total: String(q), ativo: 'sim', criado_em: agora() });
      });
      if (!novos.length) falha(repetidos ? 'Todos esses itens já estão cadastrados.' : 'Cole pelo menos um nome de item.');
      if (novos.length > 300) falha('Cole no máximo 300 itens por vez.');
      if (db.insertMany) db.insertMany('itens', novos); else novos.forEach(function (n) { db.insert('itens', n); });
      log(db, quem, 'Incluiu vários itens no inventário', novos.length + ' itens no grupo ' + grupo + ': ' + novos.map(function (n) { return n.nome; }).join(', '));
      return { incluidos: novos.length, repetidos: repetidos };
    },

    moverItens: function (db, p, s, quem) {
      pedeInventario(s);
      var grupo = texto(p.grupo, 60), sub = texto(p.subgrupo, 60);
      if (!grupo) falha('Escolha o grupo.');
      var itens = db.all('itens'), nomes = [];
      (p.ids || []).forEach(function (id) {
        var it = porId(itens, id);
        if (it && (grupoDe(it) !== grupo || (it.subgrupo || '') !== sub)) { db.update('itens', id, { grupo: grupo, subgrupo: sub }); nomes.push(it.nome); }
      });
      if (nomes.length) log(db, quem, 'Mudou itens de grupo', nomes.join(', ') + ' → ' + grupo + (sub ? ' / ' + sub : ''));
      return true;
    },

    criarGrupo: function (db, p, s, quem) {
      pedeInventario(s);
      var g = texto(p.grupo, 60), sub = texto(p.subgrupo, 60);
      if (!g) falha('Dê um nome ao grupo.');
      if (sub) {
        var mapa = json(getConfig(db, 'subgrupos'), {});
        mapa[g] = mapa[g] || [];
        if (mapa[g].indexOf(sub) < 0 && (SUBGRUPOS[g] || []).indexOf(sub) < 0) { mapa[g].push(sub); setConfig(db, 'subgrupos', JSON.stringify(mapa)); log(db, quem, 'Criou subtítulo', g + ' / ' + sub); }
      }
      var lista = json(getConfig(db, 'grupos'), []);
      if (lista.indexOf(g) < 0 && GRUPOS.indexOf(g) < 0) { lista.push(g); setConfig(db, 'grupos', JSON.stringify(lista)); log(db, quem, 'Criou grupo', g); }
      return true;
    },

    excluirItem: function (db, p, s, quem) {
      pedeInventario(s);
      var it = porId(db.all('itens'), p.id);
      if (!it) falha('Item não encontrado.');
      if (reservas(db)[it.id]) falha('Este item está em um evento em andamento. Conclua o evento antes de excluir.');
      db.update('itens', it.id, { ativo: 'nao' });
      log(db, quem, 'Excluiu item do inventário', it.nome + ' (' + it.qtd_total + ' un.)');
      return true;
    },

    baixaItem: function (db, p, s, quem) {
      pedeInventario(s);
      var it = porId(db.all('itens'), p.id);
      if (!it) falha('Item não encontrado.');
      var q = Math.round(num(p.qtd));
      var tipoM = MOTIVOS.indexOf(p.tipo_motivo) >= 0 ? p.tipo_motivo : '', det = texto(p.motivo, 300);
      if (q <= 0) falha('Informe a quantidade a dar baixa.');
      if (!tipoM && !det) falha('Escolha o motivo da baixa.');
      if (tipoM === 'Outro' && !det) falha('Explique o motivo em poucas palavras.');
      var motivo = tipoM ? tipoM + (det ? ' — ' + det : '') : det;
      if (q > num(it.qtd_total)) falha('A baixa é maior que o total cadastrado (' + it.qtd_total + ').');
      db.update('itens', it.id, { qtd_total: String(num(it.qtd_total) - q) });
      db.insert('baixas', { id: uid(), item_id: it.id, item_nome: nomeItem(it), qtd: String(q), motivo: motivo,
        evento_id: '', por: quem.nome + ' ' + quem.telefone, em: agora(), custo: num(it.custo) ? String(q * num(it.custo)) : '' });
      log(db, quem, 'Deu baixa em item', q + ' × ' + it.nome + ' — ' + motivo);
      return true;
    },

    salvarEvento: function (db, p, s, quem) {
      pedeEquipe(s);
      var e = p.evento || {}, antigo = e.id ? porId(db.all('eventos'), e.id) : null;
      if (e.id && !antigo) falha('Evento não encontrado.');
      if (!antigo && s.papel !== 'master' && !((s.estoque || s.escala) && texto(e.agenda_id, 300))) falha('Só o Master cria eventos. Os outros abrem pelos eventos da agenda.');
      if (antigo && s.papel !== 'master') ['nome', 'data', 'local', 'obs', 'hora_inicio', 'hora_fim'].forEach(function (k) { e[k] = antigo[k] || ''; });
      var nome = texto(e.nome, 120);
      if (!nome) falha('Dê um nome ao evento.');
      var podeEquipe = s.escala && (!antigo || antigo.escala_status !== 'enviada' || s.papel === 'master');
      var prest = (e.prestadores || []).map(function (x) {
        var o = { id: texto(x.id, 40), nome: texto(x.nome, 120), telefone: texto(x.telefone, 30), secao: SETORES.indexOf(x.secao) >= 0 ? x.secao : 'Salão', funcao: soSetor(x.funcao) ? '' : texto(x.funcao, 60) };
        if (x.coord) o.coord = true;
        if (o.secao === 'Frete') {
          if (FRETE[x.frete]) o.frete = x.frete;
          var tv = String(x.valor == null ? '' : x.valor).replace(/[R$\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
          if (tv) {
            var v = Math.round(num(tv) * 100) / 100;
            if (!(v > 0)) falha('Valor combinado do frete de ' + (o.nome || 'quem faz o frete') + ' não entendido: use só números, ex.: 150 ou 150,50.');
            o.valor = String(v);
          }
        }
        return o;
      }).filter(function (x) { return x.nome; });
      if (!podeEquipe) prest = antigo ? json(antigo.prestadores, []) : [];
      if (podeEquipe) prest.forEach(function (x) {
        if (partesNome(x.nome).length < 2) falha('Informe nome e sobrenome de ' + x.nome + '.');
        var c = x.id ? porId(db.all('equipe'), x.id) : null;
        if (!c) { c = incluirNaEquipe(db, x.nome, x.telefone, '', quem); x.id = c.id; }
        if (c.bloqueado === 'sim' && !(antigo && json(antigo.prestadores, []).some(function (o) { return o.id === c.id; })))
          falha(c.nome + ' está bloqueado(a): ' + (c.motivo_bloqueio || 'sem justificativa') + '.');
        if (!x.telefone) x.telefone = c.telefone || '';
        x.apelido = nomeEscala(c);
      });
      var dados = { nome: nome, data: texto(e.data, 20), local: texto(e.local, 200), obs: texto(e.obs, 500),
        prestadores: JSON.stringify(prest), hora_inicio: texto(e.hora_inicio, 5), hora_fim: texto(e.hora_fim, 5) };
      if (e.id) {
        if (!porId(db.all('eventos'), e.id)) falha('Evento não encontrado.');
        db.update('eventos', e.id, dados);
        log(db, quem, 'Editou evento', nome + ' — prestadores: ' + prest.map(function (x) { return x.nome + ' ' + x.telefone + (freteTxt(x) ? ' (frete: ' + freteTxt(x) + ')' : ''); }).join(', '));
        if (antigo.status !== 'montando' || antigo.escala_status === 'enviada') sincEscalas(db, { id: e.id, nome: nome, data: dados.data, prestadores: dados.prestadores }, antigo.escala_por || texto(p.who && p.who.nome, 80));
        sincAgenda(db, e.id, quem);
        return { id: e.id };
      }
      dados.id = uid(); dados.chave = chaveNova(); dados.status = 'montando'; dados.criado_por = quem.nome; dados.criado_em = agora();
      dados.concluido_em = ''; dados.retorno_por = '';
      dados.agenda_id = texto(e.agenda_id, 300); dados.agenda_criado = dados.agenda_id ? 'nao' : '';
      if (dados.agenda_id && db.all('eventos').some(function (x) { return x.agenda_id === dados.agenda_id; }))
        falha('Esse compromisso da agenda já tem uma lista de material.');
      db.insert('eventos', dados);
      log(db, quem, dados.agenda_id ? 'Criou evento a partir da Agenda' : 'Criou evento', nome + ' (' + dados.data + ')');
      sincAgenda(db, dados.id, quem);
      return { id: dados.id };
    },

    excluirEvento: function (db, p, s, quem) {
      pedeCoord(s);
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      if (ev.status !== 'montando') falha('Só dá para excluir um evento que ainda não saiu.');
      db.removeWhere('evento_itens', function (l) { return l.evento_id === ev.id; });
      db.remove('eventos', ev.id);
      if (db.agenda && ev.agenda_id) {
        try { if (ev.agenda_criado === 'sim') db.agenda.remover(ev.agenda_id); } catch (e) {}
      }
      log(db, quem, 'Excluiu evento', ev.nome);
      return true;
    },

    salvarListaEvento: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.evento_id);
      if (!ev) falha('Evento não encontrado.');
      pedeListaEv(s, conv, ev);
      if (ev.status !== 'montando') falha('A saída deste evento já foi confirmada. A lista não pode mais ser alterada.');
      var itens = db.all('itens');
      var novas = [];
      (p.linhas || []).forEach(function (l) {
        var q = Math.round(num(l.qtd));
        if (q <= 0) return;
        var it = porId(itens, l.item_id);
        if (!it) return;
        if (it.tipo === 'equipamento') q = 1;
        novas.push({ id: uid(), evento_id: ev.id, item_id: it.id, item_nome: nomeItem(it), qtd_saida: String(q),
          qtd_retorno: '', justificativa: '', motivo: '' });
      });
      // Extras e conferência de chegada que já existiam continuam valendo (lista reaberta pelo estoque).
      var antigas = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; }), porItem = {};
      antigas.forEach(function (l) { porItem[l.item_id] = l; });
      novas.forEach(function (n) { var a = porItem[n.item_id]; if (a) { n.qtd_extra = a.qtd_extra || ''; n.extra_por = a.extra_por || ''; n.extra_em = a.extra_em || ''; n.qtd_chegada = a.qtd_chegada || ''; if (a.qtd_saida === n.qtd_saida) n.sep = a.sep || ''; delete porItem[n.item_id]; } });
      Object.keys(porItem).forEach(function (k) { var a = porItem[k]; if (num(a.qtd_extra) > 0) novas.push({ id: uid(), evento_id: ev.id, item_id: a.item_id, item_nome: a.item_nome, qtd_saida: '0', qtd_retorno: '', justificativa: '', motivo: '', qtd_extra: a.qtd_extra, extra_por: a.extra_por || '', extra_em: a.extra_em || '', qtd_chegada: '' }); });
      confere(db, ev, novas, itens);
      db.removeWhere('evento_itens', function (l) { return l.evento_id === ev.id; });
      novas.forEach(function (n) { db.insert('evento_itens', n); });
      if (s && (s.estoque || s.separa) && ev.lista_estoque !== 'sim') db.update('eventos', ev.id, { lista_estoque: 'sim' });
      log(db, quem, 'Montou lista de material', ev.nome + ': ' + novas.filter(function (n) { return num(n.qtd_saida) > 0; }).map(function (n) { return n.qtd_saida + ' × ' + n.item_nome; }).join(', '));
      sincAgenda(db, ev.id, quem);
      return true;
    },

    // Separação compartilhada (Versão 29.2): várias pessoas separam ao mesmo tempo. Cada quantidade grava na hora na lista,
    // com o nome de quem separou (coluna sep), e aparece para os colegas. Ninguém apaga o número de um colega sem ter visto
    // esse número (x.base = hora da anotação que a pessoa viu). A lista só sai quando alguém toca em "Fechar lista".
    anotarSeparacao: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.evento_id);
      if (!ev) falha('Evento não encontrado.');
      pedeListaEv(s, conv, ev);
      if (ev.status !== 'montando') return { fechado: true };
      var itens = db.all('itens'), por = semNomeExtra(quem.nome), feitos = [], conflitos = [], recusados = [];
      var linhas = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; });
      (p.itens || []).forEach(function (x) {
        var it = porId(itens, x.item_id); if (!it) return;
        var l = linhas.filter(function (y) { return y.item_id === it.id; })[0], ant = l ? json(l.sep, null) : null;
        if (ant) ant.q = num(l.qtd_saida);
        if (ant && x.em && ant.em && String(ant.em) > String(x.em)) { conflitos.push({ item_id: it.id, q: ant.q, por: ant.por, em: ant.em }); return; } // já tem uma anotação mais nova
        if (conflitoAnot(ant, x, por)) { conflitos.push({ item_id: it.id, q: ant.q, por: ant.por, em: ant.em }); return; } // um colega já separou: não apaga
        var q = Math.max(0, Math.round(num(x.qtd)));
        if (it.tipo === 'equipamento' && q > 1) q = 1;
        if (q > 0) {
          try { confere(db, ev, [{ item_id: it.id, qtd: q }], itens); }
          catch (er) { recusados.push({ item_id: it.id, erro: er.message }); return; }
        }
        var sep = JSON.stringify({ por: por, em: texto(x.em, 30) || agora() });
        if (l) {
          if (q > 0 || num(l.qtd_extra) > 0) db.update('evento_itens', l.id, { qtd_saida: String(q), sep: sep });
          else db.remove('evento_itens', l.id);
        } else if (q > 0) {
          db.insert('evento_itens', { id: uid(), evento_id: ev.id, item_id: it.id, item_nome: nomeItem(it), qtd_saida: String(q), qtd_retorno: '', justificativa: '', motivo: '', sep: sep });
        }
        feitos.push(q + ' × ' + nomeItem(it));
      });
      if (feitos.length) {
        if (s && (s.estoque || s.separa) && ev.lista_estoque !== 'sim') db.update('eventos', ev.id, { lista_estoque: 'sim' });
        log(db, quem, 'Separou material', ev.nome + ': ' + feitos.join(', '));
      }
      return { anotados: feitos.length, conflitos: conflitos, recusados: recusados };
    },

    confirmarSaida: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      pedeListaEv(s, conv, ev);
      if (ev.status !== 'montando') falha('A saída já foi confirmada.');
      var minhas = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; });
      if (!minhas.length) falha('A lista de material está vazia.');
      var conf = conferente(p, quem);
      confere(db, ev, minhas, db.all('itens'));
      db.update('eventos', ev.id, { status: 'em_evento', separado_por: texto(p.who && p.who.nome, 80), conferido_saida: conf });
      log(db, quem, 'Fechou a lista e liberou a saída', ev.nome + ' — separado por ' + texto(p.who && p.who.nome, 80) + ', conferido por ' + conf);
      sincEscalas(db, ev, texto(p.who && p.who.nome, 80));
      sincAgenda(db, ev.id, quem);
      return true;
    },

    // Evento de vários dias: copia a lista de material deste evento para outros dias (eventos separados).
    // Cada dia continua com a própria lista e pode ser alterado depois. Os dias ficam ligados (coluna serie)
    // para o estoque não contar o mesmo material duas vezes.
    repetirLista: function (db, p, s, quem) {
      if (!s) falha('Entre com sua senha na Área da equipe para repetir a lista em outros dias.');
      pedeLista(s, null, p.id);
      var todos = db.all('eventos'), orig = porId(todos, p.id);
      if (!orig) falha('Evento não encontrado.');
      var linhasO = db.all('evento_itens').filter(function (l) { return l.evento_id === orig.id; });
      if (!linhasO.length) falha('A lista de material deste evento está vazia.');
      var ids = (p.destinos || []).filter(function (id, i, a) { return id && id !== orig.id && a.indexOf(id) === i; });
      if (!ids.length) falha('Escolha pelo menos um dia para repetir a lista.');
      var modo = p.modo === 'juntar' ? 'juntar' : 'substituir', serie = orig.serie || orig.id, itens = db.all('itens'), plano = [];
      var dests = ids.map(function (id) {
        var d = porId(todos, id);
        if (!d) falha('Um dos eventos escolhidos não existe mais. Atualize a tela.');
        if (d.status !== 'montando') falha('"' + d.nome + '" (' + dataCurta(d.data) + ') já teve a saída confirmada. Reabra a lista dele antes de repetir.');
        return d;
      });
      // Primeiro confere tudo; só grava se todos os dias couberem no estoque.
      dests.forEach(function (d) {
        var q = {};
        if (modo === 'juntar') db.all('evento_itens').forEach(function (l) { if (l.evento_id === d.id) q[l.item_id] = num(l.qtd_saida); });
        linhasO.forEach(function (l) { q[l.item_id] = Math.max(q[l.item_id] || 0, num(l.qtd_saida)); });
        var novas = [];
        Object.keys(q).forEach(function (id) {
          var it = porId(itens, id), n = Math.round(q[id]); if (!it || n <= 0) return;
          if (it.tipo === 'equipamento') n = 1;
          novas.push({ id: uid(), evento_id: d.id, item_id: it.id, item_nome: nomeItem(it), qtd_saida: String(n), qtd_retorno: '', justificativa: '', motivo: '' });
        });
        try { confere(db, { id: d.id, data: d.data, serie: serie }, novas, itens); }
        catch (e) { falha(d.nome + ' (' + dataCurta(d.data) + '): ' + e.message); }
        plano.push({ d: d, novas: novas });
      });
      if (orig.serie !== serie) db.update('eventos', orig.id, { serie: serie });
      plano.forEach(function (x) {
        db.update('eventos', x.d.id, { serie: serie, lista_estoque: 'sim' });
        db.removeWhere('evento_itens', function (l) { return l.evento_id === x.d.id; });
        x.novas.forEach(function (n) { db.insert('evento_itens', n); });
        sincAgenda(db, x.d.id, quem);
      });
      log(db, quem, 'Repetiu a lista de material em outros dias', orig.nome + ' (' + dataCurta(orig.data) + ') → ' +
        dests.map(function (d) { return d.nome + ' (' + dataCurta(d.data) + ')'; }).join(', ') + (modo === 'juntar' ? ' — juntou com a lista que já existia' : ' — substituiu a lista que existia'));
      return { n: dests.length };
    },

    // Evento de vários dias: o material fica no local e passa para o dia seguinte sem nova conferência.
    // O dia atual fica concluído (tudo "passou adiante") e o próximo dia fica com o material no evento.
    passarMaterial: function (db, p, s, quem, conv) {
      var todos = db.all('eventos'), ev = porId(todos, p.id), prox = porId(todos, p.para);
      if (!ev) falha('Evento não encontrado.');
      // A equipe de qualquer um dos dois dias (pelo link do grupo) pode dar baixa no dia e passar o material adiante.
      if (s) pedeLista(s, null, ev.id);
      else if (!(conv && (conv.evento_id === ev.id || (prox && conv.evento_id === prox.id)))) falha('Só o estoque ou a equipe destes dias pode passar o material adiante.');
      if (ev.status !== 'em_evento') falha('Só dá para passar adiante o material de um dia que já saiu e ainda não voltou.');
      if (!prox || prox.id === ev.id || !ev.serie || prox.serie !== ev.serie) falha('Escolha o outro dia deste mesmo evento.');
      if (prox.status !== 'montando') falha('O dia ' + dataCurta(prox.data) + ' já está com o material.');
      var itens = db.all('itens'), todas = db.all('evento_itens');
      var la = todas.filter(function (l) { return l.evento_id === ev.id; }), lp = todas.filter(function (l) { return l.evento_id === prox.id; });
      if (!lp.length) falha('A lista de ' + dataCurta(prox.data) + ' está vazia. Repita ou separe a lista desse dia antes.');
      confere(db, prox, lp, itens);
      var antes = {}, mais = [], menos = [];
      la.forEach(function (l) { antes[l.item_id] = totalLinha(l); });
      lp.forEach(function (l) { var d = num(l.qtd_saida) - (antes[l.item_id] || 0); if (d > 0) mais.push(d + ' × ' + l.item_nome); delete antes[l.item_id]; });
      la.forEach(function (l) { var dp = lp.filter(function (x) { return x.item_id === l.item_id; })[0], d = totalLinha(l) - (dp ? num(dp.qtd_saida) : 0); if (d > 0) menos.push(d + ' × ' + l.item_nome); });
      la.forEach(function (l) { db.update('evento_itens', l.id, { qtd_retorno: String(totalLinha(l)), justificativa: '', motivo: '', perda: '', perda_por: '' }); });
      var por = texto(p.who && p.who.nome, 80);
      db.update('eventos', ev.id, { status: 'concluido', concluido_em: agora(), retorno_por: 'Ficou no local para ' + dataCurta(prox.data) + ' (' + por + ')', conferido_retorno: '' });
      db.update('eventos', prox.id, { status: 'em_evento', separado_por: por, conferido_saida: 'Continuou no local desde ' + dataCurta(ev.data) });
      log(db, quem, 'Material ficou no local para o dia seguinte', ev.nome + ' (' + dataCurta(ev.data) + ') → ' + prox.nome + ' (' + dataCurta(prox.data) + ')' +
        (mais.length ? ' | Levar a mais do depósito: ' + mais.join(', ') : '') + (menos.length ? ' | Voltar ao depósito: ' + menos.join(', ') : ''));
      sincEscalas(db, porId(db.all('eventos'), prox.id), por);
      sincAgenda(db, ev.id, quem); sincAgenda(db, prox.id, quem);
      return { mais: mais, menos: menos };
    },

    // Conferência na chegada ao evento: a equipe confirma se o material separado pelo estoque chegou certo.
    // Diferenças vão para a fila de conferência do estoque. A lista de saída não muda.
    conferirChegada: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      naEquipeDoEvento(s, conv, ev);
      if (ev.status !== 'em_evento') falha('A conferência da chegada é feita com o material já no evento.');
      var envio = {}, difs = [], contaram = [];
      (p.linhas || []).forEach(function (l) { envio[l.item_id] = l; });
      var linhas = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; });
      linhas.forEach(function (l) {
        var e = envio[l.item_id];
        if (!e || e.qtd === '' || e.qtd == null) falha('Informe quantos chegaram de "' + l.item_nome + '".');
        var q = Math.max(0, Math.round(num(e.qtd))), quemC = contouItem(json(l.parcial_chegada, null), q, quem);
        if (q !== totalLinha(l)) difs.push(l.item_nome + ': chegaram ' + q + ' de ' + totalLinha(l));
        contaram.push(quemC);
        db.update('evento_itens', l.id, { qtd_chegada: String(q), parcial_chegada: '', contou_chegada: quemC });
      });
      var alu = aluguelDe(ev);
      if (alu && (alu.itens.length || alu.fotos.length)) {
        var envA = {}; (p.aluguel || []).forEach(function (x) { envA[x.id] = x; });
        if (alu.itens.length) alu.itens.forEach(function (x) {
          var e = envA[x.id];
          if (!e || e.qtd === '' || e.qtd == null) falha('Material alugado: informe quantos chegaram de "' + x.nome + '".');
          x.chegada = String(Math.max(0, Math.round(num(e.qtd))));
          if (num(x.chegada) !== num(x.qtd)) difs.push('Alugado ' + x.nome + ': chegaram ' + x.chegada + ' de ' + x.qtd);
        });
        else if (!p.aluguel_ok) falha('Confira o material alugado com a foto da folha e marque que chegou tudo.');
        alu.chegada_ok = quem.nome;
        db.update('eventos', ev.id, { aluguel: JSON.stringify(alu) });
      }
      var obs = texto(p.obs, 500);
      db.update('eventos', ev.id, { chegada_por: quem.nome, chegada_em: agora(), chegada_status: difs.length || obs ? 'diferenca' : 'ok', chegada_obs: obs, chegada_revisao: '' });
      log(db, quem, 'Conferiu a chegada do material no evento', ev.nome + (difs.length ? ' — diferenças: ' + difs.join('; ') : ' — chegou tudo certo') + (obs ? ' | Obs.: ' + obs : '') + ' | Contado por ' + resumoQuem(contaram));
      return { difs: difs.length };
    },

    // Estoque confere as diferenças apontadas na chegada (fila de conferência).
    revisarChegada: function (db, p, s, quem) {
      pedeEquipe(s);
      if (!s.estoque) falha('Só o estoquista ou o Master marca a diferença da chegada como conferida. Passe a informação para eles.');
      var ev = porId(db.all('eventos'), p.id);
      if (!ev || ev.chegada_status !== 'diferenca') falha('Esta conferência já foi resolvida.');
      var nota = texto(p.nota, 300);
      db.update('eventos', ev.id, { chegada_status: 'revisada', chegada_revisao: quem.nome + (nota ? ': ' + nota : '') });
      log(db, quem, 'Conferiu as diferenças da chegada', ev.nome + (nota ? ' — ' + nota : ''));
      return true;
    },

    // Material enviado ou pedido depois do início do evento: entra como extra, sem mudar a lista de saída.
    adicionarExtra: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      naEquipeDoEvento(s, conv, ev);
      if (ev.status !== 'em_evento') falha('Extras são para o material enviado depois que a lista foi fechada. Antes disso, altere a lista.');
      var itens = db.all('itens'), linhas = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; }), add = [], checar = [];
      (p.linhas || []).forEach(function (x) {
        var q = Math.round(num(x.qtd)), it = porId(itens, x.item_id);
        if (q <= 0 || !it || !sim(it.ativo)) return;
        var l = linhas.filter(function (y) { return y.item_id === it.id; })[0];
        if (it.tipo === 'equipamento' && (l || q > 1)) { if (l) falha(nomeItem(it) + ' já está neste evento.'); q = 1; }
        add.push({ it: it, l: l, q: q }); checar.push({ item_id: it.id, qtd: (l ? totalLinha(l) : 0) + q });
      });
      if (!add.length) falha('Escolha pelo menos um item.');
      confere(db, ev, checar, itens);
      var por = texto(String(quem.nome || '').replace(/\s*\[.*\]\s*$/, ''), 60), em = agora();
      add.forEach(function (a) {
        if (a.l) db.update('evento_itens', a.l.id, { qtd_extra: String(num(a.l.qtd_extra) + a.q), extra_por: [a.l.extra_por, por].filter(Boolean).join(', '), extra_em: em });
        else db.insert('evento_itens', { id: uid(), evento_id: ev.id, item_id: a.it.id, item_nome: nomeItem(a.it), qtd_saida: '0', qtd_retorno: '', justificativa: '', motivo: '',
          qtd_extra: String(a.q), extra_por: por, extra_em: em, qtd_chegada: '' });
      });
      log(db, quem, 'Adicionou material extra no evento', ev.nome + ': ' + add.map(function (a) { return a.q + ' × ' + nomeItem(a.it); }).join(', '));
      sincAgenda(db, ev.id, quem);
      return true;
    },

    // Material alugado: o estoque fotografa a folha do fornecedor e (se quiser) digita os itens.
    fotoAluguel: function (db, p, s, quem) {
      if (!(s && (s.estoque || s.separa))) falha('Só o estoque registra o material alugado.');
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      var d = String(p.foto || '');
      if (!/^data:image\/[a-z]+;base64,/.test(d)) falha('Foto inválida.');
      if (d.length > 2500000) falha('Foto grande demais. Tente de novo.');
      var url = db.salvarFoto(d, 'Aluguel ' + ev.nome + ' ' + (ev.data || '')), lido = null;
      // A foto já monta a lista: se a leitura falhar, a foto fica salva e os itens podem ser digitados.
      if (db.lerTexto) { try { lido = lerFolha(db.lerTexto(d)); } catch (e) { lido = { erro: String(e && e.message || e).slice(0, 200) }; } }
      return { url: url, lido: lido };
    },
    salvarAluguel: function (db, p, s, quem) {
      if (!(s && (s.estoque || s.separa))) falha('Só o estoque registra o material alugado.');
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      if (ev.status === 'concluido') falha('Este evento já voltou.');
      var a = p.aluguel || {}, velho = aluguelDe(ev) || { itens: [] }, ant = {};
      velho.itens.forEach(function (x) { ant[x.id] = x; });
      var itens = (Array.isArray(a.itens) ? a.itens : []).map(function (x) {
        var o = { id: texto(x.id, 20) || uid(), nome: texto(x.nome, 120), qtd: String(Math.max(0, Math.round(num(x.qtd)))) };
        if (ant[o.id] && ant[o.id].chegada != null) o.chegada = ant[o.id].chegada;
        return o;
      }).filter(function (x) { return x.nome && num(x.qtd) > 0; }).slice(0, 80);
      var novo = { fornecedor: texto(a.fornecedor, 120), obs: texto(a.obs, 500), fotos: fotosAluguel(a.fotos), itens: itens, por: quem.nome, em: agora(), chegada_ok: velho.chegada_ok || '', retorno_ok: '' };
      db.update('eventos', ev.id, { aluguel: novo.fotos.length || itens.length || novo.fornecedor ? JSON.stringify(novo) : '' });
      log(db, quem, 'Registrou material alugado', ev.nome + ': ' + (novo.fornecedor ? novo.fornecedor + ' — ' : '') + (itens.length ? itens.map(function (x) { return x.qtd + ' × ' + x.nome; }).join(', ') : 'sem itens digitados') + ' — ' + novo.fotos.length + ' foto(s) da folha');
      return true;
    },

    // Quem fez a carga e a descarga (gente da equipe ou de fora): Master, coordenação ou o coordenador do evento.
    salvarCarga: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      if (!(s && (s.papel === 'master' || s.escala)) && !(conv && conv.coord && conv.evento_id === ev.id)) falha('Só o Master ou o coordenador do evento informa a carga e a descarga.');
      var c = texto(p.carga, 300), d = texto(p.descarga, 300);
      db.update('eventos', ev.id, { carga: c, descarga: d });
      log(db, quem, 'Informou carga e descarga', ev.nome + ' — carga: ' + (c || '(vazio)') + '; descarga: ' + (d || '(vazio)'));
      return true;
    },

    // Hora extra: quem da equipe ficou depois do horário e quantas horas. Master, coordenação ou o coordenador do evento.
    // Vale também depois do evento e da escala enviada (a hora extra só se sabe no fim). Vai para a aba escalas (coluna hora_extra).
    salvarHoraExtra: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      if (!(s && (s.papel === 'master' || s.escala)) && !(conv && conv.coord && conv.evento_id === ev.id)) falha('Só o Master, a coordenação ou o coordenador do evento informa a hora extra.');
      var prest = json(ev.prestadores, []), vistos = {};
      var pessoas = (p.pessoas || []).map(function (x) {
        var pr = prest.filter(function (y) { return y.nome === x.nome; })[0];
        if (!pr) falha((x.nome || 'Essa pessoa') + ' não está na equipe deste evento. Inclua na escala antes.');
        if (vistos[pr.nome]) return null; vistos[pr.nome] = 1;
        var h = lerHoras(x.horas);
        if (!(h > 0) || h > 24) falha('Informe quantas horas ' + (pr.apelido || curto(pr.nome)) + ' fez a mais (ex.: 2 ou 1h30).');
        return { nome: pr.nome, apelido: pr.apelido || curto(pr.nome), horas: Math.round(h * 100) / 100 };
      }).filter(Boolean);
      var obs = texto(p.obs, 300);
      db.update('eventos', ev.id, { hora_extra: pessoas.length ? JSON.stringify({ pessoas: pessoas, obs: obs, por: quem.nome, em: agora() }) : '' });
      log(db, quem, 'Informou hora extra', ev.nome + ' — ' + (pessoas.length ? pessoas.map(function (x) { return x.apelido + ' ' + horasTxt(x.horas); }).join(', ') + (obs ? ' (' + obs + ')' : '') : 'sem hora extra'));
      if (ev.status !== 'montando' || ev.escala_status === 'enviada') sincEscalas(db, porId(db.all('eventos'), ev.id), ev.escala_por || '');
      return true;
    },

    // Master corrige a quantidade que saiu depois do retorno (ex.: separaram 2, tiraram 1 antes de sair e a lista não foi ajustada).
    corrigirSaida: function (db, p, s, quem) {
      pedeCoord(s);
      var l = porId(db.all('evento_itens'), p.id);
      if (!l) falha('Item não encontrado na lista do evento.');
      var ev = porId(db.all('eventos'), l.evento_id);
      if (!ev || ev.status !== 'concluido') falha('Só dá para corrigir depois que o retorno foi registrado. Antes disso, reabra a lista.');
      if (l.perda === 'confirmada') falha('A perda deste item já foi confirmada e saiu do inventário. Não dá mais para corrigir por aqui.');
      var nova = Number(String(p.qtd_saida).replace(',', '.')), antes = num(l.qtd_saida), extra = num(l.qtd_extra), voltou = num(l.qtd_retorno), porque = texto(p.motivo, 200);
      if (!isFinite(nova) || nova < 0 || nova !== Math.floor(nova)) falha('Informe a quantidade que saiu de verdade.');
      if (nova + extra < voltou) falha('Voltaram ' + voltou + '. A quantidade que saiu' + (extra ? ' (mais ' + extra + ' de extra)' : '') + ' não pode ser menor que a que voltou.');
      if (nova === antes) falha('A quantidade que saiu já é ' + antes + '.');
      if (!porque) falha('Escreva em poucas palavras por que está corrigindo.');
      var dados = { qtd_saida: String(nova) };
      if (nova + extra === voltou) { dados.justificativa = ''; dados.motivo = ''; dados.perda = ''; dados.perda_por = ''; dados.fotos = ''; }
      db.update('evento_itens', l.id, dados);
      log(db, quem, 'Corrigiu a quantidade que saiu depois do retorno', ev.nome + ': ' + l.item_nome + ' — saiu ' + antes + ' corrigido para ' + nova + (extra ? ' (+' + extra + ' extra)' : '') + ' (voltou ' + voltou + '). ' + porque +
        (l.justificativa || l.motivo ? ' | Anotação anterior: ' + [l.motivo, l.justificativa].filter(Boolean).join(' — ') + (l.perda ? ' [' + l.perda + (l.perda_por ? ', ' + l.perda_por : '') + ']' : '') : ''));
      return true;
    },

    reabrirMontagem: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.id);
      if (!ev || ev.status !== 'em_evento') falha('Só dá para reabrir um evento que saiu e ainda não voltou.');
      if (!(s && (s.estoque || s.separa))) {
        if (ev.lista_estoque === 'sim') falha('Esta lista foi separada pelo estoque. Só o estoque pode reabrir. No evento, use “Conferir chegada” ou “Adicionar extra”.');
        if (!(s && s.escala)) pedeLista(s, conv, p.id);
      }
      db.update('eventos', ev.id, { status: 'montando' });
      log(db, quem, 'Reabriu a lista de material', ev.nome);
      sincAgenda(db, ev.id, quem);
      return true;
    },

    // Foto da justificativa de material que não voltou: sobe uma por vez, antes de enviar o retorno.
    fotoRetorno: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.evento_id);
      if (!ev) falha('Evento não encontrado.');
      if (ev.status !== 'em_evento') falha('Este evento não está aguardando retorno.');
      if (!s && !(conv && conv.evento_id === ev.id))
        falha('Só quem está na lista deste evento pode registrar o retorno. Abra pelo link enviado no grupo do evento.');
      var d = String(p.foto || '');
      if (!/^data:image\/[a-z]+;base64,/.test(d)) falha('Foto inválida.');
      if (d.length > 1500000) falha('Foto grande demais. Tente de novo.');
      var l = db.all('evento_itens').filter(function (x) { return x.evento_id === ev.id && x.item_id === p.item_id; })[0];
      return { url: db.salvarFoto(d, 'Retorno ' + ev.nome + ' ' + (ev.data || '') + ' - ' + (l ? l.item_nome : 'item')) };
    },

    // Evento cujo material já fica no local (ex.: degustação no Quartinho do buffet no Verde Vila): sem separação nem retorno (2026-11-15).
    materialNoLocal: function (db, p, s, quem) {
      if (!s || !(s.papel === 'master' || s.estoque)) falha('Só o Master ou o estoque marca que o material já fica no local.');
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      if (ev.status !== 'montando') falha('Este evento já tem material separado. Use o retorno normal.');
      if (db.all('evento_itens').some(function (l) { return l.evento_id === ev.id && num(l.qtd_saida) > 0; })) falha('Este evento tem lista de material. Apague a lista antes ou separe normalmente.');
      var onde = texto(p.onde, 120);
      db.update('eventos', ev.id, { status: 'concluido', concluido_em: agora(), retorno_por: 'Material fica no local' + (onde ? ': ' + onde : '') + ' (sem separação)', conferido_retorno: '' });
      log(db, quem, 'Marcou que o material fica no local', ev.nome + (onde ? ' — ' + onde : ''));
      sincAgenda(db, ev.id, quem);
      return true;
    },

    // Chegada: cada pessoa anota o que já contou (grava na hora; o envio final continua sendo conferirChegada).
    anotarChegada: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.evento_id);
      if (!ev) falha('Evento não encontrado.');
      naEquipeDoEvento(s, conv, ev);
      if (ev.status !== 'em_evento') return { fechado: true };
      var linhas = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; }), por = semNomeExtra(quem.nome), feitos = [], conflitos = [];
      (p.itens || []).forEach(function (x) {
        var l = linhas.filter(function (y) { return y.item_id === x.item_id; })[0];
        if (!l) return;
        var ant = json(l.parcial_chegada, null);
        if (ant && x.em && ant.em && String(ant.em) > String(x.em)) { conflitos.push({ item_id: l.item_id, q: ant.q, por: ant.por, em: ant.em }); return; }
        if (conflitoAnot(ant, x, por)) { conflitos.push({ item_id: l.item_id, q: ant.q, por: ant.por, em: ant.em }); return; } // um colega já contou: não apaga
        var vazio = x.qtd === '' || x.qtd == null;
        db.update('evento_itens', l.id, { parcial_chegada: vazio ? '' : JSON.stringify({ q: Math.max(0, Math.round(num(x.qtd))), por: por, em: texto(x.em, 30) || agora() }) });
        feitos.push((vazio ? 'apagou ' : num(x.qtd) + '/' + totalLinha(l) + ' ') + l.item_nome);
      });
      if (feitos.length) log(db, quem, 'Anotou a chegada do material', ev.nome + ': ' + feitos.join(', '));
      return { anotados: feitos.length, conflitos: conflitos };
    },

    // Cada pessoa anota as quantidades que já contou, em horários diferentes (2026-11-15). Não encerra o evento.
    anotarRetorno: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.evento_id);
      if (!ev) falha('Evento não encontrado.');
      if (ev.status !== 'em_evento') return { fechado: true };
      var prox = p.para ? porId(db.all('eventos'), p.para) : null;
      if (prox && (prox.serie !== ev.serie || !ev.serie)) prox = null;
      if (!s && !(conv && (conv.evento_id === ev.id || (prox && conv.evento_id === prox.id))))
        falha('Só quem está na lista deste evento pode anotar o retorno. Abra pelo link enviado no grupo do evento.');
      var linhas = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; }), por = semNomeExtra(quem.nome), feitos = [], conflitos = [];
      (p.itens || []).forEach(function (x) {
        var l = linhas.filter(function (y) { return y.item_id === x.item_id; })[0];
        if (!l) return;
        var vazio = x.qtd === '' || x.qtd == null;
        var dado = vazio ? '' : JSON.stringify({ q: Math.max(0, Math.round(num(x.qtd))), m: MOTIVOS.indexOf(x.motivo) >= 0 ? x.motivo : '', j: texto(x.justificativa, 500),
          f: fotosValidas(x.fotos), por: por, em: texto(x.em, 30) || agora() });
        var ant = json(l.parcial, null);
        if (ant && x.em && ant.em && String(ant.em) > String(x.em)) { conflitos.push({ item_id: l.item_id, q: ant.q, por: ant.por, em: ant.em }); return; } // já tem uma anotação mais nova
        if (conflitoAnot(ant, x, por)) { conflitos.push({ item_id: l.item_id, q: ant.q, por: ant.por, em: ant.em }); return; } // um colega já contou: não apaga
        db.update('evento_itens', l.id, { parcial: dado });
        feitos.push((vazio ? 'apagou ' : (num(x.qtd) + '/' + totalLinha(l) + ' ')) + l.item_nome);
      });
      if (feitos.length) log(db, quem, 'Anotou quantidades do retorno', ev.nome + ': ' + feitos.join(', '));
      return { anotados: feitos.length, conflitos: conflitos };
    },

    registrarRetorno: function (db, p, s, quem, conv) {
      var ev = porId(db.all('eventos'), p.evento_id);
      if (!ev) falha('Evento não encontrado.');
      if (ev.status !== 'em_evento') falha('Este evento não está aguardando retorno.');
      // Evento de vários dias: a contagem do fim do dia dá baixa nas perdas e o que sobrou vira o material do dia seguinte (2026-11-14).
      var prox = p.para ? porId(db.all('eventos'), p.para) : null;
      if (p.para && (!prox || prox.id === ev.id || !ev.serie || prox.serie !== ev.serie)) falha('Escolha o outro dia deste mesmo evento.');
      if (prox && prox.status !== 'montando') falha('O dia ' + dataCurta(prox.data) + ' já está com o material.');
      if (!s && !(conv && (conv.evento_id === ev.id || (prox && conv.evento_id === prox.id))))
        falha('Só quem está na lista deste evento pode registrar o retorno. Abra pelo link enviado no grupo do evento.');
      // Retorno final no dia errado (2026-11-15: lista final do dia 14 lançada no dia 13): se o evento continua em outro dia, pede confirmação.
      var depois = !prox && proximoDiaDaSerie(db, ev);
      if (depois && !p.encerrar) falha('Este evento continua em ' + dataCurta(depois.data) + '. Se o material ficou no local, use “Contagem do fim do dia” e registre o retorno final no dia ' + dataCurta(depois.data) + '.');
      var envio = {};
      (p.linhas || []).forEach(function (l) { envio[l.item_id] = l; });
      var linhas = db.all('evento_itens').filter(function (l) { return l.evento_id === ev.id; });
      var resumo = [], faltas = [], aMais = [], todosItens = db.all('itens'), confRet = conferente(p, quem), custoTotal = 0, contaram = [];
      linhas.forEach(function (l) {
        var itl = porId(todosItens, l.item_id), consumo = itl && CONSUMO.indexOf(grupoDe(itl)) >= 0;
        var e = envio[l.item_id];
        if (!e || e.qtd === '' || e.qtd == null) falha('Informe quantos voltaram de "' + l.item_nome + '".');
        var q = Math.max(0, Math.round(num(e.qtd)));
        var saiu = totalLinha(l);
        // Voltou mais do que saiu (ex.: a separação mandou a mais sem anotar): aceita e avisa o estoque, sem inventar falta.
        if (q > saiu && itl && itl.tipo === 'equipamento') falha('"' + l.item_nome + '" é equipamento numerado: volta 1 ou 0.');
        var just = texto(e.justificativa, 500), mot = MOTIVOS.indexOf(e.motivo) >= 0 ? e.motivo : '';
        if (q < saiu) {
          if (!mot && consumo) mot = 'Consumido';
          if (!mot && just) mot = 'Outro';
          if (!mot) falha('Escolha o motivo da falta de "' + l.item_nome + '".');
          if (mot === 'Outro' && !just) falha('Explique em poucas palavras o que aconteceu com "' + l.item_nome + '".');
        } else if (q > saiu) { mot = ''; aMais.push((q - saiu) + ' × ' + l.item_nome + (just ? ' (' + just + ')' : '')); }
        else { mot = ''; just = ''; }
        var fts = q < saiu ? fotosValidas(e.fotos) : [], quemC = contouItem(json(l.parcial, null), q, quem);
        contaram.push(quemC);
        db.update('evento_itens', l.id, { qtd_retorno: String(q), justificativa: just, motivo: mot, perda: q < saiu ? 'pendente' : '', perda_por: '', fotos: fts.length ? JSON.stringify(fts) : '', parcial: '', contou_retorno: quemC });
        resumo.push(q + '/' + saiu + ' ' + l.item_nome);
        if (q < saiu) {
          var custo = itl ? num(itl.custo) * (saiu - q) : 0; custoTotal += custo;
          faltas.push({ l: l, falta: saiu - q, just: mot + (just ? ' — ' + just : '') + (fts.length ? ' — ' + fts.length + (fts.length > 1 ? ' fotos' : ' foto') : ''), custo: custo });
        }
      });
      var alu = aluguelDe(ev), aluTxt = '';
      if (alu && (alu.itens.length || alu.fotos.length)) {
        var envA = {}; (p.aluguel || []).forEach(function (x) { envA[x.id] = x; });
        if (alu.itens.length) {
          alu.itens.forEach(function (x) {
            var e = envA[x.id];
            if (!e || e.qtd === '' || e.qtd == null) falha('Material alugado: informe quantos voltaram de "' + x.nome + '".');
            x.retorno = String(Math.max(0, Math.round(num(e.qtd))));
          });
          aluTxt = ' | Alugado: ' + alu.itens.map(function (x) { return x.retorno + '/' + x.qtd + ' ' + x.nome; }).join(', ');
        } else {
          if (!p.aluguel_ok) falha('Confira o material alugado com a folha e marque que voltou tudo.');
          aluTxt = ' | Alugado: conferido com a folha';
        }
        alu.retorno_ok = quem.nome; db.update('eventos', ev.id, { aluguel: JSON.stringify(alu) });
      }
      var passou = '';
      if (prox) passou = passarAdiante(db, ev, prox, alu, quem);
      db.update('eventos', ev.id, { status: 'concluido', concluido_em: agora(), conferido_retorno: confRet,
        retorno_por: prox ? 'Ficou no local para ' + dataCurta(prox.data) + ' — contado por ' + String(quem.nome || '').replace(/\s*\[.*\]\s*$/, '') : quem.nome + ' ' + quem.telefone });
      log(db, quem, prox ? 'Contou o material no fim do dia (ficou no local)' : 'Registrou retorno do material', ev.nome + (prox ? ' (' + dataCurta(ev.data) + ' → ' + dataCurta(prox.data) + ')' : '') + ': ' + resumo.join(', ') + aluTxt + passou +
        (aMais.length ? ' | Voltaram a mais (conferir a saída): ' + aMais.join('; ') : '') +
        (faltas.length ? ' | Faltas (aguardando confirmação do Master/estoque): ' + faltas.map(function (f) { return f.falta + ' × ' + f.l.item_nome + ' (' + f.just + ')'; }).join('; ') : '') +
        (custoTotal ? ' | Custo das perdas: ' + moeda(custoTotal) : '') + ' | Contado por ' + resumoQuem(contaram) + ' | Conferido por ' + confRet);
      sincAgenda(db, ev.id, quem);
      if (prox) sincAgenda(db, prox.id, quem);
      return true;
    },

    enviarEscala: function (db, p, s, quem) {
      pedeEscala(s);
      var ev = porId(db.all('eventos'), p.id);
      if (!ev) falha('Evento não encontrado.');
      var prest = json(ev.prestadores, []);
      if (!prest.length) falha('A equipe deste evento está vazia.');
      if (p.reabrir) {
        pedeCoord(s);
        db.update('eventos', ev.id, { escala_status: '' });
        db.removeWhere('escalas', function (r) { return r.evento_id === ev.id; });
        log(db, quem, 'Reabriu a escala', ev.nome);
        return true;
      }
      if (ev.escala_status === 'enviada') falha('A escala deste evento já foi enviada.');
      var em = agora(), por = texto(p.who && p.who.nome, 80), sem = semanaEscala(ev.data);
      db.update('eventos', ev.id, { escala_status: 'enviada', escala_por: por, escala_em: em });
      sincEscalas(db, ev, por);
      log(db, quem, 'Confirmou e enviou a escala', ev.nome + ' (' + ev.data + '): ' + prest.map(function (x) { return x.nome + (x.secao ? ' / ' + x.secao : '') + (x.funcao ? ' / ' + x.funcao : ''); }).join(', '));
      return true;
    },

    confirmarPerda: function (db, p, s, quem) {
      pedeEquipe(s);
      if (!s.estoque) falha('Só o estoquista ou o Master confirma a perda ou marca como encontrado. Passe a informação para eles.');
      var l = porId(db.all('evento_itens'), p.id);
      if (!l || l.perda !== 'pendente') falha('Esta perda já foi resolvida.');
      var ev = porId(db.all('eventos'), l.evento_id) || { nome: '' }, it = porId(db.all('itens'), l.item_id);
      var f = totalLinha(l) - num(l.qtd_retorno), nome = it ? nomeItem(it) : l.item_nome;
      var motivo = [l.motivo, l.justificativa].filter(Boolean).join(' — ');
      if (!p.confirmar) {
        db.update('evento_itens', l.id, { perda: 'recusada', perda_por: quem.nome });
        log(db, quem, 'Perda não confirmada (material encontrado)', ev.nome + ': ' + f + ' × ' + nome);
        return true;
      }
      var custo = it ? num(it.custo) * f : 0;
      if (it) {
        if (it.tipo === 'equipamento') db.update('itens', it.id, { ativo: 'nao' });
        else db.update('itens', it.id, { qtd_total: String(Math.max(0, num(it.qtd_total) - f)) });
      }
      db.insert('baixas', { id: uid(), item_id: l.item_id, item_nome: nome, qtd: String(f), motivo: 'Evento ' + ev.nome + ': ' + motivo,
        evento_id: l.evento_id, por: quem.nome + ' ' + quem.telefone, em: agora(), custo: custo ? String(custo) : '' });
      db.update('evento_itens', l.id, { perda: 'confirmada', perda_por: quem.nome });
      log(db, quem, 'Confirmou perda e excluiu do inventário geral', ev.nome + ': ' + f + ' × ' + nome + ' (' + motivo + ')' + (custo ? ' | ' + moeda(custo) : ''));
      return true;
    },

    // Versão 29.3: contagem errada no buffet. O estoquista ou o Master confirma que foi enviado a menos (ou a mais) do que
    // está na lista: a quantidade que saiu passa a ser a que voltou e nada sai do inventário (não é perda).
    contagemErrada: function (db, p, s, quem) {
      pedeEquipe(s);
      if (!s.estoque) falha('Só o estoquista ou o Master confirma a contagem errada. Passe a informação para eles.');
      var l = porId(db.all('evento_itens'), p.id);
      if (!l) falha('Item não encontrado na lista do evento.');
      if (l.perda === 'confirmada') falha('A perda deste item já foi confirmada e saiu do inventário.');
      if (l.perda === 'contagem' || l.perda === 'recusada') falha('Este item já foi resolvido.');
      if (l.qtd_retorno === '' || l.qtd_retorno == null) falha('O retorno deste item ainda não foi registrado.');
      var ev = porId(db.all('eventos'), l.evento_id) || { nome: '' }, antes = num(l.qtd_saida), extra = num(l.qtd_extra), voltou = num(l.qtd_retorno);
      var nova = voltou - extra;
      if (nova < 0) falha('Voltaram ' + voltou + ', menos que o extra (' + extra + '). Confira e use “Confirmar perda” ou “Foi encontrado”.');
      if (nova === antes) falha('A quantidade que saiu já é ' + antes + '.');
      db.update('evento_itens', l.id, { qtd_saida: String(nova), perda: 'contagem', perda_por: quem.nome });
      log(db, quem, 'Confirmou contagem errada no buffet (sem baixa no inventário)', ev.nome + ': ' + l.item_nome + ' — saída corrigida de ' + antes + ' para ' + nova + (extra ? ' (+' + extra + ' extra)' : '') +
        ' (voltou ' + voltou + ', foi enviado a ' + (nova < antes ? 'menos' : 'mais') + ')' + (l.motivo || l.justificativa ? ' | Anotação: ' + [l.motivo, l.justificativa].filter(Boolean).join(' — ') : ''));
      return true;
    },

    salvarPessoa: function (db, p, s, quem) {
      pedeCoord(s);
      var x = p.pessoa || {};
      var nome = texto(x.nome, 80);
      if (!nome) falha('Informe o nome do estoquista.');
      var dados = { nome: nome, telefone: texto(x.telefone, 30), pode_inventario: sim(x.pode_inventario) ? 'sim' : 'nao', coordenador: sim(x.coordenador) ? 'sim' : 'nao',
        escala: sim(x.escala) ? 'sim' : 'nao', estoque: x.estoque === false ? 'nao' : 'sim', separa: sim(x.separa) ? 'sim' : 'nao', ativo: x.ativo === false ? 'nao' : 'sim' };
      if (dados.estoque === 'nao' && dados.escala === 'nao' && dados.coordenador === 'nao') falha('Marque pelo menos uma função: estoque, escala ou Master.');
      var senha = texto(x.senha, 100);
      if (senha) {
        if (senha.length < 4) falha('A senha precisa ter pelo menos 4 caracteres.');
        var h = db.hash(senha);
        var master = getConfig(db, 'master_hash') || db.hash(SENHA_MASTER_INICIAL);
        var repetida = h === master || db.all('pessoas').some(function (o) { return o.id !== x.id && o.senha_hash === h; });
        if (repetida) falha('Essa senha já está em uso. Escolha outra.');
        dados.senha_hash = h;
      }
      if (x.id) {
        if (!porId(db.all('pessoas'), x.id)) falha('Pessoa não encontrada.');
        db.update('pessoas', x.id, dados);
        log(db, quem, 'Alterou acesso da equipe', nome + ' — master: ' + dados.coordenador + ', inventário: ' + dados.pode_inventario + ', ativo: ' + dados.ativo + (senha ? ', senha trocada' : ''));
        return true;
      }
      if (!senha) falha('Defina uma senha pessoal para o estoquista.');
      dados.id = uid(); dados.criado_em = agora();
      db.insert('pessoas', dados);
      log(db, quem, 'Cadastrou pessoa da equipe', nome + ' ' + dados.telefone + ' — master: ' + dados.coordenador + ', inventário: ' + dados.pode_inventario);
      return true;
    },

    trocarMaster: function (db, p, s, quem) {
      pedeCoord(s);
      var nova = texto(p.nova, 100);
      if (nova.length < 6) falha('A senha master precisa ter pelo menos 6 caracteres.');
      var h = db.hash(nova);
      if (db.all('pessoas').some(function (o) { return o.senha_hash === h; })) falha('Essa senha já é de um estoquista. Escolha outra.');
      setConfig(db, 'master_hash', h);
      log(db, quem, 'Trocou a senha master', '');
      return true;
    },

    listarAgenda: function (db, p, s) {
      pedeEquipe(s);
      if (!s.estoque && !s.escala) pedeEstoque(s);
      if (!db.agenda) falha('A Agenda não está ligada.');
      var usados = {};
      db.all('eventos').forEach(function (e) { if (e.agenda_id) usados[e.agenda_id] = e.id; });
      return db.agenda.listar(366, 90).map(function (c) { c.evento_id = usados[c.id] || ''; return c; });
    },

    infoAgenda: function (db, p, s) {
      pedeCoord(s);
      if (!db.agenda) falha('A Agenda não está ligada.');
      return db.agenda.info();
    },

    definirAgenda: function (db, p, s, quem) {
      pedeCoord(s);
      var id = texto(p.agenda_id, 300);
      setConfig(db, 'agenda_id', id || 'principal');
      log(db, quem, 'Escolheu a agenda dos eventos', id || 'agenda principal da conta');
      return true;
    },

    salvarContagem: function (db, p, s, quem) {
      pedeEstoque(s);
      var ajustar = !!p.ajustar;
      if (ajustar) pedeInventario(s);
      var itens = db.all('itens'), fora = foraDoDeposito(db), em = agora(), regs = [], difs = [], porNome = quem.nome + ' ' + quem.telefone;
      (p.linhas || []).forEach(function (l) {
        var it = porId(itens, l.item_id);
        if (!it || !sim(it.ativo) || l.contado === '' || l.contado == null) return;
        var contado = Math.max(0, Math.round(num(l.contado)));
        var esperado = Math.max(0, num(it.qtd_total) - (fora[it.id] || 0)), dif = contado - esperado;
        regs.push({ id: uid(), em: em, por: porNome, item_id: it.id, item_nome: nomeItem(it), sistema: String(esperado), contado: String(contado),
          diferenca: String(dif), ajustado: ajustar && dif ? 'sim' : 'nao' });
        if (dif) difs.push({ it: it, dif: dif, esperado: esperado, contado: contado });
      });
      if (!regs.length) falha('Digite a quantidade contada de pelo menos um item.');
      if (db.insertMany) db.insertMany('contagens', regs); else regs.forEach(function (r) { db.insert('contagens', r); });
      if (ajustar) difs.forEach(function (d) {
        db.update('itens', d.it.id, { qtd_total: String(Math.max(0, num(d.it.qtd_total) + d.dif)) });
        if (d.dif < 0) db.insert('baixas', { id: uid(), item_id: d.it.id, item_nome: nomeItem(d.it), qtd: String(-d.dif), motivo: 'Contagem física: faltaram ' + (-d.dif),
          evento_id: '', por: porNome, em: em, custo: num(d.it.custo) ? String(-d.dif * num(d.it.custo)) : '' });
      });
      setConfig(db, 'ultima_contagem', JSON.stringify({ em: em, por: texto(p.who && p.who.nome, 80), itens: regs.length, diferencas: difs.length }));
      log(db, quem, ajustar ? 'Fez contagem física e corrigiu o estoque' : 'Fez contagem física', regs.length + ' itens contados, ' + difs.length + ' com diferença' +
        (difs.length ? ': ' + difs.slice(0, 40).map(function (d) { return nomeItem(d.it) + ' (sistema ' + d.esperado + ', contado ' + d.contado + ')'; }).join('; ') : ''));
      return { contados: regs.length, diferencas: difs.map(function (d) { return { nome: nomeItem(d.it), esperado: d.esperado, contado: d.contado, dif: d.dif }; }) };
    },

    historico: function (db, p, s) {
      pedeCoord(s);
      return { log: db.ultimos('log', 400), baixas: db.ultimos('baixas', 200) };
    }
  };

  function handle(db, acao, p) {
    p = p || {};
    if (!acoes[acao]) falha('Ação desconhecida.');
    var s = sessao(db, p.token), conv = null;
    if (s && s.papel === 'prestador') { conv = s; s = null; }
    var quem = quemDe(p, s);
    if (conv) quem = { nome: conv.nome + (conv.coord ? ' [coordenador do evento]' : ' [prestador]'), telefone: conv.telefone || quem.telefone };
    return acoes[acao](db, p, s, quem, conv);
  }

  var TABELAS = {
    itens: ['id', 'nome', 'categoria', 'descricao', 'foto', 'qtd_total', 'ativo', 'criado_em', 'grupo', 'subgrupo', 'tipo', 'numero', 'custo'],
    eventos: ['id', 'nome', 'data', 'local', 'obs', 'prestadores', 'status', 'criado_por', 'criado_em', 'concluido_em', 'retorno_por',
      'hora_inicio', 'hora_fim', 'agenda_id', 'agenda_criado', 'separado_por', 'conferido_saida', 'conferido_retorno', 'chave',
      'escala_status', 'escala_por', 'escala_em', 'carga', 'descarga', 'serie',
      'lista_estoque', 'chegada_por', 'chegada_em', 'chegada_status', 'chegada_obs', 'chegada_revisao', 'aluguel', 'tentativas', 'hora_extra'],
    evento_itens: ['id', 'evento_id', 'item_id', 'item_nome', 'qtd_saida', 'qtd_retorno', 'justificativa', 'motivo', 'perda', 'perda_por', 'fotos',
      'qtd_extra', 'extra_por', 'extra_em', 'qtd_chegada', 'parcial', 'parcial_chegada', 'contou_chegada', 'contou_retorno', 'sep'],
    baixas: ['id', 'item_id', 'item_nome', 'qtd', 'motivo', 'evento_id', 'por', 'em', 'custo'],
    contagens: ['id', 'em', 'por', 'item_id', 'item_nome', 'sistema', 'contado', 'diferenca', 'ajustado'],
    pessoas: ['id', 'nome', 'telefone', 'senha_hash', 'pode_inventario', 'ativo', 'criado_em', 'coordenador', 'escala', 'estoque', 'separa'],
    sessoes: ['id', 'pessoa_id', 'criado_em', 'nome', 'telefone'],
    equipe: ['id', 'nome', 'telefone', 'funcao', 'ativo', 'criado_em', 'rg', 'cpf', 'pix', 'bloqueado', 'motivo_bloqueio', 'bloqueado_por', 'origem', 'revisado', 'atualizado_em', 'nome_escala', 'link_em', 'pix_anterior', 'pendente'],
    escalas: ['id', 'evento_id', 'semana', 'data', 'evento', 'nome', 'secao', 'funcao', 'coordenador', 'enviado_em', 'enviado_por', 'frete', 'valor', 'hora_extra'],
    convites: ['id', 'equipe_id', 'para', 'criado_por', 'criado_em', 'usado_em', 'usado_por', 'cancelado'],
    config: ['id', 'valor'],
    log: ['id', 'em', 'nome', 'telefone', 'acao', 'detalhe']
  };

  return { handle: handle, TABELAS: TABELAS, SENHA_MASTER_INICIAL: SENHA_MASTER_INICIAL };
})();

// ---- Google Apps Script: dados na Planilha, fotos no Google Drive ----

function doGetApp_(e) {
  if (e && e.parameter && e.parameter.acao) return apiRemoto_(e.parameter);
  var out = HtmlService.createHtmlOutput(APP_HTML)
    .setTitle('Gastrônomos: Equipe e Material de Eventos')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  try { out.setFaviconUrl('https://raw.githubusercontent.com/gastronomosculinaria/lista-material-eventos/main/marca/icone-64.png'); } catch (e) {}
  return out;
}

// Rode esta função uma vez pelo editor (botão Executar) para criar as abas.
function configurarApp_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(CORE.TABELAS).forEach(function (nome) { abaDe_(ss, nome); });
  pastaFotos_();
  CalendarApp.getDefaultCalendar(); // pede permissão para usar a Agenda
  return 'Pronto. Agora publique: Implantar > Nova implantação > App da Web.';
}

// Leituras não esperam na fila; ações que gravam usam a trava e já devolvem os dados atualizados
// (estado), poupando uma segunda ida ao servidor.
var LEITURAS_ = { carregar: 1, listarAgenda: 1, infoAgenda: 1, historico: 1, linksCadastro: 1, verCadastro: 1 };
var SEM_ESTADO_ = { entrar: 1, login: 1, sair: 1, entrarEvento: 1, fichaEquipe: 1, linkCadastro: 1, cadastroNovo: 1, cancelarLink: 1 };
// RG, CPF e Pix não ficam guardados no cache de repetição
var SEM_CACHE_ = { fichaEquipe: 1 };
function apiApp_(acao, payload) {
  var lock = LockService.getScriptLock(), travado = false;
  function travar() { if (!travado) { lock.waitLock(20000); travado = true; } }
  try {
    var leitura = !!LEITURAS_[acao];
    if (!leitura) travar();
    // Sinal ruim: o celular pode reenviar o mesmo pedido. O código do pedido (rid) evita gravar duas vezes.
    var rid = !leitura && !SEM_CACHE_[acao] && payload && payload.rid ? 'rid_' + String(payload.rid).slice(0, 40) : '', cache = CacheService.getScriptCache();
    if (rid) { var ja = cache.get(rid); if (ja) return JSON.parse(ja); }
    var db = novoDb_(); db.travar = travar;
    var r = { ok: true, data: CORE.handle(db, acao, payload) };
    if (rid) try { cache.put(rid, JSON.stringify({ ok: true, data: r.data }), 1800); } catch (e) {}
    if (!leitura && !SEM_ESTADO_[acao]) {
      try { var db2 = novoDb_(); db2.travar = travar; r.estado = CORE.handle(db2, 'carregar', payload); } catch (e) {}
    }
    return r;
  } catch (e) {
    return { ok: false, erro: e && e.message ? e.message : String(e) };
  } finally {
    if (travado) try { lock.releaseLock(); } catch (e) {}
  }
}

function abaDe_(ss, nome) {
  var sh = ss.getSheetByName(nome);
  var cab = CORE.TABELAS[nome];
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), cab.length).setNumberFormat('@');
  } else if (sh.getLastColumn() < cab.length) {
    // versão nova com colunas a mais: atualiza o cabeçalho
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold');
    sh.getRange(1, 1, sh.getMaxRows(), cab.length).setNumberFormat('@');
  }
  return sh;
}

function pastaFotos_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PASTA_FOTOS');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var pasta = DriveApp.createFolder('Inventário Buffet - Fotos');
  props.setProperty('PASTA_FOTOS', pasta.getId());
  return pasta;
}

function novoDb_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var cache = {};
  function aba(t) { return abaDe_(ss, t); }
  function ler(t) {
    if (cache[t]) return cache[t];
    var sh = aba(t), cab = CORE.TABELAS[t], n = sh.getLastRow() - 1;
    var linhas = n > 0 ? sh.getRange(2, 1, n, cab.length).getDisplayValues() : [];
    cache[t] = linhas.map(function (r, i) {
      var o = { _linha: i + 2 };
      cab.forEach(function (c, j) { o[c] = r[j]; });
      return o;
    }).filter(function (o) { return o.id; });
    return cache[t];
  }
  function linhaDe(t, o) { return CORE.TABELAS[t].map(function (c) { return o[c] == null ? '' : String(o[c]); }); }
  return {
    all: function (t) { return ler(t); },
    esquecer: function (t) { delete cache[t]; },
    insert: function (t, o) {
      var sh = aba(t);
      sh.appendRow(linhaDe(t, o));
      delete cache[t];
    },
    insertMany: function (t, lista) {
      if (!lista.length) return;
      var sh = aba(t);
      sh.getRange(sh.getLastRow() + 1, 1, lista.length, CORE.TABELAS[t].length).setValues(lista.map(function (o) { return linhaDe(t, o); }));
      delete cache[t];
    },
    update: function (t, id, patch) {
      var o = ler(t).filter(function (x) { return x.id === id; })[0];
      if (!o) return;
      Object.keys(patch).forEach(function (k) { o[k] = patch[k]; });
      aba(t).getRange(o._linha, 1, 1, CORE.TABELAS[t].length).setValues([linhaDe(t, o)]);
    },
    remove: function (t, id) {
      var o = ler(t).filter(function (x) { return x.id === id; })[0];
      if (!o) return;
      aba(t).deleteRow(o._linha);
      delete cache[t];
    },
    removeWhere: function (t, fn) {
      var alvo = ler(t).filter(fn).map(function (o) { return o._linha; }).sort(function (a, b) { return b - a; });
      var sh = aba(t);
      alvo.forEach(function (n) { sh.deleteRow(n); });
      delete cache[t];
    },
    ultimos: function (t, n) {
      var sh = aba(t), cab = CORE.TABELAS[t], total = sh.getLastRow() - 1;
      if (total <= 0) return [];
      var ini = Math.max(2, sh.getLastRow() - n + 1);
      return sh.getRange(ini, 1, sh.getLastRow() - ini + 1, cab.length).getDisplayValues().map(function (r) {
        var o = {}; cab.forEach(function (c, j) { o[c] = r[j]; }); return o;
      }).reverse();
    },
    hash: function (s) {
      var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'buffet:' + s, Utilities.Charset.UTF_8);
      return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join('');
    },
    agenda: agenda_(function () { var r = ler('config').filter(function (o) { return o.id === 'agenda_id'; })[0]; return r ? r.valor : ''; }),
    salvarFoto: function (dataUrl, nome) {
      var m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(dataUrl || '');
      if (!m) throw new Error('Foto inválida.');
      var blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nome + '.jpg');
      var f = pastaFotos_().createFile(blob);
      f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return 'https://drive.google.com/thumbnail?id=' + f.getId() + '&sz=w800';
    },
    // Leitura do texto de uma foto (OCR do Google Drive): sobe a imagem como Documento, lê o texto e apaga o documento.
    lerTexto: function (dataUrl) {
      var m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(dataUrl || '');
      if (!m) return '';
      var tk = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, lim = 'gm' + Date.now();
      var corpo = '--' + lim + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify({ name: 'Leitura da folha de aluguel (pode apagar)', mimeType: 'application/vnd.google-apps.document' }) +
        '\r\n--' + lim + '\r\nContent-Type: ' + m[1] + '\r\nContent-Transfer-Encoding: base64\r\n\r\n' + m[2] + '\r\n--' + lim + '--';
      var r = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&ocrLanguage=pt&fields=id',
        { method: 'post', contentType: 'multipart/related; boundary=' + lim, payload: corpo, headers: tk, muteHttpExceptions: true });
      if (r.getResponseCode() >= 300) throw new Error(r.getResponseCode() === 403 ? 'a leitura de fotos precisa ser ligada uma vez no Apps Script (Serviços > Drive API)' : 'o Google não leu a foto (' + r.getResponseCode() + ')');
      var id = JSON.parse(r.getContentText()).id;
      try {
        var t = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=text/plain', { headers: tk, muteHttpExceptions: true });
        if (t.getResponseCode() >= 300) throw new Error('o Google não devolveu o texto da foto (' + t.getResponseCode() + ')');
        return t.getContentText();
      } finally { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {} }
    }
  };
}

// ---- Agenda Google (agenda principal da conta que publicou o app) ----
var AGENDA_PADRAO = 'atendimento@gastronomosculinaria.com.br';
function contaDoApp_() { try { return Session.getEffectiveUser().getEmail() || 'a conta que publicou o app'; } catch (e) { return 'a conta que publicou o app'; } }
function agenda_(agendaLida) {
  function agendaEscolhida() { var v = agendaLida(); return v === 'principal' ? '' : (v || AGENDA_PADRAO); }
  var MARCA = '— Material do buffet (atualizado pelo app de inventário) —';
  var tz = Session.getScriptTimeZone();
  function cal() {
    var id = agendaEscolhida();
    if (!id) return CalendarApp.getDefaultCalendar();
    var c = CalendarApp.getCalendarById(id);
    if (!c) throw new Error('A conta que publicou o app (' + contaDoApp_() + ') não tem acesso à agenda ' + id +
      '. Compartilhe essa agenda com essa conta, com permissão para fazer alterações nos eventos.');
    return c;
  }
  function dia(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function hora(d, h) { var m = /^(\d{1,2}):(\d{2})/.exec(h || ''); if (!m) return null; var x = new Date(d.getTime()); x.setHours(+m[1], +m[2], 0, 0); return x; }
  function mesclar(desc, texto) {
    desc = desc || '';
    var i = desc.indexOf(MARCA);
    if (i >= 0) desc = desc.slice(0, i).replace(/\s+$/, '');
    return (desc ? desc + '\n\n' : '') + MARCA + '\n' + texto;
  }
  return {
    salvar: function (ev, texto) {
      var c = ev.agenda_id ? cal().getEventById(ev.agenda_id) : null;
      var d = dia(ev.data);
      var meu = !c || ev.agenda_criado === 'sim';
      if (!c) {
        if (!d) return { id: '', criado: false };
        var ini = hora(d, ev.hora_inicio);
        if (ini) {
          var fim = hora(d, ev.hora_fim);
          if (!fim || fim <= ini) fim = new Date(ini.getTime() + 4 * 3600 * 1000);
          c = cal().createEvent(ev.nome, ini, fim);
        } else c = cal().createAllDayEvent(ev.nome, d);
        meu = true;
      } else if (meu && d) {
        c.setTitle(ev.nome);
        var i2 = hora(d, ev.hora_inicio);
        if (i2) { var f2 = hora(d, ev.hora_fim); if (!f2 || f2 <= i2) f2 = new Date(i2.getTime() + 4 * 3600 * 1000); c.setTime(i2, f2); }
        else c.setAllDayDate(d);
      }
      if (meu && ev.local) c.setLocation(ev.local);
      c.setDescription(mesclar(c.getDescription(), texto));
      return { id: c.getId(), criado: meu };
    },
    info: function () {
      var atual = agendaEscolhida();
      var lista = [], erro = '';
      try { lista = CalendarApp.getAllCalendars().map(function (c) { return { id: c.getId(), nome: c.getName() }; }); }
      catch (e) { erro = e && e.message ? e.message : String(e); }
      var acesso = '';
      try { if (atual && !CalendarApp.getCalendarById(atual)) acesso = 'sem acesso'; } catch (e) { acesso = e.message; }
      return { conta: contaDoApp_(), atual: atual, agendas: lista, erro: erro, acesso: acesso };
    },
    remover: function (id) { var c = cal().getEventById(id); if (c) c.deleteEvent(); },
    // dias para frente; antes = dias para trás (evento que já passou e não foi aberto no app, ex.: para lançar hora extra)
    listar: function (dias, antes) {
      var agora = new Date(), ate = new Date(agora.getTime() + dias * 86400000);
      var de = antes ? new Date(new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime() - antes * 86400000) : agora;
      return cal().getEvents(de, ate).map(function (e) {
        var dia = e.isAllDayEvent();
        return { id: e.getId(), titulo: e.getTitle(), data: Utilities.formatDate(e.getStartTime(), tz, 'yyyy-MM-dd'),
          hora_inicio: dia ? '' : Utilities.formatDate(e.getStartTime(), tz, 'HH:mm'),
          hora_fim: dia ? '' : Utilities.formatDate(e.getEndTime(), tz, 'HH:mm'), local: e.getLocation() };
      });
    }
  };
}

// ---- Acesso pela página de entrada (GitHub Pages): mesmas ações, via GET anônimo ----
// Assim o app abre mesmo em celulares com várias contas Google conectadas.
// Pedidos grandes (fotos, listas longas) chegam em partes guardadas no cache por 10 minutos.
function apiRemoto_(q) {
  var r;
  try {
    var cache = CacheService.getScriptCache();
    if (q.acao === '_parte') {
      if (!/^[\w-]{8,40}$/.test(q.id || '') || !/^\d{1,3}$/.test(q.i || '')) throw new Error('Parte inválida.');
      cache.put('up_' + q.id + '_' + q.i, String(q.d || ''), 600);
      r = { ok: true, data: null };
    } else {
      var txt = q.p || '{}', m = /^up:([\w-]{8,40}):(\d{1,3})$/.exec(txt);
      if (m) {
        var chaves = [];
        for (var i = 0; i < +m[2]; i++) chaves.push('up_' + m[1] + '_' + i);
        var got = cache.getAll(chaves); txt = '';
        for (var j = 0; j < chaves.length; j++) {
          if (got[chaves[j]] == null) throw new Error('A conexão falhou no meio do envio. Tente de novo.');
          txt += got[chaves[j]];
        }
        cache.removeAll(chaves);
      }
      var fn = typeof apiApp_ === 'function' ? apiApp_ : api;
      r = fn(q.acao, JSON.parse(txt));
    }
  } catch (e) {
    r = { ok: false, erro: e && e.message ? e.message : String(e) };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
