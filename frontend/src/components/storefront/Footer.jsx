export default function Footer() {
  return (
    <>
      <footer id="contact">
        <div className="wrap foot-grid">
          <div>
            <div className="foot-brand">THRIFTOPIA</div>
            <p style={{ fontSize: 13.5, color: "rgba(241,236,221,0.7)", maxWidth: "32ch", lineHeight: 1.6 }}>
              Thrifted clothing, curated by hand and shipped anywhere in India. Follow along for daily drops.
            </p>
          </div>
          <div className="foot-col">
            <h4>Shop</h4>
            <a href="#shop">All items</a>
            <a href="#about">Our story</a>
          </div>
          <div className="foot-col">
            <h4>Reach us</h4>
            <a href="https://www.instagram.com/thriftopia.hub_" target="_blank" rel="noopener noreferrer">Thriftopia.Hub_</a>
            <a href="mailto:thriftopia1111@gmail.com">thriftopia1111@gmail.com</a>
          </div>
        </div>
        <div className="wrap foot-bottom">
          <span>© 2026 THRIFTOPIA. All pieces one-of-one.</span>
          <span>Made with care, not mass production.</span>
        </div>
      </footer>

      <a className="wa-float" href="https://wa.me/+917487872270" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.5 14.4c-.3-.1-1.7-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.1.2-.3.3-.4.1-.2 0-.3 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4 0 1.4 1 2.8 1.2 3 .1.2 2.1 3.1 5 4.4.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 1.9-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3z" />
          <path d="M12 2C6.5 2 2 6.5 2 12c0 1.9.5 3.6 1.4 5.1L2 22l5-1.3c1.4.8 3.1 1.2 5 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18c-1.7 0-3.3-.5-4.6-1.3l-.3-.2-3 .8.8-2.9-.2-.3C3.9 14.7 3.5 13.4 3.5 12c0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5-3.8 8.5-8.5 8.5z" />
        </svg>
      </a>
    </>
  );
}
