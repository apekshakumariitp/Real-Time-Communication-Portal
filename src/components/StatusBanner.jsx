function StatusBanner({ message }) {
  if (!message) {
    return null;
  }

  return (
    <div
      className="status-banner"
      role="alert"
      aria-live="assertive"
    >
      <span aria-hidden="true">!</span>

      <span>{message}</span>
    </div>
  );
}

export default StatusBanner;