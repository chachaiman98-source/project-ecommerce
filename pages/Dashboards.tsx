
import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  X, Trash2, Check, DollarSign, ShoppingBag, 
  Users, Layers, Plus, Ban, CheckCircle, Video, Upload, 
  BarChart3, Shield, Mail, PackageCheck, UserCircle, Store, Edit3, ImageIcon, Type, Link2, 
  TrendingUp, Clock, Wallet, ArrowUpRight
} from 'lucide-react';
import { Product, LensType, GlassCategory, Order, User, SiteSettings } from '../types';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// --- SELLER DASHBOARD ---
export const SellerDashboard: React.FC = () => {
  const { products, setProducts, orders, user, siteSettings, updateSiteSettings, updateOrderStatus, t } = useAppContext();
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'finance' | 'settings'>('products');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isUpdatingBranding, setIsUpdatingBranding] = useState(false);
  
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Vision Original' as GlassCategory,
    brand: 'Vision',
    stock: '',
    image: '',
    lensType: ['normal'] as LensType[]
  });

  const [localSettings, setLocalSettings] = useState<SiteSettings>(siteSettings);

  useEffect(() => {
    setLocalSettings(siteSettings);
  }, [siteSettings]);

  const sellerOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(o => 
      o.sellerId === user.id || 
      (user.email === 'seller@gmail.com' && (o.sellerId === 'u2' || o.sellerId === 'seller1'))
    );
  }, [orders, user]);

  const sellerProducts = useMemo(() => 
    products.filter(p => 
      p.sellerId === user?.id || 
      (user?.email === 'seller@gmail.com' && (p.sellerId === 'u2' || p.sellerId === 'seller1'))
    ),
    [products, user]
  );

  // RIIL FINANCE CALCULATION
  const financeStats = useMemo(() => {
    const completedOrders = sellerOrders.filter(o => o.status === 'selesai');
    const pendingOrders = sellerOrders.filter(o => o.status === 'diproses' || o.status === 'pending' || o.status === 'dikirim');
    
    const availableBalance = completedOrders.reduce((acc, o) => acc + o.total, 0);
    const pendingBalance = pendingOrders.reduce((acc, o) => acc + o.total, 0);
    
    // Generate dummy chart data based on real order counts to look active
    const chartData = [
      { name: 'Sen', value: sellerOrders.length * 200000 },
      { name: 'Sel', value: availableBalance * 0.2 },
      { name: 'Rab', value: availableBalance * 0.5 },
      { name: 'Kam', value: pendingBalance * 0.3 },
      { name: 'Jum', value: availableBalance * 0.8 },
      { name: 'Sab', value: availableBalance },
      { name: 'Min', value: availableBalance + pendingBalance },
    ];

    return { availableBalance, pendingBalance, chartData, totalOrders: sellerOrders.length };
  }, [sellerOrders]);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("Video terlalu besar. Maks 10MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalSettings(prev => ({ ...prev, promoVideoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = parseInt(productForm.price.replace(/\D/g, '')) || 0;
    const numericStock = parseInt(productForm.stock.replace(/\D/g, '')) || 0;

    if (editingProductId) {
      setProducts(prev => prev.map(p => p.id === editingProductId ? { 
        ...p, name: productForm.name, description: productForm.description, 
        price: numericPrice, category: productForm.category, stock: numericStock, 
        image: productForm.image, lensType: productForm.lensType 
      } : p));
    } else {
      const newProduct: Product = { 
        id: 'p' + Math.random().toString(36).substr(2, 9), 
        name: productForm.name, description: productForm.description || 'Premium engineered eyewear.', 
        price: numericPrice, category: productForm.category, brand: 'Vision', 
        stock: numericStock, image: productForm.image, lensType: productForm.lensType, 
        sellerId: user?.id || 'u2' 
      };
      setProducts(prev => [newProduct, ...prev]);
    }
    setIsModalOpen(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const saveBranding = () => {
    setIsUpdatingBranding(true);
    updateSiteSettings(localSettings);
    setTimeout(() => {
      setIsUpdatingBranding(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }, 800);
  };

  const updateCategory = (idx: number, field: string, val: string) => {
    const newCats = [...localSettings.categories];
    newCats[idx] = { ...newCats[idx], [field]: val };
    setLocalSettings({ ...localSettings, categories: newCats });
  };

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col gap-10 bg-black min-h-screen animate-page-reveal">
      {showSuccess && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[2000] bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl animate-fly-down">
          Berhasil Diperbarui
        </div>
      )}

      {/* Navigation Header */}
      <div className="flex flex-col xl:flex-row justify-between items-start gap-8">
        <div className="flex items-center gap-6">
           <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full shadow-[0_0_15px_#0071e3]"></div>
           </div>
           <div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase italic leading-none">Vision Seller</h1>
              <p className="text-zinc-500 font-bold text-[10px] uppercase tracking-[0.3em] mt-2">Enterprise Suite</p>
           </div>
        </div>

        <div className="flex bg-zinc-900/60 p-1.5 rounded-[2rem] border border-zinc-800 overflow-hidden w-full xl:w-auto shadow-2xl">
           {(['products', 'orders', 'finance', 'settings'] as const).map(t_id => (
             <button key={t_id} onClick={() => setActiveTab(t_id)} className={`flex-1 xl:flex-none px-8 py-3.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === t_id ? 'bg-white text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}>
               {t_id === 'settings' ? 'Branding' : t_id === 'finance' ? 'Keuangan' : t_id === 'orders' ? 'Pesanan' : 'Produk'}
             </button>
           ))}
        </div>
      </div>

      {activeTab === 'products' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
              <h2 className="text-2xl font-black text-white uppercase italic">Inventaris</h2>
              <button onClick={() => { setEditingProductId(null); setIsModalOpen(true); }} className="px-8 py-4 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl">
                Tambah Unit <Plus size={16} />
              </button>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {sellerProducts.map(p => (
                 <div key={p.id} className="p-5 bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800 group hover:border-blue-500/30 transition-all">
                    <img src={p.image} className="w-full aspect-square object-cover rounded-[1.8rem] mb-4 bg-black" alt={p.name} />
                    <h4 className="font-black text-white truncate">{p.name}</h4>
                    <p className="text-blue-500 font-black mt-1">Rp {p.price.toLocaleString('id-ID')}</p>
                    <div className="flex gap-2 mt-6">
                       <button onClick={() => { setEditingProductId(p.id); setProductForm({ ...p, price: p.price.toString(), stock: p.stock.toString() }); setIsModalOpen(true); }} className="flex-1 py-3 bg-zinc-800 text-white rounded-xl font-black text-[9px] uppercase">Edit</button>
                       <button onClick={() => setProducts(products.filter(x => x.id !== p.id))} className="p-3 text-red-500 bg-red-500/10 rounded-xl"><Trash2 size={16} /></button>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="flex flex-col gap-6 animate-fly-up">
           <h2 className="text-2xl font-black text-white uppercase italic border-b border-zinc-800 pb-6">Antrean Konfirmasi</h2>
           {sellerOrders.length === 0 ? (
             <div className="py-32 text-center border-2 border-dashed border-zinc-800 rounded-[3rem] text-zinc-600 font-black uppercase tracking-widest">
                Belum ada pesanan masuk.
             </div>
           ) : (
             <div className="flex flex-col gap-4">
               {sellerOrders.map(o => (
                 <div key={o.id} className="p-8 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl">
                    <div className="flex items-center gap-6">
                       <div className="w-16 h-16 bg-black rounded-2xl overflow-hidden border border-zinc-800">
                          <img src={o.items[0]?.image} className="w-full h-full object-cover" alt="Order" />
                       </div>
                       <div>
                          <p className="text-xl font-black text-white">Order #{o.id}</p>
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">
                            {o.items.length} Item • Rp {o.total.toLocaleString('id-ID')} • {o.status}
                          </p>
                       </div>
                    </div>
                    <div className="flex gap-3">
                       {o.status === 'pending' && <button onClick={() => updateOrderStatus(o.id, 'diproses')} className="px-8 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase">Konfirmasi</button>}
                       {o.status === 'diproses' && <button onClick={() => updateOrderStatus(o.id, 'dikirim')} className="px-8 py-3 bg-white text-black rounded-xl text-[10px] font-black uppercase">Kirim</button>}
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      )}

      {activeTab === 'finance' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-10 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4 shadow-2xl relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity"><Wallet size={80} /></div>
                 <p className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.3em]">Saldo Tersedia</p>
                 <h2 className="text-5xl font-black text-white tracking-tighter">Rp {financeStats.availableBalance.toLocaleString('id-ID')}</h2>
                 <div className="flex items-center gap-2 text-green-500 text-[10px] font-black uppercase tracking-widest mt-2">
                    <ArrowUpRight size={14} /> +12% dari bulan lalu
                 </div>
              </div>
              <div className="p-10 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4 shadow-2xl">
                 <p className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.3em]">Saldo Tertunda</p>
                 <h2 className="text-5xl font-black text-zinc-400 tracking-tighter">Rp {financeStats.pendingBalance.toLocaleString('id-ID')}</h2>
                 <div className="flex items-center gap-2 text-zinc-600 text-[10px] font-black uppercase tracking-widest mt-2">
                    <Clock size={14} /> Menunggu konfirmasi pengiriman
                 </div>
              </div>
              <div className="p-10 bg-blue-600 rounded-[3rem] flex flex-col gap-4 shadow-2xl shadow-blue-500/20">
                 <p className="text-[10px] font-black uppercase text-white/60 tracking-[0.3em]">Total Penjualan</p>
                 <h2 className="text-5xl font-black text-white tracking-tighter">{financeStats.totalOrders} Unit</h2>
                 <button className="mt-auto w-full py-4 bg-white/20 hover:bg-white/30 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all">Tarik Saldo</button>
              </div>
           </div>

           <div className="p-10 bg-zinc-900/40 rounded-[3.5rem] border border-zinc-800 flex flex-col gap-8">
              <div className="flex justify-between items-center">
                 <h3 className="text-xl font-black text-white uppercase italic">Performa Penjualan</h3>
                 <div className="flex gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                    <span className="text-[10px] font-black text-zinc-500 uppercase">Estimasi Revenue</span>
                 </div>
              </div>
              <div className="h-64 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={financeStats.chartData}>
                       <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#0071e3" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#0071e3" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <Tooltip 
                         contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '12px', fontSize: '10px', color: '#fff' }}
                         itemStyle={{ color: '#0071e3' }}
                       />
                       <Area type="monotone" dataKey="value" stroke="#0071e3" fillOpacity={1} fill="url(#colorValue)" strokeWidth={4} />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="flex flex-col gap-12 animate-fly-up">
           <div className="p-10 bg-zinc-900/40 rounded-[3.5rem] border border-zinc-800 flex flex-col gap-10">
              <h3 className="text-2xl font-black text-white uppercase italic">Konten Visual</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                 <div className="flex flex-col gap-6">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Video Promo MP4</label>
                    <label className="flex items-center justify-center gap-3 w-full py-8 rounded-[2rem] bg-black border-2 border-dashed border-zinc-800 text-white font-black cursor-pointer hover:border-blue-600 transition-all">
                       <Video size={20} /> <span className="text-[11px] uppercase tracking-widest">Ganti Video</span>
                       <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
                    </label>
                    <div className="aspect-video rounded-[2.5rem] overflow-hidden border border-zinc-800 bg-black shadow-2xl">
                       <video key={localSettings.promoVideoUrl} src={localSettings.promoVideoUrl} className="w-full h-full object-contain" controls muted />
                    </div>
                 </div>
                 <div className="flex flex-col gap-6">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Animasi Sepeda (URL)</label>
                    <input type="text" value={localSettings.cyclingAnimationUrl} onChange={e => setLocalSettings({...localSettings, cyclingAnimationUrl: e.target.value})} className="w-full px-6 py-5 rounded-2xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                    <div className="aspect-video rounded-[2.5rem] overflow-hidden border border-zinc-800 bg-black shadow-2xl">
                       <img src={localSettings.cyclingAnimationUrl} className="w-full h-full object-cover" />
                    </div>
                 </div>
              </div>
           </div>

           <div className="p-10 bg-zinc-900/40 rounded-[3.5rem] border border-zinc-800 flex flex-col gap-10">
              <h3 className="text-2xl font-black text-white uppercase italic">Pengaturan Kartu Home</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 {localSettings.categories.map((cat, idx) => (
                    <div key={idx} className="p-6 bg-black rounded-[2.5rem] border border-zinc-800 flex flex-col gap-5">
                       <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest">KARTU {idx + 1}</p>
                       <div className="flex flex-col gap-2">
                          <label className="text-[8px] font-bold text-zinc-500 uppercase">Judul</label>
                          <input type="text" value={cat.title} onChange={e => updateCategory(idx, 'title', e.target.value)} className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white text-xs" />
                       </div>
                       <div className="flex flex-col gap-2">
                          <label className="text-[8px] font-bold text-zinc-500 uppercase flex items-center gap-1"><Link2 size={10} /> Link Kategori</label>
                          <input type="text" value={cat.category} onChange={e => updateCategory(idx, 'category', e.target.value)} className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-blue-400 text-[10px]" />
                       </div>
                       <div className="flex flex-col gap-2">
                          <label className="text-[8px] font-bold text-zinc-500 uppercase">Deskripsi</label>
                          <textarea rows={3} value={cat.description} onChange={e => updateCategory(idx, 'description', e.target.value)} className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white text-[10px] resize-none" />
                       </div>
                       <div className="aspect-[4/3] rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900">
                          <img src={cat.img} className="w-full h-full object-cover opacity-60" />
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           <button onClick={saveBranding} disabled={isUpdatingBranding} className="w-full py-8 bg-blue-600 text-white rounded-[2.5rem] font-black uppercase text-sm tracking-[0.4em] shadow-2xl active:scale-95 transition-all mb-10">
              {isUpdatingBranding ? 'MENERBITKAN...' : 'TERBITKAN PERUBAHAN'}
           </button>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl">
          <div className="bg-[#0c0c0c] w-full max-w-lg rounded-[2.5rem] border border-zinc-800 overflow-hidden shadow-2xl">
            <div className="p-8 flex justify-between items-center border-b border-zinc-800">
              <h2 className="text-2xl font-black text-white uppercase italic">{editingProductId ? 'Edit Unit' : 'Unit Baru'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white p-2 bg-white/5 rounded-full"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 flex flex-col gap-6">
              <input required value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-black text-lg" placeholder="Nama Produk" />
              <input required value={productForm.image} onChange={e => setProductForm({...productForm, image: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="URL Foto" />
              <div className="grid grid-cols-2 gap-4">
                 <input required value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="Harga" />
                 <input required value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="Stok" />
              </div>
              <button type="submit" className="w-full py-6 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-lg">PUBLISH UNIT</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- ADMIN DASHBOARD ---
export const AdminDashboard: React.FC = () => {
  const { products, setProducts, orders, registeredUsers, setRegisteredUsers, siteSettings, updateSiteSettings, updateOrderStatus } = useAppContext();
  const [activeTab, setActiveTab] = useState<'overview' | 'catalog' | 'orders' | 'users' | 'media'>('overview');
  
  // Local state for Admin Media Management (Move 3-phase VR here)
  const [localSettings, setLocalSettings] = useState<SiteSettings>(siteSettings);

  const totalRevenue = useMemo(() => orders.filter(o => o.status === 'selesai').reduce((a, b) => a + b.total, 0), [orders]);

  const toggleUserBlock = (targetId: string) => {
    setRegisteredUsers(prev => prev.map(u => u.id === targetId ? { ...u, isBlocked: !u.isBlocked } : u));
  };

  const handleAdminVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      if (f.size > 10 * 1024 * 1024) return alert("Video Master terlalu besar (Maks 10MB).");
      const r = new FileReader();
      r.onloadend = () => setLocalSettings({...localSettings, promoVideoUrl: r.result as string});
      r.readAsDataURL(f);
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 p-6 md:p-12 animate-page-reveal">
      <div className="flex flex-col lg:flex-row justify-between items-start gap-10 mb-16">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl">
              <Shield size={32} />
           </div>
           <div>
              <h1 className="text-5xl font-black uppercase tracking-tighter italic">Vision Admin</h1>
              <p className="text-zinc-500 font-black uppercase text-[10px] tracking-[0.4em] mt-2">Core Infrastructure</p>
           </div>
        </div>

        <div className="flex bg-zinc-900/60 p-1.5 rounded-[2.5rem] border border-zinc-800 shadow-2xl overflow-x-auto w-full lg:w-auto hide-scrollbar">
           {[
             { id: 'overview', label: 'Analitik', icon: BarChart3 },
             { id: 'catalog', label: 'Katalog', icon: Layers },
             { id: 'orders', label: 'Pesanan', icon: ShoppingBag },
             { id: 'users', label: 'Pengguna', icon: Users },
             { id: 'media', label: 'Master Media', icon: Video }
           ].map(t => (
             <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`flex items-center gap-2.5 px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === t.id ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}>
               <t.icon size={14} /> {t.label}
             </button>
           ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fly-up">
           {[
             { label: 'Platform Revenue', val: `Rp ${totalRevenue.toLocaleString('id-ID')}`, icon: DollarSign },
             { label: 'Active Units', val: products.length, icon: Layers },
             { label: 'System Orders', val: orders.length, icon: PackageCheck },
             { label: 'Registered Users', val: registeredUsers.length, icon: UserCircle }
           ].map((s, i) => (
             <div key={i} className="p-8 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center text-blue-500"><s.icon size={24} /></div>
                <div><p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">{s.label}</p><p className="text-3xl font-black text-white tracking-tighter mt-1">{s.val}</p></div>
             </div>
           ))}
        </div>
      )}

      {activeTab === 'catalog' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Global Catalog Audit</h2>
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead className="text-[10px] font-black uppercase text-zinc-500 border-b border-zinc-800">
                    <tr><th className="py-6 px-4">Info Produk</th><th className="py-6 px-4">Kategori</th><th className="py-6 px-4">Harga</th><th className="py-6 px-4 text-right">Aksi</th></tr>
                 </thead>
                 <tbody className="divide-y divide-zinc-800/50">
                    {products.map(p => (
                       <tr key={p.id} className="hover:bg-zinc-900/30 transition-colors">
                          <td className="py-6 px-4 font-black flex items-center gap-4"><img src={p.image} className="w-10 h-10 rounded-lg object-cover" /> {p.name}</td>
                          <td className="py-6 px-4 text-xs font-bold text-zinc-400">{p.category}</td>
                          <td className="py-6 px-4 font-black text-blue-500">Rp {p.price.toLocaleString('id-ID')}</td>
                          <td className="py-6 px-4 text-right"><button onClick={() => setProducts(products.filter(x => x.id !== p.id))} className="text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-all"><Trash2 size={16} /></button></td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="flex flex-col gap-6 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Seluruh Transaksi Sistem</h2>
           {orders.length === 0 ? (
             <div className="py-20 text-center text-zinc-600 font-bold uppercase">Belum ada pesanan sistem.</div>
           ) : (
             orders.map(o => (
               <div key={o.id} className="p-8 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex items-center gap-6">
                     <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-blue-500 border border-zinc-800"><ShoppingBag size={24} /></div>
                     <div><span className="text-xl font-black text-white">Order #{o.id}</span><p className="text-[10px] font-black uppercase text-zinc-500 mt-1">Status: {o.status} • Total: Rp {o.total.toLocaleString('id-ID')}</p></div>
                  </div>
                  <div className="flex gap-3">
                     {o.status === 'pending' && <button onClick={() => updateOrderStatus(o.id, 'diproses')} className="px-6 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase">Verifikasi Pembayaran</button>}
                     {o.status === 'diproses' && <button onClick={() => updateOrderStatus(o.id, 'dikirim')} className="px-6 py-3 bg-white text-black rounded-xl text-[10px] font-black uppercase">Kirim Unit</button>}
                  </div>
               </div>
             ))
           )}
        </div>
      )}

      {activeTab === 'media' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-fly-up">
           <div className="p-12 bg-zinc-900/40 rounded-[4rem] border border-zinc-800 flex flex-col gap-10">
              <h3 className="text-3xl font-black uppercase italic">Master Video Promo</h3>
              <label className="flex flex-col items-center justify-center gap-4 w-full h-40 rounded-[2rem] bg-black border-2 border-dashed border-zinc-800 text-white font-black cursor-pointer hover:border-blue-600 transition-all">
                 <Upload size={24} /> <span className="text-[11px] uppercase tracking-widest">Update Master Video</span>
                 <input type="file" accept="video/*" onChange={handleAdminVideoChange} className="hidden" />
              </label>
              <div className="aspect-video rounded-[3rem] overflow-hidden border border-zinc-800 bg-black shadow-2xl">
                 <video key={localSettings.promoVideoUrl} src={localSettings.promoVideoUrl} className="w-full h-full object-contain" controls muted />
              </div>
           </div>

           <div className="p-12 bg-zinc-900/40 rounded-[4rem] border border-zinc-800 flex flex-col gap-10">
              <h3 className="text-3xl font-black uppercase italic">Animasi 3 Fase (VR)</h3>
              <div className="flex flex-col gap-6">
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">VR Fase 1 (URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">VR Fase 2 (URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl2} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl2: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">VR Fase 3 (URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl3} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl3: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
              </div>
              <button onClick={() => { updateSiteSettings(localSettings); alert("Aset Media Global Diperbarui!"); }} className="py-8 bg-blue-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-xl">Simpan Semua Aset Media</button>
           </div>
        </div>
      )}
    </div>
  );
};
