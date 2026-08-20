'use client';

import { useState } from 'react';
import { Trash2, GripVertical, Plus, X } from 'lucide-react';
import MathQuillInput from './MathQuillInput';
import { RichMathText } from './MathQuillDisplay';

type QuestionType = 'pilihan_ganda' | 'multiple_answer' | 'isian_singkat' | 'isian_matematika' | 'drag_drop' | 'true_false' | 'essay';

interface QuestionContent {
  soal: string;
  pilihan?: { id: string; teks: string }[];
  jawabanBenar?: string | string[] | boolean;
  pasanganBenar?: { itemId: string; targetId: string }[];
  items?: { id: string; teks: string }[];
  targets?: { id: string; teks: string }[];
  caseSensitive?: boolean;
  pedomanPenilaian?: string;
}

interface QuestionEditorProps {
  question?: {
    id?: string;
    tipe: QuestionType;
    content: QuestionContent;
    poin: number;
  };
  onSave: (data: { tipe: QuestionType; content: QuestionContent; poin: number }) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

const QUESTION_TYPES: { value: QuestionType; label: string; description: string }[] = [
  { value: 'pilihan_ganda', label: 'Pilihan Ganda', description: 'Satu jawaban benar' },
  { value: 'multiple_answer', label: 'Multiple Answer', description: 'Bisa lebih dari satu jawaban' },
  { value: 'isian_singkat', label: 'Isian Singkat', description: 'Jawaban teks pendek' },
  { value: 'isian_matematika', label: 'Isian Matematika', description: 'Jawaban menggunakan rumus' },
  { value: 'drag_drop', label: 'Drag & Drop', description: 'Cocokkan pasangan' },
  { value: 'true_false', label: 'Benar/Salah', description: 'True or False' },
  { value: 'essay', label: 'Essay', description: 'Jawaban panjang' },
];

export default function QuestionEditor({ question, onSave, onCancel, onDelete }: QuestionEditorProps) {
  const [tipe, setTipe] = useState<QuestionType>(question?.tipe || 'pilihan_ganda');
  const [soal, setSoal] = useState(question?.content.soal || '');
  const [poin, setPoin] = useState(question?.poin || 10);
  const [useMathInSoal, setUseMathInSoal] = useState(false);

  // Pilihan Ganda / Multiple Answer
  const [pilihan, setPilihan] = useState<{ id: string; teks: string }[]>(
    question?.content.pilihan || [
      { id: 'a', teks: '' },
      { id: 'b', teks: '' },
      { id: 'c', teks: '' },
      { id: 'd', teks: '' },
    ]
  );
  const [jawabanBenar, setJawabanBenar] = useState<string | string[]>(
    (question?.content.jawabanBenar as string | string[]) || 'a'
  );

  // True/False
  const [tfJawaban, setTfJawaban] = useState<boolean>(
    (question?.content.jawabanBenar as boolean) ?? true
  );

  // Isian Singkat
  const [isianJawaban, setIsianJawaban] = useState<string[]>(
    Array.isArray(question?.content.jawabanBenar) 
      ? question.content.jawabanBenar as string[]
      : [(question?.content.jawabanBenar as string) || '']
  );
  const [caseSensitive, setCaseSensitive] = useState(question?.content.caseSensitive ?? false);

  // Isian Matematika
  const [mathJawaban, setMathJawaban] = useState(
    (question?.content.jawabanBenar as string) || ''
  );

  // Drag & Drop
  const [ddItems, setDdItems] = useState<{ id: string; teks: string }[]>(
    question?.content.items || [
      { id: 'item_0', teks: '' },
      { id: 'item_1', teks: '' },
    ]
  );
  const [ddTargets, setDdTargets] = useState<{ id: string; teks: string }[]>(
    question?.content.targets || [
      { id: 'target_0', teks: '' },
      { id: 'target_1', teks: '' },
    ]
  );
  const [ddPasangan, setDdPasangan] = useState<{ itemId: string; targetId: string }[]>(
    question?.content.pasanganBenar || []
  );

  // Essay
  const [pedomanPenilaian, setPedomanPenilaian] = useState(question?.content.pedomanPenilaian || '');

  const handleSave = () => {
    let content: QuestionContent = { soal };

    switch (tipe) {
      case 'pilihan_ganda':
        content = {
          soal,
          pilihan: pilihan.filter(p => p.teks.trim()),
          jawabanBenar: jawabanBenar as string,
        };
        break;
      case 'multiple_answer':
        content = {
          soal,
          pilihan: pilihan.filter(p => p.teks.trim()),
          jawabanBenar: Array.isArray(jawabanBenar) ? jawabanBenar : [jawabanBenar],
        };
        break;
      case 'true_false':
        content = {
          soal,
          jawabanBenar: tfJawaban,
        };
        break;
      case 'isian_singkat':
        content = {
          soal,
          jawabanBenar: isianJawaban.filter(j => j.trim()),
          caseSensitive,
        };
        break;
      case 'isian_matematika':
        content = {
          soal,
          jawabanBenar: mathJawaban,
        };
        break;
      case 'drag_drop':
        content = {
          soal,
          items: ddItems.filter(i => i.teks.trim()),
          targets: ddTargets.filter(t => t.teks.trim()),
          pasanganBenar: ddPasangan,
        };
        break;
      case 'essay':
        content = {
          soal,
          pedomanPenilaian,
        };
        break;
    }

    onSave({ tipe, content, poin });
  };

  const addPilihan = () => {
    const nextId = String.fromCharCode(97 + pilihan.length); // a, b, c, d, e
    setPilihan([...pilihan, { id: nextId, teks: '' }]);
  };

  const removePilihan = (id: string) => {
    setPilihan(pilihan.filter(p => p.id !== id));
    if (jawabanBenar === id) {
      setJawabanBenar(pilihan[0]?.id || 'a');
    }
    if (Array.isArray(jawabanBenar)) {
      setJawabanBenar(jawabanBenar.filter(j => j !== id));
    }
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">
        {question?.id ? 'Edit Soal' : 'Tambah Soal Baru'}
      </h3>

      {/* Question Type Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Tipe Soal</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {QUESTION_TYPES.map((type) => (
            <button
              key={type.value}
              onClick={() => setTipe(type.value)}
              className={`p-3 rounded-lg border-2 text-left transition ${
                tipe === type.value
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-sm">{type.label}</div>
              <div className="text-xs text-gray-500">{type.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Points */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Poin</label>
        <input
          type="number"
          value={poin}
          onChange={(e) => setPoin(Number(e.target.value))}
          className="input w-32"
          min={1}
        />
      </div>

      {/* Question Text */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium">Soal</label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={useMathInSoal}
              onChange={(e) => setUseMathInSoal(e.target.checked)}
              className="rounded"
            />
            Gunakan Editor Matematika
          </label>
        </div>
        {useMathInSoal ? (
          <MathQuillInput
            value={soal}
            onChange={setSoal}
            placeholder="Ketik soal dengan rumus matematika..."
          />
        ) : (
          <textarea
            value={soal}
            onChange={(e) => setSoal(e.target.value)}
            className="input min-h-[100px]"
            placeholder="Ketik soal... (gunakan $...$ untuk rumus inline, $$...$$ untuk rumus display)"
          />
        )}
        {soal && !useMathInSoal && (
          <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Preview:</div>
            <RichMathText text={soal} />
          </div>
        )}
      </div>

      {/* Type-specific fields */}
      {(tipe === 'pilihan_ganda' || tipe === 'multiple_answer') && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Pilihan Jawaban</label>
          <div className="space-y-2">
            {pilihan.map((p, idx) => (
              <div key={p.id} className="flex items-center gap-2">
                <GripVertical size={16} className="text-gray-400" />
                {tipe === 'pilihan_ganda' ? (
                  <input
                    type="radio"
                    name="jawaban"
                    checked={jawabanBenar === p.id}
                    onChange={() => setJawabanBenar(p.id)}
                    className="w-4 h-4"
                  />
                ) : (
                  <input
                    type="checkbox"
                    checked={Array.isArray(jawabanBenar) && jawabanBenar.includes(p.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setJawabanBenar([...(Array.isArray(jawabanBenar) ? jawabanBenar : []), p.id]);
                      } else {
                        setJawabanBenar((Array.isArray(jawabanBenar) ? jawabanBenar : []).filter(j => j !== p.id));
                      }
                    }}
                    className="w-4 h-4"
                  />
                )}
                <span className="font-medium w-6">{p.id.toUpperCase()}.</span>
                <input
                  type="text"
                  value={p.teks}
                  onChange={(e) => {
                    const updated = [...pilihan];
                    updated[idx].teks = e.target.value;
                    setPilihan(updated);
                  }}
                  className="input flex-1"
                  placeholder={`Pilihan ${p.id.toUpperCase()}`}
                />
                {pilihan.length > 2 && (
                  <button
                    onClick={() => removePilihan(p.id)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {pilihan.length < 5 && (
            <button
              onClick={addPilihan}
              className="mt-2 flex items-center gap-1 text-blue-600 text-sm hover:underline"
            >
              <Plus size={16} />
              Tambah Pilihan
            </button>
          )}
          <p className="text-sm text-gray-500 mt-2">
            {tipe === 'pilihan_ganda' 
              ? 'Pilih jawaban yang benar dengan radio button' 
              : 'Centang semua jawaban yang benar'}
          </p>
        </div>
      )}

      {tipe === 'true_false' && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Jawaban Benar</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={tfJawaban === true}
                onChange={() => setTfJawaban(true)}
                className="w-4 h-4"
              />
              Benar
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={tfJawaban === false}
                onChange={() => setTfJawaban(false)}
                className="w-4 h-4"
              />
              Salah
            </label>
          </div>
        </div>
      )}

      {tipe === 'isian_singkat' && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Jawaban Benar (bisa lebih dari satu)</label>
          <div className="space-y-2">
            {isianJawaban.map((jawaban, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={jawaban}
                  onChange={(e) => {
                    const updated = [...isianJawaban];
                    updated[idx] = e.target.value;
                    setIsianJawaban(updated);
                  }}
                  className="input flex-1"
                  placeholder="Jawaban yang diterima"
                />
                {isianJawaban.length > 1 && (
                  <button
                    onClick={() => setIsianJawaban(isianJawaban.filter((_, i) => i !== idx))}
                    className="p-2 text-red-500 hover:bg-red-50 rounded"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={() => setIsianJawaban([...isianJawaban, ''])}
            className="mt-2 flex items-center gap-1 text-blue-600 text-sm hover:underline"
          >
            <Plus size={16} />
            Tambah Alternatif Jawaban
          </button>
          <label className="flex items-center gap-2 mt-3">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm">Case sensitive (huruf besar/kecil berpengaruh)</span>
          </label>
        </div>
      )}

      {tipe === 'isian_matematika' && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Jawaban Benar</label>
          <MathQuillInput
            value={mathJawaban}
            onChange={setMathJawaban}
            placeholder="Masukkan jawaban dalam format matematika..."
          />
        </div>
      )}

      {tipe === 'drag_drop' && (
        <div className="mb-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Items (untuk di-drag)</label>
              <div className="space-y-2">
                {ddItems.map((item, idx) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.teks}
                      onChange={(e) => {
                        const updated = [...ddItems];
                        updated[idx].teks = e.target.value;
                        setDdItems(updated);
                      }}
                      className="input flex-1"
                      placeholder={`Item ${idx + 1}`}
                    />
                    {ddItems.length > 2 && (
                      <button
                        onClick={() => setDdItems(ddItems.filter((_, i) => i !== idx))}
                        className="p-1 text-red-500"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => setDdItems([...ddItems, { id: `item_${ddItems.length}`, teks: '' }])}
                className="mt-2 text-blue-600 text-sm flex items-center gap-1"
              >
                <Plus size={14} /> Tambah Item
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Targets (tujuan drop)</label>
              <div className="space-y-2">
                {ddTargets.map((target, idx) => (
                  <div key={target.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={target.teks}
                      onChange={(e) => {
                        const updated = [...ddTargets];
                        updated[idx].teks = e.target.value;
                        setDdTargets(updated);
                      }}
                      className="input flex-1"
                      placeholder={`Target ${idx + 1}`}
                    />
                    {ddTargets.length > 2 && (
                      <button
                        onClick={() => setDdTargets(ddTargets.filter((_, i) => i !== idx))}
                        className="p-1 text-red-500"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => setDdTargets([...ddTargets, { id: `target_${ddTargets.length}`, teks: '' }])}
                className="mt-2 text-blue-600 text-sm flex items-center gap-1"
              >
                <Plus size={14} /> Tambah Target
              </button>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2">Pasangan Benar</label>
            <div className="space-y-2">
              {ddPasangan.map((p, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={p.itemId}
                    onChange={(e) => {
                      const updated = [...ddPasangan];
                      updated[idx].itemId = e.target.value;
                      setDdPasangan(updated);
                    }}
                    className="input flex-1"
                  >
                    <option value="">Pilih Item</option>
                    {ddItems.map(i => (
                      <option key={i.id} value={i.id}>{i.teks || i.id}</option>
                    ))}
                  </select>
                  <span>→</span>
                  <select
                    value={p.targetId}
                    onChange={(e) => {
                      const updated = [...ddPasangan];
                      updated[idx].targetId = e.target.value;
                      setDdPasangan(updated);
                    }}
                    className="input flex-1"
                  >
                    <option value="">Pilih Target</option>
                    {ddTargets.map(t => (
                      <option key={t.id} value={t.id}>{t.teks || t.id}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setDdPasangan(ddPasangan.filter((_, i) => i !== idx))}
                    className="p-1 text-red-500"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => setDdPasangan([...ddPasangan, { itemId: '', targetId: '' }])}
              className="mt-2 text-blue-600 text-sm flex items-center gap-1"
            >
              <Plus size={14} /> Tambah Pasangan
            </button>
          </div>
        </div>
      )}

      {tipe === 'essay' && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Pedoman Penilaian (Opsional)</label>
          <textarea
            value={pedomanPenilaian}
            onChange={(e) => setPedomanPenilaian(e.target.value)}
            className="input min-h-[100px]"
            placeholder="Tuliskan kriteria penilaian untuk membantu koreksi..."
          />
          <p className="text-sm text-gray-500 mt-1">
            Essay akan dinilai manual oleh guru
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <div>
          {onDelete && question?.id && (
            <button
              onClick={onDelete}
              className="btn btn-danger flex items-center gap-2"
            >
              <Trash2 size={16} />
              Hapus
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={onCancel} className="btn btn-secondary">
            Batal
          </button>
          <button onClick={handleSave} className="btn btn-primary">
            Simpan Soal
          </button>
        </div>
      </div>
    </div>
  );
}
