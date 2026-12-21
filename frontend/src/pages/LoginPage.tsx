import { useState, type FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Download, Sun, UserRound, Volume2 } from 'lucide-react';
import { useSaveProfileNameMutation } from '@/api/queries';
import { getStoredLearnerName } from '@/api/local';
import { playFanfareSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { Mascot } from '@/components/Mascot';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePwaInstall } from '@/lib/pwa';

export function LoginPage() {
  const navigate = useNavigate();
  const saveNameMutation = useSaveProfileNameMutation();
  const { canInstall, promptInstall } = usePwaInstall();

  const [name, setName] = useState(() => getStoredLearnerName() ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const trimmed = name.trim();
  // Maskot bereaksi pada isian: sedih saat salah, girang saat nama sudah valid
  const mascotMood = errorMsg ? 'sad' : trimmed.length >= 2 ? 'cheer' : 'happy';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (trimmed.length < 2) {
      setErrorMsg('Masukkan nama panggilan minimal 2 huruf ya!');
      return;
    }

    setErrorMsg(null);

    await saveNameMutation.mutateAsync(trimmed);

    playFanfareSfx(false);
    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.65 },
      colors: ['#0038A8', '#CE1126', '#FCD116', '#16A34A'],
    });
    speakTagalog(`Mabuhay, ${trimmed}! Tara, mag-aral na tayo!`, 'normal');

    await navigate({ to: '/' });
  };

  return (
    <div className="pat-doodle flex min-h-screen flex-col items-center justify-center overflow-x-hidden px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Banner merek: sinar matahari Filipina + maskot di tepi bawah */}
        <div className="chamfer pat-rays relative overflow-hidden border-2 border-b-[6px] border-[#002B80] bg-[#0038A8] px-5 pb-0 pt-6 text-center text-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-b-4 border-[#D97706] bg-[#FCD116] text-slate-950">
            <Sun className="h-8 w-8 fill-slate-950" />
          </div>
          <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
            Tagalin<span className="text-[#FCD116]">dual</span>
          </h1>
          <p className="mx-auto mt-1 max-w-xs text-sm font-semibold text-white/90">
            Belajar Tagalog dari Bahasa Indonesia. Cukup nama panggilan, tanpa kata sandi.
          </p>

          <div className="mt-2 flex items-end justify-center gap-6">
            <Mascot who="sari" mood={mascotMood} size={104} interactive />
            <Mascot who="juan" mood={mascotMood} size={104} interactive />
          </div>
        </div>

        {/* Form nama */}
        <Card className="mt-4 border-b-[6px] p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="learner-name"
                className="mb-2 flex items-center justify-between font-heading text-base font-extrabold text-slate-800"
              >
                <span>Siapa nama panggilanmu?</span>
                <span className="text-xs font-bold text-[#0038A8]">Ano ang pangalan mo?</span>
              </label>

              <div className="relative">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="learner-name"
                  type="text"
                  autoFocus
                  maxLength={40}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Nama panggilanmu"
                  aria-invalid={Boolean(errorMsg)}
                  aria-describedby={errorMsg ? 'learner-name-error' : undefined}
                  className="min-h-[56px] w-full rounded-2xl border-2 border-[#D9CFB2] bg-[#FFFDF6] pl-12 pr-4 font-heading text-lg font-bold text-slate-900 transition-colors placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#0038A8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0038A8]/15"
                />
              </div>

              {errorMsg && (
                <p id="learner-name-error" role="alert" className="mt-2 text-sm font-bold text-[#CE1126]">
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Pratinjau kalimat pertama + suara */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#0038A8]/20 bg-[#EAF1FF] p-3.5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0038A8]/80">Kalimat Tagalog pertamamu</p>
                <p className="truncate font-heading text-lg font-extrabold text-[#0038A8]">
                  “Kumusta! Ako si {trimmed || '...'}!”
                </p>
                <p className="text-xs font-semibold text-slate-600">Halo! Saya {trimmed || '...'}!</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  speakTagalog(
                    trimmed ? `Kumusta! Ako si ${trimmed}!` : 'Kumusta! Ano ang pangalan mo?',
                    'normal',
                  )
                }
                aria-label="Dengarkan sapaan dalam suara asli Filipina"
                title="Dengarkan sapaan namamu dalam suara asli Filipina"
                className="sheen flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 border-[#002B80] bg-[#0038A8] text-[#FCD116] hover:bg-[#002B80] active:translate-y-[1px]"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <Button
              type="submit"
              variant="gold"
              size="lg"
              disabled={saveNameMutation.isPending}
              className="w-full"
            >
              <span>{saveNameMutation.isPending ? 'Menyiapkan...' : 'Mulai Belajar'}</span>
              <ArrowRight className="h-5 w-5" />
            </Button>
          </form>

          {canInstall && (
            <div className="mt-4 border-t-2 border-[#E7E0CC] pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => void promptInstall()}
                className="w-full"
              >
                <Download className="h-4 w-4 text-[#0038A8]" />
                Pasang Tagalindual di HP / Desktop
              </Button>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
