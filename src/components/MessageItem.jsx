function MessageItem({ message }) {
  const text =
    typeof message?.text === "string"
      ? message.text
      : JSON.stringify(message);

  const timestamp = message?.timestamp
    ? new Date(message.timestamp).toLocaleTimeString()
    : new Date().toLocaleTimeString();

  return (
    <article className="message-item">
      <div className="message-meta">
        <span>Message</span>
        <time dateTime={message?.timestamp}>
          {timestamp}
        </time>
      </div>

      <p className="message-text">{text}</p>
    </article>
  );
}

export default MessageItem;