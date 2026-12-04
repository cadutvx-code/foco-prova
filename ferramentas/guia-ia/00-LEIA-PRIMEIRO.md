# Hipocampo Study — guia para IAs de programação

Leia este arquivo inteiro antes de mexer em qualquer coisa. Os outros arquivos desta pasta detalham cada parte.

## O que é
- **Hipocampo Study** (nome antigo: Foco Prova): app web de estudo para estudantes de medicina (português e espanhol). A IA transforma os materiais do aluno (PDF, slides, fotos) em resumos, flashcards, quiz, teste, tutor, mapa mental, guia em PDF, ficha visual e simulação de prova oral ("Ateneo").
- **Site:** https://hipocampo.web.app (Firebase Hosting, site `hipocampo`, projeto `foco-prova-b2c5c`). `focoprova.web.app` só redireciona para o hipocampo.
- **Código:** GitHub `cadutvx-code/foco-prova` (**repositório PÚBLICO** — nunca coloque segredos nele). Branch principal: `main`.
- Quase todo o app é **um arquivo só**: `index.html` (~11 mil linhas, HTML + CSS + um `<script type="module">`). Não há build, bundler nem framework.

## Mapa desta pasta
| Arquivo | Conteúdo |
|---|---|
| 01-arquitetura.md | Arquivos do repositório, estrutura do `index.html`, dados no aparelho |
| 02-publicar.md | Como publicar o site, o Worker e as regras do Firestore |
| 03-contas-e-chaves.md | Onde fica cada conta e cada segredo (sem os valores) |
| 04-worker-servidor.md | Worker da Cloudflare: rotas, limites, moedas, pagamento |
| 05-firebase.md | Login, Firestore (coleções e regras), Hosting |
| 06-ia-e-recursos.md | Modelos de IA e como funcionam os recursos principais |
| 07-historico-recente.md | O que mudou nas últimas sessões |
| 08-como-testar.md | Como conferir uma mudança antes de publicar |

## Regras que NÃO podem ser quebradas
1. **Publicar só com OK do usuário, toda vez.** A aprovação de uma vez não vale para a próxima. Salvar no GitHub NÃO publica (a publicação é manual).
2. **Nunca mudar** o nome do banco IndexedDB `foco-prova` nem o significado das chaves `fp-*` do localStorage (os alunos perderiam os dados). Chave nova pode; mudar as existentes não.
3. **Nunca escrever o texto literal `const VERSAO_APP = "` em outro lugar** do código: o script de publicação procura essa linha para carimbar a versão.
4. Texto novo na tela: em português **e** espanhol. Use `TT("texto pt", "texto es")` ou uma entrada no dicionário `UI_ES`.
5. Não supor gênero: usar `pronome()` e "professor(a)".
6. **Sem emojis na tela:** usar `iconeSVG(nome)` (ícones em `ICX`) ou `svg(nome)` (ícones do menu em `IC`).
7. Repositório público: nunca commitar segredo, token, chave de API, `.env` ou arquivo de conta de serviço.
8. Responder ao usuário em **português simples**, sem jargão.
9. Antes de publicar: conferir a sintaxe (ver 08-como-testar.md).
10. Commit só dos arquivos que você mudou. Não usar `git reset`/`stash`/`push --force` em `main`.

## Fluxo de trabalho que funciona
1. `git pull origin main` (outras IAs/chats também mexem no projeto).
2. Editar `index.html` (e/ou o Worker em `ferramentas/pagamento-worker`).
3. Atualizar a versão: trocar o valor de `const VERSAO_APP = "AAAA-MM-DD-HHMM"` (horário de São Paulo).
4. Conferir a sintaxe e testar (08-como-testar.md).
5. Commit + push. **Pedir OK ao usuário.** Só então publicar (02-publicar.md).
6. Depois de publicar, deixar o `main` igual à versão publicada.
