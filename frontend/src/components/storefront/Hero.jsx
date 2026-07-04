export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-inner">
        <div>
          <span className="hero-eyebrow">// One thrift at a time — as seen on Instagram Reels</span>
          <h1>
            Worn in.<br />Never <em>worn out.</em>
          </h1>
          <p>
            Rare finds, real fabric, zero waste. Every piece is one of one — if you saw it on our
            reels, it might already be gone, so grab it before someone else does.
          </p>
          <div className="hero-ctas">
            <a href="#shop" className="btn btn-primary">Shop the rack</a>
            <a href="https://www.instagram.com/thriftopia.hub_" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Watch our reels ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
