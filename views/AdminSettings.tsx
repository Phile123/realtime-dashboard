
import React, { useState } from 'react';
import { User } from '../types.ts';

interface AdminSettingsProps {
  users: User[];
  onUpdate: (users: User[]) => void;
}

export default function AdminSettings({ users, onUpdate }: AdminSettingsProps) {
  const [modalMode, setModalMode] = useState<'none' | 'add' | 'edit' | 'reset-pass'>('none');
  const [targetUser, setTargetUser] = useState<User | null>(null);
  const [form, setForm] = useState<User>({ username: '', name: '', role: 'user', password: '123' });

  const adminCount = users.filter(u => u.role === 'admin').length;

  const handleOpenAdd = () => {
    setForm({ username: '', name: '', role: 'user', password: '123' });
    setModalMode('add');
  };

  const handleOpenEdit = (user: User) => {
    setTargetUser(user);
    setForm({ ...user });
    setModalMode('edit');
  };

  const handleOpenReset = (user: User) => {
    setTargetUser(user);
    setForm({ ...user, password: '' });
    setModalMode('reset-pass');
  };

  const deleteUser = (username: string) => {
    const userToDelete = users.find(u => u.username === username);
    if (userToDelete?.role === 'admin' && adminCount <= 1) {
      return alert("Không thể xóa ADMIN cuối cùng của hệ thống!");
    }
    if (confirm(`Bạn có chắc chắn muốn xóa tài khoản "${username}"?`)) {
      onUpdate(users.filter(u => u.username !== username));
    }
  };

  const handleSave = () => {
    if (!form.username || !form.name) return alert("Vui lòng điền đủ thông tin!");

    if (modalMode === 'add') {
      if (users.some(u => u.username === form.username)) return alert("Tên tài khoản đã tồn tại!");
      onUpdate([...users, form]);
    } else if (modalMode === 'edit' && targetUser) {
      // Safety check: Don't allow changing role of the last admin
      if (targetUser.role === 'admin' && form.role !== 'admin' && adminCount <= 1) {
        return alert("Không thể đổi vai trò của ADMIN cuối cùng!");
      }
      onUpdate(users.map(u => u.username === targetUser.username ? form : u));
    } else if (modalMode === 'reset-pass' && targetUser) {
      if (!form.password) return alert("Vui lòng nhập mật khẩu mới!");
      onUpdate(users.map(u => u.username === targetUser.username ? { ...u, password: form.password } : u));
    }

    setModalMode('none');
    setTargetUser(null);
  };

  return (
    <div className="animate-in fade-in duration-500 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Quản Lý Nhân Sự Hệ Thống</h2>
          <p className="text-sm text-slate-400 font-medium mt-1">Quản trị quyền truy cập, hiệu chỉnh thông tin và bảo mật tài khoản.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100"
        >
          + Thêm thành viên
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
            <tr>
              <th className="px-10 py-6">Tài khoản</th>
              <th className="px-6 py-6">Họ tên</th>
              <th className="px-6 py-6">Vai trò</th>
              <th className="px-6 py-6">Bảo mật</th>
              <th className="px-10 py-6 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {users.map((user) => (
              <tr key={user.username} className="group hover:bg-slate-50/50 transition-colors">
                <td className="px-10 py-6 font-bold text-slate-700">{user.username}</td>
                <td className="px-6 py-6 font-medium text-slate-600">{user.name}</td>
                <td className="px-6 py-6">
                  <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${user.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-6">
                   <button 
                    onClick={() => handleOpenReset(user)}
                    className="text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-blue-600 transition-colors"
                  >
                    Reset Password
                  </button>
                </td>
                <td className="px-10 py-6 text-right">
                  <div className="flex justify-end gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenEdit(user)}
                      className="text-blue-600 hover:text-blue-800 font-black text-[10px] uppercase tracking-widest"
                    >
                      Sửa
                    </button>
                    <button 
                      disabled={user.username === 'admin' && adminCount <= 1}
                      onClick={() => deleteUser(user.username)}
                      className="text-red-500 hover:text-red-700 font-black text-[10px] uppercase tracking-widest disabled:opacity-30"
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalMode !== 'none' && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setModalMode('none')} />
          <div className="relative bg-white w-full max-w-md p-10 rounded-[3rem] shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl font-black text-slate-800 mb-8 uppercase tracking-tight">
              {modalMode === 'add' ? 'Thêm thành viên' : modalMode === 'edit' ? 'Hiệu chỉnh thông tin' : 'Đặt lại mật khẩu'}
            </h3>
            
            <div className="space-y-4">
              {modalMode !== 'reset-pass' && (
                <>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1">Username</label>
                    <input 
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" 
                      placeholder="Username" 
                      value={form.username} 
                      onChange={e => setForm(p => ({...p, username: e.target.value}))} 
                      disabled={modalMode === 'edit'}
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1">Họ và tên</label>
                    <input 
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" 
                      placeholder="Họ và tên" 
                      value={form.name} 
                      onChange={e => setForm(p => ({...p, name: e.target.value}))} 
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1">Vai trò</label>
                    <select 
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" 
                      value={form.role} 
                      onChange={e => setForm(p => ({...p, role: e.target.value as any}))}
                    >
                      <option value="user">Sinh Viên (User)</option>
                      <option value="admin">Nhóm Trưởng (Admin)</option>
                    </select>
                  </div>
                </>
              )}

              {modalMode === 'add' && (
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1">Mật khẩu khởi tạo</label>
                  <input 
                    type="password" 
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" 
                    placeholder="Mật khẩu" 
                    value={form.password} 
                    onChange={e => setForm(p => ({...p, password: e.target.value}))} 
                  />
                </div>
              )}

              {modalMode === 'reset-pass' && (
                <div>
                  <p className="text-xs text-slate-500 mb-6 font-medium">Bạn đang đặt lại mật khẩu cho tài khoản <b>{targetUser?.username}</b>.</p>
                  <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1">Mật khẩu mới</label>
                  <input 
                    type="password" 
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" 
                    placeholder="Nhập mật khẩu mới" 
                    value={form.password} 
                    onChange={e => setForm(p => ({...p, password: e.target.value}))} 
                  />
                </div>
              )}

              <div className="flex gap-4 pt-6">
                <button onClick={() => setModalMode('none')} className="flex-1 py-4 font-black text-slate-400 bg-slate-50 rounded-2xl uppercase tracking-widest text-[10px]">Hủy</button>
                <button onClick={handleSave} className="flex-1 py-4 font-black text-white bg-blue-600 rounded-2xl shadow-xl shadow-blue-100 uppercase tracking-widest text-[10px]">Xác nhận</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
