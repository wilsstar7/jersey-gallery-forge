const CLUBS = [
  "Real Madrid", "Barcelona", "Man United", "Liverpool",
  "Arsenal", "Chelsea", "AC Milan", "Inter",
  "Juventus", "Bayern Munich", "PSG", "Ajax",
];

export function Clubs() {
  return (
    <section className="bg-background py-20 md:py-28 border-y border-border">
      <div className="container-swiss">
        <div className="grid grid-cols-12 gap-6 mb-14 items-end">
          <div className="col-span-12 lg:col-span-8">
            <div className="eyebrow text-muted-foreground mb-4">07 — Featured Clubs</div>
            <h2 className="text-section">Klub favorit Anda, semuanya di sini.</h2>
          </div>
          <p className="col-span-12 lg:col-span-4 text-[14px] text-muted-foreground lg:text-right">
            Lebih dari 120 klub dari seluruh dunia.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 border-t border-l border-border">
          {CLUBS.map((c) => (
            <a key={c} href="#" className="group aspect-[4/3] flex items-center justify-center border-r border-b border-border p-6 text-center text-muted-foreground hover:text-[var(--field)] hover:bg-[var(--neutral-soft)] transition-colors">
              <span className="text-[14px] md:text-[15px] font-semibold tracking-tight transition-transform group-hover:scale-105">{c}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
