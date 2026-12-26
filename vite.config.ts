import { defineConfig } from "vite";
import path from "node:path";

const vendor = path.resolve(import.meta.dirname, "src/vendor/underreact");

export default defineConfig({
  resolve: {
    alias: {
      "underreact/x/icon": path.join(vendor, "x/icon/lucide.ts"),
      "underreact/x/ui/portal": path.join(vendor, "x/ui/portal.ts"),
      "underreact/x/ui/dialog": path.join(vendor, "x/ui/dialog.ts"),
      "underreact/x/ui/tabs": path.join(vendor, "x/ui/tabs.ts"),
      "underreact/jsx-dev-runtime": path.join(vendor, "jsx-dev-runtime.ts"),
      "underreact/jsx-runtime": path.join(vendor, "jsx-runtime.ts"),
      "underreact": path.join(vendor, "index.ts"),
    },
  },
});
