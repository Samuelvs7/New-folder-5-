import React from 'react';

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
          <React.Fragment key={lineIdx}>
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
          </React.Fragment>
        );
      })}
    </span>
  );
};
