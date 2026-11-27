import { useState } from 'react';
import { ImageOff, Lock, MessageCircleQuestion, ShieldAlert } from 'lucide-react';
import { LEVEL_SPECS } from '../types/writing';
import type { ElicitationFeedback, TopicCard, WritingLevel } from '../types/writing';
import { countSentences, countWords } from '../utils/fallbackHints';
import { detectPii } from '../utils/piiGuard';

interface Step4RewriteProps {
  selectedTopics: TopicCard[];
  firstDraft: string;
  finalText: string;
  level: WritingLevel;
  elicitation: ElicitationFeedback | null;
  onChangeFinal: (text: string) => void;
}

export function Step4Rewrite({
  selectedTopics,
  firstDraft,
  finalText,
  level,
  elicitation,
  onChangeFinal,
}: Step4RewriteProps) {
  const [copyBlockedMsg, setCopyBlockedMsg] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const piiCheck = detectPii(finalText);
  const words = countWords(finalText);
  const sentences = countSentences(finalText);
  const avgWords = sentences > 0 ? Math.round(words / sentences) : 0;
  const targetWords = LEVEL_SPECS[level].wordsPerSentence;

  function handleBlockClipboard(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    e.preventDefault();
    setCopyBlockedMsg(true);
    window.setTimeout(() => setCopyBlockedMsg(false), 3200);
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-blue-700">Step 4 of 5 · Rewrite Yourself</p>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
          Improve Your Paragraph
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Use Minji&apos;s question to fix your sentences. Target: ~{targetWords} words per sentence.
        </p>
      </div>

      {elicitation && (
        <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
          <MessageCircleQuestion className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-blue-900">Minji&apos;s Question ({elicitation.fixFocus})</p>
            <p className="text-slate-800 mt-0.5">{elicitation.elicitationQuestion}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="rewrite-input" className="text-sm font-bold text-slate-900">
              Your Rewritten Draft
            </label>
            <span className="text-xs text-slate-500 tabular-nums">
              {sentences} / 5 sentences · {words} words · ~{avgWords} words/sentence
            </span>
          </div>

          <textarea
            id="rewrite-input"
            rows={8}
            maxLength={2500}
            value={finalText}
            onChange={(e) => onChangeFinal(e.target.value)}
            onCopy={handleBlockClipboard}
            onCut={handleBlockClipboard}
            onPaste={handleBlockClipboard}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm sm:text-base text-slate-900 leading-relaxed focus:bg-white focus:outline-none focus:border-blue-600 resize-y min-h-[210px]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy &amp; paste disabled for real writing practice</span>
            </span>
            <button
              type="button"
              onClick={() => onChangeFinal(firstDraft)}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Reset to First Draft
            </button>
          </div>

          {copyBlockedMsg && (
            <div
              role="status"
              className="text-xs font-medium text-blue-800 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2"
            >
              Copy and paste is turned off so you can practice fixing sentences yourself!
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
                  Please remove: {piiCheck.matches.map((m) => m.label).join(', ')}.
                </p>
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold text-slate-900">Your First Draft (Step 2)</h2>
            <p className="text-xs text-slate-500">Compare your changes as you rewrite.</p>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 border border-slate-200 rounded-xl p-3">
              {firstDraft}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Story Pictures</h2>
            <div className="grid grid-cols-1 gap-3">
              {selectedTopics.map((topic) => (
                <div key={topic.id} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                  <div className="aspect-[4/3] w-full bg-slate-100">
                    {failedImages[topic.id] ? (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <ImageOff className="w-5 h-5" />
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
                  </div>
                  <p className="px-3 py-2 text-xs font-semibold text-slate-800">{topic.title}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
