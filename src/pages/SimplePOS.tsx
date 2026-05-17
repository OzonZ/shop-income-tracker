import { useState } from 'react';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

export default function SimplePOS() {
  const [status, setStatus] = useState('');
  const [statusColor, setStatusColor] = useState('text-neutral-500');

  const recordSale = async (amount: number) => {
    setStatus('Recording...');
    setStatusColor('text-neutral-500');

    try {
      const user = auth.currentUser;
      if (!user) {
        setStatus('Please log in first');
        setStatusColor('text-red-600');
        return;
      }

      await addDoc(collection(db, 'sales'), {
        itemName: `Quick sale ${amount}฿`,
        price: amount,
        quantity: 1,
        total: amount,
        userId: user.uid,
        timestamp: Timestamp.now()
      });

      setStatus(`Recorded ฿${amount}`);
      setStatusColor('text-green-700');
      setTimeout(() => setStatus(''), 2000);
    } catch (error) {
      console.error('Error recording sale:', error);
      setStatus('Failed to record');
      setStatusColor('text-red-600');
    }
  };

  const amounts = [10, 20, 50, 100];

  return (
    <div className="page-shell min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <h1 className="page-title">บันทึกรายรับหน้าร้าน</h1>
        <p className="page-subtitle mb-10">กดเลือกราคาตามสินค้าที่ลูกค้าซื้อ</p>

        <div className="grid grid-cols-2 gap-3">
          {amounts.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => recordSale(amount)}
              className="h-24 text-3xl font-bold tabular-nums border-b-4 border-black hover:bg-black hover:text-white active:bg-black active:text-white transition-colors"
            >
              {amount} ฿
            </button>
          ))}
        </div>

        <p className={`mt-10 text-lg font-medium min-h-[28px] ${statusColor}`}>{status}</p>
      </div>
    </div>
  );
}
