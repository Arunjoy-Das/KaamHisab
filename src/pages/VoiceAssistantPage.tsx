import { useState } from 'react';
import { Mic, Volume2, VolumeX, Wallet } from 'lucide-react';
import type { AppTab } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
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
    <div className="space-y-6">
      {/* Editorial Dark Ledger & Spoken Balance Readout Strip */}
      <section
        aria-label={t.financial.outstandingBalance}
        className="relative overflow-hidden rounded-none border border-[#E5240A]/35 bg-[#000000] text-[#F6EDE8]"
      >
        <div
          aria-hidden="true"
          className="h-1 w-full bg-[#E5240A] animate-hero-rule"
        />

        <div className="bg-gradient-to-br from-[#000000] via-[#1B0709] to-[#3B1013] p-5 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 border border-[#E5240A]/50 bg-[#E5240A]/15 px-2.5 py-1 font-editorial-label text-[10px] text-[#EBD1BA]">
                  <Mic className="h-3 w-3 text-[#E5240A]" aria-hidden="true" />
                  <span>{t.nav.voice}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-editorial-label text-[11px] text-[#EBD1BA]/85">
                  <Wallet className="h-3.5 w-3.5 text-[#E5240A]" aria-hidden="true" />
                  <span>{t.financial.outstandingBalance}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <span className="font-money text-3xl sm:text-4xl font-extrabold text-[#F6EDE8]">
                  {formatINR(balanceSummary.outstandingBalance)}
                </span>
                <div
                  lang={language}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#EBD1BA]"
                >
                  <span>
                    {t.financial.totalEarnings}:{' '}
                    <strong className="font-money text-[#F6EDE8]">
                      {formatINR(balanceSummary.totalEarnings)}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-[#E5240A]">
                    /
                  </span>
                  <span>
                    {t.financial.openAdvances}:{' '}
                    <strong className="font-money text-[#F6EDE8]">
                      {formatINR(balanceSummary.openAdvanceBalance)}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {isSynthesisSupported() && (
              <Button
                type="button"
                variant={speakingBalance ? 'destructive' : 'amber'}
                onClick={handleToggleBalanceReadout}
                className="shrink-0 self-start md:self-auto"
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
          </div>
        </div>
      </section>

      {/* Full Voice Assistant Workspace */}
      <VoiceAssistantPanel
        compact={false}
        onNavigateToManual={(target) => onNavigate(target)}
      />
    </div>
  );
}
