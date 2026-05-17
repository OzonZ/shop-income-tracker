import { useState, useEffect } from 'react';
import { collection, addDoc, doc, getDoc, Timestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { navigateWithTransition } from '../lib/viewTransition';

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

  const calculateTotal = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        alert('กรุณาเข้าสู่ระบบก่อน');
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

      setCart([]);
      setCheckoutSuccess(true);
      setTimeout(() => setCheckoutSuccess(false), 2000);
    } catch (error) {
      console.error('Error recording sale:', error);
      alert('บันทึกไม่สำเร็จ ลองอีกครั้ง');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-neutral-600 font-medium">กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1">
          {items.length > 0 ? (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => addToCart(item)}
                    className="btn-product"
                  >
                    <span className="btn-product-name">{item.name}</span>
                    <span className="btn-product-price">฿{item.price}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="content-panel text-center py-8">
              <p className="text-neutral-600 mb-6">ยังไม่มีสินค้า — ไปตั้งค่าก่อน</p>
              <button
                type="button"
                onClick={() => navigateWithTransition(navigate, '/settings')}
                className="btn-cta-amber max-w-xs mx-auto"
              >
                ไปตั้งค่าสินค้า
              </button>
            </div>
          )}
        </div>

        <aside className="cart-panel xl:w-96 xl:sticky xl:top-4 h-fit">
          <h2 className="font-bold text-lg text-emerald-800 mb-4">ตะกร้า</h2>

          <div className="flex-1 min-h-20 max-h-56 overflow-y-auto mb-4">
            {cart.length > 0 ? (
              <ul className="space-y-3">
                {cart.map((item) => (
                  <li key={item.id} className="border-b border-neutral-100 pb-3 last:border-0">
                    <div className="flex justify-between items-start gap-2">
                      <p className="font-semibold">{item.name}</p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="btn-danger text-xs shrink-0"
                      >
                        ลบ
                      </button>
                    </div>
                    <p className="text-sm text-neutral-600 mt-1">
                      ฿{item.price} × {item.quantity} ={' '}
                      <span className="font-bold text-emerald-700">
                        ฿{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </p>
                    <div className="flex gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => decrementQuantity(item.id)}
                        className="btn-icon"
                        aria-label="ลดจำนวน"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="btn-icon"
                        aria-label="เพิ่มจำนวน"
                      >
                        +
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-neutral-500 text-center py-6">ยังไม่มีสินค้าในตะกร้า</p>
            )}
          </div>

          <div className="border-t-2 border-emerald-100 pt-4">
            <p className="stat-label">ยอดรวม</p>
            <p className="text-4xl font-bold tabular-nums text-emerald-800">
              ฿{calculateTotal().toFixed(2)}
            </p>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={cart.length === 0 || checkoutSuccess}
              className={checkoutSuccess ? 'btn-cta-success mt-4' : 'btn-cta-emerald mt-4'}
            >
              {checkoutSuccess ? 'บันทึกแล้ว ✓' : 'รับเงิน — บันทึก'}
            </button>

            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="btn-ghost w-full mt-3 text-sm"
              >
                ล้างตะกร้า
              </button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
