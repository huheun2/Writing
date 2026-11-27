import { useState } from 'react';
import { HelpCircle, Languages, RefreshCw, ShieldAlert } from 'lucide-react';
import { COACH_AVATAR_URL } from '../data/topics';
import type { ElicitationFeedback } from '../types/writing';

interface Step3ElicitationProps {
  firstDraft: string;
  feedback: ElicitationFeedback | null;
  isLoading: boolean;
  errorMsg: string | null;
  hasPii: boolean;
  hintsUsedLevels: string[];
  onRetry: () => void;
  onUseHint: (hintTag: string) => void;
}

export function Step3Elicitation({
  firstDraft,
  feedback,
  isLoading,
  errorMsg,
  hasPii,
  hintsUsedLevels,
  onRetry,
  onUseHint,
}: Step3ElicitationProps) {
  const [showKorean, setShowKorean] = useState(false);
  const [showHint1, setShowHint1] = useState(hintsUsedLevels.includes('Coach Hint 1 (Grammar Form)'));
  const [showHint2, setShowHint2] = useState(hintsUsedLevels.includes('Coach Hint 2 (Guiding Question)'));
  const [showHint3, setShowHint3] = useState(hintsUsedLevels.includes('Coach Hint 3 (Overt Clue)'));
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-blue-700">Step 3 of 5 · AI Coach Elicitation</p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Find the Clue with Minji
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Read Minji&apos;s question carefully—you will fix your sentence in Step 4!
          </p>
        </div>

        <button
          type="button"
          onClick={onRetry}
          disabled={isLoading || hasPii}
          className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Ask Again</span>
        </button>
      </div>

      {hasPii && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-900"
        >
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-bold">Privacy Protection Active</p>
            <p className="text-red-800">
              Your draft contains personal information (name, school, phone, or address), so it was NOT sent to the AI. Go back to Step 2 and remove personal details.
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-900">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Coach Message Card */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {avatarFailed ? (
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 font-bold flex items-center justify-center shrink-0">
                  M
                </div>
              ) : (
                <img
                  src={COACH_AVATAR_URL}
                  alt="Minji coach smiling"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <div>
                <p className="text-sm font-bold text-slate-900">Minji · Writing Buddy</p>
                <p className="text-xs text-slate-500">
                  {feedback ? `Focus: ${feedback.fixFocus}` : 'Reading your draft...'}
                </p>
              </div>
            </div>

            {feedback && (
              <button
                type="button"
                onClick={() => setShowKorean((v) => !v)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  showKorean
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Languages className="w-4 h-4" />
                <span>한국어 도움</span>
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="py-8 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-100 rounded w-3/4" />
              <div className="h-4 bg-slate-100 rounded w-5/6" />
              <div className="h-4 bg-slate-100 rounded w-2/3" />
            </div>
          ) : feedback ? (
            <div className="space-y-3">
              {feedback.isFallback && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Prepared fallback hint shown while the AI coach is unavailable. Your writing is safe!
                </p>
              )}

              {/* 1. Praise */}
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5">
                <p className="text-xs font-semibold text-emerald-800 mb-1">1. Praise</p>
                <p className="text-sm sm:text-base text-slate-900 leading-relaxed">
                  {feedback.praise}
                </p>
              </div>

              {/* 2. Elicitation Question */}
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5">
                <p className="text-xs font-semibold text-blue-800 mb-1">2. Elicitation Question</p>
                <p className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed">
                  {feedback.elicitationQuestion}
                </p>
              </div>

              {/* 3. Cheer */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <p className="text-xs font-semibold text-slate-600 mb-1">3. Cheer</p>
                <p className="text-sm text-slate-800 leading-relaxed">{feedback.cheer}</p>
              </div>

              {showKorean && (
                <div className="bg-slate-900 text-white rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed">
                  <p className="font-semibold text-blue-200 mb-1">한국어 도움</p>
                  <p>{feedback.koreanHelp}</p>
                </div>
              )}
            </div>
          ) : null}
        </section>

        {/* Right: Student's Draft Reference & Step-by-Step Hint Ladder */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold text-slate-900">Your First Draft</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 border border-slate-200 rounded-xl p-3">
              {firstDraft}
            </p>
          </div>

          {feedback && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Hint Ladder</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowHint1(true);
                  onUseHint('Coach Hint 1 (Grammar Form)');
                }}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Hint 1: Grammar Form Clue
              </button>
              {showHint1 && (
                <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3">
                  {feedback.hint1}
                </p>
              )}

              {showHint1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowHint2(true);
                      onUseHint('Coach Hint 2 (Guiding Question)');
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Hint 2: Closer Guiding Question
                  </button>
                  {showHint2 && (
                    <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3">
                      {feedback.hint2}
                    </p>
                  )}
                </>
              )}

              {(showHint2 || !feedback.isConfident) && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowHint3(true);
                      onUseHint('Coach Hint 3 (Overt Clue)');
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-left text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    Still stuck? Show Hint 3 (Direct Clue)
                  </button>
                  {showHint3 && (
                    <p className="text-xs sm:text-sm text-amber-950 bg-amber-50 border border-amber-200 rounded-xl p-3">
                      {feedback.hint3Overt}
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
