import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { parse } from "svg-parser";
const tags = new Set(
  "svg defs g path line rect ellipse circle polygon polyline linearGradient radialGradient stop clipPath".split(
    " ",
  ),
);
const attrs = new Set(
  "xmlns viewBox id x y width height d fill stroke opacity transform cx cy r rx ry points x1 x2 y1 y2 fx fy offset gradientUnits gradientTransform stroke-linecap stroke-linejoin stroke-width stroke-opacity fill-opacity fill-rule stop-color stop-opacity clip-path clip-rule data-pivot".split(
    " ",
  ),
);
export function inspect(file) {
  if (fs.statSync(file).size > 2000000)
    throw Error("Pisahkan lapisan SVG di atas 2 MB");
  const raw = fs.readFileSync(file, "utf8");
  if (/<!DOCTYPE|<!ENTITY|<script|<foreignObject|<style/i.test(raw))
    throw Error("Elemen aktif atau deklarasi tidak didukung");
  const tree = parse(raw);
  if (tree.children.length !== 1 || tree.children[0].tagName !== "svg")
    throw Error("Perlu satu akar svg");
  const ids = new Set(),
    refs = [],
    stats = { nodes: 0, paths: 0, groups: 0 };
  function walk(n, depth) {
    const tag = n.tagName;
    if (!tags.has(tag) || depth > 64 || ++stats.nodes > 6000)
      throw Error("Periksa elemen atau kompleksitas " + tag);
    if (tag === "path") stats.paths++;
    if (tag === "g") stats.groups++;
    const props = {};
    for (const [k, v] of Object.entries(n.properties || {})) {
      if (k === "xmlns" && v === "http://www.w3.org/2000/svg") continue;
      if (!attrs.has(k) || /[\\&<>:;]/.test(v))
        throw Error("Atribut tidak didukung " + k);
      if (k === "id") {
        if (ids.has(v) || !/^[a-z_][\w.-]*$/i.test(v))
          throw Error("ID tidak sah atau ganda");
        ids.add(v);
      }
      if (/url/i.test(v)) {
        const ref = /^url\(#([\w.-]+)\)$/.exec(v);
        if (!ref) throw Error("Referensi eksternal ditolak");
        refs.push(ref[1]);
      }
      props[
        k === "data-pivot"
          ? k
          : k.replace(/-([a-z])/g, (_, s) => s.toUpperCase())
      ] = v;
    }
    return {
      tag,
      props,
      children: (n.children || []).map((c) => walk(c, depth + 1)),
    };
  }
  const root = walk(tree.children[0], 0);
  if (!root.props.viewBox || refs.some((id) => !ids.has(id)))
    throw Error("Periksa viewBox atau referensi lokal");
  return {
    name: path.basename(file, ".svg"),
    sha256: createHash("sha256").update(raw).digest("hex"),
    stats,
    ids: [...ids],
    root,
  };
}
const [out, ...files] = process.argv.slice(2);
if (!out || !files.length || !out.endsWith(".json"))
  throw Error("node pipeline/svg-lokal.mjs hasil.json aset.svg ...");
const result = files.map(inspect);
const ids = result.flatMap((x) => x.ids);
if (
  new Set(ids).size !== ids.length ||
  new Set(result.map((x) => x.name)).size !== files.length
)
  throw Error("Pisahkan nama atau ID antar aset");
fs.writeFileSync(out, JSON.stringify(result), { flag: "wx" });
for (const x of result) console.log(x.name, x.stats);
