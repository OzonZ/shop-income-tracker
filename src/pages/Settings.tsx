import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { navigateWithTransition } from '../lib/viewTransition';

interface Item {
  id: string;
  name: string;
  price: number;
}

export default function Settings() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingPrice, setEditingPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);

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

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newItemName.trim() || !newItemPrice.trim()) {
      alert('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    const price = parseFloat(newItemPrice);
    if (isNaN(price) || price <= 0) {
      alert('กรุณาใส่ราคาที่ถูกต้อง');
      return;
    }

    try {
      setSaveLoading(true);
      if (!auth.currentUser) return;

      const newItem: Item = {
        id: Date.now().toString(),
        name: newItemName.trim(),
        price: price
      };

      const updatedItems = [...items, newItem];
      await updateDoc(doc(db, 'shops', auth.currentUser.uid), {
        items: updatedItems
      });

      setItems(updatedItems);
      setNewItemName('');
      setNewItemPrice('');
    } catch (error) {
      console.error('Error adding item:', error);
      alert('เพิ่มสินค้าไม่สำเร็จ');
    } finally {
      setSaveLoading(false);
    }
  };

  const updateItem = async () => {
    if (!editingName.trim() || !editingPrice.trim()) {
      alert('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    const price = parseFloat(editingPrice);
    if (isNaN(price) || price <= 0) {
      alert('กรุณาใส่ราคาที่ถูกต้อง');
      return;
    }

    try {
      setSaveLoading(true);
      if (!auth.currentUser) return;

      const updatedItems = items.map((item) =>
        item.id === editingId
          ? { ...item, name: editingName.trim(), price }
          : item
      );

      await updateDoc(doc(db, 'shops', auth.currentUser.uid), {
        items: updatedItems
      });

      setItems(updatedItems);
      setEditingId(null);
    } catch (error) {
      console.error('Error updating item:', error);
      alert('แก้ไขไม่สำเร็จ');
    } finally {
      setSaveLoading(false);
    }
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm('ลบสินค้านี้?')) return;

    try {
      setSaveLoading(true);
      if (!auth.currentUser) return;

      const updatedItems = items.filter((item) => item.id !== id);
      await updateDoc(doc(db, 'shops', auth.currentUser.uid), {
        items: updatedItems
      });

      setItems(updatedItems);
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('ลบไม่สำเร็จ');
    } finally {
      setSaveLoading(false);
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
      <section className="section">
        <h2 className="section-title">เพิ่มสินค้าใหม่</h2>
        <form onSubmit={addItem} className="content-panel space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="stat-label block mb-2">ชื่อสินค้า</label>
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="น้ำ, ขนม, กาแฟ..."
                className="input-field"
              />
            </div>
            <div>
              <label className="stat-label block mb-2">ราคา (฿)</label>
              <input
                type="number"
                step="0.01"
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(e.target.value)}
                placeholder="10"
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" disabled={saveLoading} className="btn-cta-amber max-w-sm">
            {saveLoading ? 'กำลังบันทึก...' : 'เพิ่มสินค้า'}
          </button>
        </form>
      </section>

      <section className="section">
        <h2 className="section-title">สินค้าทั้งหมด ({items.length})</h2>
        <div className="content-panel">
          {items.length > 0 ? (
            <ul>
              {items.map((item) => (
                <li key={item.id} className="list-row">
                  {editingId === item.id ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="input-field"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={editingPrice}
                        onChange={(e) => setEditingPrice(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-lg">{item.name}</p>
                      <p className="text-amber-700 font-semibold">฿{item.price.toFixed(2)}</p>
                    </div>
                  )}

                  <div className="flex gap-3 shrink-0">
                    {editingId === item.id ? (
                      <>
                        <button
                          type="button"
                          onClick={updateItem}
                          disabled={saveLoading}
                          className="btn-secondary"
                        >
                          บันทึก
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="btn-ghost"
                        >
                          ยกเลิก
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => navigateWithTransition(navigate, `/costs?itemId=${item.id}`)}
                          className="btn-secondary text-rose-700 border-rose-200 hover:bg-rose-50"
                        >
                          ต้นทุน
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingName(item.name);
                            setEditingPrice(item.price.toString());
                          }}
                          className="btn-secondary"
                        >
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
                          disabled={saveLoading}
                          className="btn-danger"
                        >
                          ลบ
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-neutral-600 py-4 text-center">
              ยังไม่มีสินค้า — เพิ่มรายการด้านบนก่อนไปบันทึกขาย
            </p>
          )}
        </div>
      </section>
    </>
  );
}
