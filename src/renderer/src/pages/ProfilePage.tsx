import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  Check,
  X
} from 'lucide-react';
import type { AvatarId } from '@shared/types';
import {
  useAppStore,
  useActiveProfile,
  useActiveProgress,
  useActiveSettings
} from '@/store/useAppStore';
import { LESSONS } from '@/data/curriculum';
import { getCharMeta } from '@/engine/myanmarUnicode';
import { useTranslations } from '@/i18n';
import { AVATAR_OPTIONS, AvatarBadge } from '@/components/AvatarBadge';

export const ProfilePage: React.FC = () => {
  const store = useAppStore((s) => s.store);
  const activeProfile = useActiveProfile();
  const progress = useActiveProgress();
  const settings = useActiveSettings();
  const setActiveProfile = useAppStore((s) => s.setActiveProfile);
  const createProfile = useAppStore((s) => s.createProfile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const deleteProfile = useAppStore((s) => s.deleteProfile);
  const resetProgress = useAppStore((s) => s.resetProgress);
  const applyImportedStore = useAppStore((s) => s.applyImportedStore);
  const showToast = useAppStore((s) => s.showToast);
  const openPractice = useAppStore((s) => s.openPractice);
  const t = useTranslations(settings.language);

  const [formMode, setFormMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [nameInput, setNameInput] = useState('');
  const [avatarInput, setAvatarInput] = useState<AvatarId>('lotus');
  const [confirmReset, setConfirmReset] = useState(false);

  const analytics = useMemo(() => {
    const sessions = progress?.sessions ?? [];
    const clearedLevels = Object.values(progress?.lessons ?? {}).filter((l) => l.stars >= 1).length;
    const trend = [...sessions].slice(0, 14).reverse();

    const weakList = Object.entries(progress?.weakKeys ?? {})
      .filter(([, s]) => s.hits + s.misses >= 2)
      .map(([char, s]) => ({
        char,
        hits: s.hits,
        misses: s.misses,
        errorRate: s.misses / (s.hits + s.misses)
      }))
      .sort((a, b) => b.errorRate - a.errorRate || b.misses - a.misses)
      .slice(0, 16);

    return { clearedLevels, trend, weakList };
  }, [progress]);

  const handleSaveForm = async (): Promise<void> => {
    const clean = nameInput.trim();
    if (!clean) return;
    if (formMode === 'create') {
      await createProfile(clean, avatarInput);
    } else if (formMode === 'edit' && activeProfile) {
      await updateProfile(activeProfile.id, { name: clean, avatarId: avatarInput });
    }
    setFormMode('closed');
  };

  const handleExport = async (): Promise<void> => {
    if (!activeProfile) return;
    const res = await window.api.exportProfileBackup(activeProfile.id);
    if (res.canceled) return;
    if (res.error) showToast(res.error);
    else showToast(t.profile.backupSaved);
  };

  const handleImport = async (): Promise<void> => {
    const res = await window.api.importProfileBackup();
    if (res.canceled) return;
    if (res.error) showToast(res.error);
    else if (res.store) {
      applyImportedStore(res.store);
      showToast(t.profile.backupImported);
    }
  };

  const maxSpm = Math.max(20, ...analytics.trend.map((s) => s.spm));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="soft-scroll h-full overflow-y-auto px-6 py-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-[1120px] flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-ink">{t.profile.title}</h1>
            <p className="mt-1 text-sm text-muted">{t.profile.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleImport()}
              className="flex items-center gap-1.5 rounded-2xl border border-border/80 bg-surface-strong/70 px-3.5 py-2 text-xs font-bold text-ink hover:border-lotus/50"
            >
              <Upload size={14} className="text-sage" />
              <span>{t.profile.importBackup}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleExport()}
              className="flex items-center gap-1.5 rounded-2xl border border-border/80 bg-surface-strong/70 px-3.5 py-2 text-xs font-bold text-ink hover:border-lotus/50"
            >
              <Download size={14} className="text-lotus" />
              <span>{t.profile.exportBackup}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setNameInput('');
                setAvatarInput('crescent');
                setFormMode('create');
              }}
              className="flex items-center gap-1.5 rounded-2xl bg-lotus px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-lotus/25"
            >
              <Plus size={14} />
              <span>{t.profile.createProfile}</span>
            </button>
          </div>
        </div>

        {/* Multi-profile cards */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(store?.profiles ?? []).map((p) => {
            const isActive = p.id === activeProfile?.id;
            const prog = store?.progressByProfile[p.id];
            const stars = Object.values(prog?.lessons ?? {}).reduce((a, l) => a + l.stars, 0);

            return (
              <div
                key={p.id}
                onClick={() => void setActiveProfile(p.id)}
                className={`glass-panel flex cursor-pointer items-center justify-between gap-3 rounded-3xl p-4 transition ${
                  isActive ? 'border-lotus ring-2 ring-lotus/30 shadow-glow' : 'hover:border-lotus/40'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <AvatarBadge avatarId={p.avatarId} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-extrabold text-ink">{p.name}</span>
                      {isActive && <Check size={14} className="shrink-0 text-sage" />}
                    </div>
                    <div className="text-[11px] font-semibold text-muted">
                      {stars} ★ · {Math.round(prog?.totalMinutes ?? 0)}m
                    </div>
                  </div>
                </div>

                {isActive && (
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => {
                        setNameInput(p.name);
                        setAvatarInput(p.avatarId);
                        setFormMode('edit');
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-muted hover:bg-surface-soft hover:text-ink"
                      title={t.profile.editProfile}
                    >
                      <Pencil size={13} />
                    </button>
                    {(store?.profiles.length ?? 0) > 1 && (
                      <button
                        type="button"
                        onClick={() => void deleteProfile(p.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-muted hover:bg-rose-soft hover:text-rose"
                        title={t.profile.deleteProfile}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Inline Create / Edit Profile Form */}
        {formMode !== 'closed' && (
          <section className="glass-strong rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink">
                {formMode === 'create' ? t.profile.createProfile : t.profile.editProfile}
              </h2>
              <button
                type="button"
                onClick={() => setFormMode('closed')}
                className="text-muted hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <label className="flex flex-1 flex-col gap-1.5">
                <span className="text-xs font-bold text-muted">{t.profile.nameLabel}</span>
                <input
                  type="text"
                  maxLength={40}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="rounded-2xl border border-border/80 bg-surface/80 px-4 py-2.5 text-sm text-ink outline-none focus:border-lotus"
                />
              </label>

              <div>
                <div className="mb-1.5 text-xs font-bold text-muted">{t.profile.avatarLabel}</div>
                <div className="flex gap-2">
                  {AVATAR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAvatarInput(opt.id)}
                      className={`rounded-2xl p-0.5 transition ${
                        avatarInput === opt.id ? 'ring-2 ring-lotus' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <AvatarBadge avatarId={opt.id} size="md" />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={!nameInput.trim()}
                onClick={() => void handleSaveForm()}
                className="rounded-2xl bg-lotus px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-45"
              >
                {t.profile.saveProfile}
              </button>
            </div>
          </section>
        )}

        {/* Stats Row */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="glass-panel rounded-2xl p-4">
            <div className="text-xs font-bold text-muted">{t.profile.completedLevels}</div>
            <div className="mt-1.5 text-3xl font-extrabold text-lotus">
              {analytics.clearedLevels}
              <span className="text-base text-muted"> / {LESSONS.length}</span>
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <div className="text-xs font-bold text-muted">{t.profile.totalKeystrokes}</div>
            <div className="mt-1.5 text-3xl font-extrabold text-ink">
              {(progress?.totalKeystrokes ?? 0).toLocaleString()}
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <div className="text-xs font-bold text-muted">{t.profile.totalTime}</div>
            <div className="mt-1.5 text-3xl font-extrabold text-sage">
              {Math.round(progress?.totalMinutes ?? 0)} min
            </div>
          </div>
        </section>

        {/* Speed & Accuracy Trend SVG Chart */}
        <section className="glass-panel rounded-3xl p-5">
          <h2 className="mb-3 text-base font-extrabold text-ink">{t.profile.trendTitle}</h2>
          {analytics.trend.length < 2 ? (
            <p className="py-6 text-center text-xs text-muted">{t.profile.noAnalytics}</p>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 600 180" className="h-[175px] w-full">
                {/* Soft grid lines */}
                {[30, 80, 130].map((y) => (
                  <line
                    key={y}
                    x1="36"
                    y1={y}
                    x2="580"
                    y2={y}
                    stroke="var(--surface-border)"
                    strokeDasharray="4 4"
                  />
                ))}
                {/* SPM Area / Line */}
                <polyline
                  fill="none"
                  stroke="var(--accent-lotus)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={analytics.trend
                    .map((s, idx) => {
                      const x = 44 + (idx / (analytics.trend.length - 1)) * 524;
                      const y = 148 - (s.spm / maxSpm) * 114;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
                {/* Accuracy Line */}
                <polyline
                  fill="none"
                  stroke="var(--accent-sage)"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={analytics.trend
                    .map((s, idx) => {
                      const x = 44 + (idx / (analytics.trend.length - 1)) * 524;
                      const y = 148 - (s.accuracy / 100) * 114;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
                {analytics.trend.map((s, idx) => {
                  const x = 44 + (idx / (analytics.trend.length - 1)) * 524;
                  const ySpm = 148 - (s.spm / maxSpm) * 114;
                  return (
                    <circle key={s.id} cx={x} cy={ySpm} r="4" fill="var(--accent-lotus)" />
                  );
                })}
                <text x="44" y="170" fontSize="10" fill="var(--accent-lotus)" fontWeight="bold">
                  ● SPM
                </text>
                <text x="104" y="170" fontSize="10" fill="var(--accent-sage)" fontWeight="bold">
                  ┈ Accuracy %
                </text>
              </svg>
            </div>
          )}
        </section>

        {/* Weak Keys Heatmap */}
        <section className="glass-panel rounded-3xl p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-ink">{t.profile.weakKeysMap}</h2>
              <p className="text-xs text-muted">{t.profile.weakKeysHint}</p>
            </div>
            {analytics.weakList.some((w) => w.misses > 0) && (
              <button
                type="button"
                onClick={() => {
                  const chars = analytics.weakList
                    .filter((w) => w.misses > 0)
                    .slice(0, 6)
                    .map((w) => w.char);
                  openPractice({
                    kind: 'weak-keys',
                    title: t.home.weakKeysCTA,
                    text: [...chars, ...chars, ...chars, ...chars].join(' ')
                  });
                }}
                className="rounded-full bg-rose-soft px-3 py-1.5 text-xs font-bold text-rose hover:opacity-85"
              >
                {t.practice.practiceWeakKeys}
              </button>
            )}
          </div>

          {analytics.weakList.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted">{t.profile.noAnalytics}</p>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {analytics.weakList.map((w) => {
                const meta = getCharMeta(w.char);
                const acc = Math.round((1 - w.errorRate) * 100);
                const tintClass =
                  acc < 75
                    ? 'border-rose/50 bg-rose-soft text-rose'
                    : acc < 90
                      ? 'border-gold/45 bg-gold-soft text-gold'
                      : 'border-sage/40 bg-sage-soft text-sage';

                return (
                  <div
                    key={w.char}
                    title={`${meta.nameEn} (${w.hits} hits, ${w.misses} misses)`}
                    className={`flex flex-col items-center rounded-2xl border p-2.5 ${tintClass}`}
                  >
                    <span className="font-myanmar text-2xl font-bold leading-tight">
                      {meta.display}
                    </span>
                    <span className="mt-1 text-[10px] font-extrabold">{acc}%</span>
                    <span className="text-[9px] opacity-75">
                      {w.hits}/{w.misses}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Danger Zone Reset */}
        <section className="flex items-center justify-end gap-2 pb-4">
          {confirmReset ? (
            <>
              <span className="text-xs font-semibold text-rose">{t.profile.resetConfirm}</span>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-border/80 px-3 py-1.5 text-xs font-bold text-muted"
              >
                {t.profile.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  void resetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose px-3 py-1.5 text-xs font-extrabold text-white"
              >
                {t.profile.resetProgress}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 rounded-2xl border border-rose/30 bg-rose-soft/50 px-4 py-2 text-xs font-bold text-rose hover:bg-rose-soft"
            >
              <RotateCcw size={13} />
              <span>{t.profile.resetProgress}</span>
            </button>
          )}
        </section>
      </div>
    </motion.div>
  );
};
