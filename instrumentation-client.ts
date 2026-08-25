import { analytics } from "@heycatch/sdk";
import { initDatadogRum } from "@/lib/datadog-rum-init";

analytics.init({
  projectKey: "hck_pk_zmEDfdcH-77rZhSyKIehpjkENYt75rZM",
  install: {
    framework: "nextjs",
    frameworkVersion: "16",
    agent: "cursor",
  },
});

initDatadogRum();
