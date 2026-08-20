'use client';

import { useEffect, useRef, useState } from 'react';

interface StaticMathAPI {
  latex: (value?: string) => string;
}

interface MathQuillStaticDisplay {
  getInterface: (version: number) => {
    StaticMath: (element: HTMLElement) => StaticMathAPI;
  };
}

interface MathQuillDisplayProps {
  latex: string;
  className?: string;
}

export default function MathQuillDisplay({ latex, className = '' }: MathQuillDisplayProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load MathQuill scripts
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    if (window.MathQuill) {
      setIsLoaded(true);
      return;
    }

    const loadScripts = async () => {
      if (!window.jQuery) {
        await new Promise<void>((resolve, reject) => {
          const jqueryScript = document.createElement('script');
          jqueryScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js';
          jqueryScript.onload = () => resolve();
          jqueryScript.onerror = reject;
          document.head.appendChild(jqueryScript);
        });
      }

      if (!document.querySelector('link[href*="mathquill"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/mathquill/0.10.1/mathquill.min.css';
        document.head.appendChild(link);
      }

      await new Promise<void>((resolve, reject) => {
        const mqScript = document.createElement('script');
        mqScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/mathquill/0.10.1/mathquill.min.js';
        mqScript.onload = () => {
          setIsLoaded(true);
          resolve();
        };
        mqScript.onerror = reject;
        document.head.appendChild(mqScript);
      });
    };

    loadScripts().catch(console.error);
  }, []);

  // Render static math
  useEffect(() => {
    if (!isLoaded || !containerRef.current || !latex) return;
    
    const MQ = (window as unknown as { MathQuill: MathQuillStaticDisplay }).MathQuill;
    if (!MQ) return;

    const mqInterface = MQ.getInterface(2);
    containerRef.current.innerHTML = '';
    
    const span = document.createElement('span');
    containerRef.current.appendChild(span);
    const staticMath = mqInterface.StaticMath(span);
    staticMath.latex(latex);
  }, [isLoaded, latex]);

  if (!latex) return null;

  return (
    <span ref={containerRef} className={`mathquill-display ${className}`}>
      {!isLoaded && <span className="text-gray-400">{latex}</span>}
    </span>
  );
}

// Parse text that may contain inline math notation and render with MathQuill
export function RichMathText({ text, className = '' }: { text: string; className?: string }) {
  // Parse $...$ for inline math
  const parts: Array<{ type: 'text' | 'math'; content: string }> = [];
  const regex = /\$([^$]+)\$/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'math', content: match[1] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }

  // If no math found, just return text
  if (parts.length === 0) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {parts.map((part, idx) => 
        part.type === 'text' ? (
          <span key={idx}>{part.content}</span>
        ) : (
          <MathQuillDisplay key={idx} latex={part.content} />
        )
      )}
    </span>
  );
}
