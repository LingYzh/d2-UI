import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "node:path";

export default defineConfig(({ mode }) => {
    const editor = mode === "editor";
    const isLib = mode === "lib" || editor;

    return {
        plugins: [vue()],
        resolve: {
            alias: {
                "@lib": resolve(__dirname, "src/lib"),
                "@demo": resolve(__dirname, "src/demo"),
            },
        },
        build: isLib
            ? {
                  lib: {
                      entry: resolve(__dirname, editor ? "src/lib/editor/index.js" : "src/lib/index.js"),
                      name: editor ? "FrameNoteUI" : "DestinyUI",
                      fileName: editor ? "editor" : "destiny-ui",
                  },
                  rollupOptions: {
                      external: ["vue"],
                      output: {
                          exports: "named",
                          globals: {
                              vue: "Vue",
                          },
                      },
                  },
                  outDir: editor ? "dist/editor" : "dist",
              }
            : {
                  outDir: "dist-demo",
              },
    };
});
