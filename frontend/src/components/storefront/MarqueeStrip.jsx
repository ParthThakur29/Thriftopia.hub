export default function MarqueeStrip() {
  const baseItems = ["NEW DROPS EVERY WEEK", "DM TO RESERVE", "SHIPPING PAN-INDIA"];
  // Keep each marquee group wider than large viewports to avoid blank gaps while looping.
  const items = [...baseItems, ...baseItems, ...baseItems, ...baseItems];
  return (
    <div className="strip">
      <div className="strip-track">
        <div className="strip-group" aria-hidden="false">
          {items.map((t, i) => <span key={`a${i}`}>{t}</span>)}
        </div>
        <div className="strip-group" aria-hidden="true">
          {items.map((t, i) => <span key={`b${i}`}>{t}</span>)}
        </div>
      </div>
    </div>
  );
}
