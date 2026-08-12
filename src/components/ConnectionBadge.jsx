function ConnectionBadge({ status }) {
  const statusText = {
    CONNECTING: "Connecting",
    CONNECTED: "Connected",
    DISCONNECTED: "Disconnected",
  };

  return (
    <div
      className={`connection-badge connection-${status.toLowerCase()}`}
      role="status"
      aria-label={`Connection status: ${statusText[status]}`}
    >
      <span
        className="connection-dot"
        aria-hidden="true"
      />

      <span>{statusText[status]}</span>
    </div>
  );
}

export default ConnectionBadge;