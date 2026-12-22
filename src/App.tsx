import { useState, useEffect } from 'react'
import { supabase } from './utils/supabase'
import type { Session } from '@supabase/supabase-js';
import Auth from './Auth';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState<string>('');
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);


  useEffect(() => {
    if (!session) {
      setTodos([]);
      return;
    }

    async function getTodos() {
      setLoading(true);
      const { data, error } = await supabase.from('todos').select('*');
      if (error) console.error('Error:', error);
      else if (data) setTodos(data);
      setLoading(false);
    }

    getTodos()
  }, [session])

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
    setTogglingId(id)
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
    setTogglingId(null);
  }

  async function handleDelete(id: number) {
    setDeletingId(id)
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting todo', error);
    } else {
      setTodos((prev) => prev.filter((todo) => todo.id !== id));
    }
    setDeletingId(null);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);


  if (authLoading) {
    return (
      <div className='bg-black min-h-screen text-white flex items-center justify-center'>
        <div className='w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin' />
      </div>
    );
  }

if (!session) {
    return <Auth />;
  }



  return (
    <div className='bg-black min-h-screen text-white flex justify-center px-4 py-12'>
      <div className='w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl'>
        {/* Header */}
        <div className='flex items-center justify-between mb-6'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight text-white'>
              Task Manager
            </h1>
            <p className='text-sm text-zinc-400 mt-1'>
              Powered by React, Typescript & Supabase
            </p>
          </div>
          <div className='flex justify-between items-center gap-2'>
            {!loading && (
              <span className='text-xs font-medium bg-zinc-800 text-zinc-300 px-3 py-1 rounded-full border border-zinc-700'>
                {todos.filter((t) => t.completed).length} / {todos.length} Done
              </span>
            )}
            <button
              onClick={() => supabase.auth.signOut()}
              className='text-xs font-medium text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 px-3 py-1 rounded-full transition cursor-pointer'
            >
              Sign Out
            </button>
          </div>
        </div>

        {/*Add form*/}
        <div className='flex gap-2 mb-6'>
          <input type="text"
            value={title}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            disabled={isAdding}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='Add a new task...'
            className='flex-1 bg-zinc-950 border  border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition disabled:opacity-50'
          />

          <button
            onClick={handleAdd}
            disabled={isAdding}
            className='inline-flex items-center justify-center gap-2 min-w-[80px] bg-emerald-600 disabled:bg-zinc-800 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition cursor-pointer disabled:cursor-not-allowed'
          >
            {isAdding ? (<div className='w-4 h-4 border-2 border-t-transparent rounded-full animate-spin text-white' />)
              : ('Add')}
          </button>
        </div>

        {/*task list*/}

        {loading ? (
          <div className='flex flex-col items-center py-12 gap-2 text-sm text-zinc-400'>
            <div className='w-4 h-4 border-2 border-t-transparent rounded-full animate-spin text-white' />
            <p className='text-sm'>Loading tasks from Supabase...</p>
          </div>
        ) : todos.length === 0 ? (
          <div className='text-center py-12'>
            <p className='text-sm text-zinc-400'>
              No tasks yet. Add your first task above!
            </p>
          </div>
        ) : (
          <div className='space-y-2.5'>
            {todos.map((todo) => {
              const isToggling = togglingId === todo.id;
              const isDeleting = deletingId === todo.id;
              return (
                <div
                  className={`flex items-center justify-between gap-3 bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-3 transition hover:border-zinc-700 ${isDeleting ? 'opacity-50 pointer-events-none' : ''}`}
                  key={todo.id}>
                  <div className='flex items-center gap-3 flex-1 min-w-0'>
                    {isToggling ? (
                      <div className='w-4 h-4 border-2 border-t-transparent rounded-full animate-spin text-white' />
                    ) : (
                      <input type="checkbox"
                        disabled={isDeleting}
                        checked={todo.completed}
                        onChange={() => handleToggle(todo.id, todo.completed)}
                      />
                    )}
                    <h2 className={`truncate text-zinc-100 ${todo.completed ? 'line-through text-gray-400' : ''}`}>{todo.title}</h2>
                  </div>

                  <button
                    onClick={() => handleDelete(todo.id)}
                    className='inline-flex items-center justify-center gap-1.5 min-w-[74px] text-xs font-medium text-red-400 hover:text-white hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 px-2.5 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0'
                    disabled={isDeleting || isToggling}
                  >
                    {isDeleting ? (
                      <div className='w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin' />
                    ) : (
                      'Delete'
                    )}
                  </button>
                </div>
              )
            })}
          </div>

        )}

      </div>
    </div>
  )
}