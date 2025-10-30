import { Draggable } from "@hello-pangea/dnd";
import { Frame, Checkbox } from 'react95';
import type { CSSProperties } from 'react';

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

  const textStyle: CSSProperties = {
    textDecoration: task.completed ? 'line-through' : 'none',
    color: task.completed ? 'grey' : 'black',
    opacity: task.completed ? 0.7 : 1,
  }

  return (
<Draggable draggableId={task.id} index={index}>
  {(provided) => (
    <div {...provided.dragHandleProps}
    {...provided.draggableProps}
    ref={provided.innerRef}>
      <Frame variant="well"
      style={{
      padding: '8px 12px',
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
      }}>
        <Checkbox
        checked={task.completed}
        onChange={onToggleComplete}
        />
        <div style={{ flex: 1, width: '18.5rem' }}>
          <p style={{ ...textStyle, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {task.name}
          </p>
          <p style={{ ...textStyle, fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {task.apresentador}
          </p>
        </div>
      </Frame>
    </div>
  )}
</Draggable>
  );
}