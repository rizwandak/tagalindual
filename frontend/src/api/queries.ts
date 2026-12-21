import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tagalindualApi } from './client';

export const queryKeys = {
  curriculum: ['curriculum'] as const,
  stats: ['user-stats'] as const,
  lesson: (lessonId: string) => ['lesson', lessonId] as const,
};

export function useCurriculumQuery() {
  return useQuery({
    queryKey: queryKeys.curriculum,
    queryFn: () => tagalindualApi.getCurriculum(),
  });
}

export function useUserStatsQuery() {
  return useQuery({
    queryKey: queryKeys.stats,
    queryFn: () => tagalindualApi.getStats(),
  });
}

export function useLessonQuery(lessonId: string) {
  return useQuery({
    queryKey: queryKeys.lesson(lessonId),
    queryFn: () => tagalindualApi.getLesson(lessonId),
    enabled: Boolean(lessonId),
  });
}

export function useCompleteLessonMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lessonId, score }: { lessonId: string; score: number }) =>
      tagalindualApi.completeLesson(lessonId, score),
    onSuccess: (result) => {
      qc.setQueryData(queryKeys.stats, result.stats);
      qc.invalidateQueries({ queryKey: queryKeys.curriculum });
    },
  });
}

export function useLoseHeartMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => tagalindualApi.loseHeart(),
    onSuccess: (stats) => {
      qc.setQueryData(queryKeys.stats, stats);
    },
  });
}

export function useRefillHeartsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => tagalindualApi.refillHearts(),
    onSuccess: (stats) => {
      qc.setQueryData(queryKeys.stats, stats);
    },
  });
}

export function useSaveProfileNameMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => tagalindualApi.saveProfileName(name),
    onSuccess: (stats) => {
      qc.setQueryData(queryKeys.stats, stats);
    },
  });
}

export function useLoginWithUserIdMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, name }: { userId: string; name: string }) =>
      tagalindualApi.loginWithUserId(userId, name),
    onSuccess: (result) => {
      qc.setQueryData(queryKeys.stats, result.stats);
      // Muat ulang kurikulum agar progres akun User ID dari database langsung sinkron
      qc.invalidateQueries({ queryKey: queryKeys.curriculum });
    },
  });
}
