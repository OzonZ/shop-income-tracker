import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

export default function SimplePOS() {
  const [status, setStatus] = useState('');
  const [statusColor, setStatusColor] = useState('text-green-600');

  const recordSale = async (price: number) => {
    setStatus('กำลังบันทึก...');
    setStatusColor('text-gray-500');

    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setStatus('กรุณาเข้าสู่ระบบก่อน!');
        setStatusColor('text-red-600');
        return;
      }

      await addDoc(collection(db, 'sales'), {
        itemName: 'pp',
        price: Number(price),
        quantity: 1,
        timestamp: serverTimestamp(),
        total: Number(price) * 1,
        userId: currentUser.uid,
      });

      setStatus(`คีย์ยอดสำเร็จ: +${price} บาท`);
      setStatusColor('text-green-600');

      setTimeout(() => setStatus(''), 2000);
    } catch (error) {
      console.error('Firebase Error: ', error);
      setStatus('เกิดข้อผิดพลาด บันทึกไม่สำเร็จ!');
      setStatusColor('text-red-600');
    }
  };

  return (
    <div className="bg-white text-black min-h-screen font-sans flex items-center justify-center">
      <div className="max-w-md w-full px-4 text-center">
        <h1 className="text-3xl font-black tracking-tight mb-2">บันทึกรายรับหน้าร้าน</h1>
        <p className="text-gray-500 text-sm mb-8">กดเลือกราคาตามสินค้าที่ลูกค้าซื้อ</p>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => recordSale(10)}
            className="h-28 bg-gray-100 border-4 border-black text-3xl font-black rounded-2xl active:bg-black active:text-white transition-colors duration-100 hover:bg-gray-200"
          >
            10 ฿
          </button>
          <button
            onClick={() => recordSale(20)}
            className="h-28 bg-gray-100 border-4 border-black text-3xl font-black rounded-2xl active:bg-black active:text-white transition-colors duration-100 hover:bg-gray-200"
          >
            20 ฿
          </button>
          <button
            onClick={() => recordSale(50)}
            className="h-28 bg-gray-100 border-4 border-black text-3xl font-black rounded-2xl active:bg-black active:text-white transition-colors duration-100 hover:bg-gray-200"
          >
            50 ฿
          </button>
          <button
            onClick={() => recordSale(100)}
            className="h-28 bg-gray-100 border-4 border-black text-3xl font-black rounded-2xl active:bg-black active:text-white transition-colors duration-100 hover:bg-gray-200"
          >
            100 ฿
          </button>
        </div>

        <p className={`mt-8 text-lg font-bold ${statusColor} min-h-[28px]`}>{status}</p>
      </div>
    </div>
  );
}
