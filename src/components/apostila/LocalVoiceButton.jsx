import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Loader2, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  downloadTtsAssets,
  getTtsState,
  hasLocalAssets,
  subscribeTts,
  ttsDownloadInfo,
  warmUpLocalTts,
} from '@/lib/tts/localTts';
import { clearReadingVoiceCache } from '@/lib/readingVoice';

/**
 * Botão "nossa voz no dispositivo" do leitor da apostila.
 *
 * A voz local (Kokoro-82M em WASM) é 100% opcional: enquanto o aluno não
 * baixar os ~176 MB de modelo, o leitor segue usando o backend/voz nativa.
 * Depois do download (que fica guardado em IndexedDB), as leituras são
 * geradas no próprio dispositivo — sem custo, sem cota e sem enviar o
 * texto para fora.
 */
export default function LocalVoiceButton() {
  const [available, setAvailable] = useState(false);
  const [checking, setChecking] = useState(true);
  const [state, setState] = useState(getTtsState());

  useEffect(() => {
    let alive = true;
    hasLocalAssets().then((ok) => {
      if (alive) {
        setAvailable(ok);
        setChecking(false);
        // Quem já baixou: aquece as 3 sessões em segundo plano para a
        // primeira leitura não esperar a criação delas (~10 s).
        if (ok) void warmUpLocalTts();
      }
    });
    const unsubscribe = subscribeTts(setState);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  const downloading = state.status === 'downloading';
  const percent = downloading ? Math.round((state.progress || 0) * 100) : null;
  const info = ttsDownloadInfo();

  const handleDownload = async () => {
    try {
      await downloadTtsAssets();
      // Blocos lidos ANTES do download ficaram no cache com a voz do
      // backend (ElevenLabs/Pollinations). Sem limpar, o capítulo abriria
      // com a voz antiga (bloco 1, do cache) e mudaria de voz no bloco 2
      // (gerado local). Limpar faz tudo ser (re)gerado na voz local.
      await clearReadingVoiceCache();
      setAvailable(true);
      toast.success(
        'Nossa voz está ativa neste dispositivo. As leituras agora são geradas aqui, sem custo — ' +
        'as já lidas serão re-geradas com a nova voz na próxima reprodução.',
      );
    } catch (error) {
      console.warn('Falha no download da voz local', error?.message || error);
      toast.error('Não foi possível baixar a voz local. Verifique sua conexão e tente de novo.');
    }
  };

  if (checking) {
    return (
      <Button size="sm" variant="outline" disabled className="gap-1.5">
        <Loader2 size={13} className="animate-spin" /> Verificando voz…
      </Button>
    );
  }

  if (available) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-bold text-emerald-300"
        title="A voz da apostila é gerada neste dispositivo (Kokoro-82M), sem custo e sem enviar o texto para fora."
      >
        <Volume2 size={13} /> Voz local ativa
        <CheckCircle2 size={13} />
      </span>
    );
  }

  if (downloading) {
    return (
      <Button size="sm" variant="outline" disabled className="gap-1.5">
        <Loader2 size={13} className="animate-spin" /> Baixando… {percent}%
      </Button>
    );
  }

  return (
    <Button size="sm" variant="outline" onClick={handleDownload} className="gap-1.5" title={
      'Baixa a voz da apostila para este dispositivo (~176 MB, um download só). ' +
      'Depois as leituras são geradas aqui mesmo: gratuitas, privadas e sem cota.'
    }>
      <Download size={13} /> Nossa voz no dispositivo ({info.label})
    </Button>
  );
}
