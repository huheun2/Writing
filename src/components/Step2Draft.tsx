import { useRef, useState } from 'react';
import { Check, HelpCircle, ImageOff, Lock, Maximize2, ShieldAlert, X } from 'lucide-react';
import { LEVEL_SPECS } from '../types/writing';
import type { TopicCard, WritingLevel } from '../types/writing';
import { countSentences, countWords } from '../utils/fallbackHints';
import { detectPii } from '../utils/piiGuard';

interface Step2DraftProps {
  selectedTopics: TopicCard[];
  level: WritingLevel;
  firstDraft: string;
  hintsUsedLevels: string[];
  onChangeDraft: (text: string) => void;
  onUseHint: (hintTag: string) => void;
}

export function Step2Draft({
  selectedTopics,
  level,
  firstDraft,
  hintsUsedLevels,
  onChangeDraft,
  onUseHint,
}: Step2DraftProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [copyBlockedMsg, setCopyBlockedMsg] = useState(false);
  const [showHint1, setShowHint1] = useState(hintsUsedLevels.includes('Draft Hint 1 (Grammar Form)'));
  const [showHint2, setShowHint2] = useState(hintsUsedLevels.includes('Draft Hint 2 (Guiding Question)'));
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [zoomedTopic, setZoomedTopic] = useState<TopicCard | null>(null);

  const necessaryWords = Array.from(
    new Set(selectedTopics.flatMap((topic) => topic.necessaryWords))
  );

  const piiCheck = detectPii(firstDraft);
  const words = countWords(firstDraft);
  const sentences = countSentences(firstDraft);
  const avgWords = sentences > 0 ? Math.round(words / sentences) : 0;
  const targetWords = LEVEL_SPECS[level].wordsPerSentence;

  function handleInsertWord(word: string) {
    const el = textareaRef.current;
    if (!el) {
      const spacer = firstDraft && !firstDraft.endsWith(' ') ? ' ' : '';
      onChangeDraft(`${firstDraft}${spacer}${word} `);
      return;
    }

    const start = el.selectionStart ?? firstDraft.length;
    const end = el.selectionEnd ?? firstDraft.length;
    const before = firstDraft.slice(0, start);
    const after = firstDraft.slice(end);
    const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
    const inserted = `${needsLeadingSpace ? ' ' : ''}${word} `;
    const nextValue = `${before}${inserted}${after}`;
    onChangeDraft(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = before.length + inserted.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  function handleBlockClipboard(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    e.preventDefault();
    setCopyBlockedMsg(true);
    window.setTimeout(() => setCopyBlockedMsg(false), 3200);
  }

  function openDraftHint1() {
    setShowHint1(true);
    onUseHint('Draft Hint 1 (Grammar Form)');
  }

  function openDraftHint2() {
    setShowHint2(true);
    onUseHint('Draft Hint 2 (Guiding Question)');
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-blue-700">Step 2 of 5 · First Draft</p>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
          Write Your 5-Sentence Story
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Look closely at both pictures below, then write about {targetWords} words per sentence ({LEVEL_SPECS[level].label}).
        </p>
      </div>

      {/* Large Selected Situation Pictures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {selectedTopics.map((topic, index) => (
          <div
            key={topic.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
              {failedImages[topic.id] ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 p-4">
                  <ImageOff className="w-6 h-6" />
                  <span className="text-xs font-medium text-slate-500">{topic.title}</span>
                </div>
              ) : (
                <img
                  src={topic.imageUrl}
                  alt={topic.title}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [topic.id]: true }))}
                  className="w-full h-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => setZoomedTopic(topic)}
                aria-label={`View larger picture of ${topic.title}`}
                className="absolute bottom-3 right-3 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-900/75 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Zoom</span>
              </button>
            </div>
            <div className="p-3.5 sm:p-4">
              <p className="text-xs font-semibold text-blue-700">Scene {index + 1}</p>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">{topic.title}</p>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{topic.cefrPrompt}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Split: Writing Box (left) + Necessary Words & Hint Ladder (right/side) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Writing Box */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="first-draft-input" className="text-sm font-bold text-slate-900">
              Your First Draft
            </label>
            <span className="text-xs text-slate-500 tabular-nums">
              {sentences} / 5 sentences · {words} words · ~{avgWords} words/sentence
            </span>
          </div>

          <textarea
            ref={textareaRef}
            id="first-draft-input"
            rows={8}
            maxLength={2500}
            value={firstDraft}
            onChange={(e) => onChangeDraft(e.target.value)}
            onCopy={handleBlockClipboard}
            onCut={handleBlockClipboard}
            onPaste={handleBlockClipboard}
            placeholder="Start with when and where the story happened (e.g., Last weekend, I went to the park with my friend...)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm sm:text-base text-slate-900 leading-relaxed focus:bg-white focus:outline-none focus:border-blue-600 resize-y min-h-[200px]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy &amp; paste disabled for real writing practice</span>
            </span>
            <span>Auto-saved while you type</span>
          </div>

          {copyBlockedMsg && (
            <div
              role="status"
              className="text-xs font-medium text-blue-800 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2"
            >
              Copy and paste is turned off so you can practice writing in your own words!
            </div>
          )}

          {piiCheck.hasPii && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-red-900"
            >
              <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm space-y-1">
                <p className="font-bold">Personal Info Detected — Cannot Send to AI</p>
                <p className="text-red-800">
                  Please remove: {piiCheck.matches.map((m) => m.label).join(', ')}. Use character names like &ldquo;bear&rdquo; or &ldquo;my friend&rdquo; instead.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel: Necessary Words + Pre-Draft Hints */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Necessary Words</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tap a word to add it to your draft.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {necessaryWords.map((word) => {
                const isUsed = new RegExp(`\\b${word}\\b`, 'i').test(firstDraft);
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => handleInsertWord(word)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                      isUsed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-800'
                    }`}
                  >
                    {isUsed && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    <span>{word}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Writing Hints</h2>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={openDraftHint1}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                Hint 1: Show Grammar Form
              </button>
              {showHint1 && (
                <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
                  <strong>Form:</strong> Past time + Subject + Past Verb (went, ate, played) + Connector (<em>because</em> + Subject + Verb).
                </p>
              )}

              <button
                type="button"
                onClick={openDraftHint2}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                Hint 2: Ask Guiding Question
              </button>
              {showHint2 && (
                <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
                  <strong>Think:</strong> Who went with you, what happened first, and <em>why</em> was it fun or delicious?
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Picture Zoom Lightbox */}
      {zoomedTopic && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedTopic.title}
          onClick={() => setZoomedTopic(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">{zoomedTopic.title}</h2>
                <p className="text-xs text-slate-600">{zoomedTopic.cefrPrompt}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomedTopic(null)}
                aria-label="Close zoomed picture"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-100">
              <img
                src={zoomedTopic.imageUrl}
                alt={zoomedTopic.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[75vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
