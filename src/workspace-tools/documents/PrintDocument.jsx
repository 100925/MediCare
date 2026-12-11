import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './print.css';

export default function PrintDocument({ title, subtitle, children }) {
  const [printing, setPrinting] = useState(false);
  const pending = useRef(false);
  useEffect(() => {
    if (!printing) return;
    const finish = () => {
      document.body.classList.remove('medicare-printing');
      pending.current = false;
      setPrinting(false);
    };
    document.body.classList.add('medicare-printing');
    window.addEventListener('afterprint', finish);
    const frame = requestAnimationFrame(() => window.print());
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('afterprint', finish);
      document.body.classList.remove('medicare-printing');
      pending.current = false;
    };
  }, [printing]);
  function start() {
    if (pending.current) return;
    pending.current = true;
    setPrinting(true);
  }
  const documentView = (
    <section className="medicare-document">
      <header>
        <p>MediCare</p>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </header>
      {children}
    </section>
  );
  return (
    <>
      {documentView}
      <button
        className="secondary"
        type="button"
        onClick={start}
        disabled={printing}
      >
        Print or save PDF
      </button>
      {printing &&
        createPortal(
          <div className="medicare-print-root">{documentView}</div>,
          document.body,
        )}
    </>
  );
}
