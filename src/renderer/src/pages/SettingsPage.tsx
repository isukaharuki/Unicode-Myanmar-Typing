import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Monitor, Keyboard, Volume2, Sparkles } from 'lucide-react';
import type { AmbientMotionMode, ThemeMode, TypingFontPreference } from '@shared/types';
import { useAppStore, useActiveSettings } from '@/store/useAppStore';
import { KEYBOARD_LAYOUTS, getLayout } from '@/engine/keymaps';
import { useTranslations } from '@/i18n';

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ title, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/50 bg-surface-soft/45 px-4 py-3">
    <div>
      <div className="text-xs font-extrabold text-ink">{title}</div>
      <div className="mt-0.5 text-[11px] text-muted">{description}</div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full p-1 transition ${
        checked ? 'bg-lotus' : 'bg-surface-strong border border-border'
      }`}
    >
      <span
        className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const settings = useActiveSettings();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const t = useTranslations(settings.language);
  const layout = getLayout(settings.layoutId);

  const themes: { id: ThemeMode; label: string; icon: React.FC<{ size?: number }> }[] = [
    { id: 'light', label: t.settings.themeLight, icon: Sun },
    { id: 'dark', label: t.settings.themeDark, icon: Moon },
    { id: 'system', label: t.settings.themeSystem, icon: Monitor }
  ];

  const motions: { id: AmbientMotionMode; label: string }[] = [
    { id: 'full', label: t.settings.motionFull },
    { id: 'minimal', label: t.settings.motionMinimal },
    { id: 'off', label: t.settings.motionOff }
  ];

  const fonts: { id: TypingFontPreference; label: string }[] = [
    { id: 'noto-sans-myanmar', label: 'Noto Sans Myanmar (Bundled)' },
    { id: 'pyidaungsu', label: 'Pyidaungsu (If Installed)' },
    { id: 'myanmar-text', label: 'Myanmar Text (Windows)' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="soft-scroll h-full overflow-y-auto px-6 py-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-[960px] flex-col gap-6 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">{t.settings.title}</h1>
          <p className="mt-1 text-sm text-muted">{t.settings.subtitle}</p>
        </div>

        {/* Appearance & Motion */}
        <section className="glass-panel flex flex-col gap-4 rounded-3xl p-5 lg:p-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <Sparkles size={16} className="text-lotus" />
            <span>{t.settings.sectionAppearance}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {themes.map((th) => {
              const Icon = th.icon;
              const active = settings.theme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => void updateSettings({ theme: th.id })}
                  className={`flex items-center justify-center gap-2 rounded-2xl border px-3.5 py-3 text-xs font-bold transition ${
                    active
                      ? 'border-lotus bg-lotus-soft text-lotus shadow-glow'
                      : 'border-border/70 bg-surface-soft/50 text-ink hover:border-lotus/40'
                  }`}
                >
                  <Icon size={15} />
                  <span>{th.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-bold text-muted">{t.settings.languageLabel}</div>
              <div className="flex gap-2">
                {(['en', 'my'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => void updateSettings({ language: lang })}
                    className={`flex-1 rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                      settings.language === lang
                        ? 'border-lotus bg-lotus-soft text-lotus'
                        : 'border-border/70 bg-surface-soft/50 text-ink'
                    }`}
                  >
                    {lang === 'en' ? 'English' : 'မြန်မာ (Myanmar)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-bold text-muted">{t.settings.motionLabel}</div>
              <div className="flex gap-2">
                {motions.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => void updateSettings({ ambientMotion: m.id })}
                    className={`flex-1 rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                      settings.ambientMotion === m.id
                        ? 'border-lotus bg-lotus-soft text-lotus'
                        : 'border-border/70 bg-surface-soft/50 text-ink'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-muted">
                <span>{t.settings.fontSizeLabel}</span>
                <span className="text-lotus">{settings.typingFontSize}px</span>
              </div>
              <input
                type="range"
                min={24}
                max={44}
                step={2}
                value={settings.typingFontSize}
                onChange={(e) => void updateSettings({ typingFontSize: Number(e.target.value) })}
                className="lotus-slider w-full"
              />
            </div>

            <div>
              <div className="mb-1.5 text-xs font-bold text-muted">{t.settings.typingFontLabel}</div>
              <select
                value={settings.typingFont}
                onChange={(e) =>
                  void updateSettings({ typingFont: e.target.value as TypingFontPreference })
                }
                className="w-full rounded-2xl border border-border/80 bg-surface/85 px-3.5 py-2 text-xs font-bold text-ink outline-none focus:border-lotus"
              >
                {fonts.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Keyboard & Input */}
        <section className="glass-panel flex flex-col gap-4 rounded-3xl p-5 lg:p-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <Keyboard size={16} className="text-sage" />
            <span>{t.settings.sectionTyping}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {Object.values(KEYBOARD_LAYOUTS).map((ly) => {
              const active = settings.layoutId === ly.id;
              return (
                <button
                  key={ly.id}
                  type="button"
                  onClick={() => void updateSettings({ layoutId: ly.id })}
                  className={`rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-lotus bg-lotus-soft shadow-glow'
                      : 'border-border/70 bg-surface-soft/50 hover:border-lotus/40'
                  }`}
                >
                  <div className="text-xs font-extrabold text-ink">
                    {settings.language === 'my' ? ly.nameMy : ly.nameEn}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    {settings.language === 'my' ? ly.descriptionMy : ly.descriptionEn}
                  </p>
                </button>
              );
            })}
          </div>

          <div>
            <div className="mb-1.5 text-xs font-bold text-muted">{t.settings.inputModeLabel}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void updateSettings({ inputMode: 'virtual' })}
                className={`rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                  settings.inputMode === 'virtual'
                    ? 'border-sage bg-sage-soft text-sage'
                    : 'border-border/70 bg-surface-soft/50 text-ink'
                }`}
              >
                {t.settings.inputVirtual}
              </button>
              <button
                type="button"
                onClick={() => void updateSettings({ inputMode: 'os-ime' })}
                className={`rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                  settings.inputMode === 'os-ime'
                    ? 'border-sage bg-sage-soft text-sage'
                    : 'border-border/70 bg-surface-soft/50 text-ink'
                }`}
              >
                {t.settings.inputOsIme}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <ToggleRow
              title={t.settings.freeExploreLabel}
              description={t.settings.freeExploreDesc}
              checked={settings.freeExplore}
              onChange={(freeExplore) => void updateSettings({ freeExplore })}
            />
            <ToggleRow
              title={t.settings.breakdownLabel}
              description={t.settings.breakdownDesc}
              checked={settings.showBreakdownStrip}
              onChange={(showBreakdownStrip) => void updateSettings({ showBreakdownStrip })}
            />
            <ToggleRow
              title={t.settings.keyboardLabel}
              description={t.settings.keyboardDesc}
              checked={settings.showKeyboard}
              onChange={(showKeyboard) => void updateSettings({ showKeyboard })}
            />
            <ToggleRow
              title={t.settings.fingerGuideLabel}
              description={t.settings.fingerGuideDesc}
              checked={settings.showFingerGuide}
              onChange={(showFingerGuide) => void updateSettings({ showFingerGuide })}
            />
          </div>
        </section>

        {/* Audio */}
        <section className="glass-panel flex flex-col gap-4 rounded-3xl p-5 lg:p-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <Volume2 size={16} className="text-gold" />
            <span>{t.settings.sectionAudio}</span>
          </div>

          <ToggleRow
            title={t.settings.sfxLabel}
            description={t.settings.sfxDesc}
            checked={settings.sfxEnabled}
            onChange={(sfxEnabled) => void updateSettings({ sfxEnabled })}
          />
          {settings.sfxEnabled && (
            <div className="px-2">
              <div className="mb-1 flex justify-between text-xs font-bold text-muted">
                <span>{t.settings.sfxVolume}</span>
                <span>{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) => void updateSettings({ sfxVolume: Number(e.target.value) })}
                className="lotus-slider w-full"
              />
            </div>
          )}

          <ToggleRow
            title={t.settings.ambientLabel}
            description={t.settings.ambientDesc}
            checked={settings.ambientEnabled}
            onChange={(ambientEnabled) => void updateSettings({ ambientEnabled })}
          />
          {settings.ambientEnabled && (
            <div className="px-2">
              <div className="mb-1 flex justify-between text-xs font-bold text-muted">
                <span>{t.settings.ambientVolume}</span>
                <span>{Math.round(settings.ambientVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.ambientVolume}
                onChange={(e) => void updateSettings({ ambientVolume: Number(e.target.value) })}
                className="lotus-slider w-full"
              />
            </div>
          )}
        </section>

        {/* Active Layout Keymap Reference Table */}
        <section className="glass-panel rounded-3xl p-5 lg:p-6">
          <h2 className="mb-3 text-sm font-extrabold text-ink">
            {t.settings.keymapReference}:{' '}
            <span className="text-lotus">
              {settings.language === 'my' ? layout.nameMy : layout.nameEn}
            </span>
          </h2>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
            {layout.keys.map((k) => (
              <div
                key={k.code}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-surface-soft/55 px-2.5 py-1.5 text-xs"
              >
                <span className="font-bold text-muted">{k.label}</span>
                <div className="flex items-center gap-1.5 font-myanmar">
                  <span className="font-bold text-ink">{k.unshifted}</span>
                  <span className="text-[11px] text-lotus">{k.shifted}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
};
