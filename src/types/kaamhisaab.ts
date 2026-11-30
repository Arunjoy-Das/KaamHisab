export type LanguageCode = 'or' | 'hi' | 'en';

export type RecordSource = 'voice' | 'manual' | 'demo';

export type StorageMode = 'local' | 'supabase';

export type AuthStatus =
  | 'local_only'
  | 'authenticating'
  | 'unauthenticated'
  | 'authenticated'
  | 'expired'
  | 'error';

export type AppEntryMode = 'landing' | 'demo' | 'auth' | 'authenticated';

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'user_already_exists'
  | 'weak_password'
  | 'rate_limit'
  | 'network_error'
  | 'not_configured'
  | 'unknown';

export interface AuthActionResult {
  status: AuthStatus;
  userId?: string;
  email?: string;
  isAnonymous?: boolean;
  requiresEmailConfirmation?: boolean;
  errorCode?: AuthErrorCode;
  errorMessage?: string;
}

export interface AuthStateInfo {
  status: AuthStatus;
  userId?: string;
  isAnonymous?: boolean;
  errorMessage?: string;
}

export type TransactionType =
  | 'wage_payment'
  | 'advance'
  | 'advance_recovery'
  | 'adjustment';

export type VoiceIntent =
  | 'log_work'
  | 'log_payment'
  | 'log_advance'
  | 'log_adjustment'
  | 'query_balance'
  | 'unknown';

export type SpeechErrorCode =
  | 'not-supported'
  | 'language-not-supported'
  | 'permission-denied'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'aborted'
  | 'service-not-allowed'
  | 'unknown';

export interface WorkerProfile {
  id: string;
  name: string;
  phone?: string;
  trade: string;
  location: string;
  defaultDailyWage: number;
  defaultOvertimeRatePerHour: number;
  preferredLanguage: LanguageCode;
  isDemoProfile?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Employer {
  id: string;
  name: string;
  siteLocation?: string;
  contactPhone?: string;
  defaultDailyWage?: number;
}

export interface WorkRecord {
  id: string;
  date: string; // YYYY-MM-DD
  employerId: string;
  employerName: string;
  hoursWorked: number;
  dailyWage: number;
  overtimeHours: number;
  overtimePay: number;
  notes?: string;
  confirmed: boolean;
  source: RecordSource;
  rawTranscript?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FinancialTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  amount: number;
  employerId?: string;
  employerName?: string;
  relatedAdvanceId?: string;
  description: string;
  confirmed: boolean;
  source: RecordSource;
  rawTranscript?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BalanceExplanationItem {
  id: string;
  date?: string;
  category:
    | 'work'
    | 'overtime'
    | 'wage_payment'
    | 'advance'
    | 'advance_recovery'
    | 'adjustment'
    | 'net';
  label: string;
  amount: number;
  sign: '+' | '-' | '=';
  employerName?: string;
  description?: string;
  recordId?: string;
}

export interface EmployerBalanceSummary {
  employerId: string;
  employerName: string;
  workDays: number;
  totalHoursWorked: number;
  totalOvertimeHours: number;
  workEarnings: number;
  overtimeEarnings: number;
  totalEarnings: number;
  wagePayments: number;
  advancesTaken: number;
  advanceRecoveries: number;
  openAdvanceBalance: number;
  adjustments: number;
  outstandingBalance: number;
}

export interface BalanceSummary {
  confirmedWorkEarnings: number;
  confirmedOvertimeEarnings: number;
  totalEarnings: number;
  confirmedWagePayments: number;
  totalAdvancesTaken: number;
  recoverableAdvanceDeductions: number;
  openAdvanceBalance: number;
  applicableAdjustments: number;
  outstandingBalance: number;
  netPayableAfterOpenAdvances: number;
  unconfirmedEarnings: number;
  unconfirmedWorkCount: number;
  unconfirmedTransactionCount: number;
  recordedWorkingDays: number;
  totalWorkRecordsCount: number;
  totalHoursWorked: number;
  totalOvertimeHours: number;
  explanation: BalanceExplanationItem[];
  byEmployer: EmployerBalanceSummary[];
}

export interface EarningsPeriodSummary {
  key: string;
  label: string;
  periodStart: string;
  periodEnd: string;
  workDays: number;
  hoursWorked: number;
  overtimeHours: number;
  workEarnings: number;
  overtimeEarnings: number;
  totalEarnings: number;
  wagePayments: number;
  advances: number;
  advanceRecoveries: number;
  adjustments: number;
  netBalanceChange: number;
}

export interface VoiceParseResult {
  intent: VoiceIntent;
  confidence: number;
  language: LanguageCode;
  rawTranscript: string;
  normalizedTranscript?: string;
  summary: string;
  needsConfirmation: boolean;
  missingFields: string[];
  followUpQuestion?: string;
  confirmationPrompt?: string;
  ambiguousReason?: string;
  suggestedDailyWage?: number;
  workRecordDraft?: Partial<Omit<WorkRecord, 'id' | 'createdAt' | 'updatedAt'>>;
  transactionDraft?: Partial<Omit<FinancialTransaction, 'id' | 'createdAt' | 'updatedAt'>>;
  queryTopic?: 'balance' | 'earnings' | 'advances' | 'employer';
  queryEmployerName?: string;
}

export interface VoiceConversationTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: LanguageCode;
  timestamp: string;
  parseResult?: VoiceParseResult;
  confirmed?: boolean;
  errorCode?: SpeechErrorCode;
}

export interface KaamHisaabState {
  version: number;
  profile: WorkerProfile;
  employers: Employer[];
  workRecords: WorkRecord[];
  transactions: FinancialTransaction[];
  isDemoMode: boolean;
  lastUpdatedAt: string;
}

export interface StorageAdapter {
  getMode(): StorageMode;
  getAuthState?(): AuthStateInfo;
  onAuthStateChange?(cb: (state: AuthStateInfo) => void): () => void;
  retryAuth?(): Promise<AuthStateInfo>;
  restoreSession?(): Promise<AuthStateInfo>;
  signInWithEmail?(email: string, password: string): Promise<AuthActionResult>;
  signUpWithEmail?(email: string, password: string, fullName?: string): Promise<AuthActionResult>;
  resetPasswordForEmail?(email: string): Promise<AuthActionResult>;
  signInAnonymously?(): Promise<AuthActionResult>;
  signOut?(): Promise<void>;
  loadState(): Promise<KaamHisaabState>;
  saveProfile(profile: WorkerProfile): Promise<WorkerProfile>;
  upsertWorkRecord(record: WorkRecord): Promise<WorkRecord>;
  deleteWorkRecord(id: string): Promise<void>;
  upsertTransaction(transaction: FinancialTransaction): Promise<FinancialTransaction>;
  deleteTransaction(id: string): Promise<void>;
  upsertEmployer(employer: Employer): Promise<Employer>;
  deleteEmployer(id: string): Promise<void>;
  resetToDemo(): Promise<KaamHisaabState>;
  exportJson(): Promise<string>;
}
