import { useState } from 'react';
import { Volume2, VolumeX, Wallet } from 'lucide-react';
import type { AppTab } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { VoiceAssistantPanel } from '@/components/voice/VoiceAssistantPanel';
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import { formatTemplate } from '@/lib/i18n/translations';
import { formatINR } from '@/lib/utils';
import {
  isSynthesisSupported,
  speakText,
  stopSpeaking,
} from '@/lib/voice/speechService';

export interface VoiceAssistantPageProps {
  onNavigate: (tab: AppTab) => void;
}

export function VoiceAssistantPage({ onNavigate }: VoiceAssistantPageProps) {
  const { balanceSummary, language, t } = useKaamHisaab();
  const [speakingBalance, setSpeakingBalance] = useState(false);

  const balanceReadoutText = formatTemplate(
    t.voice.prompts.balanceReplyTemplate,
    {
      earnings: balanceSummary.totalEarnings,
      paid: balanceSummary.confirmedWagePayments,
      outstanding: balanceSummary.outstandingBalance,
      advances: balanceSummary.openAdvanceBalance,
    },
  );

  const handleToggleBalanceReadout = () => {
    if (speakingBalance) {
      stopSpeaking();
      setSpeakingBalance(false);
      return;
    }
    speakText(balanceReadoutText, language, {
      onStart: () => setSpeakingBalance(true),
      onEnd: () => setSpeakingBalance(false),
      onError: () => setSpeakingBalance(false),
    });
  };

  return (
    <div className="space-y-5">
      {/* Spoken Balance Readout Strip */}
      <Card className="border-[#14452F]/25 bg-[#14452F] text-white">
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/80">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              <span>{t.financial.outstandingBalance}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <span className="font-money text-3xl font-extrabold">
                {formatINR(balanceSummary.outstandingBalance)}
              </span>
              <span className="text-xs sm:text-sm text-white/85">
                {t.financial.totalEarnings}:{' '}
                <strong className="font-money">
                  {formatINR(balanceSummary.totalEarnings)}
                </strong>{' '}
                · {t.financial.openAdvances}:{' '}
                <strong className="font-money">
                  {formatINR(balanceSummary.openAdvanceBalance)}
                </strong>
              </span>
            </div>
          </div>

          {isSynthesisSupported() && (
            <Button
              type="button"
              variant="amber"
              onClick={handleToggleBalanceReadout}
              className="shrink-0"
            >
              {speakingBalance ? (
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
        </CardContent>
      </Card>

      {/* Full Voice Assistant Workspace */}
      <VoiceAssistantPanel
        compact={false}
        onNavigateToManual={(target) => onNavigate(target)}
      />
    </div>
  );
}
