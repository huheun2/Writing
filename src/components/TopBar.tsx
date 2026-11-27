import { BookOpen, GraduationCap, Home, LogIn, LogOut } from 'lucide-react';
import type { AppView, StepNumber, UserSession, WritingLevel } from '../types/writing';

interface TopBarProps {
  view: AppView;
  step: StepNumber;
  level: WritingLevel;
  session: UserSession | null;
  authReady: boolean;
  isSigningIn: boolean;
  onGoHome: () => void;
  onGoRecords: () => void;
  onGoTeacher: () => void;
  onSelectStep: (step: StepNumber) => void;
  onGoogleLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
}

const STEP_LABELS: Record<StepNumber, string> = {
  1: 'Topic',
  2: 'Draft',
  3: 'Coach',
  4: 'Rewrite',
  5: 'Finish',
};

export function TopBar({
  view,
  step,
  level,
  session,
  authReady,
  isSigningIn,
  onGoHome,
  onGoRecords,
  onGoTeacher,
  onSelectStep,
  onGoogleLogin,
  onLogout,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
      {/* Zone 1: Home button (upper left) + Brand title */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Go to Home screen"
          className="min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Home className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Writing Essence
        </button>
      </div>

      {/* Zone 2: Step bar (1-5) when in wizard, otherwise compact nav */}
      {view === 'wizard' ? (
        <nav aria-label="Writing steps" className="hidden lg:flex items-center gap-1">
          {([1, 2, 3, 4, 5] as StepNumber[]).map((num) => {
            const isActive = step === num;
            const isPast = step > num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  if (num <= step) onSelectStep(num);
                }}
                disabled={num > step}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : isPast
                      ? 'text-blue-700 hover:bg-blue-50'
                      : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                {num}. {STEP_LABELS[num]}
              </button>
            );
          })}
        </nav>
      ) : (
        <div className="hidden lg:flex items-center gap-4 text-xs text-slate-500 whitespace-nowrap">
          <span>High School · CEFR B1</span>
        </div>
      )}

      {/* Zone 3: Level indicator + Records + Teacher View + Top Google Login */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {view === 'wizard' && (
          <span className="hidden sm:inline text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0 tabular-nums px-1">
            Level {level}
          </span>
        )}

        <button
          type="button"
          onClick={onGoRecords}
          className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
            view === 'records'
              ? 'bg-slate-900 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span className="hidden sm:inline">My Records</span>
        </button>

        {session?.role === 'teacher' && (
          <button
            type="button"
            onClick={onGoTeacher}
            className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
              view === 'teacher'
                ? 'bg-slate-900 text-white'
                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span className="hidden sm:inline">Teacher View</span>
          </button>
        )}

        {!authReady ? null : session ? (
          <div className="flex items-center gap-1.5 pl-1 border-l border-slate-200">
            <span className="hidden md:inline text-xs font-medium text-slate-700 max-w-[110px] truncate">
              {session.name}
            </span>
            <button
              type="button"
              onClick={() => void onLogout()}
              aria-label="Sign out"
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => void onGoogleLogin()}
            disabled={isSigningIn}
            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors disabled:opacity-60"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{isSigningIn ? 'Signing in...' : 'Log in with Google'}</span>
          </button>
        )}
      </div>
    </header>
  );
}
