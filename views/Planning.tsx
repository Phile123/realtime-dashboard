
import React, { useState } from 'react';
import { Task, User } from '../types.ts';

interface PlanningProps {
  tasks: Task[];
  users: User[];
  onUpdate: (tasks: Task[]) => void;
  user: User;
}

export default function Planning({ tasks, users, onUpdate, user }: PlanningProps) {
  const isAdmin = user.role === 'admin';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState<Partial<Task>>({
    name: '',
    owner: users[0]?.username || '',
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
    progress: 0,
    phase: 'Thi công',
    status: 'Pending'
  });

  const updateTask = (id: string, field: keyof Task, val: string | number) => {
    onUpdate(tasks.map(t => {
      if (t.id === id) {
        const updated = { ...t, [field]: val };
        // Auto-update status based on progress
        if (field === 'progress') {
          const p = typeof val === 'string' ? parseInt(val) : val;
          if (p >= 100) updated.status = 'Done';
          else if (p > 0) updated.status = 'In Progress';
          else updated.status = 'Pending';
        }
        return updated;
      }
      return t;
    }));
  };

  const handleAddTask = () => {
    if (!newTask.name) return alert("Vui lòng nhập tên công việc!");
    
    const task: Task = {
      id: Date.now().toString(),
      name: newTask.name!,
      owner: newTask.owner || users[0]?.username || 'admin',
      start: newTask.start || '',
      end: newTask.end || '',
      progress: newTask.progress || 0,
      phase: newTask.phase || 'Thi công',
      status: 'Pending'
    };

    onUpdate([...tasks, task]);
    setIsModalOpen(false);
    setNewTask({
      name: '',
      owner: users[0]?.username || '',
      start: new Date().toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0],
      progress: 0,
      phase: 'Thi công',
      status: 'Pending'
    });
  };

  const deleteTask = (id: string) => {
    if (confirm("Xóa hạng mục này khỏi kế hoạch?")) {
      onUpdate(tasks.filter(t => t.id !== id));
    }
  };

  const getUserName = (username: string) => {
    const u = users.find(x => x.username === username);
    return u ? u.name : username;
  };

  return (
    <div className="animate-in slide-in-from-bottom-8 duration-700 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight">Kế hoạch công việc (WBS)</h2>
          <p className="text-sm text-slate-400 font-medium mt-1">Cấu trúc phân chia công việc chi tiết và theo dõi tiến độ thực tế.</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all"
          >
            + Thêm công việc
          </button>
        )}
      </div>

      {/* MOBILE VIEW: Cards */}
      <div className="md:hidden space-y-4">
        {tasks.map((task) => (
          <div key={task.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 space-y-4">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-black text-slate-800 text-base leading-snug whitespace-normal break-words">
                  {task.name}
                </p>
                <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-400 rounded-lg font-black uppercase mt-2 inline-block">
                  {task.phase}
                </span>
              </div>
              <span className={`shrink-0 px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider ${
                task.status === 'Done' ? 'bg-green-100 text-green-700' :
                task.status === 'Late' ? 'bg-red-100 text-red-600' :
                task.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'
              }`}>
                {task.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <div className="bg-slate-50 p-3 rounded-2xl">
                <p className="mb-1 opacity-60">Người phụ trách</p>
                <p className="text-slate-700">{getUserName(task.owner)}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl">
                <p className="mb-1 opacity-60">Hạn chót</p>
                <p className="text-slate-700">{task.end}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                <span>Tiến độ</span>
                <span className="text-blue-600 font-black">{task.progress}%</span>
              </div>
              <input 
                type="range"
                min="0"
                max="100"
                value={task.progress}
                onChange={(e) => updateTask(task.id, 'progress', parseInt(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {isAdmin && (
              <div className="flex justify-end pt-2 border-t border-slate-50 gap-4">
                <button 
                  onClick={() => deleteTask(task.id)}
                  className="text-red-500 font-black text-[10px] uppercase tracking-widest"
                >
                  Xóa hạng mục
                </button>
              </div>
            )}
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="bg-white p-12 rounded-[2.5rem] text-center text-slate-400 font-bold uppercase tracking-widest text-xs border border-dashed border-slate-200">
            Chưa có công việc trong kế hoạch
          </div>
        )}
      </div>

      {/* DESKTOP VIEW: Table */}
      <div className="hidden md:block bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left table-fixed">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <tr>
                <th className="px-10 py-5 w-[35%]">Hạng mục / Giai đoạn</th>
                <th className="px-6 py-5 w-[15%]">Người phụ trách</th>
                <th className="px-6 py-5 w-[12%]">Hạn chót</th>
                <th className="px-6 py-5 w-[20%]">Tiến độ</th>
                <th className="px-6 py-5 w-[10%] text-center">Trạng thái</th>
                {isAdmin && <th className="px-10 py-5 w-[8%] text-right"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tasks.map((task) => (
                <tr key={task.id} className="hover:bg-slate-50/50 group transition-all">
                  <td className="px-10 py-6">
                    {isAdmin ? (
                      <textarea 
                        rows={1}
                        value={task.name}
                        onChange={e => updateTask(task.id, 'name', e.target.value)}
                        className="font-bold text-slate-800 bg-transparent border-b border-transparent focus:border-blue-500 outline-none w-full resize-none whitespace-normal break-words leading-snug"
                      />
                    ) : (
                      <p className="font-bold text-slate-800 whitespace-normal break-words leading-snug">{task.name}</p>
                    )}
                    <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-400 rounded-lg font-black uppercase mt-1 inline-block">{task.phase}</span>
                  </td>
                  <td className="px-6 py-6">
                    {isAdmin ? (
                      <select 
                        value={task.owner}
                        onChange={e => updateTask(task.id, 'owner', e.target.value)}
                        className="text-[11px] font-black text-slate-600 px-3 py-2 bg-white rounded-xl border border-slate-100 outline-none focus:border-blue-500 w-full"
                      >
                        {users.map(u => (
                          <option key={u.username} value={u.username}>{u.name}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-[11px] font-black text-slate-600 px-3 py-1 bg-white rounded-xl border border-slate-100">
                        {getUserName(task.owner)}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-6">
                    {isAdmin ? (
                      <input 
                        type="date"
                        value={task.end}
                        onChange={e => updateTask(task.id, 'end', e.target.value)}
                        className="text-[11px] font-bold text-slate-500 outline-none bg-transparent w-full"
                      />
                    ) : (
                      <span className="text-[11px] font-bold text-slate-500">{task.end}</span>
                    )}
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <span>Completion</span>
                        <span className="text-blue-600 bg-blue-50 px-2 rounded-lg">{task.progress}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={task.progress}
                        onChange={(e) => updateTask(task.id, 'progress', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider ${
                      task.status === 'Done' ? 'bg-green-100 text-green-700' :
                      task.status === 'Late' ? 'bg-red-100 text-red-600' :
                      task.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'
                    }`}>
                      {task.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-10 py-6 text-right">
                      <button 
                        onClick={() => deleteTask(task.id)}
                        className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity font-black text-[10px] uppercase tracking-widest hover:underline"
                      >
                        Xóa
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="px-10 py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                    Kế hoạch công việc đang trống
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white w-full max-w-lg p-8 sm:p-10 rounded-[3rem] shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl font-black text-slate-800 mb-8 uppercase tracking-tight">Thêm hạng mục công việc</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Tên công việc</label>
                <textarea className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500 h-20" placeholder="Vd: Thiết kế tủ điện..." value={newTask.name} onChange={e => setNewTask(p => ({...p, name: e.target.value}))} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Giai đoạn</label>
                  <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" placeholder="Thi công" value={newTask.phase} onChange={e => setNewTask(p => ({...p, phase: e.target.value}))} />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">PIC (Người phụ trách)</label>
                  <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" value={newTask.owner} onChange={e => setNewTask(p => ({...p, owner: e.target.value}))}>
                    {users.map(u => (
                      <option key={u.username} value={u.username}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Ngày bắt đầu</label>
                  <input type="date" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold text-slate-500" value={newTask.start} onChange={e => setNewTask(p => ({...p, start: e.target.value}))} />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Hạn cuối</label>
                  <input type="date" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold text-slate-500" value={newTask.end} onChange={e => setNewTask(p => ({...p, end: e.target.value}))} />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-black text-slate-400 bg-slate-50 rounded-2xl uppercase tracking-widest text-[10px]">Hủy</button>
                <button onClick={handleAddTask} className="flex-1 py-4 font-black text-white bg-blue-600 rounded-2xl shadow-xl shadow-blue-100 uppercase tracking-widest text-[10px]">Xác nhận thêm</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
