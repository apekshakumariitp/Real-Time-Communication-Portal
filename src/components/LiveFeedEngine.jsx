import { useEffect, useRef, useState } from "react";

import MessageInput from "./MessageInput";
import MessageList from "./MessageList";
import StatusBanner from "./StatusBanner";
import ConnectionBadge from "./ConnectionBadge";
import LoadingSpinner from "./LoadingSpinner";

import useAnalytics from "../hooks/useAnalytics";
import useAutoScroll from "../hooks/useAutoScroll";

import {
  CONNECTION_STATUS,
  WS_URL,
} from "../utils/constants";

import { getReconnectDelay } from "../utils/reconnect";
import { sanitizeText } from "../utils/sanitize";

function LiveFeedEngine() {
  const [connectionStatus, setConnectionStatus] = useState(
    CONNECTION_STATUS.CONNECTING
  );

  const [messageLog, setMessageLog] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");

  const socketRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const isUnmountedRef = useRef(false);

  const { trackEvent } = useAnalytics();
  const { containerRef, scrollToBottom } = useAutoScroll();

  useEffect(() => {
    isUnmountedRef.current = false;

    const connectWebSocket = () => {
      if (isUnmountedRef.current) {
        return;
      }

      setConnectionStatus(CONNECTION_STATUS.CONNECTING);

      const ws = new WebSocket(WS_URL);
      socketRef.current = ws;

      ws.onopen = () => {
        if (isUnmountedRef.current) {
          ws.close();
          return;
        }

        console.log("WebSocket connected");

        setConnectionStatus(CONNECTION_STATUS.CONNECTED);
        setStatusMessage("");

        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        if (isUnmountedRef.current) {
          return;
        }

        let incomingMessage;

        try {
          const parsedData = JSON.parse(event.data);

          incomingMessage = {
            id: crypto.randomUUID(),
            type: parsedData?.type ?? "message",
            text: sanitizeText(
              parsedData?.text ??
                parsedData?.message ??
                event.data
            ),
            timestamp:
              parsedData?.timestamp ??
              new Date().toISOString(),
          };
        } catch {
          incomingMessage = {
            id: crypto.randomUUID(),
            type: "message",
            text: sanitizeText(event.data),
            timestamp: new Date().toISOString(),
          };
        }

        if (!incomingMessage.text) {
          return;
        }

        // Functional state update — required by TRD
        setMessageLog((previousMessages) => [
          ...previousMessages,
          incomingMessage,
        ]);

        requestAnimationFrame(() => {
          scrollToBottom();
        });
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);

        if (!isUnmountedRef.current) {
          setStatusMessage(
            "Connection problem detected. Retrying..."
          );
        }
      };

      ws.onclose = () => {
        if (isUnmountedRef.current) {
          return;
        }

        console.log("WebSocket disconnected");

        setConnectionStatus(
          CONNECTION_STATUS.DISCONNECTED
        );

        setStatusMessage(
          "Connection Lost. Attempting to reconnect..."
        );

        const attempt = reconnectAttemptsRef.current;
        const delay = getReconnectDelay(attempt);

        reconnectAttemptsRef.current += 1;

        console.log(
          `Reconnecting in ${delay}ms`
        );

        reconnectTimerRef.current = setTimeout(() => {
          reconnectTimerRef.current = null;
          connectWebSocket();
        }, delay);
      };
    };

    connectWebSocket();

    // Required cleanup
    return () => {
      isUnmountedRef.current = true;

      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }

      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [scrollToBottom]);

  const handleSendMessage = (text) => {
    const cleanText = sanitizeText(text);

    if (!cleanText) {
      return;
    }

    const socket = socketRef.current;

    if (
      !socket ||
      socket.readyState !== WebSocket.OPEN
    ) {
      setStatusMessage(
        "Message could not be sent. Connection unavailable."
      );

      return;
    }

    const payload = {
      type: "message",
      text: cleanText,
      timestamp: new Date().toISOString(),
    };

    socket.send(JSON.stringify(payload));

    trackEvent("User emitted payload");
  };

  return (
    <main className="portal">
      <header className="portal-header">
        <div>
          <span className="eyebrow">
            OPERATIONS COMMUNICATION
          </span>

          <h1>
            Real-Time Communication Portal
          </h1>

          <p className="subtitle">
            Persistent messaging for dispatchers
            and floor staff.
          </p>
        </div>

        <ConnectionBadge
          status={connectionStatus}
        />
      </header>

      {statusMessage && (
        <StatusBanner message={statusMessage} />
      )}

      {connectionStatus ===
        CONNECTION_STATUS.CONNECTING && (
        <LoadingSpinner />
      )}

      <section
        ref={containerRef}
        className="message-feed"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Real-time message feed"
      >
        {messageLog.length === 0 ? (
          <div className="empty-state">
            <div
              className="empty-icon"
              aria-hidden="true"
            >
              💬
            </div>

            <h2>No messages yet</h2>

            <p>
              Incoming messages will appear here
              automatically.
            </p>
          </div>
        ) : (
          <MessageList messages={messageLog} />
        )}
      </section>

      <MessageInput
        onSend={handleSendMessage}
        disabled={
          connectionStatus !==
          CONNECTION_STATUS.CONNECTED
        }
      />
    </main>
  );
}

export default LiveFeedEngine;