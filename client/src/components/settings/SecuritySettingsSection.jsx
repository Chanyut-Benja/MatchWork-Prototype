import { useState } from 'react';
import { CheckCircle2, KeyRound, Laptop, LogOut, Shield, ShieldCheck, Smartphone } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function SecuritySettingsSection({
  onChangePassword,
  twoFactor = { enabled: false, method: 'authenticator', setup_code: '' },
  devices = [],
  onToggleTwoFactor,
  onRevokeDevice,
  onRevokeOtherDevices,
}) {
  const { t } = useLanguage();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isToggling2FA, setIsToggling2FA] = useState(false);

  const handlePasswordSubmit = async () => {
    setPasswordError('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError(t('กรุณากรอกข้อมูลรหัสผ่านให้ครบถ้วน', 'Please fill in all password fields'));
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError(t('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร', 'New password must be at least 6 characters'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน', 'New passwords do not match'));
      return;
    }

    setIsUpdatingPassword(true);
    const ok = await onChangePassword({
      current_password: currentPassword,
      new_password: newPassword,
    });
    setIsUpdatingPassword(false);

    if (ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handle2FAToggle = async () => {
    if (!onToggleTwoFactor || isToggling2FA) return;
    setIsToggling2FA(true);
    await onToggleTwoFactor(!twoFactor?.enabled);
    setIsToggling2FA(false);
  };

  const hasOtherDevices = devices.some((d) => !d.is_current);

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <div className="flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-neutral-400">
          <Shield className="w-3.5 h-3.5" />
          <span>Security · Password · 2FA · Devices</span>
        </div>
        <h2 className="text-lg font-semibold text-[#111111] dark:text-white mt-1">
          {t('ตั้งค่าความปลอดภัย', 'Security Settings')}
        </h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
          {t(
            'จัดการรหัสผ่าน การยืนยันตัวตน 2 ขั้นตอน (2FA) และอุปกรณ์ที่เชื่อมต่อ',
            'Manage your password, two-factor authentication (2FA), and connected devices'
          )}
        </p>
      </div>

      {/* Change Password */}
      <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#111111] dark:text-neutral-200" />
          <h3 className="text-sm font-semibold text-[#111111] dark:text-white">
            {t('เปลี่ยนรหัสผ่าน', 'Change Password')}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300 mb-1">
              {t('รหัสผ่านปัจจุบัน', 'Current Password')}
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-neutral-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300 mb-1">
              {t('รหัสผ่านใหม่', 'New Password')}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-neutral-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300 mb-1">
              {t('ยืนยันรหัสผ่านใหม่', 'Confirm Password')}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-neutral-400"
            />
          </div>
        </div>

        {passwordError && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{passwordError}</p>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handlePasswordSubmit}
            disabled={isUpdatingPassword}
            className="px-3.5 py-2 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] hover:bg-neutral-800 dark:hover:bg-neutral-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isUpdatingPassword ? t('กำลังอัปเดต...', 'Updating...') : t('อัปเดตรหัสผ่าน', 'Update Password')}</span>
          </button>
        </div>
      </div>

      {/* Two-Factor Authentication (2FA) */}
      <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#111111] dark:text-neutral-200 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-[#111111] dark:text-white">
                {t('การยืนยันตัวตน 2 ขั้นตอน (2FA)', 'Two-Factor Authentication (2FA)')}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                {t(
                  'เพิ่มความปลอดภัยอีกชั้นด้วยรหัสยืนยันจากแอป Authenticator',
                  'Add an extra layer of security with an authenticator app'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handle2FAToggle}
            disabled={isToggling2FA}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 disabled:opacity-50 ${
              twoFactor?.enabled
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-[#111111] dark:bg-white text-white dark:text-[#111111] hover:bg-neutral-800 dark:hover:bg-neutral-200'
            }`}
          >
            {twoFactor?.enabled ? t('เปิดใช้งานอยู่ (คลิกเพื่อปิด)', 'Enabled (Disable)') : t('เปิดใช้งาน 2FA', 'Enable 2FA')}
          </button>
        </div>

        {twoFactor?.enabled && twoFactor?.setup_code && (
          <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-xs flex flex-wrap items-center justify-between gap-2">
            <span className="text-emerald-800 dark:text-emerald-300 font-medium">
              {t('รหัสตั้งค่า Authenticator:', 'Authenticator Setup Code:')}
            </span>
            <code className="font-mono-num font-semibold px-2 py-0.5 rounded bg-white dark:bg-[#141416] border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
              {twoFactor.setup_code}
            </code>
          </div>
        )}
      </div>

      {/* Connected Devices */}
      <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Laptop className="w-4 h-4 text-[#111111] dark:text-neutral-200" />
            <h3 className="text-sm font-semibold text-[#111111] dark:text-white">
              {t('อุปกรณ์ที่เข้าสู่ระบบอยู่', 'Connected Devices')}
            </h3>
          </div>
          {hasOtherDevices && onRevokeOtherDevices && (
            <button
              type="button"
              onClick={onRevokeOtherDevices}
              className="px-2.5 py-1 rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-[11px] font-medium hover:bg-rose-100 dark:hover:bg-rose-900/50 inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>{t('ออกจากระบบอุปกรณ์อื่นทั้งหมด', 'Revoke Other Devices')}</span>
            </button>
          )}
        </div>

        {devices.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {t('ไม่พบข้อมูลอุปกรณ์ที่เชื่อมต่อ', 'No connected devices found')}
          </p>
        ) : (
          <div className="space-y-2">
            {devices.map((device) => (
              <div
                key={device.id}
                className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141416] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Smartphone className="w-4 h-4 text-neutral-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-[#111111] dark:text-white truncate">
                        {device.name || device.device_name || 'Unknown Device'}
                      </p>
                      {device.is_current && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-[10px] font-mono-num text-emerald-700 dark:text-emerald-400 shrink-0">
                          {t('อุปกรณ์นี้', 'Current')}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                      {device.location || 'Thailand'} · {device.ip || '127.0.0.1'}
                    </p>
                  </div>
                </div>
                {!device.is_current && onRevokeDevice && (
                  <button
                    type="button"
                    onClick={() => onRevokeDevice(device.id)}
                    className="px-2.5 py-1 rounded border border-neutral-200 dark:border-neutral-700 hover:border-rose-400 text-[11px] font-medium text-neutral-600 dark:text-neutral-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                  >
                    {t('ยกเลิก', 'Revoke')}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
