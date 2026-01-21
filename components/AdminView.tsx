
import React, { useState } from 'react';
import { Product, Reservation, Variant, BannerImage, Coupon } from '../types';

interface AdminViewProps {
  products: Product[];
  reservations: Reservation[];
  bannerImages: BannerImage[];
  coupons: Coupon[];
  onAddProduct: (p: Product) => void;
  onUpdateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
  onAction: (id: string, action: 'aceptar' | 'rechazar') => void;
  onUpdateBanner: (images: BannerImage[]) => void;
  onUpdateCoupons: (coupons: Coupon[]) => void;
}

const AdminView: React.FC<AdminViewProps> = ({ 
  products, reservations, bannerImages, coupons, onAddProduct, onUpdateProduct, onDeleteProduct, onAction, onUpdateBanner, onUpdateCoupons
}) => {
  const [isAuth, setIsAuth] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'products' | 'reservations' | 'banner' | 'coupons'>('reservations');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Yoli') setIsAuth(true);
    else alert('Contraseña incorrecta');
  };

  if (!isAuth) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-3xl shadow-2xl border border-stone-100 text-center">
        <h2 className="text-2xl font-serif italic mb-6 text-stone-800">Acceso Privado</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="password" placeholder="Contraseña Maestra" className="w-full p-4 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-stone-100 text-center" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="w-full py-4 bg-stone-800 text-white rounded-2xl hover:bg-stone-900 transition font-bold tracking-[0.2em] uppercase text-xs shadow-lg">Entrar al Sistema</button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-200 pb-6">
        <h2 className="text-3xl font-serif italic text-stone-800">Gestión de Boutique</h2>
        <div className="flex gap-2 p-1 bg-stone-100 rounded-2xl w-full sm:w-auto overflow-x-auto">
          {['reservations', 'products', 'coupons', 'banner'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-[10px] uppercase tracking-[0.2em] transition-all duration-300 ${activeTab === tab ? 'bg-white shadow-md font-bold text-stone-800' : 'text-stone-400 hover:text-stone-600'}`}
            >
              {tab === 'reservations' ? `Pedidos (${reservations.filter(r => r.status === 'pendiente').length})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'reservations' && (
        <div className="space-y-6">
          {reservations.length === 0 ? (
            <div className="text-center py-20 text-stone-300 italic font-serif text-xl">Sin pedidos registrados.</div>
          ) : reservations.map(res => (
            <div key={res.id} className="bg-white p-6 rounded-3xl shadow-sm border border-stone-50 flex flex-col gap-6">
              <div className="flex justify-between items-start border-b border-stone-50 pb-4">
                <div>
                   <p className="text-[10px] uppercase tracking-widest text-stone-300 font-bold">Cliente</p>
                   <p className="font-bold text-stone-800 text-lg">{res.customerName}</p>
                   <p className="text-xs text-stone-500 font-bold">{res.customerPhone}</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] uppercase tracking-widest text-stone-300 font-bold">Total Pedido</p>
                   <p className="text-xl font-bold text-amber-700">${res.total.toLocaleString()}</p>
                   {res.couponCode && <p className="text-[9px] font-bold text-green-600">Cupón: {res.couponCode}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {res.items.map((item, idx) => (
                  <div key={idx} className="flex gap-3 items-center p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <img src={item.imageUrl} className="w-10 h-14 object-cover rounded-lg" />
                    <div>
                      <p className="text-[10px] font-bold text-stone-800 truncate uppercase">{item.name}</p>
                      <p className="text-[9px] text-stone-400">{item.color} / Talle {item.size}</p>
                      <p className="text-[10px] font-bold text-stone-600">Cant: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                  res.status === 'pendiente' ? 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse' :
                  res.status === 'aceptada' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'
                }`}>{res.status}</span>
                {res.status === 'pendiente' && (
                  <div className="flex gap-3">
                    <button onClick={() => onAction(res.id, 'rechazar')} className="px-6 py-2.5 text-red-400 hover:text-red-600 font-bold uppercase text-[10px]">Rechazar</button>
                    <button onClick={() => onAction(res.id, 'aceptar')} className="px-6 py-2.5 bg-stone-800 text-white rounded-xl font-bold uppercase text-[10px] hover:bg-black">Aceptar Pedido</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-6">
           <div className="flex justify-end"><button onClick={() => { setEditingProduct(null); setShowProductForm(true); }} className="bg-stone-800 text-white px-8 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest">+ Nueva Prenda</button></div>
           <ProductsTable products={products} onEdit={(p) => { setEditingProduct(p); setShowProductForm(true); }} onDelete={onDeleteProduct} />
        </div>
      )}

      {activeTab === 'banner' && <BannerManager images={bannerImages} onUpdate={onUpdateBanner} />}
      {activeTab === 'coupons' && <CouponManager coupons={coupons} reservations={reservations} onUpdate={onUpdateCoupons} />}

      {showProductForm && (
        <ProductFormModal onClose={() => setShowProductForm(false)} onSubmit={(p) => { if (editingProduct) onUpdateProduct(p); else onAddProduct(p); setShowProductForm(false); }} initialData={editingProduct} />
      )}
    </div>
  );
};

/* Componente para la tabla de productos */
const ProductsTable: React.FC<{ products: Product[], onEdit: (p: Product) => void, onDelete: (id: string) => void }> = ({ products, onEdit, onDelete }) => (
  <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-stone-100">
    <table className="w-full text-left">
      <thead className="bg-stone-50/50 border-b border-stone-100">
        <tr>
          <th className="px-8 py-5 text-[10px] uppercase font-bold text-stone-400">Prenda</th>
          <th className="px-8 py-5 text-[10px] uppercase font-bold text-stone-400">Precio</th>
          <th className="px-8 py-5 text-[10px] uppercase font-bold text-stone-400">Stock Total</th>
          <th className="px-8 py-5 text-[10px] uppercase font-bold text-stone-400 text-right">Acciones</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-stone-50">
        {products.map(p => (
          <tr key={p.id} className="hover:bg-stone-50/30 transition-all">
            <td className="px-8 py-5 flex items-center gap-4"><img src={p.imageUrl} className="w-10 h-10 object-cover rounded-lg" /><span className="font-serif italic text-stone-800">{p.name}</span></td>
            <td className="px-8 py-5 font-bold text-xs">${p.price.toLocaleString()}</td>
            <td className="px-8 py-5"><span className="text-[10px] font-bold bg-stone-50 px-3 py-1 rounded-full">{p.variants.reduce((a, b) => a + b.stock, 0)} unid.</span></td>
            <td className="px-8 py-5 text-right space-x-4"><button onClick={() => onEdit(p)} className="text-stone-400 hover:text-stone-800 uppercase text-[10px] font-bold">Editar</button><button onClick={() => { if(confirm('¿Baja?')) onDelete(p.id)}} className="text-stone-200 hover:text-red-500 uppercase text-[10px] font-bold">Eliminar</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* Modal para crear/editar productos */
const ProductFormModal: React.FC<{
  onClose: () => void;
  onSubmit: (p: Product) => void;
  initialData: Product | null;
}> = ({ onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState<Omit<Product, 'id'>>(
    initialData || {
      name: '',
      price: 0,
      imageUrl: '',
      variants: [],
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
    });
  };

  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [
        ...formData.variants,
        { id: Math.random().toString(36).substr(2, 9), color: '', size: 'M', stock: 1 },
      ],
    });
  };

  const removeVariant = (id: string) => {
    setFormData({
      ...formData,
      variants: formData.variants.filter((v) => v.id !== id),
    });
  };

  const updateVariant = (id: string, updates: Partial<Variant>) => {
    setFormData({
      ...formData,
      variants: formData.variants.map((v) => (v.id === id ? { ...v, ...updates } : v)),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[80] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-stone-100 flex justify-between items-center">
          <h2 className="text-xl font-serif italic text-stone-800">{initialData ? 'Editar Prenda' : 'Nueva Prenda'}</h2>
          <button onClick={onClose} className="text-stone-300 hover:text-stone-600 text-3xl">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-stone-400">Nombre</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-3 border border-stone-100 rounded-xl bg-stone-50" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-stone-400">Precio</label>
              <input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="w-full p-3 border border-stone-100 rounded-xl bg-stone-50" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-stone-400">URL Imagen Principal</label>
            <input type="text" required value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full p-3 border border-stone-100 rounded-xl bg-stone-50" />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] uppercase font-bold text-stone-400">Variantes (Color, Hex, Talle, Stock)</h3>
              <button type="button" onClick={addVariant} className="text-[10px] text-amber-700 font-bold uppercase">+ Agregar Variante</button>
            </div>
            <div className="space-y-3">
              {formData.variants.map(v => (
                <div key={v.id} className="grid grid-cols-2 md:grid-cols-5 gap-2 p-3 bg-stone-50 rounded-xl border border-stone-100 relative group">
                  <input placeholder="Color" className="p-2 text-xs border border-stone-100 rounded bg-white" value={v.color} onChange={e => updateVariant(v.id, { color: e.target.value })} required />
                  <input placeholder="Hex (ej: #FF0000)" className="p-2 text-xs border border-stone-100 rounded bg-white" value={v.colorHex || ''} onChange={e => updateVariant(v.id, { colorHex: e.target.value })} />
                  <input placeholder="Talle" className="p-2 text-xs border border-stone-100 rounded bg-white" value={v.size} onChange={e => updateVariant(v.id, { size: e.target.value })} required />
                  <input type="number" placeholder="Stock" className="p-2 text-xs border border-stone-100 rounded bg-white" value={v.stock} onChange={e => updateVariant(v.id, { stock: Number(e.target.value) })} required />
                  <button type="button" onClick={() => removeVariant(v.id)} className="text-red-300 hover:text-red-500 text-lg flex items-center justify-center">×</button>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full py-4 bg-stone-800 text-white rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px]">Guardar Prenda</button>
        </form>
      </div>
    </div>
  );
};

/* Gestor de cupones */
const CouponManager: React.FC<{ coupons: Coupon[], reservations: Reservation[], onUpdate: (c: Coupon[]) => void }> = ({ coupons, reservations, onUpdate }) => {
  const [newCoupon, setNewCoupon] = useState<Omit<Coupon, 'id'>>({ code: '', discountPercentage: 10, isActive: true });

  const handleAdd = () => {
    if (!newCoupon.code) return;
    onUpdate([...coupons, { ...newCoupon, id: Math.random().toString(36).substr(2, 9) }]);
    setNewCoupon({ code: '', discountPercentage: 10, isActive: true });
  };

  const removeCoupon = (id: string) => onUpdate(coupons.filter(c => c.id !== id));

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm space-y-4">
        <h3 className="text-lg font-serif italic text-stone-800">Nuevo Cupón</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input placeholder="CÓDIGO" className="p-3 border border-stone-100 rounded-xl bg-stone-50 text-xs uppercase" value={newCoupon.code} onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})} />
          <input type="number" placeholder="% Descuento" className="p-3 border border-stone-100 rounded-xl bg-stone-50 text-xs" value={newCoupon.discountPercentage} onChange={e => setNewCoupon({...newCoupon, discountPercentage: Number(e.target.value)})} />
          <input type="number" placeholder="Límite de usos" className="p-3 border border-stone-100 rounded-xl bg-stone-50 text-xs" value={newCoupon.usageLimit || ''} onChange={e => setNewCoupon({...newCoupon, usageLimit: e.target.value ? Number(e.target.value) : null})} />
          <button onClick={handleAdd} className="bg-stone-800 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest px-4">Crear Cupón</button>
        </div>
      </div>
      <div className="bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-stone-50/50 border-b border-stone-100">
            <tr>
              <th className="px-8 py-5 text-[10px] uppercase font-bold text-stone-400">Código</th>
              <th className="px-8 py-5 text-[10px] uppercase font-bold text-stone-400">Descuento</th>
              <th className="px-8 py-5 text-[10px] uppercase font-bold text-stone-400">Usos</th>
              <th className="px-8 py-5 text-[10px] uppercase font-bold text-stone-400 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-50">
            {coupons.map(c => {
               const usageCount = reservations.filter(r => r.couponCode?.toUpperCase() === c.code.toUpperCase() && r.status !== 'rechazada').length;
               return (
                 <tr key={c.id}>
                    <td className="px-8 py-5 font-bold text-stone-800 text-xs">{c.code}</td>
                    <td className="px-8 py-5 text-xs">-{c.discountPercentage}%</td>
                    <td className="px-8 py-5 text-xs text-stone-400">{usageCount} / {c.usageLimit || '∞'}</td>
                    <td className="px-8 py-5 text-right"><button onClick={() => removeCoupon(c.id)} className="text-red-300 hover:text-red-500 uppercase text-[10px] font-bold">Eliminar</button></td>
                 </tr>
               )
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* Gestor del banner */
const BannerManager: React.FC<{ images: BannerImage[], onUpdate: (i: BannerImage[]) => void }> = ({ images, onUpdate }) => {
  const [newUrl, setNewUrl] = useState('');

  const handleAdd = () => {
    if (!newUrl) return;
    onUpdate([...images, { id: Math.random().toString(36).substr(2, 9), url: newUrl }]);
    setNewUrl('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm space-y-4">
        <h3 className="text-lg font-serif italic text-stone-800">Agregar Imagen al Banner</h3>
        <div className="flex gap-4">
          <input placeholder="URL de la imagen (Unsplash, etc)" className="flex-grow p-3 border border-stone-100 rounded-xl bg-stone-50 text-xs" value={newUrl} onChange={e => setNewUrl(e.target.value)} />
          <button onClick={handleAdd} className="px-8 bg-stone-800 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest">Añadir</button>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {images.map(img => (
          <div key={img.id} className="relative group rounded-2xl overflow-hidden shadow-sm border border-stone-100 aspect-video">
            <img src={img.url} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
              <button onClick={() => onUpdate(images.filter(i => i.id !== img.id))} className="bg-white text-red-500 p-2 rounded-full font-bold shadow-lg">×</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminView;
