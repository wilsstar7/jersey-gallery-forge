export function Newsletter() {
  return (
    <section className="bg-ink text-white py-24 md:py-32">
      <div className="container-swiss">
        <div className="max-w-2xl mx-auto text-center">
          <div className="eyebrow text-[var(--gold)] mb-6">Newsletter</div>
          <h2 className="text-display">Jangan Lewatkan Jersey Langka Berikutnya.</h2>
          <p className="mt-6 text-[16px] md:text-[17px] text-white/60 max-w-lg mx-auto leading-relaxed">
            Daftar untuk akses prioritas ke restock vintage, edisi terbatas, dan promo eksklusif khusus subscriber.
          </p>

          <form onSubmit={(e) => e.preventDefault()} className="mt-12 grid grid-cols-[1fr_auto] gap-2 max-w-md mx-auto">
            <input
              type="email"
              required
              placeholder="alamat@email.com"
              className="bg-white/5 border border-white/15 rounded-full px-6 py-4 text-[14px] placeholder:text-white/40 focus:outline-none focus:border-[var(--gold)] transition-colors min-w-0"
            />
            <button type="submit" className="bg-[var(--gold)] text-ink px-6 sm:px-8 py-4 rounded-full text-[13px] font-semibold hover:bg-white transition-colors whitespace-nowrap">
              Berlangganan
            </button>
          </form>
          <p className="mt-4 text-[12px] text-white/40">Tanpa spam. Berhenti berlangganan kapan saja.</p>
        </div>
      </div>
    </section>
  );
}
