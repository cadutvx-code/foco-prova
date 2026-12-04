# Arquitetura

## Arquivos do repositório
| Caminho | O que é |
|---|---|
| `index.html` | O app inteiro (HTML, CSS e o JavaScript em um `<script type="module">`) |
| `lib/` | Bibliotecas locais: `pdf.min.js` + `pdf.worker.min.js` (PDF.js), `jszip.min.js`, `marked.min.js`, `purify.min.js`, `qrcode.js`, `anthropic-sdk.mjs`, `cmaps/`, `standard_fonts/` |
| `ateneos/` | Material oficial do Ateneo (prova oral) |
| `voz.html`, `aviso.js`, `coi-serviceworker.min.js` | Página da voz, aviso, service worker de isolamento (COOP/COEP) |
| `manifest.webmanifest`, `icone*.png`, `favicon*`, `logo.svg` | PWA e ícones (preto e branco desde 28/11/2026) |
| `privacidade.html` | Política de privacidade |
| `ferramentas/` | Scripts e servidor — **não vai para o site** |
| `ferramentas/pagamento-worker/` | Worker da Cloudflare (pagamento, limites, IA reserva, moedas) — ver 04 |
| `ferramentas/firestore.rules` | Regras do Firestore |
| `ferramentas/publicar.ps1` | Publicação pelo PC (Windows) |
| `ferramentas/publicar_firebase.py` | Publica uma pasta no Firebase Hosting pela API REST |
| `ferramentas/publicar_regras.py` | Testa/publica as regras do Firestore |
| `.github/workflows/publicar.yml` | Publicação do site pelo GitHub (manual) |
| `.github/workflows/publicar-worker.yml` | Publicação do Worker pelo GitHub (manual; precisa de segredos da Cloudflare) |
| `CLAUDE.md`, `CONTINUAR.md` | Notas privadas do usuário — estão no `.gitignore`, só existem no PC dele |

## Como achar as coisas no index.html
O arquivo é grande: **procure por nome de função**, não por número de linha (as linhas mudam).
- Configuração/versão: `const VERSAO_APP`, `FB_CONFIG`, `MODELOS_GEMINI`, `PAG_AUTO` (URL do Worker).
- Tela: `function render()` desenha tudo; `ABAS` lista as abas (materiais, smart, oral, resumo, mapa, flash, quiz, prova, tutor). Menu lateral/barra de baixo dentro de `render()` (`#rail`).
- Ações: um ouvinte de clique com `switch (act)` — cada botão tem `data-act="..."` e `data-id="..."`. Procure `case "nomeDaAcao":`.
- Estado em memória: objeto `S` (ex.: `S.aba`, `S.player`, `S.rp`). Caderno atual: `atual()`. Materiais ativos: `ativos(c)`.
- Salvar: `salvar(caderno)` (IndexedDB + nuvem).
- Traduções: `TT(pt, es)` e `UI_ES`. Ícones: `ICX` + `iconeSVG()`, `IC` + `svg()`.
- Avisos: `toast(texto, erro?)`.

## Dados no aparelho
- **IndexedDB `foco-prova`**: cadernos (matérias), materiais, resumos. **Nunca renomear.**
- **IndexedDB `foco-prova-originais`**: arquivos originais dos materiais (para recortar figuras) e imagens dos guias (`fig-...`), rascunhos de guia (`rpc-<id>`).
- **localStorage `fp-*`**: preferências e contadores (ex.: `fp-ui` idioma, `fp-tema`, `fp-moedas` saldo do dia, `fp-pdf-estilo`, `fp-mic`, `fp-uso` contador antigo). Nunca mudar o significado das existentes.
- Nuvem (Firestore): `users/{uid}/...` guarda cópia dos cadernos e da conta do aluno (ver 05).
