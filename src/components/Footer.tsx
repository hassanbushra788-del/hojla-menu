export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-[#E4E7E3] bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-right lg:px-8">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/logo_2510b74a.png"
            alt="شعار هجلة عرفة التجاري"
            className="h-10 w-10 object-contain mix-blend-multiply"
          />
          <div>
            <p className="font-display text-sm font-extrabold text-[#0E2722]">
              هجلة عرفة التجاري
            </p>
            <p className="text-xs text-[#6E7A76]" dir="ltr">
              Hojla Arafa For Trading
            </p>
          </div>
        </div>

        <p className="text-xs text-[#586460]">
          © <span className="tabular-nums">{year}</span> هجلة عرفة التجاري. جميع الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
}
