import { useState } from 'react';
import { parseTaskInput } from '../utils/nlp';
import type { Task } from '../types/Task'; // ✅ 타입 전용 import

interface Props {
  onTaskCreated: (task: Task) => void;
}

export default function TaskInput({ onTaskCreated }: Props) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const task = parseTaskInput(input);
    onTaskCreated(task);
    setInput('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 p-4">
      <input
        type="text"
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder="예: 내일 오후 3시에 병원 가기"
        className="flex-1 border border-gray-300 rounded px-3 py-2"
      />
      <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
        추가
      </button>
    </form>
  );
}
