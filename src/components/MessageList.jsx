import MessageItem from "./MessageItem";

function MessageList({ messages }) {
  return (
    <div className="message-list">
      {messages.map((message, index) => (
        <MessageItem
          key={message.id ?? `${message.timestamp}-${index}`}
          message={message}
        />
      ))}
    </div>
  );
}

export default MessageList;