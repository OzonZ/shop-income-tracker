import { useState, useEffect, useMemo } from 'react';
import { db } from '../firebase';
import { collection, getDocs, doc, deleteDoc, updateDoc, setDoc } from 'firebase/firestore';

interface Item {
  id: string;
  name: string;
  price: number;
}

interface Shop {
  id: string;
  shopName: string;
  email: string;
  items: Item[];
}

interface Sale {
  id: string;
  shopId: string;
  itemName: string;
  price: number;
  quantity: number;
  total: number;
  timestamp: { toDate?: () => Date; toMillis?: () => number };
  userId?: string;
}

type AdminTab = 'shops' | 'sales';

export default function AdminDashboard() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('shops');

  const [newShopEmail, setNewShopEmail] = useState('');
  const [newShopName, setNewShopName] = useState('');
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const totalRevenue = useMemo(
    () => sales.reduce((sum, s) => sum + (s.total || 0), 0),
    [sales]
  );

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const shopsSnapshot = await getDocs(collection(db, 'shops'));
      const shopsData: Shop[] = [];
      shopsSnapshot.forEach((docSnap) => {
        shopsData.push({ id: docSnap.id, ...docSnap.data() } as Shop);
      });
      setShops(shopsData);

      const salesSnapshot = await getDocs(collection(db, 'sales'));
      const salesData: Sale[] = [];
      salesSnapshot.forEach((docSnap) => {
        salesData.push({ id: docSnap.id, ...docSnap.data() } as Sale);
      });
      salesData.sort((a, b) => {
        const aMs = a.timestamp?.toMillis?.() ?? 0;
        const bMs = b.timestamp?.toMillis?.() ?? 0;
        return bMs - aMs;
      });
      setSales(salesData);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    window.location.href = '/login';
  };

  const addShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShopEmail || !newShopName) return;
    try {
      const dummyId = 'shop_' + Date.now().toString();
      await setDoc(doc(db, 'shops', dummyId), {
        shopName: newShopName,
        email: newShopEmail,
        createdAt: new Date(),
        items: []
      });
      setNewShopEmail('');
      setNewShopName('');
      loadAdminData();
    } catch (error) {
      console.error('Error adding shop:', error);
      alert('เพิ่มร้านไม่สำเร็จ');
    }
  };

  const deleteShop = async (id: string) => {
    if (!window.confirm('ลบร้านนี้และข้อมูลที่เกี่ยวข้อง?')) return;
    try {
      await deleteDoc(doc(db, 'shops', id));
      loadAdminData();
      if (selectedShopId === id) setSelectedShopId(null);
    } catch (error) {
      console.error('Error deleting shop:', error);
      alert('ลบร้านไม่สำเร็จ');
    }
  };

  const editProduct = async (shopId: string, items: Item[], itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const newName = prompt('ชื่อสินค้าใหม่:', item.name);
    const newPriceStr = prompt('ราคาใหม่ (฿):', item.price.toString());
    if (!newName || !newPriceStr) return;
    const newPrice = parseFloat(newPriceStr);
    if (isNaN(newPrice)) return alert('ราคาไม่ถูกต้อง');

    const updatedItems = items.map(i =>
      i.id === itemId ? { ...i, name: newName, price: newPrice } : i
    );
    try {
      await updateDoc(doc(db, 'shops', shopId), { items: updatedItems });
      loadAdminData();
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  const deleteProduct = async (shopId: string, items: Item[], itemId: string) => {
    if (!window.confirm('ลบสินค้านี้?')) return;
    const updatedItems = items.filter(i => i.id !== itemId);
    try {
      await updateDoc(doc(db, 'shops', shopId), { items: updatedItems });
      loadAdminData();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const deleteSale = async (saleId: string) => {
    if (!window.confirm('ลบรายการขายนี้? ไม่สามารถกู้คืนได้')) return;
    try {
      await deleteDoc(doc(db, 'sales', saleId));
      loadAdminData();
    } catch (error) {
      console.error('Error deleting sale:', error);
      alert('ลบรายการไม่สำเร็จ');
    }
  };

  if (loading) {
    return (
      <div className="page-bg-admin flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-700 mx-auto mb-4" />
          <p className="text-neutral-600 font-medium">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-bg-admin min-h-screen flex flex-col">
      <header className="page-header-admin shrink-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
              ผู้ดูแลระบบ
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">แผงควบคุม Admin</h1>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={loadAdminData}
              className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              โหลดใหม่
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="font-semibold rounded-xl px-4 py-2.5 bg-white text-slate-800 hover:bg-indigo-50 transition-colors"
            >
              ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="admin-stat-card">
            <p className="stat-label">ร้านค้าทั้งหมด</p>
            <p className="text-3xl font-bold text-indigo-800 mt-1">{shops.length}</p>
          </div>
          <div className="admin-stat-card !border-l-violet-500">
            <p className="stat-label">รายการขาย</p>
            <p className="text-3xl font-bold text-violet-800 mt-1">{sales.length}</p>
          </div>
          <div className="admin-stat-card !border-l-emerald-500">
            <p className="stat-label">ยอดขายรวม</p>
            <p className="text-3xl font-bold text-emerald-800 mt-1 tabular-nums">
              ฿{totalRevenue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('shops')}
            className={activeTab === 'shops' ? 'tab-admin tab-admin-active' : 'tab-admin'}
          >
            จัดการร้าน ({shops.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sales')}
            className={activeTab === 'sales' ? 'tab-admin tab-admin-active' : 'tab-admin'}
          >
            รายการขาย ({sales.length})
          </button>
        </div>

        {activeTab === 'shops' && (
          <section className="space-y-6">
            <div className="content-panel">
              <h2 className="section-title">เพิ่มร้านใหม่</h2>
              <form onSubmit={addShop} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="stat-label block mb-2">ชื่อร้าน</label>
                    <input
                      type="text"
                      placeholder="ชื่อร้าน"
                      value={newShopName}
                      onChange={(e) => setNewShopName(e.target.value)}
                      className="input-field-admin"
                    />
                  </div>
                  <div>
                    <label className="stat-label block mb-2">อีเมล</label>
                    <input
                      type="text"
                      placeholder="อีเมลร้าน"
                      value={newShopEmail}
                      onChange={(e) => setNewShopEmail(e.target.value)}
                      className="input-field-admin"
                    />
                  </div>
                </div>
                <button type="submit" className="btn-cta-admin max-w-xs">
                  เพิ่มร้าน
                </button>
              </form>
            </div>

            <div className="content-panel">
              <h2 className="section-title">รายชื่อร้าน</h2>
              {shops.length > 0 ? (
                <ul className="divide-y divide-neutral-100">
                  {shops.map(shop => (
                    <li key={shop.id} className="py-5">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                          <p className="font-bold text-lg text-neutral-900">{shop.shopName}</p>
                          <p className="text-sm text-neutral-500">{shop.email}</p>
                          <p className="text-xs text-neutral-400 mt-1 font-mono">ID: {shop.id}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedShopId(selectedShopId === shop.id ? null : shop.id)
                            }
                            className="btn-secondary"
                          >
                            {selectedShopId === shop.id ? 'ซ่อนสินค้า' : 'ดูสินค้า'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteShop(shop.id)}
                            className="btn-secondary text-red-700 border-red-200 hover:bg-red-50"
                          >
                            ลบร้าน
                          </button>
                        </div>
                      </div>

                      {selectedShopId === shop.id && (
                        <div className="mt-4 pt-4 border-t border-neutral-100">
                          <p className="stat-label mb-3">
                            สินค้าใน {shop.shopName} ({shop.items?.length ?? 0})
                          </p>
                          {shop.items && shop.items.length > 0 ? (
                            <ul className="space-y-2">
                              {shop.items.map(item => (
                                <li
                                  key={item.id}
                                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-2 px-3 rounded-xl bg-neutral-50"
                                >
                                  <span className="font-medium">
                                    {item.name}{' '}
                                    <span className="text-indigo-700 font-bold">
                                      ฿{item.price}
                                    </span>
                                  </span>
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => editProduct(shop.id, shop.items, item.id)}
                                      className="btn-secondary text-sm py-1.5"
                                    >
                                      แก้ไข
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        deleteProduct(shop.id, shop.items, item.id)
                                      }
                                      className="btn-secondary text-sm py-1.5 text-red-700 border-red-200"
                                    >
                                      ลบ
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-neutral-500 text-sm">ยังไม่มีสินค้า</p>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-neutral-500 py-4 text-center">ยังไม่มีร้านในระบบ</p>
              )}
            </div>
          </section>
        )}

        {activeTab === 'sales' && (
          <section className="content-panel">
            <h2 className="section-title">บันทึกการขายทั้งหมด</h2>
            {sales.length > 0 ? (
              <div className="overflow-x-auto -mx-1">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>วันเวลา</th>
                      <th>ร้าน (User ID)</th>
                      <th>สินค้า</th>
                      <th>จำนวน</th>
                      <th>ราคา</th>
                      <th>รวม</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map(sale => (
                      <tr key={sale.id}>
                        <td className="text-neutral-500 text-sm whitespace-nowrap">
                          {sale.timestamp?.toDate
                            ? sale.timestamp.toDate().toLocaleString('th-TH')
                            : '—'}
                        </td>
                        <td className="text-xs font-mono max-w-[120px] truncate">
                          {sale.userId || '—'}
                        </td>
                        <td className="font-semibold">{sale.itemName}</td>
                        <td>{sale.quantity}</td>
                        <td>฿{sale.price}</td>
                        <td className="font-bold text-indigo-700">฿{sale.total}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => deleteSale(sale.id)}
                            className="btn-secondary text-sm text-red-700 border-red-200 py-1.5"
                          >
                            ลบ
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-neutral-500 py-8 text-center">ยังไม่มีรายการขาย</p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
