
import React from 'react';
import { ViewMode } from '../types';

interface NavbarProps {
  view: ViewMode;
  setView: (view: ViewMode) => void;
  cartCount: number;
}

const Navbar: React.FC<NavbarProps> = ({ view, setView, cartCount }) => {
  return (
    <nav className="border-b border-stone-200 sticky top-0 z-50" style={{ backgroundColor: '#faf9f6' }}>
      <div className="container mx-auto px-2 sm:px-4 py-1.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4">
        <div 
          className="cursor-pointer -ml-2 sm:-ml-1 flex items-center gap-4 sm:gap-8"
          onClick={() => setView('customer')}
        >
          <img 
            src="https://res.cloudinary.com/df4mkqxrv/image/upload/v1767183543/Logo_corto_pk5wyc.jpg" 
            alt="La Boutique de Paz" 
            className="h-20 sm:h-28 w-auto object-contain"
          />
          <img 
            src="https://res.cloudinary.com/df4mkqxrv/image/upload/v1767187679/Slogan_PNG_c9nl8r.png" 
            alt="Slogan" 
            className="h-14 sm:h-20 w-auto object-contain opacity-90 transition-transform hover:scale-105 duration-300"
          />
        </div>
        <div className="flex gap-4 sm:gap-6 items-center w-full sm:w-auto justify-end sm:justify-start pb-2 sm:pb-0 pr-2 sm:pr-0">
          <div className="flex items-center gap-4">
            {view === 'customer' && (
              <button 
                onClick={() => {
                   // Desencadenar apertura de carrito a través de un evento o scroll si es necesario
                   // pero para simplificar, el CustomerView manejará su propio botón flotante o de barra
                   window.dispatchEvent(new CustomEvent('toggle-cart'));
                }}
                className="relative p-2 text-stone-700 hover:text-amber-900 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-amber-700 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow-sm">
                    {cartCount}
                  </span>
                )}
              </button>
            )}
            <a 
              href="https://wa.me/543496498769" 
              target="_blank" 
              rel="noopener noreferrer"
              className="transition-transform hover:scale-110 duration-300"
            >
              <img 
                src="https://res.cloudinary.com/df4mkqxrv/image/upload/v1767189419/wapp_hbirkl.png" 
                alt="WhatsApp" 
                className="h-6 sm:h-8 w-auto object-contain"
              />
            </a>
            <button 
              onClick={() => setView('customer')}
              className={`text-xs sm:text-sm uppercase tracking-widest transition-colors duration-300 ${view === 'customer' ? 'text-amber-900 font-semibold border-b-2 border-amber-900' : 'text-stone-700 hover:text-stone-900'}`}
            >
              Catálogo
            </button>
          </div>
          <button 
            onClick={() => setView('admin')}
            className={`text-xs sm:text-sm uppercase tracking-widest px-4 sm:px-6 py-1.5 sm:py-2 border border-stone-400 rounded-full transition-all duration-300 ${view === 'admin' ? 'bg-stone-800 text-white border-stone-800 shadow-md' : 'text-stone-700 hover:bg-stone-100 hover:border-stone-500'}`}
          >
            Admin
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
