import type { LanguageCode, SpeechErrorCode } from '@/types/kaamhisaab';

export interface LanguageMetadata {
  code: LanguageCode;
  name: string;
  nativeName: string;
  bcp47: string;
}

export const LANGUAGE_METADATA: Record<LanguageCode, LanguageMetadata> = {
  or: {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    bcp47: 'or-IN',
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    bcp47: 'hi-IN',
  },
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    bcp47: 'en-IN',
  },
};

export interface SampleVoicePhrase {
  id: string;
  label: string;
  phrase: string;
  category: 'work' | 'payment' | 'overtime' | 'advance' | 'balance';
  languageTag: string;
}

export interface TranslationDictionary {
  app: {
    name: string;
    tagline: string;
    demoBadge: string;
    localStorageBadge: string;
    supabaseBadge: string;
    cloudProdBadge: string;
    cloudDemoBadge: string;
    languageLabel: string;
  };
  nav: {
    dashboard: string;
    voice: string;
    work: string;
    ledger: string;
    reports: string;
    history: string;
    profile: string;
  };
  financial: {
    totalEarnings: string;
    paymentsReceived: string;
    outstandingBalance: string;
    workingDays: string;
    advances: string;
    openAdvances: string;
    advanceRecovery: string;
    overtime: string;
    adjustments: string;
    unconfirmed: string;
    confirmed: string;
    dailyWage: string;
    hoursWorked: string;
    overtimeHours: string;
    overtimePay: string;
    netPayableAfterAdvances: string;
    wagePayment: string;
  };
  common: {
    save: string;
    confirmAndSave: string;
    cancel: string;
    edit: string;
    delete: string;
    confirm: string;
    unconfirm: string;
    date: string;
    employer: string;
    selectEmployer: string;
    amount: string;
    notes: string;
    description: string;
    search: string;
    filter: string;
    all: string;
    today: string;
    yesterday: string;
    loading: string;
    noData: string;
    add: string;
    close: string;
    exportJson: string;
    resetDemo: string;
    rupeeSymbol: string;
    hoursShort: string;
    daysUnit: string;
    required: string;
  };
  dashboard: {
    welcomePrefix: string;
    howCalculatedTitle: string;
    howCalculatedToggle: string;
    recentActivity: string;
    quickVoicePrompt: string;
    unconfirmedBanner: string;
    openAdvancesBanner: string;
    noRecentActivity: string;
    viewAll: string;
    employerBreakdown: string;
  };
  work: {
    title: string;
    subtitle: string;
    addWorkTitle: string;
    quickAddEmployer: string;
    employerNamePlaceholder: string;
    siteLocationPlaceholder: string;
    recentRecords: string;
    confirmedToggleLabel: string;
    markConfirmed: string;
    recordSaved: string;
    invalidHoursOrWage: string;
  };
  ledger: {
    title: string;
    subtitle: string;
    addTransactionTitle: string;
    tabAll: string;
    tabWagePayments: string;
    tabAdvances: string;
    tabAdvanceRecoveries: string;
    tabAdjustments: string;
    doubleDeductionWarning: string;
    auditExplanationTitle: string;
    transactionSaved: string;
    invalidAmount: string;
  };
  reports: {
    title: string;
    subtitle: string;
    dailyTab: string;
    weeklyTab: string;
    monthlyTab: string;
    earningsVsPayments: string;
    employerSummary: string;
    period: string;
    days: string;
    hours: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    typeFilter: string;
    employerFilter: string;
    statusFilter: string;
    workEntries: string;
    financialEntries: string;
    confirmDeleteTitle: string;
    confirmDeleteMessage: string;
    editEntryTitle: string;
  };
  profile: {
    title: string;
    subtitle: string;
    workerName: string;
    phone: string;
    trade: string;
    location: string;
    defaultDailyWage: string;
    defaultOvertimeRate: string;
    preferredLanguage: string;
    employerDirectory: string;
    addEmployer: string;
    dataManagement: string;
    supabaseStatusTitle: string;
    supabaseConnected: string;
    supabaseLocalFallback: string;
    authStatusLabel: string;
    authAuthenticating: string;
    authAuthenticated: string;
    authExpired: string;
    authError: string;
    authRetry: string;
    resetDemoConfirm: string;
    profileSaved: string;
  };
  voice: {
    title: string;
    subtitle: string;
    startMic: string;
    stopMic: string;
    tapToSpeak: string;
    statusIdle: string;
    statusListening: string;
    statusProcessing: string;
    statusConfirming: string;
    statusError: string;
    transcriptLabel: string;
    transcriptPlaceholder: string;
    reparseButton: string;
    parseTextButton: string;
    reviewCardTitle: string;
    missingFieldsNotice: string;
    suggestedWageHint: string;
    useSuggestedWage: string;
    confirmAndSave: string;
    discardDraft: string;
    replayResponse: string;
    stopSpeaking: string;
    samplePhrasesTitle: string;
    conversationHistoryTitle: string;
    noHistoryYet: string;
    manualFallbackLink: string;
    intentLabels: {
      log_work: string;
      log_payment: string;
      log_advance: string;
      log_adjustment: string;
      query_balance: string;
      unknown: string;
    };
    fieldLabels: {
      date: string;
      dailyWage: string;
      hoursWorked: string;
      overtimeHours: string;
      overtimePay: string;
      amount: string;
      employer: string;
    };
    prompts: {
      confirmWorkPrefix: string;
      confirmOvertimePrefix: string;
      confirmPaymentPrefix: string;
      confirmAdvancePrefix: string;
      confirmRecoveryPrefix: string;
      confirmAdjustmentPrefix: string;
      askMissingDate: string;
      askMissingWage: string;
      askMissingOvertimePay: string;
      askMissingHours: string;
      askMissingAmount: string;
      askClarification: string;
      savedSuccess: string;
      cancelledMessage: string;
      balanceReplyTemplate: string;
      noEmployerMatched: string;
    };
  };
  errors: Record<SpeechErrorCode, string> & {
    manualEditHint: string;
    genericSaveError: string;
  };
  landing: {
    badge: string;
    title: string;
    tagline: string;
    subtitle: string;
    exploreDemoTitle: string;
    exploreDemoDesc: string;
    exploreDemoCta: string;
    loginTitle: string;
    loginDesc: string;
    loginCta: string;
    demoOfflineNote: string;
    highlights: {
      voiceFirst: { title: string; desc: string };
      transparentLedger: { title: string; desc: string };
      offlineReady: { title: string; desc: string };
    };
  };
  auth: {
    title: string;
    subtitle: string;
    loginTab: string;
    registerTab: string;
    phoneTab: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    signInBtn: string;
    registerBtn: string;
    guestTrialBtn: string;
    guestTrialHint: string;
    phonePlannedBadge: string;
    phonePlannedTitle: string;
    phonePlannedDesc: string;
    phonePlannedSteps: string[];
    supabaseNotConfigured: string;
    checkEmailConfirmation: string;
    backToLanding: string;
    logoutBtn: string;
    switchToLogin: string;
    switchToRegister: string;
    exitDemoBtn: string;
    showPassword: string;
    hidePassword: string;
    forgotPassword: string;
    forgotPasswordTitle: string;
    forgotPasswordDesc: string;
    sendResetLink: string;
    resetEmailSent: string;
    backToSignIn: string;
    orDivider: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    signingIn: string;
    creatingAccount: string;
    startingGuest: string;
    sendingReset: string;
    validation: {
      emailRequired: string;
      invalidEmail: string;
      passwordRequired: string;
      passwordTooShort: string;
      nameRequired: string;
    };
    errors: {
      invalid_credentials: string;
      email_not_confirmed: string;
      user_already_exists: string;
      weak_password: string;
      rate_limit: string;
      network_error: string;
      not_configured: string;
      unknown: string;
    };
  };
}

export const SAMPLE_VOICE_PHRASES: Record<LanguageCode, SampleVoicePhrase[]> = {
  or: [
    {
      id: 'or-work-1',
      label: 'Odia · Work (8 hrs)',
      phrase: 'ଆଜି ମୁଁ ୮ ଘଣ୍ଟା କାମ କରିଛି।',
      category: 'work',
      languageTag: 'ଓଡ଼ିଆ',
    },
    {
      id: 'or-overtime-1',
      label: 'Odia · Overtime',
      phrase: 'କାଲି ୨ ଘଣ୍ଟା ଓଭରଟାଇମ୍',
      category: 'overtime',
      languageTag: 'ଓଡ଼ିଆ',
    },
    {
      id: 'or-advance-1',
      label: 'Odia · Advance',
      phrase: '୧୦୦୦ ଟଙ୍କା ଅଗ୍ରୀମ ନେଇଛି',
      category: 'advance',
      languageTag: 'ଓଡ଼ିଆ',
    },
    {
      id: 'or-payment-mix',
      label: 'Odia-English · Payment',
      phrase: 'Aji mora payment 500 rupees hela.',
      category: 'payment',
      languageTag: 'Odia + EN',
    },
    {
      id: 'or-balance-mix',
      label: 'Odia-English · Balance',
      phrase: 'Mora hisaab kete?',
      category: 'balance',
      languageTag: 'Odia + EN',
    },
  ],
  hi: [
    {
      id: 'hi-work-1',
      label: 'Hindi · Work + Wage',
      phrase: 'आज मैंने ८ घंटे काम किया है और मेरी मजदूरी ५०० रुपये है।',
      category: 'work',
      languageTag: 'हिन्दी',
    },
    {
      id: 'hi-overtime-1',
      label: 'Hinglish · Overtime',
      phrase: 'Kal 2 ghanta overtime kiya 150 rupaye',
      category: 'overtime',
      languageTag: 'Hinglish',
    },
    {
      id: 'hi-advance-1',
      label: 'Hinglish · Advance',
      phrase: 'Advance 1000 liya',
      category: 'advance',
      languageTag: 'Hinglish',
    },
    {
      id: 'hi-balance-1',
      label: 'Hindi · Balance',
      phrase: 'मेरा हिसाब कितना बाकी है?',
      category: 'balance',
      languageTag: 'हिन्दी',
    },
    {
      id: 'hi-payment-1',
      label: 'Odia-English · Payment',
      phrase: 'Aji mora payment 500 rupees hela.',
      category: 'payment',
      languageTag: 'Odia + EN',
    },
  ],
  en: [
    {
      id: 'en-work-1',
      label: 'English · Work + Wage',
      phrase: 'Today I worked 8 hours at Kalinga Infra for 600 rupees',
      category: 'work',
      languageTag: 'EN',
    },
    {
      id: 'en-overtime-1',
      label: 'Hinglish · Overtime',
      phrase: 'Kal 2 ghanta overtime kiya 150 rupaye',
      category: 'overtime',
      languageTag: 'Hinglish',
    },
    {
      id: 'en-payment-1',
      label: 'Odia-English · Payment',
      phrase: 'Aji mora payment 500 rupees hela.',
      category: 'payment',
      languageTag: 'Odia + EN',
    },
    {
      id: 'en-advance-1',
      label: 'English · Advance',
      phrase: 'Took 1000 rupees advance today',
      category: 'advance',
      languageTag: 'EN',
    },
    {
      id: 'en-balance-1',
      label: 'English · Balance',
      phrase: 'What is my balance?',
      category: 'balance',
      languageTag: 'EN',
    },
  ],
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  or: {
    app: {
      name: 'କାମହିସାବ',
      tagline: 'ଆପଣଙ୍କ କାମ। ଆପଣଙ୍କ ମଜୁରି। ଆପଣଙ୍କ ସ୍ୱର।',
      demoBadge: 'ଡେମୋ ଡାଟା',
      localStorageBadge: 'ଲୋକାଲ୍ ସେଭ୍',
      supabaseBadge: 'କ୍ଲାଉଡ୍ ସିଙ୍କ୍',
      cloudProdBadge: 'କ୍ଲାଉଡ୍ ସିଙ୍କ୍ (Supabase)',
      cloudDemoBadge: 'କ୍ଲାଉଡ୍ ଡେମୋ (Supabase)',
      languageLabel: 'ଭାଷା',
    },
    nav: {
      dashboard: 'ଡ୍ୟାସବୋର୍ଡ',
      voice: 'ଭଏସ୍',
      work: 'କାମ',
      ledger: 'ଖାତା',
      reports: 'ରିପୋର୍ଟ',
      history: 'ଇତିହାସ',
      profile: 'ପ୍ରୋଫାଇଲ୍',
    },
    financial: {
      totalEarnings: 'ମୋଟ ରୋଜଗାର',
      paymentsReceived: 'ମିଳିଥିବା ଟଙ୍କା',
      outstandingBalance: 'ବାକି ଟଙ୍କା',
      workingDays: 'କାମ ଦିନ',
      advances: 'ଅଗ୍ରୀମ',
      openAdvances: 'ବାକି ଅଗ୍ରୀମ',
      advanceRecovery: 'ଅଗ୍ରୀମ କଟା',
      overtime: 'ଓଭରଟାଇମ୍',
      adjustments: 'ସଂଶୋଧନ',
      unconfirmed: 'ଅନିଶ୍ଚିତ',
      confirmed: 'ନିଶ୍ଚିତ',
      dailyWage: 'ଦୈନିକ ମଜୁରି',
      hoursWorked: 'କାମ ଘଣ୍ଟା',
      overtimeHours: 'ଓଭରଟାଇମ୍ ଘଣ୍ଟା',
      overtimePay: 'ଓଭରଟାଇମ୍ ଟଙ୍କା',
      netPayableAfterAdvances: 'ଅଗ୍ରୀମ କାଟି ନିଟ୍ ବାକି',
      wagePayment: 'ମଜୁରି ପେମେଣ୍ଟ',
    },
    common: {
      save: 'ସେଭ୍ କରନ୍ତୁ',
      confirmAndSave: 'ନିଶ୍ଚିତ କରି ସେଭ୍ କରନ୍ତୁ',
      cancel: 'ବାତିଲ୍',
      edit: 'ବଦଳାନ୍ତୁ',
      delete: 'ଲିଭାନ୍ତୁ',
      confirm: 'ନିଶ୍ଚିତ କରନ୍ତୁ',
      unconfirm: 'ଅନିଶ୍ଚିତ କରନ୍ତୁ',
      date: 'ତାରିଖ',
      employer: 'ମାଲିକ / ସାଇଟ୍',
      selectEmployer: 'ମାଲିକ ବାଛନ୍ତୁ',
      amount: 'ଟଙ୍କା (₹)',
      notes: 'ଟିପ୍ପଣୀ',
      description: 'ବିବରଣୀ',
      search: 'ଖୋଜନ୍ତୁ',
      filter: 'ଫିଲ୍ଟର୍',
      all: 'ସବୁ',
      today: 'ଆଜି',
      yesterday: 'ଗତକାଲି',
      loading: 'ଲୋଡ୍ ହେଉଛି...',
      noData: 'କୌଣସି ତଥ୍ୟ ନାହିଁ',
      add: 'ଯୋଡ଼ନ୍ତୁ',
      close: 'ବନ୍ଦ କରନ୍ତୁ',
      exportJson: 'JSON ଏକ୍ସପୋର୍ଟ',
      resetDemo: 'ଡେମୋ ଡାଟା ରିସେଟ୍',
      rupeeSymbol: '₹',
      hoursShort: 'ଘଣ୍ଟା',
      daysUnit: 'ଦିନ',
      required: 'ଆବଶ୍ୟକ',
    },
    dashboard: {
      welcomePrefix: 'ନମସ୍କାର',
      howCalculatedTitle: 'ଏହି ହିସାବ କେମିତି ହୋଇଛି?',
      howCalculatedToggle: 'ହିସାବ ବିବରଣୀ ଦେଖନ୍ତୁ',
      recentActivity: 'ସାମ୍ପ୍ରତିକ କାମ ଓ ଦେଣନେଣ',
      quickVoicePrompt: 'ମାଇକ୍ ଦବାଇ ଆପଣଙ୍କ ଆଜିର କାମ କିମ୍ବା ଟଙ୍କା କହନ୍ତୁ',
      unconfirmedBanner: 'ଅନିଶ୍ଚିତ ଏଣ୍ଟ୍ରି ଅଛି — ନିଶ୍ଚିତ କରିବା ପର୍ଯ୍ୟନ୍ତ ବାକି ହିସାବରେ ଯୋଡ଼ାଯିବ ନାହିଁ।',
      openAdvancesBanner: 'ଅଗ୍ରୀମ ବାକି ଅଛି',
      noRecentActivity: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି କାମ କିମ୍ବା ଦେଣନେଣ ନାହିଁ।',
      viewAll: 'ସବୁ ଦେଖନ୍ତୁ',
      employerBreakdown: 'ମାଲିକ ଅନୁଯାୟୀ ହିସାବ',
    },
    work: {
      title: 'କାମ ରେକର୍ଡ',
      subtitle: 'ଦୈନିକ କାମ, ମଜୁରି ଏବଂ ଓଭରଟାଇମ୍ ଲେଖନ୍ତୁ',
      addWorkTitle: 'ନୂଆ କାମ ଯୋଡ଼ନ୍ତୁ',
      quickAddEmployer: 'ନୂଆ ମାଲିକ ଯୋଡ଼ନ୍ତୁ',
      employerNamePlaceholder: 'ମାଲିକ କିମ୍ବା ଠିକାଦାରଙ୍କ ନାମ',
      siteLocationPlaceholder: 'ସାଇଟ୍ ସ୍ଥାନ (ଇଚ୍ଛାଧୀନ)',
      recentRecords: 'ସାମ୍ପ୍ରତିକ କାମ ତାଲିକା',
      confirmedToggleLabel: 'ଏହି କାମ ନିଶ୍ଚିତ ହୋଇଛି (ବାକି ହିସାବରେ ଯୋଡ଼ିବାକୁ)',
      markConfirmed: 'ନିଶ୍ଚିତ କରନ୍ତୁ',
      recordSaved: 'କାମ ରେକର୍ଡ ସେଭ୍ ହେଲା।',
      invalidHoursOrWage: 'ଦୟାକରି ସଠିକ୍ କାମ ଘଣ୍ଟା କିମ୍ବା ଓଭରଟାଇମ୍ ଏବଂ ମଜୁରି ଦିଅନ୍ତୁ।',
    },
    ledger: {
      title: 'ଟଙ୍କା ଖାତା',
      subtitle: 'ମଜୁରି ପେମେଣ୍ଟ, ଅଗ୍ରୀମ, ଅଗ୍ରୀମ କଟା ଏବଂ ସଂଶୋଧନ',
      addTransactionTitle: 'ନୂଆ ଦେଣନେଣ ଯୋଡ଼ନ୍ତୁ',
      tabAll: 'ସବୁ',
      tabWagePayments: 'ମଜୁରି ପେମେଣ୍ଟ',
      tabAdvances: 'ଅଗ୍ରୀମ (Advance)',
      tabAdvanceRecoveries: 'ଅଗ୍ରୀମ କଟା',
      tabAdjustments: 'ସଂଶୋଧନ',
      doubleDeductionWarning:
        'ସତର୍କତା: ଅଗ୍ରୀମ ନେବା ସମୟରେ କେବଳ "ଅଗ୍ରୀମ" ବାଛନ୍ତୁ। ମଜୁରିରୁ ଟଙ୍କା କଟିଲେ "ଅଗ୍ରୀମ କଟା" ଲେଖନ୍ତୁ — ଦୁଇଥର କଟାଯିବ ନାହିଁ।',
      auditExplanationTitle: 'ବାକି ଟଙ୍କା ହିସାବ ନିୟମ',
      transactionSaved: 'ଦେଣନେଣ ସେଭ୍ ହେଲା।',
      invalidAmount: 'ଦୟାକରି ୦ ରୁ ଅଧିକ ସଠିକ୍ ଟଙ୍କା ଦିଅନ୍ତୁ।',
    },
    reports: {
      title: 'ଆୟ ଓ ହିସାବ ରିପୋର୍ଟ',
      subtitle: 'ଦୈନିକ, ସାପ୍ତାହିକ ଏବଂ ମାସିକ ରୋଜଗାର ବିବରଣୀ',
      dailyTab: 'ଦୈନିକ',
      weeklyTab: 'ସାପ୍ତାହିକ',
      monthlyTab: 'ମାସିକ',
      earningsVsPayments: 'ରୋଜଗାର ବନାମ ମିଳିଥିବା ଟଙ୍କା',
      employerSummary: 'ମାଲିକ ଅନୁଯାୟୀ ସାରାଂଶ',
      period: 'ସମୟ',
      days: 'ଦିନ',
      hours: 'ଘଣ୍ଟା',
    },
    history: {
      title: 'ସମ୍ପୂର୍ଣ୍ଣ ଇତିହାସ',
      subtitle: 'ସମସ୍ତ କାମ ଓ ଟଙ୍କା ଦେଣନେଣ ଖୋଜନ୍ତୁ ଏବଂ ସୁଧାରନ୍ତୁ',
      searchPlaceholder: 'ମାଲିକ, ଟିପ୍ପଣୀ କିମ୍ବା ତାରିଖ ଖୋଜନ୍ତୁ...',
      typeFilter: 'ପ୍ରକାର',
      employerFilter: 'ମାଲିକ',
      statusFilter: 'ସ୍ଥିତି',
      workEntries: 'କାମ ରେକର୍ଡ',
      financialEntries: 'ଟଙ୍କା ଦେଣନେଣ',
      confirmDeleteTitle: 'ଏଣ୍ଟ୍ରି ଲିଭାଇବେ କି?',
      confirmDeleteMessage: 'ଏହି ରେକର୍ଡ ଲିଭାଇଲେ ପୁଣି ଫେରିବ ନାହିଁ।',
      editEntryTitle: 'ରେକର୍ଡ ସୁଧାରନ୍ତୁ',
    },
    profile: {
      title: 'ମୋ ପ୍ରୋଫାଇଲ୍ ଓ ସେଟିଂସ୍',
      subtitle: 'ମଜୁରି ଦର, ଭାଷା, ମାଲିକ ତାଲିକା ଏବଂ ଡାଟା ପରିଚାଳନା',
      workerName: 'ନାମ',
      phone: 'ଫୋନ୍ ନମ୍ବର',
      trade: 'କାମ / ପେସା',
      location: 'ସ୍ଥାନ / ସହର',
      defaultDailyWage: 'ସାଧାରଣ ଦୈନିକ ମଜୁରି (₹)',
      defaultOvertimeRate: 'ଘଣ୍ଟା ପ୍ରତି ଓଭରଟାଇମ୍ ଦର (₹)',
      preferredLanguage: 'ପସନ୍ଦର ଭାଷା',
      employerDirectory: 'ମାଲିକ ତାଲିକା',
      addEmployer: 'ମାଲିକ ଯୋଡ଼ନ୍ତୁ',
      dataManagement: 'ଡାଟା ପରିଚାଳନା',
      supabaseStatusTitle: 'କ୍ଲାଉଡ୍ ଡାଟାବେସ୍ ସ୍ଥିତି',
      supabaseConnected: 'Supabase ସଂଯୁକ୍ତ ଅଛି।',
      supabaseLocalFallback: 'ଲୋକାଲ୍ ବ୍ରାଉଜର୍ ମୋଡ୍ (ଡେମୋ/ଅଫଲାଇନ୍)।',
      authStatusLabel: 'କ୍ଲାଉଡ୍ ସେସନ୍ ସ୍ଥିତି',
      authAuthenticating: 'ସଂଯୋଗ ହେଉଛି...',
      authAuthenticated: 'ସୁରକ୍ଷିତ କ୍ଲାଉଡ୍ ସେସନ୍ ସକ୍ରିୟ',
      authExpired: 'ସେସନ୍ ସମୟ ଶେଷ ହୋଇଛି — ପୁଣି ସଂଯୋଗ କରନ୍ତୁ',
      authError: 'କ୍ଲାଉଡ୍ ସଂଯୋଗ ବିଫଳ ହେଲା',
      authRetry: 'ପୁଣି ସଂଯୋଗ କରନ୍ତୁ',
      resetDemoConfirm: 'ସମସ୍ତ ଡାଟା ଡେମୋ ଅବସ୍ଥାକୁ ଫେରାଇବେ କି?',
      profileSaved: 'ପ୍ରୋଫାଇଲ୍ ସେଭ୍ ହେଲା।',
    },
    voice: {
      title: 'ଭଏସ୍ ହିସାବ ସହାୟକ',
      subtitle: 'ଓଡ଼ିଆ, ହିନ୍ଦୀ କିମ୍ବା ଇଂରାଜୀରେ କହନ୍ତୁ — ସେଭ୍ କରିବା ଆଗରୁ ଯାଞ୍ଚ କରନ୍ତୁ',
      startMic: 'କହିବା ଆରମ୍ଭ କରନ୍ତୁ',
      stopMic: 'ବନ୍ଦ କରନ୍ତୁ',
      tapToSpeak: 'ମାଇକ୍ ଦବାଇ କହନ୍ତୁ',
      statusIdle: 'ଶୁଣିବା ପାଇଁ ପ୍ରସ୍ତୁତ',
      statusListening: 'ଶୁଣୁଛି... କହନ୍ତୁ',
      statusProcessing: 'ବୁଝୁଛି...',
      statusConfirming: 'ଲେଖା ପ୍ରସ୍ତୁତ — ଯାଞ୍ଚ କରି ନିଶ୍ଚିତ କରନ୍ତୁ',
      statusError: 'ମାଇକ୍ ସମସ୍ୟା — ତଳେ ଟାଇପ୍ କରନ୍ତୁ',
      transcriptLabel: 'ଆପଣ ଯାହା କହିଲେ (ଏଠାରେ ସୁଧାରି ପାରିବେ)',
      transcriptPlaceholder: 'ଏଠାରେ ଟାଇପ୍ କରନ୍ତୁ କିମ୍ବା ମାଇକ୍ ବ୍ୟବହାର କରନ୍ତୁ...',
      reparseButton: 'ପୁଣି ବୁଝନ୍ତୁ',
      parseTextButton: 'ଲେଖାରୁ ହିସାବ ବାହାର କରନ୍ତୁ',
      reviewCardTitle: 'ଯାଞ୍ଚ ଓ ନିଶ୍ଚିତ କରନ୍ତୁ',
      missingFieldsNotice: 'କିଛି ତଥ୍ୟ ବାକି ଅଛି — ଦୟାକରି ତଳେ ପୂରଣ କରନ୍ତୁ:',
      suggestedWageHint: 'ଆପଣଙ୍କ ସାଧାରଣ ମଜୁରି ₹{amount}। ଏହାକୁ ବ୍ୟବହାର କରିବେ କି?',
      useSuggestedWage: '₹{amount} ମଜୁରି ବାଛନ୍ତୁ',
      confirmAndSave: 'ନିଶ୍ଚିତ କରି ସେଭ୍ କରନ୍ତୁ',
      discardDraft: 'ବାତିଲ୍ କରନ୍ତୁ',
      replayResponse: 'ପୁଣି ଶୁଣନ୍ତୁ',
      stopSpeaking: 'କହିବା ବନ୍ଦ କରନ୍ତୁ',
      samplePhrasesTitle: 'ଉଦାହରଣ ବାକ୍ୟ (କ୍ଲିକ୍ କରି ପରୀକ୍ଷା କରନ୍ତୁ)',
      conversationHistoryTitle: 'କଥାବାର୍ତ୍ତା ଇତିହାସ',
      noHistoryYet: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଭଏସ୍ କଥାବାର୍ତ୍ତା ହୋଇନାହିଁ।',
      manualFallbackLink: 'କିମ୍ବା ହାତରେ ଫର୍ମରେ ଲେଖନ୍ତୁ',
      intentLabels: {
        log_work: 'କାମ ଲେଖିବା',
        log_payment: 'ପେମେଣ୍ଟ ଲେଖିବା',
        log_advance: 'ଅଗ୍ରୀମ ଲେଖିବା',
        log_adjustment: 'ସଂଶୋଧନ ଲେଖିବା',
        query_balance: 'ବାକି ହିସାବ ଜାଣିବା',
        unknown: 'ସ୍ପଷ୍ଟ ହୋଇନାହିଁ',
      },
      fieldLabels: {
        date: 'ତାରିଖ',
        dailyWage: 'ଦୈନିକ ମଜୁରି (₹)',
        hoursWorked: 'କାମ ଘଣ୍ଟା',
        overtimeHours: 'ଓଭରଟାଇମ୍ ଘଣ୍ଟା',
        overtimePay: 'ଓଭରଟାଇମ୍ ଟଙ୍କା (₹)',
        amount: 'ଟଙ୍କା (₹)',
        employer: 'ମାଲିକ',
      },
      prompts: {
        confirmWorkPrefix: 'କାମ ରେକର୍ଡ:',
        confirmOvertimePrefix: 'ଓଭରଟାଇମ୍ ରେକର୍ଡ:',
        confirmPaymentPrefix: 'ମିଳିଥିବା ପେମେଣ୍ଟ:',
        confirmAdvancePrefix: 'ଅଗ୍ରୀମ:',
        confirmRecoveryPrefix: 'ଅଗ୍ରୀମ କଟା:',
        confirmAdjustmentPrefix: 'ସଂଶୋଧନ:',
        askMissingDate: 'କେଉଁ ତାରିଖର ହିସାବ (ଆଜି, ଗତକାଲି କିମ୍ବା ତାରିଖ) କହନ୍ତୁ କିମ୍ବା ବାଛନ୍ତୁ।',
        askMissingWage: 'ଦୈନିକ ମଜୁରି କେତେ ଟଙ୍କା (ଆପଣଙ୍କ ସାଧାରଣ ଦର ₹{wage})? ଦୟାକରି ନିଶ୍ଚିତ କରନ୍ତୁ।',
        askMissingOvertimePay: 'ଓଭରଟାଇମ୍ ପାଇଁ କେତେ ଟଙ୍କା (ଅନୁମାନିତ ₹{suggested})? ଦୟାକରି ନିଶ୍ଚିତ କରନ୍ତୁ।',
        askMissingHours: 'କେତେ ଘଣ୍ଟା କାମ କଲେ?',
        askMissingAmount: 'କେତେ ଟଙ୍କା ହେଲା?',
        askClarification: 'ମୁଁ ଠିକ୍ ବୁଝିପାରିଲି ନାହିଁ। ଦୟାକରି କାମ ଘଣ୍ଟା, ଟଙ୍କା ଓ ତାରିଖ ସ୍ପଷ୍ଟ କରି କହନ୍ତୁ କିମ୍ବା ତଳେ ସୁଧାରନ୍ତୁ।',
        savedSuccess: 'ଆପଣଙ୍କ ହିସାବ ସୁରକ୍ଷିତ ଭାବେ ସେଭ୍ ହେଲା।',
        cancelledMessage: 'ଏହି ଡ୍ରାଫ୍ଟ ବାତିଲ୍ କରାଗଲା।',
        balanceReplyTemplate:
          'ଆପଣଙ୍କ ମୋଟ ରୋଜଗାର ₹{earnings}, ମିଳିଥିବା ଟଙ୍କା ₹{paid}, ଏବଂ ବାକି ଟଙ୍କା ₹{outstanding}। ବାକି ଅଗ୍ରୀମ ₹{advances}।',
        noEmployerMatched: 'ମାଲିକଙ୍କ ନାମ ଉଲ୍ଲେଖ ହୋଇନାହିଁ — ତଳୁ ବାଛିପାରିବେ।',
      },
    },
    errors: {
      'permission-denied': 'ମାଇକ୍ରୋଫୋନ୍ ଅନୁମତି ମନା କରାଯାଇଛି। ବ୍ରାଉଜର୍ ସେଟିଂସ୍‌ରେ ଅନୁମତି ଦିଅନ୍ତୁ କିମ୍ବା ତଳେ ଟାଇପ୍ କରନ୍ତୁ।',
      'service-not-allowed': 'ବ୍ରାଉଜର୍ ଭଏସ୍ ସେବା ଉପଲବ୍ଧ ନାହିଁ। ଦୟାକରି ତଳେ ଟାଇପ୍ କରନ୍ତୁ।',
      'not-supported': 'ଏହି ବ୍ରାଉଜର୍ ଭଏସ୍ ଚିହ୍ନଟକୁ ସମର୍ଥନ କରୁନାହିଁ। ଦୟାକରି ତଳେ ଟାଇପ୍ କରନ୍ତୁ।',
      'language-not-supported': 'ଏହି ବ୍ରାଉଜର୍‌ରେ ଓଡ଼ିଆ ଭଏସ୍ ଚିହ୍ନଟ ଉପଲବ୍ଧ ନାହିଁ। ଆପଣ ଓଡ଼ିଆ/ଇଂରାଜୀରେ ତଳେ ଟାଇପ୍ କରିପାରିବେ।',
      'no-speech': 'କୌଣସି ସ୍ୱର ଶୁଣାଗଲା ନାହିଁ କିମ୍ବା ଚାରିପାଖରେ ଶବ୍ଦ ବେଶୀ ଅଛି। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ କିମ୍ବା ଟାଇପ୍ କରନ୍ତୁ।',
      'audio-capture': 'ମାଇକ୍ରୋଫୋନ୍ ମିଳିଲା ନାହିଁ। ମାଇକ୍ ଯାଞ୍ଚ କରନ୍ତୁ କିମ୍ବା ତଳେ ଟାଇପ୍ କରନ୍ତୁ।',
      network: 'ଇଣ୍ଟରନେଟ୍ ସମସ୍ୟା ଯୋଗୁଁ ଭଏସ୍ କାମ କଲା ନାହିଁ। ଆପଣ ଅଫଲାଇନ୍‌ରେ ତଳେ ଟାଇପ୍ କରିପାରିବେ।',
      aborted: 'ଭଏସ୍ ଶୁଣା ବନ୍ଦ କରାଗଲା।',
      unknown: 'ଭଏସ୍ ଚିହ୍ନଟରେ ସମସ୍ୟା ହେଲା। ଦୟାକରି ତଳେ ଟାଇପ୍ କରନ୍ତୁ।',
      manualEditHint: 'ଆପଣ ତଳେ ଥିବା ବାକ୍ସରେ ସିଧାସଳଖ ଲେଖି "ଲେଖାରୁ ହିସାବ ବାହାର କରନ୍ତୁ" ଦବାଇ ପାରିବେ।',
      genericSaveError: 'ସେଭ୍ କରିବା ସମୟରେ ତ୍ରୁଟି ହେଲା। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',
    },
    landing: {
      badge: 'ଓଡ଼ିଆ · हिन्दी · English',
      title: 'କାମହିସାବ',
      tagline: 'ଆପଣଙ୍କ କାମ। ଆପଣଙ୍କ ମଜୁରି। ଆପଣଙ୍କ ସ୍ୱର।',
      subtitle:
        'ଦୈନିକ ମଜୁରି, ଓଭରଟାଇମ୍, ଅଗ୍ରୀମ ଏବଂ ବାକି ଟଙ୍କାର ସରଳ ଓ ସ୍ପଷ୍ଟ ହିସାବ — ନିଜ ଭାଷାରେ କହି କିମ୍ବା ଲେଖି ରଖନ୍ତୁ।',
      exploreDemoTitle: 'ଡେମୋ ଦେଖନ୍ତୁ (ସାଇନ୍ ଇନ୍ ବିନା)',
      exploreDemoDesc:
        'ରମେଶ ମାଝୀଙ୍କ ନମୁନା କାମ, ପେମେଣ୍ଟ ଏବଂ ଭଏସ୍ ହିସାବ ସହିତ ସଙ୍ଗେ ସଙ୍ଗେ ଆପ୍ ଚଲାଇ ଦେଖନ୍ତୁ।',
      exploreDemoCta: 'ଡେମୋ ଆରମ୍ଭ କରନ୍ତୁ',
      loginTitle: 'ମୋ ନିଜ ହିସାବ (କ୍ଲାଉଡ୍ ସିଙ୍କ୍)',
      loginDesc:
        'ନିଜ ଖାତାରେ ଲଗ୍ ଇନ୍ କିମ୍ବା ନୂଆ ଖାତା ଖୋଲି ଆପଣଙ୍କ ଅସଲି କାମ ଓ ମଜୁରି ସୁରକ୍ଷିତ ରଖନ୍ତୁ।',
      loginCta: 'ଲଗ୍ ଇନ୍ / ନୂଆ ଖାତା',
      demoOfflineNote: 'ଡେମୋ ତଥ୍ୟ କେବଳ ଆପଣଙ୍କ ବ୍ରାଉଜର୍‌ରେ ସେଭ୍ ରହେ ଏବଂ ଅଫଲାଇନ୍‌ରେ ମଧ୍ୟ କାମ କରେ।',
      highlights: {
        voiceFirst: {
          title: 'ଭଏସ୍ ଦ୍ୱାରା ହିସାବ',
          desc: 'ଓଡ଼ିଆ, ହିନ୍ଦୀ କିମ୍ବା ଇଂରାଜୀରେ କହନ୍ତୁ — ସେଭ୍ ଆଗରୁ ଯାଞ୍ଚ କରି ନିଶ୍ଚିତ କରନ୍ତୁ।',
        },
        transparentLedger: {
          title: 'ସ୍ପଷ୍ଟ ଟଙ୍କା ଖାତା',
          desc: 'ମଜୁରି, ଅଗ୍ରୀମ ଏବଂ ଅଗ୍ରୀମ କଟା ଅଲଗା ଦେଖନ୍ତୁ — କେବେ ଦୁଇଥର କଟା ହେବ ନାହିଁ।',
        },
        offlineReady: {
          title: 'ସହଜ ଓ ସୁରକ୍ଷିତ',
          desc: 'ମୋବାଇଲ୍‌ରେ ସହଜରେ ଚାଲେ ଏବଂ ନିଜ ଖାତାରେ ଡାଟା ସୁରକ୍ଷିତ ରହେ।',
        },
      },
    },
    auth: {
      title: 'ଆପଣଙ୍କ କାମହିସାବ ଖାତା',
      subtitle: 'ନିଜର କାମ ଓ ମଜୁରି ହିସାବ ସୁରକ୍ଷିତ ରଖିବାକୁ ସାଇନ୍ ଇନ୍ କରନ୍ତୁ',
      loginTab: 'ଲଗ୍ ଇନ୍',
      registerTab: 'ନୂଆ ଖାତା',
      phoneTab: 'ଫୋନ୍ OTP',
      nameLabel: 'ଆପଣଙ୍କ ନାମ',
      emailLabel: 'ଇମେଲ୍ ଠିକଣା',
      passwordLabel: 'ପାସୱାର୍ଡ',
      signInBtn: 'ଲଗ୍ ଇନ୍ କରନ୍ତୁ',
      registerBtn: 'ନୂଆ ଖାତା ଖୋଲନ୍ତୁ',
      guestTrialBtn: 'ଅତିଥି ଭାବେ ଚଲାନ୍ତୁ (ବିନା ଇମେଲ୍)',
      guestTrialHint: 'ଏହି ଡିଭାଇସ୍‌ରେ ପରୀକ୍ଷା ପାଇଁ ଅସ୍ଥାୟୀ କ୍ଲାଉଡ୍ ଖାତା।',
      phonePlannedBadge: 'ଶୀଘ୍ର ଆସୁଛି',
      phonePlannedTitle: 'ଫୋନ୍ OTP ଲଗ୍ ଇନ୍ (ଆଗାମୀ ସୁବିଧା)',
      phonePlannedDesc:
        'ଏବେ ଇମେଲ୍ କିମ୍ବା ଅତିଥି ମୋଡ୍ ବ୍ୟବହାର କରନ୍ତୁ। SMS OTP ପାଇଁ ନିମ୍ନଲିଖିତ ସେଟଅପ୍ ଆବଶ୍ୟକ:',
      phonePlannedSteps: [
        'Supabase Authentication ରେ Phone ପ୍ରୋଭାଇଡର୍ ଚାଲୁ କରନ୍ତୁ',
        'Twilio କିମ୍ବା MSG91 SMS OTP ସେବା ସଂଯୋଗ କରନ୍ତୁ',
        'ଭାରତୀୟ (+91) ମୋବାଇଲ୍ ନମ୍ବର OTP ପରୀକ୍ଷା କରନ୍ତୁ',
      ],
      supabaseNotConfigured:
        'କ୍ଲାଉଡ୍ ଲଗ୍ ଇନ୍ (Supabase) ଏବେ କନଫିଗର୍ ହୋଇନାହିଁ। ଦୟାକରି ଡେମୋ ମୋଡ୍ ବ୍ୟବହାର କରନ୍ତୁ କିମ୍ବା .env ସେଟ୍ କରନ୍ତୁ।',
      checkEmailConfirmation:
        'ଖାତା ଖୋଲାଯାଇଛି! ଦୟାକରି ଆପଣଙ୍କ ଇମେଲ୍ ଯାଞ୍ଚ କରି ନିଶ୍ଚିତ କରିବା ପରେ ଲଗ୍ ଇନ୍ କରନ୍ତୁ।',
      backToLanding: 'ମୂଳ ପୃଷ୍ଠାକୁ ଫେରନ୍ତୁ',
      logoutBtn: 'ଲଗ୍ ଆଉଟ୍',
      switchToLogin: 'ନିଜ ଖାତାରେ ଲଗ୍ ଇନ୍ କରନ୍ତୁ',
      switchToRegister: 'ନୂଆ ଖାତା ଖୋଲନ୍ତୁ',
      exitDemoBtn: 'ଡେମୋ ବନ୍ଦ କରନ୍ତୁ',
      showPassword: 'ପାସୱାର୍ଡ ଦେଖାନ୍ତୁ',
      hidePassword: 'ପାସୱାର୍ଡ ଲୁଚାନ୍ତୁ',
      forgotPassword: 'ପାସୱାର୍ଡ ଭୁଲିଗଲେ କି?',
      forgotPasswordTitle: 'ପାସୱାର୍ଡ ରିସେଟ୍ କରନ୍ତୁ',
      forgotPasswordDesc: 'ଆପଣଙ୍କ ଇମେଲ୍ ଠିକଣା ଦିଅନ୍ତୁ, ଆମେ ପାସୱାର୍ଡ ରିସେଟ୍ ଲିଙ୍କ ପଠାଇବୁ।',
      sendResetLink: 'ରିସେଟ୍ ଲିଙ୍କ ପଠାନ୍ତୁ',
      resetEmailSent: 'ଯଦି ଏହି ଇମେଲ୍‌ରେ ଖାତା ଅଛି, ତେବେ ପାସୱାର୍ଡ ରିସେଟ୍ ଲିଙ୍କ ପଠାଯାଇଛି।',
      backToSignIn: 'ଲଗ୍ ଇନ୍ କୁ ଫେରନ୍ତୁ',
      orDivider: 'କିମ୍ବା',
      namePlaceholder: 'ଉଦା. ରମେଶ ମାଝୀ',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'ଅତିକମରେ ୬ ଅକ୍ଷର',
      signingIn: 'ଲଗ୍ ଇନ୍ ହେଉଛି...',
      creatingAccount: 'ଖାତା ଖୋଲାଯାଉଛି...',
      startingGuest: 'ଅତିଥି ସେସନ୍ ଆରମ୍ଭ ହେଉଛି...',
      sendingReset: 'ପଠାଯାଉଛି...',
      validation: {
        emailRequired: 'ଦୟାକରି ଇମେଲ୍ ଠିକଣା ଲେଖନ୍ତୁ।',
        invalidEmail: 'ଦୟାକରି ଏକ ସଠିକ୍ ଇମେଲ୍ ଠିକଣା ଦିଅନ୍ତୁ।',
        passwordRequired: 'ଦୟାକରି ପାସୱାର୍ଡ ଲେଖନ୍ତୁ।',
        passwordTooShort: 'ପାସୱାର୍ଡ ଅତିକମରେ ୬ ଅକ୍ଷରର ହେବା ଆବଶ୍ୟକ।',
        nameRequired: 'ଦୟାକରି ଆପଣଙ୍କ ନାମ ଲେଖନ୍ତୁ।',
      },
      errors: {
        invalid_credentials: 'ଇମେଲ୍ କିମ୍ବା ପାସୱାର୍ଡ ଭୁଲ୍ ଅଛି। ଯଦି ଆପଣ ନୂଆ ଅଛନ୍ତି, ତେବେ ପ୍ରଥମେ "ନୂଆ ଖାତା" ଖୋଲନ୍ତୁ।',
        email_not_confirmed: 'ଆପଣଙ୍କ ଇମେଲ୍ ଏପର୍ଯ୍ୟନ୍ତ ନିଶ୍ଚିତ ହୋଇନାହିଁ। ଦୟାକରି ଇମେଲ୍ ଇନବକ୍ସ ଯାଞ୍ଚ କରନ୍ତୁ।',
        user_already_exists: 'ଏହି ଇମେଲ୍‌ରେ ପୂର୍ବରୁ ଏକ ଖାତା ଅଛି। ଦୟାକରି ଲଗ୍ ଇନ୍ କରନ୍ତୁ।',
        weak_password: 'ପାସୱାର୍ଡ ଅତ୍ୟଧିକ ଦୁର୍ବଳ। ଅତିକମରେ ୬ ଅକ୍ଷର ବ୍ୟବହାର କରନ୍ତୁ।',
        rate_limit: 'ଅତ୍ୟଧିକ ପ୍ରୟାସ ହୋଇଛି। ଦୟାକରି କିଛି ସମୟ ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',
        network_error: 'ଇଣ୍ଟରନେଟ୍ ସଂଯୋଗ ତ୍ରୁଟି। ନେଟୱର୍କ ଯାଞ୍ଚ କରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',
        not_configured: 'Supabase କନଫିଗର୍ ହୋଇନାହିଁ।',
        unknown: 'ଲଗ୍ ଇନ୍ ସମୟରେ ତ୍ରୁଟି ହେଲା। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।',
      },
    },
  },

  hi: {
    app: {
      name: 'कामहिसाब',
      tagline: 'आपका काम। आपकी मजदूरी। आपकी आवाज़।',
      demoBadge: 'डेमो डेटा',
      localStorageBadge: 'लोकल सेव',
      supabaseBadge: 'क्लाउड सिंक',
      cloudProdBadge: 'क्लाउड सिंक (Supabase)',
      cloudDemoBadge: 'क्लाउड डेमो (Supabase)',
      languageLabel: 'भाषा',
    },
    nav: {
      dashboard: 'डैशबोर्ड',
      voice: 'आवाज़',
      work: 'काम',
      ledger: 'खाता',
      reports: 'रिपोर्ट',
      history: 'इतिहास',
      profile: 'प्रोफ़ाइल',
    },
    financial: {
      totalEarnings: 'कुल कमाई',
      paymentsReceived: 'मिला भुगतान',
      outstandingBalance: 'बकाया राशि',
      workingDays: 'काम के दिन',
      advances: 'अग्रिम / पेशगी',
      openAdvances: 'बकाया अग्रिम',
      advanceRecovery: 'अग्रिम कटौती',
      overtime: 'ओवरटाइम',
      adjustments: 'समायोजन',
      unconfirmed: 'अपुष्ट',
      confirmed: 'पुष्ट',
      dailyWage: 'दैनिक मजदूरी',
      hoursWorked: 'काम के घंटे',
      overtimeHours: 'ओवरटाइम घंटे',
      overtimePay: 'ओवरटाइम राशि',
      netPayableAfterAdvances: 'अग्रिम घटाकर शुद्ध बकाया',
      wagePayment: 'मजदूरी भुगतान',
    },
    common: {
      save: 'सेव करें',
      confirmAndSave: 'पुष्टि करें और सेव करें',
      cancel: 'रद्द करें',
      edit: 'बदलें',
      delete: 'हटाएं',
      confirm: 'पुष्टि करें',
      unconfirm: 'अपुष्ट करें',
      date: 'तारीख',
      employer: 'मालिक / साइट',
      selectEmployer: 'मालिक चुनें',
      amount: 'राशि (₹)',
      notes: 'टिप्पणी',
      description: 'विवरण',
      search: 'खोजें',
      filter: 'फ़िल्टर',
      all: 'सभी',
      today: 'आज',
      yesterday: 'कल',
      loading: 'लोड हो रहा है...',
      noData: 'कोई डेटा नहीं',
      add: 'जोड़ें',
      close: 'बंद करें',
      exportJson: 'JSON एक्सपोर्ट',
      resetDemo: 'डेमो डेटा रीसेट',
      rupeeSymbol: '₹',
      hoursShort: 'घंटे',
      daysUnit: 'दिन',
      required: 'जरूरी',
    },
    dashboard: {
      welcomePrefix: 'नमस्ते',
      howCalculatedTitle: 'यह हिसाब कैसे जुड़ा है?',
      howCalculatedToggle: 'हिसाब का विवरण देखें',
      recentActivity: 'हाल का काम और लेन-देन',
      quickVoicePrompt: 'माइक दबाकर आज का काम या भुगतान बोलें',
      unconfirmedBanner: 'अपुष्ट प्रविष्टियाँ हैं — पुष्टि होने तक बकाया राशि में नहीं जुड़ेंगी।',
      openAdvancesBanner: 'बकाया अग्रिम शेष है',
      noRecentActivity: 'अभी तक कोई काम या लेन-देन दर्ज नहीं है।',
      viewAll: 'सभी देखें',
      employerBreakdown: 'मालिक के अनुसार हिसाब',
    },
    work: {
      title: 'काम का रिकॉर्ड',
      subtitle: 'दैनिक काम, मजदूरी और ओवरटाइम दर्ज करें',
      addWorkTitle: 'नया काम जोड़ें',
      quickAddEmployer: 'नया मालिक जोड़ें',
      employerNamePlaceholder: 'मालिक या ठेकेदार का नाम',
      siteLocationPlaceholder: 'साइट का स्थान (वैकल्पिक)',
      recentRecords: 'हाल के काम की सूची',
      confirmedToggleLabel: 'यह काम पक्का है (बकाया हिसाब में जोड़ने के लिए)',
      markConfirmed: 'पक्का करें',
      recordSaved: 'काम का रिकॉर्ड सेव हो गया।',
      invalidHoursOrWage: 'कृपया सही काम के घंटे या ओवरटाइम और मजदूरी भरें।',
    },
    ledger: {
      title: 'पैसों का खाता',
      subtitle: 'मजदूरी भुगतान, अग्रिम, अग्रिम कटौती और समायोजन',
      addTransactionTitle: 'नया लेन-देन जोड़ें',
      tabAll: 'सभी',
      tabWagePayments: 'मजदूरी भुगतान',
      tabAdvances: 'अग्रिम (Advance)',
      tabAdvanceRecoveries: 'अग्रिम कटौती',
      tabAdjustments: 'समायोजन',
      doubleDeductionWarning:
        'सावधानी: पैसा लेते समय केवल "अग्रिम" चुनें। जब मजदूरी से कटे तब "अग्रिम कटौती" दर्ज करें — दोहरी कटौती नहीं होगी।',
      auditExplanationTitle: 'बकाया राशि गणना नियम',
      transactionSaved: 'लेन-देन सेव हो गया।',
      invalidAmount: 'कृपया 0 से अधिक सही राशि भरें।',
    },
    reports: {
      title: 'कमाई और हिसाब रिपोर्ट',
      subtitle: 'दैनिक, साप्ताहिक और मासिक कमाई का विवरण',
      dailyTab: 'दैनिक',
      weeklyTab: 'साप्ताहिक',
      monthlyTab: 'मासिक',
      earningsVsPayments: 'कुल कमाई बनाम मिला भुगतान',
      employerSummary: 'मालिक के अनुसार सारांश',
      period: 'अवधि',
      days: 'दिन',
      hours: 'घंटे',
    },
    history: {
      title: 'पूरा इतिहास',
      subtitle: 'सभी काम और लेन-देन खोजें, बदलें या हटाएं',
      searchPlaceholder: 'मालिक, टिप्पणी या तारीख खोजें...',
      typeFilter: 'प्रकार',
      employerFilter: 'मालिक',
      statusFilter: 'स्थिति',
      workEntries: 'काम के रिकॉर्ड',
      financialEntries: 'लेन-देन',
      confirmDeleteTitle: 'क्या आप इसे हटाना चाहते हैं?',
      confirmDeleteMessage: 'हटाने के बाद यह रिकॉर्ड वापस नहीं आएगा।',
      editEntryTitle: 'रिकॉर्ड बदलें',
    },
    profile: {
      title: 'मेरी प्रोफ़ाइल और सेटिंग्स',
      subtitle: 'मजदूरी दर, भाषा, मालिक सूची और डेटा प्रबंधन',
      workerName: 'नाम',
      phone: 'फ़ोन नंबर',
      trade: 'काम / पेशा',
      location: 'शहर / स्थान',
      defaultDailyWage: 'सामान्य दैनिक मजदूरी (₹)',
      defaultOvertimeRate: 'प्रति घंटा ओवरटाइम दर (₹)',
      preferredLanguage: 'पसंदीदा भाषा',
      employerDirectory: 'मालिकों की सूची',
      addEmployer: 'मालिक जोड़ें',
      dataManagement: 'डेटा प्रबंधन',
      supabaseStatusTitle: 'क्लाउड डेटाबेस स्थिति',
      supabaseConnected: 'Supabase जुड़ा हुआ है।',
      supabaseLocalFallback: 'लोकल ब्राउज़र मोड (डेमो / ऑफ़लाइन)।',
      authStatusLabel: 'क्लाउड सेशन स्थिति',
      authAuthenticating: 'कनेक्ट हो रहा है...',
      authAuthenticated: 'सुरक्षित क्लाउड सेशन सक्रिय',
      authExpired: 'सेशन समाप्त हो गया — फिर से कनेक्ट करें',
      authError: 'क्लाउड कनेक्शन विफल',
      authRetry: 'फिर से कनेक्ट करें',
      resetDemoConfirm: 'क्या सभी डेटा को डेमो स्थिति में रीसेट करें?',
      profileSaved: 'प्रोफ़ाइल सेव हो गई।',
    },
    voice: {
      title: 'आवाज़ हिसाब सहायक',
      subtitle: 'ओडिया, हिन्दी या अंग्रेज़ी में बोलें — सेव करने से पहले जाँच करें',
      startMic: 'बोलना शुरू करें',
      stopMic: 'रोकें',
      tapToSpeak: 'माइक दबाकर बोलें',
      statusIdle: 'सुनने के लिए तैयार',
      statusListening: 'सुन रहा हूँ... बोलें',
      statusProcessing: 'समझ रहा हूँ...',
      statusConfirming: 'ड्राफ़्ट तैयार — जाँच कर पुष्टि करें',
      statusError: 'माइक समस्या — नीचे टाइप करें',
      transcriptLabel: 'आपने जो बोला (यहाँ बदल सकते हैं)',
      transcriptPlaceholder: 'यहाँ टाइप करें या माइक से बोलें...',
      reparseButton: 'फिर से समझें',
      parseTextButton: 'लिखे हुए से हिसाब निकालें',
      reviewCardTitle: 'जाँचें और पुष्टि करें',
      missingFieldsNotice: 'कुछ जानकारी बाकी है — कृपया नीचे भरें:',
      suggestedWageHint: 'आपकी सामान्य मजदूरी ₹{amount} है। क्या इसे उपयोग करें?',
      useSuggestedWage: '₹{amount} मजदूरी चुनें',
      confirmAndSave: 'पुष्टि करें और सेव करें',
      discardDraft: 'रद्द करें',
      replayResponse: 'फिर से सुनें',
      stopSpeaking: 'बोलना रोकें',
      samplePhrasesTitle: 'उदाहरण वाक्य (चुनकर आज़माएं)',
      conversationHistoryTitle: 'बातचीत का इतिहास',
      noHistoryYet: 'अभी तक कोई आवाज़ बातचीत नहीं हुई है।',
      manualFallbackLink: 'या मैन्युअल फ़ॉर्म में भरें',
      intentLabels: {
        log_work: 'काम दर्ज करना',
        log_payment: 'भुगतान दर्ज करना',
        log_advance: 'अग्रिम दर्ज करना',
        log_adjustment: 'समायोजन दर्ज करना',
        query_balance: 'बकाया हिसाब पूछना',
        unknown: 'स्पष्ट नहीं हुआ',
      },
      fieldLabels: {
        date: 'तारीख',
        dailyWage: 'दैनिक मजदूरी (₹)',
        hoursWorked: 'काम के घंटे',
        overtimeHours: 'ओवरटाइम घंटे',
        overtimePay: 'ओवरटाइम राशि (₹)',
        amount: 'राशि (₹)',
        employer: 'मालिक',
      },
      prompts: {
        confirmWorkPrefix: 'काम रिकॉर्ड:',
        confirmOvertimePrefix: 'ओवरटाइम रिकॉर्ड:',
        confirmPaymentPrefix: 'मिला भुगतान:',
        confirmAdvancePrefix: 'अग्रिम:',
        confirmRecoveryPrefix: 'अग्रिम कटौती:',
        confirmAdjustmentPrefix: 'समायोजन:',
        askMissingDate: 'कृपया तारीख बताएं या चुनें (जैसे आज, कल या तारीख)।',
        askMissingWage: 'दैनिक मजदूरी कितनी है (आपकी सामान्य दर ₹{wage})? कृपया पुष्टि करें।',
        askMissingOvertimePay: 'ओवरटाइम की राशि कितनी है (अनुमानित ₹{suggested})? कृपया पुष्टि करें।',
        askMissingHours: 'आपने कितने घंटे काम किया?',
        askMissingAmount: 'राशि कितने रुपये है?',
        askClarification: 'मैं ठीक से समझ नहीं पाया। कृपया काम के घंटे, राशि और तारीख स्पष्ट लिखें या बोलें।',
        savedSuccess: 'आपका रिकॉर्ड सुरक्षित रूप से सेव हो गया।',
        cancelledMessage: 'यह ड्राफ़्ट रद्द कर दिया गया।',
        balanceReplyTemplate:
          'आपकी कुल कमाई ₹{earnings}, मिला भुगतान ₹{paid}, और बकाया राशि ₹{outstanding} है। बकाया अग्रिम ₹{advances} है।',
        noEmployerMatched: 'मालिक का नाम नहीं मिला — नीचे से चुन सकते हैं।',
      },
    },
    errors: {
      'permission-denied': 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग से अनुमति दें या नीचे टाइप करें।',
      'service-not-allowed': 'इस ब्राउज़र में स्पीच सेवा अनुमति नहीं है। कृपया नीचे टाइप करें।',
      'not-supported': 'यह ब्राउज़र वॉइस पहचान सपोर्ट नहीं करता। कृपया नीचे टाइप करें।',
      'language-not-supported': 'इस ब्राउज़र में चुनी गई भाषा की वॉइस पहचान उपलब्ध नहीं है। आप नीचे टाइप कर सकते हैं।',
      'no-speech': 'कोई आवाज़ सुनाई नहीं दी या आस-पास शोर ज्यादा है। फिर प्रयास करें या टाइप करें।',
      'audio-capture': 'माइक्रोफ़ोन नहीं मिला। माइक जाँचें या नीचे टाइप करें।',
      network: 'नेटवर्क समस्या के कारण वॉइस काम नहीं कर सकी। आप ऑफ़लाइन नीचे टाइप कर सकते हैं।',
      aborted: 'सुनना रोक दिया गया।',
      unknown: 'आवाज़ समझने में त्रुटि हुई। कृपया नीचे टाइप करें।',
      manualEditHint: 'आप नीचे टेक्स्ट बॉक्स में लिखकर "लिखे हुए से हिसाब निकालें" दबा सकते हैं।',
      genericSaveError: 'सेव करते समय त्रुटि हुई। कृपया फिर प्रयास करें।',
    },
    landing: {
      badge: 'ଓଡ଼ିଆ · हिन्दी · English',
      title: 'कामहिसाब',
      tagline: 'आपका काम। आपकी मजदूरी। आपकी आवाज़।',
      subtitle:
        'दैनिक मजदूरी, ओवरटाइम, अग्रिम और बकाया राशि का साफ़ और भरोसेमंद हिसाब — अपनी भाषा में बोलकर या लिखकर रखें।',
      exploreDemoTitle: 'डेमो देखें (बिना लॉगिन)',
      exploreDemoDesc:
        'रमेश माझी के नमूना काम, भुगतान और आवाज़ हिसाब के साथ तुरंत ऐप चलाकर देखें।',
      exploreDemoCta: 'डेमो शुरू करें',
      loginTitle: 'मेरा निजी खाता (क्लाउड सिंक)',
      loginDesc:
        'अपने खाते में लॉगिन या नया खाता बनाकर अपना असली काम और मजदूरी सुरक्षित रखें।',
      loginCta: 'लॉगिन / नया खाता',
      demoOfflineNote: 'डेमो डेटा केवल आपके ब्राउज़र में रहता है और ऑफ़लाइन भी काम करता है।',
      highlights: {
        voiceFirst: {
          title: 'आवाज़ से हिसाब',
          desc: 'ओडिया, हिन्दी या अंग्रेज़ी में बोलें — सेव करने से पहले जाँच कर पुष्टि करें।',
        },
        transparentLedger: {
          title: 'पारदर्शी खाता',
          desc: 'मजदूरी, अग्रिम और कटौती अलग दिखते हैं — कभी दोहरी कटौती नहीं होगी।',
        },
        offlineReady: {
          title: 'आसान और सुरक्षित',
          desc: 'मोबाइल पर तेज़ चलता है और आपके खाते में डेटा सुरक्षित रहता है।',
        },
      },
    },
    auth: {
      title: 'आपका कामहिसाब खाता',
      subtitle: 'अपना काम और मजदूरी हिसाब सुरक्षित रखने के लिए साइन इन करें',
      loginTab: 'लॉगिन',
      registerTab: 'नया खाता',
      phoneTab: 'फ़ोन OTP',
      nameLabel: 'आपका पूरा नाम',
      emailLabel: 'ईमेल पता',
      passwordLabel: 'पासवर्ड',
      signInBtn: 'लॉगिन करें',
      registerBtn: 'खाता बनाएं',
      guestTrialBtn: 'गेस्ट के रूप में आज़माएं (बिना ईमेल)',
      guestTrialHint: 'इसी डिवाइस पर आज़माने के लिए अस्थायी क्लाउड खाता।',
      phonePlannedBadge: 'जल्द आ रहा है',
      phonePlannedTitle: 'फ़ोन OTP लॉगिन (आगामी सुविधा)',
      phonePlannedDesc:
        'अभी ईमेल लॉगिन या गेस्ट मोड का उपयोग करें। SMS OTP के लिए यह सेटअप आवश्यक है:',
      phonePlannedSteps: [
        'Supabase Authentication में Phone प्रोवाइडर चालू करें',
        'Twilio या MSG91 SMS OTP सेवा जोड़ें',
        'भारतीय (+91) मोबाइल नंबर से OTP टेस्ट करें',
      ],
      supabaseNotConfigured:
        'क्लाउड लॉगिन (Supabase) अभी कॉन्फ़िगर नहीं है। कृपया डेमो मोड उपयोग करें या .env सेट करें।',
      checkEmailConfirmation:
        'खाता बन गया! कृपया अपना ईमेल कन्फ़र्म करने के बाद लॉगिन करें।',
      backToLanding: 'मुख्य पेज पर लौटें',
      logoutBtn: 'लॉगआउट',
      switchToLogin: 'अपने खाते में लॉगिन करें',
      switchToRegister: 'नया खाता बनाएं',
      exitDemoBtn: 'डेमो बाहर निकलें',
      showPassword: 'पासवर्ड दिखाएं',
      hidePassword: 'पासवर्ड छुपाएं',
      forgotPassword: 'पासवर्ड भूल गए?',
      forgotPasswordTitle: 'पासवर्ड रीसेट करें',
      forgotPasswordDesc: 'अपना ईमेल पता दर्ज करें, हम आपको पासवर्ड रीसेट लिंक भेजेंगे।',
      sendResetLink: 'रीसेट लिंक भेजें',
      resetEmailSent: 'यदि इस ईमेल से खाता जुड़ा है, तो रीसेट लिंक भेज दिया गया है।',
      backToSignIn: 'लॉगिन पर वापस जाएं',
      orDivider: 'या',
      namePlaceholder: 'जैसे रमेश माझी',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'कम से कम 6 अक्षर',
      signingIn: 'लॉगिन हो रहा है...',
      creatingAccount: 'खाता बन रहा है...',
      startingGuest: 'गेस्ट सेशन शुरू हो रहा है...',
      sendingReset: 'भेजा जा रहा है...',
      validation: {
        emailRequired: 'कृपया ईमेल पता दर्ज करें।',
        invalidEmail: 'कृपया एक मान्य ईमेल पता दर्ज करें।',
        passwordRequired: 'कृपया पासवर्ड दर्ज करें।',
        passwordTooShort: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
        nameRequired: 'कृपया अपना पूरा नाम दर्ज करें।',
      },
      errors: {
        invalid_credentials: 'ईमेल या पासवर्ड गलत है। यदि आप नए हैं, तो पहले "नया खाता" बनाएं।',
        email_not_confirmed: 'आपका ईमेल अभी कन्फ़र्म नहीं हुआ है। कृपया अपना इनबॉक्स जांचें।',
        user_already_exists: 'इस ईमेल से पहले से खाता मौजूद है। कृपया लॉगिन करें।',
        weak_password: 'पासवर्ड बहुत कमजोर है। कम से कम 6 अक्षर चुनें।',
        rate_limit: 'बहुत अधिक प्रयास किए गए हैं। कृपया थोड़ी देर बाद फिर कोशिश करें।',
        network_error: 'नेटवर्क त्रुटि। अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।',
        not_configured: 'Supabase कॉन्फ़िगर नहीं है।',
        unknown: 'प्रमाणीकरण विफल रहा। कृपया पुनः प्रयास करें।',
      },
    },
  },

  en: {
    app: {
      name: 'KaamHisaab',
      tagline: 'Your Work. Your Wages. Your Voice.',
      demoBadge: 'Demo Data',
      localStorageBadge: 'Local Mode',
      supabaseBadge: 'Cloud Sync',
      cloudProdBadge: 'Cloud Synced (Supabase)',
      cloudDemoBadge: 'Cloud Demo (Supabase)',
      languageLabel: 'Language',
    },
    nav: {
      dashboard: 'Dashboard',
      voice: 'Voice',
      work: 'Work',
      ledger: 'Ledger',
      reports: 'Reports',
      history: 'History',
      profile: 'Profile',
    },
    financial: {
      totalEarnings: 'Total Earnings',
      paymentsReceived: 'Payments Received',
      outstandingBalance: 'Outstanding Balance',
      workingDays: 'Working Days',
      advances: 'Advances',
      openAdvances: 'Open Advances',
      advanceRecovery: 'Advance Deduction',
      overtime: 'Overtime',
      adjustments: 'Adjustments',
      unconfirmed: 'Unconfirmed',
      confirmed: 'Confirmed',
      dailyWage: 'Daily Wage',
      hoursWorked: 'Hours Worked',
      overtimeHours: 'Overtime Hours',
      overtimePay: 'Overtime Pay',
      netPayableAfterAdvances: 'Net Payable After Open Advances',
      wagePayment: 'Wage Payment',
    },
    common: {
      save: 'Save',
      confirmAndSave: 'Confirm & Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      confirm: 'Confirm',
      unconfirm: 'Unconfirm',
      date: 'Date',
      employer: 'Employer / Site',
      selectEmployer: 'Select Employer',
      amount: 'Amount (₹)',
      notes: 'Notes',
      description: 'Description',
      search: 'Search',
      filter: 'Filter',
      all: 'All',
      today: 'Today',
      yesterday: 'Yesterday',
      loading: 'Loading...',
      noData: 'No records found',
      add: 'Add',
      close: 'Close',
      exportJson: 'Export JSON',
      resetDemo: 'Reset Demo Data',
      rupeeSymbol: '₹',
      hoursShort: 'hrs',
      daysUnit: 'days',
      required: 'Required',
    },
    dashboard: {
      welcomePrefix: 'Welcome',
      howCalculatedTitle: 'How is this calculated?',
      howCalculatedToggle: 'Show balance breakdown',
      recentActivity: 'Recent Activity',
      quickVoicePrompt: 'Tap the mic to speak today’s work, payment, or advance',
      unconfirmedBanner: 'Unconfirmed entries are excluded from Outstanding Balance until confirmed.',
      openAdvancesBanner: 'Open advances remaining',
      noRecentActivity: 'No work or payment activity yet.',
      viewAll: 'View All',
      employerBreakdown: 'Employer Breakdown',
    },
    work: {
      title: 'Work Records',
      subtitle: 'Log daily shifts, wages, and overtime hours',
      addWorkTitle: 'Log Work Shift',
      quickAddEmployer: 'Quick Add Employer',
      employerNamePlaceholder: 'Employer or contractor name',
      siteLocationPlaceholder: 'Site location (optional)',
      recentRecords: 'Recent Work Records',
      confirmedToggleLabel: 'Mark as confirmed (counts toward Outstanding Balance)',
      markConfirmed: 'Confirm',
      recordSaved: 'Work record saved.',
      invalidHoursOrWage: 'Please enter valid working hours or overtime and wage amounts.',
    },
    ledger: {
      title: 'Payment Ledger',
      subtitle: 'Track wage payments, recoverable advances, deductions, and adjustments',
      addTransactionTitle: 'Record Transaction',
      tabAll: 'All',
      tabWagePayments: 'Wage Payments',
      tabAdvances: 'Advances',
      tabAdvanceRecoveries: 'Advance Deductions',
      tabAdjustments: 'Adjustments',
      doubleDeductionWarning:
        'Note: Record money taken upfront as "Advance". Record payroll deductions later as "Advance Deduction" so advances are never double-deducted.',
      auditExplanationTitle: 'Balance Formula Rules',
      transactionSaved: 'Transaction saved.',
      invalidAmount: 'Please enter a valid amount greater than 0.',
    },
    reports: {
      title: 'Earnings & Wage Reports',
      subtitle: 'Daily, weekly, and monthly earnings vs. payments breakdown',
      dailyTab: 'Daily',
      weeklyTab: 'Weekly',
      monthlyTab: 'Monthly',
      earningsVsPayments: 'Earnings vs. Payments & Advances',
      employerSummary: 'Employer Summary',
      period: 'Period',
      days: 'Days',
      hours: 'Hours',
    },
    history: {
      title: 'Work & Payment History',
      subtitle: 'Search, filter, confirm, edit, or remove records',
      searchPlaceholder: 'Search employer, notes, or date...',
      typeFilter: 'Type',
      employerFilter: 'Employer',
      statusFilter: 'Status',
      workEntries: 'Work Records',
      financialEntries: 'Financial Transactions',
      confirmDeleteTitle: 'Delete this entry?',
      confirmDeleteMessage: 'This action cannot be undone.',
      editEntryTitle: 'Edit Entry',
    },
    profile: {
      title: 'Worker Profile & Settings',
      subtitle: 'Manage default wage rates, language, employers, and storage',
      workerName: 'Full Name',
      phone: 'Phone Number',
      trade: 'Trade / Skill',
      location: 'Location',
      defaultDailyWage: 'Default Daily Wage (₹)',
      defaultOvertimeRate: 'Default Overtime Rate / hr (₹)',
      preferredLanguage: 'Preferred Language',
      employerDirectory: 'Employer Directory',
      addEmployer: 'Add Employer',
      dataManagement: 'Data Management',
      supabaseStatusTitle: 'Cloud Sync Status',
      supabaseConnected: 'Connected to Supabase.',
      supabaseLocalFallback: 'Running in Local Storage mode (demo / offline-safe).',
      authStatusLabel: 'Cloud Session Status',
      authAuthenticating: 'Connecting...',
      authAuthenticated: 'Secure cloud session active',
      authExpired: 'Session expired — reconnect',
      authError: 'Cloud authentication failed',
      authRetry: 'Reconnect',
      resetDemoConfirm: 'Reset all data back to the initial demonstration dataset?',
      profileSaved: 'Profile saved.',
    },
    voice: {
      title: 'Multilingual Voice Assistant',
      subtitle: 'Speak in Odia, Hindi, or English — always review & confirm before saving',
      startMic: 'Start Speaking',
      stopMic: 'Stop Listening',
      tapToSpeak: 'Tap mic to speak',
      statusIdle: 'Ready to listen',
      statusListening: 'Listening... speak clearly',
      statusProcessing: 'Understanding speech...',
      statusConfirming: 'Transcript Ready — Review & Confirm',
      statusError: 'Voice unavailable — Type or Edit Below',
      transcriptLabel: 'Transcript (editable)',
      transcriptPlaceholder: 'Type or edit what you said in Odia, Hindi, Hinglish, or English...',
      reparseButton: 'Re-parse Transcript',
      parseTextButton: 'Parse Text',
      reviewCardTitle: 'Review & Confirm Entry',
      missingFieldsNotice: 'Missing details needed before saving — please fill below:',
      suggestedWageHint: 'Your default daily wage is ₹{amount}. Apply it?',
      useSuggestedWage: 'Use ₹{amount}',
      confirmAndSave: 'Confirm & Save',
      discardDraft: 'Discard',
      replayResponse: 'Replay Voice',
      stopSpeaking: 'Stop Voice',
      samplePhrasesTitle: 'Try Sample Phrases (Odia, Hindi & Mixed)',
      conversationHistoryTitle: 'Voice Conversation Log',
      noHistoryYet: 'No voice interactions yet.',
      manualFallbackLink: 'Or enter manually in form',
      intentLabels: {
        log_work: 'Log Work',
        log_payment: 'Log Payment',
        log_advance: 'Log Advance',
        log_adjustment: 'Log Adjustment',
        query_balance: 'Balance Query',
        unknown: 'Needs Clarification',
      },
      fieldLabels: {
        date: 'Date',
        dailyWage: 'Daily Wage (₹)',
        hoursWorked: 'Hours Worked',
        overtimeHours: 'Overtime Hours',
        overtimePay: 'Overtime Pay (₹)',
        amount: 'Amount (₹)',
        employer: 'Employer',
      },
      prompts: {
        confirmWorkPrefix: 'Work draft:',
        confirmOvertimePrefix: 'Overtime draft:',
        confirmPaymentPrefix: 'Payment draft:',
        confirmAdvancePrefix: 'Advance draft:',
        confirmRecoveryPrefix: 'Advance deduction draft:',
        confirmAdjustmentPrefix: 'Adjustment draft:',
        askMissingDate: 'Please specify or pick the date (e.g. today, yesterday, or YYYY-MM-DD).',
        askMissingWage: 'What is the daily wage (your default is ₹{wage})? Please confirm.',
        askMissingOvertimePay: 'What is the overtime pay amount (suggested ₹{suggested})? Please confirm.',
        askMissingHours: 'How many hours did you work?',
        askMissingAmount: 'What is the rupee amount?',
        askClarification: 'Could not clearly understand the entry. Please mention hours or amount and date, or edit the text below.',
        savedSuccess: 'Confirmed and saved successfully.',
        cancelledMessage: 'Draft discarded.',
        balanceReplyTemplate:
          'Your total earnings are ₹{earnings}, payments received ₹{paid}, and outstanding balance is ₹{outstanding}. Open advances: ₹{advances}.',
        noEmployerMatched: 'No employer mentioned — you can choose one below.',
      },
    },
    errors: {
      'permission-denied': 'Microphone permission was denied. Enable mic access in browser settings or type below.',
      'service-not-allowed': 'Speech recognition service is blocked in this browser. Please type your entry below.',
      'not-supported': 'Speech recognition is not supported in this browser. Type or edit your entry below.',
      'language-not-supported': 'Selected speech language is not supported by this browser. Type or edit below instead.',
      'no-speech': 'No clear speech detected (or too much background noise). Try again or type below.',
      'audio-capture': 'No microphone detected. Check your audio input or type below.',
      network: 'Network error during speech recognition. You can still type offline below.',
      aborted: 'Listening stopped.',
      unknown: 'Speech recognition encountered an error. Please type or edit below.',
      manualEditHint: 'You can edit or type in Odia, Hindi, Hinglish, or English below and click Parse Text.',
      genericSaveError: 'Could not save entry. Please check your inputs and try again.',
    },
    landing: {
      badge: 'ଓଡ଼ିଆ · हिन्दी · English',
      title: 'KaamHisaab',
      tagline: 'Your Work. Your Wages. Your Voice.',
      subtitle:
        'Clear, trustworthy daily wage, overtime, advance, and balance tracking — spoken or typed in your own language.',
      exploreDemoTitle: 'Explore Demo (No Login Needed)',
      exploreDemoDesc:
        'Try the full app right away with Ramesh Majhi’s sample work records, payments, and multilingual voice ledger.',
      exploreDemoCta: 'Explore Demo',
      loginTitle: 'My Personal Account (Cloud Sync)',
      loginDesc:
        'Sign in or create an account to keep your own work shifts, wages, and advances safely backed up.',
      loginCta: 'Sign In / Create Account',
      demoOfflineNote: 'Demo data stays locally in your browser and works offline without signing in.',
      highlights: {
        voiceFirst: {
          title: 'Voice-First Logging',
          desc: 'Speak in Odia, Hindi, or English — always review and confirm before saving.',
        },
        transparentLedger: {
          title: 'Transparent Ledger',
          desc: 'Advances and deductions stay clearly separated so money is never double-deducted.',
        },
        offlineReady: {
          title: 'Built for Daily Workers',
          desc: 'Large touch targets, offline-safe demo mode, and per-user cloud isolation.',
        },
      },
    },
    auth: {
      title: 'Your KaamHisaab Account',
      subtitle: 'Sign in to save and sync your personal work and wage records',
      loginTab: 'Sign In',
      registerTab: 'Create Account',
      phoneTab: 'Phone OTP',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      passwordLabel: 'Password',
      signInBtn: 'Sign In',
      registerBtn: 'Create Account',
      guestTrialBtn: 'Continue as Guest (No Email)',
      guestTrialHint: 'Starts an isolated temporary cloud session on this device.',
      phonePlannedBadge: 'Planned',
      phonePlannedTitle: 'Phone OTP Login (Coming Soon)',
      phonePlannedDesc:
        'Use email sign-in or guest trial for now. Enabling SMS OTP requires:',
      phonePlannedSteps: [
        'Enable the Phone provider in Supabase Authentication',
        'Connect an SMS gateway such as Twilio or MSG91',
        'Verify OTP delivery for Indian (+91) numbers',
      ],
      supabaseNotConfigured:
        'Cloud authentication (Supabase) is not configured in this environment. Use Demo Mode or set .env variables.',
      checkEmailConfirmation:
        'Account created! Please check your email inbox to confirm your address before signing in.',
      backToLanding: 'Back to Welcome',
      logoutBtn: 'Sign Out',
      switchToLogin: 'Sign In to Save Your Data',
      switchToRegister: 'Create a new account',
      exitDemoBtn: 'Exit Demo',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      forgotPassword: 'Forgot password?',
      forgotPasswordTitle: 'Reset Password',
      forgotPasswordDesc: 'Enter your email address and we will send you a password reset link.',
      sendResetLink: 'Send Reset Link',
      resetEmailSent: 'If an account exists for this email, a password reset link has been sent.',
      backToSignIn: 'Back to Sign In',
      orDivider: 'or',
      namePlaceholder: 'e.g. Ramesh Majhi',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'At least 6 characters',
      signingIn: 'Signing in...',
      creatingAccount: 'Creating account...',
      startingGuest: 'Starting guest session...',
      sendingReset: 'Sending reset link...',
      validation: {
        emailRequired: 'Please enter your email address.',
        invalidEmail: 'Please enter a valid email address.',
        passwordRequired: 'Please enter your password.',
        passwordTooShort: 'Password must be at least 6 characters.',
        nameRequired: 'Please enter your full name.',
      },
      errors: {
        invalid_credentials: 'Incorrect email or password. If you have not registered yet, please use Create Account first.',
        email_not_confirmed: 'Your email address is not confirmed yet. Please check your inbox for the confirmation link.',
        user_already_exists: 'An account with this email already exists. Please sign in instead.',
        weak_password: 'Password is too weak. Please choose at least 6 characters.',
        rate_limit: 'Too many attempts. Please wait a moment and try again.',
        network_error: 'Network error while connecting to Supabase. Check your connection and retry.',
        not_configured: 'Supabase authentication is not configured.',
        unknown: 'Authentication failed. Please check your details and try again.',
      },
    },
  },
};

export function getTranslations(language: LanguageCode): TranslationDictionary {
  return TRANSLATIONS[language] ?? TRANSLATIONS.en;
}

export function getSpeechErrorMessage(
  language: LanguageCode,
  code: SpeechErrorCode,
): string {
  const dict = getTranslations(language);
  return dict.errors[code] ?? dict.errors.unknown;
}

export function formatTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return Object.entries(values).reduce(
    (acc, [key, val]) => acc.replaceAll(`{${key}}`, String(val)),
    template,
  );
}
