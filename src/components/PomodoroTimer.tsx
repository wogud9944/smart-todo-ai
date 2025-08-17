import { useEffect, useRef, useState } from 'react';

type Mode = 'focus' | 'break';

const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;

export default function PomodoroTimer() {
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_MINUTES * 60);
  const [mode, setMode] = useState<Mode>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  // 타이머 형식 (mm:ss)
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // 타이머 진행
  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === 0) {
          // 모드 전환
          const nextMode = mode === 'focus' ? 'break' : 'focus';
          setMode(nextMode);
          return (nextMode === 'focus' ? FOCUS_MINUTES : BREAK_MINUTES) * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode]);

  const start = () => setIsRunning(true);
  const pause = () => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };
  const reset = () => {
    pause();
    setMode('focus');
    setSecondsLeft(FOCUS_MINUTES * 60);
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow text-center space-y-4">
      <h2 className="text-2xl font-bold">⏱️ 포모도로 타이머</h2>
      <div className="text-3xl font-mono">
        {formatTime(secondsLeft)}
      </div>
      <div className="text-lg font-semibold">
        {mode === 'focus' ? '🔥 집중 시간' : '🛌 휴식 시간'}
      </div>
      <div className="flex justify-center gap-2">
        {!isRunning ? (
          <button onClick={start} className="bg-green-500 text-white px-4 py-2 rounded">
            시작
          </button>
        ) : (
          <button onClick={pause} className="bg-yellow-500 text-white px-4 py-2 rounded">
            일시정지
          </button>
        )}
        <button onClick={reset} className="bg-red-500 text-white px-4 py-2 rounded">
          초기화
        </button>
      </div>
    </div>
  );
}
