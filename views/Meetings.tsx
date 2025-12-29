
import React, { useState } from 'react';
import { Meeting, User } from '../types.ts';

interface MeetingsProps {
  meetings: Meeting[];
  user: User;
  onUpdate: (meetings: Meeting[]) => void;
}

export default function Meetings({ meetings, user, onUpdate }: MeetingsProps) {
  const isAdmin = user.role === 'admin';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMeet, setNewMeet] = useState({ week: '', date: '', content: '', feedback: '', deadline: '' });

  const addMeeting = () => {
    const meet: Meeting = {
      ...newMeet,
      id: Date.now().toString(),
      status: 'Done'
    };
    onUpdate([meet, ...meetings]);
    setIsModalOpen(false);
  };

  return (
    <div className="animate-in fade-in duration-700 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-800">NHẬT KÝ HỌP KỸ THUẬT</h2>
          <p className="text-sm text-slate-400 font-medium">Lưu trữ chỉ đạo từ GVHD và Nhóm trưởng.</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all"
          >
            + Ghi nhận buổi họp
          </button>
        )}
      </div>

      <div className="grid gap-6">
        {meetings.map((meet) => (
          <div key={meet.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 relative overflow-hidden group hover:border-blue-200 transition-all">
            <div className="w-24 shrink-0 flex flex-col items-center justify-center p-5 bg-slate-50 rounded-3xl border border-slate-100 group-hover:bg-blue-50 transition-colors">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{meet.week}</span>
              <span className="text-2xl font-black text-slate-800">{meet.date.split('-')[2] || '--'}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Tháng {meet.date.split('-')[1] || '--'}</span>
            </div>
            
            <div className="flex-1">
              <h3 className="text-xl font-black text-slate-800 mb-3">{meet.content}</h3>
              <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 mb-4 italic text-sm text-amber-900 relative">
                <span className="font-black text-[9px] uppercase block mb-2 text-amber-700 not-italic tracking-widest">Feedback & Chỉ đạo từ GVHD</span>
                "{meet.feedback}"
              </div>
              <div className="flex items-center gap-6">
                <span className="text-[10px] font-black uppercase text-red-500 bg-red-50 px-3 py-1 rounded-lg">Hạn chót sửa đổi: {meet.deadline}</span>
                <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 px-3 py-1 rounded-lg">Status: {meet.status}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white w-full max-w-xl p-10 rounded-[3rem] shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-black text-slate-800 mb-6 uppercase tracking-tight">Thêm nội dung họp</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Tuần (Vd: Tuần 5)" className="border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-blue-500" value={newMeet.week} onChange={e=>setNewMeet(p=>({...p, week:e.target.value}))}/>
                <input type="date" className="border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-blue-500 text-slate-500 font-bold" value={newMeet.date} onChange={e=>setNewMeet(p=>({...p, date:e.target.value}))}/>
              </div>
              <input placeholder="Nội dung chính..." className="w-full border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-blue-500" value={newMeet.content} onChange={e=>setNewMeet(p=>({...p, content:e.target.value}))}/>
              <textarea placeholder="Góp ý từ GVHD..." className="w-full border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-blue-500 h-24" value={newMeet.feedback} onChange={e=>setNewMeet(p=>({...p, feedback:e.target.value}))}/>
              <input type="date" className="w-full border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-blue-500 text-slate-500 font-bold" value={newMeet.deadline} onChange={e=>setNewMeet(p=>({...p, deadline:e.target.value}))}/>
              
              <div className="flex gap-4 pt-4">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-black text-slate-400 bg-slate-100 rounded-2xl">HỦY</button>
                <button onClick={addMeeting} className="flex-1 py-4 font-black text-white bg-blue-600 rounded-2xl shadow-xl shadow-blue-100">LƯU BIÊN BẢN</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
