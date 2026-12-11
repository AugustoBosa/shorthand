import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" deixa o build funcionar em qualquer subpasta de hospedagem estática
export default defineConfig({ plugins: [react()], base: "./", test: { environment: "node", testTimeout: 60000 } });
