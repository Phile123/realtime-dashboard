
import React, { useState } from 'react';
import { Issue, User } from '../types.ts';
import { BugIcon } from '../components/Icons.tsx';

interface LogsProps {
  logs: Issue[];
  onUpdate: (logs: Issue[]) => void;
  user?: User;
}

export default function Logs({ logs, onUpdate, user }: LogsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dropError, setDropError] = useState('');
  
  const [newIssue, setNewIssue] = useState<{
    issue: string;
    severity: 'low' | 'medium' | 'high';
    hypothesis: string;
  }>({ issue: '', severity: 'medium', hypothesis: '' });

  const COLUMNS: { key: Issue['status'], label: string, color: string }[] = [
    { key: 'Pending', label: 'Chờ xử lý', color: 'amber' },
    { key: 'In Progress', label: 'Đang xử lý', color: 'blue' },
    { key: 'Resolved', label: 'Đã hoàn thành', color: 'green' }
  ];

  const addTicket = () => {
    if (!newIssue.issue) return alert("Vui lòng mô tả sự cố");
    const ticket: Issue = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      issue: newIssue.issue,
      hypothesis: newIssue.hypothesis,
      severity: newIssue.severity,
      status: 'Pending',
      solution: '',
      lesson: ''
    };
    onUpdate([ticket, ...logs]);
    setIsModalOpen(false);
    setNewIssue({ issue: '', severity: 'medium', hypothesis: '' });
  };

  const onDragStart = (id: number) => {
    setDraggedId(id);
    setDropError('');
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDrop = (status: Issue['status']) => {
    if (draggedId === null) return;

    if (status === 'Resolved' && user?.role !== 'admin') {
      setDropError('Chỉ Nhóm Trưởng mới được xác nhận đã hoàn thành.');
      setDraggedId(null);
      setTimeout(() => setDropError(''), 3000);
      return;
    }

    onUpdate(logs.map(l => l.id === draggedId ? { ...l, status } : l));
    setDraggedId(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Quản Lý Sự Cố</h2>
          <p className="text-sm text-slate-400 font-medium mt-1">Ghi nhận và xử lý các vấn đề kỹ thuật phát sinh.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-red-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-red-700 transition-all shadow-xl shadow-red-100 uppercase text-xs tracking-widest"
        >
          <BugIcon /> Khai báo sự cố
        </button>
      </div>

      {dropError && (
        <div className="bg-red-50 border-2 border-red-100 text-red-600 p-4 rounded-2xl text-xs font-black uppercase tracking-widest text-center animate-bounce">
          {dropError}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 overflow-x-auto pb-8 custom-scrollbar">
        {COLUMNS.map(col => (
          <div 
            key={col.key} 
            className="flex-1 min-w-[320px] bg-slate-100/50 p-6 rounded-[2.5rem] border border-slate-100 flex flex-col gap-6 min-h-[500px] transition-colors"
            onDragOver={onDragOver}
            onDrop={() => onDrop(col.key)}
          >
            <div className="flex items-center justify-between px-2">
              <h3 className={`font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2 ${
                col.color === 'amber' ? 'text-amber-600' : col.color === 'blue' ? 'text-blue-600' : 'text-green-600'
              }`}>
                <span className={`w-2.5 h-2.5 rounded-full ${
                  col.color === 'amber' ? 'bg-amber-500' : col.color === 'blue' ? 'bg-blue-500' : 'bg-green-500'
                }`}></span>
                {col.label}
              </h3>
              <span className="bg-white border border-slate-200 px-3 py-1 rounded-xl text-[10px] font-black text-slate-400">
                {logs.filter(l => l.status === col.key).length}
              </span>
            </div>

            <div className="flex flex-col gap-4 flex-1">
              {logs.filter(l => l.status === col.key).map(log => (
                <div 
                  key={log.id} 
                  draggable 
                  onDragStart={() => onDragStart(log.id)}
                  className={`bg-white p-6 rounded-[2rem] shadow-sm border-2 transition-all cursor-grab active:cursor-grabbing hover:shadow-xl hover:shadow-slate-100 transform hover:-translate-y-1 ${
                    draggedId === log.id ? 'opacity-40 border-dashed border-blue-400' : 'border-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">ID #{log.id} • {log.date}</span>
                    <span className={`text-[9px] px-2.5 py-1 rounded-lg font-black uppercase ${
                      log.severity === 'high' ? 'bg-red-100 text-red-600' : 
                      log.severity === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {log.severity}
                    </span>
                  </div>
                  <h4 className="font-black text-slate-800 text-sm leading-relaxed mb-4">{log.issue}</h4>
                  {log.hypothesis && (
                    <div className="bg-slate-50 p-4 rounded-2xl text-[11px] text-slate-600">
                      <span className="font-black text-slate-400 uppercase text-[9px] block mb-1 tracking-widest">Giả thuyết</span> 
                      {log.hypothesis}
                    </div>
                  )}
                </div>
              ))}
              {logs.filter(l => l.status === col.key).length === 0 && (
                <div className="flex-1 border-2 border-dashed border-slate-200 rounded-[2rem] flex items-center justify-center text-[10px] font-black uppercase text-slate-300 tracking-widest p-10 text-center">
                  Trống
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white w-full max-w-lg p-10 rounded-[3rem] shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-800 mb-8 uppercase tracking-tight">Khai báo sự cố mới</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Mô tả chi tiết</label>
                <textarea value={newIssue.issue} onChange={e => setNewIssue(prev => ({ ...prev, issue: e.target.value }))} className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] p-5 text-sm font-bold text-slate-700 focus:border-blue-500 outline-none h-32" placeholder="Vd: Chập cuộn dây khởi động từ..." />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Giả thuyết nguyên nhân</label>
                <textarea value={newIssue.hypothesis} onChange={e => setNewIssue(prev => ({ ...prev, hypothesis: e.target.value }))} className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] p-5 text-sm font-bold text-slate-700 focus:border-blue-500 outline-none h-20" placeholder="Nhập suy đoán ban đầu của bạn..." />
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-5 text-xs font-black text-slate-400 bg-slate-50 rounded-2xl uppercase tracking-widest">Hủy</button>
                <button onClick={addTicket} className="flex-1 py-5 text-xs font-black text-white bg-red-600 rounded-2xl uppercase tracking-widest shadow-xl shadow-red-100">Đăng Ticket</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}