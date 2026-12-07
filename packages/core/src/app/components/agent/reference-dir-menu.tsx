import { Eye, FolderGit2, FolderOpen, FolderPlus, Loader2, Pencil, Plus, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  addReferenceDir,
  pickReferenceDir,
  removeReferenceDir,
  setReferenceDirMode,
} from '@/lib/agent/use-agent';
import { cn } from '@/lib/utils';
import type { AgentReferenceDir, AgentReferenceDirMode } from '../../../agent/types';

export function folderBasename(dir: string): string {
  const trimmed = dir.replace(/[\\/]+$/, '');
  const parts = trimmed.split(/[\\/]/);
  return parts.at(-1) || dir;
}

export function ReferenceDirMenu({ dirs }: { dirs: AgentReferenceDir[] }) {
  const [open, setOpen] = useState(false);
  const [defaultMode, setDefaultMode] = useState<AgentReferenceDirMode>('read');
  const [pathInput, setPathInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const value = pathInput.trim();
    if (!value || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await addReferenceDir(value, defaultMode);
      setPathInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid directory');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePick = async () => {
    if (picking) return;
    setPicking(true);
    setError(null);
    try {
      const result = await pickReferenceDir(defaultMode);
      if (!result.supported) {
        toast.info('Native folder picker unavailable — paste a folder path instead.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open folder picker');
    } finally {
      setPicking(false);
    }
  };

  const hasWritable = dirs.some((d) => d.mode === 'readWrite');

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        aria-label="Attach project folder"
        title={
          dirs.length > 0
            ? `${dirs.length} project folder(s) attached${hasWritable ? ' (includes read & write)' : ' (read-only)'}`
            : 'Attach a coding project folder as context'
        }
        className={cn(
          'flex h-7 min-w-0 shrink-0 items-center gap-1 rounded-[6px] px-1.5 text-[12px] text-muted-foreground outline-none transition-colors duration-100 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 aria-expanded:bg-muted aria-expanded:text-foreground',
          dirs.length > 0 && 'text-foreground',
        )}
      >
        <FolderPlus className="size-3.5 shrink-0" />
        {dirs.length > 0 && (
          <span
            className={cn(
              'rounded px-1 text-[10.5px] font-medium tabular-nums',
              hasWritable ? 'bg-brand/15 text-brand' : 'bg-foreground/10',
            )}
          >
            {dirs.length}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={8} className="w-80 p-3">
        <div className="flex flex-col gap-2.5">
          <div>
            <h3 className="font-heading text-[12.5px] font-semibold tracking-tight">
              Project folders
            </h3>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Attach local folders as read-only reference or allow the agent to read &amp; edit.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-[6px] bg-muted/60 p-0.5">
            <button
              type="button"
              onClick={() => setDefaultMode('read')}
              className={cn(
                'flex h-6 items-center justify-center gap-1 rounded-[5px] text-[11px] font-medium transition-colors',
                defaultMode === 'read'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Eye className="size-3" />
              Read-only
            </button>
            <button
              type="button"
              onClick={() => setDefaultMode('readWrite')}
              className={cn(
                'flex h-6 items-center justify-center gap-1 rounded-[5px] text-[11px] font-medium transition-colors',
                defaultMode === 'readWrite'
                  ? 'bg-background text-brand shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Pencil className="size-3" />
              Read &amp; write
            </button>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full justify-center gap-1.5 text-[12px]"
            disabled={picking}
            onClick={handlePick}
          >
            {picking ? (
              <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
            ) : (
              <FolderOpen className="size-3.5" />
            )}
            {picking ? 'Waiting for folder…' : 'Pick folder…'}
          </Button>

          <form onSubmit={handleAdd} className="flex items-center gap-1.5">
            <Input
              value={pathInput}
              onChange={(e) => {
                setPathInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="~/Coding-Project/my-app"
              className="h-7 flex-1 font-mono text-[11.5px]"
              disabled={submitting}
            />
            <Button
              type="submit"
              size="icon-sm"
              variant="secondary"
              aria-label="Add folder path"
              disabled={!pathInput.trim() || submitting}
            >
              {submitting ? (
                <Loader2 className="size-3 animate-spin motion-reduce:animate-none" />
              ) : (
                <Plus className="size-3.5" />
              )}
            </Button>
          </form>

          {error && <p className="text-[11px] leading-snug text-destructive">{error}</p>}

          {dirs.length > 0 && (
            <div className="flex max-h-40 flex-col gap-1 overflow-y-auto border-t border-border pt-2">
              {dirs.map((dir) => {
                const isWritable = dir.mode === 'readWrite';
                return (
                  <div
                    key={dir.path}
                    className="flex items-center justify-between gap-1.5 rounded-[6px] bg-muted/60 px-2 py-1"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <FolderGit2 className="size-3.5 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-medium leading-tight">
                          {folderBasename(dir.path)}
                        </p>
                        <p
                          className="truncate font-mono text-[10px] text-muted-foreground"
                          title={dir.path}
                        >
                          {dir.path}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        title={
                          isWritable
                            ? 'Read & write enabled — click to switch to read-only'
                            : 'Read-only — click to allow read & write'
                        }
                        onClick={() =>
                          setReferenceDirMode(dir.path, isWritable ? 'read' : 'readWrite')
                        }
                        className={cn(
                          'h-5 rounded px-1.5 text-[10px] font-semibold tracking-wide transition-colors',
                          isWritable
                            ? 'bg-brand/15 text-brand hover:bg-brand/25'
                            : 'bg-foreground/10 text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {isWritable ? 'RW' : 'RO'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${folderBasename(dir.path)}`}
                        onClick={() => removeReferenceDir(dir.path)}
                        className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
