import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import Navbar from '../components/Navbar';

interface Sale {
  id: string;
  itemName: string;
  price: number;
  quantity: number;
  total: number;
  timestamp: Timestamp;
}

export default function Analytics() {
  const navigate = useNavigate();
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [sales, setSales] = useState<Sale[]>([]);
  const [totalSales, setTotalSales] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSales();
  }, [selectedPeriod]);

  const loadSales = async () => {
    try {
      setLoading(true);
      if (!auth.currentUser) return;

      const now = new Date();
      let startDate: Date;

      switch (selectedPeriod) {
        case 'daily':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'weekly':
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 7);
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'monthly':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
      }

      const q = query(
        collection(db, 'sales'),
        where('userId', '==', auth.currentUser.uid)
      );

      const querySnapshot = await getDocs(q);
      const salesData: Sale[] = [];
      let total = 0;
      let count = 0;

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const saleTimestamp = data.timestamp?.toDate();

        if (saleTimestamp && saleTimestamp >= startDate) {
          salesData.push({
            id: doc.id,
            itemName: data.itemName,
            price: data.price,
            quantity: data.quantity,
            total: data.total,
            timestamp: data.timestamp
          });
          total += data.total;
          count += data.quantity;
        }
      });

      // Sort in memory (newest first)
      salesData.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis());

      setSales(salesData);
      setTotalSales(total);
      setItemCount(count);
    } catch (error) {
      console.error('Error loading sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPeriodLabel = () => {
    const now = new Date();
    switch (selectedPeriod) {
      case 'daily':
        return now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      case 'weekly':
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - 7);
        return `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      case 'monthly':
        return now.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-white"><p className="text-black text-xl">Loading...</p></div>;
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        <h2 className="text-3xl sm:text-4xl font-bold text-black mb-8">Sales Analytics</h2>

        {/* Period Selector */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setSelectedPeriod('daily')}
            className={`font-bold py-2 px-6 rounded-lg transition-all ${
              selectedPeriod === 'daily'
                ? 'bg-black text-white'
                : 'bg-gray-200 text-black hover:bg-gray-300'
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => setSelectedPeriod('weekly')}
            className={`font-bold py-2 px-6 rounded-lg transition-all ${
              selectedPeriod === 'weekly'
                ? 'bg-black text-white'
                : 'bg-gray-200 text-black hover:bg-gray-300'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setSelectedPeriod('monthly')}
            className={`font-bold py-2 px-6 rounded-lg transition-all ${
              selectedPeriod === 'monthly'
                ? 'bg-black text-white'
                : 'bg-gray-200 text-black hover:bg-gray-300'
            }`}
          >
            Monthly
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border-4 border-black rounded-lg p-6">
            <p className="text-black text-sm font-semibold mb-2">Period</p>
            <p className="text-xl font-bold text-black">{getPeriodLabel()}</p>
          </div>

          <div className="bg-white border-4 border-black rounded-lg p-6">
            <p className="text-black text-sm font-semibold mb-2">Total Sales</p>
            <p className="text-4xl font-bold text-black">฿{totalSales.toFixed(2)}</p>
          </div>

          <div className="bg-white border-4 border-black rounded-lg p-6">
            <p className="text-black text-sm font-semibold mb-2">Items Sold</p>
            <p className="text-4xl font-bold text-black">{itemCount}</p>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white border-4 border-black rounded-lg p-6">
          <h3 className="text-2xl font-bold text-black mb-4">
            Transactions ({sales.length})
          </h3>

          {sales.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b-2 border-black">
                  <tr>
                    <th className="text-black font-bold py-3 px-2">Date & Time</th>
                    <th className="text-black font-bold py-3 px-2">Item</th>
                    <th className="text-black font-bold py-3 px-2">Price</th>
                    <th className="text-black font-bold py-3 px-2">Qty</th>
                    <th className="text-black font-bold py-3 px-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-gray-300 hover:bg-gray-50">
                      <td className="text-gray-600 py-3 px-2 text-sm">
                        {transaction.timestamp?.toDate().toLocaleString()}
                      </td>
                      <td className="text-black py-3 px-2 font-semibold">{transaction.itemName}</td>
                      <td className="text-black py-3 px-2">฿{transaction.price}</td>
                      <td className="text-black py-3 px-2">{transaction.quantity}</td>
                      <td className="text-black font-bold py-3 px-2">฿{transaction.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No sales data for this period</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-black text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-800"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => navigate('/pos')}
            className="flex-1 bg-black text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-800"
          >
            Go to POS
          </button>
        </div>
      </div>
    </div>
  );
}
