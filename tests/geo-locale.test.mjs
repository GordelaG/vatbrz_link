import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exports = {};
const source = fs.readFileSync(
  path.join(rootDir, "src/lib/geo-locale.ts"),
  "utf8",
);
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
  {
    exports,
    URLSearchParams,
    Set,
    Intl,
    AbortController,
    setTimeout,
    clearTimeout,
  },
);

const {
  parseQueryLang,
  langFromCountryCode,
  detectLocaleFallback,
  detectVisitorLang,
} = exports;

test("langFromCountryCode maps BR to pt-br and any other ISO country to en", () => {
  assert.equal(langFromCountryCode("BR"), "pt-br");
  assert.equal(langFromCountryCode(" br "), "pt-br");
  assert.equal(langFromCountryCode("US"), "en");
  assert.equal(langFromCountryCode("PT"), "en");
  assert.equal(langFromCountryCode("AR"), "en");
  assert.equal(langFromCountryCode("invalid"), null);
  assert.equal(langFromCountryCode(null), null);
});

test("parseQueryLang supports explicit lang query overrides", () => {
  assert.equal(parseQueryLang("?lang=pt-br"), "pt-br");
  assert.equal(parseQueryLang("?lang=pt"), "pt-br");
  assert.equal(parseQueryLang("?lang=EN"), "en");
  assert.equal(parseQueryLang("?utm_source=ig"), null);
});

test("detectLocaleFallback detects Brazilian timezones and treats abroad as en", () => {
  assert.equal(
    detectLocaleFallback({ timeZone: "America/Sao_Paulo", languages: ["en-US"] }),
    "pt-br",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "America/Manaus", languages: ["en-GB"] }),
    "pt-br",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "Europe/Lisbon", languages: ["pt-PT"] }),
    "en",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "America/New_York", languages: ["pt-BR"] }),
    "en",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "UTC", languages: ["pt-BR", "en-US"] }),
    "pt-br",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "UTC", languages: ["pt-PT", "en"] }),
    "en",
  );
  assert.equal(
    detectLocaleFallback({ timeZone: "", languages: ["en-US"] }),
    "en",
  );
});

test("detectVisitorLang uses GeoIP country first and falls back cleanly on network errors", async () => {
  const brFetch = async () => ({
    ok: true,
    json: async () => ({ country: "BR" }),
  });
  assert.equal(
    await detectVisitorLang({
      fetchImpl: brFetch,
      timeZone: "America/New_York",
      languages: ["en-US"],
    }),
    "pt-br",
  );

  const usFetch = async () => ({
    ok: true,
    json: async () => ({ country: "US" }),
  });
  assert.equal(
    await detectVisitorLang({
      fetchImpl: usFetch,
      timeZone: "America/Sao_Paulo",
      languages: ["pt-BR"],
    }),
    "en",
  );

  let calls = 0;
  const fallbackSecondEndpoint = async () => {
    calls += 1;
    if (calls === 1) throw new Error("blocked");
    return { ok: true, json: async () => ({ country: "GB" }) };
  };
  assert.equal(
    await detectVisitorLang({
      fetchImpl: fallbackSecondEndpoint,
      timeZone: "America/Sao_Paulo",
      languages: ["pt-BR"],
    }),
    "en",
  );
  assert.equal(calls, 2);

  const failingFetch = async () => {
    throw new Error("offline");
  };
  assert.equal(
    await detectVisitorLang({
      fetchImpl: failingFetch,
      timeZone: "America/Fortaleza",
      languages: ["en-US"],
    }),
    "pt-br",
  );
  assert.equal(
    await detectVisitorLang({
      fetchImpl: failingFetch,
      timeZone: "Europe/Madrid",
      languages: ["es-ES"],
    }),
    "en",
  );
});

test("detectVisitorLang honors ?lang override immediately without calling GeoIP", async () => {
  let fetched = false;
  const result = await detectVisitorLang({
    search: "?lang=en",
    fetchImpl: async () => {
      fetched = true;
      return { ok: true, json: async () => ({ country: "BR" }) };
    },
  });
  assert.equal(result, "en");
  assert.equal(fetched, false);
});
