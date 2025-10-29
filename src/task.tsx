import { Draggable } from "@hello-pangea/dnd";

interface TaskProps {
  task: {
    id: string;
    name: string;
    apresentador: string;
    completed: boolean;
  }
  index: number;
  onToggleComplete: () => void;
}

export function Task({ task, index, onToggleComplete }: TaskProps) {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided) => (
        <div
          {...provided.dragHandleProps}
          {...provided.draggableProps}
          ref={provided.innerRef}
          className="w-full bg-white mb-2 last:mb-0 px-3 py-3 rounded border-l-4 border-blue-500 shadow-sm flex items-center gap-3"
        >
          <input
            type="checkbox"
            checked={task.completed}
            onChange={onToggleComplete}
            className="w-5 h-5 accent-blue-500"
          />
          <div className="flex-1">
            <p className={`font-medium text-zinc-800 ${task.completed ? 'line-through text-zinc-500' : ''}`}>
              {task.name}
            </p>
            <p className={`text-sm text-gray-600 ${task.completed ? 'line-through text-zinc-500' : ''}`}>
              {task.apresentador}
            </p>
          </div>
        </div>
      )}
    </Draggable>
  );
}