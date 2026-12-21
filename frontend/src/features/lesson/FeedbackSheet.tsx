import { AnimatePresence, motion } from 'framer-motion';
import { Mascot } from '@/components/Mascot';
import { Button } from '@/components/ui/button';

export interface FeedbackState {
  status: 'correct' | 'wrong';
  correctAnswerText?: string;
  explanation: string;
}

interface FeedbackSheetProps {
  feedback: FeedbackState | null;
  onContinue: () => void;
}

export function FeedbackSheet({ feedback, onContinue }: FeedbackSheetProps) {
  const correct = feedback?.status === 'correct';
  return (
    <AnimatePresence>
      {feedback && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          // Kaca tipis bertinta: satu dari dua elemen kaca di layar pelajaran
          className={`glass fixed inset-x-0 bottom-0 z-50 max-h-[68vh] overflow-y-auto border-t-2 px-3.5 pt-4 pb-5 sm:px-6 sm:py-5 ${
            correct ? 'border-[#16A34A]' : 'border-[#CE1126]'
          }`}
          style={{
            background: correct ? 'rgba(240, 253, 244, 0.82)' : 'rgba(254, 242, 242, 0.85)',
            paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
          }}
          role="status"
          aria-live="polite"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="shrink-0">
                <Mascot
                  who={correct ? 'sari' : 'juan'}
                  mood={correct ? 'cheer' : 'sad'}
                  size={72}
                />
              </div>

              <div className="min-w-0 space-y-1">
                <h3
                  className={`font-heading text-lg font-extrabold leading-snug sm:text-xl ${
                    correct ? 'text-[#15803D]' : 'text-[#CE1126]'
                  }`}
                >
                  {correct ? 'Magaling! Jawabanmu tepat!' : 'Hampir tepat, yuk lihat polanya:'}
                </h3>

                {feedback.status === 'wrong' && feedback.correctAnswerText && (
                  <p className="break-words text-sm font-bold text-[#9F0D1D]">
                    Jawaban benar:{' '}
                    <span className="underline decoration-2">{feedback.correctAnswerText}</span>
                  </p>
                )}

                <p className="break-words text-sm leading-relaxed text-slate-700">
                  {feedback.explanation}
                </p>
              </div>
            </div>

            <Button
              variant={correct ? 'success' : 'danger'}
              size="lg"
              onClick={onContinue}
              className="w-full shrink-0 sm:w-auto"
            >
              Lanjutkan
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
