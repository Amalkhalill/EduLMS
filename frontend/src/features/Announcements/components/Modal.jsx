import { useEffect, useId, useRef } from "react";

function Modal({
  title,
  subtitle,
  onClose,
  busy = false,
  size = "md",
  children,
}) {
  const titleId = useId();
  const dialogRef = useRef(null);

  // Escape se band
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [busy, onClose]);

  // Modal khula ho to peeche ka page scroll na kare + focus modal par
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Sirf overlay par seedha click (modal ke andar se drag karke
  // bahar chhodne par band na ho)
  const handleOverlayMouseDown = (event) => {
    if (event.target === event.currentTarget && !busy) {
      onClose();
    }
  };

  return (
    <div
      className="announcement-modal-overlay"
      onMouseDown={handleOverlayMouseDown}
    >
      <div
        className={`announcement-modal ${
          size === "sm" ? "modal-sm" : ""
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        ref={dialogRef}
      >
        <div className="announcement-modal-header">
          <div>
            <h2 id={titleId}>{title}</h2>

            {subtitle && <p>{subtitle}</p>}
          </div>

          <button
            type="button"
            className="close-modal-btn"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

export default Modal;