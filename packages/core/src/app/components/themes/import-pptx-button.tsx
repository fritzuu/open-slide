import {
  AlertCircle,
  ChevronDown,
  FileUp,
  Layers,
  Loader2,
  Palette,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { type ChangeEvent, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  importPptxAsTheme,
  type PptxImportMode,
  stopSession,
  useAgentSession,
  useAgentSessions,
} from '@/lib/agent/use-agent';

export function ImportPptxThemeButton({
  size = 'sm',
  variant = 'outline',
  onStarted,
  onDeckCreated,
}: {
  size?: 'xs' | 'sm' | 'default';
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  onStarted?: (sessionId: string | null, slug: string) => void;
  onDeckCreated?: (slideId: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const modeRef = useRef<PptxImportMode>('both');
  const [importing, setImporting] = useState(false);

  const pickFile = (mode: PptxImportMode) => {
    modeRef.current = mode;
    inputRef.current?.click();
  };

  const onFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || importing) return;
    const mode = modeRef.current;
    setImporting(true);
    try {
      const result = await importPptxAsTheme(file, mode);
      if (result.sessionId || mode !== 'deck') {
        onStarted?.(result.sessionId, result.slug);
      }
      const openDeckAction =
        result.slideId && onDeckCreated
          ? {
              label: 'Open 1:1 Deck',
              onClick: () => onDeckCreated(result.slideId as string),
            }
          : undefined;
      if (mode === 'deck') {
        toast.success(
          `Generated 1:1 deck "${result.slug}" (${result.slideCount} slides, ${result.assetCount} assets).`,
          { action: openDeckAction },
        );
      } else if (mode === 'both') {
        toast.success(
          result.sessionId
            ? `Generated 1:1 deck "${result.slug}" & started theme agent (${result.slideCount} slides${result.referenceCount > 0 ? `, ${result.referenceCount} visual refs` : ''})…`
            : `Generated 1:1 deck "${result.slug}" — connect an agent to finish building the theme.`,
          { action: openDeckAction },
        );
      } else {
        toast.success(
          result.sessionId
            ? `Extracted ${result.slideCount} slide(s) & ${result.assetCount} asset(s)${result.referenceCount > 0 ? ` + ${result.referenceCount} visual refs` : ''} — agent is building "${result.slug}" theme…`
            : `Extracted ${result.slideCount} slide(s) — connect an agent to finish generating "${result.slug}".`,
        );
      }
    } catch (err) {
      toast.error('Failed to import PPTX template', {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        className="hidden"
        onChange={onFileChange}
      />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button type="button" size={size} variant={variant} disabled={importing} />}
        >
          {importing ? (
            <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
          ) : (
            <FileUp className="size-3.5" />
          )}
          {importing ? 'Importing PPTX…' : 'Import PPTX'}
          <ChevronDown className="size-3 opacity-60" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem onClick={() => pickFile('both')}>
            <Sparkles className="size-3.5" />
            <div className="flex flex-col">
              <span className="text-[12.5px] font-medium">1:1 Deck + Reusable Theme</span>
              <span className="text-[11px] text-muted-foreground">
                Exact slide clone + AI theme bundle
              </span>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => pickFile('deck')}>
            <Layers className="size-3.5" />
            <div className="flex flex-col">
              <span className="text-[12.5px] font-medium">1:1 Slide Deck (Instant)</span>
              <span className="text-[11px] text-muted-foreground">
                Deterministic exact coordinates &amp; assets
              </span>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => pickFile('theme')}>
            <Palette className="size-3.5" />
            <div className="flex flex-col">
              <span className="text-[12.5px] font-medium">Reusable Theme Only</span>
              <span className="text-[11px] text-muted-foreground">
                Extract blueprint &amp; build theme via agent
              </span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

export function ThemeImportProgress({
  sessionId,
  slug,
  onDismiss,
}: {
  sessionId: string | null;
  slug: string | null;
  onDismiss?: () => void;
}) {
  const { sessions } = useAgentSessions();
  const targetSession =
    (sessionId ? sessions.find((s) => s.id === sessionId) : null) ??
    sessions.find((s) => s.status === 'running' && s.slideId === null) ??
    null;
  const full = useAgentSession(targetSession?.id ?? null);

  const items = full?.items ?? [];
  const lastError = [...items].reverse().find((i) => i.kind === 'error');

  if (targetSession?.status === 'running') {
    const lastTool = [...items].reverse().find((i) => i.kind === 'tool');
    const activity =
      lastTool?.kind === 'tool'
        ? `${lastTool.title}${lastTool.detail ? ` · ${lastTool.detail}` : ''}`
        : 'Analyzing extracted blueprint…';

    return (
      <div className="mb-6 flex items-center justify-between gap-3 rounded-[10px] border border-border bg-card px-3.5 py-2.5 shadow-edge">
        <div className="flex min-w-0 items-center gap-2.5">
          <Loader2 className="size-4 shrink-0 animate-spin text-brand motion-reduce:animate-none" />
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium">
              Generating theme{slug ? ` “${slug}”` : ''}…
            </p>
            <p className="truncate font-mono text-[11px] text-muted-foreground">{activity}</p>
          </div>
        </div>
        <Button
          type="button"
          size="xs"
          variant="ghost"
          onClick={() => void stopSession(targetSession.id)}
        >
          <Square className="size-2.5 fill-current" />
          Stop
        </Button>
      </div>
    );
  }

  if (sessionId && lastError?.kind === 'error') {
    return (
      <div
        role="alert"
        className="mb-6 flex items-start justify-between gap-3 rounded-[10px] border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-destructive"
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div className="min-w-0">
            <p className="text-[12.5px] font-medium">
              Failed to generate theme{slug ? ` “${slug}”` : ''}
            </p>
            <p className="mt-0.5 break-words font-mono text-[11px] opacity-90">{lastError.text}</p>
          </div>
        </div>
        {onDismiss && (
          <Button type="button" size="xs" variant="ghost" onClick={onDismiss} aria-label="Dismiss">
            <X className="size-3.5" />
          </Button>
        )}
      </div>
    );
  }

  return null;
}
