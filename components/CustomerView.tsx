
import React, { useState, useEffect, useMemo } from 'react';
import { Product, Reservation, BannerImage, Variant, Coupon, CartItem } from '../types';

interface CustomerViewProps {
  products: Product[];
  bannerImages: BannerImage[];
  coupons: Coupon[];
  cart: CartItem[];
  onAddToCart: (item: CartItem) => void;
  onRemoveFromCart: (id: string) => void;
  onClearCart: () => void;
  onCompleteOrder: (res: Omit<Reservation, 'id' | 'status' | 'createdAt'>) => void;
  reservations: Reservation[];
}

const CustomerView: React.FC<CustomerViewProps> = ({ 
  products, bannerImages, coupons, cart, onAddToCart, onRemoveFromCart, onClearCart, onCompleteOrder, reservations 
}) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  
  // Cart/Checkout state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [successMessage, setSuccessMessage] = useState(false);

  useEffect(() => {
    const handleToggleCart = () => setShowCart(prev => !prev);
    window.addEventListener('toggle-cart', handleToggleCart);
    return () => window.removeEventListener('toggle-cart', handleToggleCart);
  }, []);

  useEffect(() => {
    if (bannerImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % bannerImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [bannerImages.length]);

  const availableSizes = useMemo(() => {
    if (!selectedProduct) return [];
    const sizes = selectedProduct.variants.map(v => v.size);
    return Array.from(new Set(sizes)).sort();
  }, [selectedProduct]);

  const availableVariantsForSize = useMemo(() => {
    if (!selectedProduct || !selectedSize) return [];
    return selectedProduct.variants.filter(v => v.size === selectedSize);
  }, [selectedProduct, selectedSize]);

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize('');
    setSelectedVariant(null);
    setQuantity(1);
    setJustAdded(false);
  };

  const addItemToCart = () => {
    if (!selectedProduct || !selectedVariant) return;
    
    const cartItem: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: selectedProduct.id,
      variantId: selectedVariant.id,
      name: selectedProduct.name,
      color: selectedVariant.color,
      size: selectedVariant.size,
      quantity: quantity,
      price: selectedProduct.price,
      imageUrl: selectedVariant.imageUrl || selectedProduct.imageUrl
    };

    onAddToCart(cartItem);
    setJustAdded(true);
  };

  const validateCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
    const now = Date.now();
    const coupon = coupons.find(c => c.code.toUpperCase() === couponInput.toUpperCase());
    
    if (!coupon) {
      setCouponError('Cupón inexistente.');
      return;
    }
    if (!coupon.isActive) {
      setCouponError('Cupón inactivo.');
      return;
    }
    if ((coupon.startDate && now < coupon.startDate) || (coupon.endDate && now > coupon.endDate)) {
      setCouponError('Fuera de fecha.');
      return;
    }
    if (coupon.usageLimit && coupon.usageLimit > 0) {
      const usageCount = reservations.filter(r => r.couponCode?.toUpperCase() === coupon.code.toUpperCase() && r.status !== 'rechazada').length;
      if (usageCount >= coupon.usageLimit) {
        setCouponError('Usos agotados.');
        return;
      }
    }
    setAppliedCoupon(coupon);
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const discount = appliedCoupon ? (subtotal * appliedCoupon.discountPercentage) / 100 : 0;
  const total = subtotal - discount;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || !form.name || !form.phone) return;

    onCompleteOrder({
      customerName: form.name,
      customerPhone: form.phone,
      items: cart,
      total: total,
      couponCode: appliedCoupon?.code,
      discountApplied: appliedCoupon?.discountPercentage
    });

    let itemsText = cart.map(item => 
      `• *${item.name}* (${item.color} / Talle ${item.size})%0A  Cant: ${item.quantity} x $${item.price.toLocaleString()}`
    ).join('%0A%0A');

    const message = `*PEDIDO CONFIRMADO - LA BOUTIQUE DE PAZ*%0A%0A` +
      `*DETALLE DEL PEDIDO:*%0A${itemsText}%0A%0A` +
      `*RESUMEN:*%0A` +
      `Subtotal: $${subtotal.toLocaleString()}%0A` +
      (appliedCoupon ? `Cupón: ${appliedCoupon.code} (-${appliedCoupon.discountPercentage}%)%0A` : '') +
      `*TOTAL A PAGAR: $${total.toLocaleString()}*%0A%0A` +
      `*DATOS DEL CLIENTE:*%0A` +
      `Nombre: ${form.name}%0A` +
      `WhatsApp: ${form.phone}`;

    const whatsappUrl = `https://wa.me/543496498769?text=${message}`;

    setSuccessMessage(true);
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
      setSuccessMessage(false);
      setShowCart(false);
      onClearCart();
      setForm({ name: '', phone: '' });
      setAppliedCoupon(null);
    }, 1500);
  };

  return (
    <div>
      {/* Banner */}
      {bannerImages.length > 0 && (
        <section className="mb-8 relative overflow-hidden rounded-xl shadow-md bg-stone-200 aspect-[2.5/1] md:aspect-[4/1] max-h-[350px]">
          <div className="absolute inset-0 flex transition-transform duration-1000 ease-in-out" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
            {bannerImages.map((img) => (
              <div key={img.id} className="min-w-full h-full relative">
                <img src={img.url} alt="Nuevos Ingresos" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/25 flex flex-col items-center justify-center text-white text-center p-4">
                  <h2 className="text-2xl md:text-4xl font-serif italic drop-shadow-lg mb-1">Nuevos Ingresos</h2>
                  <div className="w-16 h-0.5 bg-white/50 mb-3"></div>
                  <p className="text-[10px] md:text-sm uppercase tracking-[0.2em] font-light drop-shadow-md">Exclusividad en cada detalle</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <header className="mb-10 text-center max-w-2xl mx-auto px-4">
        <h1 className="text-3xl md:text-4xl font-serif mb-3 text-stone-800">Colección Primavera/Verano</h1>
        <p className="text-xs sm:text-sm text-stone-500 leading-relaxed italic">Selecciona tus prendas favoritas y arma tu pedido exclusivo.</p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 px-2 sm:px-0">
        {products.map(product => (
          <div key={product.id} className="group bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all border border-stone-100/50">
            <div className="aspect-[3/4] overflow-hidden bg-stone-100 relative">
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
              <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-bold text-stone-800 shadow-sm border border-stone-100 uppercase tracking-tighter">
                S - XL
              </div>
            </div>
            <div className="p-3 sm:p-4 text-center">
              <h3 className="text-xs sm:text-sm font-medium text-stone-800 mb-1 truncate uppercase tracking-tight">{product.name}</h3>
              <p className="text-amber-700 font-bold text-xs sm:text-sm mb-3">${product.price.toLocaleString()}</p>
              <button onClick={() => handleProductSelect(product)} className="w-full py-2.5 bg-stone-800 text-white rounded text-[9px] sm:text-[10px] uppercase tracking-[0.2em] font-bold hover:bg-stone-900 transition-colors shadow-sm">Ver Detalles</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Detalle Producto / Añadir al Carrito */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in duration-300 flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 sm:p-6 border-b border-stone-100">
              <h2 className="text-lg sm:text-xl font-serif italic text-stone-800">
                {justAdded ? '¡Prenda Añadida!' : 'Añadir a mi Selección'}
              </h2>
              <button 
                onClick={() => { setSelectedProduct(null); setJustAdded(false); }} 
                className="text-stone-300 hover:text-stone-600 text-3xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-4 sm:p-6 space-y-8 overflow-y-auto">
              {justAdded ? (
                <div className="py-10 text-center animate-in zoom-in duration-500 space-y-6">
                  <div className="w-20 h-20 bg-amber-50 text-amber-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="space-y-2">
                    <p className="text-stone-800 font-serif italic text-xl">¡Añadido con éxito!</p>
                    <p className="text-stone-400 text-xs uppercase tracking-widest font-bold">
                      {selectedProduct.name} — {selectedVariant?.color} / {selectedSize} (x{quantity})
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 pt-6">
                    <button 
                      onClick={() => { setShowCart(true); setSelectedProduct(null); setJustAdded(false); }}
                      className="w-full py-4 bg-stone-800 text-white rounded-2xl text-[10px] font-bold uppercase tracking-[0.3em] shadow-lg hover:bg-stone-900 transition-all"
                    >
                      Confirmar y Ver Carrito
                    </button>
                    <button 
                      onClick={() => { setSelectedProduct(null); setJustAdded(false); }}
                      className="w-full py-4 bg-stone-50 text-stone-500 border border-stone-100 rounded-2xl text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-stone-100 transition-all"
                    >
                      Seguir Comprando
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex gap-6 items-start">
                    <div className="w-24 h-32 sm:w-32 sm:h-44 bg-stone-50 rounded-2xl overflow-hidden shadow-sm border border-stone-100">
                      <img src={selectedVariant?.imageUrl || selectedProduct.imageUrl} className="w-full h-full object-cover" />
                    </div>
                    <div className="pt-2">
                      <h4 className="font-serif italic text-stone-800 text-lg sm:text-xl">{selectedProduct.name}</h4>
                      <p className="text-amber-700 font-bold text-base sm:text-lg">${selectedProduct.price.toLocaleString()}</p>
                      {selectedVariant && <p className="mt-3 text-[10px] uppercase tracking-widest text-stone-400 font-bold">{selectedVariant.color} / Talle {selectedSize}</p>}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">1. Seleccionar Talle</label>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map(size => (
                        <button key={size} onClick={() => { setSelectedSize(size); setSelectedVariant(null); }} className={`w-10 h-10 flex items-center justify-center border rounded-lg text-xs font-bold transition-all ${selectedSize === size ? 'bg-stone-800 text-white border-stone-800' : 'bg-white text-stone-500 border-stone-100 hover:border-stone-300'}`}>{size}</button>
                      ))}
                    </div>

                    {selectedSize && (
                      <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">2. Seleccionar Color</label>
                        <div className="flex flex-wrap gap-3">
                          {availableVariantsForSize.map(variant => (
                            <button key={variant.id} disabled={variant.stock <= 0} onClick={() => setSelectedVariant(variant)} className={`w-10 h-10 rounded-full border-2 transition-all p-0.5 ${selectedVariant?.id === variant.id ? 'border-stone-800 scale-110 shadow-md' : 'border-transparent'}`} style={{ backgroundColor: variant.colorHex || '#ddd' }}>
                              <div className={`w-full h-full rounded-full ${variant.stock <= 0 ? 'relative overflow-hidden' : ''}`}>
                                {variant.stock <= 0 && <div className="absolute inset-0 flex items-center justify-center"><div className="w-full h-0.5 bg-white/50 rotate-45"></div></div>}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedVariant && (
                      <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">3. Cantidad</label>
                        <div className="flex items-center border border-stone-200 rounded-xl w-fit overflow-hidden h-10">
                          <button onClick={() => setQuantity(p => Math.max(1, p - 1))} className="px-4 hover:bg-stone-50">-</button>
                          <span className="w-12 text-center text-sm font-bold">{quantity}</span>
                          <button onClick={() => setQuantity(p => Math.min(selectedVariant.stock, p + 1))} className="px-4 hover:bg-stone-50">+</button>
                        </div>
                      </div>
                    )}
                  </div>

                  <button 
                    disabled={!selectedVariant} 
                    onClick={addItemToCart}
                    className={`w-full py-4 rounded-2xl uppercase tracking-[0.3em] text-[10px] font-bold transition shadow-xl ${selectedVariant ? 'bg-stone-800 text-white hover:bg-stone-900' : 'bg-stone-100 text-stone-300 cursor-not-allowed'}`}
                  >
                    {selectedVariant ? 'Añadir al Carrito' : 'Completa las opciones'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL CARRITO / CHECKOUT */}
      {showCart && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[70] flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl animate-in slide-in-from-right duration-500 flex flex-col">
            <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
              <div className="flex flex-col">
                <h2 className="text-xl font-serif italic text-stone-800">Mi Selección</h2>
                {cart.length > 0 && (
                  <button 
                    onClick={() => { if(confirm('¿Deseas vaciar todo el carrito? Esta acción no se puede deshacer.')) onClearCart(); }}
                    className="text-[9px] uppercase tracking-[0.2em] text-red-400 hover:text-red-600 font-bold text-left transition-colors mt-1 flex items-center gap-1 group"
                  >
                    <span className="group-hover:translate-x-1 transition-transform">Vaciar Carrito</span>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                )}
              </div>
              <button onClick={() => setShowCart(false)} className="text-stone-300 hover:text-stone-600 text-3xl">×</button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center text-stone-300">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                  </div>
                  <p className="text-stone-400 italic text-sm font-serif">Tu carrito está vacío.</p>
                  <button onClick={() => setShowCart(false)} className="text-[10px] font-bold uppercase tracking-widest text-amber-700 underline">Volver al catálogo</button>
                </div>
              ) : successMessage ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 animate-in zoom-in">
                   <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-6"><svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg></div>
                   <h3 className="text-xl font-serif italic">¡Pedido en Marcha!</h3>
                   <p className="text-sm text-stone-500 mt-2">Redirigiendo a WhatsApp para finalizar...</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {cart.map(item => (
                      <div key={item.id} className="flex gap-4 p-4 bg-stone-50/50 rounded-2xl border border-stone-100 group transition-all hover:bg-white hover:shadow-sm">
                        <div className="w-16 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-stone-200">
                          <img src={item.imageUrl} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-grow">
                          <div className="flex justify-between">
                            <h4 className="text-xs font-bold text-stone-800 uppercase tracking-tighter">{item.name}</h4>
                            <button onClick={() => onRemoveFromCart(item.id)} className="text-stone-300 hover:text-red-500 text-xs transition-colors">×</button>
                          </div>
                          <p className="text-[10px] text-stone-400 font-medium">{item.color} — Talle {item.size}</p>
                          <div className="flex justify-between items-end mt-2">
                             <span className="text-[10px] text-stone-500 font-bold">Cant: {item.quantity}</span>
                             <span className="text-xs font-bold text-amber-800">${(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-stone-100 pt-6 space-y-4">
                    <label className="block text-[10px] uppercase tracking-widest text-stone-400 font-bold">Cupón de descuento</label>
                    <div className="flex gap-2">
                      <input type="text" value={couponInput} onChange={(e) => { setCouponInput(e.target.value); setCouponError(null); }} placeholder="CÓDIGO" className="flex-grow p-3 bg-stone-50 border border-stone-100 rounded-xl text-xs uppercase focus:outline-none" />
                      <button onClick={validateCoupon} className="px-4 bg-stone-100 text-stone-600 rounded-xl text-[10px] font-bold uppercase hover:bg-stone-200 transition">Aplicar</button>
                    </div>
                    {appliedCoupon && <p className="text-[10px] text-green-600 font-bold animate-pulse">✓ Cupón aplicado: -{appliedCoupon.discountPercentage}%</p>}
                    {couponError && <p className="text-[10px] text-red-500 font-bold">{couponError}</p>}
                  </div>

                  <div className="bg-stone-800 p-6 rounded-3xl text-white space-y-4 shadow-xl">
                    <div className="flex justify-between text-xs font-light"><span>Subtotal</span><span>${subtotal.toLocaleString()}</span></div>
                    {appliedCoupon && <div className="flex justify-between text-xs text-amber-200"><span>Descuento</span><span>-${discount.toLocaleString()}</span></div>}
                    <div className="flex justify-between font-bold text-lg border-t border-white/10 pt-4"><span>Total</span><span>${total.toLocaleString()}</span></div>
                  </div>

                  <form onSubmit={handleCheckout} className="space-y-4 pt-4 pb-10">
                    <h4 className="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">Datos de Contacto</h4>
                    <input type="text" required placeholder="Nombre completo" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl text-sm focus:outline-none shadow-inner" />
                    <input type="tel" required placeholder="Tu WhatsApp (ej: 5493496...)" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl text-sm focus:outline-none shadow-inner" />
                    <button type="submit" className="w-full py-5 bg-stone-800 text-white rounded-[2rem] text-[10px] font-bold uppercase tracking-[0.3em] shadow-2xl hover:bg-black transition-all active:scale-95 flex items-center justify-center gap-3">
                      <img src="https://res.cloudinary.com/df4mkqxrv/image/upload/v1767189419/wapp_hbirkl.png" className="w-4 h-4 invert" alt="" />
                      Confirmar y Enviar Pedido
                    </button>
                    <button 
                      type="button"
                      onClick={() => setShowCart(false)}
                      className="w-full py-3 text-stone-400 text-[9px] font-bold uppercase tracking-[0.2em] hover:text-stone-600 transition-colors"
                    >
                      Continuar Viendo Prendas
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* BOTÓN FLOTANTE CARRITO */}
      {cart.length > 0 && !showCart && (
        <button 
          onClick={() => setShowCart(true)}
          className="fixed bottom-8 right-8 z-40 bg-stone-800 text-white p-5 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all animate-in fade-in zoom-in duration-500"
        >
          <div className="relative">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            <span className="absolute -top-2 -right-2 bg-amber-700 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-stone-800">{cart.length}</span>
          </div>
        </button>
      )}
    </div>
  );
};

export default CustomerView;
