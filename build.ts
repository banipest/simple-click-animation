// 외부 도구 없이 src를 dist/bundle.js 하나로 묶는다(file://로 열어도 동작하도록 모듈로 나누지 않음).
import { copyFileSync, createReadStream, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { dirname, resolve } from "node:path";

const root = import.meta.dirname;
const seen = new Set<string>();
const chunks: string[] = [];

// 모든 파일이 한 스코프를 공유하므로 파일끼리 최상위 이름이 겹치면 안 된다(겹치면 아래 문법 검사에서 실패).
function add(file: string) {
    if (seen.has(file)) return;
    seen.add(file);
    const code = stripTypeScriptTypes(readFileSync(file, "utf8"))
        .replace(/^import\s[^;'"]*from\s*['"](\.[^'"]+)['"];?/gm, (_, path) => {
            add(resolve(dirname(file), path + ".ts"));
            return "";
        })
        .replace(/^export (default )?/gm, "");
    if (/^(import|export)\s/m.test(code)) throw new Error(`묶을 수 없는 import/export: ${file}`);
    chunks.push(code.replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim());
}

add(resolve(root, "src/index.ts"));
const bundle = `(() => {\n"use strict";\n${chunks.join("\n\n")}\n})();\n`;
new Function(bundle);

const dist = resolve(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
writeFileSync(resolve(dist, "bundle.js"), bundle);
for (const name of ["index.html", "style.css"]) copyFileSync(resolve(root, "src", name), resolve(dist, name));

if (process.argv.includes("--serve")) {
    const types: { [path: string]: string } = { "/index.html": "text/html", "/style.css": "text/css", "/bundle.js": "text/javascript" };
    createServer((req, res) => {
        const path = req.url === "/" ? "/index.html" : req.url!;
        if (!Object.hasOwn(types, path)) return void res.writeHead(404).end();
        res.setHeader("Content-Type", types[path]);
        createReadStream(dist + path).pipe(res);
    }).listen(8080, "localhost", () => console.log("http://localhost:8080"));
}
