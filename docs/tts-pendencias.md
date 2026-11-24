# TTS local (Kokoro-82M no navegador) — pendências

Backlog das melhorias conhecidas do pipeline de voz local
(`src/lib/tts/`), já shippado e validado em PRs #245–#250. O estado
atual do sistema (arquitetura, fluxos, validações, limitações) está em
`docs/tts-in-browser.md` — este documento é só o que **ainda falta**.

> **Como usar**: pegue o primeiro item não marcado `[x]`, faça num
> branch, valide (`npx vitest run` · `npx eslint src/` · `npm run build`),
> abra PR → merge, e marque o item aqui. O próximo em pé é o item 2
> (runtime ORT offline); o 3bis é rápido e
> só precisa de um browser real para ouvir.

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

## [ ] 2. Runtime ORT offline (1ª síntese sem rede)

**Problema**: os kernels `ort-wasm-simd-threaded.*` (~14,9 MB) **não**
vão para o IndexedDB — o ORT os busca de `ASSET_BASE` na primeira
síntese. Após o download de 170 MB, o aluno "deveria" estar offline, mas
sem rede a primeira síntese local falha (cai na voz nativa).

**Caminho sugerido** (escolher no spike):
- (a) **Service worker** que cacheia os 2 arquivos (já versionados em
  `public/tts-assets/`): registro no app + estratégia cache-first para
  `ASSET_BASE`. Robusto, mas adiciona superfície (SW + base path).
- (b) Adicionar os 2 arquivos ao manifesto `ASSETS` (download passa de
  ~170 para ~185 MB) e interceptar o fetch do ORT para esses dois URLs
  respondendo com os blobs do IDB — verificar se o ORT usa `fetch`
  simples (facilita) ou `import()` do `.mjs` (aí a interceptação só
  cobre o `.wasm` e o `.mjs` continua vindo da rede/HTTP cache).
- Spike primeiro: `strace`-equivalente no navegador (DevTools →
  Network) para ver exatamente o que o ORT 1.31.1 requisita.

**Decisão a registrar aqui ao concluir**: qual rota foi usada e por quê.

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
