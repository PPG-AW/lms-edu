'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import MathDisplay from './MathDisplay';

interface MathInputProps {
  value: string;
  onChange: (latex: string) => void;
  placeholder?: string;
  className?: string;
  showKeyboard?: boolean;
}

const MATH_BUTTONS = [
  // Row 1: Numbers
  { label: '7', latex: '7', type: 'number' },
  { label: '8', latex: '8', type: 'number' },
  { label: '9', latex: '9', type: 'number' },
  { label: '÷', latex: '\\div ', type: 'operator' },
  { label: '√', latex: '\\sqrt{}', type: 'function', cursor: -1 },
  { label: 'xⁿ', latex: '^{}', type: 'function', cursor: -1 },
  
  // Row 2
  { label: '4', latex: '4', type: 'number' },
  { label: '5', latex: '5', type: 'number' },
  { label: '6', latex: '6', type: 'number' },
  { label: '×', latex: '\\times ', type: 'operator' },
  { label: '∛', latex: '\\sqrt[3]{}', type: 'function', cursor: -1 },
  { label: 'x²', latex: '^{2}', type: 'function' },
  
  // Row 3
  { label: '1', latex: '1', type: 'number' },
  { label: '2', latex: '2', type: 'number' },
  { label: '3', latex: '3', type: 'number' },
  { label: '−', latex: '-', type: 'operator' },
  { label: 'π', latex: '\\pi ', type: 'symbol' },
  { label: 'x₀', latex: '_{}', type: 'function', cursor: -1 },
  
  // Row 4
  { label: '0', latex: '0', type: 'number' },
  { label: '.', latex: '.', type: 'number' },
  { label: '=', latex: '=', type: 'operator' },
  { label: '+', latex: '+', type: 'operator' },
  { label: '(', latex: '(', type: 'bracket' },
  { label: ')', latex: ')', type: 'bracket' },
];

const FRACTION_BUTTON = { label: 'a/b', latex: '\\frac{}{}', type: 'function' };
const MORE_BUTTONS = [
  { label: '≤', latex: '\\leq ', type: 'operator' },
  { label: '≥', latex: '\\geq ', type: 'operator' },
  { label: '≠', latex: '\\neq ', type: 'operator' },
  { label: '±', latex: '\\pm ', type: 'operator' },
  { label: '∞', latex: '\\infty ', type: 'symbol' },
  { label: 'α', latex: '\\alpha ', type: 'symbol' },
  { label: 'β', latex: '\\beta ', type: 'symbol' },
  { label: 'θ', latex: '\\theta ', type: 'symbol' },
  { label: 'sin', latex: '\\sin()', type: 'function', cursor: -1 },
  { label: 'cos', latex: '\\cos()', type: 'function', cursor: -1 },
  { label: 'tan', latex: '\\tan()', type: 'function', cursor: -1 },
  { label: 'log', latex: '\\log()', type: 'function', cursor: -1 },
];

export default function MathInput({ value, onChange, placeholder = 'Ketik rumus matematika...', className = '', showKeyboard = true }: MathInputProps) {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [showMoreButtons, setShowMoreButtons] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(value.length);
  const inputRef = useRef<HTMLInputElement>(null);

  // Update cursor position when value changes externally
  useEffect(() => {
    if (cursorPosition > value.length) {
      setCursorPosition(value.length);
    }
  }, [value, cursorPosition]);

  const insertLatex = useCallback((latex: string, cursorOffset?: number) => {
    const before = value.slice(0, cursorPosition);
    const after = value.slice(cursorPosition);
    const newValue = before + latex + after;
    onChange(newValue);
    
    // Calculate new cursor position
    let newPos = cursorPosition + latex.length;
    if (cursorOffset !== undefined) {
      newPos = cursorPosition + latex.length + cursorOffset;
    }
    setCursorPosition(Math.max(0, Math.min(newPos, newValue.length)));
    
    // Focus input
    inputRef.current?.focus();
  }, [value, cursorPosition, onChange]);

  const handleBackspace = useCallback(() => {
    if (cursorPosition > 0) {
      const before = value.slice(0, cursorPosition - 1);
      const after = value.slice(cursorPosition);
      onChange(before + after);
      setCursorPosition(cursorPosition - 1);
    }
    inputRef.current?.focus();
  }, [value, cursorPosition, onChange]);

  const handleClear = useCallback(() => {
    onChange('');
    setCursorPosition(0);
    inputRef.current?.focus();
  }, [onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setCursorPosition(e.target.selectionStart || newValue.length);
  };

  const handleInputClick = (e: React.MouseEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    setCursorPosition(target.selectionStart || 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowLeft') {
      setCursorPosition(Math.max(0, cursorPosition - 1));
    } else if (e.key === 'ArrowRight') {
      setCursorPosition(Math.min(value.length, cursorPosition + 1));
    }
  };

  return (
    <div className={`math-input-container ${className}`}>
      {/* Display Area */}
      <div 
        className="math-input bg-white dark:bg-gray-800 cursor-text"
        onClick={() => {
          inputRef.current?.focus();
          if (showKeyboard) setIsKeyboardOpen(true);
        }}
      >
        {value ? (
          <MathDisplay latex={value} className="text-xl" />
        ) : (
          <span className="text-gray-400">{placeholder}</span>
        )}
      </div>

      {/* Hidden input for keyboard interaction */}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        onClick={handleInputClick}
        onKeyDown={handleKeyDown}
        onFocus={() => showKeyboard && setIsKeyboardOpen(true)}
        className="sr-only"
        aria-label="Math input"
      />

      {/* Preview */}
      {value && (
        <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-900 rounded text-sm text-gray-500 font-mono overflow-x-auto">
          LaTeX: {value}
        </div>
      )}

      {/* Virtual Keyboard */}
      {showKeyboard && isKeyboardOpen && (
        <div className="virtual-keyboard mt-3 fixed bottom-0 left-0 right-0 md:relative md:bottom-auto p-2 z-50">
          {/* Close button for mobile */}
          <div className="flex justify-between items-center mb-2 md:hidden">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Keyboard Matematika</span>
            <button
              onClick={() => setIsKeyboardOpen(false)}
              className="p-2 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          {/* Fraction button - special large button */}
          <div className="flex gap-1 mb-1">
            <button
              onClick={() => {
                insertLatex(FRACTION_BUTTON.latex);
                // Move cursor between the braces
                setTimeout(() => setCursorPosition(cursorPosition + 6), 0);
              }}
              className="flex-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-medium"
            >
              <span className="flex flex-col items-center text-xs">
                <span className="border-b border-current px-2">a</span>
                <span className="px-2">b</span>
              </span>
              <span className="ml-2">Pecahan</span>
            </button>
            <button
              onClick={() => setShowMoreButtons(!showMoreButtons)}
              className={`px-4 ${showMoreButtons ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}
            >
              {showMoreButtons ? 'Utama' : 'Lainnya'}
            </button>
            <button
              onClick={handleBackspace}
              className="px-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300"
            >
              ⌫
            </button>
            <button
              onClick={handleClear}
              className="px-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300"
            >
              C
            </button>
          </div>

          {/* Main buttons */}
          <div className="grid grid-cols-6 gap-1">
            {(showMoreButtons ? MORE_BUTTONS : MATH_BUTTONS).map((btn, idx) => (
              <button
                key={idx}
                onClick={() => insertLatex(btn.latex, (btn as { cursor?: number }).cursor)}
                className={`
                  ${btn.type === 'number' ? 'bg-white dark:bg-gray-800' : ''}
                  ${btn.type === 'operator' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : ''}
                  ${btn.type === 'function' ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : ''}
                  ${btn.type === 'symbol' ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400' : ''}
                  ${btn.type === 'bracket' ? 'bg-gray-100 dark:bg-gray-700' : ''}
                  border border-gray-200 dark:border-gray-600
                `}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Arrow keys for cursor */}
          <div className="flex gap-1 mt-1 justify-center">
            <button
              onClick={() => setCursorPosition(Math.max(0, cursorPosition - 1))}
              className="px-6 bg-gray-200 dark:bg-gray-700"
            >
              ←
            </button>
            <button
              onClick={() => setCursorPosition(Math.min(value.length, cursorPosition + 1))}
              className="px-6 bg-gray-200 dark:bg-gray-700"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
