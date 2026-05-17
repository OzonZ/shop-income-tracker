import { useEffect, useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.removeItem('isAdmin');
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (email === 'admin1' && password === '977254') {
      localStorage.setItem('isAdmin', 'true');
      window.location.href = '/admin';
      return;
    }

    localStorage.removeItem('isAdmin');

    try {
      if (isSignUp) {
        if (!shopName.trim()) {
          setError('กรุณาใส่ชื่อร้าน');
          setLoading(false);
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        await setDoc(doc(db, 'shops', userCredential.user.uid), {
          shopName: shopName.trim(),
          email: email,
          createdAt: new Date(),
          items: []
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="login-brand-badge">ร้านค้าเล็ก</span>
          <h1 className="login-title">บันทึกรายรับ</h1>
          <p className="login-subtitle">
            {isSignUp ? 'สมัครใช้งานร้านใหม่' : 'เข้าสู่ระบบเพื่อบันทึกยอดขาย'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="login-form">
          {isSignUp && (
            <div className="login-field">
              <label htmlFor="shopName">ชื่อร้าน</label>
              <input
                id="shopName"
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="เช่น ร้านป้าแดง"
                className="login-input"
                autoComplete="organization"
              />
            </div>
          )}

          <div className="login-field">
            <label htmlFor="email">อีเมล</label>
            <input
              id="email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="login-input"
              autoComplete="email"
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">รหัสผ่าน</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="อย่างน้อย 6 ตัวอักษร"
              className="login-input"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
            />
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="login-submit">
            {loading ? 'กำลังดำเนินการ...' : isSignUp ? 'สมัครใช้งาน' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <p className="login-switch">
          {isSignUp ? 'มีบัญชีแล้ว?' : 'ยังไม่มีบัญชี?'}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
          >
            {isSignUp ? 'เข้าสู่ระบบ' : 'สมัครใหม่'}
          </button>
        </p>
      </div>
    </div>
  );
}
