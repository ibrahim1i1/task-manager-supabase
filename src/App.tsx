import { useState, useEffect } from 'react'
import { supabase } from './utils/supabase'

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

export default function App() {


  const [todos, setTodos] = useState<Todo[]>([])

  useEffect(() => {
    async function getTodos() {
      const { data, error } = await supabase.from('todos').select('*');
      if (error) console.error('Error:', error);
      else if (data) setTodos(data);
    }

    getTodos()
  }, [])

  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  )
}