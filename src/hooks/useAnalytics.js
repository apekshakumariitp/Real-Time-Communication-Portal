function useAnalytics() {
  const trackEvent = (eventName, payload = null) => {
    console.log(
      `[Analytics] ${eventName}`,
      payload ?? ""
    );
  };

  return {
    trackEvent,
  };
}

export default useAnalytics;