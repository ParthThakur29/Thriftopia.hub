export default function Header({ cartCount, onOpenCart }) {
  return (
    <header>
      <div className="nav">
        <div className="brand">
          THRIFTOPIA
        </div>
        <ul className="nav-links">
          <li><a href="#shop">Shop</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
        <div className="nav-actions">
          <button className="cart-btn" onClick={onOpenCart}>
            Cart <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
