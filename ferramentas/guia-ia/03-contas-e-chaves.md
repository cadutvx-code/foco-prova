# Contas e chaves (só ONDE ficam — nunca os valores)

Nenhum segredo está neste repositório (ele é público). Os valores ficam nos cofres abaixo; nenhuma IA precisa vê-los.

| O quê | Onde fica | Como trocar |
|---|---|---|
| Google Cloud / Firebase (projeto `foco-prova-b2c5c`) | Login do `gcloud` no PC do usuário | `gcloud.cmd auth login` com a conta dona |
| Publicação do site pelo GitHub | Segredo do GitHub `FIREBASE_CONTA_SERVICO` (conta de serviço `publicador-github`, papel Firebase Hosting Admin) | Google Cloud → IAM → Contas de serviço → publicador-github → Chaves → nova chave JSON → colar no segredo do GitHub |
| GitHub (`cadutvx-code`) | Credencial salva no Windows | Login de novo no próximo push |
| Cloudflare (Worker `hipocampo-pagamento`) | Login do `wrangler` no PC | `npx.cmd wrangler login` |
| `MP_TOKEN` (Mercado Pago, produção) | Segredo do Worker na Cloudflare | `npx.cmd wrangler secret put MP_TOKEN --name hipocampo-pagamento` |
| `SA_JSON` (conta de serviço `firebase-adminsdk-fbsvc`, o Worker lê/grava o Firestore) | Segredo do Worker | Nova chave no Firebase → `wrangler secret put SA_JSON` |
| `GROQ_KEY`, `OPENROUTER_KEY` (IA reserva) | Segredos do Worker | `wrangler secret put <NOME>` |
| `SAUDE_CHAVE` (teste da rota `/ia-saude`) | Segredo do Worker | `wrangler secret put SAUDE_CHAVE` |
| Administrador do app | Firestore `admins/{email}` = `cadutvx@gmail.com` (também `ADMIN_EMAIL` no Worker) | — |
| Chave do Gemini do aluno | No aparelho do aluno (Ajustes → IA) | — |

**Públicas (podem ficar no código):** a `apiKey` do Firebase em `FB_CONFIG` e a chave do reCAPTCHA Enterprise do App Check (`6LeIkikuAAAAABs00JvGk_Jk_bMjYios3stGkSKg`). Quem protege os dados são as regras do Firestore e o App Check. Domínio novo precisa entrar nos domínios autorizados do Firebase Auth e da chave reCAPTCHA.

Se perder acesso a uma conta, recupera-se pela própria conta (Google, Cloudflare, GitHub, Mercado Pago).
