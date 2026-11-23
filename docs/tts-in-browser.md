# Voz local da Apostila (TTS in-browser, Kokoro-82M)

A leitura da Apostila ganhou uma terceira origem de áudio: **a nossa voz
rodando no próprio navegador do aluno** (modelo Kokoro-82M via
onnxruntime-web/WASM). É opcional e ativada por um download único de
~162 MB feito pelo próprio aluno no leitor da apostila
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

## Arquitetura

```
src/lib/tts/
  g2p.js        texto → fonemas (espeak) → ids do vocabulário de 114
  vocab.js      mapa símbolo → id (114 entradas, gerado do vocab do modelo)
  assets.js     manifesto dos assets + base de URL (release)
  idbStore.js   cache de blobs no IndexedDB (wr-tts-assets)
  voice.js      pool de estilo da voz (510×256 f32) — SEMPRE como view
  engine.js     sessão ORT-web (WASM) + synthesizeChunk
  wav.js        encoder WAV PCM16 24 kHz mono
  localTts.js   orquestrador: download (com progresso) + síntese
src/components/apostila/LocalVoiceButton.jsx
                botão do leitor (baixar / disponibilidade / progresso)
```

### Fluxo de síntese

1. `textToIdChunks`: normaliza o texto, separa palavras de pontuação,
   fonemiza cada trecho de palavras com o eSpeak (WASM) em `pt-br`,
   aplica o colapso e2m e mapeia para ids (espaço=16; pontuação cola na
   palavra, espaço depois, exceto no fim). Blocos de no máximo 510 ids.
2. Para cada bloco: `style = pool[clamp(len−2, 0, 509) * 256 .. +256]`
   (heurística do kokoro.js) e
   `session.run({ input_ids int64[1,N], style f32[1,256], speed f32[1] })`.
3. As amostras (f32, 24 kHz) são copiadas, concatenadas e codificadas em
   WAV 16-bit.

### Onde ficam os bytes

| Item | Origem em runtime | Cache |
|---|---|---|
| Modelo `kokoro-fp16-fixed.onnx` (163 MB) | Release → IndexedDB (download do aluno) | IDB |
| Voz `pf_dora.bin` (0,5 MB) | Release → IndexedDB | IDB |
| eSpeak (wasm + manifest + data, ~5,9 MB) | Release → IndexedDB | IDB |
| ORT `ort-wasm-simd-threaded.*` (~14,9 MB) | Release, buscado pelo próprio ORT | cache HTTP do navegador |

Base de URL: release `tts-models-v0.1.0` deste repositório
(`ASSET_BASE`), sobrescrita em dev por `VITE_TTS_ASSET_BASE`.

## Validações feitas (protótipo em `.tts-proto/`, não versionado)

- **Modelo**: `kokoro-fp16-fixed.onnx` (src32 corrigido no
  `source_length`) sintetiza o fixture `ids.json` no ORT-web WASM
  (numThreads=1) com 121.200 amostras, RMS 0,0636, 0 NaN, dentro de 1e-4
  do áudio de referência gerado no Python (CPU). O export
  `kokoro-fp16-patched.onnx` (sem src32) produz NaN — não usar.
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
- **`speed`**: por ora fixo em 1.0 no caminho local. O seletor 1x/1.5x/2x
  do leitor aplica `audio.playbackRate` (reprodução), o que funciona para
  qualquer origem; mapear `speed` para o modelo é melhoria futura
  (o tensor já existe nos inputs).
- **Pool de estilo**: o índice do estilo é `clamp(tokens−2, 0, 509)`, a
  mesma heurística do kokoro.js (slot "genérico"); não há mapeamento
  palavra→slot específico.
- **Leitura de bytes f32**: `loadVoicePool` (e qualquer consumer de
  binário f32) deve usar `new Float32Array(buf, byteOffset, n)` (view),
  nunca `new Float32Array(Uint8Array)` — a cópia element-wise corrompe os
  dados (foi a causa raiz dos NaN do patch anterior; ver
  `.tts-proto/NOTES-root-cause.md`).
- **Tamanho**: 162 MB é pesado; por isso o download é explícito, com
  barra de progresso, e o app segue funcionando sem ele.
- **Nem todo navegador dá conta**: é WASM single-thread
  (~3 s para criar a sessão + ~14 s por trecho de 5 s em hardware
  modesto). Nos telefones antigos a via local pode ser lenta demais — o
  aluno simplesmente não baixa o modelo e usa o backend.

## Publicando os assets

Os binários **não entram no git** (`.gitignore`: `release-assets/`).
Eles estão em `release-assets/` no workspace e devem ser enviados para o
release `tts-models-v0.1.0` localmente:

```bash
gh release upload tts-models-v0.1.0 \
  release-assets/kokoro-fp16-fixed.onnx release-assets/pf_dora.bin \
  release-assets/ort-wasm-simd-threaded.wasm release-assets/ort-wasm-simd-threaded.mjs \
  release-assets/espeak-ng.wasm release-assets/espeak-manifest.json \
  release-assets/espeak-data.data
```

Integridade: `cd release-assets && sha256sum -c SHA256SUMS.txt --ignore-errors`.

Para nova versão de modelo/voz: baixar os novos arquivos para
`release-assets/`, atualizar os tamanhos em `src/lib/tts/assets.js` e o
`ASSET_BASE` (tag do release), e criar o release novo.
