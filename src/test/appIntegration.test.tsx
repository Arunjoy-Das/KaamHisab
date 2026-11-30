import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import {
  createStorageAdapter,
  isSupabaseConfigured,
  LOCAL_STORAGE_KEY,
  SupabaseStorageAdapter,
} from '@/lib/storage';
import { SupabaseStorageError } from '@/lib/storage/supabaseAdapter';
import { formatINR } from '@/lib/utils';
import type { KaamHisaabState } from '@/types/kaamhisaab';

function readPersistedState(): KaamHisaabState {
  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) {
    throw new Error('Expected KaamHisaab state in localStorage, but key was missing.');
  }
  return JSON.parse(raw) as KaamHisaabState;
}

async function renderAppInEnglish() {
  render(<App initialEntryMode="demo" />);
  // Wait for initial demo state load to finish
  await screen.findByRole('heading', { name: /Ramesh Majhi/ });
  const englishBtn = screen.getByRole('button', { name: 'English (English)' });
  fireEvent.click(englishBtn);
  await screen.findByRole('heading', { name: /Welcome, Ramesh Majhi/i });
}

function getNavButton(label: string): HTMLElement {
  const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
  return within(nav).getByRole('button', { name: label });
}

describe('KaamHisaab App Integration', () => {
  const originalSpeechRecognition = (
    window as unknown as { SpeechRecognition?: unknown }
  ).SpeechRecognition;
  const originalWebkitSpeechRecognition = (
    window as unknown as { webkitSpeechRecognition?: unknown }
  ).webkitSpeechRecognition;

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    if (originalSpeechRecognition === undefined) {
      delete win.SpeechRecognition;
    } else {
      win.SpeechRecognition = originalSpeechRecognition;
    }
    if (originalWebkitSpeechRecognition === undefined) {
      delete win.webkitSpeechRecognition;
    } else {
      win.webkitSpeechRecognition = originalWebkitSpeechRecognition;
    }
  });

  it('renders full App and navigates cleanly across all 7 pages', async () => {
    await renderAppInEnglish();

    // Dashboard (default)
    expect(
      screen.getByRole('heading', { name: /Welcome, Ramesh Majhi/i }),
    ).toBeInTheDocument();

    // Voice
    fireEvent.click(getNavButton('Voice'));
    expect(
      await screen.findByText('Multilingual Voice Assistant'),
    ).toBeInTheDocument();

    // Work Records
    fireEvent.click(getNavButton('Work'));
    expect(
      await screen.findByRole('heading', { name: 'Work Records' }),
    ).toBeInTheDocument();

    // Payment Ledger
    fireEvent.click(getNavButton('Ledger'));
    expect(
      await screen.findByRole('heading', { name: 'Payment Ledger' }),
    ).toBeInTheDocument();

    // Reports
    fireEvent.click(getNavButton('Reports'));
    expect(
      await screen.findByRole('heading', { name: 'Earnings & Wage Reports' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Employer Summary')).toBeInTheDocument();

    // Work History
    fireEvent.click(getNavButton('History'));
    expect(
      await screen.findByRole('heading', { name: 'Work & Payment History' }),
    ).toBeInTheDocument();

    // Profile
    fireEvent.click(getNavButton('Profile'));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Worker Profile & Settings',
      }),
    ).toBeInTheDocument();
  });

  it('switches languages across Odia (or), Hindi (hi), and English (en) and updates UI labels', async () => {
    render(<App initialEntryMode="demo" />);
    await screen.findByRole('heading', { name: /Ramesh Majhi/ });

    // Default language for first-time visitors is English ('en')
    const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
    expect(within(nav).getByRole('button', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Welcome, Ramesh Majhi/i })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');

    // Switch to Odia ('or')
    fireEvent.click(screen.getByRole('button', { name: 'ଓଡ଼ିଆ (Odia)' }));
    await waitFor(() => {
      expect(within(nav).getByRole('button', { name: 'ଡ୍ୟାସବୋର୍ଡ' })).toBeInTheDocument();
    });
    expect(document.documentElement.lang).toBe('or');

    // Switch to Hindi ('hi')
    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी (Hindi)' }));
    await waitFor(() => {
      expect(within(nav).getByRole('button', { name: 'डैशबोर्ड' })).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: /नमस्ते, Ramesh Majhi/i })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('hi');

    // Switch back to English ('en')
    fireEvent.click(screen.getByRole('button', { name: 'English (English)' }));
    await waitFor(() => {
      expect(within(nav).getByRole('button', { name: 'Dashboard' })).toBeInTheDocument();
    });
    expect(document.documentElement.lang).toBe('en');
  });

  it('creates a new WorkRecord, updates Dashboard totals, and persists to localStorage', async () => {
    await renderAppInEnglish();

    // Demo baseline: 12 work records, Total Earnings ₹8,300, Outstanding Balance ₹3,350
    const initialPersisted = readPersistedState();
    const initialCount = initialPersisted.workRecords.length;

    // Navigate to Work Records
    fireEvent.click(getNavButton('Work'));
    await screen.findByRole('heading', { name: 'Work Records' });

    // Set daily wage = 700, overtimeHours = 1, overtimePay = 100, notes = 'Integration shift'
    const wageInput = screen.getByLabelText(/Daily Wage/i);
    const otHoursInput = screen.getByLabelText(/Overtime Hours/i);
    const otPayInput = screen.getByLabelText(/Overtime Pay/i);
    const notesInput = screen.getByLabelText(/Notes/i);

    fireEvent.change(wageInput, { target: { value: '700' } });
    fireEvent.change(otHoursInput, { target: { value: '1' } });
    fireEvent.change(otPayInput, { target: { value: '100' } });
    fireEvent.change(notesInput, { target: { value: 'Integration shift' } });

    const saveBtn = screen.getByRole('button', { name: 'Save' });
    fireEvent.click(saveBtn);

    await screen.findByText('Work record saved.');

    // Verify localStorage persistence
    const afterPersisted = readPersistedState();
    expect(afterPersisted.workRecords).toHaveLength(initialCount + 1);
    expect(afterPersisted.workRecords[0].notes).toBe('Integration shift');
    expect(afterPersisted.workRecords[0].dailyWage).toBe(700);
    expect(afterPersisted.workRecords[0].overtimePay).toBe(100);

    // Navigate back to Dashboard and verify updated totals (+800)
    fireEvent.click(getNavButton('Dashboard'));
    await screen.findByRole('heading', { name: /Welcome, Ramesh Majhi/i });

    // 8300 + 800 = 9100; 3350 + 800 = 4150
    const summarySection = screen.getByRole('region', {
      name: 'Key financial summary',
    });
    expect(within(summarySection).getByText(formatINR(9100))).toBeInTheDocument();
    expect(within(summarySection).getByText(formatINR(4150))).toBeInTheDocument();
  });

  it('records Wage Payment, Advance, and Advance Recovery without double deductions', async () => {
    await renderAppInEnglish();

    // Baseline demo state:
    // totalEarnings = 8300, wagePayments = 4700, advances = 1500, recoveries = 400 (openAdvances = 1100), adjustments = +150
    // outstandingBalance = 8300 - 4700 - 400 + 150 = 3350
    fireEvent.click(getNavButton('Ledger'));
    await screen.findByRole('heading', { name: 'Payment Ledger' });

    const typeSelect = screen.getByLabelText(/^Type/i);
    const amountInput = screen.getByLabelText(/Amount/i);
    const descInput = screen.getByLabelText(/Description/i);
    const saveBtn = screen.getByRole('button', { name: 'Save' });

    // 1. Record a new Advance of ₹1,000 -> openAdvances increases (1100 -> 2100),
    //    outstandingBalance MUST NOT change (remains ₹3,350, no deduction yet!)
    fireEvent.change(typeSelect, { target: { value: 'advance' } });
    fireEvent.change(amountInput, { target: { value: '1000' } });
    fireEvent.change(descInput, { target: { value: 'Festival advance' } });
    fireEvent.click(saveBtn);

    await screen.findByText('Festival advance');
    expect(screen.getByText(formatINR(2100))).toBeInTheDocument();
    expect(screen.getByText(formatINR(3350))).toBeInTheDocument();

    // 2. Record a Wage Payment of ₹500 -> paymentsReceived becomes 5200, outstandingBalance becomes 2850
    fireEvent.change(typeSelect, { target: { value: 'wage_payment' } });
    fireEvent.change(amountInput, { target: { value: '500' } });
    fireEvent.change(descInput, { target: { value: 'Cash settlement' } });
    fireEvent.click(saveBtn);

    await screen.findByText('Cash settlement');
    expect(screen.getByText(formatINR(5200))).toBeInTheDocument();
    expect(screen.getByText(formatINR(2850))).toBeInTheDocument();

    // 3. Record an Advance Recovery of ₹600 -> openAdvances reduces (2100 -> 1500),
    //    outstandingBalance reduces by ₹600 once (2850 -> 2250), NOT double-deducted!
    fireEvent.change(typeSelect, { target: { value: 'advance_recovery' } });
    fireEvent.change(amountInput, { target: { value: '600' } });
    fireEvent.change(descInput, { target: { value: 'Advance recovery deduction' } });
    fireEvent.click(saveBtn);

    await screen.findByText('Advance recovery deduction');
    const openAdvancesCard =
      screen.getByText('Open Advances').parentElement?.parentElement;
    expect(openAdvancesCard).toBeTruthy();
    expect(
      within(openAdvancesCard!).getByText(formatINR(1500)),
    ).toBeInTheDocument();
    expect(screen.getByText(formatINR(2250))).toBeInTheDocument();

    // Verify Dashboard reflects exact final Outstanding Balance ₹2,250 and "How is this calculated?" breakdown
    fireEvent.click(getNavButton('Dashboard'));
    await screen.findByRole('heading', { name: /Welcome, Ramesh Majhi/i });

    const summarySection = screen.getByRole('region', {
      name: 'Key financial summary',
    });
    expect(within(summarySection).getByText(formatINR(2250))).toBeInTheDocument();

    const toggleBreakdownBtn = screen.getByRole('button', {
      name: /Show balance breakdown/i,
    });
    fireEvent.click(toggleBreakdownBtn);
    expect(toggleBreakdownBtn).toHaveAttribute('aria-expanded', 'true');
  });

  it('parses manual multilingual voice text and requires explicit confirmation before saving', async () => {
    await renderAppInEnglish();

    const beforeCount = readPersistedState().workRecords.length;

    // Navigate to Voice Assistant workspace
    fireEvent.click(getNavButton('Voice'));
    await screen.findByText('Multilingual Voice Assistant');

    const transcriptBox = screen.getByLabelText(/Transcript \(editable\)/i);
    fireEvent.change(transcriptBox, {
      target: { value: 'Aji mu 8 ghanta kaam karichi 650 tanka' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Parse Text' }));

    // Review card appears, but record is NOT saved yet
    await screen.findByText('Review & Confirm Entry');
    expect(readPersistedState().workRecords).toHaveLength(beforeCount);

    // Confirm & Save button explicitly persists the parsed entry
    const confirmSaveBtn = screen.getByRole('button', { name: 'Confirm & Save' });
    fireEvent.click(confirmSaveBtn);

    await screen.findByText('Confirmed and saved successfully.');

    const afterState = readPersistedState();
    expect(afterState.workRecords).toHaveLength(beforeCount + 1);
    expect(afterState.workRecords[0].source).toBe('voice');
    expect(afterState.workRecords[0].hoursWorked).toBe(8);
    expect(afterState.workRecords[0].dailyWage).toBe(650);
  });

  it('handles validation errors on invalid inputs and falls back gracefully when SpeechRecognition is undefined', async () => {
    await renderAppInEnglish();

    // 1. SpeechRecognition undefined in jsdom -> graceful fallback UI + error banner on mic tap
    fireEvent.click(getNavButton('Voice'));
    await screen.findByText('Multilingual Voice Assistant');
    expect(
      screen.getByText(/Speech recognition is not supported in this browser/i),
    ).toBeInTheDocument();

    const micButton = screen.getByRole('button', { name: 'Start Speaking' });
    fireEvent.click(micButton);
    const errorBanners = await screen.findAllByText(
      'Voice unavailable — Type or Edit Below',
    );
    expect(errorBanners.length).toBeGreaterThanOrEqual(1);

    // 2. Reject invalid Work Record (0 regular hours and 0 overtime hours)
    fireEvent.click(getNavButton('Work'));
    await screen.findByRole('heading', { name: 'Work Records' });

    const hoursInput = screen.getByLabelText(/Hours Worked/i);
    fireEvent.change(hoursInput, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByText(
        'Work record must include at least regular hours or overtime hours.',
      ),
    ).toBeInTheDocument();

    // 3. Reject invalid Ledger Transaction (missing amount & description)
    fireEvent.click(getNavButton('Ledger'));
    await screen.findByRole('heading', { name: 'Payment Ledger' });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(
      await screen.findByText('Transaction amount must be a valid number.'),
    ).toBeInTheDocument();

    // Also reject over-recovery (exceeds open advance balance of ₹1,100)
    fireEvent.change(screen.getByLabelText(/^Type/i), {
      target: { value: 'advance_recovery' },
    });
    fireEvent.change(screen.getByLabelText(/Amount/i), {
      target: { value: '5000' },
    });
    fireEvent.change(screen.getByLabelText(/Description/i), {
      target: { value: 'Over recovery test' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByText(/exceeds open advance balance/i),
    ).toBeInTheDocument();
  });

  it('supports Work History search, inline edit, confirm toggle updating Dashboard balance, and delete confirmation', async () => {
    await renderAppInEnglish();

    // Navigate to History and search for demo entry work-demo-01 (600 wage + 200 OT = 800)
    fireEvent.click(getNavButton('History'));
    await screen.findByRole('heading', { name: 'Work & Payment History' });

    const searchInput = screen.getByLabelText('Search');
    fireEvent.change(searchInput, { target: { value: 'Boundary wall brick masonry' } });

    expect(
      screen.getByText(/Boundary wall brick masonry/i),
    ).toBeInTheDocument();

    // Toggle Unconfirm on that ₹800 record -> Dashboard Total Earnings drops from ₹8,300 to ₹7,500
    fireEvent.click(screen.getByRole('button', { name: 'Unconfirm' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    });

    fireEvent.click(getNavButton('Dashboard'));
    await screen.findByRole('heading', { name: /Welcome, Ramesh Majhi/i });
    const summaryAfterUnconfirm = screen.getByRole('region', {
      name: 'Key financial summary',
    });
    expect(within(summaryAfterUnconfirm).getByText(formatINR(7500))).toBeInTheDocument();
    expect(within(summaryAfterUnconfirm).getByText(formatINR(2550))).toBeInTheDocument();

    // Re-confirm in History -> Total Earnings returns to ₹8,300
    fireEvent.click(getNavButton('History'));
    await screen.findByRole('heading', { name: 'Work & Payment History' });
    fireEvent.change(screen.getByLabelText('Search'), {
      target: { value: 'Boundary wall brick masonry' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Unconfirm' })).toBeInTheDocument();
    });

    // Edit that work record's daily wage from 600 -> 750
    const editBtn = screen.getByRole('button', {
      name: /Edit Kalinga Infra Builders/i,
    });
    fireEvent.click(editBtn);

    const dialog = await screen.findByRole('dialog');
    const editWageInput = within(dialog).getByLabelText(/Daily Wage/i);
    fireEvent.change(editWageInput, { target: { value: '750' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

    await screen.findByText('Work record saved.');
    expect(
      readPersistedState().workRecords.some((r) => r.dailyWage === 750),
    ).toBe(true);

    // Delete that record via confirmation dialog
    const deleteBtn = screen.getByRole('button', {
      name: /Delete Kalinga Infra Builders/i,
    });
    fireEvent.click(deleteBtn);

    const confirmDialog = await screen.findByRole('dialog');
    expect(
      within(confirmDialog).getByText('Delete this entry?'),
    ).toBeInTheDocument();
    fireEvent.click(
      within(confirmDialog).getByRole('button', { name: 'Delete' }),
    );

    await waitFor(() => {
      expect(readPersistedState().workRecords).toHaveLength(11);
    });
  });

  it('persists edits & language across unmount/remount refresh, switches Reports tabs, edits Profile, resets demo, and recovers from corrupted localStorage', async () => {
    // 1. Corrupted localStorage JSON recovers gracefully without crashing
    window.localStorage.setItem(LOCAL_STORAGE_KEY, '{not-valid-json');
    const firstRender = render(<App initialEntryMode="demo" />);
    await screen.findByRole('heading', { name: /Ramesh Majhi/ });

    // Switch language to Hindi ('hi') and verify Reports Daily/Weekly/Monthly tabs
    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी (Hindi)' }));
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('hi');
    });

    // Switch to English for Reports & Profile actions, then switch back to Hindi before unmount
    fireEvent.click(screen.getByRole('button', { name: 'English (English)' }));
    await screen.findByRole('heading', { name: /Welcome, Ramesh Majhi/i });

    fireEvent.click(getNavButton('Reports'));
    await screen.findByRole('heading', { name: 'Earnings & Wage Reports' });
    fireEvent.click(screen.getByRole('tab', { name: 'Weekly' }));
    expect(screen.getByRole('tab', { name: 'Weekly' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Monthly' }));
    expect(screen.getByRole('tab', { name: 'Monthly' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Daily' }));
    expect(screen.getByRole('tab', { name: 'Daily' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    // Edit Profile name and add a WorkRecord
    fireEvent.click(getNavButton('Profile'));
    await screen.findByRole('heading', {
      level: 1,
      name: 'Worker Profile & Settings',
    });
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Ramesh Majhi Updated' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Profile saved.');

    fireEvent.click(getNavButton('Work'));
    await screen.findByRole('heading', { name: 'Work Records' });
    fireEvent.change(screen.getByLabelText(/Notes/i), {
      target: { value: 'Persisted across reload' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Work record saved.');

    // Switch language to Hindi before simulating full page refresh
    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी (Hindi)' }));
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('hi');
    });

    // Unmount and remount <App /> (full page refresh simulation)
    firstRender.unmount();
    render(<App initialEntryMode="demo" />);

    await screen.findByRole('heading', { name: /नमस्ते, Ramesh Majhi Updated/i });
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByText(/Persisted across reload/i)).toBeInTheDocument();

    // Switch to English and test Reset Demo Data on Profile
    fireEvent.click(screen.getByRole('button', { name: 'English (English)' }));
    await screen.findByRole('heading', { name: /Welcome, Ramesh Majhi Updated/i });

    fireEvent.click(getNavButton('Profile'));
    await screen.findByRole('heading', {
      level: 1,
      name: 'Worker Profile & Settings',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset Demo Data' }));
    const resetDialog = await screen.findByRole('dialog');
    fireEvent.click(
      within(resetDialog).getByRole('button', { name: 'Reset Demo Data' }),
    );

    await waitFor(() => {
      const reset = readPersistedState();
      expect(reset.profile.name).toBe('Ramesh Majhi');
      expect(reset.workRecords).toHaveLength(12);
    });
  });

  it('handles mocked SpeechRecognition flow, speech errors, transcript re-parsing, and explicit confirmation', async () => {
    const instances: Array<{
      lang: string;
      onstart: (() => void) | null;
      onresult: ((e: unknown) => void) | null;
      onerror: ((e: { error?: string; message?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    }> = [];

    class MockSpeechRecognition {
      lang = '';
      interimResults = true;
      continuous = false;
      maxAlternatives = 1;
      onstart: (() => void) | null = null;
      onresult: ((e: unknown) => void) | null = null;
      onerror: ((e: { error?: string; message?: string }) => void) | null = null;
      onend: (() => void) | null = null;
      constructor() {
        instances.push(this);
      }
      start() {
        this.onstart?.();
      }
      stop() {
        this.onend?.();
      }
      abort() {
        this.onend?.();
      }
    }

    (
      window as unknown as { SpeechRecognition: typeof MockSpeechRecognition }
    ).SpeechRecognition = MockSpeechRecognition;

    await renderAppInEnglish();
    const initialWorkCount = readPersistedState().workRecords.length;

    fireEvent.click(getNavButton('Voice'));
    await screen.findByText('Multilingual Voice Assistant');

    // 1. Trigger permission-denied ('not-allowed') error -> shows localized banner & preserves manual fallback
    fireEvent.click(screen.getByRole('button', { name: 'Start Speaking' }));
    expect(instances).toHaveLength(1);
    expect(instances[0].lang).toBe('en-IN');

    act(() => {
      instances[0].onerror?.({ error: 'not-allowed' });
      instances[0].onend?.();
    });
    expect(
      await screen.findByText(/Microphone permission was denied/i),
    ).toBeInTheDocument();

    // 2. Trigger no-speech & language-not-supported errors
    fireEvent.click(screen.getByRole('button', { name: 'Start Speaking' }));
    act(() => {
      instances[1].onerror?.({ error: 'no-speech' });
      instances[1].onend?.();
    });
    expect(await screen.findByText(/No clear speech detected/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start Speaking' }));
    act(() => {
      instances[2].onerror?.({ error: 'language-not-supported' });
      instances[2].onend?.();
    });
    expect(
      await screen.findByText(/Selected speech language is not supported/i),
    ).toBeInTheDocument();

    // 3. Real SpeechRecognition result event with missing wage -> edit transcript -> Re-parse -> Confirm & Save
    fireEvent.click(screen.getByRole('button', { name: 'Start Speaking' }));
    act(() => {
      instances[3].onresult?.({
        resultIndex: 0,
        results: [
          {
            isFinal: true,
            length: 1,
            0: { transcript: 'ଆଜି ମୁଁ ୮ ଘଣ୍ଟା କାମ କରିଛି।', confidence: 0.92 },
          },
        ],
      });
      instances[3].onend?.();
    });

    await screen.findByText('Review & Confirm Entry');
    expect(
      screen.getByText(/Missing details needed before saving/i),
    ).toBeInTheDocument();
    // Confirm & Save must remain disabled while dailyWage is missing, and nothing is persisted
    expect(
      screen.getByRole('button', { name: 'Confirm & Save' }),
    ).toBeDisabled();
    expect(readPersistedState().workRecords).toHaveLength(initialWorkCount);

    // User edits transcript to add wage and clicks Re-parse Transcript
    const transcriptBox = screen.getByLabelText(/Transcript \(editable\)/i);
    fireEvent.change(transcriptBox, {
      target: { value: 'ଆଜି ମୁଁ ୮ ଘଣ୍ଟା କାମ କରିଛି ୭୦୦ ଟଙ୍କା' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Re-parse Transcript' }));

    const confirmBtn = await screen.findByRole('button', {
      name: 'Confirm & Save',
    });
    expect(confirmBtn).toBeEnabled();
    expect(readPersistedState().workRecords).toHaveLength(initialWorkCount);

    fireEvent.click(confirmBtn);
    await screen.findByText('Confirmed and saved successfully.');

    const saved = readPersistedState();
    expect(saved.workRecords).toHaveLength(initialWorkCount + 1);
    expect(saved.workRecords[0].dailyWage).toBe(700);
    expect(saved.workRecords[0].hoursWorked).toBe(8);
    expect(saved.workRecords[0].source).toBe('voice');
  });

  it('verifies responsive layout classes and accessible touch targets/roles', async () => {
    await renderAppInEnglish();

    // Primary navigation provides mobile bottom bar + desktop sidebar classes
    const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
    expect(nav.className).toContain('fixed');
    expect(nav.className).toContain('bottom-0');
    expect(nav.className).toContain('lg:inset-y-0');
    expect(nav.className).toContain('lg:w-68');

    const activeDashboardBtn = within(nav).getByRole('button', {
      name: 'Dashboard',
    });
    expect(activeDashboardBtn).toHaveAttribute('aria-current', 'page');
    expect(activeDashboardBtn.className).toContain('min-h-[50px]');

    // Language switcher buttons have aria-pressed and >=48px touch target
    const englishBtn = screen.getByRole('button', { name: 'English (English)' });
    expect(englishBtn).toHaveAttribute('aria-pressed', 'true');
    expect(englishBtn.className).toContain('min-h-[48px]');

    // Dashboard financial summary uses responsive 1/2/4-col grid
    const summarySection = screen.getByRole('region', {
      name: 'Key financial summary',
    });
    expect(summarySection.className).toContain('grid-cols-1');
    expect(summarySection.className).toContain('sm:grid-cols-2');
    expect(summarySection.className).toContain('xl:grid-cols-4');

    // Voice mic button has accessible label & pressed state
    const micBtn = screen.getByRole('button', { name: 'Start Speaking' });
    expect(micBtn).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('Supabase environment configuration & fallback', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults to local mode when Supabase env vars are unset or empty', () => {
    expect(isSupabaseConfigured()).toBe(false);
    const adapter = createStorageAdapter();
    expect(adapter.getMode()).toBe('local');
  });

  it('detects VITE_SUPABASE_PUBLISHABLE_KEY and falls back to VITE_SUPABASE_ANON_KEY', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://test-project.example.com');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_dummy_key');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');

    expect(isSupabaseConfigured()).toBe(true);
    expect(createStorageAdapter().getMode()).toBe('supabase');

    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'dummy_legacy_anon_key');

    expect(isSupabaseConfigured()).toBe(true);
    expect(createStorageAdapter().getMode()).toBe('supabase');
  });

  it('throws SupabaseStorageError without silent localStorage fallback when remote Supabase queries fail', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://test-project.example.com');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_dummy_key');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Simulated remote failure' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const adapter = new SupabaseStorageAdapter();
    expect(adapter.getMode()).toBe('supabase');

    await expect(adapter.loadState()).rejects.toBeInstanceOf(
      SupabaseStorageError,
    );
    expect(adapter.getMode()).toBe('supabase');
    expect(window.localStorage.length).toBe(0);
    adapter.dispose();
  });
});
