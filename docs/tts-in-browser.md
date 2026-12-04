# Voz local da Apostila (TTS in-browser, Kokoro-82M)

A leitura da Apostila ganhou uma terceira origem de áudio: **a nossa voz
rodando no próprio navegador do aluno** (modelo Kokoro-82M via
onnxruntime-web/WASM). É opcional e ativada por um download único de
~176 MB feito pelo próprio aluno no leitor da apostila
(botão "Nossa voz no dispositivo").

## Ordem de geração de um bloco de áudio

`fetchReadingAudioBlob` (`src/lib/readingVoice.js`):

1. **Voz local** (`src/lib/tts/localTts.js` → `generateWithLocalTts`):
   só responde se os assets já estão no IndexedDB do dispositivo;
   caso contrário devolve `null` na hora (sem iniciar download).
2. **Backend** `generateReaderVoice` (Base44): ElevenLabs quando há chave,
   senão Pollinations (comportamento anterior).
3. **Voz nativa** do navegador (SpeechSynthesis) — fallback da UI,
   como já existia em `Apostila.jsx`.

Cada resultado (local ou backend) continua sendo cacheado no IndexedDB
(30 dias / 300 blocos) e no `inFlight` anti-duplicação existentes.

Ao instalar a voz local (download concluído no botão), o cache de narração
é limpo uma vez: blocos lidos antes tinham a voz do backend guardada e,
sem limpar, o capítulo abriria com a voz antiga (bloco do cache) e mudaria
de voz no bloco seguinte (gerado local). Tudo passa a ser (re)gerado na
voz local — o cache local repõe o que for lido.

## Arquitetura

```
src/lib/tts/
  g2p.js          texto → fonemas (espeak) → ids do vocabulário de 114
  vocab.js        mapa símbolo → id (114 entradas, gerado do vocab do modelo)
  assets.js       manifesto dos assets + base de URL (arquivos versionados)
  modelParts.js   tensors de handoff A→B→C do modelo dividido
  idbStore.js     cache de blobs no IndexedDB (wr-tts-assets) — main e worker
  voice.js        pool de estilo da voz (510×256 f32) — SEMPRE como view
  engine.js       sessões ORT-web (WASM) + cadeia A→B→C + synthesizeChunk
                  (loadOrt aceita o kernel do IDB via env.wasm.wasmBinary)
  ttsCore.js      motores + pipeline de geração (roda na main OU no worker)
  ttsWorker.js    Web Worker (módulo): protocolo warm/generate, síntese off-main
  wav.js          encoder WAV PCM16 24 kHz mono
  localTts.js     orquestrador: download (com progresso) + síntese (worker-first)
src/components/apostila/LocalVoiceButton.jsx
                  botão do leitor (baixar / disponibilidade / progresso)
```

### Síntese no Web Worker (UI não trava)

`generateWithLocalTts` delega a geração a um **Web Worker dedicado**
(`ttsWorker.js`, criado como `new Worker(new URL('./ttsWorker.js',
import.meta.url), {type:'module'})` — o Vite o bundla em chunk separado).
O worker lê os assets no IndexedDB (o mesmo banco da main — o
`idbStore` funciona nos dois contextos via `globalThis.indexedDB`), cria
os motores na **sua** memória e roda a cadeia A→B→C fora da main: os
~14 s de processamento de um trecho de 5 s não travam mais o leitor.

- **Protocolo** (mensagens com `id` de correlação): `{type:'warm',id}` →
  `{type:'ready',id}` ou `{type:'error',id,message}`;
  `{type:'generate',id,text,speed}` → `{type:'samples',id,samples}`.
  Gerações são **seriais** (uma por vez) — a fila do leitor já é sequencial.
- As amostras (Float32Array) voltam com **transfer list** (zero-copy); o
  WAV é codificado na main. O estado da sessão continua sendo o da main
  (`ttsReady`/`ttsPreparing`); "preparando" agora significa "o worker
  está criando os motores".
- **Fallback transparente**: browser sem module Worker, worker que morre
  (Out of Memory) ou erro no worker → a geração cai na main thread (mesmo
  `ttsCore`), sem interromper a sessão. Após qualquer falha do worker a
  sessão fica **só-main** (o worker não é recriado — recriar pagaria de
  novo ~170 MB de modelos duplicados).
- **Vite**: `worker.format: 'es'` em `vite.config.js` — o worker faz
  code-splitting (import dinâmico do ORT/espeak) e o formato IIFE
  (padrão) não o suporta.

### O modelo dividido (A→B→C)

O modelo FP16 validado tem 163 MB — acima do limite de 100 MB por arquivo
do git. Ele foi cortado em **3 partes** (mesmo grafo, mesmos nós e pesos,
sem re-treino nem requantização), cada uma abaixo do limite, e servidas em
3 sessões ORT encadeadas:

| Parte | Arquivo | Tamanho | Entrada → Saída |
|---|---|---|---|
| A | `kokoro-partA.onnx` | 56,9 MB | `input_ids/style/speed` → 148 tensors |
| B | `kokoro-partB.onnx` | 51,7 MB | 148 tensors → 113 tensors |
| C | `kokoro-partC.onnx` | 54,7 MB | 113 tensors → `waveform` |

Os nomes dos tensors de handoff estão em `src/lib/tts/modelParts.js`
(`PART_A_OUTPUTS`, `PART_B_OUTPUTS`). A síntese roda
`A → B → C` reusando os outputs de cada sessão como inputs da próxima,
preservando tipo e dimensões exatos.

### Fluxo de síntese

1. `textToIdChunks`: normaliza o texto, separa palavras de pontuação,
   fonemiza cada trecho de palavras com o eSpeak (WASM) em `pt-br`,
   aplica o colapso e2m e mapeia para ids (espaço=16; pontuação cola na
   palavra, espaço depois, exceto no fim). Blocos de no máximo 510 ids.
2. Para cada bloco: `style = pool[clamp(len−2, 0, 509) * 256 .. +256]`
   (heurística do kokoro.js) e a cadeia
   `A.run({ input_ids int64[1,N], style f32[1,256], speed f32[1] })` →
   `B.run(handoffA)` → `C.run(handoffB)` → `waveform f32[1,S]`.
3. As amostras (f32, 24 kHz) são copiadas, concatenadas e codificadas em
   WAV 16-bit.

### Onde ficam os bytes

| Item | Origem em runtime | Cache |
|---|---|---|
| Modelo `kokoro-partA/B/C.onnx` (163 MB em 3 arquivos) | `public/tts-assets` (versionado) → IndexedDB (download do aluno) | IDB |
| Voz `pf_dora.bin` (0,5 MB) | `public/tts-assets` → IndexedDB | IDB |
| eSpeak (wasm + manifest + data, ~5,9 MB) | `public/tts-assets` → IndexedDB | IDB |
| ORT `ort-wasm-simd-threaded.wasm` (kernel, ~14,8 MB) | `public/tts-assets` → IndexedDB; entregue ao ORT via `env.wasm.wasmBinary` | IDB (1ª síntese offline) |

A base padrão é `raw.githubusercontent.com/w15channel/wr-educonnect/<commit>/
public/tts-assets`, com o commit pinado em `assets.js`. Um commit fixo evita
mudanças de branch, mas **não garante acesso**: o repositório passou a ser
privado e novos downloads anônimos podem falhar. O comportamento da versão
implantada e o acesso anônimo a esses arquivos não foram comprovados nesta
sessão. `VITE_TTS_ASSET_BASE` permite substituir a base no build; o Vite
copia `public/tts-assets` para `dist/tts-assets`, e `/tts-assets` é uma
alternativa para ensaio no mesmo domínio se o provedor realmente servir os
arquivos. Isso ainda exige homologar tamanhos, conteúdo, tipos MIME, limites e
custos da hospedagem, download, cache e síntese no navegador antes de qualquer
publicação. Não há mudança automática na versão em produção.

## Diagnóstico no navegador

`/tts-test.html` (em `public/`) foi criada para diagnosticar o pipeline:
baixa os assets com progresso, sintetiza uma frase fixa, decodifica o WAV e
mostra amostras/RMS/duração (esperado: ~5 s de áudio, RMS ≈ 0,06, 100% de
amostras não-zero). Ela importa módulos de `/src/`; o build padrão do Vite
copia esse HTML como arquivo estático, mas não publica esses módulos nesse
caminho. Portanto, a página **não está validada em um build de produção** e
não se deve presumir que funcione fora do servidor de desenvolvimento. Em
qualquer ensaio, use apenas texto fictício e evite conectar o portal real.

## Validações feitas (protótipo local, não versionado)

- **Modelo**: `kokoro-fp16-fixed.onnx` (src32 corrigido no
  `source_length`) sintetiza o fixture `ids.json` no ORT-web WASM
  (numThreads=1) com 121.200 amostras, RMS 0,0636, 0 NaN, dentro de 1e-4
  do áudio de referência gerado no Python (CPU). O export
  `kokoro-fp16-patched.onnx` (sem src32) produz NaN — não usar.
- **Split A→B→C** (mesmo modelo, 3 sessões):
  - No CPU (ORT 1.32, numThreads=1, `GraphOptimizationLevel=0`), os 148
    tensors de handoff de A são **bit-idênticos** entre o grafo completo
    e a parte A; com `Level=2` (fusões do EP) diferem em 2 tensors por
    1 ULP fp16 — a simetria de fusões é a única fonte de diferença, não
    o corte.
  - No WASM (mesmo kernel do app, ort-web 1.31.1, numThreads=1), a parte
    A produziu os 148 tensors de handoff **bit-idênticos** aos do grafo
    completo no mesmo fixture.
  - End-to-end CPU: cadeia A→B→C vs modelo completo no mesmo fixture:
    correlação **0,9954** (≥ 0,99), primeiro sample diferente em 3810.
  - A validação de qualidade end-to-end (121.200 amostras, ref 1e-4) foi
    feita no modelo completo; o split não altera nenhum nó do grafo.
- **G2P**: `phonemesToIds(fixture.ph)` reproduz os 108 ids do fixture com
  exatidão (114 de vocabulário + colapso e2m + alinhamento de
  pontuação/espaço). Os 191 testes da suíte cobrem isso
  (`src/lib/tts/*.test.js`).
- **eSpeak 0.2.0** (npm `espeak-phonemizer`): os binários
  (wasm/manifest/data) do dist 0.2.0 são **idênticos byte a byte** aos do
  0.1.2 usado no protótipo (md5 conferido), então não há drift de G2P.
  Texto pt-BR natural mapeia 100% para o vocabulário (0 símbolos
  descartados em 5 frases de teste).
- **Voz**: `pf_dora.bin` = 522.240 B = 510×256 f32 (pool universal do
  kokoro.js; todas as 54 vozes têm esse tamanho).

## Limitações conhecidas / cuidados

- **e2m é aproximação**: o eSpeak do navegador emite diptongos/africadas
  sem as ligaduras (`^`) do espeak-ng 1.52 usado no pipeline de
  referência; o colapso em pares (`eɪ→A`, `tʃ→ʧ`, …) cobre os casos do
  vocabulário, mas fonemizações divergentes do 1.52 produzem pronúncia
  levemente diferente (o modelo tolera — é treinado com G2P do misaki).
- **`speed`**: a velocidade do seletor 1x/1.5x/2x agora vai para o
  TENSOR `speed` do modelo no caminho local (limitada a 0.5–2, a faixa de
  treino do Kokoro) — o áudio já sai do modelo na velocidade pedida. No
  backend (ElevenLabs/Pollinations) a velocidade continua aplicada por
  `audio.playbackRate`. A fórmula unificada de reprodução é
  `playbackRate = rate / genRate`, onde `genRate` é a velocidade embutida
  na geração (1 no backend, a própria velocidade no local) — por isso o
  `Audio` criado pelo readingVoice expõe `readingVoiceGenRate` (usado no
  ajuste em tempo real em `Apostila.jsx`). A velocidade entra na chave do
  cache (`readingVoiceKey`), e entradas antigas (sem o campo `genRate`)
  são tratadas como velocidade 1 — todas eram geradas assim.
  Validação auditiva (speed do modelo vs playbackRate) ainda por fazer em
  browser real; se soar pior, o fallback é forçar `rate` sempre por
  playbackRate.
- **Pool de estilo**: os 510 vetores são indexados pelo **número de
  tokens** do bloco — a fórmula `clamp(tokens−2, 0, 509)` é a da
  biblioteca oficial kokoro-js (hexgrad/kokoro); o README Python usa o
  equivalente `voices[len(tokens)]` (input com 2 pads; sem clamp, estoura
  em 510). **Não existe mapeamento palavra→slot** em nenhuma
  implementação (pesquisa registrada no item 4 do
  `tts-pendencias.md` — concluída); a variação de timbre entre frases é
  propriedade do próprio pool (estilos da Dora), não acidental.
- **Leitura de bytes f32**: `loadVoicePool` (e qualquer consumer de
  binário f32) deve usar `new Float32Array(buf, byteOffset, n)` (view),
  nunca `new Float32Array(Uint8Array)` — a cópia element-wise corrompe os
  dados (foi a causa raiz dos NaN do patch anterior do modelo).
- **Tamanho**: 176 MB é pesado; por isso o download é explícito, com
  barra de progresso, e o app segue funcionando sem ele.
- **3 sessões**: a cadeia A→B→C cria 3 sessões ORT (~10 s no total, em
  vez de ~4 s para uma). Esse custo é pago **logo após o download** (os
  motores são aquecidos em segundo plano **dentro do Web Worker** — a UI
  nem percebe), de modo que a primeira leitura já sai sem espera extra.
- **Download**: 2 arquivos em paralelo, com novas tentativas em falhas
  transitórias (rede, 5xx, 408, 429) e em download **travado** (sem
  nenhum byte por 60 s a tentativa é abortada e repetida) — 4xx
  determinísticos (404/403) falham na hora. Arquivos já no IndexedDB são
  pulados. Em falha, o estado volta para "idle" (o botão recua para
  "Baixar" — nunca fica travado em "Baixando… X%").
- **Runtime ORT offline**: o kernel `ort-wasm-simd-threaded.wasm`
  (~14,8 MB) agora **vai para o IndexedDB** junto com os assets e é
  entregue ao ORT via `env.wasm.wasmBinary` (o glue do ORT usa o binário
  direto, sem fetch). Ou seja: após o download a voz local funciona
  **100% offline, desde a primeira síntese**. Migração: download anterior
  a essa versão (sem o kernel no IDB) segue no caminho antigo — o ORT
  busca o kernel de `ASSET_BASE` (cache HTTP) — e a voz continua
  funcionando; o kernel só entra no IDB num re-download. (O `.mjs` do ORT
  é bundlado pelo Vite, não precisa de rede.)
- **Asset corrompido é ignorado limpo**: a inicialização dos motores
  confere o tamanho exato de cada asset no IndexedDB; asset truncado
  (download antigo interrompido) não vira erro criptográfico do ORT — a
  voz local devolve null (fallback para backend/nativa) e o botão de
  download re-baixa o arquivo com tamanho errado.
- **Nem todo navegador dá conta**: é WASM single-thread
  (~3 s para criar cada sessão + ~14 s por trecho de 5 s em hardware
  modesto). Desde o item 1 do backlog esse processamento roda **no Web
  Worker** (a UI não trava; o aluno só vê o indicador "preparando"); nos
  telefones antigos a via local pode ser lenta demais — o aluno
  simplesmente não baixa o modelo e usa o backend.

## Publicando os assets

Os binários estão versionados em `public/tts-assets/` (commit `dcb7147`),
mas o endereço raw padrão pode deixar de funcionar para usuários anônimos
com o repositório privado. Escolha e homologue uma hospedagem apropriada para
os assets antes de depender de novos downloads. O manifesto verifica tamanho
dos arquivos baixados; tamanho não é um hash criptográfico nem comprova a
origem. As cópias dos modelos estão também nos três ZIPs TTS do Drive.

Para uma nova versão de modelo/voz, preserve os originais e registre hashes,
atualize o manifesto e teste o carregamento e a síntese em uma cópia isolada.
Se usar uma base alternativa, configure `VITE_TTS_ASSET_BASE` no build e
verifique se cada arquivo realmente está disponível para os navegadores que
precisam dele. O limite de 100 MB do Git não assegura que outro provedor aceite
os mesmos arquivos. Não altere produção antes de homologar a distribuição e o
rollback.
