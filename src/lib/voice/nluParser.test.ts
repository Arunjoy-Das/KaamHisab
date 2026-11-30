import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import {
  getSpeechErrorMessage,
  getTranslations,
  SAMPLE_VOICE_PHRASES,
} from '@/lib/i18n/translations';
import { normalizeNumbers, parseVoiceUtterance } from '@/lib/voice/nluParser';
import {
  classifySpeechError,
  createSpeechRecognitionSession,
  getBcp47Language,
} from '@/lib/voice/speechService';
import type { Employer, SpeechErrorCode } from '@/types/kaamhisaab';

const TEST_EMPLOYERS: Employer[] = [
  {
    id: 'emp-kalinga-infra',
    name: 'Kalinga Infra Builders',
    siteLocation: 'CDA Sector 9, Cuttack',
    defaultDailyWage: 600,
  },
  {
    id: 'emp-sahoo-sons',
    name: 'Sahoo & Sons Construction',
    siteLocation: 'Patia, Bhubaneswar',
    defaultDailyWage: 650,
  },
  {
    id: 'emp-odisha-metro',
    name: 'Odisha Metro Site-4',
    siteLocation: 'Master Canteen, Bhubaneswar',
    defaultDailyWage: 700,
  },
];

const TODAY = '2026-11-28';
const YESTERDAY = '2026-11-27';

describe('normalizeNumbers', () => {
  it('converts Odia and Devanagari digits to ASCII digits', () => {
    expect(normalizeNumbers('୦୧୨୩୪୫୬୭୮୯')).toBe('0123456789');
    expect(normalizeNumbers('०१२३४५६७८९')).toBe('0123456789');
  });

  it('normalizes Odia, Hindi, and English number words and 1k shorthand', () => {
    expect(normalizeNumbers('ପାଞ୍ଚ ଶହ')).toBe('500');
    expect(normalizeNumbers('पांच सौ')).toBe('500');
    expect(normalizeNumbers('five hundred')).toBe('500');
    expect(normalizeNumbers('ଆଠ')).toBe('8');
    expect(normalizeNumbers('आठ')).toBe('8');
    expect(normalizeNumbers('eight')).toBe('8');
    expect(normalizeNumbers('ହଜାର')).toBe('1000');
    expect(normalizeNumbers('हजार')).toBe('1000');
    expect(normalizeNumbers('1k')).toBe('1000');
    expect(normalizeNumbers('1.5k')).toBe('1500');
  });

  it('does not corrupt English "do" unless followed by a number multiplier or unit', () => {
    expect(normalizeNumbers('What do I owe')).toBe('What do I owe');
    expect(normalizeNumbers('do sau rupaye')).toBe('200 rupaye');
  });
});

describe('parseVoiceUtterance', () => {
  it('parses Odia work log with Odia digits and flags missing dailyWage with suggestion', () => {
    const res = parseVoiceUtterance('ଆଜି ମୁଁ ୮ ଘଣ୍ଟା କାମ କରିଛି।', {
      language: 'or',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });

    expect(res.intent).toBe('log_work');
    expect(res.workRecordDraft?.hoursWorked).toBe(8);
    expect(res.workRecordDraft?.date).toBe(TODAY);
    expect(res.workRecordDraft?.dailyWage).toBeUndefined();
    expect(res.suggestedDailyWage).toBe(600);
    expect(res.missingFields).toContain('dailyWage');
    expect(res.missingFields).not.toContain('date');
    expect(res.needsConfirmation).toBe(true);
    expect(res.workRecordDraft?.confirmed).toBe(false);
    expect(res.followUpQuestion).toBeTruthy();
  });

  it('parses Hindi work log with Devanagari digits and explicit daily wage', () => {
    const res = parseVoiceUtterance(
      'आज मैंने ८ घंटे काम किया है और मेरी मजदूरी ५०० रुपये है।',
      {
        language: 'hi',
        todayIso: TODAY,
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
      },
    );

    expect(res.intent).toBe('log_work');
    expect(res.workRecordDraft?.hoursWorked).toBe(8);
    expect(res.workRecordDraft?.dailyWage).toBe(500);
    expect(res.workRecordDraft?.date).toBe(TODAY);
    expect(res.missingFields).toEqual([]);
    expect(res.needsConfirmation).toBe(true);
  });

  it('parses code-switched Odia-English wage payment', () => {
    const res = parseVoiceUtterance('Aji mora payment 500 rupees hela.', {
      language: 'or',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });

    expect(res.intent).toBe('log_payment');
    expect(res.transactionDraft?.type).toBe('wage_payment');
    expect(res.transactionDraft?.amount).toBe(500);
    expect(res.transactionDraft?.date).toBe(TODAY);
    expect(res.missingFields).toEqual([]);
    expect(res.needsConfirmation).toBe(true);
  });

  it('parses Hinglish overtime log with yesterday date and overtime pay', () => {
    const res = parseVoiceUtterance('Kal 2 ghanta overtime kiya 150 rupaye', {
      language: 'hi',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });

    expect(res.intent).toBe('log_work');
    expect(res.workRecordDraft?.hoursWorked).toBe(0);
    expect(res.workRecordDraft?.overtimeHours).toBe(2);
    expect(res.workRecordDraft?.overtimePay).toBe(150);
    expect(res.workRecordDraft?.date).toBe(YESTERDAY);
    expect(res.missingFields).toEqual([]);
    expect(res.needsConfirmation).toBe(true);
  });

  it('parses Odia overtime log with missing overtimePay and yesterday date', () => {
    const res = parseVoiceUtterance('କାଲି ୨ ଘଣ୍ଟା ଓଭରଟାଇମ୍', {
      language: 'or',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });

    expect(res.intent).toBe('log_work');
    expect(res.workRecordDraft?.overtimeHours).toBe(2);
    expect(res.workRecordDraft?.date).toBe(YESTERDAY);
    expect(res.missingFields).toContain('overtimePay');
    expect(res.needsConfirmation).toBe(true);
  });

  it('parses advance utterances and NEVER invents a missing date', () => {
    const hinglish = parseVoiceUtterance('Advance 1000 liya', {
      language: 'hi',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });

    expect(hinglish.intent).toBe('log_advance');
    expect(hinglish.transactionDraft?.type).toBe('advance');
    expect(hinglish.transactionDraft?.amount).toBe(1000);
    expect(hinglish.transactionDraft?.date).toBeUndefined();
    expect(hinglish.missingFields).toContain('date');
    expect(hinglish.needsConfirmation).toBe(true);
    expect(hinglish.followUpQuestion).toBeTruthy();

    const odia = parseVoiceUtterance('୧୦୦୦ ଟଙ୍କା ଅଗ୍ରୀମ ନେଇଛି', {
      language: 'or',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });

    expect(odia.intent).toBe('log_advance');
    expect(odia.transactionDraft?.amount).toBe(1000);
    expect(odia.transactionDraft?.date).toBeUndefined();
    expect(odia.missingFields).toContain('date');
    expect(odia.needsConfirmation).toBe(true);
  });

  it('parses balance queries across Odia-English, Hindi, and English', () => {
    const phrases = [
      { text: 'Mora hisaab kete?', lang: 'or' as const },
      { text: 'मेरा हिसाब कितना बाकी है?', lang: 'hi' as const },
      { text: 'What is my balance?', lang: 'en' as const },
    ];

    for (const item of phrases) {
      const res = parseVoiceUtterance(item.text, {
        language: item.lang,
        todayIso: TODAY,
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
      });
      expect(res.intent).toBe('query_balance');
      expect(res.needsConfirmation).toBe(false);
      expect(res.missingFields).toEqual([]);
    }
  });

  it('extracts employer by partial name and handles Site-4 without leaking "4" into hours', () => {
    const kalinga = parseVoiceUtterance(
      'Today worked 8 hours at Kalinga for 600 rupees',
      {
        language: 'en',
        todayIso: TODAY,
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
      },
    );
    expect(kalinga.workRecordDraft?.employerId).toBe('emp-kalinga-infra');
    expect(kalinga.workRecordDraft?.employerName).toBe('Kalinga Infra Builders');
    expect(kalinga.workRecordDraft?.hoursWorked).toBe(8);
    expect(kalinga.workRecordDraft?.dailyWage).toBe(600);

    const site4 = parseVoiceUtterance(
      'Aji Odisha Metro Site-4 re 8 ghanta kaam kali, majuri 700 tanka',
      {
        language: 'or',
        todayIso: TODAY,
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
      },
    );
    expect(site4.workRecordDraft?.employerId).toBe('emp-odisha-metro');
    expect(site4.workRecordDraft?.hoursWorked).toBe(8);
    expect(site4.workRecordDraft?.dailyWage).toBe(700);
  });

  it('parses number words inside full utterances (Odia & Hindi)', () => {
    const odiaWords = parseVoiceUtterance(
      'ଆଜି ଆଠ ଘଣ୍ଟା କାମ କରିଛି ମଜୁରି ପାଞ୍ଚ ଶହ ଟଙ୍କା',
      {
        language: 'or',
        todayIso: TODAY,
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
      },
    );
    expect(odiaWords.intent).toBe('log_work');
    expect(odiaWords.workRecordDraft?.hoursWorked).toBe(8);
    expect(odiaWords.workRecordDraft?.dailyWage).toBe(500);
    expect(odiaWords.missingFields).toEqual([]);

    const hindiWords = parseVoiceUtterance(
      'आज हजार रुपये एडवांस लिया',
      {
        language: 'hi',
        todayIso: TODAY,
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
      },
    );
    expect(hindiWords.intent).toBe('log_advance');
    expect(hindiWords.transactionDraft?.amount).toBe(1000);
    expect(hindiWords.transactionDraft?.date).toBe(TODAY);
  });

  it('returns low confidence and ambiguousReason for noisy or empty utterances', () => {
    const emptyRes = parseVoiceUtterance('   ', {
      language: 'or',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });
    expect(emptyRes.intent).toBe('unknown');
    expect(emptyRes.confidence).toBeLessThan(0.5);
    expect(emptyRes.ambiguousReason).toBeTruthy();

    const garbledRes = parseVoiceUtterance('hmm blah noise test', {
      language: 'en',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });
    expect(garbledRes.intent).toBe('unknown');
    expect(garbledRes.confidence).toBeLessThan(0.5);
    expect(garbledRes.ambiguousReason).toBeTruthy();
  });

  it('parses explicit dates including Odia digits and flags future ambiguous dates', () => {
    const odiaDateRes = parseVoiceUtterance('୨୫/୧୧/୨୦୨୬ ୮ ଘଣ୍ଟା କାମ ୬୦୦ ଟଙ୍କା', {
      language: 'or',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });
    expect(odiaDateRes.intent).toBe('log_work');
    expect(odiaDateRes.workRecordDraft?.date).toBe('2026-11-25');
    expect(odiaDateRes.workRecordDraft?.hoursWorked).toBe(8);
    expect(odiaDateRes.workRecordDraft?.dailyWage).toBe(600);

    const tomorrowRes = parseVoiceUtterance('Tomorrow 8 hours work', {
      language: 'en',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });
    expect(tomorrowRes.workRecordDraft?.date).toBeUndefined();
    expect(tomorrowRes.missingFields).toContain('date');
    expect(tomorrowRes.ambiguousReason).toBeTruthy();
  });

  it('parses combined work + overtime, advance recovery, adjustment, and missing hours/wage', () => {
    const combined = parseVoiceUtterance(
      'Aji 8 ghanta kaam aur 2 ghanta overtime, majuri 600',
      {
        language: 'hi',
        todayIso: TODAY,
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
      },
    );
    expect(combined.intent).toBe('log_work');
    expect(combined.workRecordDraft?.hoursWorked).toBe(8);
    expect(combined.workRecordDraft?.overtimeHours).toBe(2);
    expect(combined.workRecordDraft?.dailyWage).toBe(600);
    expect(combined.workRecordDraft?.overtimePay).toBe(200);
    expect(combined.missingFields).toEqual([]);

    const recovery = parseVoiceUtterance('ଆଜି ୫୦୦ ଟଙ୍କା ଅଗ୍ରୀମ କଟା ହେଲା', {
      language: 'or',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });
    expect(recovery.intent).toBe('log_advance');
    expect(recovery.transactionDraft?.type).toBe('advance_recovery');
    expect(recovery.transactionDraft?.amount).toBe(500);
    expect(recovery.transactionDraft?.date).toBe(TODAY);

    const adjustment = parseVoiceUtterance('Today bonus adjustment 200 rupees', {
      language: 'en',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });
    expect(adjustment.intent).toBe('log_adjustment');
    expect(adjustment.transactionDraft?.type).toBe('adjustment');
    expect(adjustment.transactionDraft?.amount).toBe(200);

    const missingBoth = parseVoiceUtterance('आज काम किया', {
      language: 'hi',
      todayIso: TODAY,
      defaultDailyWage: 600,
      defaultOvertimeRate: 100,
      employers: TEST_EMPLOYERS,
    });
    expect(missingBoth.intent).toBe('log_work');
    expect(missingBoth.missingFields).toContain('hoursWorked');
    expect(missingBoth.missingFields).toContain('dailyWage');
    expect(missingBoth.missingFields).not.toContain('date');
  });
});

describe('speechService & translations helpers', () => {
  it('maps language codes to Indian BCP-47 locales and classifies all speech errors', () => {
    expect(getBcp47Language('or')).toBe('or-IN');
    expect(getBcp47Language('hi')).toBe('hi-IN');
    expect(getBcp47Language('en')).toBe('en-IN');

    expect(classifySpeechError('not-allowed')).toBe('permission-denied');
    expect(classifySpeechError('service-not-allowed')).toBe('service-not-allowed');
    expect(classifySpeechError('language-not-supported')).toBe('language-not-supported');
    expect(classifySpeechError('no-speech')).toBe('no-speech');
    expect(classifySpeechError('audio-capture')).toBe('audio-capture');
    expect(classifySpeechError('network')).toBe('network');
    expect(classifySpeechError('aborted')).toBe('aborted');
    expect(classifySpeechError('something-else')).toBe('unknown');
  });

  it('reports not-supported cleanly when SpeechRecognition is unavailable without faking', () => {
    const onError = vi.fn();
    const onResult = vi.fn();
    const session = createSpeechRecognitionSession({
      language: 'or',
      onResult,
      onError,
    });

    const started = session.start();
    expect(started).toBe(false);
    expect(onError).toHaveBeenCalledWith(
      'not-supported',
      expect.stringContaining('not supported'),
    );
    expect(onResult).not.toHaveBeenCalled();
  });

  it('provides complete translations, error messages, and sample phrases for or, hi, and en', () => {
    const errorCodes: SpeechErrorCode[] = [
      'permission-denied',
      'not-supported',
      'language-not-supported',
      'no-speech',
      'audio-capture',
      'network',
      'aborted',
      'service-not-allowed',
      'unknown',
    ];

    for (const lang of ['or', 'hi', 'en'] as const) {
      const dict = getTranslations(lang);
      expect(dict.nav.dashboard).toBeTruthy();
      expect(dict.financial.outstandingBalance).toBeTruthy();
      expect(dict.errors.manualEditHint).toBeTruthy();
      for (const code of errorCodes) {
        expect(getSpeechErrorMessage(lang, code)).toBeTruthy();
      }
      expect(SAMPLE_VOICE_PHRASES[lang].length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('useVoiceAssistant hook safety & fallback lifecycle', () => {
  it('handles unsupported mic cleanly and enforces missing-field confirmation before saving', async () => {
    const onSave = vi.fn();
    const { result } = renderHook(() =>
      useVoiceAssistant({
        language: 'or',
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
        todayIso: TODAY,
      }),
    );

    act(() => {
      const started = result.current.startListening();
      expect(started).toBe(false);
    });
    expect(result.current.status).toBe('error');
    expect(result.current.errorCode).toBe('not-supported');
    expect(result.current.errorMessage).toBeTruthy();

    // Parse phrase missing a date -> must NOT save until date is supplied
    act(() => {
      result.current.submitTextTranscript('Advance 1000 liya');
    });
    expect(result.current.status).toBe('confirming');
    expect(result.current.missingFields).toContain('date');

    let saved = true;
    await act(async () => {
      saved = await result.current.confirmDraft(onSave);
    });
    expect(saved).toBe(false);
    expect(onSave).not.toHaveBeenCalled();

    // Fill missing date -> now confirmDraft succeeds with confirmed: true
    act(() => {
      result.current.updateDraftField('date', TODAY);
    });
    expect(result.current.missingFields).toEqual([]);

    await act(async () => {
      saved = await result.current.confirmDraft(onSave);
    });
    expect(saved).toBe(true);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        intent: 'log_advance',
        transaction: expect.objectContaining({
          type: 'advance',
          amount: 1000,
          date: TODAY,
          confirmed: true,
          source: 'voice',
        }),
      }),
    );
    expect(result.current.status).toBe('idle');
    expect(result.current.parseResult).toBeNull();
  });

  it('supports editing transcript and re-parsing without silently saving', () => {
    const { result } = renderHook(() =>
      useVoiceAssistant({
        language: 'hi',
        defaultDailyWage: 600,
        defaultOvertimeRate: 100,
        employers: TEST_EMPLOYERS,
        todayIso: TODAY,
      }),
    );

    act(() => {
      result.current.submitTextTranscript('आज मैंने ८ घंटे काम किया');
    });
    expect(result.current.missingFields).toContain('dailyWage');

    act(() => {
      result.current.setEditableTranscript(
        'आज मैंने ८ घंटे काम किया है और मेरी मजदूरी ५०० रुपये है।',
      );
      result.current.submitTextTranscript(
        'आज मैंने ८ घंटे काम किया है और मेरी मजदूरी ५०० रुपये है।',
      );
    });

    expect(result.current.missingFields).toEqual([]);
    expect(result.current.parseResult?.workRecordDraft?.dailyWage).toBe(500);
    expect(result.current.status).toBe('confirming');
  });
});
