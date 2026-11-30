import { newCertification } from './certifications.js';

export const NONE_KNOWN_CERTIFICATION = 'none-known';

export function certificationChoicesDetails(selections, catalog) {
  const details=selections.map(choice=>certificationSelectionDetails(choice.programId,catalog,choice.edition,choice.level));
  const noneKnown=selections.length===1 && selections[0].programId===NONE_KNOWN_CERTIFICATION;
  const unique=new Set(selections.map(choice=>choice.programId)).size===selections.length;
  return {details, complete:noneKnown || (selections.length>0 && unique && details.every(item=>item.program && item.complete)),
    payload:noneKnown ? NONE_KNOWN_CERTIFICATION : details.map(item=>item.payload)};
}

export function certificationSelectionDetails(programId, catalog, requestedEdition = '', requestedLevel = '') {
  if (!programId || programId === NONE_KNOWN_CERTIFICATION) {
    return {program:null,editions:[],edition:'',levels:[],level:'',complete:Boolean(programId),payload:programId};
  }
  const program = catalog?.programs?.find(item => item.id === programId) || null;
  const editions = program?.editions || [];
  const edition = editions.some(item => item.id === requestedEdition)
    ? requestedEdition
    : editions.length === 1 ? editions[0].id : '';
  const editionRecord = editions.find(item => item.id === edition);
  const levels = editionRecord?.levels || [];
  const level = levels.includes(requestedLevel)
    ? requestedLevel
    : levels.length === 1 ? levels[0] : '';
  const complete = Boolean(program && editionRecord && level);
  return {
    program,editions,edition,levels,level,complete,
    payload:complete ? {programId,edition,level} : null,
  };
}

export function homeWithCertificationChoice(home, selection, catalog) {
  if (Array.isArray(selection)) return selection.reduce((current,choice)=>homeWithCertificationChoice(current,choice,catalog),home);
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
