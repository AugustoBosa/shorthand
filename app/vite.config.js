import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { execSync } from "node:child_process";

// commit do build, gravado em cada nota do log de correções
const versao = () => { try { return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return "sem git"; } };

// base "./" deixa o build funcionar em qualquer subpasta de hospedagem estática
export default defineConfig({ plugins: [react()], base: "./", define: { __VERSAO__: JSON.stringify(versao()) }, test: { environment: "node", testTimeout: 60000 } });
