import { defineConfig } from "vite";
import path from "node:path";

const vendor = path.resolve(import.meta.dirname, "src/vendor/underreact");

export default defineConfig({
  resolve: {
    alias: {
      "underreact/x/context": path.join(vendor, "x/context.ts"),
      "underreact/x/testing": path.join(vendor, "x/testing.ts"),
      "underreact/x/ui/select": path.join(vendor, "x/ui/select.ts"),
      "underreact/x/ui/popover": path.join(vendor, "x/ui/popover.ts"),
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
