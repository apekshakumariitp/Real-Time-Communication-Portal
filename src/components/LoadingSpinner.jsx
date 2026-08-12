function LoadingSpinner() {
  return (
    <div
      className="loading-container"
      role="status"
      aria-live="polite"
    >
      <div className="spinner" aria-hidden="true" />

      <span>Establishing secure connection...</span>
    </div>
  );
}

export default LoadingSpinner;