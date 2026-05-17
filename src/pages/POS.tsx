import { useState, useEffect } from 'react';
import { collection, addDoc, doc, getDoc, Timestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

interface Item {
  id: string;
  name: string;
  price: number;
}

interface CartItem extends Item {
  quantity: number;
}

export default function POS() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      if (!auth.currentUser) return;
      const shopDoc = await getDoc(doc(db, 'shops', auth.currentUser.uid));
      if (shopDoc.exists()) {
        setItems(shopDoc.data().items || []);
      }
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item: Item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const decrementQuantity = (id: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.id !== id);
    });
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        alert('Please login first');
        return;
      }

      for (const item of cart) {
        await addDoc(collection(db, 'sales'), {
          itemName: item.name,
          price: item.price,
          quantity: item.quantity,
          total: item.price * item.quantity,
          userId: currentUser.uid,
          timestamp: Timestamp.now()
        });
      }

      // Clear cart and show success feedback
      setCart([]);
      setCheckoutSuccess(true);
      setTimeout(() => setCheckoutSuccess(false), 2000);
    } catch (error) {
      console.error('Error recording sale:', error);
      alert('Failed to record sale');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-white"><p className="text-black text-xl">Loading...</p></div>;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex gap-4 p-4 sm:p-6 max-w-7xl mx-auto w-full">
        {/* Products Grid */}
        <div className="flex-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-black mb-6">Products</h2>
          {items.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => addToCart(item)}
                  className="bg-black text-white font-bold py-6 sm:py-8 px-4 rounded-lg hover:bg-gray-800 transition-all text-center border-2 border-black active:scale-95 transform"
                >
                  <p className="text-lg sm:text-xl mb-2 break-words">{item.name}</p>
                  <p className="text-2xl sm:text-3xl font-bold">฿{item.price}</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-black text-lg mb-4">No items configured yet</p>
              <button
                onClick={() => navigate('/settings')}
                className="bg-black text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-800"
              >
                Add Items in Settings
              </button>
            </div>
          )}
        </div>

        {/* Cart Sidebar */}
        <div className="w-full sm:w-80 bg-white border-4 border-black rounded-lg p-4 sm:p-6 flex flex-col h-fit sticky top-20">
          <h3 className="text-2xl font-bold text-black mb-4">Cart</h3>
          
          <div className="flex-1 min-h-32 max-h-64 overflow-y-auto border-b-2 border-black mb-4">
            {cart.length > 0 ? (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="bg-gray-100 p-3 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-bold text-black text-sm">{item.name}</p>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-600 font-bold text-xs hover:bg-red-100 px-2 py-1 rounded"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex justify-between items-center text-xs text-black">
                      <span>฿{item.price} × {item.quantity}</span>
                      <span className="font-bold">฿{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="flex gap-1 mt-2">
                      <button
                        onClick={() => decrementQuantity(item.id)}
                        className="flex-1 bg-gray-300 text-black font-bold py-1 rounded text-xs hover:bg-gray-400"
                      >
                        −
                      </button>
                      <button
                        onClick={() => addToCart(item)}
                        className="flex-1 bg-gray-300 text-black font-bold py-1 rounded text-xs hover:bg-gray-400"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-600 py-8">Cart is empty</p>
            )}
          </div>

          {/* Total */}
          <div className="bg-black text-white p-4 rounded-lg mb-4">
            <p className="text-sm font-semibold mb-1">Total</p>
            <p className="text-4xl font-bold">฿{calculateTotal().toFixed(2)}</p>
          </div>

          {/* Checkout Button */}
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || checkoutSuccess}
            className={`w-full font-bold py-4 rounded-lg disabled:opacity-50 transition-all text-lg ${
              checkoutSuccess 
                ? 'bg-blue-600 text-white' 
                : 'bg-green-600 text-white hover:bg-green-700 disabled:cursor-not-allowed'
            }`}
          >
            {checkoutSuccess ? 'Success!' : 'Checkout'}
          </button>

          <button
            onClick={() => setCart([])}
            className="w-full mt-2 bg-gray-300 text-black font-bold py-2 rounded-lg hover:bg-gray-400 transition-all"
          >
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  );
}
