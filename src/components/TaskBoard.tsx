import React from 'react';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from 'react-beautiful-dnd';
import { Task } from '../types/Task';

interface Props {
  tasks: Task[];
  onUpdateTask: (task: Task) => void;
}

// 영어 ID ↔ 한글 상태 매핑
const statusMap: Record<string, Task['status']> = {
  todo: '할 일',
  doing: '진행 중',
  done: '완료',
};

type StatusKey = keyof typeof statusMap;

export default function TaskBoard({ tasks, onUpdateTask }: Props) {
  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    const task = tasks.find((t) => t.id === draggableId);
    if (!task) return;

    const newStatus = statusMap[destination.droppableId as StatusKey];
    if (!newStatus) return;

    onUpdateTask({ ...task, status: newStatus });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 p-4">
        {(Object.keys(statusMap) as StatusKey[]).map((key) => {
          const label = statusMap[key];
          return (
            <Droppable key={key} droppableId={key}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="flex-1 bg-gray-100 p-4 rounded min-h-[250px] overflow-auto"
                >
                  <h2 className="font-bold text-lg mb-2">{label}</h2>

                  {tasks
                    .filter((task) => task.status === label)
                    .map((task, index) => (
                      <Draggable
                        key={task.id}
                        draggableId={task.id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="bg-white p-3 rounded shadow cursor-grab"
                            style={{
                              ...provided.draggableProps.style,
                              userSelect: 'none',
                              position: 'relative',
                              marginBottom: '8px',
                              transition: 'all 0.2s ease',
                            }}
                          >
                            <div className="font-semibold">{task.title}</div>
                            <div className="text-sm text-gray-500">
                              {task.dueDate
                                ? new Date(task.dueDate).toLocaleString()
                                : '기한 없음'}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          );
        })}
      </div>
    </DragDropContext>
  );
}
