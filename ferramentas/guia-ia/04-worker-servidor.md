# Worker da Cloudflare (`hipocampo-pagamento`)

- Código: `ferramentas/pagamento-worker/` (`src/index.js` rotas; `pro.js`, `moedas.js`, `ajuda.js`, `grupos.js`, `lembrete.js`; testes em `testes/*.test.mjs`).
- URL: `https://hipocampo-pagamento.pagamento-worker.workers.dev` (no site: `PAG_AUTO`).
- Configuração: `wrangler.toml` (cron a cada 5 min, binding de IA, vars `FB_PROJETO`, `PRECO` 9.99, `DIAS` 30). Segredos: ver 03.
- O Worker lê/grava o Firestore com a conta de serviço (`SA_JSON`). O site manda o `idToken` do Firebase em cada pedido.

## Rotas
| Rota | Para quê |
|---|---|
| `/criar`, `/webhook`, `/status`, `/cartao`, `/status-cartao`, `/assinar`, `/assinatura`, `/cancelar-assinatura` | Pagamento do Pro (Mercado Pago: Pix, cartão, assinatura) |
| `/ia` | IA reserva (Groq/OpenRouter) com limite diário (`LIMITE_IA` grátis 60, Pro 250 pedidos) |
| `/ia-saude` | Teste da IA reserva (precisa de `SAUDE_CHAVE`) |
| `/pdf-cota` | Limite de PDFs por dia, por estilo (`estilo` = `guia` ou `ficha`) |
| `/moedas` | Saldo diário de moedas (ações `saldo` e `gastar`) |
| `/ajuda`, `/grupo`, `/lembrete` | Central de ajuda, grupos de estudo, lembretes |

## Limites
- **PDF** (`cotaPDF`): grátis 1 por dia de **cada estilo**, Pro 5 por dia de cada estilo, administrador sem limite; teto do site 150 pedidos/dia; tentativas = limite × 5. Dia = fuso da Califórnia (cota do Gemini).
- **Moedas** (`moedas.js`): grátis 50/dia, Pro 300/dia, administrador sem limite; não acumulam; dia vira à meia-noite de Brasília. Guardado em `moedas/{dia}/alunos/{email}` (só o Worker acessa).
- Preços no site (`custoPDF`, `custoGerar`, `CUSTO_ATENEO`): guia 1 a cada ~10 mil letras do material (mín. 3); ficha 1 a cada ~20 mil (mín. 2); quiz/teste/flashcards 1 a cada 10 itens; fotos digitadas 1 a cada 3 páginas; Ateneo 5; tutor e ações leves 1.
- Pro = documento `liberados/{email}` com `expira` no futuro.
