import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [inputValue, setInputValue] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPriority, setSelectedPriority] = useState('medium');
  const [selectedCategory, setSelectedCategory] = useState('General');
  const [openDropdown, setOpenDropdown] = useState(null);

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching tasks:', error);
    } else {
      setTasks(data || []);
    }
    setLoading(false);
  };

  const addTask = async () => {
    if (inputValue.trim()) {
      const today = new Date().toISOString().split('T')[0];
      const isToday = selectedDate === today;
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const isTomorrow = selectedDate === tomorrow.toISOString().split('T')[0];

      const displayDate = isToday ? 'Today' : (isTomorrow ? 'Tomorrow' : selectedDate);

      const newTask = {
        text: inputValue,
        completed: false,
        priority: selectedPriority,
        category: selectedCategory,
        date: displayDate,
        raw_date: selectedDate,
      };

      const { data, error } = await supabase
        .from('tasks')
        .insert([newTask])
        .select();

      if (error) {
        console.error('Error adding task:', error);
      } else if (data) {
        setTasks([data[0], ...tasks]);
        setInputValue('');
        setSelectedDate(today);
        setSelectedPriority('medium');
        setSelectedCategory('General');
      }
    }
  };

  const toggleTask = async (id, currentStatus) => {
    const { error } = await supabase
      .from('tasks')
      .update({ completed: !currentStatus })
      .eq('id', id);

    if (error) {
      console.error('Error toggling task:', error);
    } else {
      setTasks(tasks.map(task => 
        task.id === id ? { ...task, completed: !currentStatus } : task
      ));
    }
  };

  const completedCount = tasks.filter(t => t.completed).length;

  const filteredTasks = tasks.filter(task => {
    const today = new Date().toISOString().split('T')[0];
    if (filter === 'Today') return task.raw_date === today || task.date.includes('Today');
    if (filter === 'Upcoming') {
      return (task.raw_date && task.raw_date > today) || task.date.includes('Tomorrow');
    }
    return true;
  });

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <main className="flex-grow flex flex-col items-center w-full pb-24 md:pb-12 pt-lg px-margin-mobile md:px-8">
      <div className="w-full max-w-[800px] flex flex-col gap-xl">
        
        {/* Input Area */}
        <section className="bg-surface-container-lowest rounded-2xl shadow-sm p-lg flex flex-col gap-md border border-outline-variant hover:border-primary/30 hover:shadow-md transition-all duration-300">
          <input 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            className="w-full bg-transparent border-none focus:ring-0 text-app-title font-app-title text-on-surface placeholder-outline-variant focus:outline-none px-0 py-sm" 
            placeholder="What needs to be done?" 
            type="text"
          />
          <div className="flex justify-between items-center mt-sm pt-sm border-t border-outline-variant/30">
            <div className="flex gap-sm">
              <div className="relative group">
                <input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />
                <IconButton icon="calendar_add_on" title="Set Due Date" />
                {selectedDate !== new Date().toISOString().split('T')[0] && <Indicator />}
              </div>

              <div className="relative">
                <button onClick={() => setOpenDropdown(openDropdown === 'priority' ? null : 'priority')}>
                  <IconButton icon="flag" title="Set Priority" />
                  {selectedPriority !== 'medium' && <Indicator />}
                </button>
                {openDropdown === 'priority' && (
                  <div className="absolute top-full left-0 mt-2 w-32 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                    {['high', 'medium', 'low'].map(p => (
                      <button 
                        key={p}
                        onClick={() => { setSelectedPriority(p); setOpenDropdown(null); }}
                        className={`w-full text-left px-4 py-2 hover:bg-surface-container-low text-label-medium capitalize ${selectedPriority === p ? 'text-primary font-bold bg-primary-container/20' : 'text-on-surface-variant'}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button onClick={() => setOpenDropdown(openDropdown === 'category' ? null : 'category')}>
                  <IconButton icon="sell" title="Add Labels" />
                  {selectedCategory !== 'General' && <Indicator />}
                </button>
                {openDropdown === 'category' && (
                  <div className="absolute top-full left-0 mt-2 w-40 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                    {['Work', 'Personal', 'Shopping', 'Health', 'General'].map(c => (
                      <button 
                        key={c}
                        onClick={() => { setSelectedCategory(c); setOpenDropdown(null); }}
                        className={`w-full text-left px-4 py-2 hover:bg-surface-container-low text-label-medium ${selectedCategory === c ? 'text-primary font-bold bg-primary-container/20' : 'text-on-surface-variant'}`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button 
              onClick={addTask}
              className="bg-primary text-on-primary rounded-full px-xl py-sm font-label-medium text-label-medium hover:bg-primary-container hover:shadow-lg active:scale-95 transition-all duration-200"
            >
              Add Task
            </button>
          </div>
        </section>

        {/* Filter & Stats */}
        <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-md">
          <div className="flex gap-sm overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-hide">
            <FilterBtn active={filter === 'All'} onClick={() => setFilter('All')}>All Tasks</FilterBtn>
            <FilterBtn active={filter === 'Today'} onClick={() => setFilter('Today')}>Today</FilterBtn>
            <FilterBtn active={filter === 'Upcoming'} onClick={() => setFilter('Upcoming')}>Upcoming</FilterBtn>
          </div>
          <div className="text-on-surface-variant font-label-medium text-label-medium shrink-0 bg-surface-container-low px-sm py-1 rounded-full">
            {completedCount} of {tasks.length} completed
          </div>
        </section>

        {/* Task List */}
        <section className="flex flex-col gap-md">
          {filteredTasks.length > 0 ? (
            filteredTasks.map(task => (
              <TaskItem key={task.id} task={task} onToggle={() => toggleTask(task.id, task.completed)} />
            ))
          ) : (
            <div className="text-center py-20 text-on-surface-variant">
              <span className="material-symbols-outlined text-6xl mb-4 opacity-20">inventory_2</span>
              <p>No tasks found for this filter.</p>
            </div>
          )}
        </section>
      </div>
      
      {/* FAB */}
      <button className="fixed bottom-20 md:bottom-10 right-4 md:right-10 w-14 h-14 bg-primary text-on-primary rounded-full shadow-lg flex items-center justify-center hover:bg-primary-container hover:scale-110 active:scale-90 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-primary-fixed-dim z-40">
        <span className="material-symbols-outlined text-[28px]">add</span>
      </button>
    </main>
  );
}

// Sub-components
function IconButton({ icon, title }) {
  return (
    <div className="text-on-surface-variant hover:text-primary hover:bg-primary-container/20 transition-colors flex items-center justify-center p-sm rounded-full cursor-pointer" title={title}>
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
    </div>
  )
}

function FilterBtn({ children, active, onClick }) {
  return (
    <button onClick={onClick} className={`whitespace-nowrap px-md py-sm rounded-full font-label-medium text-label-medium transition-all ${active ? 'bg-primary-container text-on-primary-container shadow-sm' : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'}`}>
      {children}
    </button>
  )
}

function TaskItem({ task, onToggle }) {
  return (
    <article onClick={onToggle} className={`task-item bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md p-md flex items-start gap-md border relative overflow-hidden group cursor-pointer ${task.completed ? 'opacity-60 grayscale' : 'opacity-100'} ${task.overdue ? 'border-error-container' : 'border-outline-variant hover:border-primary-container'}`}>
      {task.overdue && !task.completed && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-error"></div>}
      <button className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded DEFAULT border-2 flex items-center justify-center transition-colors focus:outline-none ${task.completed ? 'bg-secondary border-none' : `border-outline hover:border-${task.overdue ? 'error' : 'primary'}`}`}>
        {task.completed && <span className="material-symbols-outlined text-[16px] text-white font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>}
      </button>
      <div className="flex-grow flex flex-col gap-xs min-w-0">
        <h3 className={`font-heading text-heading text-on-surface truncate transition-colors ${task.completed ? 'line-through' : `group-hover:text-${task.overdue ? 'error' : 'primary'}`}`}>{task.text}</h3>
        <div className="flex flex-wrap items-center gap-x-sm gap-y-xs text-label-medium font-label-medium mt-1">
          <span className={`flex items-center gap-xs ${task.overdue && !task.completed ? 'text-error' : 'text-on-surface-variant'}`}>
            <span className="material-symbols-outlined text-[16px]">{task.completed ? 'done_all' : 'calendar_today'}</span>
            {task.date}
          </span>
          {!task.completed && (
            <>
              <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
              {task.priority === 'high' && <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-medium">High Priority</span>}
              <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant">{task.category}</span>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function Indicator() {
  return (
    <span className="absolute -top-1 -right-1 flex h-4 w-4 pointer-events-none">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
      <span className="relative inline-flex rounded-full h-4 w-4 bg-primary text-[8px] text-white items-center justify-center font-bold">!</span>
    </span>
  )
}

export default Tasks;

