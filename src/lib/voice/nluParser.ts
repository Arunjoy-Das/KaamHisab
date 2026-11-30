import { formatTemplate, getTranslations } from '@/lib/i18n/translations';
import type {
  Employer,
  FinancialTransaction,
  LanguageCode,
  VoiceIntent,
  VoiceParseResult,
  WorkRecord,
} from '@/types/kaamhisaab';

export interface VoiceParseContext {
  language: LanguageCode;
  todayIso: string;
  defaultDailyWage: number;
  defaultOvertimeRate: number;
  employers: Employer[];
}

const ODIA_DIGITS = '୦୧୨୩୪୫୬୭୮୯';
const DEVANAGARI_DIGITS = '०१२३४५६७८९';

const UNIT_WORDS: Record<string, number> = {
  // English
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  // Odia script
  'ଶୂନ୍ୟ': 0,
  'ଶୂନ': 0,
  'ଏକ': 1,
  'ଗୋଟେ': 1,
  'ଗୋଟିଏ': 1,
  'ଦୁଇ': 2,
  'ଦୁଇଟା': 2,
  'ଦୁଇଟି': 2,
  'ତିନି': 3,
  'ତିନିଟା': 3,
  'ତିନିଟି': 3,
  'ଚାରି': 4,
  'ଚାରିଟା': 4,
  'ପାଞ୍ଚ': 5,
  'ପାଞ୍ଚଟା': 5,
  'ଛଅ': 6,
  'ଛଅଟା': 6,
  'ସାତ': 7,
  'ସାତଟା': 7,
  'ଆଠ': 8,
  'ଆଠଟା': 8,
  'ନଅ': 9,
  'ଦଶ': 10,
  'ଏଗାର': 11,
  'ବାର': 12,
  'ତେର': 13,
  'ଚଉଦ': 14,
  'ପନ୍ଦର': 15,
  'ଷୋହଳ': 16,
  'ସତର': 17,
  'ଅଠର': 18,
  'ଉଣେଇଶ': 19,
  'କୋଡ଼ିଏ': 20,
  'ତିରିଶ': 30,
  'ଚାଳିଶ': 40,
  'ପଚାଶ': 50,
  'ଷାଠିଏ': 60,
  'ସତୁରୀ': 70,
  'ଅଶୀ': 80,
  'ନବେ': 90,
  // Hindi script
  'शून्य': 0,
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पांच': 5,
  'पाँच': 5,
  'छह': 6,
  'छः': 6,
  'छे': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  'ग्यारह': 11,
  'बारह': 12,
  'तेरह': 13,
  'चौदह': 14,
  'पंद्रह': 15,
  'पन्द्रह': 15,
  'सोलह': 16,
  'सत्रह': 17,
  'अठारह': 18,
  'उन्नीस': 19,
  'बीस': 20,
  'पच्चीस': 25,
  'तीस': 30,
  'चालीस': 40,
  'पचास': 50,
  'साठ': 60,
  'सत्तर': 70,
  'अस्सी': 80,
  'नब्बे': 90,
  // Romanized Odia / Hindi
  ek: 1,
  gote: 1,
  gotie: 1,
  dui: 2,
  tini: 3,
  teen: 3,
  chari: 4,
  char: 4,
  pancha: 5,
  panch: 5,
  paanch: 5,
  chha: 6,
  chhah: 6,
  che: 6,
  saat: 7,
  sata: 7,
  atha: 8,
  aath: 8,
  naa: 9,
  nau: 9,
  dasha: 10,
  das: 10,
  bara: 12,
  barah: 12,
  pandara: 15,
  pandrah: 15,
  bees: 20,
  kodiye: 20,
  pachas: 50,
  pachash: 50,
  dedh: 1.5,
  'डेढ़': 1.5,
  dhai: 2.5,
  'ढाई': 2.5,
};

const MULTIPLIER_WORDS: Record<string, number> = {
  hundred: 100,
  'ଶହ': 100,
  'ସହ': 100,
  'ଶହେ': 100,
  'सौ': 100,
  sau: 100,
  shaha: 100,
  saha: 100,
  thousand: 1000,
  'ହଜାର': 1000,
  'ହଜାରେ': 1000,
  'हजार': 1000,
  'हज़ार': 1000,
  hajar: 1000,
  hazaar: 1000,
  hajaar: 1000,
};

const CONTEXTUAL_TWO_FOLLOWERS = new Set([
  'sau',
  'hajar',
  'hazaar',
  'hajaar',
  'thousand',
  'hundred',
  'ghanta',
  'ghante',
  'hour',
  'hours',
  'hr',
  'hrs',
  'rupees',
  'rupaye',
  'rs',
  'tanka',
]);

const EMPLOYER_TRANSLITERATIONS: Array<[RegExp, string]> = [
  [/କଳିଙ୍ଗ/g, 'kalinga'],
  [/कलिंग/g, 'kalinga'],
  [/ସାହୁ/g, 'sahoo'],
  [/साहू/g, 'sahoo'],
  [/ମେଟ୍ରୋ/g, 'metro'],
  [/मेट्रो/g, 'metro'],
  [/ଓଡ଼ିଶା/g, 'odisha'],
  [/ओडिशा/g, 'odisha'],
  [/ସାଇଟ୍/g, 'site'],
  [/साइट/g, 'site'],
  [/ପଟିଆ/g, 'patia'],
  [/पटिया/g, 'patia'],
  [/କଟକ/g, 'cuttack'],
  [/कटक/g, 'cuttack'],
  [/ଭୁବନେଶ୍ୱର/g, 'bhubaneswar'],
  [/भुवनेश्वर/g, 'bhubaneswar'],
];

const GENERIC_EMPLOYER_WORDS = new Set([
  'builders',
  'builder',
  'construction',
  'constructions',
  'infra',
  'sons',
  'and',
  'pvt',
  'ltd',
  'private',
  'limited',
  'site',
  'work',
  'company',
  'contractors',
  'contractor',
  'the',
]);

const MONTH_NAMES: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

export function normalizeDigits(input: string): string {
  let out = '';
  for (const ch of input) {
    const odiaIdx = ODIA_DIGITS.indexOf(ch);
    if (odiaIdx !== -1) {
      out += String(odiaIdx);
      continue;
    }
    const devIdx = DEVANAGARI_DIGITS.indexOf(ch);
    if (devIdx !== -1) {
      out += String(devIdx);
      continue;
    }
    out += ch;
  }
  return out;
}

/**
 * Normalizes Odia/Devanagari digits, `1k` shorthand, and multilingual number words
 * (e.g. `ପାଞ୍ଚ ଶହ`, `पांच सौ`, `five hundred`, `ଆଠ`, `आठ`, `eight`, `ହଜାର`, `हजार`).
 */
export function normalizeNumbers(raw: string): string {
  let text = normalizeDigits(raw);
  // Remove grouping commas inside numbers (e.g. 1,500 -> 1500)
  text = text.replace(/(\d),(\d{2,3})\b/g, '$1$2');
  // Normalize 1k, 1.5k -> 1000, 1500
  text = text.replace(/(^|[^\p{L}\d])(\d+(?:\.\d+)?)\s*k(?=$|[^\p{L}\d])/giu, (_m, prefix, numStr) => {
    const val = Math.round(Number(numStr) * 1000);
    return `${prefix}${val}`;
  });

  // Tokenize into words/numbers and separators (whitespace/punctuation)
  const parts = text.split(/([\s,।.?!;:()₹/-]+)/u).filter((p) => p.length > 0);

  const isSeparator = (tok: string): boolean => /^[\s,।.?!;:()₹/-]+$/u.test(tok);
  const nextWordToken = (startIdx: number): string | undefined => {
    for (let j = startIdx + 1; j < parts.length; j += 1) {
      if (!isSeparator(parts[j])) {
        return parts[j].toLowerCase();
      }
    }
    return undefined;
  };

  const getNumericToken = (tok: string, idx: number): { kind: 'num' | 'mult'; value: number } | null => {
    const lower = tok.toLowerCase();
    if (/^\d+(?:\.\d+)?$/.test(lower)) {
      return { kind: 'num', value: Number(lower) };
    }
    if (lower === 'do') {
      const next = nextWordToken(idx);
      if (next && CONTEXTUAL_TWO_FOLLOWERS.has(next)) {
        return { kind: 'num', value: 2 };
      }
      return null;
    }
    if (lower in UNIT_WORDS) {
      return { kind: 'num', value: UNIT_WORDS[lower] };
    }
    if (lower in MULTIPLIER_WORDS) {
      return { kind: 'mult', value: MULTIPLIER_WORDS[lower] };
    }
    return null;
  };

  const output: string[] = [];
  let i = 0;

  while (i < parts.length) {
    const first = getNumericToken(parts[i], i);
    if (!first) {
      output.push(parts[i]);
      i += 1;
      continue;
    }

    // Accumulate contiguous number tokens separated only by spaces
    let total = 0;
    let current = 0;
    let hasValue = false;
    let lastWasDigitLiteral = false;
    let j = i;

    while (j < parts.length) {
      if (j > i) {
        if (!/^\s+$/u.test(parts[j])) {
          break;
        }
        if (j + 1 >= parts.length) {
          break;
        }
        const nextParsed = getNumericToken(parts[j + 1], j + 1);
        if (!nextParsed) {
          break;
        }
        j += 1;
      }

      const parsed = getNumericToken(parts[j], j);
      if (!parsed) break;
      const isDigitLiteral = /^\d+(?:\.\d+)?$/.test(parts[j]);

      if (parsed.kind === 'num') {
        const shouldBreak =
          hasValue &&
          (isDigitLiteral ||
            lastWasDigitLiteral ||
            (current === 0 && total === 0) ||
            (current > 0 && current < 20) ||
            parsed.value >= 100 ||
            (current > 0 && current % 10 !== 0 && current < 100));
        if (shouldBreak) {
          // Unrelated numbers in sequence (e.g. "2026 8") shouldn't sum; step back before space
          if (j > i) {
            j -= 1;
          }
          break;
        }
        current += parsed.value;
        hasValue = true;
        lastWasDigitLiteral = isDigitLiteral;
      } else {
        const base = current > 0 ? current : 1;
        if (parsed.value === 1000) {
          total += base * 1000;
          current = 0;
        } else {
          current = base * parsed.value;
        }
        hasValue = true;
        lastWasDigitLiteral = false;
      }
      j += 1;
    }

    // If it's a single standalone numeric digit token (not combined with words/multipliers), preserve exact digits (e.g. leading zeros)
    if (j === i + 1 && /^\d+(?:\.\d+)?$/.test(parts[i])) {
      output.push(parts[i]);
    } else {
      const finalValue = total + current;
      output.push(String(finalValue));
    }
    i = j;
  }

  return output.join('');
}

function addDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utc = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + deltaDays));
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const day = String(utc.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface ExtractedDateResult {
  date?: string;
  matchedSpan?: string;
  isFutureAmbiguous?: boolean;
}

function extractDate(normalized: string, todayIso: string): ExtractedDateResult {
  // 1. Explicit YYYY-MM-DD
  const isoMatch = normalized.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    const month = Number(m);
    const day = Number(d);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { date: `${y}-${m}-${d}`, matchedSpan: isoMatch[0] };
    }
  }

  // 2. DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = normalized.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    let year = Number(dmyMatch[3]);
    if (year < 100) year += 2000;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return {
        date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        matchedSpan: dmyMatch[0],
      };
    }
  }

  // 3. DD Month or Month DD
  const currentYear = Number(todayIso.slice(0, 4)) || new Date().getFullYear();
  const ddMonMatch = normalized.match(/\b(\d{1,2})\s+([a-z]{3,9})\b/i);
  if (ddMonMatch) {
    const day = Number(ddMonMatch[1]);
    const mon = MONTH_NAMES[ddMonMatch[2].toLowerCase()];
    if (mon && day >= 1 && day <= 31) {
      return {
        date: `${currentYear}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        matchedSpan: ddMonMatch[0],
      };
    }
  }
  const monDdMatch = normalized.match(/\b([a-z]{3,9})\s+(\d{1,2})\b/i);
  if (monDdMatch) {
    const mon = MONTH_NAMES[monDdMatch[1].toLowerCase()];
    const day = Number(monDdMatch[2]);
    if (mon && day >= 1 && day <= 31) {
      return {
        date: `${currentYear}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        matchedSpan: monDdMatch[0],
      };
    }
  }

  // Guard explicit tomorrow / future expressions
  if (/ଆସନ୍ତାକାଲି|\btomorrow\b/i.test(normalized)) {
    return { isFutureAmbiguous: true };
  }

  // 4. Today
  if (
    /(?:^|[^\p{L}])(ଆଜିର|ଆଜି|आज|today's|todays|today|aaji|aji|aaj)(?=$|[^\p{L}])/iu.test(
      normalized,
    )
  ) {
    return { date: todayIso };
  }

  // 5. Yesterday
  if (
    /(?:^|[^\p{L}])(ଗତକାଲି|କାଲିର|କାଲି|कल|yesterday|gatakali|kali|kal)(?=$|[^\p{L}])/iu.test(
      normalized,
    )
  ) {
    return { date: addDaysIso(todayIso, -1) };
  }

  // 6. Day before yesterday in Odia
  if (/(?:^|[^\p{L}])(ପଅରଦିନ)(?=$|[^\p{L}])/u.test(normalized)) {
    return { date: addDaysIso(todayIso, -2) };
  }

  return {};
}

function extractEmployer(
  normalized: string,
  employers: Employer[],
): { employer?: Employer; ambiguous: boolean; matchedToken?: string } {
  if (employers.length === 0) {
    return { employer: undefined, ambiguous: false };
  }

  let searchable = normalized.toLowerCase();
  for (const [pattern, replacement] of EMPLOYER_TRANSLITERATIONS) {
    searchable = searchable.replace(pattern, ` ${replacement} `);
  }

  const scored: Array<{ employer: Employer; score: number; matchedToken: string }> = [];

  for (const emp of employers) {
    const fullName = emp.name.toLowerCase();
    if (searchable.includes(fullName)) {
      scored.push({ employer: emp, score: 100, matchedToken: emp.name });
      continue;
    }

    // Check site-N style token if present
    const siteTagMatch = fullName.match(/site[-\s]?(\d+)/i);
    if (siteTagMatch) {
      const siteRegex = new RegExp(`site[-\\s]?${siteTagMatch[1]}\\b`, 'i');
      if (siteRegex.test(searchable)) {
        scored.push({ employer: emp, score: 60, matchedToken: siteTagMatch[0] });
        continue;
      }
    }

    const nameTokens = fullName
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3 && !GENERIC_EMPLOYER_WORDS.has(t));

    const locationTokens = (emp.siteLocation ?? '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4 && !GENERIC_EMPLOYER_WORDS.has(t));

    let bestScore = 0;
    let bestToken = '';

    for (const token of nameTokens) {
      const tokenRegex = new RegExp(`\\b${token}\\b`, 'i');
      if (tokenRegex.test(searchable)) {
        bestScore += 20;
        if (!bestToken) bestToken = token;
      }
    }

    for (const token of locationTokens) {
      const tokenRegex = new RegExp(`\\b${token}\\b`, 'i');
      if (tokenRegex.test(searchable)) {
        bestScore += 10;
        if (!bestToken) bestToken = token;
      }
    }

    if (bestScore > 0) {
      scored.push({ employer: emp, score: bestScore, matchedToken: bestToken });
    }
  }

  if (scored.length === 0) {
    return { employer: undefined, ambiguous: false };
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 1 && scored[0].score === scored[1].score) {
    return { employer: undefined, ambiguous: true };
  }

  return {
    employer: scored[0].employer,
    ambiguous: false,
    matchedToken: scored[0].matchedToken,
  };
}

interface ExtractedNumbers {
  hoursWorked?: number;
  overtimeHours?: number;
  dailyWage?: number;
  overtimePay?: number;
  amount?: number;
  untaggedNumbers: number[];
  hasFullDayPhrase: boolean;
}

const HOUR_AFTER_REGEX =
  /^\s*(?:ଘଣ୍ଟା|ଘଣ୍ଟେ|घंटे|घंटा|घण्टे|घण्टा|hours|hour|hrs|hr|ghanta|ghante|ghantaa)(?=$|[^\p{L}])/iu;
const HOUR_BEFORE_REGEX =
  /(?:^|[^\p{L}])(?:ଘଣ୍ଟା|ଘଣ୍ଟେ|घंटे|घंटा|घण्टे|घण्टा|hours|hour|hrs|hr|ghanta|ghante|ghantaa)\s*[:=-]?\s*$/iu;
const OVERTIME_NEAR_REGEX =
  /(?:^|[^\p{L}])(ଓଭରଟାଇମ୍|ଓଭର\s*ଟାଇମ୍|ओवरटाइम|ओवर\s*टाइम|overtime|ot)(?=$|[^\p{L}])/iu;
const CURRENCY_AFTER_REGEX =
  /^\s*(?:₹|\b(?:rs|inr|rupees|rupee|rupaye|rupaya|tanka|paisa|paise|wage|majduri|majuri|rate|dihadi|hajira)\b|ଟଙ୍କା|ମଜୁରି|ଦରମା|रुपये|रुपए|रुपया|मजदूरी|दिहाड़ी)/iu;
const CURRENCY_BEFORE_REGEX =
  /(?:₹|\b(?:rs\.?|inr|rupees?|rupaye|rupaya|tanka|wage|daily\s*wage|majduri|majuri|rate|dihadi|hajira|payment|advance|paid)\b|ଟଙ୍କା|ମଜୁରି|ଦରମା|ଅଗ୍ରୀମ|ପେମେଣ୍ଟ|रुपये|रुपए|रुपया|मजदूरी|दिहाड़ी|अग्रिम|एडवांस|भुगतान|पेमेंट)\s*[:=-]?\s*$/iu;
const WAGE_WORD_REGEX =
  /(?:\b(?:wage|daily\s*wage|majduri|majuri|rate|dihadi|hajira)\b|ମଜୁରି|ଦୈନିକ|मजदूरी|दिहाड़ी)/iu;

function extractNumbersByClause(
  normalized: string,
  matchedDateSpan?: string,
  matchedEmployerToken?: string,
): ExtractedNumbers {
  let cleaned = normalized;
  if (matchedDateSpan) {
    cleaned = cleaned.replace(matchedDateSpan, ' ');
  }
  if (matchedEmployerToken) {
    cleaned = cleaned.replace(new RegExp(`site[-\\s]?\\d+`, 'gi'), ' ');
  } else {
    // Still strip Site-4 pattern if present
    cleaned = cleaned.replace(/\bsite[-\s]+\d+\b/gi, ' ');
  }

  const hasFullDayPhrase =
    /(?:ସାରା\s*ଦିନ|ପୁରା\s*ଦିନ|पूरा\s*दिन|\bfull\s*day\b|\bpura\s*din\b)/iu.test(cleaned);

  const clauses = cleaned
    .split(/(?:[,;।]+|\s+(?:and|aur|or|ଏବଂ|ଓ|ଆଉ|और)\s+)/iu)
    .map((c) => c.trim())
    .filter(Boolean);

  let hoursWorked: number | undefined;
  let overtimeHours: number | undefined;
  let dailyWage: number | undefined;
  let overtimePay: number | undefined;
  let amount: number | undefined;
  const untaggedNumbers: number[] = [];

  for (const clause of clauses) {
    const clauseHasOvertime = OVERTIME_NEAR_REGEX.test(clause);
    const clauseHasWageWord = WAGE_WORD_REGEX.test(clause);
    const matches = Array.from(clause.matchAll(/\b(\d+(?:\.\d+)?)\b/g));

    for (const match of matches) {
      const val = Number(match[1]);
      if (!Number.isFinite(val)) continue;
      const idx = match.index ?? 0;
      const afterShort = clause.slice(idx + match[0].length, idx + match[0].length + 20);
      const beforeShort = clause.slice(Math.max(0, idx - 20), idx);

      const isHour = HOUR_AFTER_REGEX.test(afterShort) || HOUR_BEFORE_REGEX.test(beforeShort);
      const isMoney =
        CURRENCY_AFTER_REGEX.test(afterShort) ||
        CURRENCY_BEFORE_REGEX.test(beforeShort) ||
        (clauseHasWageWord && !isHour);

      if (isHour) {
        const localOvertime =
          OVERTIME_NEAR_REGEX.test(afterShort) ||
          OVERTIME_NEAR_REGEX.test(beforeShort) ||
          clauseHasOvertime;
        if (localOvertime) {
          overtimeHours = (overtimeHours ?? 0) + val;
        } else {
          hoursWorked = (hoursWorked ?? 0) + val;
        }
        continue;
      }

      if (isMoney) {
        if (clauseHasOvertime && !clauseHasWageWord) {
          overtimePay = val;
        } else if (clauseHasWageWord) {
          dailyWage = val;
        } else {
          amount = val;
        }
        continue;
      }

      untaggedNumbers.push(val);
    }
  }

  return {
    hoursWorked,
    overtimeHours,
    dailyWage,
    overtimePay,
    amount,
    untaggedNumbers,
    hasFullDayPhrase,
  };
}

function classifyIntent(normalized: string, numbers: ExtractedNumbers): VoiceIntent {
  const hasBalanceQuery =
    /(?:ହିସାବ|ବାକି\s*କେତେ|କେତେ\s*ବାକି|ରୋଜଗାର\s*କେତେ|हिसाब|बकाया|कितना\s*बाकी|कितने\s*बाकी|बैलेंस|\b(?:hisaab|hisab|balance|outstanding|remaining|owed|how\s*much|kete)\b)/iu.test(
      normalized,
    ) ||
    (/(?:କେତେ|कितना|कितने|\bbaki\b|\bbaaki\b)/iu.test(normalized) &&
      !/(?:ଘଣ୍ଟା|घंटे|घंटा|\b(?:hours|hour|ghanta|ghante|payment|advance|mila|milila)\b)/iu.test(
        normalized,
      ));

  const hasAdvance =
    /(?:ଅଗ୍ରୀମ|ଆଡଭାନ୍ସ|ପେଶଗି|ଉଧାର|ଧାର|अग्रिम|एडवांस|पेशगी|उधार|\b(?:advance|agrim|agrima|peshgi|udhar|udhaar|loan)\b)/iu.test(
      normalized,
    );

  const hasAdjustment =
    /(?:ସଂଶୋଧନ|ବୋନସ|ଭତ୍ତା|समायोजन|बोनस|भत्ता|\b(?:adjustment|bonus|allowance|penalty)\b)/iu.test(
      normalized,
    );

  const hasWork =
    /(?:କାମ|ଘଣ୍ଟା|ଓଭରଟାଇମ୍|ମଜୁରି|ହାଜିରା|काम|घंटे|घंटा|ओवरटाइम|मजदूरी|दिहाड़ी|हाजिरी|\b(?:work|worked|hours|hour|hr|hrs|overtime|ot|kaam|kam|ghanta|ghante|majduri|majuri|shift|duty)\b)/iu.test(
      normalized,
    ) ||
    numbers.hoursWorked !== undefined ||
    numbers.overtimeHours !== undefined ||
    numbers.hasFullDayPhrase;

  const hasPayment =
    /(?:ପେମେଣ୍ଟ|ଟଙ୍କା\s*ମିଳିଲା|ଟଙ୍କା\s*ପାଇଲି|ମିଳିଲା|ମିଳିଛି|ପାଇଲି|ପାଇଛି|ଦରମା|भुगतान|पेमेंट|मिला|मिले|मिली|पाया|वेतन|पैसे\s*मिले|\b(?:payment|paid|received|mila|milila|paili|hela)\b)/iu.test(
      normalized,
    );

  if (hasBalanceQuery && !hasWork && !hasAdvance) {
    return 'query_balance';
  }
  if (hasAdvance) {
    return 'log_advance';
  }
  if (hasAdjustment) {
    return 'log_adjustment';
  }
  if (hasWork) {
    return 'log_work';
  }
  if (hasPayment) {
    return 'log_payment';
  }
  if (hasBalanceQuery) {
    return 'query_balance';
  }
  return 'unknown';
}

function formatDateLabel(date: string | undefined, todayIso: string, lang: LanguageCode): string {
  const t = getTranslations(lang);
  if (!date) return '?';
  if (date === todayIso) return `${t.common.today} (${date})`;
  if (date === addDaysIso(todayIso, -1)) return `${t.common.yesterday} (${date})`;
  return date;
}

/**
 * Parses a multilingual voice/text utterance (Odia, Hindi, English, or code-switched)
 * into a structured, confirmation-required `VoiceParseResult`.
 *
 * Safety guarantees:
 * - Never invents a missing date when none is stated.
 * - Never silently saves financial/work mutations (`needsConfirmation: true`).
 * - Flags missing wages/amounts/dates in `missingFields` with localized follow-up questions.
 */
export function parseVoiceUtterance(
  transcript: string,
  context: VoiceParseContext,
): VoiceParseResult {
  const t = getTranslations(context.language);
  const rawTranscript = transcript.trim();

  if (rawTranscript.length < 2) {
    return {
      intent: 'unknown',
      confidence: 0.1,
      language: context.language,
      rawTranscript: transcript,
      normalizedTranscript: '',
      summary: t.voice.intentLabels.unknown,
      needsConfirmation: false,
      missingFields: [],
      ambiguousReason: t.errors['no-speech'],
      followUpQuestion: t.voice.prompts.askClarification,
    };
  }

  const normalized = normalizeNumbers(rawTranscript);
  const dateInfo = extractDate(normalized, context.todayIso);
  const employerInfo = extractEmployer(normalized, context.employers);
  const numbers = extractNumbersByClause(
    normalized,
    dateInfo.matchedSpan,
    employerInfo.matchedToken,
  );
  const intent = classifyIntent(normalized, numbers);

  if (intent === 'unknown') {
    return {
      intent: 'unknown',
      confidence: 0.25,
      language: context.language,
      rawTranscript,
      normalizedTranscript: normalized,
      summary: t.voice.intentLabels.unknown,
      needsConfirmation: false,
      missingFields: [],
      ambiguousReason: t.voice.prompts.askClarification,
      followUpQuestion: t.voice.prompts.askClarification,
    };
  }

  if (intent === 'query_balance') {
    const queryTopic: VoiceParseResult['queryTopic'] =
      /ଅଗ୍ରୀମ|अग्रिम|advance|agrim/iu.test(normalized)
        ? 'advances'
        : /ରୋଜଗାର|कमाई|earnings|income/iu.test(normalized)
          ? 'earnings'
          : employerInfo.employer
            ? 'employer'
            : 'balance';

    return {
      intent: 'query_balance',
      confidence: 0.92,
      language: context.language,
      rawTranscript,
      normalizedTranscript: normalized,
      summary: employerInfo.employer
        ? `${t.voice.intentLabels.query_balance} (${employerInfo.employer.name})`
        : t.voice.intentLabels.query_balance,
      needsConfirmation: false,
      missingFields: [],
      queryTopic,
      queryEmployerName: employerInfo.employer?.name,
    };
  }

  const missingFields: string[] = [];
  const followUpParts: string[] = [];
  let ambiguousReason: string | undefined;

  if (!dateInfo.date) {
    missingFields.push('date');
    followUpParts.push(t.voice.prompts.askMissingDate);
    if (dateInfo.isFutureAmbiguous) {
      ambiguousReason = t.voice.prompts.askMissingDate;
    }
  }

  if (employerInfo.ambiguous) {
    ambiguousReason = t.voice.prompts.noEmployerMatched;
  }

  if (intent === 'log_work') {
    const hoursWorked =
      numbers.hoursWorked ?? (numbers.hasFullDayPhrase ? 8 : 0);
    const overtimeHours = numbers.overtimeHours ?? 0;
    const isOvertimeOnly = overtimeHours > 0 && hoursWorked === 0;

    let dailyWage = numbers.dailyWage;
    let overtimePay = numbers.overtimePay;

    // Assign untagged/generic currency amounts depending on regular work vs overtime-only
    if (isOvertimeOnly) {
      if (overtimePay === undefined && numbers.amount !== undefined) {
        overtimePay = numbers.amount;
      } else if (overtimePay === undefined && numbers.untaggedNumbers.length > 0) {
        const candidate = numbers.untaggedNumbers.find((n) => n >= 20);
        if (candidate !== undefined) overtimePay = candidate;
      }
      dailyWage = 0;
    } else {
      if (dailyWage === undefined && numbers.amount !== undefined) {
        dailyWage = numbers.amount;
      } else if (dailyWage === undefined && numbers.untaggedNumbers.length > 0) {
        const candidate = numbers.untaggedNumbers.find((n) => n >= 50);
        if (candidate !== undefined) dailyWage = candidate;
      }
      if (overtimeHours > 0 && overtimePay === undefined) {
        overtimePay = Math.round(overtimeHours * context.defaultOvertimeRate);
      }
    }

    if (hoursWorked === 0 && overtimeHours === 0) {
      missingFields.push('hoursWorked');
      followUpParts.push(t.voice.prompts.askMissingHours);
    }

    let suggestedDailyWage: number | undefined;
    if (!isOvertimeOnly && dailyWage === undefined) {
      suggestedDailyWage =
        employerInfo.employer?.defaultDailyWage ?? context.defaultDailyWage;
      missingFields.push('dailyWage');
      followUpParts.push(
        formatTemplate(t.voice.prompts.askMissingWage, {
          wage: suggestedDailyWage,
        }),
      );
    }

    if (isOvertimeOnly && overtimePay === undefined) {
      missingFields.push('overtimePay');
      const suggestedOt = Math.round(overtimeHours * context.defaultOvertimeRate);
      followUpParts.push(
        formatTemplate(t.voice.prompts.askMissingOvertimePay, {
          suggested: suggestedOt,
        }),
      );
    }

    if (hoursWorked > 24 || overtimeHours > 24) {
      ambiguousReason = t.voice.prompts.askClarification;
    }

    const draft: Partial<Omit<WorkRecord, 'id' | 'createdAt' | 'updatedAt'>> = {
      date: dateInfo.date,
      employerId: employerInfo.employer?.id,
      employerName: employerInfo.employer?.name,
      hoursWorked,
      dailyWage,
      overtimeHours,
      overtimePay: overtimePay ?? 0,
      confirmed: false,
      source: 'voice',
      rawTranscript,
    };

    const dateText = formatDateLabel(dateInfo.date, context.todayIso, context.language);
    const parts: string[] = [];
    if (hoursWorked > 0) {
      parts.push(`${hoursWorked} ${t.common.hoursShort}`);
      if (dailyWage !== undefined) {
        parts.push(`₹${dailyWage}`);
      }
    }
    if (overtimeHours > 0) {
      parts.push(`${overtimeHours} ${t.common.hoursShort} OT`);
      if (overtimePay !== undefined) {
        parts.push(`₹${overtimePay}`);
      }
    }
    if (employerInfo.employer) {
      parts.push(employerInfo.employer.name);
    }
    parts.push(dateText);

    const prefix = isOvertimeOnly
      ? t.voice.prompts.confirmOvertimePrefix
      : t.voice.prompts.confirmWorkPrefix;
    const summary = `${prefix} ${parts.join(' · ')}`;

    let confidence = 0.9;
    if (missingFields.length > 0) confidence -= 0.15;
    if (ambiguousReason) confidence -= 0.25;
    confidence = Math.max(0.2, Math.min(0.98, Number(confidence.toFixed(2))));

    return {
      intent: 'log_work',
      confidence,
      language: context.language,
      rawTranscript,
      normalizedTranscript: normalized,
      summary,
      needsConfirmation: true,
      missingFields,
      followUpQuestion: followUpParts.length > 0 ? followUpParts.join(' ') : undefined,
      confirmationPrompt: summary,
      ambiguousReason,
      suggestedDailyWage,
      workRecordDraft: draft,
    };
  }

  // Financial transaction intents: log_payment | log_advance | log_adjustment
  let txType: FinancialTransaction['type'] = 'wage_payment';
  let prefix = t.voice.prompts.confirmPaymentPrefix;

  if (intent === 'log_advance') {
    const isRecovery =
      /(?:କଟା|ଫେରସ୍ତ|कटौती|वापस|\b(?:recovery|recover|deduct|deduction|cut|kata|katoti|return|wapas)\b)/iu.test(
        normalized,
      );
    txType = isRecovery ? 'advance_recovery' : 'advance';
    prefix = isRecovery
      ? t.voice.prompts.confirmRecoveryPrefix
      : t.voice.prompts.confirmAdvancePrefix;
  } else if (intent === 'log_adjustment') {
    txType = 'adjustment';
    prefix = t.voice.prompts.confirmAdjustmentPrefix;
  }

  let amount = numbers.amount ?? numbers.dailyWage;
  if (amount === undefined && numbers.untaggedNumbers.length > 0) {
    amount = numbers.untaggedNumbers[0];
  }

  if (amount === undefined || amount <= 0) {
    amount = undefined;
    missingFields.push('amount');
    followUpParts.push(t.voice.prompts.askMissingAmount);
  }

  const draft: Partial<Omit<FinancialTransaction, 'id' | 'createdAt' | 'updatedAt'>> = {
    date: dateInfo.date,
    type: txType,
    amount,
    employerId: employerInfo.employer?.id,
    employerName: employerInfo.employer?.name,
    description: rawTranscript,
    confirmed: false,
    source: 'voice',
    rawTranscript,
  };

  const dateText = formatDateLabel(dateInfo.date, context.todayIso, context.language);
  const summaryParts = [
    amount !== undefined ? `₹${amount}` : '₹?',
    employerInfo.employer?.name,
    dateText,
  ].filter(Boolean);
  const summary = `${prefix} ${summaryParts.join(' · ')}`;

  let confidence = 0.9;
  if (missingFields.length > 0) confidence -= 0.18;
  if (ambiguousReason) confidence -= 0.2;
  confidence = Math.max(0.2, Math.min(0.98, Number(confidence.toFixed(2))));

  return {
    intent,
    confidence,
    language: context.language,
    rawTranscript,
    normalizedTranscript: normalized,
    summary,
    needsConfirmation: true,
    missingFields,
    followUpQuestion: followUpParts.length > 0 ? followUpParts.join(' ') : undefined,
    confirmationPrompt: summary,
    ambiguousReason,
    transactionDraft: draft,
  };
}
