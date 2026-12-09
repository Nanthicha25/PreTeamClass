import { GraduationCap, BookOpen, ClipboardList, Columns3 } from 'lucide-react';

const features = [
  { icon: BookOpen, text: 'เข้าร่วมชั้นเรียน ดูประกาศและงานที่ได้รับมอบหมาย' },
  { icon: ClipboardList, text: 'ติดตามกำหนดส่งงานของทุกวิชา' },
  { icon: Columns3, text: 'วางแผนงานกลุ่มด้วยบอร์ดแบบ Trello' },
];

function Brand({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
        <GraduationCap size={22} />
      </div>
      <span className="text-xl font-semibold tracking-tight">TEAMCLASS</span>
    </div>
  );
}

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex bg-white font-sans text-gray-800">
      {/* ฝั่งซ้าย: ใช้สีเดียวกับหัวการ์ดวิชาในหน้าหลัก */}
      <aside className="hidden lg:flex w-[46%] max-w-xl flex-col justify-between p-12 text-white bg-gradient-to-br from-blue-500 via-blue-400 to-teal-400">
        <Brand />

        <div>
          <h2 className="text-3xl font-semibold leading-snug">
            จัดการชั้นเรียนและงานกลุ่ม
            <br />
            ไว้ในที่เดียว
          </h2>
          <ul className="mt-6 space-y-3 text-blue-50">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <Icon size={20} className="mt-0.5 shrink-0" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* การ์ดตัวอย่าง จำลองหน้าหลักของแอป */}
        <div className="relative h-40" aria-hidden="true">
          <div className="absolute left-0 bottom-0 w-56 rounded-xl bg-white text-gray-800 shadow-xl -rotate-3 overflow-hidden">
            <div className="h-14 px-4 pt-3 bg-gradient-to-r from-purple-500 to-pink-500">
              <p className="font-medium text-white">Subject1</p>
            </div>
            <p className="px-4 py-3 text-xs text-gray-500">ชื่ออาจารย์</p>
          </div>
          <div className="absolute left-36 bottom-5 w-56 rounded-xl bg-white text-gray-800 shadow-xl rotate-3 overflow-hidden">
            <div className="h-14 px-4 pt-3 bg-gradient-to-r from-blue-400 to-teal-400">
              <p className="font-medium text-white">Subject2</p>
            </div>
            <p className="px-4 py-3 text-xs text-gray-500">ครบกำหนด วันเสาร์ 23:59</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 text-blue-600">
            <Brand />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
