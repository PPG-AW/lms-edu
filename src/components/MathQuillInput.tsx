'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

// MathQuill types
interface MathFieldAPI {
  latex: (value?: string) => string;
  cmd: (command: string) => MathFieldAPI;
  write: (latex: string) => MathFieldAPI;
  keystroke: (key: string) => MathFieldAPI;
  typedText: (text: string) => MathFieldAPI;
  focus: () => MathFieldAPI;
  blur: () => MathFieldAPI;
  select: () => MathFieldAPI;
  clearSelection: () => MathFieldAPI;
  moveToLeftEnd: () => MathFieldAPI;
  moveToRightEnd: () => MathFieldAPI;
}

interface MathQuillConfig {
  spaceBehavesLikeTab?: boolean;
  leftRightIntoCmdGoes?: 'up' | 'down';
  restrictMismatchedBrackets?: boolean;
  sumStartsWithNEquals?: boolean;
  supSubsRequireOperand?: boolean;
  charsThatBreakOutOfSupSub?: string;
  autoSubscriptNumerals?: boolean;
  autoCommands?: string;
  autoOperatorNames?: string;
  handlers?: {
    edit?: (mathField: MathFieldAPI) => void;
    enter?: (mathField: MathFieldAPI) => void;
    upOutOf?: (mathField: MathFieldAPI) => void;
    downOutOf?: (mathField: MathFieldAPI) => void;
  };
}

interface MathQuillStatic {
  getInterface: (version: number) => {
    MathField: (element: HTMLElement, config?: MathQuillConfig) => MathFieldAPI;
    StaticMath: (element: HTMLElement) => { latex: () => string };
  };
}

declare global {
  interface Window {
    MathQuill?: MathQuillStatic;
    jQuery?: unknown;
    $?: unknown;
  }
}

interface MathQuillInputProps {
  value: string;
  onChange: (latex: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  showKeyboard?: boolean;
}

// Virtual keyboard button type
interface KeyboardButton {
  label: string;
  sublabel?: string;
  action: string;
  value: string;
  className?: string;
}

// Virtual keyboard buttons configuration
const KEYBOARD_LAYOUT: Record<string, KeyboardButton[][]> = {
  main: [
    [
      { label: '7', action: 'type', value: '7' },
      { label: '8', action: 'type', value: '8' },
      { label: '9', action: 'type', value: '9' },
      { label: '÷', action: 'cmd', value: '\\div' },
      { label: '⌫', action: 'keystroke', value: 'Backspace', className: 'bg-red-100 dark:bg-red-900/30 text-red-600' },
    ],
    [
      { label: '4', action: 'type', value: '4' },
      { label: '5', action: 'type', value: '5' },
      { label: '6', action: 'type', value: '6' },
      { label: '×', action: 'cmd', value: '\\times' },
      { label: 'C', action: 'clear', value: '', className: 'bg-red-100 dark:bg-red-900/30 text-red-600' },
    ],
    [
      { label: '1', action: 'type', value: '1' },
      { label: '2', action: 'type', value: '2' },
      { label: '3', action: 'type', value: '3' },
      { label: '−', action: 'cmd', value: '-' },
      { label: '←', action: 'keystroke', value: 'Left', className: 'bg-gray-200 dark:bg-gray-700' },
    ],
    [
      { label: '0', action: 'type', value: '0' },
      { label: '.', action: 'type', value: '.' },
      { label: '=', action: 'type', value: '=' },
      { label: '+', action: 'cmd', value: '+' },
      { label: '→', action: 'keystroke', value: 'Right', className: 'bg-gray-200 dark:bg-gray-700' },
    ],
  ],
  fraction: [
    [
      { label: '▫/▫', sublabel: 'Pecahan', action: 'cmd', value: '\\frac', className: 'col-span-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600' },
      { label: '↑', action: 'keystroke', value: 'Up', className: 'bg-yellow-100 dark:bg-yellow-900/30' },
      { label: 'x²', action: 'cmd', value: '^', className: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' },
      { label: '√', action: 'cmd', value: '\\sqrt', className: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' },
    ],
    [
      { label: '(', action: 'cmd', value: '(' },
      { label: ')', action: 'cmd', value: ')' },
      { label: '↓', action: 'keystroke', value: 'Down', className: 'bg-yellow-100 dark:bg-yellow-900/30' },
      { label: 'x₀', action: 'cmd', value: '_', className: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' },
      { label: '∛', action: 'write', value: '\\sqrt[3]{}', className: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' },
    ],
  ],
  symbols: [
    [
      { label: 'π', action: 'cmd', value: '\\pi' },
      { label: '∞', action: 'cmd', value: '\\infty' },
      { label: '≤', action: 'cmd', value: '\\le' },
      { label: '≥', action: 'cmd', value: '\\ge' },
      { label: '≠', action: 'cmd', value: '\\ne' },
    ],
    [
      { label: 'α', action: 'cmd', value: '\\alpha' },
      { label: 'β', action: 'cmd', value: '\\beta' },
      { label: 'θ', action: 'cmd', value: '\\theta' },
      { label: '±', action: 'cmd', value: '\\pm' },
      { label: '°', action: 'type', value: '°' },
    ],
  ],
  functions: [
    [
      { label: 'sin', action: 'write', value: '\\sin()' },
      { label: 'cos', action: 'write', value: '\\cos()' },
      { label: 'tan', action: 'write', value: '\\tan()' },
      { label: 'log', action: 'write', value: '\\log()' },
      { label: 'ln', action: 'write', value: '\\ln()' },
    ],
    [
      { label: 'x', action: 'type', value: 'x' },
      { label: 'y', action: 'type', value: 'y' },
      { label: 'z', action: 'type', value: 'z' },
      { label: 'n', action: 'type', value: 'n' },
      { label: 'a', action: 'type', value: 'a' },
    ],
  ],
};

export default function MathQuillInput({
  value,
  onChange,
  placeholder = 'Ketik rumus matematika...',
  className = '',
  disabled = false,
  showKeyboard = true,
}: MathQuillInputProps) {
  const mathFieldRef = useRef<HTMLDivElement>(null);
  const mathFieldAPI = useRef<MathFieldAPI | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [activeTab, setActiveTab] = useState<'main' | 'symbols' | 'functions'>('main');

  // Load MathQuill scripts
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    // Check if already loaded
    if (window.MathQuill) {
      setIsLoaded(true);
      return;
    }

    // Load jQuery first (required by MathQuill)
    const loadScripts = async () => {
      // Load jQuery
      if (!window.jQuery) {
        await new Promise<void>((resolve, reject) => {
          const jqueryScript = document.createElement('script');
          jqueryScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js';
          jqueryScript.onload = () => resolve();
          jqueryScript.onerror = reject;
          document.head.appendChild(jqueryScript);
        });
      }

      // Load MathQuill CSS
      if (!document.querySelector('link[href*="mathquill"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/mathquill/0.10.1/mathquill.min.css';
        document.head.appendChild(link);
      }

      // Load MathQuill JS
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

  // Initialize MathQuill field
  useEffect(() => {
    if (!isLoaded || !mathFieldRef.current || !window.MathQuill) return;

    const MQ = window.MathQuill.getInterface(2);
    
    const config: MathQuillConfig = {
      spaceBehavesLikeTab: true,
      leftRightIntoCmdGoes: 'up',
      restrictMismatchedBrackets: true,
      autoCommands: 'pi theta sqrt sum prod int',
      autoOperatorNames: 'sin cos tan log ln',
      handlers: {
        edit: (mathField) => {
          const latex = mathField.latex();
          onChange(latex);
        },
      },
    };

    mathFieldAPI.current = MQ.MathField(mathFieldRef.current, config);
    
    // Set initial value
    if (value) {
      mathFieldAPI.current.latex(value);
    }
  }, [isLoaded, onChange, value]);

  // Update field when value changes externally
  useEffect(() => {
    if (mathFieldAPI.current) {
      const currentLatex = mathFieldAPI.current.latex();
      if (value !== currentLatex) {
        mathFieldAPI.current.latex(value);
      }
    }
  }, [value]);

  // Handle keyboard button press
  const handleKeyPress = useCallback((action: string, val: string) => {
    if (!mathFieldAPI.current || disabled) return;

    const mf = mathFieldAPI.current;
    
    switch (action) {
      case 'type':
        mf.typedText(val);
        break;
      case 'cmd':
        mf.cmd(val);
        break;
      case 'write':
        mf.write(val);
        break;
      case 'keystroke':
        mf.keystroke(val);
        break;
      case 'clear':
        mf.latex('');
        onChange('');
        break;
    }
    
    mf.focus();
  }, [disabled, onChange]);

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => {
    // Delay to allow keyboard clicks
    setTimeout(() => setIsFocused(false), 200);
  };

  return (
    <div className={`mathquill-input-container ${className}`}>
      {/* MathQuill Field */}
      <div
        className={`mathquill-field-wrapper border-2 rounded-lg p-3 min-h-[60px] bg-white dark:bg-gray-800 transition-colors ${
          isFocused ? 'border-blue-500' : 'border-gray-300 dark:border-gray-600'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}`}
        onClick={() => mathFieldAPI.current?.focus()}
      >
        {!isLoaded && (
          <div className="flex items-center gap-2 text-gray-400">
            <div className="spinner w-4 h-4" />
            <span>Memuat editor...</span>
          </div>
        )}
        <div
          ref={mathFieldRef}
          className={`mathquill-field text-xl ${!isLoaded ? 'hidden' : ''}`}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={{ minHeight: '30px' }}
        />
        {isLoaded && !value && !isFocused && (
          <div className="text-gray-400 pointer-events-none absolute">
            {placeholder}
          </div>
        )}
      </div>

      {/* Keyboard hint */}
      {isLoaded && (
        <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
          <span>💡 Gunakan ← → ↑ ↓ untuk navigasi dalam pecahan/pangkat</span>
        </div>
      )}

      {/* Virtual Keyboard */}
      {showKeyboard && isFocused && (
        <div className="virtual-keyboard mt-3 bg-gray-100 dark:bg-gray-800 rounded-xl p-3 shadow-lg">
          {/* Tabs */}
          <div className="flex gap-1 mb-2">
            <button
              type="button"
              onClick={() => setActiveTab('main')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                activeTab === 'main' ? 'bg-blue-500 text-white' : 'bg-white dark:bg-gray-700'
              }`}
            >
              Utama
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('symbols')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                activeTab === 'symbols' ? 'bg-blue-500 text-white' : 'bg-white dark:bg-gray-700'
              }`}
            >
              Simbol
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('functions')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                activeTab === 'functions' ? 'bg-blue-500 text-white' : 'bg-white dark:bg-gray-700'
              }`}
            >
              Fungsi
            </button>
          </div>

          {/* Fraction & Navigation Row (always visible) */}
          <div className="mb-2">
            {KEYBOARD_LAYOUT.fraction.map((row, rowIdx) => (
              <div key={`frac-${rowIdx}`} className="grid grid-cols-5 gap-1 mb-1">
                {row.map((btn, btnIdx) => (
                  <button
                    key={`frac-${rowIdx}-${btnIdx}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleKeyPress(btn.action, btn.value);
                    }}
                    className={`p-2 rounded-lg font-medium text-sm transition active:scale-95 ${
                      btn.className || 'bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600'
                    } ${btn.label === '▫/▫' ? 'flex flex-col items-center' : ''}`}
                  >
                    {btn.sublabel ? (
                      <>
                        <span className="text-lg leading-none">▫<br/>▫</span>
                        <span className="text-[10px] mt-0.5">{btn.sublabel}</span>
                      </>
                    ) : (
                      btn.label
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Active Tab Content */}
          {activeTab === 'main' && KEYBOARD_LAYOUT.main.map((row, rowIdx) => (
            <div key={`main-${rowIdx}`} className="grid grid-cols-5 gap-1 mb-1">
              {row.map((btn, btnIdx) => (
                <button
                  key={`main-${rowIdx}-${btnIdx}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleKeyPress(btn.action, btn.value);
                  }}
                  className={`p-3 rounded-lg font-medium text-lg transition active:scale-95 ${
                    btn.className || 'bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          ))}

          {activeTab === 'symbols' && KEYBOARD_LAYOUT.symbols.map((row, rowIdx) => (
            <div key={`sym-${rowIdx}`} className="grid grid-cols-5 gap-1 mb-1">
              {row.map((btn, btnIdx) => (
                <button
                  key={`sym-${rowIdx}-${btnIdx}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleKeyPress(btn.action, btn.value);
                  }}
                  className={`p-3 rounded-lg font-medium text-lg transition active:scale-95 ${
                    btn.className || 'bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          ))}

          {activeTab === 'functions' && KEYBOARD_LAYOUT.functions.map((row, rowIdx) => (
            <div key={`func-${rowIdx}`} className="grid grid-cols-5 gap-1 mb-1">
              {row.map((btn, btnIdx) => (
                <button
                  key={`func-${rowIdx}-${btnIdx}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleKeyPress(btn.action, btn.value);
                  }}
                  className={`p-3 rounded-lg font-medium transition active:scale-95 ${
                    btn.className || 'bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Styles for MathQuill */}
      <style jsx global>{`
        .mq-editable-field {
          border: none !important;
          box-shadow: none !important;
          min-height: 30px;
        }
        .mq-editable-field .mq-cursor {
          border-color: #3b82f6 !important;
        }
        .mq-editable-field.mq-focused {
          box-shadow: none !important;
        }
        .mq-math-mode {
          font-size: 1.25rem;
        }
        .mq-math-mode .mq-fraction {
          font-size: 1em;
        }
        .mq-math-mode var {
          font-style: italic;
        }
      `}</style>
    </div>
  );
}
