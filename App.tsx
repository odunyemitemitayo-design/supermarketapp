
import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductCard } from './components/ProductCard';
import { CartSidebar } from './components/CartSidebar';
import { CheckoutModal } from './components/CheckoutModal';
import { StoreManagement } from './components/StoreManagement';
import { PRODUCTS as INITIAL_PRODUCTS, SUPPLIERS as INITIAL_SUPPLIERS } from './constants';
import { Category, Product, CartItem, Supplier, PurchaseOrder } from './types';
import { getUpsellSuggestion } from './services/geminiService';

const App: React.FC = () => {
  // Application State
  const [activeView, setActiveView] = useState<'pos' | 'management'>('pos');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<Category>(Category.ALL);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // AI State
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{ message: string; recommendedProductIds: string[] } | null>(null);

  // Filter products for POS
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = selectedCategory === Category.ALL || product.category === selectedCategory;
      const matchesSearch = 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        product.barcode?.includes(searchQuery) ||
        product.reference?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, products]);

  // Management Logic
  const handleAddProduct = (newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev]);
  };

  const handleUpdateProduct = (productId: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return { ...p, ...updates };
      }
      return p;
    }));
  };

  const handleAddSupplier = (newSupplier: Supplier) => {
    setSuppliers(prev => [...prev, newSupplier]);
  };

  const handleCreatePO = (order: PurchaseOrder) => {
      setPurchaseOrders(prev => [order, ...prev]);
  };

  const handleReceivePO = (orderId: string) => {
    // 1. Find the order
    const order = purchaseOrders.find(o => o.id === orderId);
    if (!order || order.status === 'Received') return;

    // 2. Update stock for each item in the order
    const updatedProducts = [...products];
    order.items.forEach(item => {
        const productIndex = updatedProducts.findIndex(p => p.id === item.productId);
        if (productIndex !== -1) {
            const product = updatedProducts[productIndex];
            const oldStock = product.stock || 0;
            const incomingStock = item.quantity;
            
            // Weighted Average Cost Logic
            const oldCost = product.costPrice || 0;
            const newCost = item.costPrice;
            const totalStock = oldStock + incomingStock;
            
            // Avoid division by zero
            let weightedCost = newCost; 
            if (totalStock > 0) {
               weightedCost = ((oldStock * oldCost) + (incomingStock * newCost)) / totalStock;
            }

            // Update product logic
            updatedProducts[productIndex] = {
                ...product,
                stock: totalStock,
                costPrice: weightedCost,
                // Update expiry date if provided in the PO (assuming latest stock is relevant)
                ...(item.expiryDate ? { expiryDate: item.expiryDate } : {})
            };
        }
    });
    setProducts(updatedProducts);

    // 3. Mark Order as Received
    setPurchaseOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Received' } : o));
  };

  // Cart Logic
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setAiSuggestion(null);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      return prev.map((item) => {
        if (item.id === id) {
          return { ...item, quantity: Math.max(0, item.quantity + delta) };
        }
        return item;
      }).filter((item) => item.quantity > 0);
    });
    setAiSuggestion(null);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    setAiSuggestion(null);
  };

  const clearCart = () => {
    setCart([]);
    setAiSuggestion(null);
  };

  // AI Handler
  const handleAiAssist = async () => {
    if (isLoadingAi) return;
    setIsLoadingAi(true);
    const suggestion = await getUpsellSuggestion(cart, products);
    if (suggestion) {
      setAiSuggestion(suggestion);
    }
    setIsLoadingAi(false);
  };

  const handleCheckoutComplete = () => {
    setIsCheckoutOpen(false);
    clearCart();
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 1.08;

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      <Header 
        searchQuery={searchQuery} 
        onSearchChange={setSearchQuery}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      {activeView === 'pos' ? (
        <main className="flex-grow flex overflow-hidden">
          {/* Left Side: Products */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Filters */}
            <div className="px-6 py-4 bg-white border-b border-slate-100 z-10">
              <CategoryFilter 
                selectedCategory={selectedCategory} 
                onSelectCategory={setSelectedCategory} 
              />
            </div>

            {/* Product Grid */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                {filteredProducts.map((product) => (
                  <div key={product.id} className={aiSuggestion?.recommendedProductIds.includes(product.id) ? "ring-2 ring-purple-500 rounded-xl relative" : ""}>
                     {aiSuggestion?.recommendedProductIds.includes(product.id) && (
                       <div className="absolute -top-3 -right-2 bg-purple-600 text-white text-[10px] font-bold px-2 py-1 rounded-full z-10 shadow-sm animate-bounce">
                         AI Pick
                       </div>
                     )}
                     <ProductCard product={product} onAdd={addToCart} />
                  </div>
                ))}
                {filteredProducts.length === 0 && (
                   <div className="col-span-full text-center py-20 text-slate-400">
                      <p>No products found.</p>
                   </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Side: Cart */}
          <div className="hidden md:block h-full z-20">
             <CartSidebar 
               cart={cart}
               onUpdateQuantity={updateQuantity}
               onRemove={removeFromCart}
               onClear={clearCart}
               onCheckout={() => setIsCheckoutOpen(true)}
               onAiAssist={handleAiAssist}
               aiSuggestion={aiSuggestion}
               isLoadingAi={isLoadingAi}
             />
          </div>

          {/* Mobile Cart Toggle */}
          {cart.length > 0 && (
            <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-lg z-50 flex justify-between items-center">
               <div className="text-slate-800 font-bold">
                 {cart.reduce((a, b) => a + b.quantity, 0)} Items
               </div>
               <button 
                 onClick={() => setIsCheckoutOpen(true)}
                 className="bg-primary-600 text-white px-6 py-2 rounded-lg font-bold"
               >
                 View Cart
               </button>
            </div>
          )}
        </main>
      ) : (
        <StoreManagement 
          products={products}
          suppliers={suppliers}
          purchaseOrders={purchaseOrders}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onAddSupplier={handleAddSupplier}
          onCreatePO={handleCreatePO}
          onReceivePO={handleReceivePO}
        />
      )}

      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={handleCheckoutComplete}
        total={cartTotal}
        cart={cart}
      />
    </div>
  );
};

export default App;
