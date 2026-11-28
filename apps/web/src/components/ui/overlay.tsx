'use client';

import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Button, Field, IconButton, Textarea, cx } from './primitives';

/* ==================================================================== focus management */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let openLayers = 0;

/** Esc to close, Tab trapped inside, focus restored on close, page scroll locked. */
function useLayer(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    openLayers += 1;
    document.documentElement.style.overflow = 'hidden';
    const layerIndex = openLayers;
    const node = ref.current;
    const first = node?.querySelector<HTMLElement>('[data-autofocus]') ?? node?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? node)?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (layerIndex !== openLayers) return; // only the top-most layer reacts
      if (event.defaultPrevented) return; // a dropdown or picker inside already handled it
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
      }
      if (event.key === 'Tab' && node) {
        const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
        if (items.length === 0) return;
        const firstItem = items[0]!;
        const lastItem = items[items.length - 1]!;
        if (event.shiftKey && document.activeElement === firstItem) {
          event.preventDefault();
          lastItem.focus();
        } else if (!event.shiftKey && document.activeElement === lastItem) {
          event.preventDefault();
          firstItem.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      openLayers -= 1;
      if (openLayers === 0) document.documentElement.style.overflow = '';
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return ref;
}

function Portal({ children }: { children: ReactNode }) {
  return typeof document === 'undefined' ? null : createPortal(children, document.body);
}

/* ==================================================================== modal */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  const ref = useLayer(open, onClose);
  const titleId = useId();
  if (!open) return null;
  return (
    <Portal>
      <div className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6">
        <div className="vs-fade absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={cx(
            'vs-pop relative flex max-h-[90vh] w-full flex-col rounded-2xl bg-surface shadow-floating outline-none',
            size === 'sm' ? 'max-w-md' : size === 'lg' ? 'max-w-3xl' : 'max-w-xl',
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 pb-4 pt-5">
            <div>
              <h2 id={titleId} className="text-xl font-light text-charcoal-900">
                {title}
              </h2>
              {description ? <p className="mt-1 text-sm text-text-muted">{description}</p> : null}
            </div>
            <IconButton icon={X} label="Close" onClick={onClose} className="-mr-2 -mt-1" />
          </div>
          <div className="vs-scroll overflow-y-auto px-6 py-5">{children}</div>
          {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-border px-6 py-4">{footer}</div> : null}
        </div>
      </div>
    </Portal>
  );
}

/* ==================================================================== drawer */

export function Drawer({
  open,
  onClose,
  title,
  eyebrow,
  subtitle,
  headerExtra,
  children,
  footer,
  width = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  headerExtra?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  width?: 'md' | 'lg';
}) {
  const ref = useLayer(open, onClose);
  const titleId = useId();
  if (!open) return null;
  return (
    <Portal>
      <div className="fixed inset-0 z-[70] flex justify-end">
        <div className="vs-fade absolute inset-0 bg-black/35" onClick={onClose} aria-hidden />
        <aside
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={cx(
            'vs-drawer relative flex h-full w-full flex-col bg-surface shadow-floating outline-none sm:m-2 sm:h-[calc(100%-1rem)] sm:rounded-2xl',
            width === 'lg' ? 'sm:max-w-3xl' : 'sm:max-w-xl',
          )}
        >
          <header className="border-b border-border px-6 pb-4 pt-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                {eyebrow ? <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-brand-700">{eyebrow}</p> : null}
                <h2 id={titleId} className="mt-1 text-[1.45rem] font-light leading-tight text-charcoal-900">
                  {title}
                </h2>
                {subtitle ? <div className="mt-1.5 text-sm text-text-muted">{subtitle}</div> : null}
              </div>
              <IconButton icon={X} label="Close panel" onClick={onClose} className="-mr-2" />
            </div>
            {headerExtra ? <div className="mt-3">{headerExtra}</div> : null}
          </header>
          <div className="vs-scroll flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer ? <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-3.5">{footer}</footer> : null}
        </aside>
      </div>
    </Portal>
  );
}

/* ==================================================================== toasts */

type ToastTone = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  tone: ToastTone;
  title: string;
  detail?: string;
}

/* ==================================================================== confirm / prompt dialogs */

interface ConfirmOptions {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
}
interface PromptOptions extends ConfirmOptions {
  label: string;
  placeholder?: string;
  required?: boolean;
}

interface FeedbackApi {
  toast: (tone: ToastTone, title: string, detail?: string) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: PromptOptions) => Promise<string | null>;
}

const FeedbackContext = createContext<FeedbackApi | null>(null);

export function useFeedback() {
  const api = useContext(FeedbackContext);
  if (!api) throw new Error('useFeedback must be used inside <FeedbackProvider>');
  return api;
}

type DialogState =
  | { kind: 'confirm'; options: ConfirmOptions; resolve: (v: boolean) => void }
  | { kind: 'prompt'; options: PromptOptions; resolve: (v: string | null) => void }
  | null;

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [promptValue, setPromptValue] = useState('');
  const [promptError, setPromptError] = useState('');
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const api = useMemo<FeedbackApi>(
    () => ({
      toast: (tone, title, detail) => {
        const id = ++seq.current;
        setToasts((list) => [...list.slice(-3), { id, tone, title, detail }]);
        window.setTimeout(() => dismiss(id), tone === 'error' ? 6500 : 4000);
      },
      confirm: (options) =>
        new Promise<boolean>((resolve) => {
          setDialog({ kind: 'confirm', options, resolve });
        }),
      prompt: (options) =>
        new Promise<string | null>((resolve) => {
          setPromptValue('');
          setPromptError('');
          setDialog({ kind: 'prompt', options, resolve });
        }),
    }),
    [dismiss],
  );

  const close = (result: boolean) => {
    if (!dialog) return;
    if (dialog.kind === 'confirm') dialog.resolve(result);
    else {
      if (result && dialog.options.required !== false && !promptValue.trim()) {
        setPromptError('This is required.');
        return;
      }
      dialog.resolve(result ? promptValue.trim() : null);
    }
    setDialog(null);
  };

  return (
    <FeedbackContext.Provider value={api}>
      {children}
      <Modal
        open={dialog !== null}
        onClose={() => close(false)}
        size="sm"
        title={dialog?.options.title}
        footer={
          <>
            <Button onClick={() => close(false)}>Cancel</Button>
            <Button variant={dialog?.options.tone === 'danger' ? 'danger' : 'primary'} onClick={() => close(true)} data-autofocus={dialog?.kind === 'confirm' ? true : undefined}>
              {dialog?.options.confirmLabel ?? 'Confirm'}
            </Button>
          </>
        }
      >
        <div className="text-sm leading-relaxed text-charcoal-700">{dialog?.options.message}</div>
        {dialog?.kind === 'prompt' ? (
          <Field label={dialog.options.label} htmlFor="vs-prompt" error={promptError} required={dialog.options.required !== false} className="mt-4">
            <Textarea
              id="vs-prompt"
              data-autofocus
              value={promptValue}
              placeholder={dialog.options.placeholder}
              onChange={(e) => {
                setPromptValue(e.target.value);
                setPromptError('');
              }}
              aria-invalid={Boolean(promptError)}
            />
          </Field>
        ) : null}
      </Modal>
      <Portal>
        <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
          {toasts.map((toast) => {
            const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? XCircle : Info;
            return (
              <div key={toast.id} role={toast.tone === 'error' ? 'alert' : 'status'} className="vs-rise pointer-events-auto flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3 shadow-floating">
                <Icon aria-hidden size={18} className={cx('mt-0.5 shrink-0', toast.tone === 'success' ? 'text-brand-700' : toast.tone === 'error' ? 'text-red-600' : 'text-sky-600')} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-charcoal-900">{toast.title}</p>
                  {toast.detail ? <p className="mt-0.5 text-xs leading-relaxed text-charcoal-600">{toast.detail}</p> : null}
                </div>
                <IconButton icon={X} label="Dismiss" size="sm" onClick={() => dismiss(toast.id)} className="-mr-1.5 -mt-1" />
              </div>
            );
          })}
        </div>
      </Portal>
    </FeedbackContext.Provider>
  );
}

/**
 * Runs a data action, showing a success toast or the rule that blocked it.
 * Returns the action's result (or `true` for actions without one) on success, and
 * `undefined` when the action was refused.
 */
export function useRun() {
  const { toast } = useFeedback();
  return useCallback(
    <T,>(fn: () => T, success?: string | ((result: T) => string), detail?: string): T | undefined => {
      try {
        const result = fn();
        if (success) toast('success', typeof success === 'function' ? success(result) : success, detail);
        // Actions without a return value still succeeded: callers treat `undefined` as failure.
        return (result === undefined ? true : result) as T;
      } catch (error) {
        toast('error', 'Action not completed', error instanceof Error ? error.message : String(error));
        return undefined;
      }
    },
    [toast],
  );
}

export function InlineNotice({ tone = 'info', title, children, className }: { tone?: 'info' | 'warning' | 'danger'; title?: string; children: ReactNode; className?: string }) {
  const Icon = tone === 'info' ? Info : AlertTriangle;
  return (
    <div
      className={cx(
        'flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm',
        tone === 'info' && 'border-sky-100 bg-sky-50/70 text-sky-900',
        tone === 'warning' && 'border-amber-200 bg-amber-50 text-amber-900',
        tone === 'danger' && 'border-red-200 bg-red-50 text-red-900',
        className,
      )}
    >
      <Icon aria-hidden size={16} className="mt-0.5 shrink-0" />
      <div className="min-w-0 leading-relaxed">
        {title ? <p className="font-medium">{title}</p> : null}
        <div className={cx(title && 'mt-0.5 opacity-90')}>{children}</div>
      </div>
    </div>
  );
}
