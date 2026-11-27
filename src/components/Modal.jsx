export default function Modal({ title, children, onClose, wide = false }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className={`modal ${wide ? 'modal--wide' : ''}`} onMouseDown={e=>e.stopPropagation()}><div className="modal__header"><h2>{title}</h2><button className="icon-button" onClick={onClose}>✕</button></div>{children}</div></div>
}
