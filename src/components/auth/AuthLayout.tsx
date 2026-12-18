import type { ReactNode } from 'react';
import { Activity, ClipboardList, Pill, ShieldCheck } from 'lucide-react';

const points = [
  { icon: ShieldCheck, text: 'คลังยาตรวจสอบก่อนจ่าย' },
  { icon: Activity, text: 'ใช้ยอดคลังเดียวกับระบบหลัก' },
  { icon: ClipboardList, text: 'ตรวจสอบประวัติใบเบิกได้' },
];

/** โครงหน้าเข้าสู่ระบบ/สมัคร: มือถือ = หัวสีเขียวอมฟ้า + การ์ดฟอร์ม, เดสก์ท็อป = แบ่งสองฝั่ง */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex h-full flex-col overflow-y-auto bg-background lg:grid lg:grid-cols-[1.05fr_1fr] lg:overflow-hidden">
      <section className="relative shrink-0 overflow-hidden bg-primary px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-16 text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:px-14 lg:py-14">
        <div className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-28 -left-12 size-60 rounded-full bg-white/8" />

        <div className="relative flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-white/18 ring-1 ring-white/25">
            <Pill className="size-6" />
          </div>
          <span className="text-sm font-semibold tracking-widest">DRUG REQUEST</span>
        </div>

        <div className="relative mt-8 lg:mt-0">
          <h1 className="text-2xl leading-snug font-semibold lg:text-4xl">
            ระบบขอเบิกยา
            <br />
            สำหรับเจ้าหน้าที่
          </h1>
          <p className="mt-2 text-sm text-primary-foreground/80 lg:text-base">
            ขอเบิกยาและติดตามสถานะการจ่ายยาของหน่วยงาน
          </p>
          <ul className="mt-6 hidden gap-3 lg:grid">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-primary-foreground/90">
                <span className="grid size-8 place-items-center rounded-lg bg-white/15">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="hidden lg:block" />
      </section>

      <section className="relative -mt-8 flex flex-1 justify-center rounded-t-[2rem] bg-background px-5 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] lg:mt-0 lg:items-center lg:overflow-y-auto lg:rounded-none lg:px-10">
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </main>
  );
}
