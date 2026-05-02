import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('Month');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const currentMonthName = monthNames[currentDate.getMonth()];
  const currentYear = currentDate.getFullYear();

  useEffect(() => {
    fetchTasks();
  }, [currentDate]);

  const fetchTasks = async () => {
    setLoading(true);
    // Get start and end of the month for fetching
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .gte('raw_date', firstDay.toISOString().split('T')[0])
      .lte('raw_date', lastDay.toISOString().split('T')[0]);

    if (error) {
      console.error('Error fetching tasks for calendar:', error);
    } else {
      setTasks(data || []);
    }
    setLoading(false);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Generate days for the calendar grid
  const generateDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Padding from previous month
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      days.push({
        day: daysInPrevMonth - i,
        current: false,
        monthOffset: -1
      });
    }

    // Days of current month
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const isToday = today.getTime() === new Date(year, month, i).getTime();
      
      // Filter tasks for this specific day
      const dayTasks = tasks.filter(t => t.raw_date === dateStr);

      days.push({
        day: i,
        current: true,
        today: isToday,
        monthOffset: 0,
        events: dayTasks.map(t => ({
          title: t.text,
          type: t.priority === 'high' ? 'primary' : t.priority === 'low' ? 'tertiary' : 'secondary',
          completed: t.completed
        }))
      });
    }

    // Padding for next month to fill 6 rows (42 cells)
    const remainingCells = 42 - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      days.push({
        day: i,
        current: false,
        monthOffset: 1
      });
    }

    return days;
  };

  const days = generateDays();

  return (
    <main className="flex-grow pt-4 md:pt-8 px-margin-mobile md:px-lg py-xl max-w-7xl mx-auto w-full flex flex-col">
      {/* Header & Controls */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-lg gap-md">
        <div className="flex items-center space-x-md">
          <div className="flex items-center gap-2">
            <select 
              value={currentDate.getMonth()} 
              onChange={(e) => setCurrentDate(new Date(currentDate.getFullYear(), parseInt(e.target.value), 1))}
              className="bg-transparent font-app-title text-app-title text-on-background border-none focus:ring-0 cursor-pointer hover:text-primary transition-colors pr-8"
            >
              {monthNames.map((name, index) => (
                <option key={name} value={index} className="bg-surface-container-highest text-on-surface">{name}</option>
              ))}
            </select>
            <select 
              value={currentDate.getFullYear()} 
              onChange={(e) => setCurrentDate(new Date(parseInt(e.target.value), currentDate.getMonth(), 1))}
              className="bg-transparent font-app-title text-app-title text-on-background border-none focus:ring-0 cursor-pointer hover:text-primary transition-colors pr-8"
            >
              {[2024, 2025, 2026, 2027, 2028].map(year => (
                <option key={year} value={year} className="bg-surface-container-highest text-on-surface">{year}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center space-x-sm self-end sm:self-auto">
          <button 
            onClick={prevMonth}
            className="p-sm rounded-md border border-outline-variant text-on-surface-variant hover:bg-surface-container hover:text-on-background transition-colors flex items-center justify-center shadow-sm bg-surface-container-lowest"
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <button 
            onClick={goToToday}
            className="px-md py-sm rounded-md border border-outline-variant text-on-surface-variant hover:bg-surface-container hover:text-on-background transition-colors font-label-medium text-label-medium shadow-sm bg-surface-container-lowest"
          >
            Today
          </button>
          <button 
            onClick={nextMonth}
            className="p-sm rounded-md border border-outline-variant text-on-surface-variant hover:bg-surface-container hover:text-on-background transition-colors flex items-center justify-center shadow-sm bg-surface-container-lowest"
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </header>

      {/* Calendar Grid Container */}
      <div className="flex-grow flex flex-col bg-surface-container-lowest rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-surface-container-highest overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center backdrop-blur-[1px]">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        )}

        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-surface-container-highest bg-surface py-sm">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center font-label-medium text-label-medium text-on-surface-variant uppercase tracking-wider">{day}</div>
          ))}
        </div>
        
        {/* Calendar Grid */}
        <div className="flex-grow grid grid-cols-7 grid-rows-6 bg-surface-container-highest gap-px">
          {days.map((d, i) => (
            <div 
              key={i} 
              className={`p-sm flex flex-col min-h-[100px] md:min-h-[120px] transition-colors ${
                d.current ? 'bg-surface-container-lowest hover:bg-surface-container-low cursor-pointer group' : 'bg-surface-container-low/30'
              } ${d.today ? 'bg-primary-container/10 relative' : ''}`}
            >
              <div className={`text-right font-body text-body ${
                !d.current ? 'text-outline opacity-40' : d.today ? 'text-primary font-bold' : 'text-on-background'
              }`}>
                <span className={d.today ? 'bg-primary text-on-primary w-7 h-7 inline-flex items-center justify-center rounded-full shadow-sm' : ''}>
                  {d.day}
                </span>
              </div>
              
              <div className="mt-sm space-y-xs overflow-hidden">
                {d.events?.map((e, ei) => (
                  <div 
                    key={ei} 
                    className={`px-xs py-1 rounded-[2px] font-label-medium text-[10px] truncate border-l-2 ${
                      e.completed ? 'opacity-50 grayscale line-through' : ''
                    } ${
                      e.type === 'secondary' ? 'bg-secondary-container/30 border-secondary text-on-secondary-container' :
                      e.type === 'primary' ? 'bg-primary-container/20 border-primary text-primary' :
                      e.type === 'tertiary' ? 'bg-tertiary-container/20 border-tertiary text-tertiary' :
                      'bg-surface-container border-outline text-on-surface-variant'
                    }`}
                  >
                    {e.title}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default Calendar;

