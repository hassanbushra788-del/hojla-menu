export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-[rgba(212,175,55,0.18)] bg-[#0A0A09]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-right lg:px-8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl border border-[#D4AF37]/30 bg-[#FAF6EC] p-1 flex items-center justify-center">
            <img
              src="/assets/aistudio/logo_2510b74a.png"
              alt="شعار هجلة عرفة التجاري"
              className="h-full w-full object-contain mix-blend-multiply"
            />
          </div>
          <div>
            <p className="font-display text-sm font-extrabold text-[#F5F5F0]">
              هجلة عرفة التجاري
            </p>
            <p className="text-xs text-[#D4AF37]/75" dir="ltr">
              Hojla Arafa For Trading
            </p>
          </div>
        </div>

        <p className="text-xs text-[#A3A3A3]">
          © <span className="tabular-nums text-[#D4AF37]">{year}</span> هجلة عرفة التجاري. جميع الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
}
