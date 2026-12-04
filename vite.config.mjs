import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve("index.html"),
        formacion: resolve("formacion.html"),
        desarrollo: resolve("desarrollo.html"),
        direccion: resolve("direccion.html"),
        proyectos: resolve("proyectos.html"),
      },
    },
  },
});
