import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./App.jsx', import.meta.url), 'utf8');
const dashboard = source.slice(source.indexOf('function Dashboard('), source.indexOf('function pillarPerformanceLabel'));

test('final results show the three approved actions in order with their destinations', () => {
  const improve = dashboard.indexOf('Help Me Improve this Score');
  const cost = dashboard.indexOf('Future Cost Liability');
  const metrics = dashboard.indexOf('Learn More About These Metrics');

  assert.ok(improve >= 0 && cost > improve && metrics > cost);
  assert.match(dashboard, /setScreen\(6\)[\s\S]*Help Me Improve this Score/);
  assert.match(dashboard, /setScreen\(18\)[\s\S]*Future Cost Liability/);
  assert.match(dashboard, /setScreen\(5\)[\s\S]*Learn More About These Metrics/);
  assert.doesNotMatch(dashboard, /Next — Learn More|How Can I Improve this Score\?/);
});
