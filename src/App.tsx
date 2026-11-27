import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  TEACHER_EMAIL,
} from './firebase';
import { TOPIC_CARDS } from './data/topics';
import type {
  AppView,
  ElicitationFeedback,
  FinalFeedbackResponse,
  LearningRecord,
  StepNumber,
  UserSession,
  WritingLevel,
} from './types/writing';
import { detectPii } from './utils/piiGuard';
import { buildFallbackElicitation, buildFallbackFinal } from './utils/fallbackHints';
import { TopBar } from './components/TopBar';
import { StartScreen } from './components/StartScreen';
import { Step1Topics } from './components/Step1Topics';
import { Step2Draft } from './components/Step2Draft';
import { Step3Elicitation } from './components/Step3Elicitation';
import { Step4Rewrite } from './components/Step4Rewrite';
import { Step5Overt } from './components/Step5Overt';
import { RecordsView } from './components/RecordsView';

const DRAFT_STORAGE_KEY = 'writing_essence_draft_v1';

interface SavedDraftState {
  selectedTopicIds: string[];
  level: WritingLevel;
  firstDraft: string;
  finalText: string;
  hintsUsedLevels: string[];
  studentNote: string;
}

function loadDraftState(): SavedDraftState {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return {
        selectedTopicIds: [],
        level: 2,
        firstDraft: '',
        finalText: '',
        hintsUsedLevels: [],
        studentNote: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedDraftState>;
    return {
      selectedTopicIds: Array.isArray(parsed.selectedTopicIds) ? parsed.selectedTopicIds.slice(0, 2) : [],
      level: parsed.level === 1 || parsed.level === 2 || parsed.level === 3 ? parsed.level : 2,
      firstDraft: typeof parsed.firstDraft === 'string' ? parsed.firstDraft : '',
      finalText: typeof parsed.finalText === 'string' ? parsed.finalText : '',
      hintsUsedLevels: Array.isArray(parsed.hintsUsedLevels) ? parsed.hintsUsedLevels : [],
      studentNote: typeof parsed.studentNote === 'string' ? parsed.studentNote : '',
    };
  } catch {
    return {
      selectedTopicIds: [],
      level: 2,
      firstDraft: '',
      finalText: '',
      hintsUsedLevels: [],
      studentNote: '',
    };
  }
}

export default function App() {
  const initialDraft = useMemo(() => loadDraftState(), []);

  const [view, setView] = useState<AppView>('start');
  const [step, setStep] = useState<StepNumber>(1);
  const [session, setSession] = useState<UserSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(initialDraft.selectedTopicIds);
  const [level, setLevel] = useState<WritingLevel>(initialDraft.level);
  const [firstDraft, setFirstDraft] = useState(initialDraft.firstDraft);
  const [finalText, setFinalText] = useState(initialDraft.finalText);
  const [hintsUsedLevels, setHintsUsedLevels] = useState<string[]>(initialDraft.hintsUsedLevels);
  const [studentNote, setStudentNote] = useState(initialDraft.studentNote);

  const [elicitation, setElicitation] = useState<ElicitationFeedback | null>(null);
  const [elicitationLoading, setElicitationLoading] = useState(false);
  const [elicitationError, setElicitationError] = useState<string | null>(null);

  const [finalFeedback, setFinalFeedback] = useState<FinalFeedbackResponse | null>(null);
  const [finalLoading, setFinalLoading] = useState(false);
  const [finalError, setFinalError] = useState<string | null>(null);

  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [isSavedRecord, setIsSavedRecord] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [records, setRecords] = useState<LearningRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);
  const [recordsRefreshKey, setRecordsRefreshKey] = useState(0);

  const [navNotice, setNavNotice] = useState<string | null>(null);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.email) {
        const emailLower = user.email.toLowerCase();
        const role: 'student' | 'teacher' =
          emailLower === TEACHER_EMAIL && user.emailVerified ? 'teacher' : 'student';
        setSession({
          uid: user.uid,
          name: (user.displayName || emailLower.split('@')[0] || 'Student').slice(0, 80),
          email: emailLower,
          role,
        });
      } else {
        setSession(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Keep draft persisted across screen transitions
  useEffect(() => {
    try {
      const payload: SavedDraftState = {
        selectedTopicIds,
        level,
        firstDraft,
        finalText,
        hintsUsedLevels,
        studentNote,
      };
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedTopicIds, level, firstDraft, finalText, hintsUsedLevels, studentNote]);

  // Firestore real-time listener for My Records or Teacher View
  useEffect(() => {
    if (!authReady || !session) {
      setRecords([]);
      setRecordsLoading(false);
      return;
    }
    if (view !== 'records' && view !== 'teacher') {
      return;
    }
    if (view === 'teacher' && session.role !== 'teacher') {
      setView('records');
      return;
    }

    setRecordsLoading(true);
    setRecordsError(null);

    const colRef = collection(db, 'writingRecords');
    const q =
      view === 'teacher'
        ? colRef
        : query(colRef, where('studentUid', '==', session.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: LearningRecord[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            studentUid: typeof d.studentUid === 'string' ? d.studentUid : '',
            studentName: typeof d.studentName === 'string' ? d.studentName : 'Student',
            studentEmail: typeof d.studentEmail === 'string' ? d.studentEmail : '',
            date: typeof d.date === 'string' ? d.date : '',
            topics: Array.isArray(d.topics) ? (d.topics as string[]) : [],
            level: d.level === 1 || d.level === 2 || d.level === 3 ? d.level : 2,
            hintsUsedCount: typeof d.hintsUsedCount === 'number' ? d.hintsUsedCount : 0,
            hintsUsedLevels: Array.isArray(d.hintsUsedLevels)
              ? (d.hintsUsedLevels as string[])
              : [],
            firstDraft: typeof d.firstDraft === 'string' ? d.firstDraft : '',
            finalText: typeof d.finalText === 'string' ? d.finalText : '',
            studentNote: typeof d.studentNote === 'string' ? d.studentNote : '',
          };
        });
        items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        setRecords(items);
        setRecordsLoading(false);
      },
      (error) => {
        setRecordsLoading(false);
        setRecordsError('Could not load writing records from Firestore.');
        handleFirestoreError(error, OperationType.LIST, 'writingRecords');
      }
    );

    return () => unsubscribe();
  }, [authReady, session, view, recordsRefreshKey]);

  const selectedTopics = useMemo(
    () =>
      selectedTopicIds
        .map((id) => TOPIC_CARDS.find((t) => t.id === id))
        .filter((t): t is (typeof TOPIC_CARDS)[number] => Boolean(t)),
    [selectedTopicIds]
  );

  const selectedTopicTitles = useMemo(
    () => selectedTopics.map((t) => t.title),
    [selectedTopics]
  );

  const necessaryWords = useMemo(
    () => Array.from(new Set(selectedTopics.flatMap((t) => t.necessaryWords))),
    [selectedTopics]
  );

  async function handleGoogleLogin() {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google Sign-In was closed or blocked. Please try again.'
      );
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleLogout() {
    await signOut(auth);
    if (view === 'teacher') {
      setView('start');
    }
  }

  function handleToggleTopic(id: string) {
    setNavNotice(null);
    setSelectedTopicIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 2) {
        return [prev[1], id];
      }
      return [...prev, id];
    });
  }

  function handleUseHint(hintTag: string) {
    setHintsUsedLevels((prev) => (prev.includes(hintTag) ? prev : [...prev, hintTag]));
  }

  const requestElicitation = useCallback(
    async (draftText: string, currentLevel: WritingLevel, topics: string[], words: string[]) => {
      if (detectPii(draftText).hasPii) {
        setElicitation(null);
        return;
      }

      setElicitationLoading(true);
      setElicitationError(null);

      try {
        const res = await fetch('/api/coach/elicitation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            draft: draftText,
            level: currentLevel,
            topics,
            necessaryWords: words,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'AI coach is currently busy.');
        }
        setElicitation(data as ElicitationFeedback);
      } catch (err) {
        setElicitationError(
          err instanceof Error
            ? err.message
            : 'AI coach could not answer right now. Showing your prepared fallback hint.'
        );
        setElicitation(buildFallbackElicitation(draftText, currentLevel));
      } finally {
        setElicitationLoading(false);
      }
    },
    []
  );

  const requestOvertFeedback = useCallback(
    async (
      draftText: string,
      rewriteText: string,
      currentLevel: WritingLevel,
      topics: string[],
      words: string[]
    ) => {
      if (detectPii(draftText).hasPii || detectPii(rewriteText).hasPii) {
        setFinalError('Personal information was detected. Please remove it before asking the AI coach.');
        return;
      }

      setFinalLoading(true);
      setFinalError(null);

      try {
        const res = await fetch('/api/coach/overt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstDraft: draftText,
            finalText: rewriteText,
            level: currentLevel,
            topics,
            necessaryWords: words,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'AI coach could not review right now.');
        }
        setFinalFeedback(data as FinalFeedbackResponse);
      } catch (err) {
        setFinalError(
          err instanceof Error
            ? err.message
            : 'AI coach could not respond right now. Showing prepared overt feedback tips.'
        );
        setFinalFeedback(buildFallbackFinal(draftText, rewriteText, topics, currentLevel));
      } finally {
        setFinalLoading(false);
      }
    },
    []
  );

  function handleNext() {
    setNavNotice(null);

    if (step === 1) {
      if (selectedTopicIds.length !== 2) {
        setNavNotice('Please choose 2 topic cards before moving to Step 2.');
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!firstDraft.trim()) {
        setNavNotice('Please write at least one sentence in your first draft.');
        return;
      }
      if (detectPii(firstDraft).hasPii) {
        setNavNotice('Personal information was detected. Please remove it before asking Minji.');
        return;
      }
      setStep(3);
      void requestElicitation(firstDraft, level, selectedTopicTitles, necessaryWords);
      return;
    }

    if (step === 3) {
      if (!finalText.trim()) {
        setFinalText(firstDraft);
      }
      setStep(4);
      return;
    }

    if (step === 4) {
      if (!finalText.trim()) {
        setNavNotice('Please write or edit your paragraph before finishing.');
        return;
      }
      if (detectPii(finalText).hasPii) {
        setNavNotice('Personal information was detected. Please remove it first.');
        return;
      }
      setIsSavedRecord(false);
      setSaveError(null);
      setStep(5);
      void requestOvertFeedback(
        firstDraft,
        finalText,
        level,
        selectedTopicTitles,
        necessaryWords
      );
    }
  }

  function handleBack() {
    setNavNotice(null);
    if (step > 1) {
      setStep((s) => (s - 1) as StepNumber);
    } else {
      setView('start');
    }
  }

  async function handleSaveRecord() {
    if (!session) {
      setSaveError('Please sign in with Google first so we can save your record.');
      return;
    }
    if (!auth.currentUser?.emailVerified) {
      setSaveError('Your Google account email must be verified to save records.');
      return;
    }

    setIsSavingRecord(true);
    setSaveError(null);

    const recordId = crypto.randomUUID();
    const safeTopics = (selectedTopicTitles.length > 0 ? selectedTopicTitles : ['Writing Practice'])
      .slice(0, 2)
      .map((t) => t.slice(0, 80));
    const safeHints = hintsUsedLevels.slice(0, 10).map((h) => h.slice(0, 80));

    const payload = {
      studentUid: session.uid,
      studentName: session.name.slice(0, 80) || 'Student',
      studentEmail: session.email.slice(0, 120),
      date: new Date().toISOString().slice(0, 40),
      createdAt: serverTimestamp(),
      topics: safeTopics,
      level,
      hintsUsedCount: Math.min(20, safeHints.length),
      hintsUsedLevels: safeHints,
      firstDraft: firstDraft.trim().slice(0, 3000),
      finalText: finalText.trim().slice(0, 3000),
      studentNote: studentNote.trim().slice(0, 500),
    };

    try {
      await setDoc(doc(db, 'writingRecords', recordId), payload);
      setIsSavedRecord(true);
    } catch (err) {
      setSaveError('Could not save your record right now. Please try again.');
      handleFirestoreError(err, OperationType.CREATE, `writingRecords/${recordId}`);
    } finally {
      setIsSavingRecord(false);
    }
  }

  function handleStartNewSession(nextLevel?: WritingLevel) {
    if (nextLevel) {
      setLevel(nextLevel);
    }
    setSelectedTopicIds([]);
    setFirstDraft('');
    setFinalText('');
    setHintsUsedLevels([]);
    setStudentNote('');
    setElicitation(null);
    setFinalFeedback(null);
    setIsSavedRecord(false);
    setSaveError(null);
    setNavNotice(null);
    setStep(1);
    setView('wizard');
  }

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col">
      <TopBar
        view={view}
        step={step}
        level={level}
        session={session}
        authReady={authReady}
        isSigningIn={isSigningIn}
        onGoHome={() => setView('start')}
        onGoRecords={() => setView('records')}
        onGoTeacher={() => {
          if (session?.role === 'teacher') {
            setView('teacher');
          }
        }}
        onSelectStep={(s) => {
          setNavNotice(null);
          setStep(s);
        }}
        onGoogleLogin={handleGoogleLogin}
        onLogout={handleLogout}
      />

      {/* Mobile Compact Step Progress Indicator */}
      {view === 'wizard' && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between text-xs">
          <span className="font-bold text-blue-700 tabular-nums">Step {step} of 5</span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {([1, 2, 3, 4, 5] as StepNumber[]).map((n) => (
              <span
                key={n}
                className={`h-1.5 rounded-full transition-all ${
                  n === step ? 'w-6 bg-blue-600' : n < step ? 'w-3 bg-blue-300' : 'w-3 bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <main className={`flex-1 ${view === 'wizard' ? 'pb-24' : 'pb-10'}`}>
        {view === 'start' && (
          <StartScreen
            session={session}
            level={level}
            hasExistingDraft={Boolean(firstDraft.trim())}
            authError={authError}
            onStart={() => setView('wizard')}
            onSelectLevel={setLevel}
          />
        )}

        {view === 'wizard' && (
          <div className="max-w-5xl mx-auto px-4 py-5 sm:py-8 space-y-4">
            {navNotice && (
              <div
                role="alert"
                className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium text-amber-900"
              >
                {navNotice}
              </div>
            )}

            {step === 1 && (
              <Step1Topics
                topics={TOPIC_CARDS}
                selectedTopicIds={selectedTopicIds}
                level={level}
                onToggleTopic={handleToggleTopic}
                onSelectLevel={setLevel}
              />
            )}

            {step === 2 && (
              <Step2Draft
                selectedTopics={selectedTopics}
                level={level}
                firstDraft={firstDraft}
                hintsUsedLevels={hintsUsedLevels}
                onChangeDraft={setFirstDraft}
                onUseHint={handleUseHint}
              />
            )}

            {step === 3 && (
              <Step3Elicitation
                firstDraft={firstDraft}
                feedback={elicitation}
                isLoading={elicitationLoading}
                errorMsg={elicitationError}
                hasPii={detectPii(firstDraft).hasPii}
                hintsUsedLevels={hintsUsedLevels}
                onRetry={() =>
                  void requestElicitation(firstDraft, level, selectedTopicTitles, necessaryWords)
                }
                onUseHint={handleUseHint}
              />
            )}

            {step === 4 && (
              <Step4Rewrite
                selectedTopics={selectedTopics}
                firstDraft={firstDraft}
                finalText={finalText}
                level={level}
                elicitation={elicitation}
                onChangeFinal={setFinalText}
              />
            )}

            {step === 5 && (
              <Step5Overt
                firstDraft={firstDraft}
                finalText={finalText}
                level={level}
                topics={selectedTopicTitles}
                hintsUsedCount={hintsUsedLevels.length}
                hintsUsedLevels={hintsUsedLevels}
                finalFeedback={finalFeedback}
                isLoading={finalLoading}
                errorMsg={finalError}
                session={session}
                studentNote={studentNote}
                isSaving={isSavingRecord}
                isSaved={isSavedRecord}
                saveError={saveError}
                onChangeNote={setStudentNote}
                onSaveRecord={() => void handleSaveRecord()}
                onApplyRecommendedLevel={(nextLvl) => handleStartNewSession(nextLvl)}
                onQuickLoginPrompt={() => void handleGoogleLogin()}
                onStartNewSession={() => handleStartNewSession()}
              />
            )}
          </div>
        )}

        {(view === 'records' || view === 'teacher') && (
          <RecordsView
            mode={view === 'teacher' && session?.role === 'teacher' ? 'teacher' : 'records'}
            session={session}
            records={records}
            isLoading={recordsLoading}
            errorMsg={recordsError}
            onBackToStart={() => setView('start')}
            onRefresh={() => setRecordsRefreshKey((k) => k + 1)}
          />
        )}
      </main>

      {/* Bottom Navigation Bar (Back left / Next right, large thumb targets) */}
      {view === 'wizard' && (
        <footer className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[48px] flex-1 sm:flex-initial sm:min-w-[140px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm sm:text-base font-bold hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[48px] flex-1 sm:flex-initial sm:min-w-[160px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setView('records')}
                className="min-h-[48px] flex-1 sm:flex-initial sm:min-w-[160px] px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <span>My Records</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
