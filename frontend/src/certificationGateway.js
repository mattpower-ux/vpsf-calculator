import { newCertification } from './certifications.js';

export const NONE_KNOWN_CERTIFICATION = 'none-known';

export function homeWithCertificationChoice(home, selection, catalog) {
  const programId = typeof selection === 'string' ? selection : selection?.programId;
  if (!programId || programId === NONE_KNOWN_CERTIFICATION) return home;
  const claims = Array.isArray(home.certifications) ? home.certifications : [];
  if (claims.some(claim => claim?.programId === programId)) return home;
  const claim = newCertification(home,programId);
  const program = catalog?.programs?.find(item => item.id === programId);
  const onlyEdition = program?.editions?.length === 1 ? program.editions[0] : null;
  const explicitEdition = typeof selection === 'object' ? selection.edition : '';
  const edition = explicitEdition || onlyEdition?.id || '';
  const editionRecord = program?.editions?.find(item => item.id === edition);
  const explicitLevel = typeof selection === 'object' ? selection.level : '';
  const level = explicitLevel || (editionRecord?.levels?.length === 1 ? editionRecord.levels[0] : '');
  return {...home, certifications:[...claims,{...claim,edition,level}]};
}
