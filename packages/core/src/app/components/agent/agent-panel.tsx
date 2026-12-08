import {
  ChevronLeft,
  FileUp,
  FolderGit2,
  History,
  MessageSquare,
  MousePointer2,
  Palette,
  Pencil,
  Plus,
  Presentation,
  RotateCw,
  User,
  X,
} from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  autoConnect,
  clearNewDeck,
  consumeRequest,
  createSession,
  deleteSession,
  importPptxAsTheme,
  openSessionInHost,
  refreshStatus,
  removeReferenceDir,
  respond,
  sendMessage,
  setActiveSession,
  stopSession,
  useAgentSession,
  useAgentSessions,
  useAgentState,
  useAgentStatus,
  useCreateDeck,
} from '@/lib/agent/use-agent';
import { format, plural, useLocale } from '@/lib/use-locale';
import { cn } from '@/lib/utils';
import { applyCommentsPrompt } from '../../../agent/prompt';
import type { AgentTurnContext, RespondPayload } from '../../../agent/types';
import { Composer, ContextChip } from './composer';
import { ConnectView } from './connect-view';
import { HistoryView } from './history-view';
import { ModelMenu } from './model-menu';
import { PermissionMenu } from './permission-menu';
import { folderBasename, ReferenceDirMenu } from './reference-dir-menu';
import { Transcript } from './transcript';

const CREATE_THEME_PROMPT =
  'Use the create-theme skill to create a reusable theme. Ask me what it should look like first.';

export function AgentPanel({
  context,
  onClose,
}: {
  context: AgentTurnContext;
  onClose: () => void;
}) {
  const t = useLocale();
  const { status, loading, connected, provider, model, effort, modelChoices } = useAgentStatus();
  const { sessions, loaded: sessionsLoaded, activeId } = useAgentSessions();
  const session = useAgentSession(activeId);
  const { request, permissionMode, referenceDirs, newDeck, handoffs } = useAgentState();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const [manage, setManage] = useState(false);
  const [refreshingAccount, setRefreshingAccount] = useState(false);
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const navigate = useNavigate();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const running = session?.status === 'running';
  const showConnect = !loading && (!connected || manage);

  useEffect(() => {
    if (status) void autoConnect();
  }, [status]);

  const contextRef = useRef(context);
  contextRef.current = context;

  // Arriving at another deck starts a new conversation; the previous one stays
  // in history. Picking a chat from history navigates to its own deck, so it
  // survives this check.
  const slideId = context.slideId ?? null;
  const checkedSlideRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!sessionsLoaded || checkedSlideRef.current === slideId) return;
    checkedSlideRef.current = slideId;
    const active = activeId ? sessions.find((s) => s.id === activeId) : null;
    if (active?.slideId && active.slideId !== slideId) setActiveSession(null);
  }, [slideId, sessionsLoaded, activeId, sessions]);
  const isNewDeck = Boolean(context.slideId) && newDeck === context.slideId;

  // A handoff from another tab can arrive while history shows, naming the active session.
  // biome-ignore lint/correctness/useExhaustiveDependencies: every handoff shows the chat again
  useEffect(() => {
    if (activeId) setView('chat');
  }, [activeId, handoffs]);

  const ensureSession = useCallback(
    async (fresh: boolean) => {
      const current = activeId ? sessions.find((s) => s.id === activeId) : null;
      if (!provider) throw new Error('no agent connected');
      if (!fresh && current && current.status !== 'running' && current.provider === provider.id) {
        return current.id;
      }
      const created = await createSession(provider.id, contextRef.current.slideId ?? null);
      return created.id;
    },
    [activeId, sessions, provider],
  );

  const send = useCallback(
    async (text: string, fresh = false) => {
      const trimmed = text.trim();
      // A second agent would edit the same deck alongside the running one.
      if (!trimmed || sendingRef.current || (running && !fresh)) return;
      sendingRef.current = true;
      setSending(true);
      try {
        const id = await ensureSession(fresh || isNewDeck);
        setDraft('');
        await sendMessage(
          id,
          trimmed,
          isNewDeck ? { ...contextRef.current, newDeck: true } : contextRef.current,
        );
        if (isNewDeck) clearNewDeck();
      } catch (err) {
        toast.error(t.agent.toastSendFailed, {
          description: err instanceof Error ? err.message : undefined,
        });
      } finally {
        sendingRef.current = false;
        setSending(false);
      }
    },
    [ensureSession, isNewDeck, running, t],
  );

  const createDeck = useCreateDeck();

  useEffect(() => {
    if (isNewDeck && connected) textareaRef.current?.focus();
  }, [isNewDeck, connected]);

  // A request made while a turn runs waits for it to end, then joins the same
  // conversation.
  useEffect(() => {
    if (!request || loading || !connected || running) return;
    const req = consumeRequest();
    if (!req) return;
    setManage(false);
    void send(req.text);
  }, [request, loading, connected, running, send]);

  const onRespond = useCallback(
    async (itemId: string, payload: RespondPayload) => {
      if (!session) return;
      try {
        await respond(session.id, itemId, payload, contextRef.current);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : String(err));
      }
    },
    [session],
  );

  const providerName = provider?.name ?? '';
  const onEdit = useCallback(
    async (itemId: string, text: string) => {
      if (!session) return;
      try {
        await sendMessage(session.id, text, contextRef.current, itemId);
      } catch (err) {
        toast.error(t.agent.toastSendFailed, {
          description: err instanceof Error ? err.message : undefined,
        });
      }
    },
    [session, t],
  );

  const pendingComments = context.pendingComments ?? 0;

  const hasChips = Boolean(context.slideId) || referenceDirs.length > 0;
  const chips: ReactNode = hasChips ? (
    <>
      {context.slideId && (
        <ContextChip icon={<Presentation />} title={context.slideId}>
          {context.slideTitle ?? context.slideId}
          {context.pageNumber ? ` · ${format(t.agent.contextPage, { n: context.pageNumber })}` : ''}
        </ContextChip>
      )}
      {context.slideId && context.selection && (
        <ContextChip icon={<MousePointer2 />} title={context.selection.text || undefined}>
          {`<${context.selection.tagName}>`} {t.agent.contextSelection}
        </ContextChip>
      )}
      {context.slideId && pendingComments > 0 && (
        <ContextChip
          tone="brand"
          icon={<MessageSquare />}
          title={t.agent.quickApplyHint}
          onClick={
            running
              ? undefined
              : () => context.slideId && send(applyCommentsPrompt(context.slideId))
          }
        >
          {format(plural(pendingComments, t.agent.pendingComments), { count: pendingComments })} ·{' '}
          {t.agent.applyComments}
        </ContextChip>
      )}
      {referenceDirs.map((dir) => {
        const isWritable = dir.mode === 'readWrite';
        return (
          <ContextChip
            key={dir.path}
            tone={isWritable ? 'brand' : 'default'}
            icon={<FolderGit2 />}
            title={`${dir.path} (${isWritable ? 'Read & write' : 'Read-only'} · click to remove)`}
            onClick={() => removeReferenceDir(dir.path)}
          >
            {folderBasename(dir.path)}
            {isWritable ? ' · RW' : ''} ×
          </ContextChip>
        );
      })}
    </>
  ) : null;

  return (
    <div
      data-agent-provider={provider?.id}
      className="relative flex h-full min-h-0 flex-col bg-sidebar"
    >
      {running && <span aria-hidden className="agent-progress z-10" />}
      <header className="relative z-10 flex h-9 shrink-0 items-center justify-between gap-1 bg-sidebar px-2">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-full h-5 bg-gradient-to-b from-sidebar to-transparent"
        />
        <div className="flex min-w-0 items-center gap-0.5">
          {showConnect && connected ? (
            <Button size="xs" variant="ghost" onClick={() => setManage(false)}>
              {t.agent.backToChat}
            </Button>
          ) : view === 'history' ? (
            <Button size="xs" variant="ghost" onClick={() => setView('chat')}>
              <ChevronLeft className="size-3.5" />
              {t.agent.sessions}
            </Button>
          ) : (
            <h2 className="truncate px-2 text-[12.5px] font-medium">
              {session?.title || t.agent.title}
            </h2>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {connected && !showConnect && (
            <>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t.agent.sessions}
                aria-pressed={view === 'history'}
                title={t.agent.sessions}
                className="aria-pressed:bg-muted aria-pressed:text-foreground"
                onClick={() => setView((v) => (v === 'history' ? 'chat' : 'history'))}
              >
                <History className="size-3.5" />
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t.agent.newSession}
                title={t.agent.newSession}
                onClick={() => {
                  setActiveSession(null);
                  setView('chat');
                  setDraft('');
                  queueMicrotask(() => textareaRef.current?.focus());
                }}
              >
                <Plus className="size-3.5" />
              </Button>
            </>
          )}
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t.agent.close}
            title={t.agent.close}
            onClick={onClose}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      </header>

      {connected && !showConnect && provider?.account && (
        <div
          className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-y border-hairline bg-muted/40 px-3 py-1 text-[11px] text-muted-foreground"
          title={`${provider.name} account: ${provider.account}`}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <User className="size-3 shrink-0 opacity-75" aria-hidden />
            <span className="truncate font-mono text-[10.5px] text-foreground/85">
              {provider.account}
            </span>
          </span>
          <button
            type="button"
            disabled={refreshingAccount}
            aria-label="Refresh active account"
            title="Refresh active account"
            onClick={async () => {
              setRefreshingAccount(true);
              try {
                await refreshStatus();
              } finally {
                setRefreshingAccount(false);
              }
            }}
            className="inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <RotateCw
              className={cn(
                'size-2.5',
                refreshingAccount && 'animate-spin motion-reduce:animate-none',
              )}
              aria-hidden
            />
          </button>
        </div>
      )}

      {loading ? (
        <p className="px-4 py-5 text-[12px] text-muted-foreground">{t.agent.statusLoading}…</p>
      ) : showConnect ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ConnectView />
        </div>
      ) : view === 'history' ? (
        <HistoryView
          sessions={sessions}
          activeId={activeId}
          slideId={context.slideId ?? null}
          onSelect={(s) => {
            setView('chat');
            const deck = s.slideId && s.slideId !== context.slideId ? s.slideId : null;
            if (deck && openSessionInHost(deck, s.id)) return;
            setActiveSession(s.id);
            if (deck) navigate(`/s/${deck}`);
          }}
          onDelete={async (id) => {
            try {
              await deleteSession(id);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : String(err));
            }
          }}
        />
      ) : (
        <>
          {session && session.items.length > 0 ? (
            <Transcript session={session} onRespond={onRespond} onEdit={onEdit} />
          ) : isNewDeck ? (
            <NewDeckState providerName={providerName} />
          ) : (
            <EmptyState
              pendingComments={pendingComments}
              hasSlide={Boolean(context.slideId)}
              onCreate={createDeck}
              onApply={() => context.slideId && send(applyCommentsPrompt(context.slideId))}
              onTheme={() => send(CREATE_THEME_PROMPT, true)}
              onImportPptx={async (file) => {
                try {
                  const res = await importPptxAsTheme(file);
                  toast.success(
                    `Extracted ${res.slideCount} slide(s) & ${res.assetCount} asset(s) — building "${res.slug}" theme…`,
                  );
                } catch (err) {
                  toast.error('Failed to import PPTX template', {
                    description: err instanceof Error ? err.message : undefined,
                  });
                }
              }}
              onEdit={() => textareaRef.current?.focus()}
            />
          )}
          <Composer
            value={draft}
            onChange={setDraft}
            onSend={() => send(draft)}
            onStop={() =>
              session &&
              stopSession(session.id).catch((err) => {
                toast.error(err instanceof Error ? err.message : String(err));
              })
            }
            running={Boolean(running)}
            busy={sending}
            placeholder={
              isNewDeck
                ? t.agent.newDeckPlaceholder
                : format(t.agent.composerPlaceholder, { provider: providerName })
            }
            context={chips}
            controls={
              <>
                <ModelMenu
                  status={status}
                  providerId={provider?.id ?? null}
                  model={model}
                  effort={effort}
                  modelChoices={modelChoices}
                  onManage={() => setManage(true)}
                />
                <PermissionMenu mode={permissionMode} providerId={provider?.id ?? null} />
                <ReferenceDirMenu dirs={referenceDirs} />
              </>
            }
            textareaRef={textareaRef}
          />
        </>
      )}
    </div>
  );
}

function NewDeckState({ providerName }: { providerName: string }) {
  const t = useLocale();
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end overflow-y-auto px-4 py-5">
      <h2 className="font-heading text-[15px] font-semibold tracking-tight">
        {t.agent.newDeckTitle}
      </h2>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
        {format(t.agent.newDeckHint, { provider: providerName })}
      </p>
    </div>
  );
}

function EmptyState({
  pendingComments,
  hasSlide,
  onCreate,
  onApply,
  onTheme,
  onImportPptx,
  onEdit,
}: {
  pendingComments: number;
  hasSlide: boolean;
  onCreate: () => void;
  onApply: () => void;
  onTheme: () => void;
  onImportPptx: (file: File) => void;
  onEdit: () => void;
}) {
  const t = useLocale();
  const pptxInputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end overflow-y-auto px-4 py-5">
      <input
        ref={pptxInputRef}
        type="file"
        accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onImportPptx(file);
        }}
      />
      <span className="eyebrow">{t.agent.title}</span>
      <h2 className="mt-1.5 font-heading text-[15px] font-semibold tracking-tight">
        {t.agent.emptyTitle}
      </h2>
      <p className="mt-1 text-[12.5px] text-muted-foreground">{t.agent.emptyHint}</p>
      <div className="mt-4 flex flex-col gap-1.5">
        {hasSlide && pendingComments > 0 && (
          <QuickAction
            icon={<MessageSquare />}
            label={`${t.agent.quickApply} · ${format(plural(pendingComments, t.agent.pendingComments), { count: pendingComments })}`}
            hint={t.agent.quickApplyHint}
            tone="brand"
            onClick={onApply}
          />
        )}
        {hasSlide && (
          <QuickAction
            icon={<Pencil />}
            label={t.agent.quickEdit}
            hint={t.agent.quickEditHint}
            onClick={onEdit}
          />
        )}
        <QuickAction
          icon={<Presentation />}
          label={t.agent.quickCreate}
          hint={t.agent.quickCreateHint}
          onClick={onCreate}
        />
        <QuickAction
          icon={<Palette />}
          label={t.agent.quickTheme}
          hint={t.agent.quickThemeHint}
          onClick={onTheme}
        />
        <QuickAction
          icon={<FileUp />}
          label="Import Canva / PPTX as theme"
          hint="Convert a .pptx template into a reusable React theme with design & motion"
          onClick={() => pptxInputRef.current?.click()}
        />
      </div>
    </div>
  );
}

function QuickAction({
  icon,
  label,
  hint,
  tone = 'default',
  onClick,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  tone?: 'default' | 'brand';
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-start gap-2.5 rounded-[8px] border px-3 py-2.5 text-left outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-ring/30',
        tone === 'brand'
          ? 'border-brand/40 bg-brand/[0.06] hover:bg-brand/[0.1]'
          : 'border-border bg-card hover:border-foreground/25 hover:bg-muted/40',
      )}
    >
      <span
        className={cn(
          'mt-0.5 grid size-5 shrink-0 place-items-center [&_svg]:size-3.5',
          tone === 'brand' ? 'text-brand' : 'text-muted-foreground',
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[12.5px] font-medium">{label}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">{hint}</span>
      </span>
    </button>
  );
}
