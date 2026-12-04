import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeFile } from "node:fs/promises";
import { build } from "vite";
import vuePlugin from "@vitejs/plugin-vue";

const here = dirname(fileURLToPath(import.meta.url));
const library = resolve(here, "../..");
const require = createRequire(import.meta.url);
const result = await build({
    root: here,
    configFile: false,
    plugins: [vuePlugin()],
    resolve: {
        alias: {
            "@destiny": resolve(library, "src/lib"),
            vue: require.resolve("vue/dist/vue.runtime.esm-bundler.js"),
        },
    },
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
        write: false,
        lib: { entry: resolve(here, "main.js"), name: "FrameNoteDemo", formats: ["iife"] },
        reportCompressedSize: false,
    },
});
const output = [result].flat().flatMap((bundle) => bundle.output);
const js = output.find((entry) => entry.type === "chunk").code.replace(/<\/script/gi, "<\\/script");
const css = output.find((entry) => entry.fileName.endsWith(".css")).source;
await writeFile(
    resolve(here, "index.html"),
    `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>FrameNote · 山茶系列</title><style>${css}</style></head>
<body><div id="app"></div><script>${js}</script></body></html>\n`,
);
