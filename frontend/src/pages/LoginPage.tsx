import { useState, type FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Download, Sparkles, Sun, UserRound, Volume2 } from 'lucide-react';
import { useSaveProfileNameMutation } from '@/api/queries';
import { getStoredLearnerName } from '@/api/local';
import { playClickSfx, playFanfareSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (trimmed.length < 2) {
      setErrorMsg('Masukkan nama panggilan minimal 2 huruf ya!');
      return;
    }

    setErrorMsg(null);
    playClickSfx();

    await saveNameMutation.mutateAsync(trimmed);

    playFanfareSfx(false);
    confetti({
      particleCount: 55,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#0038A8', '#CE1126', '#FCD116', '#16A34A'],
    });
    speakTagalog(`Mabuhay, ${trimmed}! Tara, mag-aral na tayo!`, 'normal');

    await navigate({ to: '/' });
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#EFF6FF] via-white to-[#FFFBEB]/60 px-4 py-10">
      {/* Dekorasi Latar Halus */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[#0038A8]/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-[#FCD116]/25 blur-3xl"
        aria-hidden
      />

      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <motion.div
            animate={{ rotate: [0, 6, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative mb-4 flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-[#002B80] border-b-[6px] bg-[#0038A8] text-[#FCD116] shadow-xl"
          >
            <Sun className="h-11 w-11 fill-[#FCD116]" />
            <span
              className="absolute -bottom-1.5 -right-1.5 h-5 w-5 rounded-full border-2 border-white bg-[#CE1126]"
              aria-hidden
            />
          </motion.div>

          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0038A8]/20 bg-white px-3.5 py-1 font-heading text-xs font-extrabold text-[#0038A8] shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
            Bahasa Indonesia → Tagalog (12 Unit)
          </span>

          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Tagalin<span className="text-[#CE1126]">dual</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Cukup masukkan nama panggilanmu — tanpa kata sandi, langsung mulai petualangan bahasa
            Tagalog!
          </p>
        </div>

        {/* Kartu Form Input Nama */}
        <Card className="border-2 border-[#E2E8F0] border-b-[6px] bg-white p-6 sm:p-7 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="learner-name"
                className="mb-2 flex items-center justify-between font-heading text-sm font-extrabold text-slate-800"
              >
                <span>Siapa nama panggilanmu?</span>
                <span className="text-xs font-semibold text-[#0038A8]">Ano ang pangalan mo?</span>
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
                  placeholder="Misal: Budi, Sari, Rizwan..."
                  className="min-h-[54px] w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] pl-12 pr-4 font-heading text-base font-bold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#0038A8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0038A8]/15 transition-all"
                />
              </div>

              {errorMsg && (
                <p className="mt-2 text-xs font-bold text-[#CE1126]">{errorMsg}</p>
              )}
            </div>

            {/* Live Preview Perkenalan Tagalog! */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#0038A8]/20 bg-[#EFF6FF] p-3.5">
              <div className="min-w-0">
                <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#0038A8]/75">
                  Kalimat Tagalog Pertamamu:
                </p>
                <p className="truncate font-heading text-base font-extrabold text-[#0038A8]">
                  “Kumusta! Ako si {trimmed || '...'}!”
                </p>
                <p className="text-xs font-medium text-slate-600">
                  Halo! Saya {trimmed || '...'}!
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  speakTagalog(
                    trimmed ? `Kumusta! Ako si ${trimmed}!` : 'Kumusta! Ano ang pangalan mo?',
                    'normal',
                  )
                }
                title="Dengarkan sapaan namamu dalam suara asli Filipina"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#002B80] border-b-4 bg-[#0038A8] text-[#FCD116] hover:bg-[#002B80] active:translate-y-[1px] cursor-pointer"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={saveNameMutation.isPending}
              className="w-full"
            >
              <span>{saveNameMutation.isPending ? 'Menyiapkan...' : 'Mulai Belajar Sekarang'}</span>
              <ArrowRight className="h-5 w-5" />
            </Button>
          </form>

          {canInstall && (
            <div className="mt-4 border-t-2 border-[#E2E8F0] pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  playClickSfx();
                  void promptInstall();
                }}
                className="w-full"
              >
                <Download className="h-4 w-4 text-[#0038A8]" />
                Install Aplikasi Tagalindual (PWA) ke HP / Desktop
              </Button>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
