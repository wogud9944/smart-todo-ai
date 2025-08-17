import { format } from 'date-fns';
import type { Task } from '../types/Task';

interface Props {
  tasks: Task[];
}

export default function DashboardPage({ tasks }: Props) {
  const today = format(new Date(), 'yyyy-MM-dd');

  const todayTasks = tasks.filter((t) =>
    t.dueDate && format(new Date(t.dueDate), 'yyyy-MM-dd') === today
  );
  const doneTasks = todayTasks.filter((t) => t.status === '완료');
  const urgentTasks = todayTasks.filter((t) => t.priority === '높음');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">📅 오늘의 요약</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-blue-100 rounded shadow">
          <div className="text-gray-700">오늘의 할 일</div>
          <div className="text-3xl font-bold">{todayTasks.length}</div>
        </div>
        <div className="p-4 bg-green-100 rounded shadow">
          <div className="text-gray-700">완료된 작업</div>
          <div className="text-3xl font-bold">{doneTasks.length}</div>
        </div>
        <div className="p-4 bg-red-100 rounded shadow">
          <div className="text-gray-700">긴급한 작업</div>
          <div className="text-3xl font-bold">{urgentTasks.length}</div>
        </div>
      </div>
    </div>
  );
}
