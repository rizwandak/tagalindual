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
import { speakTagalog } from '@/audio/speech';
import { playClickSfx, playCorrectSfx, playWrongSfx } from '@/audio/sfx';
import { cn } from '@/lib/utils';

function DraggableTagalogCard({
  pair,
  isSelected,
  isMatched,
  disabled,
  onSelect,
}: {
  pair: MatchPair;
  isSelected: boolean;
  isMatched: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `tl-${pair.id}`,
    data: { pair },
    disabled: disabled || isMatched,
  });

  if (isMatched) {
    return (
      <div className="min-h-[58px] flex items-center justify-between rounded-2xl border-2 border-[#16A34A]/40 bg-[#F0FDF4] px-4 py-3 text-[#16A34A] opacity-75">
        <span className="font-heading font-bold line-through">{pair.tagalog}</span>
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
        'w-full min-h-[58px] flex items-center justify-between gap-2 rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-heading font-bold transition-all select-none touch-none cursor-grab active:cursor-grabbing',
        isSelected
          ? 'border-[#0038A8] bg-[#EFF6FF] text-[#0038A8]'
          : 'border-[#E2E8F0] bg-white text-slate-900 hover:border-slate-300 hover:bg-[#F8FAFC]',
        isDragging && 'opacity-30',
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <GripVertical className="h-4 w-4 text-slate-400 shrink-0" />
        <div className="min-w-0">
          <span className="text-sm sm:text-base break-words leading-snug">{pair.tagalog}</span>
          {pair.syllables && (
            <span className="ml-1.5 text-xs font-medium text-slate-400">({pair.syllables})</span>
          )}
        </div>
      </div>
      <Volume2 className="h-4 w-4 text-[#0038A8] shrink-0" />
    </button>
  );
}

function DroppableIndonesianSlot({
  pair,
  matchedTagalog,
  isShaking,
  canTapMatch,
  onTapTarget,
}: {
  pair: MatchPair;
  matchedTagalog: string | null;
  isShaking: boolean;
  canTapMatch: boolean;
  onTapTarget: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `id-${pair.id}`,
    data: { pair },
    disabled: Boolean(matchedTagalog),
  });

  return (
    <motion.div
      ref={setNodeRef}
      animate={isShaking ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      onClick={() => {
        if (!matchedTagalog && canTapMatch) onTapTarget();
      }}
      className={cn(
        'min-h-[58px] flex flex-col justify-center rounded-2xl border-2 px-4 py-2.5 transition-all',
        matchedTagalog
          ? 'border-[#16A34A] border-b-4 bg-[#F0FDF4]'
          : isOver
            ? 'border-[#0038A8] border-dashed bg-[#EFF6FF] scale-[1.02] ring-2 ring-[#0038A8]/25'
            : canTapMatch
              ? 'border-[#0038A8]/50 border-dashed bg-[#F8FAFC] hover:bg-[#EFF6FF] cursor-pointer'
              : 'border-[#CBD5E1] border-dashed bg-[#F8FAFC]',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 font-sans text-sm sm:text-base font-semibold text-slate-700 break-words leading-snug">
          {pair.indonesian}
        </span>
        {matchedTagalog ? (
          <motion.span
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex max-w-full items-center gap-1 rounded-xl bg-[#16A34A] px-2.5 py-1 font-heading text-xs font-extrabold text-white break-words"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span className="break-words">{matchedTagalog}</span>
          </motion.span>
        ) : (
          <span className="shrink-0 text-[11px] sm:text-xs font-semibold text-slate-400">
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
  onAllMatchedChange: (allMatched: boolean) => void;
}

export function MatchDropStep({ payload, disabled, onAllMatchedChange }: MatchDropStepProps) {
  const [matchedIds, setMatchedIds] = useState<Record<string, string>>({});
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [activePair, setActivePair] = useState<MatchPair | null>(null);
  const [shakingTargetId, setShakingTargetId] = useState<string | null>(null);

  // Acak urutan kolom kanan agar tidak sejajar lurus dengan kolom kiri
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
    onAllMatchedChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload.pairs]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 8 } }),
  );

  const attemptMatch = (sourceId: string, targetId: string) => {
    const sourcePair = payload.pairs.find((p) => p.id === sourceId);
    if (!sourcePair) return;

    if (sourceId === targetId) {
      playCorrectSfx();
      const next = { ...matchedIds, [targetId]: sourcePair.tagalog };
      setMatchedIds(next);
      setSelectedLeftId(null);
      if (Object.keys(next).length === payload.pairs.length) {
        onAllMatchedChange(true);
      }
    } else {
      playWrongSfx();
      setShakingTargetId(targetId);
      window.setTimeout(() => setShakingTargetId(null), 420);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const pair = event.active.data.current?.pair as MatchPair | undefined;
    if (pair) {
      setActivePair(pair);
      playClickSfx();
      speakTagalog(pair.tagalog, 'normal');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActivePair(null);
    const { active, over } = event;
    if (!over) return;

    const sourceId = String(active.id).replace(/^tl-/, '');
    const targetId = String(over.id).replace(/^id-/, '');
    attemptMatch(sourceId, targetId);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <span className="inline-block rounded-full border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-heading font-extrabold uppercase tracking-wider text-[#0038A8]">
          Match & Drop · Snap Magnetik
        </span>
        <h2 className="font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {payload.instruction}
        </h2>
        <p className="text-sm text-slate-500">
          Seret kartu Tagalog di kiri ke kotak arti di kanan (atau ketuk kiri lalu ketuk kanan).
        </p>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Kolom Kiri: Kata Tagalog */}
          <div className="space-y-3">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Kata Tagalog
            </span>
            {payload.pairs.map((pair) => (
              <DraggableTagalogCard
                key={pair.id}
                pair={pair}
                isSelected={selectedLeftId === pair.id}
                isMatched={Boolean(matchedIds[pair.id])}
                disabled={disabled}
                onSelect={() => {
                  playClickSfx();
                  speakTagalog(pair.tagalog, 'normal');
                  setSelectedLeftId((prev) => (prev === pair.id ? null : pair.id));
                }}
              />
            ))}
          </div>

          {/* Kolom Kanan: Arti Bahasa Indonesia */}
          <div className="space-y-3">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Arti Bahasa Indonesia
            </span>
            {rightColumn.map((pair) => (
              <DroppableIndonesianSlot
                key={pair.id}
                pair={pair}
                matchedTagalog={matchedIds[pair.id] ?? null}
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
          {activePair ? (
            <div className="min-h-[56px] inline-flex items-center gap-2 rounded-2xl border-2 border-[#002B80] border-b-4 bg-[#0038A8] px-5 py-3 font-heading text-base font-bold text-white shadow-2xl scale-105">
              <GripVertical className="h-4 w-4 opacity-70" />
              <span>{activePair.tagalog}</span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
