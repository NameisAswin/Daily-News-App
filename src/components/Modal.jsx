import { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import './Modal.css';

export default function Modal({ title, onClose, children, variant }) {
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop animate-fadeIn"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`modal-box animate-fadeInUp${variant === 'danger' ? ' modal-danger' : ''}`}>
        <div className="modal-header">
          <div className="modal-title-row">
            {variant === 'danger' && (
              <AlertTriangle size={18} className="modal-danger-icon" />
            )}
            <h2 className="modal-title">{title}</h2>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
