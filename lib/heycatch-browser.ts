type HeyCatchAnalytics = {
  init: (config: {
    projectKey: string;
    install?: { framework: string; frameworkVersion: string; agent: string };
  }) => void;
  setIdentity: (
    userId: string,
    properties?: { email?: string; name?: string },
    propertiesOnce?: { signup_date?: string }
  ) => void;
  resetIdentity: () => void;
  trackEvent: (event: string) => void;
};

const HEYCATCH_PROJECT_KEY = "hck_pk_zmEDfdcH-77rZhSyKIehpjkENYt75rZM";

let loadPromise: Promise<HeyCatchAnalytics> | null = null;

/** Browser SDK stays off the first-paint graph. Init once after the idle callback. */
export function loadHeyCatchAnalytics(): Promise<HeyCatchAnalytics> {
  if (!loadPromise) {
    loadPromise = import(
      /* webpackPrefetch: false, webpackPreload: false */ "@heycatch/sdk"
    ).then((mod) => {
      mod.analytics.init({
        projectKey: HEYCATCH_PROJECT_KEY,
        install: {
          framework: "nextjs",
          frameworkVersion: "16",
          agent: "cursor",
        },
      });
      return mod.analytics;
    });
  }
  return loadPromise;
}
