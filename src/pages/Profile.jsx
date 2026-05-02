import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'

function Profile() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    avatar_url: 'https://via.placeholder.com/150',
    focus_minutes: 0
  });
  const [doneCount, setDoneCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('theme') === 'dark');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfileData();
    // Apply theme on load
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    
    // 1. Fetch Profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', 1)
      .single();

    // 2. Fetch Done Tasks Count
    const { count, error: countError } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('completed', true);

    if (profileData) setProfile(profileData);
    if (!countError) setDoneCount(count || 0);
    
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        name: profile.name,
        email: profile.email,
        avatar_url: profile.avatar_url
      })
      .eq('id', 1);

    if (error) {
      alert('Error saving changes');
    } else {
      alert('Profile updated successfully!');
    }
    setSaving(false);
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile({ ...profile, avatar_url: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-margin-mobile md:px-lg py-lg md:py-xl grid grid-cols-1 md:grid-cols-12 gap-lg md:gap-xl w-full">
      {/* Profile Sidebar */}
      <section className="md:col-span-4 flex flex-col gap-lg">
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-lg flex flex-col items-center text-center border border-outline-variant/30">
          <div className="relative mb-md group">
            <img 
              src={profile.avatar_url} 
              alt={profile.name} 
              className="w-28 h-28 rounded-full object-cover border-4 border-white dark:border-surface-container-highest shadow-md group-hover:scale-105 transition-transform duration-300"
            />
            <input type="file" ref={fileInputRef} onChange={handlePhotoChange} className="hidden" accept="image/*" />
            <button 
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-1 right-1 bg-primary text-on-primary p-2 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">photo_camera</span>
            </button>
          </div>
          <h2 className="text-2xl font-bold text-on-surface mb-1">{profile.name || 'User'}</h2>
          <p className="text-on-surface-variant mb-4">{profile.email || 'Email'}</p>
          <span className="bg-primary-container text-on-primary-container px-4 py-1.5 rounded-full text-label-medium font-bold shadow-sm">
            Pro Plan
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-md">
          <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-lg flex flex-col border border-outline-variant/30">
            <div className="flex items-center gap-sm mb-2 text-primary">
              <span className="material-symbols-outlined text-[20px]">task_alt</span>
              <span className="text-label-medium font-bold uppercase tracking-wider text-on-surface-variant">Done</span>
            </div>
            <span className="text-3xl font-bold text-on-surface">{doneCount}</span>
          </div>
          <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-lg flex flex-col border border-outline-variant/30">
            <div className="flex items-center gap-sm mb-2 text-tertiary">
              <span className="material-symbols-outlined text-[20px]">timer</span>
              <span className="text-label-medium font-bold uppercase tracking-wider text-on-surface-variant">Focus</span>
            </div>
            <span className="text-3xl font-bold text-on-surface">{Math.round((profile.focus_minutes || 0) / 60)}h</span>
            <span className="text-[11px] font-bold text-on-surface-variant mt-2">{(profile.focus_minutes || 0) % 60}m today</span>
          </div>
        </div>
      </section>

      {/* Settings Area */}
      <section className="md:col-span-8 flex flex-col gap-lg">
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden border border-outline-variant/30">
          <div className="p-lg border-b border-outline-variant/30 bg-surface/30">
            <h3 className="text-xl font-bold text-on-surface">Account Settings</h3>
          </div>
          <div className="p-lg flex flex-col gap-lg">
            <div className="flex flex-col gap-2">
              <label className="text-label-medium font-bold text-on-surface ml-1">Full Name</label>
              <input 
                className="w-full border border-outline-variant rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-all bg-surface/50" 
                type="text" 
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-label-medium font-bold text-on-surface ml-1">Email Address</label>
              <input 
                className="w-full border border-outline-variant rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-all bg-surface/50" 
                type="email" 
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div className="flex justify-end mt-2">
              <button 
                onClick={handleSave}
                disabled={saving}
                className="bg-primary text-on-primary px-8 py-3 rounded-xl text-label-medium font-bold hover:shadow-lg active:scale-95 transition-all disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden border border-outline-variant/30">
          <div className="p-lg border-b border-outline-variant/30 bg-surface/30">
            <h3 className="text-xl font-bold text-on-surface">Preferences</h3>
          </div>
          <div className="p-lg flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-on-surface">Push Notifications</h4>
                <p className="text-sm text-on-surface-variant">Receive alerts for upcoming tasks.</p>
              </div>
              <Switch checked={pushEnabled} onChange={setPushEnabled} />
            </div>
            <div className="h-px bg-outline-variant/20 w-full"></div>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-on-surface">Dark Mode</h4>
                <p className="text-sm text-on-surface-variant">Switch to a darker aesthetic.</p>
              </div>
              <Switch checked={darkMode} onChange={toggleDarkMode} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Switch({ checked, onChange }) {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
      <div className="w-12 h-7 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
    </label>
  );
}

export default Profile;


