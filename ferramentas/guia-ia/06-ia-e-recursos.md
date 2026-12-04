# IA e recursos principais

## Modelos
- Principal: **Gemini** pela chave do aluno ou do app (`MODELOS_GEMINI`, `chamarGemini`, `motorGemini`). Se um modelo falhar, pausa 5 min e tenta o próximo.
- Reserva: Groq/OpenRouter pelo Worker (`/ia`).
- Voz: Piper no navegador (worker `VOZ_WORKER_SRC`; no Android roda em 1 fio e recicla o worker para não faltar memória) e Gemini TTS.

## Guia completo (PDF) — `gerarResumoPDF` → `docResumo`
- Material dividido em lotes (`RP_LOTE` 50 mil letras, até `RP_LOTES` 5). Cada lote = 1 pedido (`pedirRP`, conta no `/pdf-cota`).
- Formato que a IA escreve: `FORMATO_RP` com marcas `@@TITULO`, `@@MINIMO`, `@@SECAO título | Capítulo N`, `@@DADOS`, `@@PASSOS`, `@@CARTOES`, `@@CASO`, `@@FIG`, `@@PEDIDO rótulo | texto`, `@@FIM`, Markdown (###, tabelas, `> [!TRAMPA]`, `> [!RECONHECER]`, `> [!CLAVE]`). Lido por `lerMarcasRP`.
- **Capítulos:** `capitulosDe(texto)` acha "Capítulo 25", "Unidad III", "48 – Título" etc.; cada capítulo vira UMA seção com o número original; o app confere e pede de novo os que faltaram; ordena pela ordem do material.
- O campo do aluno ("O que vai cair na prova ou o que você quer") pode ter lista de temas **e** pedidos (ex.: explicação oral) → viram blocos `@@PEDIDO`.
- Figuras: `coletarFiguras`/`figurasDoMaterial`; em PDF escaneado, `regioesFigura` recorta as figuras da foto da página.
- Desenho: estilo "direto ao grano" (cores em `GU`), sem questões no final.

## Ficha visual — `gerarFicha` → `docFicha`
- Uma ficha por material (arquivo grande vira várias partes). A IA escolhe o tipo: `comparar` (colunas), `processo` (etapas com setas), `conceitos` (cartões). Regras em `REGRAS_FICHA`.

## Ateneo (prova oral) — aba `oral`
- Gravação: `gravar`/`pararGravacao`. Chrome/Edge: reconhecimento do navegador (`iniciarSR`, 5 alternativas, `melhorAlternativa`). Outros: Gemini transcreve (`transcreverAudio`, recebe os termos técnicos do material).
- `corrigirTermos`: corrige termos médicos mal transcritos usando o vocabulário dos materiais (sem IA).

## Conversor (menu "Conversor", sem IA)
- `abrirConversor`: PNG/JPG/WEBP ↔ PDF, escanear página (`scanCantos`, `scanEndireitar`, `scanClarear`), juntar PDFs com reordenação (`mesclaAdicionar`, usa pdf-lib do CDN), fotos para texto digitado (`digitalizar`, com IA).
