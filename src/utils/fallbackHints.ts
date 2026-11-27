import type { ElicitationFeedback, FinalFeedbackResponse, WritingLevel } from '../types/writing';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const parts = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return Math.max(parts.length, trimmed.length > 0 ? 1 : 0);
}

export function buildFallbackElicitation(draft: string, level: WritingLevel): ElicitationFeedback {
  const lower = draft.toLowerCase();

  if (/\b(last weekend|yesterday|last week)\b/.test(lower) && /\b(i|we|he|she|they)\s+(go|eat|play|see|have|make)\b/.test(lower)) {
    return {
      praise: 'You wrote a clear story about your weekend!',
      fixFocus: 'Past tense action verb',
      elicitationQuestion: 'Your story happened in the past. Which action verb needs past tense?',
      cheer: 'Look closely at your first verb—you can fix it!',
      koreanHelp: '지난 주말처럼 이미 끝난 일은 동사를 과거형으로 바꿔야 해요. 첫 문장의 동사를 다시 살펴볼까요?',
      hint1: 'Grammar rule: Use past tense (-ed or irregular past form) after "Last weekend" or "Yesterday".',
      hint2: 'Check the verb right after "I" or "We" in your opening sentence. How does it sound in the past?',
      hint3Overt: 'Try changing present verbs like "go" to "went", "play" to "played", or "eat" to "ate".',
      isConfident: true,
      isFallback: true,
    };
  }

  if (/\bbecause\s+[a-z]+\s*[.!?]?$/i.test(lower) || /\bbecause\s+(delicious|fun|good|happy|nice)\b/i.test(lower)) {
    return {
      praise: 'Great job giving a reason using "because"!',
      fixFocus: 'Complete clause after "because"',
      elicitationQuestion: 'After "because", we need both a subject and verb. What is missing?',
      cheer: 'Add a short subject and verb—almost there!',
      koreanHelp: '"because" 뒤에는 주어와 동사가 모두 있는 완전한 문장이 와야 해요. 누구/무엇이 그랬는지 넣어 보세요.',
      hint1: 'Grammar rule: "because + Subject + Verb" (for example, "because it was ...").',
      hint2: 'Read the words right after "because". Who or what was delicious or fun?',
      hint3Overt: 'Add a subject and linking verb after "because", such as "because it was delicious".',
      isConfident: true,
      isFallback: true,
    };
  }

  const targetWords = level === 1 ? 8 : level === 2 ? 13 : 17;
  return {
    praise: 'You shared good ideas from the topic cards!',
    fixFocus: 'Verb tense & spelling check',
    elicitationQuestion: `Read each sentence aloud. Can you check verb tense and spelling?`,
    cheer: `Aim for ~${targetWords} words per sentence. You got this!`,
    koreanHelp: '각 문장을 소리 내어 읽으며 시제(과거/현재)와 단어 철자가 맞는지 하나씩 확인해 보세요.',
    hint1: 'Grammar rule: Check that every sentence starts with a capital letter, has a subject + verb, and ends with a period.',
    hint2: 'Which sentence feels shortest or unsure? Check the spelling and verb ending in that line.',
    hint3Overt: 'Make sure past events use past verbs (went, ate, played) and reasons after "because" have "it was" or a subject.',
    isConfident: true,
    isFallback: true,
  };
}

export function buildFallbackFinal(
  firstDraft: string,
  finalText: string,
  topics: string[],
  level: WritingLevel
): FinalFeedbackResponse {
  const sentences = finalText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const avgWords = sentences.length > 0 ? Math.round(countWords(finalText) / sentences.length) : 0;
  const target = level === 1 ? 8 : level === 2 ? 13 : 17;

  const levelRecommendation: 'up' | 'stay' | 'down' =
    sentences.length >= 4 && avgWords >= target - 2 && finalText.trim() !== firstDraft.trim()
      ? 'up'
      : sentences.length <= 1 || avgWords < 4
        ? 'down'
        : 'stay';

  return {
    overtFeedbacks: [
      {
        originalSentence: sentences[0] || finalText,
        correctedSentence: sentences[0] || finalText,
        explanationEn: 'Check past tense verbs and clear connectors throughout your story.',
        explanationKo: '이야기의 시간(과거/현재)에 맞는 동사 형태와 연결어(and, because, so)를 잘 점검했어요.',
      },
    ],
    overallCheerEn: 'Nice effort revising your paragraph step by step!',
    overallSummaryKo:
      '첫 초안에서 스스로 고쳐 쓰기까지 잘 마무리했어요. 문장마다 주어+동사가 빠지지 않았는지, 과거 시제가 일관적인지 기억해 주세요.',
    levelRecommendation,
    levelReasonEn:
      levelRecommendation === 'up'
        ? `Great length and revision! You are ready for the next level.`
        : levelRecommendation === 'down'
          ? `Let's practice shorter sentences first to build steady confidence.`
          : `Keep practicing at Level ${level} until 5 sentences feel comfortable.`,
    levelReasonKo:
      levelRecommendation === 'up'
        ? '문장 길이와 고쳐 쓰기가 안정적이어서 다음 단계에 도전할 수 있어요.'
        : levelRecommendation === 'down'
          ? '조금 더 짧은 문장으로 기본 구조를 편하게 연습해 보면 좋아요.'
          : `현재 Level ${level}에서 5문장 구성을 조금 더 연습해 보아요.`,
    sampleParagraph: `Last weekend, I went to the sunny park with my close friend to play soccer. We ran fast and won the match because we passed the ball well. After the game, I visited my grandma's warm house with my family. We ate fresh grilled salmon and vegetables for dinner together. It was a wonderful day because everyone laughed and felt happy.`,
    isFallback: true,
  };
}
