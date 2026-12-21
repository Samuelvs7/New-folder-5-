import React from 'react';
import type { Question } from '../types/exam';

export function OriginalQuestion({ question }: { question: Question }) {
  const [open, setOpen] = React.useState(Boolean(question.showOriginal));
  if (!question.originalImage) return null;
  return (
    <div className="mt-2">
      <button
        type="button"
        aria-expanded={open}
        className="inline-flex items-center gap-2 text-sm font-semibold min-h-11 text-cbt-blue"
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true">{open ? '−' : '+'}</span>
        Original question
      </button>
      {open && (
        <img
          className="block h-auto w-full max-w-lg rounded-lg border border-slate-200"
          loading="lazy"
          src={question.originalImage}
          alt={`Original printed question ${question.id} with all four options`}
        />
      )}
    </div>
  );
}

interface RichTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders preserved underline markup (<u>...</u>) and line breaks
 * from the original exam paper without using dangerouslySetInnerHTML.
 */
export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');

  return (
    <span className={className}>
      {lines.map((line, lineIdx) => {
        const parts = line.split(/(<u>.*?<\/u>)/g);
        return (
          <span key={lineIdx} lang={/[\u0900-\u097f]/.test(line) ? 'hi' : undefined}>
            {lineIdx > 0 && <br />}
            {parts.map((part, partIdx) => {
              if (part.startsWith('<u>') && part.endsWith('</u>')) {
                const inner = part.slice(3, -4);
                return (
                  <u
                    key={partIdx}
                    className="decoration-2 decoration-slate-800 underline-offset-[3px] font-semibold"
                  >
                    {inner}
                  </u>
                );
              }
              return <React.Fragment key={partIdx}>{part}</React.Fragment>;
            })}
          </span>
        );
      })}
    </span>
  );
};
