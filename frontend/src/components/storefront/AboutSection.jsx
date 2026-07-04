export default function AboutSection() {
  return (
    <section className="about" id="about">
      <div className="about-inner">
        <div>
          <h2>Not a store. A rescue mission.</h2>
          <p>
            Thriftopia was built on a love for great fashion and inspired by the hard work and entrepreneurial spirit of our founder's father.
            
            From vintage gems and oversized tees to denim, hoodies, and streetwear essentials, every piece is carefully sourced and selected for its quality, character, and style.
            We believe great clothes deserve a second life and great style shouldn't come with a premium price tag.
            No mass production. No fast fashion. Just timeless pieces, good vibes, and clothing with a story to tell.
          </p>
          <div className="stat-row">
            <div className="stat"><b>500+</b><span>pieces rescued</span></div>
            <div className="stat"><b>30+</b><span>cities delivered</span></div>
            <div className="stat"><b>1-of-1</b><span>every single drop</span></div>
          </div>
        </div>
        <div className="hero-tag" style={{ transform: "rotate(-4deg)" }}>
          <div
            style={{
              width: 220,
              height: 220,
              border: "3px dashed #F1ECDD",
              padding: 12,
              boxSizing: "border-box",
              background: "#1f1b18"
            }}
          >
            <iframe
              title="Store location map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=73.3300278%2C20.8455833%2C73.3420278%2C20.8555833&layer=mapnik&marker=20.8505833%2C73.3360278"
              style={{ width: "100%", height: "calc(100% - 32px)", border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a
              href="https://maps.app.goo.gl/E8efrKGqzTgCzSCk7?g_st=ic"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open store location in Google Maps"
              style={{
                display: "block",
                marginTop: 8,
                textAlign: "center",
                color: "#D9A441",
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 12,
                letterSpacing: 0.6,
                textDecoration: "none"
              }}
            >
              OPEN IN GOOGLE MAPS
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
