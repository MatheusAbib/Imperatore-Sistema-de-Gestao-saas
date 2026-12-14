import '../../assets/css/Modais.css';
import { createPortal } from 'react-dom';
import React, { useLayoutEffect, useRef, useState, createContext } from 'react';

export const ModalContext = createContext(null);

const stack = [];
let previousOverflow = '';

function syncStack() {
    stack.forEach((element, index) => {
        const active = index === stack.length - 1;
        const overlay = element.parentElement;
        overlay.style.zIndex = String(10000 + index);
        overlay.inert = !active;
        element.setAttribute('aria-modal', String(active));
        if (active) overlay.removeAttribute('aria-hidden');
        else overlay.setAttribute('aria-hidden', 'true');
    });
}

export default function Modal({ className = 'modal', onClose, children, ...props }) {
    const panel = useRef(null);
    const pending = useRef(false);
    const [busy, setBusy] = useState(false);
    const run = async action => {
        if (pending.current) return;
        pending.current = true;
        setBusy(true);
        try { return await action(); } finally { pending.current = false; setBusy(false); }
    };
    const close = useRef(onClose);
    close.current = onClose;
    useLayoutEffect(() => {
        const element = panel.current;
        const previousFocus = document.activeElement;
        if (!stack.length) {
            previousOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
        }
        stack.push(element);
        if (!element.contains(document.activeElement)) element.focus();
        syncStack();
        const keydown = event => {
            if (stack[stack.length - 1] !== element) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                if (!pending.current) close.current?.();
            }
            if (event.key === 'Tab') {
                const items = Array.from(element.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]')).filter(item => item.getClientRects().length);
                const first = items[0];
                const last = items[items.length - 1];
                if (!first) { event.preventDefault(); return; }
                if (event.shiftKey && (document.activeElement === first || document.activeElement === element)) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && (document.activeElement === last || document.activeElement === element)) { event.preventDefault(); first.focus(); }
            }
        };
        document.addEventListener('keydown', keydown);
        return () => {
            document.removeEventListener('keydown', keydown);
            const wasTop = stack[stack.length - 1] === element;
            const index = stack.indexOf(element);
            if (index !== -1) stack.splice(index, 1);
            syncStack();
            if (!stack.length) document.body.style.overflow = previousOverflow;
            if (wasTop) {
                const top = stack[stack.length - 1];
                if (previousFocus?.isConnected && (!top || top.contains(previousFocus))) previousFocus.focus();
                else if (top) top.focus();
            }
        };
    }, []);
    return createPortal(<ModalContext.Provider value={{ busy, run }}><div className="modal-overlay imp-modal-overlay" onClick={event => { event.stopPropagation(); if (event.target === event.currentTarget && stack[stack.length - 1] === panel.current && !pending.current) onClose?.(); }}>
        <div {...props} className={`${className} imp-modal`} ref={panel} role="dialog" aria-modal="true" aria-label="Janela do sistema" tabIndex={-1}>{children}</div>
    </div></ModalContext.Provider>, document.body);
}
