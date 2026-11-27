export interface PiiMatch {
  category: 'name' | 'school' | 'phone' | 'address' | 'email';
  label: string;
}

export interface PiiCheckResult {
  hasPii: boolean;
  matches: PiiMatch[];
}

const PII_RULES: Array<{
  category: PiiMatch['category'];
  label: string;
  patterns: RegExp[];
}> = [
  {
    category: 'name',
    label: 'Personal name phrase (e.g., "My name is ...")',
    patterns: [
      /\bmy\s+name\s+is\s+[a-z가-힣]{2,}/i,
      /\bi\s+am\s+called\s+[a-z가-힣]{2,}/i,
      /(내\s*이름은|제\s*이름은)\s*[가-힣a-z]{2,}/i,
    ],
  },
  {
    category: 'school',
    label: 'School name (e.g., "... Middle School")',
    patterns: [
      /\b[a-z]+\s+(elementary|middle|high)\s+school\b/i,
      /[가-힣]{1,10}(초등학교|중학교|고등학교)/,
    ],
  },
  {
    category: 'phone',
    label: 'Phone number',
    patterns: [
      /\b01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}\b/,
      /\b\d{3}[-.\s]\d{3,4}[-.\s]\d{4}\b/,
      /\bmy\s+(phone|cell|number)\s+is\b/i,
    ],
  },
  {
    category: 'address',
    label: 'Home address',
    patterns: [
      /\b\d{1,5}\s+[a-z]+\s+(street|st|avenue|ave|road|rd|drive|dr|lane|ln)\b/i,
      /\bmy\s+address\s+is\b/i,
      /\bi\s+live\s+at\s+\d+/i,
      /[가-힣]{1,8}(시|구|동|로|길)\s*\d+/,
    ],
  },
  {
    category: 'email',
    label: 'Email address',
    patterns: [/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i],
  },
];

export function detectPii(text: string): PiiCheckResult {
  const normalized = text.trim();
  if (!normalized) {
    return { hasPii: false, matches: [] };
  }

  const matches: PiiMatch[] = [];
  for (const rule of PII_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(normalized))) {
      matches.push({ category: rule.category, label: rule.label });
    }
  }

  return {
    hasPii: matches.length > 0,
    matches,
  };
}
