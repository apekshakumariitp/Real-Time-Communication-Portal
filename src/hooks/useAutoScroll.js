import { useCallback, useRef } from "react";

function useAutoScroll() {
  const containerRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const isAtBottom =
      container.scrollHeight -
        container.scrollTop -
        container.clientHeight <
      80;

    if (isAtBottom) {
      container.scrollTop = container.scrollHeight;
    }
  }, []);

  return {
    containerRef,
    scrollToBottom,
  };
}

export default useAutoScroll;