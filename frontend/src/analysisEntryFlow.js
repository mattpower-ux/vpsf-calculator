export const analysisEntryInitialState = Object.freeze({page:'address', expanded:null, confirmed:null});

export function analysisEntryReducer(state, action) {
  if (action?.type === 'open-depth') return {page:'depth', expanded:'inclusive', confirmed:null};
  if (action?.type === 'back') return analysisEntryInitialState;
  return state;
}
