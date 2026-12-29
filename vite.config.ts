import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Вся игра собирается в один dist/index.html: его можно выложить на любой хостинг
// или открыть двойным щелчком без интернета.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
});
