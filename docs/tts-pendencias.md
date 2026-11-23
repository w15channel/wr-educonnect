# TTS local (Kokoro-82M no navegador) — pendências

Backlog das melhorias conhecidas do pipeline de voz local
(`src/lib/tts/`), já shippado e validado em PRs #245–#250. O estado
atual do sistema (arquitetura, fluxos, validações, limitações) está em
`docs/tts-in-browser.md` — este documento é só o que **ainda falta**.

> **Como usar**: pegue o primeiro item não marcado `[x]`, faça num
> branch, valide (`npx vitest run` · `npx eslint src/` · `npm run build`),
> abra PR → merge, e marque o item aqui. O próximo em pé é o item 1
> (maior ganho de UX: UI livre durante a síntese); o 3bis é rápido e
> só precisa de um browser real para ouvir.

## [ ] 1. Síntese em Web Worker (UI não trava mais)

**Problema**: o ORT-WASM roda na main thread; cada trecho de ~5 s de
áudio ocupa a UI por ~14 s em hardware modesto (spinner congelado,
scroll travado, o botão "próximo bloco" não responde).

**Caminho sugerido**:
- Criar `src/lib/tts/ttsWorker.js` (Vite: `new Worker(new URL(...))`) que
  importe `onnxruntime-web/wasm`, abra as 3 sessões (lembra: `numThreads=1`,
  `wasmPaths = ASSET_BASE`), leia os assets do IndexedDB **dentro do
  worker** (IDB é acessível do worker) e sintetize blocos inteiros.
- `localTts.js` vira fachada: `generateWithLocalTts(text)` → postMessage
  do texto, recebe `ArrayBuffer` de amostras (transferível, sem cópia),
  codifica o WAV na main thread (barato).
- Manter a serialização atual (uma síntese por vez) e o fallback:
  qualquer erro do worker devolve `null` (o leitor já cai no
  backend/nativa).
- `warmUpLocalTts` passa a fazer o `postMessage('warm')` (criar sessões
  no worker em segundo plano).

**Validar**: tempo de UI bloqueado cai a ~0; suíte verde; teste de
integração existente continua valendo (a fachada mantém a mesma API).

**Riscos**: o worker precisa do mesmo `wasmPaths` (os kernels do ORT vêm
do HTTP cache — mesmo problema do item 2); mensagens com typed arrays
devem ser transferidas (`transferList`) para não duplicar memória.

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
