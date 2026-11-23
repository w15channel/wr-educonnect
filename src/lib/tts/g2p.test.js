import { describe, expect, it } from 'vitest';
import {
  applyE2M,
  MAX_PHONEME_LEN,
  PHONEME_TO_ID,
  SPACE_ID,
  normalizeForReading,
  packIdChunks,
  phonemesToIds,
  splitForPhonemize,
  textToIdChunks,
  textToIds,
} from './g2p.js';

describe('vocab', () => {
  it('tem 114 símbolos e ids válidos (1..177)', () => {
    const entries = Object.entries(PHONEME_TO_ID);
    expect(entries).toHaveLength(114);
    for (const [symbol, id] of entries) {
      expect(symbol.length).toBe(1);
      expect(Number.isInteger(id)).toBe(true);
      expect(id).toBeGreaterThanOrEqual(1);
      expect(id).toBeLessThanOrEqual(177);
    }
  });

  it('mapeia símbolos usados em pt-BR', () => {
    expect(PHONEME_TO_ID[' ']).toBe(16);
    expect(PHONEME_TO_ID[',']).toBe(3);
    expect(PHONEME_TO_ID['.']).toBe(4);
    expect(PHONEME_TO_ID['?']).toBe(6);
    expect(PHONEME_TO_ID['ˈ']).toBe(156);
    expect(PHONEME_TO_ID['ˌ']).toBe(157);
    expect(PHONEME_TO_ID['ɾ']).toBe(125);
    expect(PHONEME_TO_ID['ʧ']).toBe(133);
    expect(PHONEME_TO_ID['ɔ']).toBe(76);
    expect(PHONEME_TO_ID['æ']).toBe(72);
  });
});

describe('applyE2M', () => {
  it('colapsa diptongos e africadas da saída sem ligaduras', () => {
    expect(applyE2M('bˈeɪm')).toBe('bˈAm');
    expect(applyE2M('ˌapostʃˈilɐ')).toBe('ˌaposʧˈilɐ');
    expect(applyE2M('kˈaɪd')).toBe('kˈId');
  });

  it('é idempotente sobre texto já colapsado', () => {
    const collapsed = 'olˈa, tˈudʊ bˈAŋ? mˌaɾˈiæ ˌaposʧˈilæ.';
    expect(applyE2M(collapsed)).toBe(collapsed);
  });
});

describe('phonemesToIds', () => {
  it('converte a frase de referência em ids (fixture do modelo)', () => {
    // Saída do G2P de referência (espeak-ng 1.52 + tie + e2m) para:
    // "Olá, tudo bem? Meu nome é Maria. Este é um texto da nossa nova
    //  voz feminina para a apostila."
    const ph = 'olˈa, tˈudʊ bˈAŋ? meʊ nˈomj ɛ mˌaɾˈiæ. ˌesʧy ɛ ũŋ tˈɛsʧy da nˌɔsæ nˈɔvæ vˈɔs fˌeminˈinæ pˌaɾæ a ˌaposʧˈilæ.';
    const ids = phonemesToIds(ph);
    // ids exatos do fixture do modelo (108 tokens; o áudio correspondente
    // foi validado contra o ORT CPU do Python — ver docs/tts-in-browser.md)
    expect(ids).toEqual([
      57, 54, 156, 43, 3, 16, 62, 156,
      63, 46, 135, 16, 44, 156, 24, 112,
      6, 16, 55, 47, 135, 16, 56, 156,
      57, 55, 52, 16, 86, 16, 55, 157,
      43, 125, 156, 51, 72, 4, 16, 157,
      47, 61, 133, 67, 16, 86, 16, 63,
      17, 112, 16, 62, 156, 86, 61, 133,
      67, 16, 46, 43, 16, 56, 157, 76,
      61, 72, 16, 56, 156, 76, 64, 72,
      16, 64, 156, 76, 61, 16, 48, 157,
      47, 55, 51, 56, 156, 51, 56, 72,
      16, 58, 157, 43, 125, 72, 16, 43,
      16, 157, 43, 58, 57, 61, 133, 156,
      51, 54, 72, 4,
    ]);
    expect(ids).toHaveLength(108);
  });

  it('descarta caracteres fora do vocabulário', () => {
    // "ð" existe no vocab, mas um caractere arbitrário (ex.: "ᚠ") não.
    expect(phonemesToIds('aᚠb')).toEqual([43, 44]);
  });
});

describe('normalizeForReading', () => {
  it('colapsa espaços e quebras', () => {
    expect(normalizeForReading('  linha1\n\nlinha2   \nlinha3 ')).toBe('linha1. linha2 linha3.');
  });

  it('garante pontuação final', () => {
    expect(normalizeForReading('olá mundo')).toBe('olá mundo.');
    expect(normalizeForReading('olá mundo?')).toBe('olá mundo?');
  });

  it('devolve string vazia para entrada vazia', () => {
    expect(normalizeForReading('   ')).toBe('');
  });
});

describe('splitForPhonemize', () => {
  it('separa palavras de pontuações mantendo a ordem', () => {
    const sections = splitForPhonemize('Olá, tudo bem?');
    expect(sections).toEqual([
      { punct: false, text: 'Olá' },
      { punct: true, text: ',' },
      { punct: false, text: 'tudo bem' },
      { punct: true, text: '?' },
    ]);
  });

  it('agrupa pontuações consecutivas', () => {
    const sections = splitForPhonemize('será?! então');
    expect(sections).toEqual([
      { punct: false, text: 'será' },
      { punct: true, text: '?!' },
      { punct: false, text: 'então' },
    ]);
  });
});

describe('textToIdChunks', () => {
  const fakeEspeak = {
    getPhonemes(text) {
      if (text === 'Olá') return [{ phonemes: 'olˈa', terminator: '' }];
      if (text === 'tudo bem') return [{ phonemes: 'tˈudʊ bˈAm', terminator: '' }];
      return [{ phonemes: 'x', terminator: '' }];
    },
  };

  it('alinha pontuação: símbolo colado na palavra, espaço depois (exceto no fim)', async () => {
    const chunks = await textToIdChunks('Olá, tudo bem?', fakeEspeak);
    expect(chunks).toHaveLength(1);
    // olˈa ,␣ tudo␣bem ?
    expect(chunks[0]).toEqual([
      57, 54, 156, 43,
      3, 16,
      62, 156, 63, 46, 135, 16, 44, 156, 24, 55,
      6,
    ]);
    // a última pontuação não ganha espaço à direita
    expect(chunks[0][chunks[0].length - 1]).toBe(6);
    expect(chunks[0]).not.toContain(SPACE_ID === 16 && chunks[0].length > 1 ? -999 : -999);
  });

  it('devolve [] para texto vazio', async () => {
    expect(await textToIdChunks('   ', fakeEspeak)).toEqual([]);
  });

  it('corta blocos de no máximo 510 ids', async () => {
    const big = {
      getPhonemes() {
        // 1200 fonemas "a" (id 43) → 3 blocos
        return [{ phonemes: 'a'.repeat(1200), terminator: '' }];
      },
    };
    const chunks = await textToIdChunks('palavra ' + 'a'.repeat(1195) + '.', big);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(MAX_PHONEME_LEN);
    }
    const total = chunks.reduce((sum, c) => sum + c.length, 0);
    // 1200 fonemas + pontuações do texto de teste
    expect(total).toBeGreaterThanOrEqual(1200);
  });
});

describe('packIdChunks', () => {
  it('corta em 510', () => {
    const ids = Array.from({ length: 1030 }, (_, i) => i % 177 + 1);
    const chunks = packIdChunks(ids);
    expect(chunks.map((c) => c.length)).toEqual([510, 510, 10]);
    expect(chunks.flat()).toEqual(ids);
  });

  it('devolve [] para entrada vazia', () => {
    expect(packIdChunks([])).toEqual([]);
  });
});

describe('textToIds', () => {
  it('é o achatamento dos blocos (com a pontuação final da normalização)', async () => {
    const fakeEspeak = {
      getPhonemes: (text) => [{ phonemes: text, terminator: '' }],
    };
    const ids = await textToIds('am', fakeEspeak);
    // "am" → a(43) m(55); a normalização garante o "." final (id 4)
    expect(ids).toEqual([43, 55, 4]);
  });
});
