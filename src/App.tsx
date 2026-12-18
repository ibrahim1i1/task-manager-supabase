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
    .insert([{title, completed: false}])
    .select();

    if (error) {
      console.error('Error adding todo:', error)
    } else if (data) {
      setTodos((prev) => [...prev, data[0]]);
      setTitle('');
    }
    setIsAdding(false);
  }


  return (
    <div>
      <input type="text"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      placeholder='Add a new task...'
      />

      <button onClick={handleAdd}>
        {isAdding ? 'Adding' : 'Add'}
      </button>
      {todos.map((todo) => (
        <div key={todo.id}>
          <h2>{todo.title}</h2>

        </div>
      ))}
    </div>
  )
}