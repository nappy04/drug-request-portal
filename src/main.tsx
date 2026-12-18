import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

/**
 * โหมดแอปเต็มจอ
 * - --app-h = ความสูงที่มองเห็นจริง (visualViewport) เพื่อให้เลย์เอาต์ไม่ถูกคีย์บอร์ดบัง/ไม่เลื่อนทั้งหน้า
 * - .kb-open = คีย์บอร์ดเปิดอยู่ → ซ่อนแท็บล่างให้มีที่พิมพ์
 */
(() => {
  const root = document.documentElement;
  const vv = window.visualViewport;
  let baseH = vv?.height ?? window.innerHeight;
  let baseW = vv?.width ?? window.innerWidth;

  const sync = () => {
    const h = vv?.height ?? window.innerHeight;
    const w = vv?.width ?? window.innerWidth;

    // หมุนจอ → วัดความสูงอ้างอิงใหม่
    if (Math.abs(w - baseW) > 40) {
      baseW = w;
      baseH = h;
    }
    baseH = Math.max(baseH, h);

    root.style.setProperty('--app-h', `${Math.round(h)}px`);
    root.classList.toggle('kb-open', h < baseH * 0.75);

    // iOS จะเลื่อนหน้าขึ้นเองตอนโฟกัสช่องกรอก → ดึงกลับ
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  };

  sync();
  vv?.addEventListener('resize', sync);
  vv?.addEventListener('scroll', sync);
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', () => window.setTimeout(sync, 250));

  // กันซูมด้วยสองนิ้ว (iOS)
  document.addEventListener('gesturestart', (e) => e.preventDefault());
})();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// ติดตั้งเป็นแอป + เปิดหน้าแรกได้แม้สัญญาณหลุดชั่วคราว (เฉพาะ production build)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* ไม่ต้องแจ้งผู้ใช้ */
    });
  });
}
