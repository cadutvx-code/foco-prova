# Como publicar (sempre com OK do usuário)

## Site (hipocampo.web.app)
**Jeito 1 — GitHub Actions (funciona de qualquer lugar, sem o PC):**
- Workflow `.github/workflows/publicar.yml`, disparo **manual** (`workflow_dispatch`). Salvar/push NÃO publica.
- Disparar: `gh api -X POST repos/cadutvx-code/foco-prova/actions/workflows/publicar.yml/dispatches -f ref=<branch>`
  (ou no GitHub: Actions → "Publicar no Firebase" → Run workflow).
- Ele confere a sintaxe do `<script type="module">` com `node --check` e roda `ferramentas/publicar_firebase.py`.
- Usa o segredo do GitHub `FIREBASE_CONTA_SERVICO` (JSON da conta de serviço `publicador-github`, papel Firebase Hosting Admin).
- Conferir no ar: `curl -s "https://hipocampo.web.app/?x=$RANDOM" | grep -o 'const VERSAO_APP = "[^"]*"'`.

**Jeito 2 — PC do usuário (Windows):** `ferramentas\publicar.ps1` (carimba a versão, publica no Firebase com o login do `gcloud` e faz `git push`). No PowerShell, usar `npx.cmd`.

**Voltar uma versão:** Firebase Console → Hosting → histórico de versões → Reverter.

## Worker da Cloudflare (`hipocampo-pagamento`)
- Pelo PC: `cd ferramentas\pagamento-worker` → `npx.cmd wrangler deploy` (login do wrangler no PC).
- Pelo GitHub: `.github/workflows/publicar-worker.yml` (manual). Precisa dos segredos `CLOUDFLARE_API_TOKEN` (modelo "Edit Cloudflare Workers") e `CLOUDFLARE_ACCOUNT_ID` no GitHub — **ainda não foram criados**.
- Antes: `node --check src/index.js` e `node testes/<arquivo>.test.mjs`.
- Voltar: `npx.cmd wrangler rollback`.

## Regras do Firestore
- Testar: `python ferramentas\publicar_regras.py <token>`; publicar: mesmo comando + `--publicar`.
- Token: `gcloud.cmd auth print-access-token`.
- Ruleset antigo para voltar: `0fd989c9-5c99-4d77-ba05-42825dea78c2`.

## Depois de publicar
Deixe o `main` igual ao que foi publicado (`git push origin HEAD:main` se for só avanço). Outra IA pode publicar a partir do `main` e apagar seu trabalho se ele ficar para trás.
