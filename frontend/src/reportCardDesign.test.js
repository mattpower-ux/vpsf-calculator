import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const appSource = () => readFileSync(new URL("./App.jsx", import.meta.url), "utf8");
const reportStyles = () => readFileSync(new URL("./reportCard.css", import.meta.url), "utf8");

test("report card uses the dedicated printable green presentation", () => {
  const source = appSource();
  assert.match(source, /import "\.\/reportCard\.css"/);
  assert.match(source, /className="reportScoreSummary"/);
  assert.match(source, /className="reportScorePercent"/);
});

test("score overview shares the report card presentation", () => {
  const source = appSource();
  assert.match(source, /className="dashboardReportPanel"/);
  assert.match(source, /className="scoreOverviewHero"/);
});

// Phone width, height, and print interactions are covered by
// scripts/check-mobile-report-card.cjs against the rendered application.
