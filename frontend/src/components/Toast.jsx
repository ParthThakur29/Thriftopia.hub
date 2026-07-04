export default function Toast({ message, show, className = "toast" }) {
  return (
    <div className={`${className}${show ? " show" : ""}`}>{message}</div>
  );
}
