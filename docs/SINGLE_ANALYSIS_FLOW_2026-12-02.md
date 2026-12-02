# Single analysis flow — December 2, 2026

## Entry and behavior

The property overview replaces the Basic/Superior choice with one **Start Analysis** action. `frontend/src/AddressPhoto.jsx` always dispatches the inclusive analysis path for a new analysis. Certification and listing steps remain part of that path. Legacy broad preparation remains available internally for archived records; its presence does not expose a second choice in the new gateway.

The overview pairs the property photo and address with five benefits: strengths and weaknesses, comparisons with similar properties, score improvements, maintenance tips, and sustainable products. The address remains visible when no exterior photo is available. The desktop composition uses two columns; narrow screens stack the photo above the explanation and action.

## Evidence tools

`AnalysisFlow.jsx` groups optional evidence under **Upgrade Your Analysis?**. **Upload Documents/Photos** opens the shared capture dialog. **Import/Replace a Listing** expands the listing source choices.

`EvidenceUpload.jsx` provides Documents & equipment labels and Home photos choices. It retains each mounted uploader when switching tabs, and mounts the photo workflow on first use. Findings still require review before application. Document submissions retain the `documents` source and photo submissions retain `walk`; consolidating the entry point does not merge their provenance.

## Data Confidence

`DataConfidence.jsx` adds evidence coverage beside the performance score. A marker on a red–amber–green track represents the rounded percentage of documented plus homeowner-reported details out of the current 47-item assessment checklist. The calculation uses the checklist's actual total, rather than hard-coding 47. Details awaiting review and unanswered details do not count.

The percentage describes assessment completeness, not a probability of score accuracy or a performance score. Visible counts, endpoint labels, an accessible meter value, and the explanatory note communicate its meaning without relying only on color. The review action opens missing details where supplied by the host screen. Forced-color styles preserve the track and marker.

## Existing design system

The implementation preserves Source Sans 3 Variable with the existing Segoe UI/Arial fallbacks, teal actions, pale surfaces, rounded containers, and established focus treatments. `addressPhoto.css` and `desktopEntry.css` adapt the property overview within that system; `dataConfidence.css` adds a semantic evidence gradient without replacing the brand palette. This is an existing-world update: no new visual identity, token file, or `.impeccable` artifact is required.

## Help and compatibility

The shared `backend/app/data/help_guide.json` reflects the single analysis path, consolidated uploads, listing replacement, and evidence-coverage definition. Archived records retain their existing analysis history and broad preparation compatibility. The change does not redefine VPSF scoring or turn the coverage meter into an accuracy guarantee.

This note records component and stylesheet behavior from source inspection. Runtime, accessibility, and regression test results belong in the implementation verification report.
