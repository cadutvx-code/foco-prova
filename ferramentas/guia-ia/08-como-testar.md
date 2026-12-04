# Como testar antes de publicar

1. **Sintaxe** (obrigatório): extrair o `<script type="module">` do `index.html` e rodar `node --check`:
   ```
   python3 -c "import re;h=open('index.html',encoding='utf-8').read();open('/tmp/mod.mjs','w').write('\n'.join(re.findall(r'<script type=\"module\"[^>]*>(.*?)</script>',h,re.S)))" && node --check /tmp/mod.mjs
   ```
   Atenção: nomes de função repetidos quebram o app inteiro (o `node --check` pega).
2. **Abrir o app** num navegador de teste (Playwright): servir os arquivos com `page.route('http://app.local/**', ...)` lendo do disco; antes de abrir, `localStorage.setItem('fp-ui','pt')` e fechar os `dialog[open]` (diálogo de idioma na 1ª visita).
3. **Funções isoladas:** copiar só o trecho da função para uma página de teste e chamar com dados de exemplo (foi assim que se testaram o conversor, o escaneamento, o desenho dos PDFs e a correção de termos).
4. **Worker:** `node --check src/index.js` e `node testes/*.test.mjs`.
5. Recursos que dependem de login e da IA real (gerar guia/ficha, Ateneo) só dá para testar de verdade no site, logado — avise o usuário do que não foi testado.
