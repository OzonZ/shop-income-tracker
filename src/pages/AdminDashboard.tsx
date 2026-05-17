import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  timestamp: any;
  userId?: string;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [shops, setShops] = useState<Shop[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  // States for adding/editing shop
  const [newShopEmail, setNewShopEmail] = useState('');
  const [newShopName, setNewShopName] = useState('');

  // States for products in selected shop
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const shopsSnapshot = await getDocs(collection(db, 'shops'));
      const shopsData: Shop[] = [];
      shopsSnapshot.forEach((doc) => {
        shopsData.push({ id: doc.id, ...doc.data() } as Shop);
      });
      setShops(shopsData);

      const salesSnapshot = await getDocs(collection(db, 'sales'));
      const salesData: Sale[] = [];
      salesSnapshot.forEach((doc) => {
        salesData.push({ id: doc.id, ...doc.data() } as Sale);
      });
      setSales(salesData.sort((a, b) => b.timestamp?.toMillis() - a.timestamp?.toMillis()));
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
      alert('Failed to add shop');
    }
  };

  const deleteShop = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this shop?')) return;
    try {
      await deleteDoc(doc(db, 'shops', id));
      loadAdminData();
      if (selectedShopId === id) setSelectedShopId(null);
    } catch (error) {
      console.error('Error deleting shop:', error);
      alert('Failed to delete shop');
    }
  };

  const updateProduct = async (shopId: string, items: Item[]) => {
    try {
      await updateDoc(doc(db, 'shops', shopId), { items });
      loadAdminData();
    } catch (error) {
      console.error('Error updating products:', error);
      alert('Failed to update products');
    }
  };

  const deleteProduct = (shopId: string, currentItems: Item[], productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    const newItems = currentItems.filter(item => item.id !== productId);
    updateProduct(shopId, newItems);
  };

  const editProduct = (shopId: string, currentItems: Item[], productId: string) => {
    const newName = window.prompt('Enter new product name:');
    if (!newName) return;
    const newPriceStr = window.prompt('Enter new product price:');
    if (!newPriceStr) return;
    const newPrice = parseFloat(newPriceStr);
    if (isNaN(newPrice) || newPrice <= 0) {
      alert('Invalid price');
      return;
    }

    const newItems = currentItems.map(item =>
      item.id === productId ? { ...item, name: newName, price: newPrice } : item
    );
    updateProduct(shopId, newItems);
  };

  const deleteSale = async (saleId: string) => {
    if (!window.confirm('Are you sure you want to delete this log/sale? This action cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'sales', saleId));
      loadAdminData(); // Refresh the list after deleting
    } catch (error) {
      console.error('Error deleting sale:', error);
      alert('Failed to delete sale');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading Admin Data...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex justify-between items-center bg-black text-white p-6 rounded-lg">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-600 px-4 py-2 rounded font-bold hover:bg-red-700">Logout</button>
        </div>

        {/* Shops Management */}
        <div className="bg-white p-6 rounded-lg shadow-md border-2 border-black">
          <h2 className="text-2xl font-bold mb-4">Shops Management</h2>
          <form onSubmit={addShop} className="flex gap-4 mb-6">
            <input
              type="text"
              placeholder="Shop Name"
              value={newShopName}
              onChange={(e) => setNewShopName(e.target.value)}
              className="border-2 border-black p-2 rounded flex-1"
            />
            <input
              type="text"
              placeholder="Shop Email"
              value={newShopEmail}
              onChange={(e) => setNewShopEmail(e.target.value)}
              className="border-2 border-black p-2 rounded flex-1"
            />
            <button type="submit" className="bg-green-600 text-white font-bold px-6 py-2 rounded hover:bg-green-700">Add Shop</button>
          </form>

          <div className="grid grid-cols-1 gap-4">
            {shops.map(shop => (
              <div key={shop.id} className="border-2 border-gray-300 p-4 rounded-lg flex flex-col md:flex-row justify-between md:items-center">
                <div>
                  <p className="font-bold text-lg">{shop.shopName}</p>
                  <p className="text-sm text-gray-600">{shop.email} (ID: {shop.id})</p>
                </div>
                <div className="flex gap-2 mt-4 md:mt-0">
                  <button onClick={() => setSelectedShopId(selectedShopId === shop.id ? null : shop.id)} className="bg-blue-600 text-white px-4 py-2 rounded font-bold">Manage Products</button>
                  <button onClick={() => deleteShop(shop.id)} className="bg-red-600 text-white px-4 py-2 rounded font-bold">Delete Shop</button>
                </div>

                {selectedShopId === shop.id && (
                  <div className="mt-4 w-full md:w-auto basis-full md:basis-auto border-t-2 pt-4">
                    <h3 className="font-bold mb-2">Products in {shop.shopName}</h3>
                    {shop.items && shop.items.length > 0 ? (
                      <ul className="space-y-2">
                        {shop.items.map(item => (
                          <li key={item.id} className="flex justify-between items-center bg-gray-50 p-2 rounded border">
                            <span>{item.name} - ฿{item.price}</span>
                            <div className="flex gap-2">
                              <button onClick={() => editProduct(shop.id, shop.items, item.id)} className="bg-yellow-500 text-white px-2 py-1 rounded font-bold text-sm">Edit</button>
                              <button onClick={() => deleteProduct(shop.id, shop.items, item.id)} className="bg-red-500 text-white px-2 py-1 rounded font-bold text-sm">Delete</button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-sm text-gray-500">No products</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* System Logs / All Sales */}
        <div className="bg-white p-6 rounded-lg shadow-md border-2 border-black">
          <h2 className="text-2xl font-bold mb-4">System LOGs (All Sales)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b-2 border-black bg-gray-50">
                <tr>
                  <th className="p-3">Time</th>
                  <th className="p-3">Shop ID (User)</th>
                  <th className="p-3">Item</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(sale => (
                  <tr key={sale.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 text-sm text-gray-600">{sale.timestamp?.toDate ? sale.timestamp.toDate().toLocaleString() : 'N/A'}</td>
                    <td className="p-3 text-sm">{sale.userId || 'Unknown'}</td>
                    <td className="p-3 font-semibold">{sale.itemName}</td>
                    <td className="p-3">{sale.quantity}</td>
                    <td className="p-3">฿{sale.price}</td>
                    <td className="p-3 font-bold">฿{sale.total}</td>
                    <td className="p-3">
                      <button
                        onClick={() => deleteSale(sale.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded font-bold text-sm hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sales.length === 0 && <p className="text-center py-4 text-gray-500">No logs found.</p>}
          </div>
        </div>

      </div>
    </div>
  );
}
