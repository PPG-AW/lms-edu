'use client';

// This component is kept for backward compatibility
// Main math rendering now uses MathQuillDisplay

import { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathDisplayProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export default function MathDisplay({ latex, display = false, className = '' }: MathDisplayProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current && latex) {
      try {
        katex.render(latex, containerRef.current, {
          displayMode: display,
          throwOnError: false,
          errorColor: '#ef4444',
        });
      } catch (error) {
        console.error('KaTeX error:', error);
        if (containerRef.current) {
          containerRef.current.textContent = latex;
        }
      }
    }
  }, [latex, display]);

  if (!latex) return null;

  return <span ref={containerRef} className={className} />;
}

// Parse text with inline math ($...$) and display math ($$...$$)
export function parseMathText(text: string): Array<{ type: 'text' | 'math' | 'display-math'; content: string }> {
  const parts: Array<{ type: 'text' | 'math' | 'display-math'; content: string }> = [];
  
  // Match $$...$$ first, then $...$
  const regex = /\$\$([^$]+)\$\$|\$([^$]+)\$/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }

    // Add math
    if (match[1]) {
      // Display math ($$...$$)
      parts.push({ type: 'display-math', content: match[1] });
    } else if (match[2]) {
      // Inline math ($...$)
      parts.push({ type: 'math', content: match[2] });
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return parts;
}

export function RichMathText({ text, className = '' }: { text: string; className?: string }) {
  const parts = parseMathText(text);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.type === 'text') {
          return <span key={idx}>{part.content}</span>;
        }
        return (
          <MathDisplay
            key={idx}
            latex={part.content}
            display={part.type === 'display-math'}
          />
        );
      })}
    </span>
  );
}
