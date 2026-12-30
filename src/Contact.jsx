import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const email = 'kentbrought@outlook.com';
const nameEffects = ['silver', 'letters', 'amber'];

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}

function drawNameEffect(remaining, previous) {
  const pool = remaining.length ? remaining : nameEffects;
  const choices = pool.filter(effect => effect !== previous);
  const effect = choices[Math.floor(Math.random() * choices.length)];
  return { effect, remaining: pool.filter(candidate => candidate !== effect) };
}

function Wordmark({ text, active, startWithSilver = false }) {
  const [effect, setEffect] = useState(null);
  const pass = useRef({ effect: null, remaining: nameEffects });
  const pauseTimer = useRef(null);

  function nextEffect() {
    pass.current = drawNameEffect(pass.current.remaining, pass.current.effect);
    setEffect(pass.current.effect);
  }

  useEffect(() => {
    if (!active) {
      setEffect(null);
      return;
    }
    if (startWithSilver) {
      pass.current = { effect: 'silver', remaining: nameEffects.filter(effect => effect !== 'silver') };
      setEffect('silver');
    } else {
      pauseTimer.current = window.setTimeout(nextEffect, 6000);
    }
    return () => window.clearTimeout(pauseTimer.current);
  }, [active, startWithSilver]);

  function queueNextEffect(event) {
    // The sweep and pulse finish on the wordmark. Highlights finish on its last letter.
    if (!active || (event.target !== event.currentTarget && event.target !== event.currentTarget.lastElementChild)) return;
    if (startWithSilver && effect === 'letters') setEffect(null);
    pauseTimer.current = window.setTimeout(nextEffect, 12000 + Math.random() * 8000);
  }

  return (
    <span className="site-header__wordmark" aria-hidden="true" data-name={text}
      data-effect={active ? effect : null} onAnimationEnd={queueNextEffect}>
      {Array.from(text, (letter, index) => letter === ' ' ? ' ' : (
        <span key={index} className="site-header__letter" style={{ '--letter-index': index }}>{letter}</span>
      ))}
    </span>
  );
}

async function copyEmail(button) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(email);
      return true;
    } catch {
      // Embedded browsers may only allow a selection-based copy.
    }
  }

  if (!button.isConnected) return false;
  const restoreFocus = document.activeElement === button;
  const field = document.createElement('textarea');
  field.value = email;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  button.parentElement.appendChild(field);
  try {
    field.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    if (restoreFocus) button.focus({ preventScroll: true });
  }
}

function CopyButton({ active = true, footer = false, envelope = false, onReveal, buttonRef }) {
  const [copied, setCopied] = useState(null);
  const timer = useRef(null);
  const request = useRef(0);

  useEffect(() => {
    if (!active) setCopied(null);
    return () => {
      request.current++;
      window.clearTimeout(timer.current);
    };
  }, [active]);

  async function copy(event) {
    const id = ++request.current;
    const success = await copyEmail(event.currentTarget);
    if (id !== request.current) return;
    window.clearTimeout(timer.current);
    setCopied(success);
    timer.current = window.setTimeout(() => setCopied(null), footer ? 1200 : 1100);
  }

  const icon = envelope ? 'envelope' : copied ? 'check' : 'copy';
  const size = footer ? 14 : 17;
  return (
    <>
      <button type="button" className={footer ? undefined : 'site-header__icon'} ref={buttonRef}
        aria-label={envelope ? 'Show email and enable copying' : 'Copy email address'}
        data-icon={icon} onClick={envelope ? onReveal : copy}>
        {onReveal && (
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="M3 6l9 7 9-7" />
          </svg>
        )}
        <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth={footer ? 1.55 : 1.5} strokeLinejoin="round">
          {footer ? <path d="M8 7h12v15H8zM16 4V2H4v15h1" /> : (
            <>
              <rect x="8" y="8" width="13" height="13" rx="2" />
              <path d="M15 5V4q0-1-2-1H5q-2 0-2 2v8q0 2 2 2" />
            </>
          )}
        </svg>
        <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="m4 12 5 5L20 6" />
        </svg>
      </button>
      <span className="contact-status" role="status">
        {copied !== null && (copied ? 'Email address copied' : 'Unable to copy email address')}
      </span>
    </>
  );
}

function hasAddressSelection() {
  const field = document.activeElement;
  return field?.matches('.site-header__address input') && field.selectionStart !== field.selectionEnd;
}

function HeaderAddress({ active, motion, onDismiss, inputRef, inert }) {
  const [pointerFocus, setPointerFocus] = useState(false);
  const pendingSelection = useRef(null);

  function extendSelection(event) {
    if (event.buttons !== 1) return;
    pendingSelection.current = null;
    const field = event.currentTarget;
    const { left, right } = field.getBoundingClientRect();
    if (event.clientX >= left && event.clientX <= right) return;

    // WebKit can collapse a drag past the edge after handling the mouse move.
    const anchor = field.selectionDirection === 'backward' ? field.selectionEnd : field.selectionStart;
    const extend = event.clientX < left
      ? () => field.setSelectionRange(0, anchor, 'backward')
      : () => field.setSelectionRange(anchor, email.length, 'forward');
    pendingSelection.current = extend;
    requestAnimationFrame(() => {
      if (pendingSelection.current === extend && document.activeElement === field) extend();
    });
  }

  return (
    <span className="site-header__address" inert={inert}>
      <Wordmark text={email} active={active && motion} startWithSilver />
      <input ref={inputRef} readOnly value={email} aria-label="Email address"
        aria-description="Select text to copy or press Escape to hide."
        data-pointer-focus={pointerFocus || undefined}
        onPointerDown={event => {
          pendingSelection.current = null;
          setPointerFocus(true);
          if (event.pointerType === 'mouse' && event.button === 0) {
            event.currentTarget.setPointerCapture(event.pointerId);
          }
        }}
        onMouseMove={extendSelection}
        onMouseUp={() => {
          pendingSelection.current?.();
          pendingSelection.current = null;
        }}
        onBlur={event => {
          pendingSelection.current = null;
          setPointerFocus(false);
          event.currentTarget.setSelectionRange(0, 0);
        }}
        onClick={event => {
          if (!hasAddressSelection()) onDismiss(event);
        }}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onDismiss(event);
          }
        }} />
    </span>
  );
}

export function SiteHeader() {
  const [hasScrolled, setHasScrolled] = useState(false);
  const [fontReady, setFontReady] = useState(false);
  const [mode, setMode] = useState(null);
  const centered = mode === 'center';
  const right = mode === 'preview' || mode === 'armed';
  const compact = useMediaQuery('(max-width: 850px)');
  const narrow = useMediaQuery('(max-width: 450px)');
  const motion = !useMediaQuery('(prefers-reduced-motion: reduce)');
  const header = useRef(null);
  const nameButton = useRef(null);
  const centerAddress = useRef(null);
  const rightButton = useRef(null);
  const focusNext = useRef(null);
  const leaveTimer = useRef(null);

  useEffect(() => {
    // Keep the wider Georgia fallback inside the available space until Cormorant loads.
    document.fonts.load('600 21px Cormorant', email)
      .then(faces => setFontReady(faces.length > 0))
      .catch(() => setFontReady(false));
  }, []);

  useEffect(() => {
    const updateHeader = () => setHasScrolled(window.scrollY > 16);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  useLayoutEffect(() => {
    focusNext.current?.focus({ preventScroll: true });
    focusNext.current = null;
  }, [mode]);

  function changeMode(next, focus = null) {
    window.clearTimeout(leaveTimer.current);
    focusNext.current = focus;
    setMode(next);
  }

  useEffect(() => {
    if (!mode) return;
    function dismissOutside(event) {
      if (!header.current.contains(event.target) || event.target === header.current) changeMode(null);
    }
    function escape(event) {
      if (event.key !== 'Escape') return;
      const trigger = centered ? nameButton : rightButton;
      changeMode(null, header.current.contains(document.activeElement) ? trigger.current : null);
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', escape);
    return () => {
      window.clearTimeout(leaveTimer.current);
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [mode, centered]);

  function hover(region) {
    return {
      onPointerEnter(event) {
        if (event.pointerType !== 'mouse' || !window.matchMedia('(any-hover: hover)').matches) return;
        window.clearTimeout(leaveTimer.current);
        // On narrow screens dismissal can reveal the other trigger under a stationary mouse.
        const previous = event.relatedTarget?.closest?.('[inert]');
        if (previous) {
          const { left, right } = previous.getBoundingClientRect();
          if (event.clientX >= left && event.clientX <= right) return;
        }
        if (event.buttons || hasAddressSelection() || (region === 'preview' && right)) return;
        changeMode(region);
      },
      onPointerLeave(event) {
        if (event.pointerType !== 'mouse' || !mode) return;
        window.clearTimeout(leaveTimer.current);
        leaveTimer.current = window.setTimeout(() => {
          if (!hasAddressSelection()) changeMode(null);
        }, 100);
      },
    };
  }

  function dismissAddress(event) {
    const trigger = centered ? nameButton : rightButton;
    changeMode(null, event.detail === 0 ? trigger.current : null);
  }

  return (
    <header ref={header} data-email-font={fontReady ? 'cormorant' : 'fallback'}
      className={`site-header${hasScrolled ? ' site-header--scrolled' : ''}`}>
      <div className="site-header__center" {...hover('center')}>
        <button type="button" className="site-header__name" ref={nameButton}
          inert={centered || (right && compact)} aria-label="Kent Brought, show email address"
          onClick={event => changeMode('center', event.detail === 0 ? centerAddress.current : null)}>
          <Wordmark text="KENT BROUGHT" active={motion} />
        </button>
        <div className="site-header__email" inert={!centered}>
          <HeaderAddress inputRef={centerAddress} active={centered} motion={motion} onDismiss={dismissAddress} />
          <CopyButton active={centered} />
        </div>
      </div>
      <div className="site-header__right" inert={centered && narrow} {...hover('preview')}>
        <CopyButton active={mode === 'armed'} buttonRef={rightButton}
          envelope={mode !== 'armed'} onReveal={() => changeMode('armed')} />
        <HeaderAddress inert={!right} active={right} motion={motion} onDismiss={dismissAddress} />
      </div>
    </header>
  );
}

export function FooterMail() {
  return (
    <div className="footer-mail">
      <span>
        <a className="social-link" href={`mailto:${email}`}>{email}</a>
        <CopyButton footer />
      </span>
    </div>
  );
}
