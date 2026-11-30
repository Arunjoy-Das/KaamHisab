import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Cloud,
  Download,
  HardDrive,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import { formatINR } from '@/lib/utils';
import type { LanguageCode } from '@/types/kaamhisaab';

export function ProfilePage() {
  const {
    profile,
    employers,
    storageMode,
    supabaseConfigured,
    authState,
    isDemoMode,
    t,
    updateProfile,
    addEmployer,
    deleteEmployer,
    exportDataJson,
    resetDemoData,
    retryAuth,
    notify,
  } = useKaamHisaab();

  const [name, setName] = useState(profile?.name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [trade, setTrade] = useState(profile?.trade ?? '');
  const [location, setLocation] = useState(profile?.location ?? '');
  const [defaultDailyWage, setDefaultDailyWage] = useState(
    String(profile?.defaultDailyWage ?? 600),
  );
  const [defaultOvertimeRate, setDefaultOvertimeRate] = useState(
    String(profile?.defaultOvertimeRatePerHour ?? 100),
  );
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(
    profile?.preferredLanguage ?? 'or',
  );
  const [profileError, setProfileError] = useState<string | null>(null);

  const [empName, setEmpName] = useState('');
  const [empLocation, setEmpLocation] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empWage, setEmpWage] = useState('');

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setPhone(profile.phone ?? '');
    setTrade(profile.trade);
    setLocation(profile.location);
    setDefaultDailyWage(String(profile.defaultDailyWage));
    setDefaultOvertimeRate(String(profile.defaultOvertimeRatePerHour));
    setPreferredLanguage(profile.preferredLanguage);
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);

    const parsedWage = Number(defaultDailyWage);
    const parsedOtRate = Number(defaultOvertimeRate);

    if (!name.trim() || !trade.trim() || !location.trim()) {
      setProfileError('Name, trade, and location are required.');
      return;
    }
    if (!Number.isFinite(parsedWage) || parsedWage < 0) {
      setProfileError('Default daily wage must be 0 or higher.');
      return;
    }
    if (!Number.isFinite(parsedOtRate) || parsedOtRate < 0) {
      setProfileError('Default overtime rate must be 0 or higher.');
      return;
    }

    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim() || undefined,
        trade: trade.trim(),
        location: location.trim(),
        defaultDailyWage: parsedWage,
        defaultOvertimeRatePerHour: parsedOtRate,
        preferredLanguage,
      });
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Failed to save profile.',
      );
    }
  };

  const handleAddEmployer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) return;
    try {
      await addEmployer({
        name: empName.trim(),
        siteLocation: empLocation.trim() || undefined,
        contactPhone: empPhone.trim() || undefined,
        defaultDailyWage: empWage ? Number(empWage) : undefined,
      });
      setEmpName('');
      setEmpLocation('');
      setEmpPhone('');
      setEmpWage('');
    } catch {
      // Error surfaced via KaamHisaabContext error/notification banner
    }
  };

  const handleExportJson = async () => {
    try {
      const jsonStr = await exportDataJson();
      const dateTag = new Date().toISOString().slice(0, 10);
      if (typeof URL.createObjectURL === 'function') {
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `kaamhisaab-backup-${dateTag}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
      }
      notify('success', `${t.common.exportJson} (${dateTag}.json)`);
    } catch {
      // Error surfaced via KaamHisaabContext error/notification banner
    }
  };

  const handleConfirmResetDemo = async () => {
    await resetDemoData();
    setConfirmResetOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#3B1013]/16 pb-4">
        <p className="font-editorial-label text-[11px] text-[#E5240A] mb-1">
          {t.nav.profile}
        </p>
        <h1 className="font-editorial-display text-2xl sm:text-3xl tracking-[0.04em] text-[#3B1013]">
          {t.profile.title}
        </h1>
        <p className="font-editorial-body text-sm text-[#5C4A46] mt-1">
          {t.profile.subtitle}
        </p>
      </div>

      {/* Worker Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle2
              className="h-5 w-5 text-[#E5240A]"
              aria-hidden="true"
            />
            <span>{t.profile.title}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {profileError && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>{profileError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={(e) => {
              void handleSaveProfile(e);
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="profile-name" required>
                  {t.profile.workerName}
                </Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="profile-phone">{t.profile.phone}</Label>
                <Input
                  id="profile-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="profile-trade" required>
                  {t.profile.trade}
                </Label>
                <Input
                  id="profile-trade"
                  value={trade}
                  onChange={(e) => setTrade(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="profile-location" required>
                  {t.profile.location}
                </Label>
                <Input
                  id="profile-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="profile-wage" required>
                  {t.profile.defaultDailyWage}
                </Label>
                <Input
                  id="profile-wage"
                  type="number"
                  min={0}
                  step="10"
                  value={defaultDailyWage}
                  onChange={(e) => setDefaultDailyWage(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="profile-ot-rate" required>
                  {t.profile.defaultOvertimeRate}
                </Label>
                <Input
                  id="profile-ot-rate"
                  type="number"
                  min={0}
                  step="10"
                  value={defaultOvertimeRate}
                  onChange={(e) => setDefaultOvertimeRate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="profile-language">
                  {t.profile.preferredLanguage}
                </Label>
                <Select
                  id="profile-language"
                  value={preferredLanguage}
                  onValueChange={(val) =>
                    setPreferredLanguage(val as LanguageCode)
                  }
                >
                  <option value="or">ଓଡ଼ିଆ (Odia)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="en">English</option>
                </Select>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="primary">
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{t.common.save}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Employer Directory Manager */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2
              className="h-5 w-5 text-[#E5240A]"
              aria-hidden="true"
            />
            <span>{t.profile.employerDirectory}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <form
            onSubmit={(e) => {
              void handleAddEmployer(e);
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 rounded-none border border-[#3B1013]/20 bg-[#F2E5DE] p-4 items-end"
          >
            <div className="lg:col-span-2">
              <Label htmlFor="emp-name" required>
                {t.work.employerNamePlaceholder}
              </Label>
              <Input
                id="emp-name"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                placeholder={t.work.employerNamePlaceholder}
              />
            </div>
            <div>
              <Label htmlFor="emp-location">{t.profile.location}</Label>
              <Input
                id="emp-location"
                value={empLocation}
                onChange={(e) => setEmpLocation(e.target.value)}
                placeholder={t.work.siteLocationPlaceholder}
              />
            </div>
            <div>
              <Label htmlFor="emp-phone">{t.profile.phone}</Label>
              <Input
                id="emp-phone"
                value={empPhone}
                onChange={(e) => setEmpPhone(e.target.value)}
                placeholder="9861000000"
              />
            </div>
            <div>
              <Label htmlFor="emp-wage">{t.financial.dailyWage}</Label>
              <Input
                id="emp-wage"
                type="number"
                min={0}
                step="10"
                value={empWage}
                onChange={(e) => setEmpWage(e.target.value)}
                placeholder="600"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              disabled={!empName.trim()}
              className="w-full"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.profile.addEmployer}</span>
            </Button>
          </form>

          <div className="divide-y divide-[#3B1013]/14">
            {employers.map((emp) => (
              <div
                key={emp.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-sans text-sm font-bold text-[#161110]">
                    {emp.name}
                  </p>
                  <p className="font-editorial-body text-xs text-[#5C4A46]">
                    {emp.siteLocation ?? '—'}
                    {emp.contactPhone ? ` · ${emp.contactPhone}` : ''}
                    {emp.defaultDailyWage
                      ? ` · ${t.financial.dailyWage}: ${formatINR(emp.defaultDailyWage)}`
                      : ''}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`${t.common.delete} ${emp.name}`}
                  onClick={() => {
                    void deleteEmployer(emp.id);
                  }}
                  className="text-[#B91C1C] hover:bg-[#FEF2F2] self-start sm:self-auto"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cloud Storage Status & Data Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {storageMode === 'supabase' ? (
                <Cloud className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
              ) : (
                <HardDrive
                  className="h-5 w-5 text-[#E5240A]"
                  aria-hidden="true"
                />
              )}
              <span>{t.profile.supabaseStatusTitle}</span>
            </CardTitle>
            <CardDescription>
              {storageMode === 'supabase'
                ? t.profile.supabaseConnected
                : t.profile.supabaseLocalFallback}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  storageMode === 'supabase'
                    ? isDemoMode
                      ? 'warning'
                      : 'success'
                    : isDemoMode
                      ? 'warning'
                      : 'secondary'
                }
              >
                {storageMode === 'supabase'
                  ? isDemoMode
                    ? t.app.cloudDemoBadge
                    : t.app.cloudProdBadge
                  : isDemoMode
                    ? t.app.demoBadge
                    : t.app.localStorageBadge}
              </Badge>

              {storageMode === 'supabase' && (
                <Badge
                  variant={
                    authState.status === 'authenticated'
                      ? 'success'
                      : authState.status === 'authenticating'
                        ? 'default'
                        : 'destructive'
                  }
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {t.profile.authStatusLabel}:{' '}
                    {authState.status === 'authenticated'
                      ? t.profile.authAuthenticated
                      : authState.status === 'authenticating'
                        ? t.profile.authAuthenticating
                        : authState.status === 'expired'
                          ? t.profile.authExpired
                          : t.profile.authError}
                  </span>
                </Badge>
              )}
            </div>

            {storageMode === 'supabase' &&
              (authState.status === 'expired' || authState.status === 'error') && (
                <div className="space-y-2 rounded-none border border-[#E5240A]/40 bg-[#FEF2F2] p-3">
                  {authState.errorMessage && (
                    <p className="font-editorial-body text-xs font-medium text-[#991B1B]">
                      {authState.errorMessage}
                    </p>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      void retryAuth();
                    }}
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>{t.profile.authRetry}</span>
                  </Button>
                </div>
              )}

            <p className="font-editorial-body text-xs text-[#5C4A46] leading-relaxed">
              {supabaseConfigured ? 'Configured: ' : 'Environment variables checked: '}
              <code>VITE_SUPABASE_URL</code> &amp;{' '}
              <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> (or{' '}
              <code>VITE_SUPABASE_ANON_KEY</code>). Credentials are never stored
              in source code.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.profile.dataManagement}</CardTitle>
            <CardDescription>{t.profile.subtitle}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void handleExportJson();
              }}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t.common.exportJson}</span>
            </Button>

            <Button
              type="button"
              variant="amber"
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.common.resetDemo}</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Reset Demo Data Confirmation Dialog */}
      <Dialog open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
        <DialogContent closeLabel={t.common.close}>
          <DialogHeader>
            <DialogTitle>{t.common.resetDemo}</DialogTitle>
            <DialogDescription>
              {t.profile.resetDemoConfirm}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmResetOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                void handleConfirmResetDemo();
              }}
            >
              {t.common.resetDemo}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
