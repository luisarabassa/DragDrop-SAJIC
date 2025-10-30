import { useState, FormEvent, useEffect } from 'react';
import { Task } from './task';
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import { api } from './api';
import { FormPalestrante } from './components/FormPalestrante';
import original from 'react95/dist/themes/original';
import { ThemeProvider } from 'styled-components';
import {
  Window,
  WindowHeader,
  WindowContent,
  Button,
  TextField,
  Select,
  Frame
} from 'react95';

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
      
      const palestrasArray = Array.isArray(palestrantesData) ? palestrasData : [];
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

    if (newTaskName === "" || newApresentador === "") {
      alert("Por favor, preencha o nome da palestra e selecione um palestrante.");
      return;
    }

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

  const palestranteOptions = [
    { value: '', label: 'Selecione um palestrante' },
    ...palestrantes.map(p => ({
      value: p.nome,
      label: p.nome
    }))
  ];

  return (
    <ThemeProvider theme={original}>
      <div style={{ 
          padding: '7rem 1rem', 
          minHeight: '100vh', 
          fontFamily: 'MS Sans Serif, sans-serif',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2rem',
          backgroundColor: 'slategray'
      }}>

          <Window style={{ width: '100%', maxWidth: '640px' }}>
            <WindowHeader>SAJIC | 2025</WindowHeader>
            <WindowContent>
              <div style={{ marginBottom: '1rem' }}>
              <Button onClick={() => setShowPalestranteForm(!showPalestranteForm)}>
                {showPalestranteForm ? 'Ocultar Cadastro' : 'Cadastrar Palestrante'}
              </Button>
            </div>

            {showPalestranteForm && (
              <Frame variant='well' style={{ padding: '1rem', marginBottom: '1rem' }}>
                <FormPalestrante onSuccess={() => {
                  loadData();
                  setShowPalestranteForm(false);
                }} />
              </Frame>
            )}
            
            <Frame variant='well' style={{ padding: '1rem', width: '37rem' }}>
              <p style={{ marginBottom: '0.5rem' }}>Adicionar Nova Palestra:</p>
              <form onSubmit={handleAddTask} style={{ display: 'flex', gap: '8px' }}>
                <TextField
                  placeholder="Nome da palestra..."
                  value={newTaskName}
                  onChange={(event) => setNewTaskName(event.target.value)}
                  style={{ flex: 1 }}
                />
                
                <Select
                  options={palestranteOptions}
                  value={newApresentador}
                  onChange={(option) => setNewApresentador(option.value)}
                  style={{ flex: 1 }}
                  menuMaxHeight={150}
                />

                <Button type="submit" primary>Adicionar</Button>
              </form>
            </Frame>
            </WindowContent>
          </Window>

          <section style={{ width: '100%', maxWidth: '1280px' }}>
            <DragDropContext onDragEnd={onDragEnd}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: '16px', alignItems: 'stretch' }}>
                
                {Object.entries(columns).map(([columnId, column]) => (
                  <Window key={columnId} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <WindowHeader style={{ textAlign: 'center' }}>
                      <span>{column.name}</span>
                    </WindowHeader>
                    <WindowContent style={{ flex: 1 }}>
                      
                      <Droppable droppableId={columnId} key={columnId}>
                        {(provided, snapshot) => (
                          <Frame
                            variant='well'
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            style={{
                              minHeight: '200px',
                              padding: '8px',
                              backgroundColor: snapshot.isDraggingOver ? 'rgba(0,0,128,0.1)' : undefined,
                              width: '23.8rem',
                              height: '100%'
                            }}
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
                          </Frame>
                        )}
                      </Droppable>

                    </WindowContent>
                  </Window>
                ))}
              </div>
            </DragDropContext>
          </section>


      </div>

    </ThemeProvider>
  )
}

export default App;

