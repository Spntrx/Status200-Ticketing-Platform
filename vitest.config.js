
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/auth.test.js"],
    clearMocks: true,
    restoreMocks: true,
    environmentOptions: {
      jsdom: {
        url: "http://localhost:5000/index.html",
      },
    },
  },
});
