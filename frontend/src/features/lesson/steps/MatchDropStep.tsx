import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { CheckCircle2, GripVertical, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { MatchDropPayload, MatchPair } from '@/data/types';
import { Mascot } from '@/components/Mascot';
import { speakTagalog } from '@/audio/speech';
import { playCorrectSfx, playDropSfx, playPopSfx, playWrongSfx } from '@/audio/sfx';
import { cn } from '@/lib/utils';

function DraggableSourceCard({
  pair,
  label,
  sublabel,
  speakText,
  isSelected,
  isMatched,
  disabled,
  onSelect,
}: {
  pair: MatchPair;
  label: string;
  sublabel?: string;
  speakText?: string;
  isSelected: boolean;
  isMatched: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `src-${pair.id}`,
    data: { pair, label, speakText },
    disabled: disabled || isMatched,
  });

  if (isMatched) {
    return (
      <div className="min-h-[60px] flex items-center justify-between rounded-2xl border-2 border-[#16A34A]/40 bg-[#F0FDF4] px-4 py-3 text-[#16A34A] opacity-80">
        <span className="font-heading font-extrabold line-through">{label}</span>
        <CheckCircle2 className="h-5 w-5" />
      </div>
    );
  }

  return (
    <button
      ref={setNodeRef}
      type="button"
      disabled={disabled}
      onClick={onSelect}
      {...attributes}
      {...listeners}
      className={cn(
        'sheen w-full min-h-[60px] flex items-center justify-between gap-2 rounded-2xl border-2 border-b-[5px] px-4 py-3 text-left font-heading font-extrabold transition-all select-none touch-none cursor-grab active:cursor-grabbing',
        isSelected
          ? 'border-[#D97706] bg-[#FFF6D6] text-slate-950 ring-4 ring-[#FCD116]/35'
          : 'border-[#E7E0CC] bg-white text-slate-900 hover:border-[#0038A8]/40 hover:bg-[#EAF1FF]/40',
        isDragging && 'opacity-30',
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <GripVertical className="h-4 w-4 text-slate-400 shrink-0" />
        <div className="min-w-0">
          <span className="text-sm sm:text-base break-words leading-snug">{label}</span>
          {sublabel && (
            <span className="ml-1.5 text-xs font-semibold text-slate-500">({sublabel})</span>
          )}
        </div>
      </div>
      {speakText && <Volume2 className="h-4 w-4 text-[#0038A8] shrink-0" />}
    </button>
  );
}

function DroppableTargetSlot({
  pair,
  label,
  matchedLabel,
  isShaking,
  canTapMatch,
  onTapTarget,
}: {
  pair: MatchPair;
  label: string;
  matchedLabel: string | null;
  isShaking: boolean;
  canTapMatch: boolean;
  onTapTarget: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `tgt-${pair.id}`,
    data: { pair },
    disabled: Boolean(matchedLabel),
  });

  return (
    <motion.div
      ref={setNodeRef}
      animate={isShaking ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      onClick={() => {
        if (!matchedLabel && canTapMatch) onTapTarget();
      }}
      className={cn(
        'min-h-[60px] flex flex-col justify-center rounded-2xl border-2 px-4 py-2.5 transition-all',
        matchedLabel
          ? 'pat-banig-ink border-[#16A34A] border-b-[5px] bg-[#F0FDF4]'
          : isOver
            ? 'border-[#0038A8] border-dashed bg-[#EAF1FF] scale-[1.02] ring-2 ring-[#0038A8]/25'
            : canTapMatch
              ? 'border-[#0038A8]/50 border-dashed bg-[#FFFDF6] hover:bg-[#EAF1FF] cursor-pointer'
              : 'border-[#D9CFB2] border-dashed bg-white',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 font-heading text-sm sm:text-base font-extrabold text-slate-800 break-words leading-snug">
          {label}
        </span>
        {matchedLabel ? (
          <motion.span
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex max-w-full items-center gap-1 rounded-xl bg-[#16A34A] px-2.5 py-1 font-heading text-xs font-extrabold text-white break-words"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span className="break-words">{matchedLabel}</span>
          </motion.span>
        ) : (
          <span className="shrink-0 text-xs font-bold text-slate-400">
            {isOver ? 'Lepaskan!' : canTapMatch ? 'Ketuk sini' : 'Taruh sini'}
          </span>
        )}
      </div>
    </motion.div>
  );
}

interface MatchDropStepProps {
  payload: MatchDropPayload;
  disabled?: boolean;
  reverse?: boolean;
  onAllMatchedChange: (allMatched: boolean) => void;
}

export function MatchDropStep({
  payload,
  disabled,
  reverse = false,
  onAllMatchedChange,
}: MatchDropStepProps) {
  const [matchedIds, setMatchedIds] = useState<Record<string, string>>({});
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [shakingTargetId, setShakingTargetId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<'idle' | 'ok' | 'miss'>('idle');

  const rightColumn = useMemo(() => {
    return [...payload.pairs].sort((a, b) => {
      const ha = (a.indonesian.charCodeAt(0) * 29 + a.id.charCodeAt(a.id.length - 1)) % 89;
      const hb = (b.indonesian.charCodeAt(0) * 29 + b.id.charCodeAt(b.id.length - 1)) % 89;
      return ha - hb;
    });
  }, [payload.pairs]);

  useEffect(() => {
    setMatchedIds({});
    setSelectedLeftId(null);
    setLastResult('idle');
    onAllMatchedChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload.pairs, reverse]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 8 } }),
  );

  const matchedCount = Object.keys(matchedIds).length;
  const allDone = matchedCount === payload.pairs.length && payload.pairs.length > 0;

  const attemptMatch = (sourceId: string, targetId: string) => {
    const sourcePair = payload.pairs.find((p) => p.id === sourceId);
    if (!sourcePair) return;

    if (sourceId === targetId) {
      playCorrectSfx();
      playDropSfx();
      if (reverse) speakTagalog(sourcePair.tagalog, 'normal');
      setLastResult('ok');
      const matchedLabel = reverse ? sourcePair.indonesian : sourcePair.tagalog;
      const next = { ...matchedIds, [targetId]: matchedLabel };
      setMatchedIds(next);
      setSelectedLeftId(null);
      if (Object.keys(next).length === payload.pairs.length) {
        onAllMatchedChange(true);
      }
    } else {
      playWrongSfx();
      setLastResult('miss');
      setShakingTargetId(targetId);
      window.setTimeout(() => setShakingTargetId(null), 420);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as { label?: string; speakText?: string } | undefined;
    if (data?.label) {
      setActiveLabel(data.label);
      playPopSfx();
      if (data.speakText) speakTagalog(data.speakText, 'normal');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveLabel(null);
    const { active, over } = event;
    if (!over) return;

    const sourceId = String(active.id).replace(/^src-/, '');
    const targetId = String(over.id).replace(/^tgt-/, '');
    attemptMatch(sourceId, targetId);
  };

  const mascotMood = allDone || lastResult === 'ok' ? 'cheer' : lastResult === 'miss' ? 'sad' : 'happy';

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-block rounded-full border-2 px-3.5 py-1 font-heading text-xs font-extrabold',
                reverse
                  ? 'border-[#D97706]/50 bg-[#FFF6D6] text-amber-900'
                  : 'border-[#0038A8]/25 bg-[#EAF1FF] text-[#0038A8]',
              )}
            >
              {reverse ? 'Cocokkan · Indonesia → Tagalog' : 'Cocokkan Kartu · Drag & Drop'}
            </span>
            <span className="rounded-full border-2 border-[#16A34A]/30 bg-[#F0FDF4] px-3 py-1 font-heading text-xs font-extrabold text-[#15803D]">
              {matchedCount}/{payload.pairs.length} cocok
            </span>
          </div>
          <h2 className="font-heading text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
            {reverse ? 'Pasangkan arti Bahasa Indonesia ke Tagalog' : payload.instruction}
          </h2>
        </div>

        <Mascot who="juan" mood={mascotMood} size={68} interactive className="hidden sm:block" />
      </div>

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <span className="block font-heading text-xs font-extrabold text-slate-500">
              {reverse ? 'Bahasa Indonesia' : 'Kata Tagalog'}
            </span>
            {payload.pairs.map((pair) => {
              const label = reverse ? pair.indonesian : pair.tagalog;
              const sublabel = reverse ? undefined : pair.syllables;
              const speakText = reverse ? undefined : pair.tagalog;
              return (
                <DraggableSourceCard
                  key={pair.id}
                  pair={pair}
                  label={label}
                  sublabel={sublabel}
                  speakText={speakText}
                  isSelected={selectedLeftId === pair.id}
                  isMatched={Boolean(matchedIds[pair.id])}
                  disabled={disabled}
                  onSelect={() => {
                    playPopSfx();
                    if (speakText) speakTagalog(speakText, 'normal');
                    setSelectedLeftId((prev) => (prev === pair.id ? null : pair.id));
                  }}
                />
              );
            })}
          </div>

          <div className="space-y-3">
            <span className="block font-heading text-xs font-extrabold text-slate-500">
              {reverse ? 'Kata Tagalog' : 'Arti Bahasa Indonesia'}
            </span>
            {rightColumn.map((pair) => (
              <DroppableTargetSlot
                key={pair.id}
                pair={pair}
                label={reverse ? pair.tagalog : pair.indonesian}
                matchedLabel={matchedIds[pair.id] ?? null}
                isShaking={shakingTargetId === pair.id}
                canTapMatch={Boolean(selectedLeftId)}
                onTapTarget={() => {
                  if (selectedLeftId) attemptMatch(selectedLeftId, pair.id);
                }}
              />
            ))}
          </div>
        </div>

        <DragOverlay>
          {activeLabel ? (
            <div className="sheen min-h-[56px] inline-flex items-center gap-2 rounded-2xl border-2 border-b-[5px] border-[#002B80] bg-[#0038A8] px-5 py-3 font-heading text-base font-extrabold text-[#FCD116] shadow-2xl scale-105">
              <GripVertical className="h-4 w-4 opacity-70" />
              <span>{activeLabel}</span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
