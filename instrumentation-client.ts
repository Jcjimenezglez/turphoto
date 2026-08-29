function scheduleDatadogRum() {
  if (typeof window === "undefined") return;
  const start = () => {
    void import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/lib/datadog-rum-init"
    ).then((mod) => mod.initDatadogRum());
  };
  const idle = (window as Window & { requestIdleCallback?: typeof requestIdleCallback })
    .requestIdleCallback;
  if (typeof idle === "function") {
    idle(start, { timeout: 2500 });
    return;
  }
  setTimeout(start, 1);
}

scheduleDatadogRum();
