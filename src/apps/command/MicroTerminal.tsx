import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { usePortfolio } from '../../app/PortfolioContext';
import type { CommandResult } from './commandRegistry';
import { getCommandSuggestions } from './commandSuggestions';
import { parseCommand } from './parseCommand';
import styles from './MicroTerminal.module.css';

const examples = [
  ['work', 'Case studies'],
  ['career', 'Experience'],
  ['projects', 'Side projects'],
  ['contact', 'Get in touch'],
] as const;
const listId = 'portfolio-command-suggestions';
const optionId = (command: string) => `portfolio-command-option-${command.replace(/\s/g, '-')}`;

export function MicroTerminal({ framed = false }: { readonly framed?: boolean }) {
  const { state, dispatch, commandFocusRequestId } = usePortfolio();
  const [input, setInput] = useState('');
  const [result, setResult] = useState<CommandResult | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const composingRef = useRef(false);
  const handledFocus = useRef(0);
  const suggestions = isOpen ? getCommandSuggestions(input) : [];
  const active = activeIndex === null ? undefined : suggestions[activeIndex];
  const activeId = active && optionId(active.command);
  const visible = framed || state.route.kind === 'desktop';

  function dismiss() {
    setIsOpen(false);
    setActiveIndex(null);
  }

  useEffect(() => {
    if (!visible) {
      setInput('');
      setResult(null);
      dismiss();
      composingRef.current = false;
    } else if (handledFocus.current !== commandFocusRequestId) {
      inputRef.current?.focus();
      handledFocus.current = commandFocusRequestId;
    }
  }, [visible, commandFocusRequestId]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const option = activeId && document.getElementById(activeId);
    const terminal = list.closest('aside');
    const field = inputRef.current;
    const viewport = window.visualViewport;
    const revealSelection = () => {
      if (document.activeElement !== field) return;
      if (!option) list.scrollTop = 0;
      else if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
      else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
      }
      const height = viewport?.height ?? window.innerHeight;
      const target = terminal && terminal.getBoundingClientRect().height <= height
        ? terminal : field?.form;
      target?.scrollIntoView?.({ block: 'nearest' });
    };

    // Font swaps and the mobile keyboard can change the layout after the first paint.
    let frame = requestAnimationFrame(() => {
      revealSelection();
      frame = requestAnimationFrame(revealSelection);
    });
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(revealSelection) : null;
    observer?.observe(list);
    if (option) observer?.observe(option);
    if (terminal?.parentElement) observer?.observe(terminal.parentElement);
    viewport?.addEventListener('resize', revealSelection);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      viewport?.removeEventListener('resize', revealSelection);
    };
  }, [activeId, input, isOpen]);

  if (!visible) return null;

  function run(command: string) {
    if (composingRef.current) return;
    const next = parseCommand(command);
    setInput('');
    dismiss();
    setResult(next.kind === 'clear' || command.trim().toLowerCase() === 'help' ? null : next);
    if (next.kind === 'action') dispatch(next.action);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || composingRef.current) {
      if (event.key === 'Enter') event.preventDefault();
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      dismiss();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const count = isOpen ? suggestions.length : getCommandSuggestions(input).length;
      setIsOpen(true);
      if (!count) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((index) => index === null
        ? step === 1 ? 0 : count - 1
        : (index + step + count) % count);
    }
  }

  return (
    <aside className={styles.terminal} data-framed={framed || undefined} data-micro-terminal data-testid="micro-terminal"
      aria-label="Portfolio command terminal">
      {!framed && <div className={styles.titleBar}><span aria-hidden="true">&gt;_</span> portfolio command</div>}
      {isOpen ? (
        <div className={styles.matches}>
          <div ref={listRef} className={styles.options} id={listId} role="listbox" aria-label="Suggested portfolio commands">
            {suggestions.map(({ command, label }, index) => (
              <div className={styles.option} id={optionId(command)} key={command} role="option"
                aria-selected={activeIndex === index}
                onPointerDown={(event) => event.preventDefault()} onClick={() => run(command)}>
                <strong>{label}</strong> <code>{command}</code>
              </div>
            ))}
          </div>
          {!suggestions.length && <p>No matching commands. Try help.</p>}
          <p id="command-hint">↑ ↓ Select · Enter runs · Esc closes</p>
        </div>
      ) : (
        <div className={styles.help}>
          <p id="command-guide"><code>&gt; help</code> Type a command and press Enter.</p>
          <dl className={styles.examples}>
            {examples.map(([command, label]) => (
              <div key={command}>
                <dt><code>{command}</code></dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
          {result && result.kind !== 'clear' && (
            <div className={styles.result} role="status">
              {result.output}
              {result.kind === 'download' && <a href={`${import.meta.env.BASE_URL}cv/ben-hutchinson-cv.pdf`} download="ben-hutchinson-cv.pdf">Download CV</a>}
            </div>
          )}
        </div>
      )}
      <form className={styles.form} onSubmit={(event) => {
        event.preventDefault();
        run(active?.command ?? (input.trim() || 'help'));
      }}>
        <span aria-hidden="true">&gt;</span>
        <input ref={inputRef} aria-label="Portfolio command" role="combobox" aria-autocomplete="list"
          aria-expanded={isOpen} aria-controls={isOpen ? listId : undefined}
          aria-activedescendant={activeId}
          aria-describedby={isOpen ? 'command-hint' : 'command-guide'}
          value={input} onChange={(event) => {
            setInput(event.target.value);
            setActiveIndex(null);
            setIsOpen(Boolean(event.target.value));
          }}
          onFocus={() => setIsOpen(Boolean(input))}
          onBlur={(event) => {
            if (event.relatedTarget !== event.target.form?.querySelector('button')) dismiss();
          }}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => { composingRef.current = true; }}
          onCompositionEnd={() => { composingRef.current = false; }}
          autoComplete="off" autoCapitalize="none" spellCheck="false" maxLength={120}
          placeholder="Try typing work" />
        <button type="submit" aria-label="Run command" onMouseDown={(event) => event.preventDefault()}
          onBlur={dismiss}>Run ↵</button>
      </form>
    </aside>
  );
}
