
import React, { useState, useEffect } from 'react';
import { Product, Reservation, ViewMode, Variant, BannerImage, Coupon, CartItem } from './types';
import CustomerView from './components/CustomerView';
import AdminView from './components/AdminView';
import Navbar from './components/Navbar';

const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Vestido Gala Seda',
    price: 85000,
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop',
    variants: [
      { id: 'v1', color: 'Rosa Pastel', size: 'S', stock: 5 },
      { id: 'v2', color: 'Rosa Pastel', size: 'M', stock: 3 },
      { id: 'v3', color: 'Champán', size: 'S', stock: 2 },
    ]
  },
  {
    id: '2',
    name: 'Blusa Romántica encaje',
    price: 42000,
    imageUrl: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=800&auto=format&fit=crop',
    variants: [
      { id: 'v4', color: 'Blanco', size: 'M', stock: 10 },
      { id: 'v5', color: 'Blanco', size: 'L', stock: 4 },
    ]
  }
];

const INITIAL_BANNER_IMAGES: BannerImage[] = [
  { id: 'b1', url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop' },
  { id: 'b2', url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=1600&auto=format&fit=crop' }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('customer');
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('boutique_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('boutique_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  const [reservations, setReservations] = useState<Reservation[]>(() => {
    const saved = localStorage.getItem('boutique_reservations');
    return saved ? JSON.parse(saved) : [];
  });
  const [bannerImages, setBannerImages] = useState<BannerImage[]>(() => {
    const saved = localStorage.getItem('boutique_banner');
    return saved ? JSON.parse(saved) : INITIAL_BANNER_IMAGES;
  });
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem('boutique_coupons');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('boutique_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('boutique_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('boutique_reservations', JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem('boutique_banner', JSON.stringify(bannerImages));
  }, [bannerImages]);

  useEffect(() => {
    localStorage.setItem('boutique_coupons', JSON.stringify(coupons));
  }, [coupons]);

  const addToCart = (item: CartItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.variantId === item.variantId);
      if (existing) {
        return prev.map(i => i.variantId === item.variantId 
          ? { ...i, quantity: i.quantity + item.quantity } 
          : i
        );
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(i => i.id !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const createOrder = (orderData: Omit<Reservation, 'id' | 'status' | 'createdAt'>) => {
    const newOrder: Reservation = {
      ...orderData,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pendiente',
      createdAt: Date.now()
    };
    
    setReservations(prev => [newOrder, ...prev]);
    clearCart();

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification("¡Nuevo Pedido Recibido!", {
        body: `Cliente: ${orderData.customerName} ha realizado un pedido de ${orderData.items.length} productos.`,
        icon: 'https://res.cloudinary.com/df4mkqxrv/image/upload/v1767183543/Logo_corto_pk5wyc.jpg'
      });
    }
  };

  const handleReservationAction = (id: string, action: 'aceptar' | 'rechazar') => {
    const res = reservations.find(r => r.id === id);
    if (!res) return;

    if (action === 'aceptar') {
      let canAccept = true;
      // Validar stock para todos los items
      for (const item of res.items) {
        const product = products.find(p => p.id === item.productId);
        const variant = product?.variants.find(v => v.id === item.variantId);
        if (!variant || variant.stock < item.quantity) {
          canAccept = false;
          alert(`No hay stock suficiente para: ${item.name} (${item.color})`);
          break;
        }
      }

      if (canAccept) {
        // Descontar stock
        const updatedProducts = products.map(p => {
          const orderItemsForProduct = res.items.filter(i => i.productId === p.id);
          if (orderItemsForProduct.length === 0) return p;

          const updatedVariants = p.variants.map(v => {
            const orderItem = orderItemsForProduct.find(i => i.variantId === v.id);
            return orderItem ? { ...v, stock: v.stock - orderItem.quantity } : v;
          });

          return { ...p, variants: updatedVariants };
        });

        setProducts(updatedProducts);
        setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'aceptada' } : r));
      }
    } else {
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'rechazada' } : r));
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar view={view} setView={setView} cartCount={cart.reduce((a, b) => a + b.quantity, 0)} />
      <main className="flex-grow container mx-auto px-4 py-8">
        {view === 'customer' ? (
          <CustomerView 
            products={products} 
            bannerImages={bannerImages}
            coupons={coupons}
            cart={cart}
            onAddToCart={addToCart}
            onRemoveFromCart={removeFromCart}
            onClearCart={clearCart}
            onCompleteOrder={createOrder}
            reservations={reservations}
          />
        ) : (
          <AdminView 
            products={products} 
            reservations={reservations}
            bannerImages={bannerImages}
            coupons={coupons}
            onAddProduct={(p) => setProducts(prev => [...prev, p])}
            onUpdateProduct={(p) => setProducts(prev => prev.map(old => old.id === p.id ? p : old))}
            onDeleteProduct={(id) => setProducts(prev => prev.filter(p => p.id !== id))}
            onAction={handleReservationAction}
            onUpdateBanner={setBannerImages}
            onUpdateCoupons={setCoupons}
          />
        )}
      </main>
      <footer className="bg-white py-8 border-t border-stone-100 text-center text-stone-400 text-sm">
        <p>&copy; {new Date().getFullYear()} La Boutique de Paz. Diseñado con elegancia.</p>
      </footer>
    </div>
  );
};

export default App;
