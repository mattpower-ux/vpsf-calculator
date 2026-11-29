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

test("mobile report card reflows every score section within the phone width", () => {
  const styles = reportStyles();
  const mobile = styles.slice(styles.indexOf('.app[data-view-mode="mobile"]'), styles.indexOf("@media print"));
  assert.match(mobile, /\.reportScoreSummary\s*\{[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(mobile, /\.labelScore\s*\{[\s\S]*grid-template-columns:\s*1fr/);
  assert.match(mobile, /\.labelPillar\s*\{[\s\S]*grid-template-columns:\s*22px minmax\(0,\s*1fr\)/);
  assert.match(mobile, /\.labelPillar div\s*\{[\s\S]*grid-column:\s*2 \/ -1/);
  assert.match(mobile, /\.labelActions\s*\{[\s\S]*grid-template-columns:\s*1fr/);
  assert.match(mobile, /overflow-wrap:\s*anywhere/);
});
