import { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { usePageHeader } from '../context/PageMetaContext';

interface Sale {
  id: string;
  itemName: string;
  price: number;
  quantity: number;
  total: number;
  timestamp: Timestamp;
}

export default function Analytics() {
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

      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const saleTimestamp = data.timestamp?.toDate();

        if (saleTimestamp && saleTimestamp >= startDate) {
          salesData.push({
            id: docSnap.id,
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
    switch (selectedPeriod) {
      case 'daily':
        return 'วันนี้';
      case 'weekly':
        return '7 วันที่ผ่านมา';
      case 'monthly':
        return 'เดือนนี้';
    }
  };

  const periods: { key: 'daily' | 'weekly' | 'monthly'; label: string }[] = [
    { key: 'daily', label: 'วันนี้' },
    { key: 'weekly', label: '7 วัน' },
    { key: 'monthly', label: 'เดือนนี้' },
  ];

  usePageHeader({ subtitle: getPeriodLabel() });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-neutral-600 font-medium">กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <>
      <section className="section space-y-6">
        <div className="flex flex-wrap gap-2">
          {periods.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedPeriod(key)}
              className={selectedPeriod === key ? 'tab-period tab-period-active' : 'tab-period'}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="content-panel">
            <p className="stat-label">ยอดขายรวม</p>
            <p className="text-3xl font-bold tabular-nums text-violet-700 mt-1">
              ฿{totalSales.toFixed(2)}
            </p>
          </div>
          <div className="content-panel">
            <p className="stat-label">จำนวนชิ้น</p>
            <p className="text-3xl font-bold tabular-nums text-violet-700 mt-1">{itemCount}</p>
          </div>
          <div className="content-panel">
            <p className="stat-label">จำนวนรายการ</p>
            <p className="text-3xl font-bold tabular-nums text-violet-700 mt-1">{sales.length}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">รายการขาย ({sales.length})</h2>
        <div className="content-panel">
          {sales.length > 0 ? (
            <div className="sales-table-scroll overflow-x-auto -mx-1">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>วันเวลา</th>
                    <th>สินค้า</th>
                    <th>ราคา</th>
                    <th>จำนวน</th>
                    <th>รวม</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((transaction) => (
                    <tr key={transaction.id}>
                      <td className="text-neutral-500 text-sm">
                        {transaction.timestamp?.toDate().toLocaleString('th-TH')}
                      </td>
                      <td className="font-semibold">{transaction.itemName}</td>
                      <td>฿{transaction.price}</td>
                      <td>{transaction.quantity}</td>
                      <td className="font-bold text-violet-700">
                        ฿{transaction.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-neutral-600 py-6 text-center">ไม่มีข้อมูลในช่วงเวลานี้</p>
          )}
        </div>
      </section>
    </>
  );
}
