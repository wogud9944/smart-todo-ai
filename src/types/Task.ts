// src/types/Task.ts
export type Priority = '낮음' | '보통' | '높음';

export interface Task {
  id: string;
  title: string;
  dueDate: Date | null;
  category: string;
  priority: Priority;
  createdAt: Date;
  durationMinutes?: number;
  status: '할 일' | '진행 중' | '완료';
}
