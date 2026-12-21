import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  Copy,
  Database,
  Download,
  Flame,
  Gem,
  Heart,
  Menu,
  RefreshCw,
  Sun,
  UserRound,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useRefillHeartsMutation, useUserStatsQuery } from '@/api/queries';
import { getLastSyncStatus } from '@/api/client';
import { getStoredLearnerName, getStoredUserId } from '@/api/local';
import { isSfxEnabled, playClickSfx, playRefillSfx, setSfxEnabled } from '@/audio/sfx';
import { Mascot } from '@/components/Mascot';
import {
  getPreferredVoiceGender,
  setPreferredVoiceGender,
  speakTagalog,
  type FilipinoVoiceGender,
} from '@/audio/speech';
import { usePwaInstall } from '@/lib/pwa';
import { Button } from '@/components/ui/button';

export function TopBar() {
  const navigate = useNavigate();
  const { data: stats } = useUserStatsQuery();
  const refillMutation = useRefillHeartsMutation();
  const { canInstall, promptInstall } = usePwaInstall();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());
  const [voiceGender, setVoiceGender] = useState<FilipinoVoiceGender>(() =>
    getPreferredVoiceGender(),
  );

  const learnerName = getStoredLearnerName() || stats?.name || 'Pelajar';
  const learnerUserId = getStoredUserId() || stats?.id || '';
  const syncStatus = getLastSyncStatus();
  const xp = stats?.xp ?? 0;
  const streak = stats?.streak ?? 0;
  const hearts = stats?.hearts ?? 5;
  const maxHearts = stats?.maxHearts ?? 5;

  const selectVoice = (next: FilipinoVoiceGender) => {
    setPreferredVoiceGender(next);
    setVoiceGender(next);
    playClickSfx();
    speakTagalog(next === 'female' ? 'Mabuhay! Ako si Blessica.' : 'Mabuhay! Ako si Angelo.');
  };

  return (
    <>
      <header className="glass sticky top-0 z-40">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          {/* Kiri: Brand Logo */}
          <Link
            to="/"
            onClick={() => playClickSfx()}
            className="group flex min-w-0 items-center gap-2 focus:outline-none"
          >
            <motion.div
              whileHover={{ rotate: [0, -8, 8, 0] }}
              transition={{ duration: 0.45 }}
              className="relative flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#002B80] border-b-4 bg-[#0038A8] text-[#FCD116] shadow-xs"
            >
              <Sun className="h-5 w-5 sm:h-6 sm:w-6 fill-[#FCD116]" />
              <span
                className="absolute -bottom-1 -right-1 h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full border-2 border-white bg-[#CE1126]"
                aria-hidden
              />
            </motion.div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-heading text-base font-extrabold tracking-tight text-[#0038A8] sm:text-xl leading-none">
                Tagalin<span className="text-[#CE1126]">dual</span>
              </span>
              <span className="hidden text-[11px] font-semibold text-slate-500 sm:inline mt-0.5 truncate">
                Kumusta, {learnerName}!
              </span>
            </div>
          </Link>

          {/* Kanan: Stat Ringkas (Streak, XP, Hearts) + Tombol Menu Interaktif */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Api Streak */}
            <div
              title="Daily Streak"
              className="flex h-10 items-center gap-1 rounded-2xl border-2 border-[#F59E0B]/30 bg-[#FFF6D6] px-2 sm:px-2.5"
            >
              <Flame
                className={`h-4 w-4 shrink-0 ${
                  streak > 0 ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-slate-400'
                }`}
              />
              <span className="font-heading text-xs sm:text-sm font-extrabold text-amber-700">
                {streak}
              </span>
            </div>

            {/* Permata XP */}
            <div
              title="Total XP"
              className="flex h-10 items-center gap-1 rounded-2xl border-2 border-[#0038A8]/20 bg-[#EAF1FF] px-2 sm:px-2.5"
            >
              <Gem className="h-4 w-4 shrink-0 fill-[#FCD116] text-[#F59E0B]" />
              <span className="font-heading text-xs sm:text-sm font-extrabold text-[#0038A8]">
                {xp}
              </span>
            </div>

            {/* Hati / Nyawa (klik untuk buka drawer jika ingin isi ulang) */}
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                if (hearts < maxHearts) {
                  refillMutation.mutate();
                } else {
                  setDrawerOpen(true);
                }
              }}
              title={hearts < maxHearts ? 'Ketuk untuk isi ulang 5 nyawa gratis!' : 'Nyawa penuh'}
              className="relative flex h-10 min-w-10 items-center justify-center gap-1 rounded-2xl border-2 border-[#CE1126]/25 bg-[#FEF2F2] px-2 sm:px-2.5 cursor-pointer hover:bg-red-100/70 transition-colors"
            >
              <Heart className="h-4 w-4 shrink-0 fill-[#CE1126] text-[#CE1126]" />
              <span className="font-heading text-xs sm:text-sm font-extrabold text-[#CE1126]">
                {hearts}
              </span>
            </button>

            {/* Tombol Hamburger / Menu Interaktif */}
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setDrawerOpen(true);
              }}
              aria-label="Buka menu pengaturan & profil"
              className="flex h-10 w-10 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#E7E0CC] border-b-4 bg-white font-heading text-xs font-extrabold text-slate-700 hover:border-[#0038A8]/40 hover:bg-[#EAF1FF] hover:text-[#0038A8] active:translate-y-[1px] cursor-pointer"
            >
              <Menu className="h-4 w-4 sm:h-4 sm:w-4 shrink-0 text-[#0038A8]" />
              <span className="hidden md:inline max-w-[96px] truncate">{learnerName}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Mobile / Slide-Over Menu Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-[#0B1B3F]/50"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              aria-label="Menu Tagalindual"
              className="fixed inset-y-0 right-0 z-50 flex w-[86vw] max-w-sm flex-col justify-between overflow-y-auto pat-banig-ink border-l-2 border-[#E7E0CC] bg-[#FFFDF6] p-5 shadow-2xl"
            >
              <div className="space-y-5">
                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b-2 border-[#E7E0CC] pb-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#002B80] bg-[#0038A8] text-[#FCD116]">
                      <UserRound className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Profil Pelajar
                      </p>
                      <p className="truncate font-heading text-base font-extrabold text-slate-900">
                        {learnerName}
                      </p>
                      {learnerUserId && (
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span className="truncate rounded-lg bg-[#EAF1FF] px-2 py-0.5 font-heading text-[11px] font-extrabold text-[#0038A8]">
                            ID: {learnerUserId}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(learnerUserId);
                                setCopiedId(true);
                                window.setTimeout(() => setCopiedId(false), 1600);
                              } catch {
                                // ignore
                              }
                            }}
                            aria-label="Salin User ID"
                            className="cursor-pointer rounded-md p-1 text-[#0038A8] hover:bg-[#EAF1FF]"
                          >
                            {copiedId ? (
                              <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Tutup menu"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#E7E0CC] text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Status Sinkronisasi Database */}
                <div
                  className={`rounded-2xl border-2 px-3 py-2 text-xs font-bold space-y-1 ${
                    syncStatus === 'synced'
                      ? 'border-[#16A34A]/30 bg-[#F0FDF4] text-[#15803D]'
                      : 'border-[#E7E0CC] bg-[#FFFDF6] text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 shrink-0" />
                    <span>
                      {syncStatus === 'synced'
                        ? 'Tersinkron ke database cloud'
                        : 'Mode lokal (nyalakan backend untuk sinkron lintas device)'}
                    </span>
                  </div>
                  {learnerUserId && (
                    <p className="text-[11px] font-semibold opacity-85">
                      Gunakan User ID <strong>{learnerUserId}</strong> untuk masuk dari perangkat
                      lain.
                    </p>
                  )}
                </div>

                {/* Ringkasan Statistik Pelajar */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl border-2 border-[#F59E0B]/30 bg-[#FFF6D6] p-2.5 text-center">
                    <Flame className="mx-auto h-5 w-5 fill-[#F59E0B] text-[#F59E0B]" />
                    <p className="mt-1 font-heading text-base font-extrabold text-amber-800">
                      {streak}
                    </p>
                    <p className="text-[10px] font-bold text-amber-700/80">Hari Streak</p>
                  </div>

                  <div className="rounded-2xl border-2 border-[#0038A8]/20 bg-[#EAF1FF] p-2.5 text-center">
                    <Gem className="mx-auto h-5 w-5 fill-[#FCD116] text-[#F59E0B]" />
                    <p className="mt-1 font-heading text-base font-extrabold text-[#0038A8]">
                      {xp}
                    </p>
                    <p className="text-[10px] font-bold text-slate-500">Total XP</p>
                  </div>

                  <div className="rounded-2xl border-2 border-[#CE1126]/25 bg-[#FEF2F2] p-2.5 text-center">
                    <Heart className="mx-auto h-5 w-5 fill-[#CE1126] text-[#CE1126]" />
                    <p className="mt-1 font-heading text-base font-extrabold text-[#CE1126]">
                      {hearts}/{maxHearts}
                    </p>
                    <p className="text-[10px] font-bold text-[#CE1126]/80">Nyawa</p>
                  </div>
                </div>

                {/* Isi Ulang Nyawa Gratis */}
                {hearts < maxHearts && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={refillMutation.isPending}
                    onClick={() => {
                      playClickSfx();
                      refillMutation.mutate();
                    }}
                    className="w-full"
                  >
                    <RefreshCw className="h-4 w-4 shrink-0" />
                    <span>Isi Ulang Penuh 5 Nyawa Gratis</span>
                  </Button>
                )}

                {/* Pilihan Suara Penutur Asli Filipina */}
                <div className="space-y-2">
                  <p className="text-xs font-heading font-extrabold uppercase tracking-wider text-slate-400">
                    Suara Penutur Asli Filipina
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => selectVoice('female')}
                      className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 py-2.5 font-heading text-xs font-extrabold transition-all cursor-pointer ${
                        voiceGender === 'female'
                          ? 'border-[#002B80] bg-[#0038A8] text-white'
                          : 'border-[#E7E0CC] bg-[#FFFDF6] text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Volume2 className="h-4 w-4 shrink-0" />
                      <span>Ate Blessica</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => selectVoice('male')}
                      className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 py-2.5 font-heading text-xs font-extrabold transition-all cursor-pointer ${
                        voiceGender === 'male'
                          ? 'border-[#002B80] bg-[#0038A8] text-white'
                          : 'border-[#E7E0CC] bg-[#FFFDF6] text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Volume2 className="h-4 w-4 shrink-0" />
                      <span>Kuya Angelo</span>
                    </button>
                  </div>
                </div>

                {/* Efek suara: bisa dimatikan */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={sfxOn}
                  onClick={() => {
                    const next = !sfxOn;
                    setSfxEnabled(next);
                    setSfxOn(next);
                    if (next) playRefillSfx();
                  }}
                  className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border-2 border-b-4 px-4 py-2.5 font-heading text-sm font-extrabold cursor-pointer ${
                    sfxOn
                      ? 'border-[#D97706] bg-[#FCD116] text-slate-950'
                      : 'border-[#E7E0CC] bg-white text-slate-500'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {sfxOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                    Efek Suara
                  </span>
                  <span>{sfxOn ? 'Nyala' : 'Mati'}</span>
                </button>

                {/* Navigasi & Aksi Cepat */}
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-heading font-extrabold uppercase tracking-wider text-slate-400">
                    Menu Cepat
                  </p>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      playClickSfx();
                      setDrawerOpen(false);
                      void navigate({ to: '/' });
                    }}
                    className="w-full justify-start"
                  >
                    <BookOpen className="h-4 w-4 shrink-0 text-[#0038A8]" />
                    <span>Peta Belajar 12 Unit</span>
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      playClickSfx();
                      setDrawerOpen(false);
                      void navigate({ to: '/login' });
                    }}
                    className="w-full justify-start"
                  >
                    <UserRound className="h-4 w-4 shrink-0 text-[#0038A8]" />
                    <span>Ganti Akun / User ID</span>
                  </Button>

                  {canInstall && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        playClickSfx();
                        setDrawerOpen(false);
                        void promptInstall();
                      }}
                      className="w-full justify-start"
                    >
                      <Download className="h-4 w-4 shrink-0 text-[#FCD116]" />
                      <span>Install Aplikasi (PWA)</span>
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-end justify-center gap-3 border-t border-[#E7E0CC] pt-4">
                <Mascot who="sari" size={64} interactive />
                <p className="pb-2 text-center text-[11px] font-semibold text-slate-500">
                  Colek Sari &amp; Juan!
                </p>
                <Mascot who="juan" size={64} interactive />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
