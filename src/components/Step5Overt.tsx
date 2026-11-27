import { useState } from 'react';
import {
  ArrowUpRight,
  BookmarkCheck,
  BookOpenCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Save,
  Sparkles,
} from 'lucide-react';
import type { FinalFeedbackResponse, UserSession, WritingLevel } from '../types/writing';

interface Step5OvertProps {
  firstDraft: string;
  finalText: string;
  level: WritingLevel;
  topics: string[];
  hintsUsedCount: number;
  hintsUsedLevels: string[];
  finalFeedback: FinalFeedbackResponse | null;
  isLoading: boolean;
  errorMsg: string | null;
  session: UserSession | null;
  studentNote: string;
  isSaving: boolean;
  isSaved: boolean;
  saveError: string | null;
  onChangeNote: (note: string) => void;
  onSaveRecord: () => void;
  onApplyRecommendedLevel: (nextLevel: WritingLevel) => void;
  onQuickLoginPrompt: () => void;
  onStartNewSession: () => void;
}

export function Step5Overt({
  firstDraft,
  finalText,
  level,
  topics,
  hintsUsedCount,
  hintsUsedLevels,
  finalFeedback,
  isLoading,
  errorMsg,
  session,
  studentNote,
  isSaving,
  isSaved,
  saveError,
  onChangeNote,
  onSaveRecord,
  onApplyRecommendedLevel,
  onQuickLoginPrompt,
  onStartNewSession,
}: Step5OvertProps) {
  const [showSample, setShowSample] = useState(false);

  const recommendedNextLevel: WritingLevel =
    finalFeedback?.levelRecommendation === 'up'
      ? (Math.min(3, level + 1) as WritingLevel)
      : finalFeedback?.levelRecommendation === 'down'
        ? (Math.max(1, level - 1) as WritingLevel)
        : level;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-blue-700">Step 5 of 5 · Overt Feedback &amp; Finish</p>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
          Your Completed Story &amp; Korean Review
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Topics: {topics.join(' · ')}
        </p>
      </div>

      {errorMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-900">
          {errorMsg}
        </div>
      )}

      {/* Before & After Comparison */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2">
          <p className="text-xs font-semibold text-slate-500">Before (First Draft)</p>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{firstDraft}</p>
        </div>
        <div className="bg-white border border-blue-200 rounded-2xl p-4 sm:p-5 space-y-2">
          <p className="text-xs font-semibold text-blue-700">After (Your Rewrite)</p>
          <p className="text-sm sm:text-base text-slate-900 font-medium leading-relaxed whitespace-pre-wrap">
            {finalText}
          </p>
        </div>
      </section>

      {/* Overt Feedbacks Listed in English + Korean */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          Overt Feedback &amp; Korean Explanation (한국어 피드백)
        </h2>

        {isLoading ? (
          <div className="py-6 space-y-3 animate-pulse">
            <div className="h-4 bg-slate-100 rounded w-2/3" />
            <div className="h-4 bg-slate-100 rounded w-5/6" />
            <div className="h-4 bg-slate-100 rounded w-3/4" />
          </div>
        ) : finalFeedback ? (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-1.5">
              <p className="text-sm font-bold text-emerald-950">{finalFeedback.overallCheerEn}</p>
              <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
                {finalFeedback.overallSummaryKo}
              </p>
            </div>

            <div className="space-y-3">
              {finalFeedback.overtFeedbacks.map((item, idx) => (
                <div
                  key={`${idx}-${item.correctedSentence.slice(0, 12)}`}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2"
                >
                  <p className="text-xs text-slate-500">
                    Original: <span className="line-through">{item.originalSentence}</span>
                  </p>
                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    Corrected: {item.correctedSentence}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700">{item.explanationEn}</p>
                  <p className="text-xs sm:text-sm text-blue-900 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
                    {item.explanationKo}
                  </p>
                </div>
              ))}
            </div>

            {/* Adaptive Level Change Banner */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">
                  Level Suggestion · Currently Level {level}
                </p>
                <p className="text-sm font-bold text-slate-900">{finalFeedback.levelReasonEn}</p>
                <p className="text-xs text-slate-600">{finalFeedback.levelReasonKo}</p>
              </div>
              {recommendedNextLevel !== level && (
                <button
                  type="button"
                  onClick={() => onApplyRecommendedLevel(recommendedNextLevel)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold hover:bg-blue-100 whitespace-nowrap shrink-0 flex items-center gap-1.5"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>Switch Next Session to Level {recommendedNextLevel}</span>
                </button>
              )}
            </div>
          </div>
        ) : null}
      </section>

      {/* Transparent AI Help Summary + "See a sample" (ONLY on Step 5!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">AI helped me with</h2>
          </div>
          <p className="text-sm text-slate-700 tabular-nums">
            Total hints opened: <strong>{hintsUsedCount}</strong>
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            {hintsUsedLevels.length > 0
              ? hintsUsedLevels.join(' · ')
              : 'You completed your writing without opening extra hints!'}
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpenCheck className="w-4 h-4 text-emerald-700" />
              <h2 className="text-sm font-bold text-slate-900">Model Sample Paragraph</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowSample((v) => !v)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 flex items-center gap-1.5"
            >
              {showSample ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showSample ? 'Hide sample' : 'See a sample'}</span>
            </button>
          </div>
          {showSample ? (
            <p className="text-sm text-slate-800 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3">
              {finalFeedback?.sampleParagraph}
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              Available only on this final step so you can compare your finished story with a CEFR B1 example.
            </p>
          )}
        </section>
      </div>

      {/* Student's Note & Save to My Records */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div>
          <label htmlFor="student-note" className="block text-sm font-bold text-slate-900 mb-1">
            My Learning Note (What did I learn today?)
          </label>
          <textarea
            id="student-note"
            rows={2}
            maxLength={500}
            value={studentNote}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder="e.g., Remember to use past tense 'went' and write a full sentence after 'because'."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
          />
        </div>

        {saveError && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {saveError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {!session ? (
            <button
              type="button"
              onClick={onQuickLoginPrompt}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-colors"
            >
              Sign In to Save Record
            </button>
          ) : isSaved ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <CheckCircle2 className="w-5 h-5" />
                <span>Saved to My Records!</span>
              </span>
              <button
                type="button"
                onClick={onStartNewSession}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center gap-1.5"
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>Write Another Story</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSaveRecord}
              disabled={isSaving || isLoading}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save to My Records'}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
