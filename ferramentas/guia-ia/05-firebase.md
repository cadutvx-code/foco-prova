# Firebase

- Projeto: `foco-prova-b2c5c`. Hosting: site `hipocampo` (`hipocampo.web.app`). Config pública no `index.html` em `FB_CONFIG`.
- **Login:** Google. No Android (e no app instalado) usa **redirecionamento**; nos outros, janelinha (popup) com fallback para redirecionamento. Navegadores embutidos (Instagram, Facebook…) recebem aviso para abrir no Chrome. Funções: `avisoLogin`, `loginNoProprioSite`.
- **App Check:** reCAPTCHA Enterprise (chave pública no 03).
- **Administrador:** `admins/{email}`.

## Coleções do Firestore (ver `ferramentas/firestore.rules`)
| Coleção | Uso |
|---|---|
| `users/{uid}/...` | Dados de cada aluno (cadernos, `conta/perfil`, `conta/uso`, `conta/moedas`); só o dono |
| `contas/{uid}` | Registro da conta (o admin lista) |
| `liberados/{email}` | Quem tem Pro e até quando |
| `solicitacoes/{email}` | Pedidos de Pro |
| `admins/{email}` | Administradores |
| `config/{doc}` | Pix, WhatsApp, preço, limites do grátis (todos leem, só admin muda) |
| `usoIA/{id}`, `custosIA/{doc}` | Uso e custo da IA (admin lê) |
| `feedback/{id}` | Feedback dos alunos |
| `grupos/{id}`, `compartilhados/{id}`, `duelos/{id}` | Grupos, matérias compartilhadas por link, duelos |
| `ranking/...`, `rankingSemana/...` | Ranking semanal |
| `acessos/...`, `funil/{id}` | Estatísticas de acesso |
| `pdfcota/...`, `moedas/...` | Contadores do servidor (só o Worker) |
