import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, RotateCcw } from 'lucide-react';
import { playDropSfx, playPopSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { cn } from '@/lib/utils';

export interface WordChipItem {
  uid: string;
  word: string;
}

interface SortableWordChipProps {
  item: WordChipItem;
  zone: 'answer' | 'bank';
  disabled?: boolean;
  onTap: (item: WordChipItem, from: 'answer' | 'bank') => void;
}

function SortableWordChip({ item, zone, disabled, onTap }: SortableWordChipProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.uid,
    data: { zone, item },
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      type="button"
      disabled={disabled}
      onClick={() => {
        if (!disabled) onTap(item, zone);
      }}
      {...attributes}
      {...listeners}
      className={cn(
        'sheen min-h-[48px] inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 font-heading text-base font-extrabold select-none touch-none cursor-grab active:cursor-grabbing transition-all',
        zone === 'answer'
          ? 'bg-[#FCD116] text-slate-950 border-2 border-[#D97706] border-b-[5px]'
          : 'bg-white text-slate-800 border-2 border-[#E7E0CC] border-b-[5px] hover:border-[#0038A8]/40 hover:bg-[#EAF1FF]/40',
        isDragging && 'opacity-35',
        disabled && 'cursor-default opacity-80',
      )}
    >
      <GripVertical className="h-4 w-4 opacity-40" />
      <span>{item.word}</span>
    </button>
  );
}

function DroppableContainer({
  id,
  children,
  className,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        className,
        isOver && 'border-[#0038A8] bg-[#EAF1FF]/60 ring-2 ring-[#0038A8]/20',
      )}
    >
      {children}
    </div>
  );
}

export interface WordBlockAssemblerProps {
  wordBank: string[];
  speakBlocksAsTagalog?: boolean;
  blockAudioMap?: Record<string, string>;
  disabled?: boolean;
  onChangeAnswer: (words: string[]) => void;
}

/**
 * Engine Drag & Drop + Klik Aksesibel untuk Susun Kalimat & Listening:
 * - Drag blok dari Word Bank ke Area Jawaban
 * - Reorder urutan kata di Area Jawaban dengan drag-and-drop
 * - Drag kembali ke Word Bank ATAU cukup klik blok kata
 */
export function WordBlockAssembler({
  wordBank,
  speakBlocksAsTagalog = true,
  blockAudioMap,
  disabled = false,
  onChangeAnswer,
}: WordBlockAssemblerProps) {
  const [bankItems, setBankItems] = useState<WordChipItem[]>([]);
  const [answerItems, setAnswerItems] = useState<WordChipItem[]>([]);
  const [activeItem, setActiveItem] = useState<WordChipItem | null>(null);

  // Inisialisasi & acak ringan urutan Word Bank saat soal berganti
  useEffect(() => {
    const initial: WordChipItem[] = wordBank.map((word, idx) => ({
      uid: `chip-${idx}-${word}`,
      word,
    }));
    // Deterministic shuffle supaya tidak sama persis dengan kunci jawaban
    const shuffled = [...initial].sort((a, b) => {
      const ha = (a.word.charCodeAt(0) * 31 + a.uid.length * 17) % 97;
      const hb = (b.word.charCodeAt(0) * 31 + b.uid.length * 17) % 97;
      return ha - hb;
    });
    setBankItems(shuffled);
    setAnswerItems([]);
    onChangeAnswer([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordBank]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 }, // Jarak 6px agar klik biasa tetap terdeteksi mulus
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 110, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const triggerWordAudio = (word: string) => {
    playPopSfx();
    if (!speakBlocksAsTagalog) return;
    const mapped = blockAudioMap?.[word] ?? word;
    speakTagalog(mapped, 'normal');
  };

  const commitAnswer = (nextAnswer: WordChipItem[]) => {
    setAnswerItems(nextAnswer);
    onChangeAnswer(nextAnswer.map((i) => i.word));
  };

  const handleTap = (item: WordChipItem, from: 'answer' | 'bank') => {
    triggerWordAudio(item.word);
    if (from === 'bank') {
      setBankItems((prev) => prev.filter((x) => x.uid !== item.uid));
      commitAnswer([...answerItems, item]);
    } else {
      commitAnswer(answerItems.filter((x) => x.uid !== item.uid));
      setBankItems((prev) => [...prev, item]);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const uid = String(event.active.id);
    const found =
      answerItems.find((i) => i.uid === uid) ?? bankItems.find((i) => i.uid === uid) ?? null;
    if (found) {
      setActiveItem(found);
      triggerWordAudio(found.word);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveItem(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const inAnswerIdx = answerItems.findIndex((i) => i.uid === activeId);
    const inBankIdx = bankItems.findIndex((i) => i.uid === activeId);

    const overInAnswerIdx = answerItems.findIndex((i) => i.uid === overId);
    const overInBankIdx = bankItems.findIndex((i) => i.uid === overId);

    // 1) Reorder di dalam Answer Zone
    if (inAnswerIdx !== -1 && (overId === 'answer-zone' || overInAnswerIdx !== -1)) {
      if (overInAnswerIdx !== -1 && inAnswerIdx !== overInAnswerIdx) {
        commitAnswer(arrayMove(answerItems, inAnswerIdx, overInAnswerIdx));
      }
      return;
    }

    // 2) Pindah dari Bank -> Answer Zone
    if (inBankIdx !== -1 && (overId === 'answer-zone' || overInAnswerIdx !== -1)) {
      const moving = bankItems[inBankIdx];
      if (!moving) return;
      setBankItems((prev) => prev.filter((i) => i.uid !== activeId));
      if (overInAnswerIdx !== -1) {
        const next = [...answerItems];
        next.splice(overInAnswerIdx, 0, moving);
        commitAnswer(next);
      } else {
        commitAnswer([...answerItems, moving]);
      }
      return;
    }

    // 3) Pindah kembali dari Answer -> Bank Zone
    if (inAnswerIdx !== -1 && (overId === 'bank-zone' || overInBankIdx !== -1)) {
      const moving = answerItems[inAnswerIdx];
      if (!moving) return;
      commitAnswer(answerItems.filter((i) => i.uid !== activeId));
      if (overInBankIdx !== -1) {
        const next = [...bankItems];
        next.splice(overInBankIdx, 0, moving);
        setBankItems(next);
      } else {
        setBankItems((prev) => [...prev, moving]);
      }
      return;
    }

    // 4) Reorder di dalam Bank Zone
    if (inBankIdx !== -1 && overInBankIdx !== -1 && inBankIdx !== overInBankIdx) {
      setBankItems((prev) => arrayMove(prev, inBankIdx, overInBankIdx));
    }
  };

  const handleReset = () => {
    if (disabled || answerItems.length === 0) return;
    playDropSfx();
    setBankItems((prev) => [...prev, ...answerItems]);
    commitAnswer([]);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-5">
        {/* Area Jawaban */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Area Jawaban (Seret atau Klik Blok Kata)
            </span>
            {answerItems.length > 0 && !disabled && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#CE1126] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>

          <DroppableContainer
            id="answer-zone"
            className="min-h-[92px] rounded-3xl border-2 border-dashed border-[#0038A8]/35 bg-[#EAF1FF]/40 p-3.5 transition-colors flex flex-wrap items-center gap-2.5"
          >
            <SortableContext
              items={answerItems.map((i) => i.uid)}
              strategy={horizontalListSortingStrategy}
            >
              {answerItems.length === 0 ? (
                <p className="w-full text-center text-sm font-medium text-slate-400 py-3">
                  Seret potongan kata ke sini atau ketuk kata di bawah...
                </p>
              ) : (
                answerItems.map((item) => (
                  <SortableWordChip
                    key={item.uid}
                    item={item}
                    zone="answer"
                    disabled={disabled}
                    onTap={handleTap}
                  />
                ))
              )}
            </SortableContext>
          </DroppableContainer>
        </div>

        {/* Word Bank */}
        <div>
          <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
            Word Bank ({bankItems.length} tersisa)
          </span>
          <DroppableContainer
            id="bank-zone"
            className="pat-banig-ink min-h-[80px] rounded-3xl border-2 border-b-[5px] border-[#E7E0CC] bg-white p-3.5 flex flex-wrap items-center gap-2.5"
          >
            <SortableContext
              items={bankItems.map((i) => i.uid)}
              strategy={horizontalListSortingStrategy}
            >
              {bankItems.map((item) => (
                <SortableWordChip
                  key={item.uid}
                  item={item}
                  zone="bank"
                  disabled={disabled}
                  onTap={handleTap}
                />
              ))}
            </SortableContext>
          </DroppableContainer>
        </div>
      </div>

      <DragOverlay>
        {activeItem ? (
          <div className="min-h-[48px] inline-flex items-center gap-1.5 rounded-2xl bg-[#0038A8] px-4 py-2.5 font-heading text-base font-bold text-white border-2 border-[#002B80] border-b-4 shadow-xl scale-105">
            <GripVertical className="h-4 w-4 opacity-70" />
            <span>{activeItem.word}</span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
