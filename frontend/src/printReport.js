import { buildReportModel } from './reportModel.js';
import { assessmentCompleteness } from './analysisCompleteness.js';
import { presentationInput } from './certifications.js';

export function buildPrintModel(result, home, pillars, products = [], advice = null) {
  const effective = {...home, ...presentationInput(home, result)};
  const completeness = assessmentCompleteness(effective);
  const valueText = value => value && typeof value === 'object'
    ? (value.level || (value.value != null ? `${value.value} / 20` : 'Not available')) : String(value ?? 'Unanswered');
  return {
    ...buildReportModel(result, effective, pillars, products),
    modelVersion: result.modelVersion || 'Not recorded',
    isDemo: Boolean(home?.demoScenario || result.isDemo),
    completeness,
    findings: completeness.groups.map(group => ({...group, fields:group.fields.map(field => ({...field,value:field.status === 'unanswered' ? 'Unanswered' : valueText(effective[field.key])}))})),
    recommendations: [...(result.improvements || []), ...(advice?.advisoryRecommendations || [])],
    certificationNotes: [
      ...(result.certificationEvidence?.derivedFeatures || []).map(f => `${f.field || f.target}: ${f.value} (filled from certification)`),
      ...(result.certificationEvidence?.conflicts || []).map(f => f.message || `${f.field || f.target} needs review against the certificate.`)
    ]
  };
}
