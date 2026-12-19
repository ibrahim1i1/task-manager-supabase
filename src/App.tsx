import { useState, useEffect } from 'react'
import { supabase } from './utils/supabase'

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

export default function App() {


  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState<string>('');
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [idLoading, setIdLoading] = useState<boolean>(false);

  useEffect(() => {
    async function getTodos() {
      const { data, error } = await supabase.from('todos').select('*');
      if (error) console.error('Error:', error);
      else if (data) setTodos(data);
    }

    getTodos()
  }, [])

  async function handleAdd() {
    if (title.trim() === '') return;
    setIsAdding(true);

    const { data, error } = await supabase
      .from('todos')
      .insert([{ title, completed: false }])
      .select();

    if (error) {
      console.error('Error adding todo:', error)
    } else if (data) {
      setTodos((prev) => [...prev, data[0]]);
      setTitle('');
    }
    setIsAdding(false);
  }

  async function handleToggle(id: number, currentCompleted: boolean) {
    const { data, error } = await supabase
      .from('todos')
      .update({ completed: !currentCompleted })
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error updating todo:', error);
    } else if (data) {
      setTodos((prev) =>
        prev.map((todo) => (todo.id === id ? data[0] : todo))
      );
    }
  }

  async function handleDelete(id: number) {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting todo', error);
    } else {
      setTodos((prev) => prev.filter((todo) => todo.id !== id));
    }
  }


  return (
    <div className='bg-black min-h-screen text-white'>
      <input type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder='Add a new task...'
      />

      <button onClick={handleAdd}>
        {isAdding ? 'Adding' : 'Add'}
      </button>
      {todos.map((todo) => (
        <div
          className='flex gap-2'
          key={todo.id}>
            
          <input type="checkbox"
            checked={todo.completed}
            onChange={() => handleToggle(todo.id, todo.completed)}
          />
          <h2 className={todo.completed ? 'line-through text-gray-400' : ''}>{todo.title}</h2>

          <button
          onClick={() => handleDelete(todo.id)}
           className={`cursor-pointer`}
           >
            Delete
          </button>
        </div>
      ))}
    </div>
  )
}