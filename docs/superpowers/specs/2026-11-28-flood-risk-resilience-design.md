# Flood-Aware Resilience Design

## Problem

VPSF retrieves FEMA flood data but does not preserve it on the scored home. The current `flood` string ambiguously represents mapped exposure, prior flooding, and protective construction. Wildfire alone has a structured regional-risk model, scoring adjustment, explanation, and priority action, so the interface can recommend wildfire landscaping while overlooking stronger flood evidence.

## Goal

Make resilience findings hazard-aware. Preserve mapped flood exposure and historical flood evidence separately from flood-protection features, then rank flood, wildfire, wind, and other hazards by evidence strength and consequence before choosing the homeowner-facing priority.

## Evidence model

Add two structured inputs while retaining `flood` as the existing flood-protection field:

- `floodRisk`: official mapped exposure from FEMA NFHL, including status, zone, SFHA flag, mapped depth/BFE when supplied, coordinates, source, checked time, and limitations.
- `floodHistory`: historical evidence including status, level, label, events, address-level reports, source, checked time, and limitations.

The three concepts have distinct meanings:

- Exposure answers whether external data indicates flood hazard.
- History answers whether credible evidence indicates the property or immediate area flooded.
- Protection answers which building measures reduce damage.

Unavailable data remains unknown. It never becomes low risk. A mapped flood hazard or prior flood is never scored as a protective feature.

## Initial source scope

The first release uses the existing FEMA point query, hardened to the validation behavior demonstrated in Florida Flood Record. It may consume address-level history supplied by a trusted project data adapter, but does not copy case-specific Yankeetown claims into production application code.

The Yankeetown address is a regression fixture: address-level prior-flood evidence must outrank regional wildfire exposure, while displaying its source and limitations. The existing Florida Flood Record remains the research reference rather than becoming a runtime dependency.

## Scoring and prioritization

- Preserve existing flood-protection points only for recognized protective values such as elevation or flood-resistant design.
- Apply a bounded resilience penalty for a validated FEMA SFHA and a stronger bounded penalty for credible address-level prior-flood evidence.
- Do not double-count overlapping evidence beyond the resilience pillar cap.
- Select a dominant hazard with deterministic ordering: address-level history, official mapped high hazard, high regional hazard, then missing protection and generic maintenance.
- Direct address-level flood history outranks area-level wildfire exposure.
- Every adjustment and recommendation must include plain-language evidence and limitations.

## Homeowner experience

The Resilience page should identify the dominant concern (for example, “Flooding is the first resilience concern”), explain why, list protective strengths and gaps, and recommend relevant actions such as elevation-certificate review, equipment elevation, flood vents where appropriate, flood-resistant materials, drainage/backflow measures, and insurance/records review. It must not imply that FEMA mapping predicts exact depth or proves prior flooding.

## Compatibility

- Existing homes without `floodRisk` or `floodHistory` continue to score.
- Existing API clients may omit both structures.
- The `flood` protection field remains accepted until a later migration renames it.
- No external Florida Flood Record network dependency is introduced in this phase.

## Acceptance criteria

1. FEMA output survives address enrichment, saved-home reload, score submission, archive snapshots, and report rendering.
2. Flood exposure and history never add resilience points as if they were protection.
3. A FEMA SFHA produces a flood-risk explanation and influences resilience within documented bounds.
4. Address-level prior-flood evidence outranks high wildfire exposure in the priority recommendation.
5. Missing or failed FEMA/history data remains unknown.
6. The 5 55th Street regression fixture produces a flood-first recommendation with appropriate caveats.
7. Existing wildfire behavior remains available when it is the strongest supported hazard.

