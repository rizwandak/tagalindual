export interface WordToken {
  tl: string;
  id: string;
  pronunciation?: string;
}

export interface IntroCardPayload {
  type: 'intro';
  tagalog: string;
  syllables: string;
  phoneticHint: string;
  indonesian: string;
  cognateNote?: string;
  exampleTl: string;
  exampleId: string;
  exampleTokens: WordToken[];
}

export interface SentenceBuilderPayload {
  type: 'sentence_builder';
  direction: 'tl_to_id' | 'id_to_tl';
  prompt: string;
  promptAudioTl?: string;
  promptTokens?: WordToken[];
  /** Correct ordered blocks (max 7 total blocks in wordBank) */
  answer: string[];
  /** All blocks shown in bank (answer + distractors, <= 7 items) */
  wordBank: string[];
  /** Optional Tagalog pronunciation map when blocks are Tagalog */
  blockAudioMap?: Record<string, string>;
  explanation: string;
}

export interface MatchPair {
  id: string;
  tagalog: string;
  indonesian: string;
  syllables?: string;
}

export interface MatchDropPayload {
  type: 'match_drop';
  instruction: string;
  pairs: MatchPair[]; // max 4 pairs per screen to reduce cognitive load
  explanation: string;
}

export interface MultipleChoiceOption {
  id: string;
  label: string;
  sublabel?: string;
  audioTl?: string;
}

export interface MultipleChoicePayload {
  type: 'multiple_choice';
  prompt: string;
  audioTl?: string;
  promptTokens?: WordToken[];
  options: MultipleChoiceOption[]; // max 4 options
  correctOptionId: string;
  explanation: string;
}

export interface ListeningPayload {
  type: 'listening';
  prompt: string;
  audioTl: string;
  meaningId: string;
  /** Correct Tagalog words in order */
  answer: string[];
  /** Word blocks <= 7 */
  wordBank: string[];
  explanation: string;
}

export type QuestionPayload =
  | IntroCardPayload
  | SentenceBuilderPayload
  | MatchDropPayload
  | MultipleChoicePayload
  | ListeningPayload;

export type QuestionType = QuestionPayload['type'];

export interface CurriculumQuestion {
  id: string;
  lessonId: string;
  order: number;
  type: QuestionType;
  payload: QuestionPayload;
}

export interface GuidebookVocabItem {
  tagalog: string;
  syllables: string;
  indonesian: string;
  note?: string;
}

export interface GuidebookTip {
  title: string;
  body: string;
  examples: { tl: string; id: string }[];
}

export interface UnitGuidebook {
  summary: string;
  culturalBridge: string;
  tips: GuidebookTip[];
  vocabulary: GuidebookVocabItem[];
}

export type LessonKind = 'regular' | 'thematic' | 'review';

export interface CurriculumLesson {
  id: string;
  unitId: string;
  order: number;
  kind?: LessonKind;
  title: string;
  subtitle: string;
  xpReward: number;
  questions: CurriculumQuestion[];
}

export interface CurriculumUnit {
  id: string;
  order: number;
  badge: string;
  title: string;
  description: string;
  accent: 'blue' | 'red' | 'gold' | 'emerald';
  guidebook: UnitGuidebook;
  lessons: CurriculumLesson[];
}

export type LessonStatus = 'locked' | 'available' | 'needs_perfect' | 'completed';

export interface CurriculumLessonSummary {
  id: string;
  unitId: string;
  order: number;
  kind?: LessonKind;
  title: string;
  subtitle: string;
  xpReward: number;
  questionCount: number;
  status: LessonStatus;
  bestScore?: number;
}

export interface CurriculumUnitSummary {
  id: string;
  order: number;
  badge: string;
  title: string;
  description: string;
  accent: 'blue' | 'red' | 'gold' | 'emerald';
  guidebook: UnitGuidebook;
  isMastered?: boolean;
  lockedByUnitTitle?: string | null;
  lessons: CurriculumLessonSummary[];
}

export interface UserStats {
  id: string;
  name: string;
  xp: number;
  streak: number;
  hearts: number;
  maxHearts: number;
  lastActiveDate: string | null;
}

export interface CompleteLessonResult {
  xpEarned: number;
  totalXp: number;
  streak: number;
  streakIncremented: boolean;
  unlockedLessonId: string | null;
  stats: UserStats;
}
