import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { COACH_AVATAR_URL } from '../data/topics';
import type { UserSession, WritingLevel } from '../types/writing';

interface StartScreenProps {
  session: UserSession | null;
  level: WritingLevel;
  hasExistingDraft: boolean;
  authError: string | null;
  onStart: () => void;
  onSelectLevel: (level: WritingLevel) => void;
}

export function StartScreen({
  session,
  level,
  hasExistingDraft,
  authError,
  onStart,
  onSelectLevel,
}: StartScreenProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10">
      {authError && (
        <div
          role="alert"
          className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-red-800"
        >
          {authError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Young AI Coach Introduction & Privacy Warning */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              {avatarFailed ? (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 font-bold text-xl shrink-0">
                  M
                </div>
              ) : (
                <img
                  src={COACH_AVATAR_URL}
                  alt="Minji, your friendly high-school writing buddy"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <div>
                <p className="text-xs font-semibold text-blue-700">
                  CEFR B1 · High School Writing Buddy
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-0.5">
                  Writing Essence
                </h1>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                &ldquo;Hi! I&apos;m Minji. Pick two story pictures, write your 5 sentences, and I&apos;ll ask friendly questions so you can fix them yourself!&rdquo;
              </p>
              <p className="text-xs text-slate-500 mt-2">
                5 Steps: Choose Topic · First Draft · Elicitation Hints · Rewrite · Korean Review
              </p>
            </div>

            {/* Required Personal Information Privacy Warning on Start Screen */}
            <div
              role="note"
              className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3"
            >
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-950 space-y-1">
                <p className="font-semibold">Privacy Rule (개인정보 보호 안내)</p>
                <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                  Do not write your real name, school name, phone number, or home address in your story. Texts with personal information stay on your screen and are never sent to the AI coach.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Level Selection & Start CTA */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Ready to Write?</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                Choose your sentence length level below, then press Start. Use <strong>Log in with Google</strong> in the top bar anytime to save to My Records.
              </p>
            </div>

            {session && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center gap-2.5 text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">Signed in as {session.name}</p>
                  <p className="text-xs text-emerald-800 truncate">{session.email}</p>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">Starting Level</span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {level === 1 ? '8 words / sentence' : level === 2 ? '13 words / sentence' : '17 words / sentence'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([1, 2, 3] as WritingLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onSelectLevel(lvl)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                      level === lvl
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Level {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onStart}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-base flex items-center justify-center gap-2 transition-all"
            >
              <span>{hasExistingDraft ? 'Continue Writing' : 'Start'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
