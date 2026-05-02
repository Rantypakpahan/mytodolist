import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { supabase } from './lib/supabaseClient'
import Tasks from './pages/Tasks'
import Calendar from './pages/Calendar'
import Focus from './pages/Focus'
import Profile from './pages/Profile'

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col pt-16">
        <Header />
        
        <Routes>
          <Route path="/" element={<Tasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/focus" element={<Focus />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>

        <BottomNav />
      </div>
    </Router>
  )
}

function Header() {
  const location = useLocation();
  const [avatarUrl, setAvatarUrl] = useState('https://via.placeholder.com/150');

  useEffect(() => {
    fetchAvatar();
  }, []);

  const fetchAvatar = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('avatar_url')
      .eq('id', 1)
      .single();
    
    if (data?.avatar_url) {
      setAvatarUrl(data.avatar_url);
    }
  };
  
  return (
    <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-8 h-16 glass border-b border-outline-variant shadow-sm transition-colors duration-200 ease-in-out">
      <div className="flex items-center gap-4">
        <Link to="/" className="text-xl font-bold tracking-tight text-primary">MyToDo</Link>
      </div>

      <nav className="hidden md:flex gap-6 items-center">
        <NavItem to="/" icon="checklist" active={location.pathname === '/'}>Tasks</NavItem>
        <NavItem to="/calendar" icon="event" active={location.pathname === '/calendar'}>Calendar</NavItem>
        <NavItem to="/focus" icon="timer" active={location.pathname === '/focus'}>Focus</NavItem>
        <NavItem to="/profile" icon="person" active={location.pathname === '/profile'}>Profile</NavItem>
      </nav>

      <div className="flex items-center gap-2">
        <IconButton icon="notifications" />
        <Link to="/profile" className="w-8 h-8 rounded-full bg-surface-container-highest overflow-hidden border border-outline-variant ml-2 hover:opacity-80 transition-opacity">
          <img src={avatarUrl} alt="User" className="w-full h-full object-cover" />
        </Link>
      </div>
    </header>
  );
}

function BottomNav() {
  const location = useLocation();
  
  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-3 glass shadow-[0_-2px_10px_rgba(0,0,0,0.05)] border-t border-outline-variant">
      <MobileNavItem to="/" icon="checklist" active={location.pathname === '/'}>Tasks</MobileNavItem>
      <MobileNavItem to="/calendar" icon="event" active={location.pathname === '/calendar'}>Calendar</MobileNavItem>
      <MobileNavItem to="/focus" icon="timer" active={location.pathname === '/focus'}>Focus</MobileNavItem>
      <MobileNavItem to="/profile" icon="person" active={location.pathname === '/profile'}>Profile</MobileNavItem>
    </nav>
  );
}

function NavItem({ children, icon, active, to }) {
  return (
    <Link 
      to={to}
      className={`${active ? 'text-primary border-primary' : 'text-on-surface-variant border-transparent'} hover:text-primary transition-colors duration-200 flex items-center gap-2 border-b-2 py-4 font-bold`} 
    >
      <span className="material-symbols-outlined text-[18px]">{icon}</span>
      {children}
    </Link>
  )
}

function MobileNavItem({ children, icon, active, to }) {
  return (
    <Link to={to} className={`flex flex-col items-center justify-center ${active ? 'text-primary bg-primary-container/30 rounded-xl px-3 py-1' : 'text-on-surface-variant px-3 py-1'} active:scale-95 transition-all duration-150`}>
      <span className="material-symbols-outlined" style={{ fontVariationSettings: ` 'FILL' ${active ? 1 : 0}` }}>{icon}</span>
      <span className="font-inter text-[11px] font-medium mt-1">{children}</span>
    </Link>
  )
}

function IconButton({ icon, title }) {
  return (
    <button className="text-on-surface-variant hover:text-primary hover:bg-primary-container/20 transition-colors flex items-center justify-center p-sm rounded-full" title={title}>
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
    </button>
  )
}

export default App
