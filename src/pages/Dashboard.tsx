import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc, collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import Navbar from '../components/Navbar';

interface Sale {
  id: string;
  itemName: string;
  price: number;
  quantity: number;
  total: number;
  timestamp: Timestamp;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [shopName, setShopName] = useState('');
  const [todaySales, setTodaySales] = useState(0);
  const [todayTransactions, setTodayTransactions] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      if (!auth.currentUser) return;

      // Get shop data
      const shopDoc = await getDoc(doc(db, 'shops', auth.currentUser.uid));
      if (shopDoc.exists()) {
        setShopName(shopDoc.data().shopName);
      }

      // Get today's sales
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

      const q = query(
        collection(db, 'sales'),
        where('userId', '==', auth.currentUser.uid)
      );

      const querySnapshot = await getDocs(q);
      const sales: Sale[] = [];
      let totalSales = 0;

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const saleTimestamp = data.timestamp?.toDate();
        
        if (saleTimestamp && saleTimestamp >= startOfDay && saleTimestamp < endOfDay) {
          sales.push({
            id: doc.id,
            ...data as any
          });
          totalSales += data.total;
        }
      });

      // Sort in memory (newest first)
      sales.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis());

      setTodaySales(totalSales);
      setTodayTransactions(sales);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-white"><p className="text-black text-xl">Loading...</p></div>;
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar onLogout={handleLogout} />

      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-black mb-2">{shopName}</h2>
          <p className="text-gray-600">Welcome back! Here's your sales overview.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white border-4 border-black rounded-lg p-6 sm:p-8">
            <p className="text-black text-lg font-semibold mb-2">Today's Sales</p>
            <p className="text-4xl sm:text-5xl font-bold text-black">
              ฿{todaySales.toFixed(2)}
            </p>
            <p className="text-sm text-gray-600 mt-2">{todayTransactions.length} transactions</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/pos')}
              className="bg-black text-white font-bold py-4 px-6 rounded-lg hover:bg-gray-800 transition-all text-center"
            >
              <p className="text-2xl mb-2">→</p>
              <p>Quick Sale</p>
            </button>
            <button
              onClick={() => navigate('/analytics')}
              className="bg-black text-white font-bold py-4 px-6 rounded-lg hover:bg-gray-800 transition-all text-center"
            >
              <p className="text-2xl mb-2">📊</p>
              <p>Analytics</p>
            </button>
            <button
              onClick={() => navigate('/settings')}
              className="bg-black text-white font-bold py-4 px-6 rounded-lg hover:bg-gray-800 transition-all text-center"
            >
              <p className="text-2xl mb-2">⚙️</p>
              <p>Settings</p>
            </button>
            <button
              onClick={loadDashboardData}
              className="bg-black text-white font-bold py-4 px-6 rounded-lg hover:bg-gray-800 transition-all text-center"
            >
              <p className="text-2xl mb-2">🔄</p>
              <p>Refresh</p>
            </button>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white border-4 border-black rounded-lg p-6">
          <h3 className="text-2xl font-bold text-black mb-4">Today's Transactions</h3>
          {todayTransactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b-2 border-black">
                  <tr>
                    <th className="text-black font-bold py-3 px-2">Item</th>
                    <th className="text-black font-bold py-3 px-2">Price</th>
                    <th className="text-black font-bold py-3 px-2">Qty</th>
                    <th className="text-black font-bold py-3 px-2">Total</th>
                    <th className="text-black font-bold py-3 px-2">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {todayTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-gray-300 hover:bg-gray-50">
                      <td className="text-black py-3 px-2">{transaction.itemName}</td>
                      <td className="text-black py-3 px-2">฿{transaction.price}</td>
                      <td className="text-black py-3 px-2">{transaction.quantity}</td>
                      <td className="text-black font-semibold py-3 px-2">฿{transaction.total.toFixed(2)}</td>
                      <td className="text-gray-600 py-3 px-2 text-sm">
                        {transaction.timestamp?.toDate().toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No transactions today yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
