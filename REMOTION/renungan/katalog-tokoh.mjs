// Ekspor referensi statis. Komposisi Remotion tidak dibutuhkan saat membuka HTML.
import { build } from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
const out = process.argv[2];
if (!out?.endsWith(".html"))
  throw Error("node katalog-tokoh.mjs out/tokoh.html");
const bundle = await build({
  entryPoints: ["src/karakter/index.ts"],
  bundle: true,
  platform: "node",
  format: "cjs",
  packages: "external",
  write: false,
  plugins: [
    {
      name: "waktu-diam",
      setup(b) {
        b.onResolve({ filter: /motion\/time$/ }, () => ({
          path: "diam",
          namespace: "foto",
        }));
        b.onLoad({ filter: /.*/, namespace: "foto" }, () => ({
          contents: "export const useLocalMs=()=>0;",
        }));
      },
    },
  ],
});
const cjs = out + ".cjs";
fs.writeFileSync(cjs, bundle.outputFiles[0].contents, { flag: "wx" });
const m = createRequire(import.meta.url)("./" + cjs);
const data = {
  tokoh: m.tokoh,
  busana: m.busana,
  sudut: m.sudut,
  emosi: m.emosi,
  svg: {},
};
for (const id of m.daftar)
  for (const busana of m.busana)
    for (const sudut of m.sudut)
      for (const emosi of m.emosi) {
        if (sudut === "belakang" && emosi !== "tenang") continue;
        const s = renderToStaticMarkup(
          React.createElement(m.Tokoh, {
            id,
            busana,
            sudut,
            emosi,
            hidup: false,
          }),
        );
        if (/NaN|undefined|Infinity/.test(s) || !s.includes("<path"))
          throw Error("SVG tidak lengkap");
        data.svg[[id, busana, sudut, emosi].join("-")] =
          '<svg xmlns="http://www.w3.org/2000/svg" width="440" height="900" viewBox="-220 -860 440 900">' +
          s +
          "</svg>";
      }
const page = `<!DOCTYPE html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pustaka Renungan · Tokoh</title>
<style>
*{box-sizing:border-box}body{background:#faf5eb;color:#302337;margin:auto;max-width:1020px;font:17px/1.5 system-ui;padding:4vw}header{font-weight:750;color:#a3332a;font-size:13px;letter-spacing:3px;border-bottom:1px solid #d5c0aa;padding-bottom:18px}main{display:grid;grid-template-columns:42% 1fr;gap:6%;margin-top:30px}figure{margin:0;display:grid;place-items:center;background:#eadfcf;border-radius:240px 240px 8px 8px;min-width:0}svg{max-width:100%;height:62vh}h1{font: bold 48px Georgia;margin:8px 0}p{margin:4px 0 22px;color:#735346}label{display:block;font-size:14px;font-weight:650}select,textarea,button,a{font:inherit;padding:12px;border:1px solid #cab49d;border-radius:8px;color:inherit;background:#fffaf2}select{display:block;width:100%;margin:5px 0 14px;text-transform:capitalize}a,button{cursor:pointer;display:inline-block;text-decoration:none;font-size:15px;margin:4px 4px 0 0}a{color:white;background:#963829}textarea{font:14px/1.6 monospace;width:100%;height:100px;resize:vertical;margin:10px 0} @media(max-width:640px){main{display:block}figure{border-radius:80px 80px 8px 8px}svg{height:35vh}h1{font-size:32px}}
</style><header>PUSTAKA RENUNGAN &nbsp; / &nbsp; KARAKTER 01</header><main><figure id="gambar"></figure><section><h1 id="nama"></h1><p id="ciri"></p><form></form><a id="unduh">Unduh SVG</a><button id="salin">Salin kode</button><textarea readonly aria-label="Kode Remotion" id="kode"></textarea></section></main>
<script type="application/json" id="data">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script><script>
const d=JSON.parse(document.getElementById("data").textContent),by=id=>document.getElementById(id);
for(const [k,label] of Object.entries({id:"Tokoh",busana:"Pakaian",sudut:"Sudut pandang",emosi:"Ekspresi"})){
 const el=document.createElement("label");el.textContent=label;const s=document.createElement("select");s.id=k;
 for(const v of (k==="id"?Object.keys(d.tokoh):d[k]))s.add(new Option(k==="id"?d.tokoh[v].nama:v.replace("-"," "),v));
 el.append(s);document.querySelector("form").append(el);s.onchange=()=>update(k==="id");
}
let url;
function update(reset){
 const id=by("id").value,t=d.tokoh[id];if(reset)by("busana").value=t.baju;
 const b=by("busana").value,s=by("sudut").value;
 by("emosi").disabled=s==="belakang";if(s==="belakang")by("emosi").value="tenang";
 const e=by("emosi").value,key=[id,b,s,e].join("-"),svg=d.svg[key];
 by("nama").textContent=t.nama+" · "+t.usia+" tahun";by("ciri").textContent=t.ciri;
 by("gambar").innerHTML=svg;if(url)URL.revokeObjectURL(url);
 url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));by("unduh").href=url;by("unduh").download=key+".svg";
 by("kode").value='<Tokoh id="'+id+'" busana="'+b+'" sudut="'+s+'" emosi="'+e+'" />';by("salin").textContent="Salin kode";
}
by("salin").onclick=async()=>{by("kode").select();try{await navigator.clipboard.writeText(by("kode").value);by("salin").textContent="Tersalin"}catch{by("salin").textContent="Tekan Ctrl+C"}};
update(true);</script></html>`;
fs.writeFileSync(out, page, { flag: "wx" });
console.log(Object.keys(data.svg).length, "SVG dalam", out);
