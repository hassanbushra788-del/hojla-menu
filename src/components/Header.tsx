export function Header() {
  return (
    <header className="header-gold-sheen relative border-b border-[rgba(212,175,55,0.18)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 pb-5 sm:pt-7 sm:pb-6">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-2xl border border-[#D4AF37]/40 bg-[#FAF6EC] p-1.5 shadow-[0_8px_24px_-10px_rgba(212,175,55,0.3)] flex items-center justify-center overflow-hidden">
            <img
              src="/assets/aistudio/logo_2510b74a.png"
              alt="شعار مركز هجلة عرفة التجاري"
              className="h-full w-full object-contain mix-blend-multiply"
            />
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#F5F5F0] truncate">
            هجلة عرفة التجاري
          </h1>
        </div>
      </div>

      {/* Subtle gold sheen hairline */}
      <div
        className="h-[1px] w-full bg-gradient-to-l from-transparent via-[#D4AF37]/65 to-transparent"
        aria-hidden="true"
      />
    </header>
  );
}
