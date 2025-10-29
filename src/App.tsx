import { useState, FormEvent, useEffect } from 'react';
import { Task } from './task';
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import { api } from './api';
import { FormPalestrante } from './components/FormPalestrante';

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



const initialColumns: Columns = {
  'dia1': {
    name: 'Dia 1',
    items: []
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
  const [palestrantes, setPalestrantes] = useState<any[]>([]);
  const [showPalestranteForm, setShowPalestranteForm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [palestrasData, palestrantesData] = await Promise.all([
        api.getPalestras(),
        api.getPalestrantes()
      ]);
      
      setPalestrantes(Array.isArray(palestrantesData) ? palestrantesData : []);
      
      const palestrasArray = Array.isArray(palestrasData) ? palestrasData : [];
      const palestrasFormatted = palestrasArray.map((p: any) => ({
        id: p.id.toString(),
        name: p.titulo,
        apresentador: p.palestrante?.nome || 'Palestrante não encontrado',
        completed: false
      }));
      
      setColumns(prev => ({
        ...prev,
        'dia1': {
          ...prev['dia1'],
          items: palestrasFormatted
        }
      }));
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setPalestrantes([]);
      setColumns(initialColumns);
    }
  }

  async function handleAddTask(event: FormEvent) {
    event.preventDefault();

    if (newTaskName === "" || newApresentador === "") return;

    try {
      const palestrante = palestrantes.find(p => p.nome === newApresentador);
      
      if (!palestrante) {
        alert('Palestrante não encontrado. Cadastre o palestrante primeiro.');
        return;
      }

      const novaPalestra = await api.createPalestra({
        titulo: newTaskName,
        palestranteId: palestrante.id,
        data: new Date().toISOString()
      });

      const newItem: TaskItem = {
        id: novaPalestra.id.toString(),
        name: newTaskName,
        apresentador: newApresentador,
        completed: false
      };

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
    } catch (error) {
      console.error('Erro ao adicionar palestra:', error);
    }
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

      <div className="w-full max-w-2xl mb-4 space-y-4">
        <button
          onClick={() => setShowPalestranteForm(!showPalestranteForm)}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          {showPalestranteForm ? 'Ocultar' : 'Cadastrar Palestrante'}
        </button>
        
        {showPalestranteForm && (
          <FormPalestrante onSuccess={() => {
            loadData();
            setShowPalestranteForm(false);
          }} />
        )}
        
        <form className="flex gap-2" onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Nome da palestra..."
          className="flex-1 h-10 rounded-md px-2"
          value={newTaskName}
          onChange={(event) => setNewTaskName(event.target.value)}
        />
        <select
          value={newApresentador}
          onChange={(event) => setNewApresentador(event.target.value)}
          className="flex-1 h-10 rounded-md px-2"
          required
        >
          <option value="">Selecione um palestrante</option>
          {palestrantes.map(p => (
            <option key={p.id} value={p.nome}>{p.nome}</option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-slate-800 rounded-md px-4 text-white font-medium hover:bg-slate-900 transition-colors"
        >
          Adicionar
        </button>
        </form>
      </div>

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