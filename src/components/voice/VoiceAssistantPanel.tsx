import React, { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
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
  const isConfirming = voice.status === 'confirming' && voice.parseResult !== null;

  const statusBadge = useMemo(() => {
    if (isListening) {
      return { variant: 'success' as const, label: t.voice.statusListening };
    }
    if (voice.status === 'processing') {
      return { variant: 'default' as const, label: t.voice.statusProcessing };
    }
    if (isConfirming) {
      return { variant: 'warning' as const, label: t.voice.statusConfirming };
    }
    if (voice.status === 'error' || !voice.isRecognitionSupported) {
      return { variant: 'warning' as const, label: t.voice.statusError };
    }
    return { variant: 'default' as const, label: t.voice.statusIdle };
  }, [
    isConfirming,
    isListening,
    t.voice.statusConfirming,
    t.voice.statusError,
    t.voice.statusIdle,
    t.voice.statusListening,
    t.voice.statusProcessing,
    voice.isRecognitionSupported,
    voice.status,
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

  const renderWaveform = () => (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-1.5 h-8"
    >
      {[14, 24, 18, 28, 20, 26, 15, 22, 16].map((heightPx, idx) => (
        <span
          key={idx}
          style={{
            height: isListening ? `${heightPx}px` : '6px',
            animationDelay: `${idx * 110}ms`,
          }}
          className={cn(
            'w-1.5 rounded-full origin-center transition-all duration-200',
            isListening
              ? cn(
                  'animate-voice-wave',
                  idx % 3 === 0
                    ? 'bg-[#14452F]'
                    : idx % 3 === 1
                      ? 'bg-[#C26D1F]'
                      : 'bg-[#D4A017]',
                )
              : 'bg-[#D5C8B6]',
          )}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Main Voice Capture + Transcript Card */}
      <Card className="border-[#1B5E3F]/25 bg-white overflow-hidden">
        <CardHeader className="border-b border-[#E6DDD0] bg-[#F2F8F5]/70 pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-[#14452F] flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[#C26D1F]" aria-hidden="true" />
                  <span>{t.voice.title}</span>
                </CardTitle>
                <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
              </div>
              <CardDescription>{t.voice.subtitle}</CardDescription>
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

        <CardContent className="p-5 sm:p-6 space-y-5">
          {/* Mic + Waveform Hero Row */}
          <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-[#E6DDD0] bg-[#FAF7F2] p-4 sm:p-5">
            <div className="relative flex flex-col items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleMicToggle}
                aria-label={isListening ? t.voice.stopMic : t.voice.startMic}
                aria-pressed={isListening}
                className={cn(
                  'relative flex h-20 w-20 sm:h-22 sm:w-22 items-center justify-center rounded-full text-white shadow-md transition-all duration-200 cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1B5E3F]/40',
                  isListening
                    ? 'bg-[#B91C1C] hover:bg-[#991B1B] animate-pulse-ring'
                    : 'bg-[#14452F] hover:bg-[#1B5E3F]',
                )}
              >
                {isListening ? (
                  <MicOff className="h-8 w-8" aria-hidden="true" />
                ) : (
                  <Mic className="h-8 w-8" aria-hidden="true" />
                )}
              </button>
              <span className="text-xs font-bold text-[#14452F] text-center">
                {isListening ? t.voice.stopMic : t.voice.tapToSpeak}
              </span>
            </div>

            <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-between gap-3 flex-wrap">
                {renderWaveform()}
                {latestAssistantTurn && voice.isSynthesisSupported && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      voice.isSpeaking
                        ? voice.stopVoicePlayback()
                        : voice.speak(latestAssistantTurn.text)
                    }
                  >
                    {voice.isSpeaking ? (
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

              {voice.interimTranscript && (
                <p
                  aria-live="polite"
                  className="rounded-xl border border-[#1B5E3F]/20 bg-white px-3 py-2 text-sm italic text-[#334239]"
                >
                  {voice.interimTranscript}
                </p>
              )}

              {!voice.isRecognitionSupported && !voice.errorMessage && (
                <p className="text-xs sm:text-sm text-[#9A5416] font-medium">
                  {t.errors['not-supported']} {t.errors.manualEditHint}
                </p>
              )}
            </div>
          </div>

          {/* Speech Error Alert with Manual Fallback */}
          {voice.errorMessage && (
            <Alert variant="warning">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <AlertTitle>{t.voice.statusError}</AlertTitle>
              <AlertDescription className="space-y-2">
                <p>{voice.errorMessage}</p>
                <p className="text-xs opacity-90">{t.errors.manualEditHint}</p>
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
              rows={compact ? 2 : 3}
              value={voice.editableTranscript}
              onChange={(e) => voice.setEditableTranscript(e.target.value)}
              placeholder={t.voice.transcriptPlaceholder}
              className="w-full rounded-xl border border-[#D5C8B6] bg-white px-3.5 py-2.5 text-base text-[#16221B] placeholder:text-[#7A8A80] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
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
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6B61]">
              {t.voice.samplePhrasesTitle}
            </p>
            <div className="flex flex-wrap gap-2">
              {samplePhrases.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    voice.setEditableTranscript(sample.phrase);
                    voice.submitTextTranscript(sample.phrase);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#16221B] transition-colors hover:border-[#1B5E3F]/40 hover:bg-[#E6F2EC] cursor-pointer"
                >
                  <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#14452F] border border-[#E6DDD0]">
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
            'border-2',
            voice.parseResult.needsConfirmation
              ? 'border-[#C26D1F]/50 bg-[#FFFBEB]/40'
              : 'border-[#1B5E3F]/30 bg-[#F2F8F5]/50',
          )}
        >
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle>{t.voice.reviewCardTitle}</CardTitle>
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
              <span className="text-xs font-mono text-[#5B6B61]">
                {Math.round(voice.parseResult.confidence * 100)}%
              </span>
            </div>
            <CardDescription className="text-[#16221B] font-medium pt-1">
              {voice.parseResult.summary}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Balance Query Readout */}
            {voice.parseResult.intent === 'query_balance' && (
              <Alert variant="info">
                <AlertTitle>{t.financial.outstandingBalance}</AlertTitle>
                <AlertDescription className="space-y-2">
                  <p className="font-semibold">
                    {latestAssistantTurn?.text ?? voice.parseResult.summary}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs sm:text-sm font-money">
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
                    <p>{voice.parseResult.followUpQuestion}</p>
                  )}
                  {voice.parseResult.ambiguousReason && (
                    <p className="text-xs">{voice.parseResult.ambiguousReason}</p>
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
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C26D1F]/35 bg-[#FEF3C7]/70 px-4 py-3">
                  <span className="text-sm font-medium text-[#9A5416]">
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
                      className={cn(missingSet.has('date') && 'bg-[#FFFBEB] border-[#C26D1F]')}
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
                        missingSet.has('hoursWorked') &&
                          'bg-[#FFFBEB] border-[#C26D1F]',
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
                        missingSet.has('dailyWage') &&
                          'bg-[#FFFBEB] border-[#C26D1F]',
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
                        missingSet.has('overtimePay') &&
                          'bg-[#FFFBEB] border-[#C26D1F]',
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
                      className={cn(missingSet.has('date') && 'bg-[#FFFBEB] border-[#C26D1F]')}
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
                        missingSet.has('amount') &&
                          'bg-[#FFFBEB] border-[#C26D1F]',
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
            <div className="flex flex-wrap items-center gap-3 pt-2">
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
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">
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
          <CardContent className="space-y-2.5">
            {voice.conversationHistory.length === 0 ? (
              <p className="text-sm text-[#5B6B61]">{t.voice.noHistoryYet}</p>
            ) : (
              voice.conversationHistory.map((turn) => (
                <div
                  key={turn.id}
                  className={cn(
                    'flex flex-col gap-1 rounded-xl border px-3.5 py-2.5 text-sm',
                    turn.role === 'user'
                      ? 'ml-6 border-[#E6DDD0] bg-[#FAF7F2] text-[#16221B]'
                      : 'mr-6 border-[#1B5E3F]/20 bg-[#F2F8F5] text-[#14452F]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide opacity-75">
                      {turn.role === 'user' ? profile?.name ?? 'User' : t.app.name}
                    </span>
                    {turn.role === 'assistant' && voice.isSynthesisSupported && (
                      <button
                        type="button"
                        onClick={() => voice.speak(turn.text)}
                        aria-label={t.voice.replayResponse}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#14452F] hover:underline cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.voice.replayResponse}</span>
                      </button>
                    )}
                  </div>
                  <p className="leading-relaxed">{turn.text}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
