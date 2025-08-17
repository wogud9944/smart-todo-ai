import { useState, useEffect } from 'react';
import TaskInput from './components/TaskInput';
import TaskBoard from './components/TaskBoard';
import CalendarPage from './components/CalendarPage';
import DashboardPage from './pages/DashboardPage';
import StatsPage from './pages/StatsPage';
import PomodoroTimer from './components/PomodoroTimer';
import type { Task } from './types/Task';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [view, setView] = useState<'dashboard' | 'board' | 'calendar' | 'stats'>('dashboard');

  // ✅ 로컬 스토리지 연동
  useEffect(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTasks(parsed);
      } catch (e) {
        console.error('❌ Task 불러오기 실패:', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // ✅ 할 일 추가/수정 핸들러
  const handleCreateTask = (task: Task) => {
    console.log('🧠 Parsed task:', task);
    setTasks((prev) => [...prev, task]);
  };

  const handleUpdateTask = (updated: Task) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
  };

  // ✅ UI 렌더링
  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      {/* 네비게이션 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setView('dashboard')}
          className={`border px-4 py-2 rounded ${view === 'dashboard' ? 'bg-blue-100' : ''}`}
        >
          🧾 대시보드
        </button>
        <button
          onClick={() => setView('board')}
          className={`border px-4 py-2 rounded ${view === 'board' ? 'bg-blue-100' : ''}`}
        >
          🗂 할 일 보드
        </button>
        <button
          onClick={() => setView('calendar')}
          className={`border px-4 py-2 rounded ${view === 'calendar' ? 'bg-blue-100' : ''}`}
        >
          📅 캘린더
        </button>
        <button
          onClick={() => setView('stats')}
          className={`border px-4 py-2 rounded ${view === 'stats' ? 'bg-blue-100' : ''}`}
        >
          📊 통계
        </button>
      </div>

      {/* 자연어 입력 */}
      <TaskInput onTaskCreated={handleCreateTask} />

      {/* 메인 콘텐츠 */}
      {view === 'dashboard' && <DashboardPage tasks={tasks} />}
      {view === 'board' && (
        <TaskBoard tasks={tasks} onUpdateTask={handleUpdateTask} />
      )}
      {view === 'calendar' && <CalendarPage tasks={tasks} />}
      {view === 'stats' && <StatsPage tasks={tasks} />}

      {/* 포모도로 타이머 */}
      <div className="mt-12 border-t pt-6">
        <PomodoroTimer />
      </div>
    </div>
  );
}

export default App;
