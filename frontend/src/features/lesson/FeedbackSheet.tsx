import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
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
  return (
    <AnimatePresence>
      {feedback && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className={`fixed inset-x-0 bottom-0 z-50 max-h-[68vh] overflow-y-auto border-t-2 px-3.5 pt-4 pb-5 shadow-2xl sm:px-6 sm:py-5 ${
            feedback.status === 'correct'
              ? 'border-[#16A34A] bg-[#F0FDF4]'
              : 'border-[#CE1126] bg-[#FEF2F2]'
          }`}
          style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              {feedback.status === 'correct' ? (
                <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-[#16A34A] text-white">
                  <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
              ) : (
                <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-[#CE1126] text-white">
                  <XCircle className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <h3
                  className={`font-heading text-base font-extrabold sm:text-xl leading-snug ${
                    feedback.status === 'correct' ? 'text-[#15803D]' : 'text-[#CE1126]'
                  }`}
                >
                  {feedback.status === 'correct'
                    ? 'Magaling! Jawabanmu Tepat!'
                    : 'Hampir Tepat — Yuk Lihat Polanya:'}
                </h3>

                {feedback.status === 'wrong' && feedback.correctAnswerText && (
                  <p className="text-xs sm:text-sm font-bold text-[#9F0D1D] break-words">
                    Jawaban benar:{' '}
                    <span className="underline decoration-2">{feedback.correctAnswerText}</span>
                  </p>
                )}

                <p className="text-xs sm:text-sm leading-relaxed text-slate-700 break-words">
                  {feedback.explanation}
                </p>
              </div>
            </div>

            <Button
              variant={feedback.status === 'correct' ? 'success' : 'danger'}
              size="lg"
              onClick={onContinue}
              className="w-full sm:w-auto shrink-0"
            >
              Lanjutkan
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
