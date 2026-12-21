import { Link } from "react-router-dom";
import "./StateMessage.css";

const ICONS = {
  bag: (
    <>
      <path d="M6 8h36l-3 28H9L6 8z" />
      <path d="M17 8V6a7 7 0 0 1 14 0v2" />
    </>
  ),
  cart: (
    <>
      <circle cx="14" cy="38" r="3" />
      <circle cx="34" cy="38" r="3" />
      <path d="M5 7h6l5 22h22l4-15H13" />
    </>
  ),
  search: (
    <>
      <circle cx="21" cy="21" r="12" />
      <path d="M30 30l12 12" />
    </>
  ),
  alert: (
    <>
      <circle cx="24" cy="24" r="18" />
      <path d="M24 15v12" />
      <path d="M24 33h.01" />
    </>
  ),
  check: (
    <>
      <circle cx="24" cy="24" r="18" />
      <path d="M15 24l6 6 12-13" />
    </>
  ),
};

export default function StateMessage({
  icon = "bag",
  eyebrow,
  title,
  text,
  action,
  secondaryAction,
  className = "",
}) {
  const renderAction = (item, isSecondary = false) => {
    if (!item) return null;

    const className = isSecondary ? "btn btn--ghost" : "btn btn--primary";

    if (item.to) {
      return (
        <Link to={item.to} className={className}>
          {item.label}
        </Link>
      );
    }

    return (
      <button type="button" className={className} onClick={item.onClick}>
        {item.label}
      </button>
    );
  };

  return (
    <div className={`state-message ${className}`.trim()}>
      <div className="state-message__icon">
        <svg
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {ICONS[icon] || ICONS.bag}
        </svg>
      </div>

      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 className="state-message__title">{title}</h2>
      {text && <p className="state-message__text">{text}</p>}

      {(action || secondaryAction) && (
        <div className="state-message__actions">
          {renderAction(action)}
          {renderAction(secondaryAction, true)}
        </div>
      )}
    </div>
  );
}
