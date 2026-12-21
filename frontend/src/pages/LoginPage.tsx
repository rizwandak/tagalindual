import { useState, type FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  KeyRound,
  Shuffle,
  Sun,
  UserRound,
  Volume2,
} from 'lucide-react';
import { useLoginWithUserIdMutation } from '@/api/queries';
import {
  generateUserIdFromName,
  getStoredLearnerName,
  getStoredUserId,
  normalizeUserId,
} from '@/api/local';
import { playClickSfx, playFanfareSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { Mascot } from '@/components/Mascot';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePwaInstall } from '@/lib/pwa';

export function LoginPage() {
  const navigate = useNavigate();
  const loginMutation = useLoginWithUserIdMutation();
  const { canInstall, promptInstall } = usePwaInstall();

  const [name, setName] = useState(() => getStoredLearnerName() ?? '');
  const [userIdInput, setUserIdInput] = useState(() => getStoredUserId() ?? '');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const trimmedName = name.trim();
  const normalizedId = normalizeUserId(userIdInput);
  const isValid = trimmedName.length >= 2 && Boolean(normalizedId);
  const mascotMood = errorMsg ? 'sad' : isValid ? 'cheer' : 'happy';

  const handleGenerateId = () => {
    playClickSfx();
    const generated = generateUserIdFromName(trimmedName);
    setUserIdInput(generated);
    if (errorMsg) setErrorMsg(null);
  };

  const handleCopyId = async () => {
    if (!normalizedId) return;
    try {
      await navigator.clipboard.writeText(normalizedId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (trimmedName.length < 2) {
      setErrorMsg('Masukkan nama panggilan minimal 2 huruf ya!');
      return;
    }

    const finalId = normalizeUserId(userIdInput);
    if (!finalId) {
      setErrorMsg(
        'User ID minimal 4 karakter (hanya huruf, angka, "-" atau "_"). Klik "Buat ID" bila bingung.',
      );
      return;
    }

    setErrorMsg(null);

    const result = await loginMutation.mutateAsync({
      userId: finalId,
      name: trimmedName,
    });

    playFanfareSfx(!result.isNew);
    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.65 },
      colors: ['#0038A8', '#CE1126', '#FCD116', '#16A34A'],
    });
    speakTagalog(
      result.isNew
        ? `Mabuhay, ${trimmedName}! Tara, mag-aral na tayo!`
        : `Maligayang pagbabalik, ${trimmedName}!`,
      'normal',
    );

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
            Masuk dengan Nama &amp; User ID agar progresmu tersimpan dan bisa dibuka di perangkat
            mana saja.
          </p>

          <div className="mt-2 flex items-end justify-center gap-6">
            <Mascot who="sari" mood={mascotMood} size={96} interactive />
            <Mascot who="juan" mood={mascotMood} size={96} interactive />
          </div>
        </div>

        {/* Form Nama + User ID */}
        <Card className="mt-4 border-b-[6px] p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Nama Panggilan */}
            <div>
              <label
                htmlFor="learner-name"
                className="mb-1.5 flex items-center justify-between font-heading text-sm sm:text-base font-extrabold text-slate-800"
              >
                <span>Nama Panggilan</span>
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
                  className="min-h-[52px] w-full rounded-2xl border-2 border-[#D9CFB2] bg-[#FFFDF6] pl-12 pr-4 font-heading text-base font-bold text-slate-900 transition-colors placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#0038A8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0038A8]/15"
                />
              </div>
            </div>

            {/* Input User ID untuk lintas perangkat */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="learner-user-id"
                  className="font-heading text-sm sm:text-base font-extrabold text-slate-800"
                >
                  User ID
                </label>
                <button
                  type="button"
                  onClick={handleGenerateId}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#0038A8]/25 bg-[#EAF1FF] px-2.5 py-1 font-heading text-xs font-extrabold text-[#0038A8] hover:bg-[#DCE8FF]"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Buat ID</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="learner-user-id"
                    type="text"
                    maxLength={48}
                    value={userIdInput}
                    onChange={(e) => {
                      setUserIdInput(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''));
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="contoh: budi-2026"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    className="min-h-[52px] w-full rounded-2xl border-2 border-[#D9CFB2] bg-[#FFFDF6] pl-12 pr-4 font-heading text-base font-bold text-slate-900 transition-colors placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#0038A8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0038A8]/15"
                  />
                </div>

                {normalizedId && (
                  <button
                    type="button"
                    onClick={() => void handleCopyId()}
                    title="Salin User ID"
                    aria-label="Salin User ID"
                    className="flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 border-[#E7E0CC] bg-white text-[#0038A8] hover:bg-[#EAF1FF]"
                  >
                    {copied ? (
                      <Check className="h-5 w-5 text-[#16A34A]" />
                    ) : (
                      <Copy className="h-5 w-5" />
                    )}
                  </button>
                )}
              </div>

              <p className="mt-1.5 text-xs font-semibold text-slate-500">
                Catat User ID ini. Masukkan ID yang sama di HP atau laptop lain untuk lanjutkan
                progresmu.
              </p>

              {errorMsg && (
                <p
                  id="learner-name-error"
                  role="alert"
                  className="mt-2 rounded-xl border border-[#CE1126]/30 bg-[#FEF2F2] px-3 py-2 text-xs sm:text-sm font-bold text-[#CE1126]"
                >
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Pratinjau kalimat pertama + suara */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#0038A8]/20 bg-[#EAF1FF] p-3.5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0038A8]/80">Kalimat Tagalog pertamamu</p>
                <p className="truncate font-heading text-base sm:text-lg font-extrabold text-[#0038A8]">
                  “Kumusta! Ako si {trimmedName || '...'}!”
                </p>
                <p className="text-xs font-semibold text-slate-600">
                  Halo! Saya {trimmedName || '...'}!
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  speakTagalog(
                    trimmedName
                      ? `Kumusta! Ako si ${trimmedName}!`
                      : 'Kumusta! Ano ang pangalan mo?',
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
              disabled={loginMutation.isPending}
              className="w-full"
            >
              <span>{loginMutation.isPending ? 'Menyambungkan akun...' : 'Masuk & Belajar'}</span>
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
