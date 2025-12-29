
import React, { useState, useEffect, useCallback } from 'react';
import { ProjectData, ViewType, User, ActivityLog } from './types.ts';
import { DEFAULT_DATA, USERS as INITIAL_USERS, AUTH_MAP } from './constants.ts';
import { 
  BoltIcon, DashboardIcon, CalendarIcon, ShoppingCartIcon, 
  BugIcon, HandshakeIcon, MagicIcon 
} from './components/Icons.tsx';
import Dashboard from './views/Dashboard.tsx';
import Planning from './views/Planning.tsx';
import BOMView from './views/BOMView.tsx';
import Logs from './views/Logs.tsx';
import Meetings from './views/Meetings.tsx';
import AdminSettings from './views/AdminSettings.tsx';
import PracticeLog from './views/PracticeLog.tsx';
import { databaseService, RealtimeStatus } from './services/databaseService.ts';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('auth_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Khởi tạo systemUsers với dữ liệu mặc định kèm mật khẩu từ AUTH_MAP
  const [systemUsers, setSystemUsers] = useState<User[]>(() => 
    INITIAL_USERS.map(u => ({ ...u, password: AUTH_MAP[u.username] || '123' }))
  );

  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [projectData, setProjectData] = useState<ProjectData>(DEFAULT_DATA);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>('CONNECTING');

  useEffect(() => {
    const initApp = async () => {
      try {
        const [users, data, logs] = await Promise.all([
          databaseService.getUsers(),
          databaseService.getProjectData(),
          databaseService.getActivityLogs()
        ]);

        // Chỉ cập nhật nếu dữ liệu từ database/localStorage thực sự có người dùng
        if (users && users.length > 0) {
          setSystemUsers(users);
        }
        if (data) setProjectData(data);
        if (logs) setActivityLogs(logs);

        setIsLoading(false);
      } catch (err) {
        console.error("Initialization failed:", err);
        setIsLoading(false);
      }
    };
    initApp();
  }, []);

  useEffect(() => {
    const projectChannel = databaseService.subscribeToChanges(
      (updatedData) => setProjectData(updatedData),
      (status) => setRealtimeStatus(status)
    );

    const logChannel = databaseService.subscribeToActivityLogs(
      (newLog) => setActivityLogs(prev => [newLog, ...prev])
    );

    return () => {
      projectChannel.unsubscribe();
      logChannel.unsubscribe();
    };
  }, []);

  const updateGlobalData = useCallback(async (newData: Partial<ProjectData>, logMsg?: string) => {
    const updated = { ...projectData, ...newData };
    setProjectData(updated);
    
    // Lưu với metadata người dùng
    await databaseService.saveProjectData(updated, currentUser?.name, currentUser?.role);
    
    // Ghi log bổ sung nếu có thông điệp cụ thể
    if (logMsg && currentUser) {
      await databaseService.logActivity(currentUser.name, logMsg, currentUser.role);
    }
  }, [projectData, currentUser]);

  const [loginForm, setLoginForm] = useState({ user: '', pass: '' });
  const [loginError, setLoginError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Tìm kiếm trong danh sách systemUsers (đã bao gồm các tài khoản mặc định)
    const user = systemUsers.find(u => u.username === loginForm.user && u.password === loginForm.pass);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('auth_user', JSON.stringify(user));
      setLoginError('');
    } else {
      setLoginError('Sai tài khoản hoặc mật khẩu');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('auth_user');
    location.reload();
  };

  const renderActiveView = () => {
    if (!currentUser) return null;
    switch (currentView) {
      case 'dashboard': return <Dashboard data={projectData} logs={activityLogs} onUpdate={updateGlobalData} user={currentUser} />;
      case 'planning': return <Planning tasks={projectData.tasks} users={systemUsers} onUpdate={(tasks) => updateGlobalData({tasks}, "Cập nhật tiến độ công việc")} user={currentUser} />;
      case 'bom': return <BOMView items={projectData.bom} onUpdate={(bom) => updateGlobalData({bom}, "Điều chỉnh danh mục vật tư")} user={currentUser} />;
      case 'logs': return <Logs logs={projectData.logs} onUpdate={(logs) => updateGlobalData({logs}, "Cập nhật nhật ký sự cố")} user={currentUser} />;
      case 'meetings': return <Meetings meetings={projectData.meetings} user={currentUser} onUpdate={(meetings) => updateGlobalData({meetings}, "Ghi nhận biên bản họp mới")} />;
      case 'practice': return <PracticeLog products={projectData.practice} onUpdate={(practice) => updateGlobalData({practice}, "Cập nhật thực hành sản phẩm")} user={currentUser} />;
      case 'admin-settings': return <AdminSettings users={systemUsers} onUpdate={(users) => { setSystemUsers(users); databaseService.saveUsers(users); }} />;
      default: return <Dashboard data={projectData} logs={activityLogs} onUpdate={updateGlobalData} user={currentUser} />;
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="text-white text-center">
        <div className="bg-blue-600 p-4 rounded-3xl text-white mb-4 inline-block animate-bounce"><BoltIcon /></div>
        <p className="text-xs font-black uppercase tracking-[0.3em] animate-pulse">Syncing with Cloud...</p>
      </div>
    </div>
  );

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="bg-blue-600 p-4 rounded-3xl text-white mb-4 shadow-2xl shadow-blue-200"><BoltIcon /></div>
            <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">IEP System</h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">Hệ Thống Quản Lý Đồ Án</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 font-bold" placeholder="Username" value={loginForm.user} onChange={e => setLoginForm(p => ({...p, user: e.target.value}))} />
            <input type="password" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 font-bold" placeholder="Password" value={loginForm.pass} onChange={e => setLoginForm(p => ({...p, pass: e.target.value}))} />
            {loginError && <p className="text-xs text-red-500 font-bold text-center bg-red-50 py-2 rounded-xl border border-red-100">{loginError}</p>}
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-[1.5rem] shadow-xl shadow-blue-100 transition-all uppercase tracking-widest text-sm">Vào Hệ Thống</button>
          </form>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon />, roles: ['admin', 'user'] },
    { id: 'planning', label: 'Tiến Độ (WBS)', icon: <CalendarIcon />, roles: ['admin', 'user'] },
    { id: 'practice', label: 'Thực Hành & Ảnh', icon: <MagicIcon />, roles: ['admin', 'user'] },
    { id: 'bom', label: 'Vật Tư (BOM)', icon: <ShoppingCartIcon />, roles: ['admin', 'user'] },
    { id: 'logs', label: 'Sự Cố (Logs)', icon: <BugIcon />, roles: ['admin', 'user'] },
    { id: 'meetings', label: 'Biên Bản Họp', icon: <HandshakeIcon />, roles: ['admin'] },
    { id: 'admin-settings', label: 'Tài Khoản', icon: <BoltIcon />, roles: ['admin'] },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-inter">
      <aside className="w-72 bg-white border-r border-slate-200 hidden lg:flex flex-col shadow-sm">
        <div className="p-10 border-b border-slate-50">
          <div className="flex items-center gap-3 text-blue-600 font-black text-2xl tracking-tighter">
            <BoltIcon /><span>IEP SYSTEM</span>
          </div>
          <div className="mt-4 flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-2xl border border-slate-100">
            <span className={`w-2.5 h-2.5 rounded-full shadow-sm ${realtimeStatus === 'LIVE' ? 'bg-green-500 animate-pulse' : realtimeStatus === 'CONNECTING' ? 'bg-amber-500' : 'bg-red-500'}`}></span>
            <span className={`text-[9px] font-black uppercase tracking-widest ${realtimeStatus === 'LIVE' ? 'text-green-600' : realtimeStatus === 'CONNECTING' ? 'text-amber-600' : 'text-red-600'}`}>
              {realtimeStatus === 'LIVE' ? 'Cloud Live Syncing' : realtimeStatus === 'CONNECTING' ? 'Connecting...' : 'Sync Error'}
            </span>
          </div>
        </div>
        <nav className="flex-1 py-6 px-6 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.filter(i => i.roles.includes(currentUser.role)).map(item => (
            <button key={item.id} onClick={() => setCurrentView(item.id as ViewType)} className={`w-full flex items-center gap-4 px-5 py-4 rounded-[1.2rem] text-sm font-black transition-all ${currentView === item.id ? 'bg-blue-600 text-white shadow-2xl shadow-blue-100 translate-x-2' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
              <span className={currentView === item.id ? 'text-white' : 'text-slate-400'}>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <div className="p-6">
          <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-xs ${currentUser.role === 'admin' ? 'bg-amber-500' : 'bg-blue-600'}`}>{currentUser.username.substring(0,2).toUpperCase()}</div>
              <div className="overflow-hidden"><p className="text-xs font-black text-slate-800 truncate">{currentUser.name}</p></div>
            </div>
            <button onClick={handleLogout} className="w-full text-[10px] text-red-500 hover:bg-red-50 font-black py-3 rounded-xl border border-red-100 uppercase tracking-widest">Đăng xuất</button>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6 lg:p-12 custom-scrollbar">
        <div className="max-w-6xl mx-auto">{renderActiveView()}</div>
      </main>
    </div>
  );
};

export default App;
