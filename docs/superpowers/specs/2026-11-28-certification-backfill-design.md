# Certification Backfill and Homeowner Confirmation Design

## Purpose

Selecting a third-party home certification must materially improve the initial home analysis without manufacturing unsupported facts. The calculator will distinguish requirements mandated by the selected certification pathway from features that are merely common or likely.

This design covers the eight certification families currently offered by the pre-analysis gateway:

1. WaterSense labeled homes
2. ENERGY STAR Certified Homes
3. EPA Indoor AirPlus
4. LEED residential
5. NGBS Green
6. Phius / Passive House Institute
7. FORTIFIED Home
8. Wildfire Prepared Home

## Success Criteria

- Selecting a certification retains a matched program, edition, and level through both Basic and Superior analysis paths.
- Mandated requirements populate compatible calculator fields with certification-derived provenance.
- Likely but unverified features appear as homeowner confirmation prompts and do not affect the score until confirmed.
- Unsupported details remain unanswered.
- The Basic review, Superior pillar forms, completeness summary, scoring request, report, and saved evaluation all describe the same effective evidence.
- Removing a certification removes its derived values and prompts without deleting independently confirmed homeowner answers.
- A homeowner-confirmed answer always takes priority over certification inference.

## Evidence Classes

### Mandated

A mandated fact is required by the exact selected program, edition, and level and maps without ambiguity to an existing calculator value.

Mandated facts:

- may populate an unanswered field;
- may affect scoring under the existing field scoring rules;
- display the program, edition, level, official source, clause, and time basis;
- use `certification-derived` presentation language and `inferred` storage provenance;
- never overwrite imported or homeowner-confirmed evidence;
- describe conditions at certification, not necessarily current condition.

### Likely — confirm

A likely fact is common, strongly associated with, or documented during certification, but is not guaranteed as a specific calculator value for every certified project.

Likely facts:

- appear in a separate confirmation queue;
- are score-neutral until the homeowner confirms a value;
- link directly to the relevant pillar question;
- explain why the feature is likely and why confirmation is still needed;
- can be accepted, corrected, marked unknown, or dismissed;
- become `user-confirmed` only after an explicit homeowner action.

### Recognition only

When the program, edition, or level is unknown, or no exact calculator mapping is defensible, the certification remains visible as recognition evidence. It produces report facts and confirmation prompts but no scored field values.

## Gateway Behavior

The gateway first asks for the certification family. It then derives the minimum additional questions from the catalog:

- One edition and one level: select them automatically and disclose the selection.
- One edition with multiple levels: ask for level.
- Multiple editions: ask for edition, then level.
- Unknown pathway: allow “I’m not sure”; save recognition only and explain that exact requirements cannot yet be applied.

The Continue button sends a structured selection containing `programId`, `edition`, and `level`. “None known” preserves the home without adding a claim.

The gateway must work identically before Basic and Superior analysis. Basic does not suppress certification evidence.

## Program Mapping Policy

The published certification library remains the single source of truth. Each mapping must cite an official HTTPS source and an exact clause or section. Marketing summaries may inform homeowner language but cannot authorize an inference rule.

### WaterSense labeled homes

For WaterSense Homes 2.0 Certified, populate these mandated fields when unanswered:

- `toilets = WaterSense`
- `bathroomFaucets = WaterSense`
- `showerheads = WaterSense`

Show report facts that the home passed required leak checks at certification and met the program’s whole-home efficiency requirement. Do not map those facts to `leak`, because the current field describes installed leak-detection or automatic-shutoff equipment rather than leak-free verification.

Create score-neutral prompts for kitchen faucets, dishwasher, clothes washer, hot-water delivery, water monitoring, irrigation, and landscaping. These can contribute to certification performance but are not universally mandated equipment choices.

Official basis: EPA WaterSense Specification for Homes 2.0 and Technical Reference Manual.

### ENERGY STAR Certified Homes

Retain edition-specific recognition and report facts for verified energy modeling, thermal enclosure, HVAC design/commissioning, water management, inspection, and diagnostic testing.

Do not infer a particular HVAC type, fuel, HVAC age, insulation material, window type, ventilation type, HERS value, water heater, solar system, or appliance. Create confirmation prompts for those fields, prioritizing the items documented by the applicable ENERGY STAR reports and checklists.

If a future official edition guarantees a calculator-compatible value, it may be added as a separately reviewed mandated rule.

Official basis: EPA ENERGY STAR Single-Family New Homes or applicable residential program requirements for the selected edition.

### EPA Indoor AirPlus

For Version 2 Gold, retain the reviewed mandated mapping:

- `ventilation = Balanced`

Additional Version 2 requirements for moisture management, radon, pest control, combustion safety, filtration, and low-emission materials remain report facts or confirmation prompts unless the exact requirement maps unambiguously to an available calculator value.

Do not infer ERV versus HRV, monitor installation, specific material chemistry, or current indoor-air measurements.

Official basis: EPA Indoor AirPlus Version 2 Verification Requirements and checklist.

### LEED residential

Store the exact rating system and awarded level. Display recognition and verified broad performance categories.

Do not auto-fill individual feature fields from the award level alone. LEED prerequisites and points can be satisfied through different project strategies. Create confirmation prompts for energy rating, water fixtures, ventilation, materials, solar, transit, green space, and other potentially documented features, with a request for the final LEED scorecard when available.

Official basis: USGBC residential certification guidance and the selected rating-system credit library.

### NGBS Green

Store the exact standard year, certification pathway, and level. Display recognition, mandatory-practice compliance, third-party verification, and broad-category minimum performance as report facts.

Do not auto-fill individual systems or products from the certification level alone. NGBS contains mandatory and voluntary practices, and projects may reach a level through different combinations. Create confirmation prompts aligned to the six green categories and prioritize importing the final verification report.

Official basis: Home Innovation Research Labs NGBS Green certification requirements for the selected edition and pathway.

### Phius / Passive House Institute

Keep Phius and Passive House Institute editions distinct. The homeowner must choose the exact pathway and level before pathway-specific facts are applied.

Display mandated performance facts such as modeled energy limits, airtightness testing, thermal-envelope performance, comfort criteria, and required quality-assurance documentation when supported by the selected pathway.

Do not infer insulation material, insulation thickness, window construction, HVAC technology, heating fuel, solar, battery, or a specific ventilation product from the family name alone.

Create confirmation prompts for:

- tested airtightness result;
- insulation specifications;
- window performance and glazing;
- thermal-bridge details;
- ventilation system and heat-recovery equipment;
- heating, cooling, and water-heating equipment;
- renewable-energy systems where relevant to the selected level.

A pathway may receive an automatic field mapping only when its official requirements guarantee an exact current calculator value across that pathway. For example, a reviewed prescriptive pathway that requires balanced heat-recovery ventilation may map to a compatible ventilation value; performance pathways with alternate compliant designs remain report-only.

Official basis: the selected Phius Certification Guidebook or Passive House Institute criteria. The PROSOCO overview may support homeowner education but not inference rules.

### FORTIFIED Home

Require the exact peril edition and designation level.

Map only level requirements that correspond exactly to calculator values. Candidate reviewed mappings include:

- Gold continuous structural load path to `windProtection = Engineered Continuous Load Path`;
- applicable opening-protection requirements to `windProtection = Rated Opening Protection` only when that value fully represents the selected edition and level.

Roof-level requirements such as enhanced attachment and sealed roof deck remain report facts until the calculator has dedicated compatible fields. Do not infer roof covering material, roof age, connector brand, safe room, or damage immunity.

Official basis: IBHS 2025 FORTIFIED Home Standard for the selected hurricane or high-wind edition.

### Wildfire Prepared Home

For the reviewed 2025 designation:

- Base and Plus populate `roofFireRating = Class A`.
- Base and Plus may populate a wildfire-mitigation value only when the calculator wording accurately represents all required ember and defensible-space measures.
- Plus noncombustible exterior-wall requirements remain conditional until exceptions and decorative elements can be reviewed reliably.

Show other required measures as report facts and confirmation prompts, including vent protection, noncombustible zones, defensible space, gutters, decks, eaves, windows, doors, fencing, and accessory-structure spacing according to level.

Do not infer roof material, current maintenance condition, exact vent product, or universal noncombustible siding where documented exceptions may apply.

Official basis: IBHS Wildfire Prepared Home Technical Standard for the selected edition.

## Data Model

Extend each certification edition with two bounded collections:

- `rules`: existing mandatory exact-value mappings.
- `reviewPrompts`: score-neutral suggestions requiring confirmation.

A review prompt contains:

- stable ID;
- applicable levels;
- target field or pillar;
- homeowner-facing question;
- reason the feature is likely or relevant;
- official source URL and clause;
- optional suggested value;
- time basis;
- status and reviewed date.

The resolver returns:

- `effectiveInput`;
- `derivedFeatures` for mandated rules;
- `reviewPrompts` for likely facts;
- `recognitions`;
- `conflicts`;
- library version.

Review prompts never enter `effectiveInput` and never become provenance until confirmed.

## Frontend Data Flow

1. Gateway records program, edition, and level.
2. The raw home retains only the claim and independently sourced answers.
3. Certification preview resolves the claim against the published library.
4. A presentation-only effective home overlays `derivedFeatures` on unanswered raw fields.
5. Basic review, Superior pillar forms, completeness summaries, and review screens render the same effective home.
6. Certification findings identify filled fields and pending confirmation prompts.
7. Confirming a prompt writes a homeowner-confirmed raw value and suppresses the corresponding prompt.
8. Scoring resolves the raw home again on the server and archives raw input, effective input, certification evidence, prompts, and library version.

The frontend must never persist the presentation-only effective home as raw homeowner data.

## Homeowner Experience

Every derived field displays a compact evidence badge such as:

> Filled from WaterSense Homes 2.0 · Required at certification

Selecting the badge opens the requirement, source, time-basis caveat, and correction controls.

Likely features appear near the relevant pillar rather than in a remote certification panel:

> Passive House documentation probably includes window performance. Confirm the installed windows or leave this unanswered.

The confirmation queue shows progress without treating prompts as required. Users may continue at any time.

## Conflict and Removal Rules

- Homeowner-confirmed and imported values win over certification-derived values.
- A conflicting value creates a review notice; it does not silently change either record.
- Removing a claim recomputes from raw data and removes only values and prompts supported solely by that claim.
- Confirmed corrections survive certification removal.
- Duplicate claims do not multiply points or prompts.
- A claim with unknown edition or level is recognition-only.
- Address mismatch prevents feature inference.

## Publication and Migration

Certification mappings are versioned and published through the existing certification library workflow. Existing historical evaluations retain their original library version and evidence snapshot.

The initial migration will:

- preserve current WaterSense, Indoor AirPlus Gold, and Wildfire mappings;
- add reviewed report facts and confirmation prompts for all eight families;
- add only newly verified exact-value rules;
- update the gateway to capture the edition and level required for matching;
- avoid retroactively changing archived scores.

## Error Handling

- Catalog unavailable: allow “None known” and continuation; do not fabricate selections.
- Preview unavailable: retain the claim, show a retry state, and keep fields unanswered.
- Unknown or retired edition: recognition-only with a request for documentation.
- Conflicting official rules: no automatic value; require review.
- Stale certification library: scoring uses the model-pinned published version and reports that version.

## Test Strategy

### Backend

- Every published rule resolves only for its exact program, edition, and level.
- Every review prompt remains outside `effectiveInput` and scoring provenance.
- WaterSense 2.0 derives all three mandatory fixture fields.
- Unknown edition/level produces recognition only.
- Corrections, conflicts, duplicate claims, address mismatches, removal, and historical versions remain safe.
- Source URLs, clauses, target values, and program-specific allowlists validate at publication.

### Frontend

- Gateway automatically selects only unambiguous edition/level combinations.
- Multi-path programs require explicit edition and level or “I’m not sure.”
- Basic and Superior render the same certification-effective values.
- Derived badges and confirmation prompts are visible in desktop and mobile layouts.
- Prompt confirmation writes homeowner provenance; dismissal does not.
- Certification removal recomputes the presentation without losing confirmed answers.

### End-to-end fixtures

Create one representative property for every certification family and test:

- selected pathway;
- expected mandated fields;
- expected score-neutral prompts;
- score impact limited to mandated mappings;
- report and saved-evaluation evidence;
- mobile and desktop presentation.

## Non-goals

- Verifying certificate authenticity against external registries.
- Inferring specific products, brands, ages, quantities, or current maintenance condition without evidence.
- Treating certification as proof that a historical feature remains installed or operational.
- Awarding a flat certification bonus separate from supported feature mappings.
- Replacing official certification documents with third-party marketing summaries.

## Primary References

- EPA WaterSense Specification for Homes 2.0 and Homes Technical Reference Manual
- EPA ENERGY STAR residential program requirements and certification process
- EPA Indoor AirPlus Version 2 Verification Requirements
- USGBC Guide to Certification: Residential and applicable credit libraries
- Home Innovation Research Labs NGBS Green certification resources
- Phius Certification Guidebook and Passive House Institute criteria
- IBHS 2025 FORTIFIED Home Standard
- IBHS 2025 Wildfire Prepared Home Technical Standard
