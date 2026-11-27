export type WritingLevel = 1 | 2 | 3;

export type StepNumber = 1 | 2 | 3 | 4 | 5;

export type AppView = 'start' | 'wizard' | 'records' | 'teacher';

export interface TopicCard {
  id: string;
  title: string;
  subtitle: string;
  cefrPrompt: string;
  imageUrl: string;
  necessaryWords: string[];
}

export interface UserSession {
  uid: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
}

export interface ElicitationFeedback {
  praise: string;
  fixFocus: string;
  elicitationQuestion: string;
  cheer: string;
  koreanHelp: string;
  hint1: string;
  hint2: string;
  hint3Overt: string;
  isConfident: boolean;
  isFallback?: boolean;
}

export interface OvertCorrectionItem {
  originalSentence: string;
  correctedSentence: string;
  explanationEn: string;
  explanationKo: string;
}

export interface FinalFeedbackResponse {
  overtFeedbacks: OvertCorrectionItem[];
  overallCheerEn: string;
  overallSummaryKo: string;
  levelRecommendation: 'up' | 'stay' | 'down';
  levelReasonEn: string;
  levelReasonKo: string;
  sampleParagraph: string;
  isFallback?: boolean;
}

export interface LearningRecord {
  id: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  date: string;
  topics: string[];
  level: WritingLevel;
  hintsUsedCount: number;
  hintsUsedLevels: string[];
  firstDraft: string;
  finalText: string;
  studentNote: string;
}

export const LEVEL_SPECS: Record<
  WritingLevel,
  {
    label: string;
    wordsPerSentence: number;
    targetSentences: number;
    descriptionEn: string;
    descriptionKo: string;
  }
> = {
  1: {
    label: 'Level 1',
    wordsPerSentence: 8,
    targetSentences: 5,
    descriptionEn: 'About 8 words per sentence · Simple past & clear connectors',
    descriptionKo: '문장당 약 8단어 · 기초 과거시제와 기본 연결어 연습',
  },
  2: {
    label: 'Level 2',
    wordsPerSentence: 13,
    targetSentences: 5,
    descriptionEn: 'About 13 words per sentence · Complete clauses with because & so',
    descriptionKo: '문장당 약 13단어 · because, so를 활용한 완성된 문장 쓰기',
  },
  3: {
    label: 'Level 3',
    wordsPerSentence: 17,
    targetSentences: 5,
    descriptionEn: 'About 17 words per sentence · Rich details & varied sentence structures',
    descriptionKo: '문장당 약 17단어 · 구체적인 묘사와 다양한 문장 구조 활용',
  },
};
