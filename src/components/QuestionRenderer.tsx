'use client';

import { useState } from 'react';
import { RichMathText } from './MathQuillDisplay';
import MathQuillInput from './MathQuillInput';
import { DndContext, closestCenter, DragEndEvent, useSensor, useSensors, PointerSensor, TouchSensor } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

type QuestionType = 'pilihan_ganda' | 'multiple_answer' | 'isian_singkat' | 'isian_matematika' | 'drag_drop' | 'true_false' | 'essay';

interface QuestionContent {
  soal: string;
  pilihan?: { id: string; teks: string }[];
  items?: { id: string; teks: string }[];
  targets?: { id: string; teks: string }[];
}

interface QuestionRendererProps {
  question: {
    id: string;
    tipe: QuestionType;
    content: QuestionContent;
    poin: number | null;
    urutan: number | null;
  };
  answer: unknown;
  onAnswerChange: (questionId: string, answer: unknown) => void;
  showResult?: boolean;
  isCorrect?: boolean;
  correctAnswer?: unknown;
}

function DraggableItem({ id, teks }: { id: string; teks: string }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg cursor-grab active:cursor-grabbing touch-manipulation"
    >
      <RichMathText text={teks} />
    </div>
  );
}

export default function QuestionRenderer({
  question,
  answer,
  onAnswerChange,
  showResult = false,
  isCorrect,
  correctAnswer,
}: QuestionRendererProps) {
  const content = question.content;
  const questionNumber = (question.urutan ?? 0) + 1;

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    })
  );

  // State for drag and drop
  const [dragItems, setDragItems] = useState<{ id: string; teks: string; targetId?: string }[]>(
    content.items?.map(i => ({ ...i, targetId: undefined })) || []
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = dragItems.findIndex(i => i.id === active.id);
      const newIndex = dragItems.findIndex(i => i.id === over.id);
      
      const newItems = arrayMove(dragItems, oldIndex, newIndex);
      setDragItems(newItems);
      
      // Create answer as pasangan
      const pasangan = newItems.map((item, idx) => ({
        itemId: item.id,
        targetId: content.targets?.[idx]?.id || `target_${idx}`,
      }));
      onAnswerChange(question.id, pasangan);
    }
  };

  return (
    <div className={`question-card ${showResult ? (isCorrect ? 'border-l-4 border-green-500' : 'border-l-4 border-red-500') : ''}`}>
      {/* Question Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center font-semibold text-sm">
            {questionNumber}
          </span>
          <span className="badge badge-info">{question.poin} poin</span>
        </div>
        {showResult && (
          <span className={`badge ${isCorrect ? 'badge-success' : 'badge-danger'}`}>
            {isCorrect ? 'Benar' : 'Salah'}
          </span>
        )}
      </div>

      {/* Question Text */}
      <div className="mb-4 text-lg">
        <RichMathText text={content.soal} />
      </div>

      {/* Answer Input Based on Type */}
      {question.tipe === 'pilihan_ganda' && content.pilihan && (
        <div className="space-y-2">
          {content.pilihan.map((p) => (
            <label
              key={p.id}
              className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition ${
                answer === p.id
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
              } ${showResult && correctAnswer === p.id ? 'border-green-500 bg-green-50 dark:bg-green-900/30' : ''}`}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                checked={answer === p.id}
                onChange={() => onAnswerChange(question.id, p.id)}
                disabled={showResult}
                className="w-5 h-5"
              />
              <span className="font-semibold">{p.id.toUpperCase()}.</span>
              <RichMathText text={p.teks} />
            </label>
          ))}
        </div>
      )}

      {question.tipe === 'multiple_answer' && content.pilihan && (
        <div className="space-y-2">
          {content.pilihan.map((p) => {
            const answers = Array.isArray(answer) ? answer : [];
            const correctAnswers = Array.isArray(correctAnswer) ? correctAnswer : [];
            
            return (
              <label
                key={p.id}
                className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition ${
                  answers.includes(p.id)
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                } ${showResult && correctAnswers.includes(p.id) ? 'border-green-500 bg-green-50 dark:bg-green-900/30' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={answers.includes(p.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      onAnswerChange(question.id, [...answers, p.id]);
                    } else {
                      onAnswerChange(question.id, answers.filter((a: string) => a !== p.id));
                    }
                  }}
                  disabled={showResult}
                  className="w-5 h-5"
                />
                <span className="font-semibold">{p.id.toUpperCase()}.</span>
                <RichMathText text={p.teks} />
              </label>
            );
          })}
        </div>
      )}

      {question.tipe === 'true_false' && (
        <div className="flex gap-4">
          {[
            { value: true, label: 'Benar' },
            { value: false, label: 'Salah' },
          ].map((option) => (
            <label
              key={String(option.value)}
              className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition ${
                answer === option.value
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
              } ${showResult && correctAnswer === option.value ? 'border-green-500 bg-green-50 dark:bg-green-900/30' : ''}`}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                checked={answer === option.value}
                onChange={() => onAnswerChange(question.id, option.value)}
                disabled={showResult}
                className="w-5 h-5"
              />
              <span className="font-medium text-lg">{option.label}</span>
            </label>
          ))}
        </div>
      )}

      {question.tipe === 'isian_singkat' && (
        <div>
          <input
            type="text"
            value={String(answer || '')}
            onChange={(e) => onAnswerChange(question.id, e.target.value)}
            disabled={showResult}
            placeholder="Ketik jawaban Anda..."
            className="input text-lg"
          />
          {showResult && correctAnswer !== undefined && (
            <div className="mt-2 text-sm text-green-600 dark:text-green-400">
              Jawaban benar: {Array.isArray(correctAnswer) ? (correctAnswer as string[]).join(' / ') : String(correctAnswer)}
            </div>
          )}
        </div>
      )}

      {question.tipe === 'isian_matematika' && (
        <div>
          <MathQuillInput
            value={String(answer || '')}
            onChange={(latex: string) => onAnswerChange(question.id, latex)}
            placeholder="Masukkan jawaban matematika..."
            showKeyboard={!showResult}
          />
          {showResult && correctAnswer !== undefined && (
            <div className="mt-2 text-sm text-green-600 dark:text-green-400">
              Jawaban benar: <RichMathText text={`$${String(correctAnswer)}$`} />
            </div>
          )}
        </div>
      )}

      {question.tipe === 'drag_drop' && content.items && content.targets && (
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium mb-2">Urutkan atau cocokkan:</h4>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={dragItems.map(i => i.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {dragItems.map((item) => (
                    <DraggableItem key={item.id} id={item.id} teks={item.teks} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
          <div>
            <h4 className="font-medium mb-2">Target:</h4>
            <div className="space-y-2">
              {content.targets.map((target, idx) => (
                <div
                  key={target.id}
                  className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600"
                >
                  <div className="text-xs text-gray-500 mb-1">Posisi {idx + 1}:</div>
                  <RichMathText text={target.teks} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {question.tipe === 'essay' && (
        <div>
          <textarea
            value={String(answer || '')}
            onChange={(e) => onAnswerChange(question.id, e.target.value)}
            disabled={showResult}
            placeholder="Tulis jawaban Anda di sini..."
            className="input min-h-[200px]"
          />
          <p className="text-sm text-gray-500 mt-2">
            Essay akan dinilai manual oleh guru
          </p>
        </div>
      )}
    </div>
  );
}
