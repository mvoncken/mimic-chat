import { defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "mimiclog",
    compatibilityDate: "2026-12-22",
    workersDev: true,
    triggers: [
      triggers.fetch({
        pattern: "mimic-chat.friendlymimic.com/*",
        zone: "friendlymimic.com",
      }),
    ],
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
