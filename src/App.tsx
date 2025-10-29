import { useState, FormEvent } from 'react';
import { Task } from './task';
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";

interface TaskItem {
  id: string;
  name: string;
  apresentador: string;
  completed: boolean;
}

interface Column {
  name: string;
  items: TaskItem[];
}

interface Columns {
  [key: string]: Column;
}

const initialTasks: TaskItem[] = [
  {
    id: "0",
    name: "Fundamentos de Design Systems: da Concepção ao Código",
    apresentador: "Marina Trindade Dias",
    completed: false
  },
  {
    id: "1",
    name: "Comunicação eleitoral feita com gestão e baseada nas estruturas do marketing",
    apresentador: "Crisleine Añaña",
    completed: true
  },
  {
    id: "2",
    name: "Dados: o novo petróleo do século XXI",
    apresentador: "Pedro Castilhos",
    completed: false
  },
  {
    id: "3",
    name: "Hackeando a Criação de um Produto: como explorar o ponto mais importante na hora de desenvolver sua tecnologia",
    apresentador: "Gustavo Crespo",
    completed: false
  },
];

const initialColumns: Columns = {
  'dia1': {
    name: 'Dia 1',
    items: initialTasks
  },
  'dia2': {
    name: 'Dia 2',
    items: []
  },
  'dia3': {
    name: 'Dia 3',
    items: []
  }
};

function App() {
  const [newTaskName, setNewTaskName] = useState("");
  const [newApresentador, setNewApresentador] = useState("");
  const [columns, setColumns] = useState<Columns>(initialColumns);

  function handleAddTask(event: FormEvent) {
    event.preventDefault();

    if (newTaskName === "" || newApresentador === "") return;

    const newItem: TaskItem = {
      id: crypto.randomUUID(),
      name: newTaskName,
      apresentador: newApresentador,
      completed: false
    }

    setColumns(prevColumns => {
      const dia1Column = prevColumns['dia1'];
      const updatedItems = [...dia1Column.items, newItem];

      return {
        ...prevColumns,
        'dia1': {
          ...dia1Column,
          items: updatedItems
        }
      };
    });

    setNewTaskName("");
    setNewApresentador("");
  }

  function handleToggleComplete(id: string, columnId: string) {
    setColumns(prevColumns => {
      const column = prevColumns[columnId];
      const updatedItems = column.items.map(task => {
        if (task.id === id) {
          return { ...task, completed: !task.completed };
        }
        return task;
      });

      return {
        ...prevColumns,
        [columnId]: {
          ...column,
          items: updatedItems
        }
      };
    });
  }

  function onDragEnd(result: DropResult) {
    const { source, destination } = result;

    if (!destination) return;

    const sourceColId = source.droppableId;
    const destColId = destination.droppableId;

    if (sourceColId === destColId) {

      const column = columns[sourceColId];
      const copiedItems = [...column.items];
      const [removed] = copiedItems.splice(source.index, 1);
      copiedItems.splice(destination.index, 0, removed);

      setColumns({
        ...columns,
        [sourceColId]: {
          ...column,
          items: copiedItems
        }
      });
    } else {

      const sourceColumn = columns[sourceColId];
      const destColumn = columns[destColId];
      const sourceItems = [...sourceColumn.items];
      const destItems = [...destColumn.items];

      const [removed] = sourceItems.splice(source.index, 1);
      destItems.splice(destination.index, 0, removed);

      setColumns({
        ...columns,
        [sourceColId]: {
          ...sourceColumn,
          items: sourceItems
        },
        [destColId]: {
          ...destColumn,
          items: destItems
        }
      });
    }
  }

  return (
    <div className="w-full min-h-screen flex flex-col items-center px-4 py-16 bg-[#004AAD]">
      <img className='w-60 m-10' src="./public/Vector.png" alt="" />

      <form className="w-full max-w-2xl mb-4 flex gap-2" onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Nome da palestra..."
          className="flex-1 h-10 rounded-md px-2"
          value={newTaskName}
          onChange={(event) => setNewTaskName(event.target.value)}
        />
        <input
          type="text"
          placeholder="Nome do apresentador(a)..."
          className="flex-1 h-10 rounded-md px-2"
          value={newApresentador}
          onChange={(event) => setNewApresentador(event.target.value)}
        />
        <button
          type="submit"
          className="bg-slate-800 rounded-md px-4 text-white font-medium hover:bg-slate-900 transition-colors"
        >
          Adicionar
        </button>
      </form>

      <section className="w-full max-w-6xl mt-8">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex flex-col md:flex-row justify-between gap-6">
            {Object.entries(columns).map(([columnId, column]) => (
              <div key={columnId} className="flex-1 bg-zinc-100 p-3 rounded-md shadow-md">
                <h3 className="font-bold text-lg mb-3 text-center text-zinc-800">
                  {column.name}
                </h3>
                
                <Droppable droppableId={columnId} key={columnId}>
                  {(provided, snapshot) => (
                    <article
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[200px] rounded-md p-2 transition-colors ${snapshot.isDraggingOver ? 'bg-blue-100' : 'bg-zinc-100'}`}
                    >
                      {column.items.map((task, index) => (
                        <Task
                          key={task.id}
                          task={task}
                          index={index}
                          onToggleComplete={() => handleToggleComplete(task.id, columnId)}
                        />
                      ))}
                      {provided.placeholder}
                    </article>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      </section>
    </div>
  )
}

export default App;