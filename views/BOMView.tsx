
import React, { useState, useMemo } from 'react';
import { BOMItem, User } from '../types.ts';
import { ShoppingCartIcon, BoltIcon } from '../components/Icons.tsx';

interface BOMViewProps {
  items: BOMItem[];
  onUpdate: (items: BOMItem[]) => void;
  user: User;
}

export default function BOMView({ items, onUpdate, user }: BOMViewProps) {
  const isAdmin = user.role === 'admin';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BOMItem | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const [form, setForm] = useState<Partial<BOMItem>>({
    code: '',
    name: '',
    brand: '',
    category: '',
    qty: 1,
    price: 0,
    status: 'Chưa mua',
    unit: 'Cái'
  });

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [items]);

  const totalCost = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }, [items]);

  const handleOpenModal = (item?: BOMItem) => {
    if (item) {
      setEditingItem(item);
      setForm(item);
    } else {
      setEditingItem(null);
      setForm({
        code: `TB-${items.length + 1}`,
        name: '',
        brand: '',
        category: '',
        qty: 1,
        price: 0,
        status: 'Chưa mua',
        unit: 'Cái'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.code || !form.name) return alert("Vui lòng nhập Mã và Tên thiết bị!");

    if (editingItem) {
      onUpdate(items.map(i => i.id === editingItem.id ? { ...i, ...form } as BOMItem : i));
    } else {
      const newItem: BOMItem = {
        ...form,
        id: Date.now().toString(),
        order: items.length + 1,
        link: '#'
      } as BOMItem;
      onUpdate([...items, newItem]);
    }
    setIsModalOpen(false);
  };

  const deleteItem = (id: string) => {
    if (confirm("Xóa thiết bị này khỏi danh sách?")) {
      onUpdate(items.filter(i => i.id !== id));
    }
  };

  const updateField = (id: string, field: keyof BOMItem, value: any) => {
    onUpdate(items.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const exportJSON = () => {
    const dataStr = JSON.stringify(items, null, 2);
    navigator.clipboard.writeText(dataStr).then(() => {
      alert("Đã sao chép dữ liệu BOM (JSON) vào bộ nhớ tạm!");
    });
  };

  const importJSON = () => {
    const input = prompt("Dán dữ liệu BOM JSON vào đây:");
    if (!input) return;
    try {
      const parsed = JSON.parse(input);
      if (Array.isArray(parsed)) {
        onUpdate(parsed);
        alert("Import thành công!");
      } else {
        alert("Dữ liệu không đúng định dạng mảng BOM!");
      }
    } catch (e) {
      alert("Lỗi khi đọc JSON!");
    }
  };

  // --- DRAG AND DROP ---
  const onDragStart = (id: string) => {
    setDraggedId(id);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    
    const newItems = [...sortedItems];
    const dragIndex = newItems.findIndex(i => i.id === draggedId);
    const dropIndex = newItems.findIndex(i => i.id === targetId);
    
    const [movedItem] = newItems.splice(dragIndex, 1);
    newItems.splice(dropIndex, 0, movedItem);
    
    // Update orders
    const updated = newItems.map((item, idx) => ({ ...item, order: idx + 1 }));
    onUpdate(updated);
    setDraggedId(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Dự Toán Vật Tư (BOM)</h2>
          <p className="text-sm text-slate-400 font-medium mt-1">Hệ thống quản lý định mức thiết bị kỹ thuật chuyên sâu.</p>
          
          {isAdmin && (
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => handleOpenModal()}
                className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100"
              >
                + Thêm vật tư
              </button>
              <button 
                onClick={exportJSON}
                className="bg-slate-800 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all"
              >
                Export JSON
              </button>
              <button 
                onClick={importJSON}
                className="bg-slate-100 text-slate-600 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all"
              >
                Import JSON
              </button>
            </div>
          )}
        </div>

        <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] text-right shadow-2xl shrink-0">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50 mb-1">Tổng cộng dự toán</p>
          <p className="text-3xl font-black tracking-tighter">{totalCost.toLocaleString('vi-VN')} Đ</p>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
              <tr>
                {isAdmin && <th className="px-6 py-6 w-10"></th>}
                <th className="px-10 py-6">Thiết bị & Mã</th>
                <th className="px-6 py-6">Hãng</th>
                <th className="px-6 py-6 text-center">Số lượng</th>
                <th className="px-6 py-6 text-right">Đơn giá</th>
                <th className="px-6 py-6 text-right">Thành tiền</th>
                <th className="px-6 py-6">Trạng thái</th>
                {isAdmin && <th className="px-10 py-6 text-right">Thao tác</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedItems.map((item) => (
                <tr 
                  key={item.id} 
                  draggable={isAdmin}
                  onDragStart={() => onDragStart(item.id)}
                  onDragOver={onDragOver}
                  onDrop={() => onDrop(item.id)}
                  className={`group transition-all ${isAdmin ? 'cursor-grab active:cursor-grabbing hover:bg-slate-50/50' : 'hover:bg-slate-50/30'} ${draggedId === item.id ? 'opacity-30' : ''}`}
                >
                  {isAdmin && (
                    <td className="px-6 py-6 text-slate-300 group-hover:text-slate-400 font-black">⠿</td>
                  )}
                  <td className="px-10 py-6">
                    <p className="font-black text-slate-800 text-sm">{item.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-mono text-[9px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg font-black uppercase">{item.code}</span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase">{item.category}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-xs font-black text-slate-500 uppercase">{item.brand}</td>
                  <td className="px-6 py-6 text-center">
                    {isAdmin ? (
                      <input 
                        type="number" 
                        value={item.qty} 
                        onChange={e => updateField(item.id, 'qty', parseInt(e.target.value) || 0)}
                        className="w-16 bg-slate-50 border border-slate-100 rounded-xl px-2 py-2 text-center font-black outline-none focus:border-blue-500"
                      />
                    ) : (
                      <span className="font-black text-slate-700">{item.qty} {item.unit}</span>
                    )}
                  </td>
                  <td className="px-6 py-6 text-right font-bold text-slate-500 text-xs">
                    {isAdmin ? (
                      <input 
                        type="number" 
                        value={item.price} 
                        onChange={e => updateField(item.id, 'price', parseInt(e.target.value) || 0)}
                        className="w-28 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-right font-bold outline-none focus:border-blue-500"
                      />
                    ) : (
                      item.price.toLocaleString('vi-VN')
                    )}
                  </td>
                  <td className="px-6 py-6 text-right font-black text-slate-900 text-sm">
                    {(item.price * item.qty).toLocaleString('vi-VN')} Đ
                  </td>
                  <td className="px-6 py-6">
                    <select 
                      disabled={!isAdmin}
                      value={item.status}
                      onChange={e => updateField(item.id, 'status', e.target.value)}
                      className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-tight outline-none border transition-colors ${
                        item.status === 'Đã về hàng' ? 'bg-green-50 border-green-100 text-green-700' : 
                        item.status === 'Đang đặt' ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-slate-100 border-slate-200 text-slate-400'
                      }`}
                    >
                      <option>Đã về hàng</option>
                      <option>Đang đặt</option>
                      <option>Chưa mua</option>
                    </select>
                  </td>
                  {isAdmin && (
                    <td className="px-10 py-6 text-right">
                      <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleOpenModal(item)} className="text-[10px] font-black text-blue-600 uppercase hover:underline">Sửa</button>
                        <button onClick={() => deleteItem(item.id)} className="text-[10px] font-black text-red-500 uppercase hover:underline">Xóa</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 8 : 6} className="px-10 py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                    Danh sách vật tư trống
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white w-full max-w-xl p-10 rounded-[3.5rem] shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl font-black text-slate-800 mb-8 uppercase tracking-tight">
              {editingItem ? 'Hiệu chỉnh vật tư' : 'Thêm vật tư mới'}
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Mã thiết bị</label>
                <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" placeholder="PLC-01" value={form.code} onChange={e => setForm(p => ({...p, code: e.target.value}))} />
              </div>
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Hãng</label>
                <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" placeholder="Siemens" value={form.brand} onChange={e => setForm(p => ({...p, brand: e.target.value}))} />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Tên & Thông số kỹ thuật</label>
                <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" placeholder="CPU 1214C DC/DC/DC" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} />
              </div>
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Category</label>
                <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" placeholder="Điều khiển" value={form.category} onChange={e => setForm(p => ({...p, category: e.target.value}))} />
              </div>
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Đơn vị</label>
                <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" placeholder="Cái" value={form.unit} onChange={e => setForm(p => ({...p, unit: e.target.value}))} />
              </div>
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Số lượng</label>
                <input type="number" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" value={form.qty} onChange={e => setForm(p => ({...p, qty: parseInt(e.target.value) || 0}))} />
              </div>
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Đơn giá</label>
                <input type="number" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" value={form.price} onChange={e => setForm(p => ({...p, price: parseInt(e.target.value) || 0}))} />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Trạng thái</label>
                <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold outline-none focus:border-blue-500" value={form.status} onChange={e => setForm(p => ({...p, status: e.target.value}))}>
                  <option>Chưa mua</option>
                  <option>Đang đặt</option>
                  <option>Đã về hàng</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4 pt-10">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-5 font-black text-slate-400 bg-slate-50 rounded-2xl uppercase tracking-widest text-[10px]">Hủy</button>
              <button onClick={handleSubmit} className="flex-1 py-5 font-black text-white bg-blue-600 rounded-2xl shadow-xl shadow-blue-100 uppercase tracking-widest text-[10px]">Lưu vật tư</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
