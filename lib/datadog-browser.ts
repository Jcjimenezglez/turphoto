type DatadogRum = typeof import("@datadog/browser-rum").datadogRum;

let rumPromise: Promise<DatadogRum> | null = null;

export function loadDatadogRum(): Promise<DatadogRum> {
  rumPromise ??= import(
    /* webpackPrefetch: false, webpackPreload: false */ "@datadog/browser-rum"
  ).then((mod) => mod.datadogRum);
  return rumPromise;
}
