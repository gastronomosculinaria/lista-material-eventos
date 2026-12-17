# Quituteria: Painel de Vendas

App de vendas da Quituteria (pedidos do Bling, item por item), com senha por pessoa.

- Tela: `docs/vendas/` (GitHub Pages: https://gastronomosculinaria.github.io/lista-material-eventos/vendas/)
- Servidor: Google Apps Script da planilha "Vendas Quituteria". O `carregador.gs` fica no Código.gs e busca `vendas/app.js` deste repositório.
- Chaves do Bling: propriedades do script `BLING_CLIENT_ID` e `BLING_CLIENT_SECRET` (nunca neste repositório).
- O gatilho `sincronizar` (a cada 10 minutos) busca pedidos novos no Bling mesmo com o app fechado.
