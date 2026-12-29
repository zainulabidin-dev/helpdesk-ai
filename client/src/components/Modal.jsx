import Icon from "./Icon.jsx";
export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header><h3>{title}</h3><button className="btn ghost icon-btn" onClick={onClose} aria-label="Close dialog"><Icon name="x" /></button></header>
        {children}
      </div>
    </div>
  );
}
