import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useLessonQuery } from '@/api/queries';
import { LessonPlayer } from '@/features/lesson/LessonPlayer';
import { Button } from '@/components/ui/button';

export function LessonPage() {
  const { lessonId } = useParams({ from: '/lesson/$lessonId' });
  const { data: lesson, isLoading, error } = useLessonQuery(lessonId);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4">
        <div className="text-center space-y-3">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#E2E8F0] border-t-[#0038A8]" />
          <p className="font-heading text-base font-bold text-slate-600">
            Menyiapkan soal & pelafalan Tagalog...
          </p>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 text-center">
        <h1 className="font-heading text-2xl font-extrabold text-slate-900">
          Lesson tidak ditemukan
        </h1>
        <p className="text-sm text-slate-600">
          {error instanceof Error ? error.message : 'Periksa kembali tautan lesson.'}
        </p>
        <Button asChild variant="primary">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Peta Belajar
          </Link>
        </Button>
      </div>
    );
  }

  return <LessonPlayer lesson={lesson} />;
}
