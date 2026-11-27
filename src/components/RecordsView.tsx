import { ArrowLeft, BookOpen, GraduationCap, Lock } from 'lucide-react';
import type { LearningRecord, UserSession } from '../types/writing';

interface RecordsViewProps {
  mode: 'records' | 'teacher';
  session: UserSession | null;
  records: LearningRecord[];
  isLoading: boolean;
  errorMsg: string | null;
  onBackToStart: () => void;
  onRefresh: () => void;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function RecordsView({
  mode,
  session,
  records,
  isLoading,
  errorMsg,
  onBackToStart,
  onRefresh,
}: RecordsViewProps) {
  const isTeacherMode = mode === 'teacher';

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            {isTeacherMode ? (
              <>
                <GraduationCap className="w-4 h-4" />
                <span>Teacher View · Read-Only</span>
              </>
            ) : (
              <>
                <BookOpen className="w-4 h-4" />
                <span>Student Portfolio</span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            {isTeacherMode ? 'All Students’ Writing Records' : 'My Writing Records'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isTeacherMode
              ? 'Read-only overview of saved drafts, revisions, and AI hint counts across students.'
              : session
                ? `Showing saved writing records for ${session.name} (${session.email}).`
                : 'Sign in on the Home screen to save and view your writing history.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {session && (
            <button
              type="button"
              onClick={onRefresh}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
          )}
          <button
            type="button"
            onClick={onBackToStart}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>

      {isTeacherMode && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-2 text-xs text-slate-700">
          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            Teacher View is strictly read-only. Records cannot be edited or deleted.
          </span>
        </div>
      )}

      {!session ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <p className="text-base font-bold text-slate-900">Sign In Required</p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Please sign in on the Home screen with your email so your writing records stay private to your account.
          </p>
          <button
            type="button"
            onClick={onBackToStart}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
          >
            Go to Sign In
          </button>
        </div>
      ) : errorMsg ? (
        <div role="alert" className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-800">
          {errorMsg}
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-2xl p-5 animate-pulse space-y-3">
              <div className="h-4 bg-slate-100 rounded w-1/3" />
              <div className="h-4 bg-slate-100 rounded w-full" />
              <div className="h-4 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
          <p className="text-base font-bold text-slate-900">No saved records yet</p>
          <p className="text-sm text-slate-600">
            {isTeacherMode
              ? 'No students have saved a writing record yet.'
              : 'Complete Steps 1–5 and click Save to keep your first story here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((rec) => (
            <article
              key={rec.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {rec.topics.join(' + ')}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {isTeacherMode && (
                      <>
                        <span className="font-semibold text-slate-800">{rec.studentName}</span>
                        <span aria-hidden="true"> · </span>
                      </>
                    )}
                    <span>{formatDate(rec.date)}</span>
                    <span aria-hidden="true"> · </span>
                    <span>Level {rec.level}</span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      AI helped with {rec.hintsUsedCount} {rec.hintsUsedCount === 1 ? 'hint' : 'hints'}
                    </span>
                  </p>
                </div>
                {rec.hintsUsedLevels.length > 0 && (
                  <p className="text-xs text-slate-500">{rec.hintsUsedLevels.join(', ')}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-slate-500">First Draft</p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {rec.firstDraft}
                  </p>
                </div>
                <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-blue-700">Final Rewrite</p>
                  <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-wrap">
                    {rec.finalText}
                  </p>
                </div>
              </div>

              {rec.studentNote && (
                <p className="text-xs sm:text-sm text-slate-700 pt-1">
                  <span className="font-semibold text-slate-900">Student Note: </span>
                  {rec.studentNote}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
