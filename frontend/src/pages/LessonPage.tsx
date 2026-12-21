import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useLessonQuery } from '@/api/queries';
import { LessonPlayer } from '@/features/lesson/LessonPlayer';
import { Button } from '@/components/ui/button';
import { Mascot } from '@/components/Mascot';

export function LessonPage() {
  const { lessonId } = useParams({ from: '/lesson/$lessonId' });
  const { data: lesson, isLoading, error } = useLessonQuery(lessonId);

  if (isLoading) {
    return (
      <div className="pat-doodle flex min-h-screen items-center justify-center px-4">
        <div className="space-y-2 text-center">
          <Mascot who="juan" mood="think" size={96} />
          <p className="font-heading text-lg font-bold text-slate-700">
            Menyiapkan soal & pelafalan Tagalog...
          </p>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="pat-doodle flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <Mascot who="sari" mood="sad" size={96} />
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
