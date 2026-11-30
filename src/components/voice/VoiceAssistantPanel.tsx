import React, { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import {
  useVoiceAssistant,
  type VoiceSavePayload,
} from '@/hooks/useVoiceAssistant';
import {
  formatTemplate,
  SAMPLE_VOICE_PHRASES,
} from '@/lib/i18n/translations';
import { cn, formatINR } from '@/lib/utils';
import type { TransactionType, VoiceIntent } from '@/types/kaamhisaab';

export interface VoiceAssistantPanelProps {
  compact?: boolean;
  onNavigateToManual?: (target: 'work' | 'ledger') => void;
  onExpandWorkspace?: () => void;
}

const WAVEFORM_HEIGHTS = [12, 22, 16, 30, 20, 34, 18, 28, 22, 32, 16, 26, 18, 22, 14];

export function VoiceAssistantPanel({
  compact = false,
  onNavigateToManual,
  onExpandWorkspace,
}: VoiceAssistantPanelProps) {
  const {
    profile,
    employers,
    language,
    t,
    balanceSummary,
    addWorkRecord,
    addTransaction,
  } = useKaamHisaab();

  const voice = useVoiceAssistant({
    language,
    defaultDailyWage: profile?.defaultDailyWage ?? 600,
    defaultOvertimeRate: profile?.defaultOvertimeRatePerHour ?? 100,
    employers,
    balanceSummary,
  });

  const samplePhrases = SAMPLE_VOICE_PHRASES[language] ?? SAMPLE_VOICE_PHRASES.or;
  const missingSet = useMemo(
    () => new Set(voice.missingFields),
    [voice.missingFields],
  );

  const isListening = voice.status === 'listening';
  const isProcessing = voice.status === 'processing';
  const isConfirming = voice.status === 'confirming' && voice.parseResult !== null;
  const isSpeaking = voice.isSpeaking;
  const isErrorState = voice.status === 'error' || !voice.isRecognitionSupported;

  const visualStageState:
    | 'listening'
    | 'processing'
    | 'speaking'
    | 'confirming'
    | 'error'
    | 'idle' = isListening
    ? 'listening'
    : isProcessing
      ? 'processing'
      : isSpeaking
        ? 'speaking'
        : isConfirming
          ? 'confirming'
          : isErrorState
            ? 'error'
            : 'idle';

  const statusBadge = useMemo(() => {
    if (isListening) {
      return { variant: 'destructive' as const, label: t.voice.statusListening };
    }
    if (isProcessing) {
      return { variant: 'default' as const, label: t.voice.statusProcessing };
    }
    if (isSpeaking) {
      return { variant: 'warning' as const, label: t.voice.replayResponse };
    }
    if (isConfirming) {
      return { variant: 'warning' as const, label: t.voice.statusConfirming };
    }
    if (isErrorState) {
      return { variant: 'warning' as const, label: t.voice.statusError };
    }
    return { variant: 'default' as const, label: t.voice.statusIdle };
  }, [
    isConfirming,
    isErrorState,
    isListening,
    isProcessing,
    isSpeaking,
    t.voice.replayResponse,
    t.voice.statusConfirming,
    t.voice.statusError,
    t.voice.statusIdle,
    t.voice.statusListening,
    t.voice.statusProcessing,
  ]);

  const latestAssistantTurn = useMemo(() => {
    for (let i = voice.conversationHistory.length - 1; i >= 0; i -= 1) {
      if (voice.conversationHistory[i].role === 'assistant') {
        return voice.conversationHistory[i];
      }
    }
    return null;
  }, [voice.conversationHistory]);

  const handleMicToggle = () => {
    if (isListening) {
      voice.stopListening();
    } else {
      voice.startListening();
    }
  };

  const handleParseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!voice.editableTranscript.trim()) return;
    voice.submitTextTranscript(voice.editableTranscript);
  };

  const handleSaveDraft = async () => {
    await voice.confirmDraft(async (payload: VoiceSavePayload) => {
      if (payload.workRecord) {
        await addWorkRecord(payload.workRecord);
      } else if (payload.transaction) {
        await addTransaction(payload.transaction);
      }
    });
  };

  const manualTargetForIntent = (intent?: VoiceIntent): 'work' | 'ledger' => {
    if (
      intent === 'log_payment' ||
      intent === 'log_advance' ||
      intent === 'log_adjustment'
    ) {
      return 'ledger';
    }
    return 'work';
  };

  const renderWaveform = () => {
    const isAnimated = isListening || isSpeaking;
    return (
      <div
        aria-hidden="true"
        className="flex items-center justify-center sm:justify-start gap-1.5 h-10 px-1"
      >
        {WAVEFORM_HEIGHTS.map((heightPx, idx) => {
          const barHeight = isAnimated
            ? `${heightPx}px`
            : isProcessing
              ? `${Math.max(10, Math.round(heightPx * 0.55))}px`
              : isConfirming
                ? `${Math.max(8, Math.round(heightPx * 0.45))}px`
                : '6px';

          return (
            <span
              key={idx}
              style={{
                height: barHeight,
                animationDelay: `${idx * 85}ms`,
              }}
              className={cn(
                'w-1.5 rounded-none origin-center transition-all duration-200 ease-[cubic-bezier(0.33,1,0.68,1)]',
                isListening
                  ? cn(
                      'animate-voice-wave',
                      idx % 3 === 0
                        ? 'bg-[#E5240A]'
                        : idx % 3 === 1
                          ? 'bg-[#F6EDE8]'
                          : 'bg-[#EBD1BA]',
                    )
                  : isSpeaking
                    ? cn(
                        'animate-voice-wave',
                        idx % 2 === 0 ? 'bg-[#EBD1BA]' : 'bg-[#E5240A]',
                      )
                    : isProcessing
                      ? 'bg-[#EBD1BA]/80'
                      : isConfirming
                        ? 'bg-[#EBD1BA]/65'
                        : isErrorState
                          ? 'bg-[#E5240A]/45'
                          : 'bg-[#EBD1BA]/30',
              )}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Main Voice Capture + Transcript Card */}
      <Card className="border-[#3B1013]/25 bg-[#F6EDE8] overflow-hidden rounded-none">
        <CardHeader className="border-b border-[#3B1013]/15 bg-[#F2E5DE] pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <CardTitle
                  lang={language}
                  className="font-editorial-display text-[#3B1013] flex items-center gap-2"
                >
                  <Sparkles
                    className="h-4 w-4 text-[#E5240A] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t.voice.title}</span>
                </CardTitle>
                <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
              </div>
              <CardDescription lang={language} className="font-editorial-body text-[#5C4A46]">
                {t.voice.subtitle}
              </CardDescription>
            </div>

            {compact && onExpandWorkspace && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onExpandWorkspace}
              >
                {t.nav.voice}
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-6">
          {/* Cinematic Dark Editorial Mic & Equalizer Stage */}
          <div
            data-voice-state={visualStageState}
            className={cn(
              'relative overflow-hidden rounded-none border border-l-4 bg-[#000000] text-[#F6EDE8] p-5 sm:p-6 transition-colors duration-300 ease-[cubic-bezier(0.33,1,0.68,1)]',
              isListening
                ? 'border-[#E5240A] border-l-[#E5240A]'
                : isSpeaking
                  ? 'border-[#EBD1BA]/50 border-l-[#EBD1BA]'
                  : isConfirming
                    ? 'border-[#EBD1BA]/40 border-l-[#EBD1BA]'
                    : isErrorState
                      ? 'border-[#E5240A]/45 border-l-[#E5240A]'
                      : 'border-[#3B1013] border-l-[#E5240A]',
            )}
          >
            <div className="relative flex flex-col sm:flex-row items-center gap-6">
              {/* Architectural Terracotta Mic Trigger */}
              <div className="relative flex flex-col items-center gap-2.5 shrink-0">
                <div
                  className={cn(
                    'p-1.5 border transition-colors duration-200',
                    isListening
                      ? 'border-[#E5240A] bg-[#3B1013]/70'
                      : isSpeaking
                        ? 'border-[#EBD1BA]/70 bg-[#3B1013]/50'
                        : 'border-[#EBD1BA]/25 bg-[#161110]',
                  )}
                >
                  <button
                    type="button"
                    onClick={handleMicToggle}
                    aria-label={isListening ? t.voice.stopMic : t.voice.startMic}
                    aria-pressed={isListening}
                    className={cn(
                      'relative flex h-20 w-20 sm:h-22 sm:w-22 items-center justify-center rounded-[2px] text-[#F6EDE8] transition-all duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] cursor-pointer',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#000000]',
                      isListening
                        ? 'bg-[#E5240A] hover:bg-[#C41D07] border border-[#F6EDE8] animate-pulse-ring'
                        : isProcessing
                          ? 'bg-[#3B1013] hover:bg-[#4E181C] border border-[#E5240A]'
                          : isConfirming
                            ? 'bg-[#3B1013] hover:bg-[#4E181C] border border-[#EBD1BA]/50'
                            : isErrorState
                              ? 'bg-[#3B1013] hover:bg-[#E5240A] border border-[#E5240A]/70'
                              : 'bg-[#E5240A] hover:bg-[#C41D07] border border-[#F6EDE8]/20',
                    )}
                  >
                    {isListening ? (
                      <MicOff className="h-8 w-8" aria-hidden="true" />
                    ) : isProcessing ? (
                      <Loader2 className="h-8 w-8 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    ) : (
                      <Mic className="h-8 w-8" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <span
                  lang={language}
                  className="font-editorial-label text-[11px] text-[#EBD1BA] text-center"
                >
                  {isListening ? t.voice.stopMic : t.voice.tapToSpeak}
                </span>
              </div>

              {/* Waveform + State Readout + Interim Transcript */}
              <div className="flex-1 w-full space-y-3 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-between gap-3 flex-wrap">
                  {renderWaveform()}

                  {latestAssistantTurn && voice.isSynthesisSupported && (
                    <Button
                      type="button"
                      variant={isSpeaking ? 'destructive' : 'amber'}
                      size="sm"
                      onClick={() =>
                        isSpeaking
                          ? voice.stopVoicePlayback()
                          : voice.speak(latestAssistantTurn.text)
                      }
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="h-4 w-4" aria-hidden="true" />
                          <span>{t.voice.stopSpeaking}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                          <span>{t.voice.replayResponse}</span>
                        </>
                      )}
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 border-t border-[#EBD1BA]/15 pt-2.5">
                  <span
                    className={cn(
                      'inline-block h-2 w-2 rounded-none',
                      isListening
                        ? 'bg-[#E5240A]'
                        : isSpeaking
                          ? 'bg-[#EBD1BA]'
                          : isConfirming
                            ? 'bg-[#EBD1BA]'
                            : isErrorState
                              ? 'bg-[#E5240A]'
                              : 'bg-[#EBD1BA]/50',
                    )}
                    aria-hidden="true"
                  />
                  <span
                    lang={language}
                    className="font-editorial-label text-[11px] text-[#F6EDE8]/90"
                  >
                    {statusBadge.label}
                  </span>
                </div>

                {voice.interimTranscript && (
                  <p
                    aria-live="polite"
                    lang={language}
                    className="rounded-none border border-[#E5240A]/45 bg-[#3B1013]/65 px-3.5 py-2.5 font-editorial-body text-sm italic text-[#F6EDE8]"
                  >
                    {voice.interimTranscript}
                  </p>
                )}

                {!voice.isRecognitionSupported && !voice.errorMessage && (
                  <p
                    lang={language}
                    className="font-editorial-body text-xs sm:text-sm text-[#EBD1BA]"
                  >
                    {t.errors['not-supported']} {t.errors.manualEditHint}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Speech Error Alert with Manual Fallback */}
          {voice.errorMessage && (
            <Alert variant="warning">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <AlertTitle>{t.voice.statusError}</AlertTitle>
              <AlertDescription className="space-y-2.5">
                <p lang={language}>{voice.errorMessage}</p>
                <p lang={language} className="text-xs text-[#5C4A46]">
                  {t.errors.manualEditHint}
                </p>
                {onNavigateToManual && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigateToManual('work')}
                    >
                      <Wrench className="h-4 w-4" aria-hidden="true" />
                      <span>{t.nav.work}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigateToManual('ledger')}
                    >
                      <span>{t.nav.ledger}</span>
                    </Button>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Editable Transcript Form (always accessible) */}
          <form onSubmit={handleParseSubmit} className="space-y-3">
            <Label htmlFor={compact ? 'voice-transcript-compact' : 'voice-transcript-main'}>
              {t.voice.transcriptLabel}
            </Label>
            <textarea
              id={compact ? 'voice-transcript-compact' : 'voice-transcript-main'}
              lang={language}
              rows={compact ? 2 : 3}
              value={voice.editableTranscript}
              onChange={(e) => voice.setEditableTranscript(e.target.value)}
              placeholder={t.voice.transcriptPlaceholder}
              className="w-full rounded-none border border-[#3B1013]/25 bg-[#F6EDE8] px-3.5 py-2.5 font-editorial-body text-base text-[#161110] placeholder:text-[#7D6863] transition-colors focus-visible:outline-none focus-visible:border-[#E5240A] focus-visible:ring-2 focus-visible:ring-[#E5240A]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={!voice.editableTranscript.trim()}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {voice.parseResult
                      ? t.voice.reparseButton
                      : t.voice.parseTextButton}
                  </span>
                </Button>
                {onNavigateToManual && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      onNavigateToManual(
                        manualTargetForIntent(voice.parseResult?.intent),
                      )
                    }
                  >
                    {t.voice.manualFallbackLink}
                  </Button>
                )}
              </div>
            </div>
          </form>

          {/* Sample Phrases */}
          <div className="space-y-2.5 border-t border-[#3B1013]/15 pt-4">
            <p className="font-editorial-label text-[11px] text-[#5C4A46]">
              {t.voice.samplePhrasesTitle}
            </p>
            <div className="flex flex-wrap gap-2">
              {samplePhrases.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  lang={language}
                  onClick={() => {
                    voice.setEditableTranscript(sample.phrase);
                    voice.submitTextTranscript(sample.phrase);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-none border border-[#3B1013]/20 bg-[#F2E5DE] px-3.5 py-2 font-editorial-body text-xs sm:text-sm text-[#161110] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:border-[#3B1013] hover:bg-[#3B1013] hover:text-[#F6EDE8] cursor-pointer group"
                >
                  <span className="rounded-[2px] bg-[#EBD1BA] px-1.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-[0.06em] text-[#3B1013] border border-[#3B1013]/20 group-hover:border-[#EBD1BA]/40">
                    {sample.languageTag}
                  </span>
                  <span>{sample.phrase}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Review & Explicit Confirmation Card */}
      {voice.parseResult && (
        <Card
          className={cn(
            'rounded-none border-2 animate-dialog-in',
            voice.parseResult.needsConfirmation
              ? 'border-[#E5240A] bg-[#F6EDE8]'
              : 'border-[#3B1013] bg-[#F6EDE8]',
          )}
        >
          <CardHeader className="border-b border-[#3B1013]/15 bg-[#F2E5DE] pb-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <CardTitle className="font-editorial-display text-[#3B1013]">
                  {t.voice.reviewCardTitle}
                </CardTitle>
                <Badge
                  variant={
                    voice.parseResult.intent === 'unknown'
                      ? 'destructive'
                      : voice.parseResult.needsConfirmation
                        ? 'warning'
                        : 'success'
                  }
                >
                  {t.voice.intentLabels[voice.parseResult.intent]}
                </Badge>
              </div>
              <span className="font-money text-xs font-bold text-[#3B1013] border border-[#3B1013]/20 bg-[#EBD1BA]/60 px-2 py-0.5">
                {Math.round(voice.parseResult.confidence * 100)}%
              </span>
            </div>
            <CardDescription
              lang={language}
              className="font-editorial-body text-[#161110] font-semibold pt-1.5"
            >
              {voice.parseResult.summary}
            </CardDescription>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 space-y-4">
            {/* Balance Query Readout */}
            {voice.parseResult.intent === 'query_balance' && (
              <Alert variant="info">
                <AlertTitle>{t.financial.outstandingBalance}</AlertTitle>
                <AlertDescription className="space-y-2.5">
                  <p lang={language} className="font-semibold text-[#161110]">
                    {latestAssistantTurn?.text ?? voice.parseResult.summary}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-money text-[#3B1013]">
                    <span>
                      {t.financial.totalEarnings}:{' '}
                      {formatINR(balanceSummary.totalEarnings)}
                    </span>
                    <span>
                      {t.financial.paymentsReceived}:{' '}
                      {formatINR(balanceSummary.confirmedWagePayments)}
                    </span>
                    <span>
                      {t.financial.outstandingBalance}:{' '}
                      {formatINR(balanceSummary.outstandingBalance)}
                    </span>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {/* Missing Fields / Ambiguity Notice */}
            {(voice.missingFields.length > 0 || voice.parseResult.ambiguousReason) && (
              <Alert variant="warning">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                <AlertTitle>{t.voice.missingFieldsNotice}</AlertTitle>
                <AlertDescription className="space-y-2">
                  {voice.parseResult.followUpQuestion && (
                    <p lang={language}>{voice.parseResult.followUpQuestion}</p>
                  )}
                  {voice.parseResult.ambiguousReason && (
                    <p lang={language} className="text-xs text-[#5C4A46]">
                      {voice.parseResult.ambiguousReason}
                    </p>
                  )}
                  {voice.missingFields.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {voice.missingFields.map((field) => (
                        <Badge key={field} variant="warning">
                          {t.voice.fieldLabels[
                            field as keyof typeof t.voice.fieldLabels
                          ] ?? field}
                        </Badge>
                      ))}
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {/* Suggested Default Wage Helper (explicit user click required) */}
            {voice.parseResult.intent === 'log_work' &&
              voice.parseResult.suggestedDailyWage &&
              missingSet.has('dailyWage') && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#E5240A]/40 bg-[#EBD1BA]/65 px-4 py-3">
                  <span
                    lang={language}
                    className="font-editorial-body text-sm font-medium text-[#3B1013]"
                  >
                    {formatTemplate(t.voice.suggestedWageHint, {
                      amount: voice.parseResult.suggestedDailyWage,
                    })}
                  </span>
                  <Button
                    type="button"
                    variant="amber"
                    size="sm"
                    onClick={() =>
                      voice.updateDraftField(
                        'dailyWage',
                        voice.parseResult?.suggestedDailyWage,
                      )
                    }
                  >
                    {formatTemplate(t.voice.useSuggestedWage, {
                      amount: voice.parseResult.suggestedDailyWage,
                    })}
                  </Button>
                </div>
              )}

            {/* Work Record Draft Fields */}
            {voice.parseResult.intent === 'log_work' &&
              voice.parseResult.workRecordDraft && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="voice-work-date" required>
                      {t.common.date}
                    </Label>
                    <Input
                      id="voice-work-date"
                      type="date"
                      error={missingSet.has('date')}
                      className={cn(
                        missingSet.has('date') &&
                          'bg-[#EBD1BA]/35 border-[#E5240A]',
                      )}
                      value={voice.parseResult.workRecordDraft.date ?? ''}
                      onChange={(e) =>
                        voice.updateDraftField('date', e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="voice-work-employer">
                      {t.common.employer}
                    </Label>
                    <Select
                      id="voice-work-employer"
                      value={voice.parseResult.workRecordDraft.employerId ?? ''}
                      onValueChange={(val) =>
                        voice.updateDraftField('employerId', val)
                      }
                    >
                      <option value="">{t.common.selectEmployer}</option>
                      {employers.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="voice-work-hours" required>
                      {t.financial.hoursWorked}
                    </Label>
                    <Input
                      id="voice-work-hours"
                      type="number"
                      min={0}
                      max={24}
                      step="0.5"
                      error={missingSet.has('hoursWorked')}
                      className={cn(
                        'font-money',
                        missingSet.has('hoursWorked') &&
                          'bg-[#EBD1BA]/35 border-[#E5240A]',
                      )}
                      value={voice.parseResult.workRecordDraft.hoursWorked ?? ''}
                      onChange={(e) =>
                        voice.updateDraftField(
                          'hoursWorked',
                          e.target.value === ''
                            ? undefined
                            : Number(e.target.value),
                        )
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="voice-work-wage" required>
                      {t.financial.dailyWage}
                    </Label>
                    <Input
                      id="voice-work-wage"
                      type="number"
                      min={0}
                      step="10"
                      error={missingSet.has('dailyWage')}
                      className={cn(
                        'font-money',
                        missingSet.has('dailyWage') &&
                          'bg-[#EBD1BA]/35 border-[#E5240A]',
                      )}
                      value={voice.parseResult.workRecordDraft.dailyWage ?? ''}
                      onChange={(e) =>
                        voice.updateDraftField(
                          'dailyWage',
                          e.target.value === ''
                            ? undefined
                            : Number(e.target.value),
                        )
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="voice-work-ot-hours">
                      {t.financial.overtimeHours}
                    </Label>
                    <Input
                      id="voice-work-ot-hours"
                      type="number"
                      min={0}
                      max={24}
                      step="0.5"
                      className="font-money"
                      value={
                        voice.parseResult.workRecordDraft.overtimeHours ?? 0
                      }
                      onChange={(e) =>
                        voice.updateDraftField(
                          'overtimeHours',
                          e.target.value === '' ? 0 : Number(e.target.value),
                        )
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="voice-work-ot-pay">
                      {t.financial.overtimePay}
                    </Label>
                    <Input
                      id="voice-work-ot-pay"
                      type="number"
                      min={0}
                      step="10"
                      error={missingSet.has('overtimePay')}
                      className={cn(
                        'font-money',
                        missingSet.has('overtimePay') &&
                          'bg-[#EBD1BA]/35 border-[#E5240A]',
                      )}
                      value={voice.parseResult.workRecordDraft.overtimePay ?? ''}
                      onChange={(e) =>
                        voice.updateDraftField(
                          'overtimePay',
                          e.target.value === ''
                            ? undefined
                            : Number(e.target.value),
                        )
                      }
                    />
                  </div>
                </div>
              )}

            {/* Financial Transaction Draft Fields */}
            {(voice.parseResult.intent === 'log_payment' ||
              voice.parseResult.intent === 'log_advance' ||
              voice.parseResult.intent === 'log_adjustment') &&
              voice.parseResult.transactionDraft && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="voice-tx-date" required>
                      {t.common.date}
                    </Label>
                    <Input
                      id="voice-tx-date"
                      type="date"
                      error={missingSet.has('date')}
                      className={cn(
                        missingSet.has('date') &&
                          'bg-[#EBD1BA]/35 border-[#E5240A]',
                      )}
                      value={voice.parseResult.transactionDraft.date ?? ''}
                      onChange={(e) =>
                        voice.updateDraftField('date', e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="voice-tx-type">{t.history.typeFilter}</Label>
                    <Select
                      id="voice-tx-type"
                      value={
                        voice.parseResult.transactionDraft.type ?? 'wage_payment'
                      }
                      onValueChange={(val) =>
                        voice.updateDraftField('type', val as TransactionType)
                      }
                    >
                      <option value="wage_payment">
                        {t.ledger.tabWagePayments}
                      </option>
                      <option value="advance">{t.ledger.tabAdvances}</option>
                      <option value="advance_recovery">
                        {t.ledger.tabAdvanceRecoveries}
                      </option>
                      <option value="adjustment">
                        {t.ledger.tabAdjustments}
                      </option>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="voice-tx-amount" required>
                      {t.common.amount}
                    </Label>
                    <Input
                      id="voice-tx-amount"
                      type="number"
                      step="10"
                      error={missingSet.has('amount')}
                      className={cn(
                        'font-money',
                        missingSet.has('amount') &&
                          'bg-[#EBD1BA]/35 border-[#E5240A]',
                      )}
                      value={voice.parseResult.transactionDraft.amount ?? ''}
                      onChange={(e) =>
                        voice.updateDraftField(
                          'amount',
                          e.target.value === ''
                            ? undefined
                            : Number(e.target.value),
                        )
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="voice-tx-employer">
                      {t.common.employer}
                    </Label>
                    <Select
                      id="voice-tx-employer"
                      value={voice.parseResult.transactionDraft.employerId ?? ''}
                      onValueChange={(val) =>
                        voice.updateDraftField('employerId', val)
                      }
                    >
                      <option value="">{t.common.selectEmployer}</option>
                      {employers.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4">
                    <Label htmlFor="voice-tx-desc">{t.common.description}</Label>
                    <Input
                      id="voice-tx-desc"
                      lang={language}
                      value={
                        voice.parseResult.transactionDraft.description ?? ''
                      }
                      onChange={(e) =>
                        voice.updateDraftField('description', e.target.value)
                      }
                    />
                  </div>
                </div>
              )}

            {/* Confirmation Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#3B1013]/15">
              {voice.parseResult.needsConfirmation && (
                <Button
                  type="button"
                  variant="primary"
                  disabled={voice.missingFields.length > 0}
                  onClick={() => {
                    void handleSaveDraft();
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t.voice.confirmAndSave}</span>
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={voice.cancelDraft}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{t.voice.discardDraft}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conversation History (full mode or when active) */}
      {(!compact || voice.conversationHistory.length > 0) && (
        <Card className="rounded-none border-[#3B1013]/20 bg-[#F6EDE8]">
          <CardHeader className="border-b border-[#3B1013]/15 bg-[#F2E5DE] pb-3 flex flex-row items-center justify-between gap-2">
            <CardTitle className="font-editorial-display text-sm text-[#3B1013]">
              {t.voice.conversationHistoryTitle}
            </CardTitle>
            {voice.conversationHistory.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={voice.clearHistory}
              >
                {t.common.cancel}
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-5 space-y-3">
            {voice.conversationHistory.length === 0 ? (
              <p lang={language} className="font-editorial-body text-sm text-[#5C4A46]">
                {t.voice.noHistoryYet}
              </p>
            ) : (
              voice.conversationHistory.map((turn) => (
                <div
                  key={turn.id}
                  className={cn(
                    'flex flex-col gap-1.5 rounded-none border px-4 py-3 text-sm',
                    turn.role === 'user'
                      ? 'ml-4 sm:ml-8 border-[#3B1013]/20 bg-[#F2E5DE] text-[#161110]'
                      : 'mr-4 sm:mr-8 border-[#3B1013]/20 border-l-4 border-l-[#E5240A] bg-[#F6EDE8] text-[#161110]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-editorial-label text-[10px] text-[#3B1013]">
                      {turn.role === 'user' ? profile?.name ?? 'User' : t.app.name}
                    </span>
                    {turn.role === 'assistant' && voice.isSynthesisSupported && (
                      <button
                        type="button"
                        onClick={() => voice.speak(turn.text)}
                        aria-label={t.voice.replayResponse}
                        className="inline-flex min-h-[32px] items-center gap-1.5 font-editorial-label text-[10px] text-[#E5240A] hover:text-[#3B1013] transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.voice.replayResponse}</span>
                      </button>
                    )}
                  </div>
                  <p lang={turn.language} className="font-editorial-body leading-relaxed">
                    {turn.text}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
