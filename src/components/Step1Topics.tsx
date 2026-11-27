import { useState } from 'react';
import { Check, ImageOff } from 'lucide-react';
import { LEVEL_SPECS } from '../types/writing';
import type { TopicCard, WritingLevel } from '../types/writing';

interface Step1TopicsProps {
  topics: TopicCard[];
  selectedTopicIds: string[];
  level: WritingLevel;
  onToggleTopic: (id: string) => void;
  onSelectLevel: (level: WritingLevel) => void;
}

export function Step1Topics({
  topics,
  selectedTopicIds,
  level,
  onToggleTopic,
  onSelectLevel,
}: Step1TopicsProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-blue-700">Step 1 of 5 · Plan Your Story</p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Choose Two Topic Cards
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pick 2 pictures to combine into a 5-sentence story ({selectedTopicIds.length}/2 selected).
          </p>
        </div>

        {/* Compact Level Picker */}
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 self-start sm:self-auto">
          {([1, 2, 3] as WritingLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onSelectLevel(lvl)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                level === lvl
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Level {lvl} · {LEVEL_SPECS[lvl].wordsPerSentence}w
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
        <span className="font-semibold text-slate-900">{LEVEL_SPECS[level].label}:</span>{' '}
        {LEVEL_SPECS[level].descriptionEn} ({LEVEL_SPECS[level].descriptionKo})
      </p>

      {/* 5 Topic Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {topics.map((topic) => {
          const orderIndex = selectedTopicIds.indexOf(topic.id);
          const isSelected = orderIndex !== -1;
          const imgFailed = failedImages[topic.id];

          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onToggleTopic(topic.id)}
              aria-pressed={isSelected}
              className={`group text-left bg-white rounded-2xl border transition-all overflow-hidden flex flex-col focus-visible:outline-2 focus-visible:outline-blue-600 ${
                isSelected
                  ? 'border-blue-600 ring-2 ring-blue-600/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                {imgFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 bg-slate-100 p-4">
                    <ImageOff className="w-6 h-6" />
                    <span className="text-xs font-medium text-slate-500">{topic.title}</span>
                  </div>
                ) : (
                  <img
                    src={topic.imageUrl}
                    alt={topic.title}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [topic.id]: true }))}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                )}
                {isSelected && (
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-sm font-bold text-xs tabular-nums">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900">{topic.title}</h2>
                    {isSelected && (
                      <span className="text-xs font-semibold text-blue-700 whitespace-nowrap">
                        Pick #{orderIndex + 1}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-snug">
                    {topic.subtitle}
                  </p>
                </div>
                <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 truncate">
                  Key words: {topic.necessaryWords.slice(0, 4).join(', ')}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
