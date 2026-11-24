# TTS local (Kokoro-82M no navegador) — pendências

Backlog das melhorias conhecidas do pipeline de voz local
(`src/lib/tts/`), já shippado e validado em PRs #245–#250. O estado
atual do sistema (arquitetura, fluxos, validações, limitações) está em
`docs/tts-in-browser.md` — este documento é só o que **ainda falta**.

> **Como usar**: pegue o primeiro item não marcado `[x]`, faça num
> branch, valide (`npx vitest run` · `npx eslint src/` · `npm run build`),
> abra PR → merge, e marque o item aqui. O próximo em pé é o 3bis (rápido — só precisa de um browser real para
> ouvir) e, depois, o item 4 (pesquisa do pool de estilo).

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

## [ ] 3bis. (novo) validar auditivamente o `speed` do modelo

Fazer em browser real: gerar o mesmo bloco com `speed=1.5` no modelo vs
`playbackRate=1.5` no áudio 1x e ouvir. Se o modelo soar melhor (o
esperado — pitch preservado), manter; senão, regredir o caminho local
para `speed=1` sempre + playbackRate. Documentar a decisão aqui.

## [ ] 4. Pool de estilo por palavra (prosódia)

**Problema**: o slot de estilo é a heurística "genérica" do kokoro.js
(`clamp(tokens−2, 0, 509)`). Não há mapeamento palavra→slot; a variação
de timbre é acidental.

**Caminho sugerido**: pesquisar como o kokoro.js / misaki mapeiam tokens
específicos para slots (existe mapeamento por caractere nos .bin
oficiais?); se houver tabela, portar para `voice.js` (função pura,
fácil de testar). Se for heurística mesmo, documentar e encerrar.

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
