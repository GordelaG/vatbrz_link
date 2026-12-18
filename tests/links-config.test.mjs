import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rawConfig = JSON.parse(
  fs.readFileSync(path.join(rootDir, "links.config.json"), "utf8"),
);
const schema = JSON.parse(
  fs.readFileSync(path.join(rootDir, "links.schema.json"), "utf8"),
);

const exports = {};
const source = fs.readFileSync(path.join(rootDir, "src/lib/links.ts"), "utf8");
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText,
  {
    exports,
    URL,
    Set,
    require: (id) => {
      if (id === "../../links.config.json") return rawConfig;
      throw new Error(`Unexpected require in test: ${id}`);
    },
  },
);

const {
  ICON_NAMES,
  isValidIconName,
  safeHref,
  getPrimaryLinks,
  getSocialLinks,
} = exports;

test("ICON_NAMES stays aligned with links.schema.json icon enum", () => {
  assert.deepEqual([...ICON_NAMES], schema.$defs.iconName.enum);
});

test("links.config.json has valid, unique links and socials for both languages", () => {
  assert.ok(Array.isArray(rawConfig.links) && rawConfig.links.length > 0);
  assert.ok(Array.isArray(rawConfig.socials));

  const linkIds = new Set();
  for (const item of rawConfig.links) {
    assert.ok(item.id && !linkIds.has(item.id), `Duplicate or empty link id: ${item.id}`);
    linkIds.add(item.id);
    assert.ok(isValidIconName(item.icon), `Invalid icon "${item.icon}" on link "${item.id}"`);
    assert.ok(item.title?.["pt-br"]?.trim(), `Missing pt-br title on "${item.id}"`);
    assert.ok(item.title?.en?.trim(), `Missing en title on "${item.id}"`);
    if (typeof item.url === "string") {
      assert.ok(safeHref(item.url), `Invalid URL on "${item.id}": ${item.url}`);
    } else {
      assert.ok(safeHref(item.url?.["pt-br"] ?? ""), `Invalid pt-br URL on "${item.id}"`);
      assert.ok(safeHref(item.url?.en ?? ""), `Invalid en URL on "${item.id}"`);
    }
  }

  const socialIds = new Set();
  for (const item of rawConfig.socials) {
    assert.ok(item.id && !socialIds.has(item.id), `Duplicate or empty social id: ${item.id}`);
    socialIds.add(item.id);
    assert.ok(isValidIconName(item.icon), `Invalid icon "${item.icon}" on social "${item.id}"`);
    assert.ok(item.label?.["pt-br"]?.trim(), `Missing pt-br label on social "${item.id}"`);
    assert.ok(item.label?.en?.trim(), `Missing en label on social "${item.id}"`);
    if (typeof item.url === "string") {
      assert.ok(safeHref(item.url), `Invalid URL on social "${item.id}": ${item.url}`);
    } else {
      assert.ok(safeHref(item.url?.["pt-br"] ?? ""), `Invalid pt-br URL on social "${item.id}"`);
      assert.ok(safeHref(item.url?.en ?? ""), `Invalid en URL on social "${item.id}"`);
    }
  }

  assert.equal(getPrimaryLinks("pt-br").length, rawConfig.links.filter((l) => l.enabled !== false).length);
  assert.equal(getPrimaryLinks("en").length, rawConfig.links.filter((l) => l.enabled !== false).length);
  assert.equal(getSocialLinks("pt-br").length, rawConfig.socials.filter((s) => s.enabled !== false).length);
  assert.equal(getSocialLinks("en").length, rawConfig.socials.filter((s) => s.enabled !== false).length);
});

test("safeHref allows https, http, and mailto while rejecting unsafe protocols", () => {
  assert.equal(safeHref("https://vatsim.com.br"), "https://vatsim.com.br/");
  assert.equal(safeHref("http://vatsim.com.br"), "http://vatsim.com.br/");
  assert.equal(safeHref("mailto:diretor@vatsim.com.br"), "mailto:diretor@vatsim.com.br");
  assert.equal(safeHref("javascript:alert(1)"), null);
  assert.equal(safeHref("data:text/html,hi"), null);
  assert.equal(safeHref("not a url"), null);
  assert.equal(safeHref(""), null);
});

test("getPrimaryLinks filters disabled links, resolves per-language URLs, and falls back unknown icons", () => {
  const sample = {
    links: [
      {
        id: "localized",
        url: { "pt-br": "https://vatsim.com.br/pt-br/", en: "https://vatsim.com.br/en/" },
        icon: "unknown-icon",
        featured: true,
        enabled: true,
        title: { "pt-br": "Portal", en: "Portal EN" },
      },
      {
        id: "hidden",
        url: "https://example.com",
        icon: "globe",
        enabled: false,
        title: { "pt-br": "Oculto", en: "Hidden" },
      },
      {
        id: "unsafe",
        url: "javascript:void(0)",
        icon: "globe",
        enabled: true,
        title: { "pt-br": "Inseguro", en: "Unsafe" },
      },
    ],
    socials: [],
  };

  const pt = getPrimaryLinks("pt-br", sample);
  const en = getPrimaryLinks("en", sample);
  assert.equal(pt.length, 1);
  assert.equal(pt[0].href, "https://vatsim.com.br/pt-br/");
  assert.equal(pt[0].icon, "link");
  assert.equal(pt[0].featured, true);
  assert.equal(en[0].href, "https://vatsim.com.br/en/");
});
