import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, getDoc, collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { usePageHeader } from '../context/PageMetaContext';
import { navigateWithTransition } from '../lib/viewTransition';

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

      const shopDoc = await getDoc(doc(db, 'shops', auth.currentUser.uid));
      if (shopDoc.exists()) {
        setShopName(shopDoc.data().shopName);
      }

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

      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const saleTimestamp = data.timestamp?.toDate();

        if (saleTimestamp && saleTimestamp >= startOfDay && saleTimestamp < endOfDay) {
          sales.push({
            id: docSnap.id,
            ...data as Omit<Sale, 'id'>
          });
          totalSales += data.total;
        }
      });

      sales.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis());

      setTodaySales(totalSales);
      setTodayTransactions(sales);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  usePageHeader({
    title: shopName || 'ร้านของคุณ',
    subtitle: 'ยอดขายและรายการวันนี้',
  });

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
        <div className="content-panel">
          <p className="stat-label">ยอดขายวันนี้</p>
          <p className="stat-value mt-2 text-sky-700">฿{todaySales.toFixed(2)}</p>
          <p className="stat-meta">{todayTransactions.length} รายการ</p>

          <button
            type="button"
            onClick={() => navigateWithTransition(navigate, '/pos')}
            className="btn-cta-emerald mt-6 max-w-md"
          >
            บันทึกขาย — กดที่นี่
          </button>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={loadDashboardData}
            className="btn-secondary text-sm"
            title="โหลดข้อมูลใหม่"
          >
            โหลดใหม่
          </button>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">รายการขายวันนี้</h2>
        <div className="content-panel">
          {todayTransactions.length > 0 ? (
            <div className="sales-table-scroll overflow-x-auto -mx-1">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>สินค้า</th>
                    <th>ราคา</th>
                    <th>จำนวน</th>
                    <th>รวม</th>
                    <th>เวลา</th>
                  </tr>
                </thead>
                <tbody>
                  {todayTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td className="font-semibold">{transaction.itemName}</td>
                      <td>฿{transaction.price}</td>
                      <td>{transaction.quantity}</td>
                      <td className="font-bold text-sky-700">฿{transaction.total.toFixed(2)}</td>
                      <td className="text-neutral-500 text-sm">
                        {transaction.timestamp?.toDate().toLocaleTimeString('th-TH')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-neutral-600 py-4 text-center">
              ยังไม่มีรายการวันนี้ — กดปุ่ม &quot;บันทึกขาย&quot; ด้านบนเพื่อเริ่ม
            </p>
          )}
        </div>
      </section>
    </>
  );
}
