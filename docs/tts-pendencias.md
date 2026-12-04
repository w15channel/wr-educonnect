# TTS local (Kokoro-82M no navegador) — pendências

Backlog das melhorias conhecidas do pipeline de voz local
(`src/lib/tts/`), já shippado e validado em PRs #245–#250. O estado
atual do sistema (arquitetura, fluxos, validações, limitações) está em
`docs/tts-in-browser.md` — este documento é só o que **ainda falta**.

> **Como usar**: pegue o primeiro item não marcado `[x]`, faça num
> branch, valide (`npx vitest run` · `npx eslint src/` · `npm run build`),
> abra PR → merge, e marque o item aqui. Itens 1, 2, 3, 4 e 5: FEITOS.
> O único em pé é o 3bis — tarefa humana (protocolo pronto na própria
> seção; só falta ouvir num browser real).

## [x] 1. Síntese em Web Worker (UI não trava mais) — FEITO

Concluído (2026-11-22): `ttsWorker.js` (worker de módulo, criado na main
com `new Worker(new URL('./ttsWorker.js', import.meta.url), {type:'module'})`
— o Vite o bundla em chunk separado) **detém os motores na própria
memória**; a main virou façade (`localTts.js`), com o protocolo
`{warm|generate, id}` → `{ready|samples|error, id}` (amostras como
Float32Array em transferList, zero-copy; gerações seriais). O worker lê
os assets do **mesmo IndexedDB** da main (o `idbStore` agora usa
`globalThis.indexedDB` — sem novo download). `ttsCore.js` extraiu
motores + pipeline de geração do `localTts` para o worker reusar.
Fallback transparente: browser sem module Worker, worker que morre ou
erro no warm → geração cai na main thread (mesmo `ttsCore`), sem
interromper a sessão; após falha do worker a sessão fica só-main (não
recriar = não duplicar ~170 MB de modelos em RAM). `warmUpLocalTts` e o
pós-download aquecem os motores **no worker**, em segundo plano. Vite:
`worker.format: 'es'` em `vite.config.js` (o formato IIFE padrão não
suporta o code-splitting do import dinâmico de ORT/espeak no worker).
Validação: 242 testes verdes (15 novos — protocolo do worker, fallbacks,
warm, download→aquece no worker), ESLint limpo, build OK.

## [x] 2. Runtime ORT offline (1ª síntese sem rede) — FEITO

Concluído (2026-11-24): **rota (b) simplificada, sem interceptar
fetch**. Spike no glue do ORT 1.31.1
(`ort-wasm-simd-threaded.mjs`): ele respeita
`env.wasm.wasmBinary` (ArrayBuffer) — com ele definido, o binário é
usado direto e **nenhum fetch de kernel acontece**; sem ele, busca
`${wasmPaths}ort-wasm-simd-threaded.wasm`. Como o `.mjs` é bundlado pelo
Vite (não sai da rede no build), o único runtime fetch era o `.wasm` —
e ele foi eliminado:

- `ortWasm` entrou no manifesto `ASSETS` (14,848,852 B; o arquivo JÁ
  existe no commit pinado `dcb7147` — sem novo commit de asset) →
  download passa de ~162 para ~176 MB e o kernel vai para o IDB.
- `ttsCore.js` lê o kernel do IDB e o passa a `loadOrt(wasmBinary)` →
  `engine.js` define `env.wasm.wasmBinary` antes da 1ª sessão.
- **Kernel é OPCIONAL para a voz existir** (`TTS_CORE_ASSETS` = os 7
  antigos): download anterior a essa versão (sem kernel no IDB) segue no
  caminho antigo (fetch de `ASSET_BASE`, cache HTTP) e funciona; kernel
  truncado no IDB também não derruba a voz (cai no fetch).
  `hasLocalAssets` continua exigindo só os 7 core — ninguém é forçado a
  re-baixar 176 MB só para ganhar 14,9 MB.

**Decisão registrada**: sem service worker (superfície extra desnecessária
com o `wasmBinary`) e sem monkey-patch de fetch (o ORT já expõe o
binário direto). Resultado: após o download a voz local é 100% offline,
desde a primeira síntese. Validação: suíte 248 testes verdes (7 novos),
ESLint limpo, build OK.

## [x] 3. `speed` real no modelo (1x / 1.5x / 2x) — FEITO

Concluído: `generateWithLocalTts(text, { speed })` limita a 0.5–2 e
passa ao tensor; `readingVoice` carrega a velocidade na chave do cache e
guarda `genRate` na entrada; a reprodução usa a fórmula unificada
`playbackRate = rate / genRate` (backend genRate=1 — comportamento
anterior; local, o modelo já embutiu a velocidade); ajuste em tempo real
em `Apostila.jsx` compensa por `readingVoiceGenRate`. Entradas antigas do
cache (sem `genRate`) são lidas como velocidade 1. Testes: speed no
tensor + clamps (localTts.test.js) e geração/cache por velocidade
(readingVoice.test.js). **Restou para o mundo real**: validação
auditiva speed do modelo vs playbackRate (browser real, `/tts-test.html`
com seletor) — se soar pior, forçar tudo por playbackRate.

## [ ] 3bis. Validar auditivamente o `speed` do modelo — AGUARDANDO browser real

Único item que precisa de um humano com navegador: o sandbox não roda o
modelo fp16 numericamente (no Node 22 o AR loop explode — ver "Só
monitorar").

> **2026-11-24**: `/tts-test.html` ganhou o **seletor de velocidade
> (1x / 1.5x / 2x)** — o passo 1 do protocolo agora roda integralmente
> na página de teste (o passo 2, comparação via `playbackRate` forçado,
> continua por DevTools, com a instrução já escrita na página).

Protocolo (~2 min):

1. No app (ou em `/tts-test.html`), com a voz local baixada, ler o
   **mesmo bloco** em **1x**, **1.5x** e **2x** — o 1.5x/2x atuais já
   usam o tensor `speed` do modelo (`genRate` = velocidade pedida,
   `playbackRate` = 1).
2. Para o áudio de **1x**, forçar `playbackRate` 1.5x/2x (DevTools:
   `document.querySelector('audio').playbackRate = 1.5`) e ouvir o
   mesmo bloco.
3. Comparar: com `playbackRate` o pitch sobe (efeito Chipmunk); com o
   `speed` do modelo o pitch/timbre deve se manter e encolher só a
   duração (~1.5x / ~2x).
4. **Regra de decisão**: modelo melhor ou igual → marcar FEITO (status
   quo). Modelo pior (degradado pela velocidade de treino) → rollback:
   `generateWithLocalTts` gerando sempre com `speed=1` (1 linha em
   `localTts.js`, antes de postar para o worker) — a fórmula existente
   `playbackRate = rate / genRate` (genRate=1) já aplica a velocidade
   na reprodução, igual ao caminho do backend. Registrar a decisão
   aqui ao concluir.

## [x] 4. Pool de estilo por palavra (prosódia) — FEITO (pesquisa; sem mudança de código)

Pesquisa (2026-11-24) — **resposta: não existe mapeamento palavra→slot
em nenhuma implementação**; o pool de 510 vetores é indexado pelo
**número de tokens** do bloco:

- **Python oficial** (hexgrad/Kokoro-82M, README):
  `ref_s = voices[len(tokens)]` — input com 2 pad tokens (0) nas pontas,
  **sem clamp** (estoura `IndexError` com 510 tokens — issue #115 do
  kokoro-onnx).
- **kokoro-js** (hexgrad/kokoro — a referência in-browser; npm
  `kokoro-js`): `num_tokens = clamp(input_ids.dims[-1] − 2, 0, 509)` —
  input **sem** pad.
- Ports ONNX / Sherpa / GGUF / Rust (kokoroxide): mesmo — "style
  vectors indexed by token length".

**Decisão**: manter a implementação atual, que é **idêntica ao
kokoro-js** (`styleSlotForTokenCount` = `clamp(len−2, 0, 509)` + input
sem pad). O "−2" nunca foi heurística nossa: é a fórmula oficial da
biblioteca JS (no Python o equivalente `len(tokens)` vem do tensor COM
pad — N+2−2 = N). Motivos para não mudar: a voz já está validada e em
cache, a variação de timbre entre frases é propriedade do próprio pool
(variações de estilo da Dora, não ruído), e a diferença end-to-end
medida entre as convenções está na tolerância da validação
(correlação 0.9954 no CPU, A→B→C).

Se um A/B auditivo futuro preferir a convenção do Python: 2 linhas
(adicionar os 2 pads em `engine.js` + indexar por `len` sem o −2 em
`voice.js`) — registrado em "Só monitorar".

## [x] 5. Limpeza de artefatos obsoletos — FEITO (sem ação)

- `.tts-proto/` e `release-assets/` **não existem mais no workspace**
  (o sandbox foi re-criado e os arquivos gitignored não voltaram com o
  clone) — nada a remover do disco.
- As referências nos docs foram ajustadas (a nota de causa raiz dos NaN
  já estava resumida na seção de limitações).
- As linhas do `.gitignore` foram mantidas de propósito: se alguém
  recriar essas pastas, continuam fora do git.

## Só monitorar (sem ação planejada)

- **e2m**: o eSpeak do navegador (0.2.0) diverge pontualmente do
  espeak-ng 1.52 do pipeline de referência; o colapso em pares cobre o
  vocabulário. Se o usuário reportar pronúncia estranha em palavras
  específicas, investigar por aqui.
- **Node WASM**: no Node 22 do sandbox o AR loop explode em fp16 (1.509
  passos) — não reproduz no browser; não gastar tempo a menos que o
  ambiente mude.
- **e2e em browser real**: o sandbox não tem browser headless; manter o
  hábito de validar mudanças de áudio em `/tts-test.html` num browser
  real antes do merge.
- **Pool de estilo — convenção Python**: a escolha atual é idêntica ao
  kokoro-js oficial (input sem pads, `clamp(len−2, 0, 509)`). Se um A/B
  auditivo num browser real preferir a convenção do README Python
  (2 pads + índice `len`): 2 linhas (pads em `engine.js` + índice em
  `voice.js`) — ver o item 4 (FEITO) para o contexto da pesquisa.
