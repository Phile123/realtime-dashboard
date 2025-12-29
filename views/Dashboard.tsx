
import React, { useMemo } from 'react';
import { ProjectData, User, ActivityLog } from '../types.ts';
import { BoltIcon, CalendarIcon } from '../components/Icons.tsx';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardProps {
  data: ProjectData;
  logs: ActivityLog[];
  onUpdate: (newData: Partial<ProjectData>, log?: string) => void;
  user: User;
}

export default function Dashboard({ data, logs, user }: DashboardProps) {
  const stats = useMemo(() => {
    const totalBudget = data.bom.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const totalTasks = data.tasks.length;
    const avgProgress = Math.round(data.tasks.reduce((sum, t) => sum + t.progress, 0) / (totalTasks || 1));
    const openIssues = data.logs.filter(l => l.status !== 'Resolved').length;
    const lateTasks = data.tasks.filter(t => t.status === 'Late');

    return { totalBudget, totalTasks, avgProgress, openIssues, lateTasks };
  }, [data]);

  const chartData = [
    { name: 'Hoàn thành', value: stats.avgProgress },
    { name: 'Còn lại', value: 100 - stats.avgProgress },
  ];
  const COLORS = ['#2563eb', '#f1f5f9'];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Hero Card */}
      <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-black text-slate-800 leading-[1.1] mb-6 tracking-tight">{data.info.title}</h1>
            <div className="flex flex-wrap gap-4">
              <span className="bg-slate-50 border border-slate-100 px-5 py-2.5 rounded-2xl text-xs font-black text-slate-600 uppercase tracking-wider">GVHD: {data.info.supervisor}</span>
              <span className="bg-slate-50 border border-slate-100 px-5 py-2.5 rounded-2xl text-xs font-black text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <CalendarIcon /> Hạn cuối: {data.info.deadline}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Progress Chart */}
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 flex flex-col items-center">
          <h3 className="w-full font-black text-slate-800 uppercase text-xs tracking-widest mb-10 text-center">Tiến độ tổng thể</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" innerRadius={75} outerRadius={105} paddingAngle={12} dataKey="value" cornerRadius={10}>
                  {chartData.map((e, idx) => <Cell key={`c-${idx}`} fill={COLORS[idx]} stroke="none" />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center mt-6">
            <span className="text-4xl font-black text-blue-600">{stats.avgProgress}%</span>
            <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">Dự án hoàn tất</p>
          </div>
        </div>

        {/* Realtime Activity Log */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-100 flex flex-col h-[520px] shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Nhật ký hoạt động</h3>
            <div className="flex items-center gap-2">
              <span className="bg-green-100 text-green-600 px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase">Cloud Sync Active</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-3">
            {logs.map((log) => {
              const isAdmin = log.role === 'admin';
              return (
                <div 
                  key={log.id} 
                  className={`flex gap-5 items-start p-5 rounded-[1.8rem] border transition-all animate-in slide-in-from-right-4 duration-500 ${
                    isAdmin 
                      ? 'bg-amber-50/50 border-amber-100' 
                      : 'bg-blue-50/30 border-blue-100'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm text-white shrink-0 shadow-lg ${
                    isAdmin ? 'bg-amber-500 shadow-amber-100' : 'bg-blue-600 shadow-blue-100'
                  }`}>
                    {isAdmin ? '🛡️' : '🎓'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <p className={`font-black text-sm ${isAdmin ? 'text-amber-900' : 'text-slate-800'}`}>
                          {log.actor}
                        </p>
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-lg ${
                          isAdmin ? 'bg-amber-200 text-amber-700' : 'bg-blue-200 text-blue-700'
                        }`}>
                          {isAdmin ? 'Admin' : 'Student'}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">
                        {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className={`text-xs font-bold mt-2 ${isAdmin ? 'text-amber-800' : 'text-slate-500'}`}>
                      {log.action}
                    </p>
                  </div>
                </div>
              );
            })}
            {logs.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
                <BoltIcon />
                <p className="text-[10px] font-black uppercase mt-4 tracking-[0.2em]">Hệ thống đang chờ dữ liệu</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}