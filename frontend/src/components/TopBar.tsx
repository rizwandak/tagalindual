import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Download, Flame, Gem, Heart, PlusCircle, Sun, UserRound, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRefillHeartsMutation, useUserStatsQuery } from '@/api/queries';
import { getStoredLearnerName } from '@/api/local';
import { playClickSfx } from '@/audio/sfx';
import {
  getPreferredVoiceGender,
  setPreferredVoiceGender,
  speakTagalog,
  type FilipinoVoiceGender,
} from '@/audio/speech';
import { usePwaInstall } from '@/lib/pwa';

export function TopBar() {
  const navigate = useNavigate();
  const { data: stats } = useUserStatsQuery();
  const refillMutation = useRefillHeartsMutation();
  const { canInstall, promptInstall } = usePwaInstall();

  const [voiceGender, setVoiceGender] = useState<FilipinoVoiceGender>(() =>
    getPreferredVoiceGender(),
  );

  const learnerName = getStoredLearnerName() || stats?.name || 'Pelajar';
  const xp = stats?.xp ?? 0;
  const streak = stats?.streak ?? 0;
  const hearts = stats?.hearts ?? 5;
  const maxHearts = stats?.maxHearts ?? 5;

  const toggleVoice = () => {
    const next: FilipinoVoiceGender = voiceGender === 'female' ? 'male' : 'female';
    setPreferredVoiceGender(next);
    setVoiceGender(next);
    playClickSfx();
    speakTagalog(next === 'female' ? 'Mabuhay! Ako si Blessica.' : 'Mabuhay! Ako si Angelo.');
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        {/* Brand Logo: Tagalindual */}
        <Link
          to="/"
          onClick={() => playClickSfx()}
          className="group flex items-center gap-2 sm:gap-2.5 focus:outline-none shrink-0"
        >
          <motion.div
            whileHover={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 0.45 }}
            className="relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl border-2 border-[#002B80] border-b-4 bg-[#0038A8] text-[#FCD116] shadow-sm"
          >
            <Sun className="h-5 w-5 sm:h-6 sm:w-6 fill-[#FCD116]" />
            <span
              className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#CE1126]"
              aria-hidden
            />
          </motion.div>
          <div className="flex flex-col">
            <span className="font-heading text-base font-extrabold tracking-tight text-[#0038A8] sm:text-xl leading-none">
              Tagalin<span className="text-[#CE1126]">dual</span>
            </span>
            <span className="hidden text-[11px] font-semibold text-slate-500 md:inline mt-0.5">
              Kumusta, {learnerName}!
            </span>
          </div>
        </Link>

        {/* Gamification, Profile & PWA Install */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Tombol Install PWA (muncul otomatis jika browser mendukung install) */}
          {canInstall && (
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                void promptInstall();
              }}
              title="Install Aplikasi Tagalindual (PWA)"
              className="flex min-h-[40px] sm:min-h-[44px] items-center gap-1 rounded-2xl border-2 border-[#002B80] border-b-4 bg-[#0038A8] px-2.5 sm:px-3 py-1 text-xs font-heading font-extrabold text-white hover:bg-[#002B80] active:translate-y-[1px] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#FCD116]" />
              <span className="hidden lg:inline">Install</span>
            </button>
          )}

          {/* Badge Nama Pelajar (klik untuk ubah nama di /login) */}
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              void navigate({ to: '/login' });
            }}
            title={`Masuk sebagai ${learnerName} — Klik untuk ganti nama`}
            className="flex min-h-[40px] sm:min-h-[44px] max-w-[105px] sm:max-w-[140px] items-center gap-1.5 rounded-2xl border-2 border-[#E2E8F0] border-b-4 bg-white px-2.5 sm:px-3 py-1 text-xs font-heading font-extrabold text-slate-700 hover:border-[#0038A8]/40 hover:bg-[#EFF6FF] hover:text-[#0038A8] active:translate-y-[1px] cursor-pointer"
          >
            <UserRound className="h-3.5 w-3.5 shrink-0 text-[#0038A8]" />
            <span className="truncate">{learnerName}</span>
          </button>

          {/* Pilihan Suara Penutur Asli Filipina (Ate Blessica / Kuya Angelo) */}
          <button
            type="button"
            onClick={toggleVoice}
            title="Ganti suara penutur asli Filipina (Ate Blessica / Kuya Angelo)"
            className="flex min-h-[40px] sm:min-h-[44px] items-center gap-1 rounded-2xl border-2 border-[#E2E8F0] border-b-4 bg-[#F8FAFC] px-2 sm:px-3 py-1 text-xs font-heading font-extrabold text-slate-700 hover:border-[#0038A8]/40 hover:bg-[#EFF6FF] hover:text-[#0038A8] active:translate-y-[1px] cursor-pointer"
          >
            <Volume2 className="h-4 w-4 text-[#0038A8]" />
            <span className="hidden md:inline">
              {voiceGender === 'female' ? 'Ate' : 'Kuya'}
            </span>
          </button>

          {/* Api Daily Streak */}
          <div
            title="Daily Streak"
            className="flex min-h-[40px] sm:min-h-[44px] items-center gap-1 rounded-2xl border-2 border-[#F59E0B]/30 bg-[#FFFBEB] px-2 sm:px-2.5 py-1"
          >
            <Flame
              className={`h-4 w-4 sm:h-5 sm:w-5 ${
                streak > 0 ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-slate-400'
              }`}
            />
            <span className="font-heading text-xs sm:text-sm font-extrabold text-amber-700">
              {streak}
            </span>
          </div>

          {/* Permata XP */}
          <div
            title="Total Experience Points (XP)"
            className="hidden xs:flex sm:flex min-h-[40px] sm:min-h-[44px] items-center gap-1 rounded-2xl border-2 border-[#0038A8]/20 bg-[#EFF6FF] px-2 sm:px-2.5 py-1"
          >
            <Gem className="h-4 w-4 sm:h-5 sm:w-5 fill-[#FCD116] text-[#F59E0B]" />
            <span className="font-heading text-xs sm:text-sm font-extrabold text-[#0038A8]">
              {xp}
            </span>
          </div>

          {/* Hati / Hearts */}
          <div className="flex min-h-[40px] sm:min-h-[44px] items-center gap-1 rounded-2xl border-2 border-[#CE1126]/25 bg-[#FEF2F2] px-2 sm:px-2.5 py-1">
            <Heart className="h-4 w-4 sm:h-5 sm:w-5 fill-[#CE1126] text-[#CE1126]" />
            <span className="font-heading text-xs sm:text-sm font-extrabold text-[#CE1126]">
              {hearts}
            </span>
            {hearts < maxHearts && (
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  refillMutation.mutate();
                }}
                title="Isi ulang nyawa gratis"
                className="ml-0.5 inline-flex items-center gap-0.5 rounded-lg bg-[#CE1126] px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-[#A80D1E] cursor-pointer"
              >
                <PlusCircle className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
