import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  Upload,
  Search,
  Play,
  Pencil,
  Trash2,
  AlertTriangle,
  Sparkles,
  Clock,
  Hash,
  FileText,
  X
} from 'lucide-react';
import type { CustomParagraph, CustomSessionMode } from '@shared/types';
import { useAppStore, useActiveProgress, useActiveSettings } from '@/store/useAppStore';
import { countMyanmarMetrics, normalizeTargetText } from '@/engine/myanmarUnicode';
import { convertZawgyiToUnicode, detectZawgyi } from '@/engine/zawgyiService';
import { useTranslations } from '@/i18n';

export const CustomStudioPage: React.FC = () => {
  const settings = useActiveSettings();
  const progress = useActiveProgress();
  const openPractice = useAppStore((s) => s.openPractice);
  const saveCustomParagraph = useAppStore((s) => s.saveCustomParagraph);
  const deleteCustomParagraph = useAppStore((s) => s.deleteCustomParagraph);
  const showToast = useAppStore((s) => s.showToast);
  const t = useTranslations(settings.language);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [sessionMode, setSessionMode] = useState<CustomSessionMode>({ kind: 'full' });

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [content, setContent] = useState('');
  const [wasConverted, setWasConverted] = useState(false);
  const [dismissedZawgyi, setDismissedZawgyi] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const paragraphs = progress?.customParagraphs ?? [];

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of paragraphs) {
      p.tags.forEach((tag) => set.add(tag));
    }
    return ['all', ...Array.from(set)];
  }, [paragraphs]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return paragraphs.filter((p) => {
      const matchesTag = selectedTag === 'all' || p.tags.includes(selectedTag);
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tags.some((tg) => tg.includes(q)) ||
        p.content.toLowerCase().includes(q);
      return matchesTag && matchesQ;
    });
  }, [paragraphs, searchQuery, selectedTag]);

  const liveCounts = useMemo(() => countMyanmarMetrics(content), [content]);
  const zawgyiCheck = useMemo(() => detectZawgyi(content), [content]);
  const previewConverted = useMemo(() => {
    if (!zawgyiCheck.isLikelyZawgyi || dismissedZawgyi) return '';
    return convertZawgyiToUnicode(content);
  }, [zawgyiCheck.isLikelyZawgyi, dismissedZawgyi, content]);

  const openNewEditor = (): void => {
    setEditingId(undefined);
    setTitle('');
    setTagsRaw('');
    setContent('');
    setWasConverted(false);
    setDismissedZawgyi(false);
    setEditorOpen(true);
  };

  const openEditEditor = (p: CustomParagraph): void => {
    setEditingId(p.id);
    setTitle(p.title);
    setTagsRaw(p.tags.join(', '));
    setContent(p.content);
    setWasConverted(Boolean(p.wasConvertedFromZawgyi));
    setDismissedZawgyi(false);
    setEditorOpen(true);
  };

  const handleImportDialog = async (): Promise<void> => {
    const res = await window.api.importTextFile();
    if (res.canceled) return;
    if (res.error) {
      showToast(res.error);
      return;
    }
    if (res.content !== undefined) {
      setEditingId(undefined);
      setTitle(res.fileName ?? 'Imported Text');
      setTagsRaw('imported');
      setContent(res.content);
      setWasConverted(false);
      setDismissedZawgyi(false);
      setEditorOpen(true);
    }
  };

  const handleFileDrop = async (e: React.DragEvent<HTMLTextAreaElement>): Promise<void> => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!/\.(txt|md)$/i.test(file.name)) {
      showToast('Please drop a .txt or .md UTF-8 file.');
      return;
    }
    if (file.size > 512 * 1024) {
      showToast('File is larger than 512 KB.');
      return;
    }
    const text = await file.text();
    if (!title.trim()) {
      setTitle(file.name.replace(/\.(txt|md)$/i, ''));
    }
    setContent(text);
    setDismissedZawgyi(false);
    setWasConverted(false);
  };

  const handleConvertZawgyi = (): void => {
    const converted = convertZawgyiToUnicode(content);
    setContent(converted);
    setWasConverted(true);
    setDismissedZawgyi(true);
    showToast(t.custom.convertedSuccess);
  };

  const handleSave = async (launchAfter: boolean): Promise<void> => {
    const normalized = normalizeTargetText(content);
    if (!normalized) return;
    const counts = countMyanmarMetrics(normalized);
    const tags = tagsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const savedTitle = title.trim() || 'Untitled Practice';
    const nextStore = await saveCustomParagraph({
      id: editingId,
      title: savedTitle,
      content: normalized,
      tags,
      wordCount: counts.words,
      syllableCount: counts.syllables,
      wasConvertedFromZawgyi: wasConverted
    });
    setEditorOpen(false);

    if (launchAfter && nextStore) {
      const list = nextStore.progressByProfile[nextStore.activeProfileId]?.customParagraphs ?? [];
      const found =
        (editingId ? list.find((p) => p.id === editingId) : list[0]) ??
        list[0];
      if (found) {
        openPractice({ kind: 'custom', paragraph: found, mode: sessionMode });
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="soft-scroll h-full overflow-y-auto px-6 py-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-[1140px] flex-col gap-5">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-ink">{t.custom.title}</h1>
            <p className="mt-1 text-sm text-muted">{t.custom.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleImportDialog()}
              className="flex items-center gap-2 rounded-2xl border border-border/80 bg-surface-strong/70 px-4 py-2.5 text-xs font-bold text-ink transition hover:border-lotus/50"
            >
              <Upload size={14} className="text-sage" />
              <span>{t.custom.importFile}</span>
            </button>
            <button
              type="button"
              onClick={openNewEditor}
              className="flex items-center gap-2 rounded-2xl bg-lotus px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-lotus/25 transition hover:brightness-105"
            >
              <Plus size={15} />
              <span>{t.custom.newParagraph}</span>
            </button>
          </div>
        </div>

        {/* Session Mode Picker Bar */}
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <span className="text-xs font-extrabold text-ink">{t.custom.modeLabel}</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSessionMode({ kind: 'full' })}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                sessionMode.kind === 'full'
                  ? 'bg-lotus text-white'
                  : 'bg-surface-soft text-muted hover:text-ink'
              }`}
            >
              <FileText size={13} />
              <span>{t.custom.modeFull}</span>
            </button>

            {([60, 180, 300] as const).map((sec) => {
              const active = sessionMode.kind === 'timed' && sessionMode.seconds === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSessionMode({ kind: 'timed', seconds: sec })}
                  className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    active ? 'bg-lotus text-white' : 'bg-surface-soft text-muted hover:text-ink'
                  }`}
                >
                  <Clock size={12} />
                  <span>{sec / 60}m</span>
                </button>
              );
            })}

            {([20, 50, 100] as const).map((cnt) => {
              const active = sessionMode.kind === 'syllables' && sessionMode.count === cnt;
              return (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setSessionMode({ kind: 'syllables', count: cnt })}
                  className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    active ? 'bg-sage text-white' : 'bg-surface-soft text-muted hover:text-ink'
                  }`}
                >
                  <Hash size={12} />
                  <span>{cnt}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Tag Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.custom.searchPlaceholder}
              className="w-full rounded-2xl border border-border/80 bg-surface-strong/70 py-2.5 pl-10 pr-4 text-xs font-medium text-ink outline-none transition focus:border-lotus"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  selectedTag === tag
                    ? 'bg-lotus-soft text-lotus ring-1 ring-lotus/40'
                    : 'bg-surface-soft/70 text-muted hover:text-ink'
                }`}
              >
                {tag === 'all' ? 'All' : `#${tag}`}
              </button>
            ))}
          </div>
        </div>

        {/* Saved Paragraphs Grid */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-muted">
            {t.custom.emptyLibrary}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <motion.article
                key={p.id}
                whileHover={{ y: -3 }}
                className="glass-panel flex flex-col justify-between rounded-3xl p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-myanmar text-sm font-extrabold text-ink">{p.title}</h3>
                    {p.wasConvertedFromZawgyi && (
                      <span className="shrink-0 rounded-full bg-sage-soft px-2 py-0.5 text-[9px] font-bold text-sage">
                        {t.custom.convertedBadge}
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 line-clamp-3 font-myanmar text-xs leading-loose text-muted">
                    {p.content}
                  </p>

                  {p.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {p.tags.map((tg) => (
                        <span
                          key={tg}
                          className="rounded-full bg-surface-soft px-2 py-0.5 text-[10px] font-semibold text-muted"
                        >
                          #{tg}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 border-t border-border/50 pt-3">
                  <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-muted">
                    <span>
                      {p.syllableCount} {t.custom.syllables} · {p.wordCount} {t.custom.words}
                    </span>
                    {p.attempts > 0 && (
                      <span className="text-sage">
                        {p.bestSpm} SPM · {p.bestAccuracy}%
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openPractice({ kind: 'custom', paragraph: p, mode: sessionMode })}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-lotus px-3 py-2 text-xs font-extrabold text-white transition hover:brightness-105"
                    >
                      <Play size={13} fill="currentColor" />
                      <span>{t.custom.practice}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditEditor(p)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-border/70 bg-surface-strong/70 text-muted transition hover:border-lotus/50 hover:text-ink"
                      title={t.custom.edit}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteCustomParagraph(p.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-border/70 bg-surface-strong/70 text-muted transition hover:border-rose/50 hover:text-rose"
                      title={t.custom.delete}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal with Live Zawgyi Detection */}
      <AnimatePresence>
        {editorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1022]/45 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="glass-strong soft-scroll max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-3xl p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-ink">
                  {editingId ? t.custom.editorTitleEdit : t.custom.editorTitleNew}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-muted hover:bg-surface-soft hover:text-ink"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex flex-col gap-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-muted">{t.custom.fieldTitle}</span>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={t.custom.fieldTitlePlaceholder}
                      className="rounded-2xl border border-border/80 bg-surface/80 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-lotus"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-muted">{t.custom.fieldTags}</span>
                    <input
                      type="text"
                      value={tagsRaw}
                      onChange={(e) => setTagsRaw(e.target.value)}
                      placeholder={t.custom.fieldTagsPlaceholder}
                      className="rounded-2xl border border-border/80 bg-surface/80 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-lotus"
                    />
                  </label>
                </div>

                {/* Live Zawgyi Detection Warning + One-click Conversion */}
                {zawgyiCheck.isLikelyZawgyi && !dismissedZawgyi && (
                  <div className="rounded-2xl border border-gold/50 bg-gold-soft/80 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-gold" />
                        <div>
                          <div className="text-xs font-extrabold text-ink">
                            {t.custom.zawgyiWarningTitle}
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                            {t.custom.zawgyiWarningBody} ({t.custom.zawgyiProb}:{' '}
                            {Math.round(zawgyiCheck.probability * 100)}%)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDismissedZawgyi(true)}
                          className="rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-muted hover:text-ink"
                        >
                          {t.custom.keepOriginal}
                        </button>
                        <button
                          type="button"
                          onClick={handleConvertZawgyi}
                          className="flex items-center gap-1.5 rounded-xl bg-gold px-3.5 py-1.5 text-[11px] font-extrabold text-white transition hover:brightness-105"
                        >
                          <Sparkles size={12} />
                          <span>{t.custom.convertOneClick}</span>
                        </button>
                      </div>
                    </div>

                    {previewConverted && (
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <div className="rounded-xl border border-border/50 bg-surface/65 p-2.5">
                          <div className="mb-1 text-[10px] font-bold uppercase text-muted">
                            {t.custom.previewBefore}
                          </div>
                          <p className="line-clamp-2 font-myanmar text-xs leading-loose text-ink/80">
                            {content}
                          </p>
                        </div>
                        <div className="rounded-xl border border-sage/40 bg-sage-soft/50 p-2.5">
                          <div className="mb-1 text-[10px] font-bold uppercase text-sage">
                            {t.custom.previewAfter}
                          </div>
                          <p className="line-clamp-2 font-myanmar text-xs leading-loose text-ink">
                            {previewConverted}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted">{t.custom.fieldContent}</span>
                    <span className="text-[11px] font-semibold text-muted">
                      {liveCounts.syllables} {t.custom.syllables} · {liveCounts.words}{' '}
                      {t.custom.words} · {liveCounts.codePoints} {t.custom.chars}
                    </span>
                  </div>
                  <textarea
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value);
                      setDismissedZawgyi(false);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => void handleFileDrop(e)}
                    rows={7}
                    placeholder={t.custom.fieldContentPlaceholder}
                    className={`rounded-2xl border bg-surface/80 p-4 font-myanmar text-sm leading-loose text-ink outline-none transition ${
                      dragActive ? 'border-lotus ring-2 ring-lotus/30' : 'border-border/80 focus:border-lotus'
                    }`}
                  />
                </label>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="rounded-2xl border border-border/80 px-4 py-2.5 text-xs font-bold text-muted hover:text-ink"
                  >
                    {t.custom.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={!content.trim()}
                    onClick={() => void handleSave(false)}
                    className="rounded-2xl border border-lotus/40 bg-lotus-soft px-4 py-2.5 text-xs font-extrabold text-lotus transition hover:opacity-90 disabled:opacity-45"
                  >
                    {t.custom.save}
                  </button>
                  <button
                    type="button"
                    disabled={!content.trim()}
                    onClick={() => void handleSave(true)}
                    className="flex items-center gap-1.5 rounded-2xl bg-lotus px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-lotus/25 transition hover:brightness-105 disabled:opacity-45"
                  >
                    <Play size={13} fill="currentColor" />
                    <span>{t.custom.saveAndPractice}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
