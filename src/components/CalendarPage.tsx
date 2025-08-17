import React from 'react';
import { Calendar, momentLocalizer, Views } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import type { Task } from '../types/Task';

const localizer = momentLocalizer(moment);

interface Props {
  tasks: Task[];
}

export default function CalendarPage({ tasks }: Props) {
  console.log('📦 tasks received: ', tasks);

  const events = tasks
    .filter((t) => !!t.dueDate)
    .map((t) => {
      const start =
        typeof t.dueDate === 'string'
          ? new Date(t.dueDate)
          : t.dueDate ?? new Date();

      const end = new Date(start.getTime() + (t.durationMinutes ?? 60) * 60000);

      const event = {
        title: t.title,
        start,
        end,
        allDay: false,
      };

      console.log('📌 Event mapped:', event);
      return event;
    });

  return (
    <div style={{ height: '80vh' }} className="p-4 bg-white">
      <h2 className="text-2xl font-bold mb-4">📅 캘린더 보기</h2>
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        defaultView={Views.MONTH}
        style={{ height: '100%' }}
      />
    </div>
  );
}
