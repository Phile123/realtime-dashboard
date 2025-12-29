
import React, { useState } from 'react';
import { PracticeProduct, ProductUpdate, User } from '../types.ts';
import { MagicIcon, BoltIcon } from '../components/Icons.tsx';

interface PracticeLogProps {
  products: PracticeProduct[];
  onUpdate: (products: PracticeProduct[]) => void;
  user: User;
}

export default function PracticeLog({ products, onUpdate, user }: PracticeLogProps) {
  const isAdmin = user.role === 'admin';
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const [newProduct, setNewProduct] = useState({ name: '', owner: '', target: '' });
  const [newUpdate, setNewUpdate] = useState({ progress: 0, note: '', images: [] as string[] });

  // --- IMAGE COMPRESSION UTILITY ---
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1000;
          let width = img.width;
          let height = img.height;
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
      };
    });
  };

  const handleAddProduct = () => {
    if (!newProduct.name) return;
    const prod: PracticeProduct = {
      id: Date.now().toString(),
      ...newProduct,
      updates: []
    };
    onUpdate([...products, prod]);
    setIsProductModalOpen(false);
    setNewProduct({ name: '', owner: '', target: '' });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setIsCompressing(true);
    const compressed = await Promise.all(files.map(compressImage));
    setNewUpdate(prev => ({ ...prev, images: [...prev.images, ...compressed] }));
    setIsCompressing(false);
  };

  const handleSubmitUpdate = () => {
    if (!activeProductId || !newUpdate.note) return;
    const update: ProductUpdate = {
      id: Date.now().toString(),
      by: user.name,
      at: new Date().toISOString(),
      progress: newUpdate.progress,
      note: newUpdate.note,
      images: newUpdate.images,
      approved: isAdmin
    };

    onUpdate(products.map(p => p.id === activeProductId ? { ...p, updates: [update, ...p.updates] } : p));
    setIsUpdateModalOpen(false);
    setNewUpdate({ progress: 0, note: '', images: [] });
  };

  const deleteUpdate = (productId: string, updateId: string) => {
    if (!confirm("Xóa cập nhật này?")) return;
    onUpdate(products.map(p => p.id === productId ? { ...p, updates: p.updates.filter(u => u.id !== updateId) } : p));
  };

  const approveUpdate = (productId: string, updateId: string) => {
    onUpdate(products.map(p => p.id === productId ? { 
      ...p, 
      updates: p.updates.map(u => u.id === updateId ? { ...u, approved: true } : u) 
    } : p));
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Nhật ký thực hành sản phẩm</h2>
          <p className="text-sm text-slate-400 font-medium mt-1">Cập nhật hình ảnh và tiến độ lắp đặt thiết bị thực tế.</p>
        </div>
        {isAdmin && (
          <button onClick={() => setIsProductModalOpen(true)} className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700">
            + Thêm sản phẩm/module
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {products.map(prod => {
          const latestProgress = prod.updates.length > 0 ? prod.updates[0].progress : 0;
          return (
            <div key={prod.id} className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col h-full group">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-800">{prod.name}</h3>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">PIC: {prod.owner}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Hạn: {prod.target}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-blue-600">{latestProgress}%</span>
                  <div className="w-32 h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${latestProgress}%` }}></div>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => { setActiveProductId(prod.id); setIsUpdateModalOpen(true); }}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 mb-8 hover:bg-blue-600 transition-all"
              >
                <MagicIcon /> Cập nhật tiến độ & ảnh
              </button>

              <div className="space-y-6 flex-1 overflow-y-auto max-h-[400px] pr-4 custom-scrollbar">
                {prod.updates.map(u => (
                  <div key={u.id} className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 relative group/update">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          {u.by} • {new Date(u.at).toLocaleString()}
                        </p>
                        <p className={`text-[9px] font-black uppercase tracking-widest mt-1 ${u.approved ? 'text-green-600' : 'text-amber-600 animate-pulse'}`}>
                          {u.approved ? '✓ Đã xác minh' : '⏳ Chờ duyệt'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {isAdmin && !u.approved && (
                          <button onClick={() => approveUpdate(prod.id, u.id)} className="bg-green-600 text-white p-1.5 rounded-lg shadow-sm hover:scale-110 transition-transform"><MagicIcon /></button>
                        )}
                        {(isAdmin || u.by === user.name) && (
                          <button onClick={() => deleteUpdate(prod.id, u.id)} className="bg-red-50 text-red-500 p-1.5 rounded-lg hover:bg-red-100 transition-colors"><BoltIcon /></button>
                        )}
                      </div>
                    </div>
                    
                    <p className="font-bold text-slate-700 text-sm leading-relaxed mb-4">{u.note}</p>
                    
                    <div className="grid grid-cols-3 gap-3">
                      {u.images.map((img, idx) => (
                        <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-slate-200 shadow-sm cursor-zoom-in" onClick={() => window.open(img)}>
                          <img src={img} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {prod.updates.length === 0 && <p className="text-center text-slate-400 text-xs font-bold py-10 opacity-50">Chưa có nhật ký cập nhật</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setIsProductModalOpen(false)} />
          <div className="relative bg-white w-full max-w-md p-10 rounded-[3rem] shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl font-black text-slate-800 mb-8 uppercase tracking-tight">Thêm sản phẩm/module</h3>
            <div className="space-y-4">
              <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold" placeholder="Tên Module (Vd: Bàn phân loại)" value={newProduct.name} onChange={e => setNewProduct(p => ({...p, name: e.target.value}))} />
              <input className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold" placeholder="Người phụ trách" value={newProduct.owner} onChange={e => setNewProduct(p => ({...p, owner: e.target.value}))} />
              <input type="date" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold text-slate-500" value={newProduct.target} onChange={e => setNewProduct(p => ({...p, target: e.target.value}))} />
              <div className="flex gap-4 pt-6">
                <button onClick={() => setIsProductModalOpen(false)} className="flex-1 py-4 font-black text-slate-400 bg-slate-50 rounded-2xl uppercase text-[10px]">Hủy</button>
                <button onClick={handleAddProduct} className="flex-1 py-4 font-black text-white bg-blue-600 rounded-2xl uppercase text-[10px] shadow-xl shadow-blue-100">Thêm</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setIsUpdateModalOpen(false)} />
          <div className="relative bg-white w-full max-w-xl p-10 rounded-[3rem] shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl font-black text-slate-800 mb-8 uppercase tracking-tight">Cập nhật thực hành mới</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Tiến độ hiện tại: {newUpdate.progress}%</label>
                </div>
                <input type="range" min="0" max="100" value={newUpdate.progress} onChange={e => setNewUpdate(p => ({...p, progress: parseInt(e.target.value)}))} className="w-full h-2 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600" />
              </div>
              <textarea className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-5 font-bold h-32 focus:border-blue-500 outline-none" placeholder="Bạn đã thực hiện được những gì? (Vd: Đã đấu nối xong cáp động lực...)" value={newUpdate.note} onChange={e => setNewUpdate(p => ({...p, note: e.target.value}))} />
              
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Hình ảnh minh chứng (Nén tự động)</label>
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="w-full text-xs text-slate-400 file:mr-4 file:py-3 file:px-6 file:rounded-2xl file:border-0 file:text-[10px] file:font-black file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer" />
                {isCompressing && <p className="text-[10px] font-black text-blue-600 animate-pulse mt-2">ĐANG XỬ LÝ ẢNH...</p>}
                <div className="grid grid-cols-4 gap-2 mt-4">
                  {newUpdate.images.map((img, i) => (
                    <img key={i} src={img} className="w-full aspect-square object-cover rounded-xl border border-slate-200" />
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button onClick={() => setIsUpdateModalOpen(false)} className="flex-1 py-5 font-black text-slate-400 bg-slate-50 rounded-2xl uppercase text-[10px]">Hủy</button>
                <button onClick={handleSubmitUpdate} className="flex-1 py-5 font-black text-white bg-blue-600 rounded-2xl uppercase text-[10px] shadow-xl shadow-blue-100">Lưu nhật ký</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
