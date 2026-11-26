const icons = {
  error: "✖",
  warning: "⚠",
  info: "ℹ",
};

export default function Notification({ notice, onClose }) {
  if (!notice) {
    return null;
  }

  return (
    <div className={`notice notice-${notice.type}`}>
      <div className="notice-body">
        <span className="notice-icon">{icons[notice.type]}</span>
        <div>
          <strong>{notice.title}</strong>
          <div>{notice.message}</div>
        </div>
      </div>
      <button className="btn" onClick={onClose}>
        Закрыть
      </button>
    </div>
  );
}
