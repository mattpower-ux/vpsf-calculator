import PrintOptions from './PrintOptions.jsx';
import EvaluationArchive from './EvaluationArchive.jsx';
import { saveEvaluation } from './evaluationArchive.js';
import { pillarActionSummary } from './pillarActionSummary.js';
import Certifications, { CertificationFindings } from './Certifications.jsx';
import { fixtureFields, fixtureOptions, presentationInput } from './certifications.js';
import { homeWithCertificationChoice } from './certificationGateway.js';
import { mergeListingFacts } from './listingGateway.js';
import { useCertificationCatalog, useCertificationPreview } from './useCertificationPreview.js';
import PermitHistory from './PermitHistory.jsx';
import EvidenceSummary from './EvidenceSummary.jsx';
import { permitRequest, schedulePermitLookup, mergeArchivedPermitEvidence, permitEvidenceForHome, confirmPermitWork } from './permitEvidence.js';
import { lookupPermitHistory } from './api/client.js';
import { InclusiveEvidence, CompletenessSummary, RegionalWildfireEvidence } from './AnalysisDepth.jsx';
import { AnalysisDraft } from './AnalysisDraft.jsx';
import { saveDraftEverywhere } from './cloudDraft.js';
import DesktopCalculatorChrome from './DesktopCalculatorChrome.jsx';
import DesktopPillarWizard from './DesktopPillarWizard.jsx';
import { createDesktopPillarProgress, advanceDesktopPillar, selectDesktopPillar, desktopPillarDestination } from './desktopPillarFlow.js';
import { calculatorViewModeFromSearch, requestCalculatorViewMode } from './calculatorViewMode.js';
import { productsForRecommendation } from './desktopImprovementPath.js';
import './desktopImprovementPath.css';
import "./reportCard.css";
import DataConfidence from "./DataConfidence.jsx";
import { AnalysisEvidence, BroadReview } from './AnalysisFlow.jsx';
import { prepareAnalysisHome, analysisRoute } from './analysisLevels.js';
import { mergeProviderFields, savedMatchForAddress } from './propertyScan.js';
import ProductRequestForm from "./ProductRequestForm.jsx";
import { companyWebsite, leadForHome, inquiryHomeFor } from "./productInquiry";
import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import AdminDemo from "./admin/AdminDemo";
import DocumentUpload from "./DocumentUpload.jsx";
import ListingImport, { LISTING_SOURCES, ListingLogo } from "./ListingImport.jsx";
import AddressPhoto from "./AddressPhoto.jsx";
import { analysisEntryInitialState, analysisEntryReducer } from "./analysisEntryFlow.js";
import CaptureDialog from "./CaptureDialog.jsx";
import GuidedHomeWalk from "./GuidedHomeWalk.jsx";
import AnalysisContextLine from "./AnalysisContextLine.jsx";
import { FIELD_LABELS, FIELD_META, OPTIONS as WALK_OPTIONS } from "./guidedHomeWalk.js";
import { applyAnalysisEvidence, applyReviewedPhotoValue, photoFindingConflictText } from "./captureFacts.js";
import { getCostEstimates, getHardieDemo, cacheEducationContent, discoverPublicProperty, enrichPropertyRisk, enrichPropertyWithRentCast, findSavedProperty, geocodeProperty, getArticleReaderUrl, getEducationContent, getHelpGuide, getProductRecommendations, getScoringFormFields, scoreProperty, searchHelpGuide, submitLead, trackProductClick, trackProgress, trackPropertyQuery } from "./api/client";
import { presentationAddress, isPresentationAddress } from "./presentationHome";
import { wildfireAdjustment, wildfireExplanation } from "./wildfire";
import { classification, gradeFor, pillarTone, reportAddress, reportText, REPORT_LIMITATIONS } from "./scorePresentation";
import { buildFutureCosts } from "./futureCosts";
import { catalogCategories, productsInCategory, recommendationCategory, focusedProducts, searchProducts } from "./productCategories";
import { getArchivePage } from "./archivePagination";
import { buildMenuGroups, getResultsMenuItems, hasEntryNavigation } from "./menuNavigation";
import { bottomNavigationItems } from "./bottomNavigation";
import { assessedHomeAddress, assessedHomeStreetAddress } from "./assessedHomeAddress";
import { climateZoneOptionsFor } from "./climateZoneOptions";
import { nextMenuVisit } from "./ecoTips";
import { useEcoTip } from "./useEcoTip";
import EcoTipCard from "./EcoTipCard";
import KeyTakeaways, { AdviceStatus } from "./KeyTakeaways";
import { SponsoredLabel, MatchExplanation } from "./HomeProductRecommendations";
import { useHomeAdvice } from "./useHomeAdvice";
import { confirmedEdit, importedHome, joinAdviceProducts, demoAdviceHome } from "./homeAdvice";
import "./advice.css";
import { pillarDefinitionTopics } from "./pillarDefinitionTopics";
import { manualChapters, manualChapterAt } from "./guideManual";
import { themeFromSearch } from "./theme";
import { resolveAddressSearch } from "./addressSearch";
import { createScoreRequestSession, resultForCurrentAssessment, requiresAssessmentScore } from "./scoreSession";
import knowHowCatalog from "./data/knowHowArticles.json";
import { recordedPillarFeatures } from "./recordedFeatures";
import { heatingResilienceDefaults, heatingResilienceOptions, assessmentImprovements, heatingSelectionPatch } from "./heatingResilience";
import { insurancePoints, parseWarrantyRecords, warrantyPoints } from './financialRiskDetails.js';
import vpsfBanner from "./assets/vpsf-banner.jpg";
import brandPreviewLogo from "./assets/brand-preview/VPSF_Logo_Primary_Color.svg";
import demoOrlandoHome from "./assets/demo-orlando-home.jpg";
import demoCaliforniaExterior from "./assets/demo-california-exterior.png";
import cognitionIcon from "./assets/cognition-icon.png";
import atasRoofingThumb from "./assets/Atas-roofing.jpg";
import certainteedSolarisThumb from "./assets/Certainteed-Solaris.jpg";
import euroshieldThumb from "./assets/euroshield.jpg";
import kohlerFaucetThumb from "./assets/kohler-faucet.jpg";
import moenShowerThumb from "./assets/moen-shower.jpg";
import niagaraToiletThumb from "./assets/Niagara-toilet.jpg";
import arboristThumb from "./assets/ARBORIST1.jpg";
import rachioThumb from "./assets/rachio.jpg";
import sprinklerTipImage from "./assets/eco-tip-sprinkler.jpg";
import waterHeaterTipImage from "./assets/products/rheem-proterra.jpg";
import { demoProperties } from "./demo/demoProperties";
import { productPhotos } from "./productPhotos.js";
import { resilienceFeatures, resilienceRecordNotes, resilienceActionSummary } from "./resilienceFeatures.js";
import { demoProducts } from "./demo/demoProducts";
import {
  ArrowRight,
  Award,
  BatteryCharging,
  Bike,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Droplets,
  Download,
  ExternalLink,
  FileSearch,
  Filter,
  Flame,
  HeartPulse,
  Home,
  Layers,
  Leaf,
  MapPin,
  Menu,
  Maximize2,
  RotateCw,
  Minimize2,
  Package,
  Pause,
  Play,
  PlugZap,
  Search,
  Shield,
  Share2,
  Sparkles,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  Wallet,
  Wind,
  X,
  Zap
} from "lucide-react";

const VPSF_BANNER = vpsfBanner;

const SCREEN_LABELS = {
  0: "Existing Home Intake",
  1: "Property Details",
  2: "Home Specs",
  3: "Review & Confirm",
  4: "Score Dashboard",
  5: "Pillar Breakdown",
  6: "Recommendations",
  7: "Products",
  8: "Share Your Score",
  9: "VPSF Report Card",
  10: "Pillar Detail",
  11: "Listing Import",
  12: "Analyzing",
  13: "Product Detail",
  14: "All Home Specs",
  15: "Recommendation Detail",
  16: "Product Categories",
  17: "Path to 700",
  18: "Future Cost",
  19: "Comparison",
  20: "Matching Product Detail",
  21: "Learn More",
  22: "Pillar Insights",
  23: "Menu",
  24: "My Scores",
  25: "Help",
  26: "Pillar Definition",
  27: "VPSF Field Guide",
  28: "Product Categories",
  29: "Home analysis",
  30: "Analysis overview",
  31: "Archived Scores"
};

function getOrCreateSessionId() {
  const key = "vpsf_session_id";
  const existing = window.localStorage.getItem(key);
  if (existing) return existing;
  const value = window.crypto?.randomUUID?.() || `session-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  window.localStorage.setItem(key, value);
  return value;
}

function demoMlsFromProperty(property) {
  return {
    mlsNumber: property.mlsNumber,
    address: property.address,
    url: property.listingUrl,
    scanName: `mls-listing-${property.id}.pdf`
  };
}

const PILLARS = [
  { key: "energy", label: "Energy", short: "Energy", max: 200, icon: Zap, accent: "green" },
  { key: "water", label: "Water", short: "Water", max: 100, icon: Droplets, accent: "blue" },
  { key: "health", label: "Health", short: "Health", max: 200, icon: HeartPulse, accent: "green" },
  { key: "resilience", label: "Resilience", short: "Resilience", max: 200, icon: Shield, accent: "green" },
  { key: "carbon", label: "Carbon & Materials", short: "Carbon", max: 150, icon: Leaf, accent: "gold" },
  { key: "financial", label: "Financial Risk", short: "Financial", max: 100, icon: Wallet, accent: "blue" },
  { key: "community", label: "Community & Mobility", short: "Community", max: 50, icon: Bike, accent: "green" }
];


const PILLAR_DETAILS = {
  energy: {
    title: "Energy Performance",
    summary: "This score reflects verified efficiency, electrification, solar readiness, and the home's ability to reduce monthly energy exposure.",
    pros: [
      "Heat pump HVAC system",
      "Heat pump water heater",
      "Solar PV plus battery storage",
      "EV charger installed",
      "HERS range places the home above code-minimum performance"
    ],
    cons: [
      "Demand-response readiness is not yet documented",
      "Exact modeled annual kWh use is not included",
      "Utility-rate comparison is not yet connected to SmartData"
    ]
  },
  water: {
    title: "Water Performance",
    summary: "This score reflects fixture efficiency, water reuse, leak protection, landscaping, and local water-risk context.",
    pros: [
      "Low-flow showerheads",
      "Low-flow toilets",
      "Xeriscaped yard",
      "WaterSense Home v2 performance",
      "Rainwater harvesting strategy documented"
    ],
    cons: [
      "No installed leak detection",
      "High local water usage rates",
      "Dry climate zone",
      "No greywater reuse documentation"
    ]
  },
  health: {
    title: "Health & Indoor Environment",
    summary: "This score reflects indoor air quality, ventilation, material emissions, daylighting, acoustics, and third-party health-related documentation.",
    pros: [
      "EPA Indoor airPLUS documentation",
      "ERV / HRV ventilation",
      "Low / no-VOC material selections",
      "IAQ monitoring included",
      "Daylighting and acoustic comfort features documented"
    ],
    cons: [
      "Filtration level is not yet verified",
      "CO2, PM2.5, and VOC sensor specifications are not attached",
      "No post-occupancy IAQ test results included"
    ]
  },
  resilience: {
    title: "Resilience & Durability",
    summary: "This score reflects storm, flood, fire, moisture, backup-power, and durability features that reduce ownership and insurance risk.",
    pros: [
      "FORTIFIED Silver certification",
      "Elevated / flood-resistant design",
      "Enhanced moisture management",
      "Battery backup",
      "Impact-rated roof or roof system documentation"
    ],
    cons: [
      "FORTIFIED Gold documentation is not present",
      "No verified insurance-discount letter attached",
      "Wildfire defensible-space features are not documented"
    ]
  },
  carbon: {
    title: "Carbon & Materials",
    summary: "This score reflects embodied carbon, operational carbon, material disclosure, EPD documentation, and lower-carbon construction strategies.",
    pros: [
      "Documented EPDs + CLF benchmark approach",
      "Low-carbon concrete selected",
      "Wood-heavy structural strategy",
      "Electrified systems reduce operational emissions"
    ],
    cons: [
      "Full whole-home embodied carbon model is not attached",
      "Zero Carbon certification is not documented",
      "Manufacturer-specific EPD links are incomplete"
    ]
  },
  financial: {
    title: "Financial / Ownership Risk",
    summary: "This score reflects monthly cost exposure, insurance risk, warranty protection, maintenance planning, and risk-adjusted ownership cost.",
    pros: [
      "Verified insurance discount",
      "Long-term warranties",
      "Maintenance cost model provided",
      "Leak protection contributes to lower ownership risk"
    ],
    cons: [
      "Full PIETIM calculation is not yet connected to buyer income",
      "Local insurance quote data is not attached",
      "Maintenance assumptions need third-party verification"
    ]
  },
  community: {
    title: "Community & Mobility",
    summary: "This score reflects access to services, transportation options, open space, shared amenities, and low-car lifestyle potential.",
    pros: [
      "WalkScore above 70",
      "Nearby transit and services",
      "Community green space",
      "Shared amenities",
      "Bike infrastructure"
    ],
    cons: [
      "Transit frequency is not yet verified",
      "School, food, and medical access scores are not connected",
      "Long-term neighborhood climate-risk data is not yet included"
    ]
  }
};

const defaultHome = {
  latitude: null,
  longitude: null,
  wildfire: null,
  address: "123 Harbor View Dr.",
  city: "Jacksonville",
  state: "FL",
  zip: "32202",
  squareFeet: "2450",
  yearBuilt: "2021",
  homeType: "Single Family Detached",
  unitCount: "1",
  stories: "2",
  bedrooms: "4",
  bathrooms: "3.5",
  garage: "2 Car Garage",
  lotSize: "0.18 acres",
  climateZone: "2A - Hot Humid",
  occupancy: "Owner Occupied",
  ...heatingResilienceDefaults,
  hvac: "Heat Pump (Electric)",
  hvacAge: "Unknown",
  waterHeater: "Heat Pump Water Heater",
  waterHeaterAge: "Unknown",
  roof: "Architectural Shingle",
  roofAge: "Unknown",
  windows: "Double Pane, Low-E",
  insulation: "R-19 Walls / R-38 Attic",
  solar: "5.2 kW Solar PV + Battery",
  hers: "21–30",
  evReady: "EV Charger Installed",
  fortified: "FORTIFIED Silver",
  flood: "Elevated / Flood-Resistant",
  moisture: "Enhanced Moisture Management",
  backup: "Battery Backup",
  healthCert: "EPA Indoor airPLUS",
  ventilation: "ERV / HRV",
  materials: "Low / No-VOC",
  iaq: "IAQ Monitoring",
  daylighting: "Daylighting + Acoustic Comfort",
  carbonStrategy: "Documented EPDs + CLF Benchmark",
  carbonConcrete: "Low-Carbon Concrete",
  structure: "Wood-Heavy Structure",
  waterStandard: "WaterSense Home v2",
  leak: "Leak Detection + Auto Shutoff",
  reuse: "Rainwater Harvesting",
  irrigation: "Unknown",
  landscape: "Drought-Tolerant Landscaping",
  pietim: "25–30%",
  insurance: "Verified Insurance Discount",
  warranty: "Long-Term Warranties",
  maintenance: "Maintenance Cost Model Provided",
  walkscore: "70+",
  transit: "Nearby Transit / Services",
  greenspace: "Community Green Space",
  amenities: "Shared Amenities",
  bike: "Bike Infrastructure"
};

defaultHome.provenance = Object.fromEntries(Object.keys(defaultHome).map(key => [key, {origin: "unknown", source: "Initial form default"}]));

const equipmentAgeOptions = ["1-5 years", "6-10 years", "11-15 years", "16+ years"];
const selectOptions = {
  hvacAge: equipmentAgeOptions,
  waterHeaterAge: equipmentAgeOptions,
  insulationAttic: ["None", "R-13", "R-34 plus"],
  insulation: ["Unknown", "R-13", "R-19", "Greater than R-19"],
  homeType: ["Single Family Detached", "Townhome", "Condo", "Multifamily", "Manufactured Home"],
  stories: ["1", "1.5", "2", "3+"],
  occupancy: ["Owner Occupied", "Rental", "Builder Spec", "For Sale"],
  hvac: ["Heat Pump (Electric)", "Heat Pump (Electric) + Boiler", "Geothermal", "Gas Furnace", "Electric Resistance", "Boiler", "Combination Boiler", "Condensing Boiler (AFUE 90%+)", "Condensing Combination Boiler (AFUE 90%+)", "Hydronic Heating", "Unknown"],
  waterHeater: ["Heat Pump Water Heater", "Tank Electric", "Tank Gas", "Tankless Gas", "Solar Thermal", "Combination Boiler", "Condensing Combination Boiler (AFUE 90%+)", "Unknown"],
  solar: ["None", "Solar PV", "Solar PV + Battery"],
  evReady: ["None", "EV Ready", "EV Charger Installed"],
  hers: ["≤ 0", "1–10", "11–20", "21–30", "31–40", "41–50", "51–60", "61–70", "71–80", "81–90", "Code-Minimum"],
  fortified: ["FORTIFIED Gold", "FORTIFIED Silver", "FORTIFIED Bronze", "Wildfire Prepared Home", "None"],
  flood: ["Elevated / Flood-Resistant", "Flood-Resistant Materials", "Standard Construction", "Unknown"],
  roof: ["Impact-Rated Roof", "Architectural Shingle", "Metal Roof", "Tile Roof", "Unknown"],
  moisture: ["Enhanced Moisture Management", "Standard Moisture Details", "Unknown"],
  backup: ["Battery Backup", "Generator Ready", "None"],
  healthCert: ["WELL or Fitwel Residential", "EPA Indoor airPLUS", "RESET Air or Equivalent", "None"],
  ventilation: ["ERV / HRV", "Balanced Ventilation", "Exhaust Only", "None / Unknown"],
  materials: ["Low / No-VOC", "Standard Materials", "Unknown"],
  iaq: ["IAQ Monitoring", "CO2 Monitoring Only", "None"],
  daylighting: ["Daylighting + Acoustic Comfort", "Daylighting Only", "Standard"],
  carbonStrategy: [
    {value:"Documented EPDs + CLF Benchmark",label:"Yes, for several major materials"},
    {value:"Partial Material Disclosure",label:"Yes, for one or two materials"},
    {value:"No Accounting",label:"No documentation"},
    {value:"Unknown",label:"Not sure"}
  ],
  carbonConcrete: [
    {value:"Low-Carbon Concrete",label:"Yes"}, {value:"Standard Concrete",label:"No"},
    {value:"Unknown",label:"Not sure"}, {value:"Not Applicable",label:"Not applicable"}
  ],
  structure: [
    {value:"Wood-Heavy Structure",label:"Mostly wood"},
    {value:"Mixed Structure",label:"A mix of wood, steel, or concrete"},
    {value:"Steel / Concrete Heavy",label:"Mostly steel or concrete"},
    {value:"Unknown",label:"Not sure"}
  ],
  waterStandard: ["WaterSense Home v2", "HERS H2O", "WERS Rated", "Code-Minimum"],
  leak: ["Leak Detection + Auto Shutoff", "Leak Detection Only", "Verified leak checks at certification", "None"],
  reuse: ["Rainwater Harvesting", "Greywater", "None"],
  landscape: ["Drought-Tolerant Landscaping", "Standard Landscaping", "High-Water Landscaping"],
  pietim: ["< 25%", "25–30%", "30–35%", "35–40%", "> 40%", {value:"Unknown",label:"Not sure"}],
  insurance: ["Verified insurer discount", "Wind-mitigation inspection documents qualifying features", "Potential discount eligibility", "No known discount", "Unknown"],
  warranty: ["Unknown"],
  maintenance: ["Maintenance Cost Model Provided", "Basic Maintenance Guidance", "None"],
  walkscore: ["70+", "50–69", "Below 50", "Unknown"],
  transit: ["Nearby Transit / Services", "Limited Access", "None / Unknown"],
  greenspace: ["Community Green Space", "Nearby Park", "None / Unknown"],
  amenities: ["Shared Amenities", "Limited Amenities", "None"],
  bike: ["Bike Infrastructure", "Bikeable Streets", "None / Unknown"]
};
const depthOptions = {...selectOptions,...heatingResilienceOptions,
  toilets:fixtureOptions, bathroomFaucets:fixtureOptions, showerheads:fixtureOptions,
  roofFireRating:['Unknown','Class A'],
  siding:["Wood clapboard","Wood siding","Cedar shingles","Engineered wood","Vinyl","Fiber cement","Brick","Stucco","Metal","Other"],
  roof:["Asphalt shingles","Architectural Shingle","Metal","Clay tile","Concrete tile","Other"],
  irrigation:["No irrigation","Conventional Irrigation","Smart Irrigation","Drip Irrigation","Xeriscaping"]};


function scoreHome(home) {
  const energyBase = {
    "≤ 0": 160,
    "1–10": 150,
    "11–20": 140,
    "21–30": 130,
    "31–40": 120,
    "41–50": 110,
    "51–60": 100,
    "61–70": 85,
    "71–80": 70,
    "81–90": 55,
    "Code-Minimum": 40
  }[home.hers] || 40;

  let energy = energyBase;
  if (home.solar.includes("Solar PV")) energy += 10;
  if (home.solar.includes("Battery")) energy += 10;
  if (home.hvac.includes("Heat Pump") || home.hvac.includes("Geothermal")) energy += 10;
  if (home.evReady !== "None") energy += 5;
  if (home.insulationAttic === "R-34 plus") energy += 10;
  energy += {"R-19":5,"Greater than R-19":10}[home.insulation] || 0;
  energy = Math.min(200, energy);

  let resilience = {
    "FORTIFIED Gold": 160,
    "FORTIFIED Silver": 140,
    "FORTIFIED Bronze": 120,
    "Wildfire Prepared Home": 100,
    "None": 40
  }[home.fortified] || 40;
  if (home.flood.includes("Elevated") || home.flood.includes("Flood")) resilience += 10;
  if (home.roof.includes("Impact") || home.roof.includes("Metal")) resilience += 10;
  if (home.moisture.includes("Enhanced")) resilience += 10;
  if (home.backup !== "None") resilience += 10;
  resilience = Math.max(0, Math.min(200, resilience + wildfireAdjustment(home)));

  let health = {
    "WELL or Fitwel Residential": 120,
    "EPA Indoor airPLUS": 90,
    "RESET Air or Equivalent": 80,
    "None": 40
  }[home.healthCert] || 40;
  if (home.ventilation.includes("ERV") || home.ventilation.includes("Balanced")) health += 20;
  if (home.materials.includes("VOC")) health += 20;
  if (home.iaq.includes("Monitoring")) health += 20;
  if (home.daylighting.includes("Daylighting")) health += 20;
  health = Math.min(200, health);

  let carbon = {
    "Zero Carbon Certified": 120,
    "Documented EPDs + CLF Benchmark": 90,
    "Partial Material Disclosure": 60,
    "No Accounting": 30
  }[home.carbonStrategy] || 30;
  if (home.carbonConcrete.includes("Low-Carbon")) carbon += 10;
  if (home.structure.includes("Wood")) carbon += 10;
  if (home.hvac.includes("Heat Pump") || home.hvac.includes("Geothermal")) carbon += 10;
  carbon = Math.min(150, carbon);

  let water = {
    "WaterSense Home v2": 60,
    "HERS H2O": 50,
    "WERS Rated": 40,
    "Code-Minimum": 20
  }[home.waterStandard] || 20;
  if (home.leak.includes("Auto")) water += 15;
  if (home.reuse !== "None") water += 15;
  if (home.landscape.includes("Drought")) water += 10;
  water = Math.min(100, water);

  let financial = {
    "< 25%": 60,
    "25–30%": 50,
    "30–35%": 40,
    "35–40%": 25,
    "> 40%": 10
  }[home.pietim] || 40;
  financial += insurancePoints(home.insurance);
  const warrantyRecords=parseWarrantyRecords(home.warrantyRecords);
  if (Array.isArray(home.warrantyRecords)) financial += warrantyPoints(warrantyRecords);
  else if (home.warranty.includes("Long")) financial += 15;
  if (home.maintenance.includes("Model")) financial += 10;
  if (home.leak.includes("Auto")) financial += 10;
  financial = Math.min(100, financial);

  let community = 0;
  if (home.walkscore === "70+") community += 15;
  if (home.transit.includes("Nearby")) community += 10;
  if (home.greenspace.includes("Green") || home.greenspace.includes("Park")) community += 10;
  if (home.amenities.includes("Shared")) community += 10;
  if (home.bike.includes("Bike")) community += 5;
  community = Math.min(50, community);

  const scores = { energy, water, health, resilience, carbon, financial, community };
  return {
    scores, total: Object.values(scores).reduce((a, b) => a + b, 0),
    explanations: { resilience: wildfireExplanation(home) }
  };
}


function resultFromDemoProperty(property) {
  if (!property?.scores) return null;
  return {
    scores: property.scores,
    total: Object.values(property.scores).reduce((sum, value) => sum + value, 0),
    property
  };
}

const optionValue = option => typeof option === "object" ? option.value : option;
const optionLabel = option => typeof option === "object" ? option.label : option;

function Field({ label, value, onChange, options, wide = false, emptyLabel = "Select if known", maxLength, help }) {
  // Legacy certificate claims remain in the raw archive, not carbon choices.
  if (options === selectOptions.carbonStrategy && value === 'Zero Carbon Certified') value = '';
  return (
    <label className={`${wide ? "field fieldWide" : "field"} ${String(value ?? "").trim() ? "fieldAnswered" : "fieldUnanswered"}`}>
      <span>{label}</span>
      {options ? (
        <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">{emptyLabel}</option>
          {value && !options.some(option => optionValue(option) === value) && <option value={value}>{value}</option>}
          {options.map((option) => (
            <option key={optionValue(option)} value={optionValue(option)}>{optionLabel(option)}</option>
          ))}
        </select>
      ) : (
        <input value={value ?? ""} maxLength={maxLength} placeholder="Not provided" onChange={(e) => onChange(e.target.value)} />
      )}
      {help && <small className="fieldHelp">{help}</small>}
    </label>
  );
}

function CustomScoringFields({ fields, home, updateExtra, pillars }) {
  const visible = fields.filter((field) => pillars.includes(field.pillar));
  if (!visible.length) return null;
  return (
    <section className="formSection compactSpecsSection">
      <h3>Additional Home Details</h3>
      {visible.map((field) => (
        <label className="field" key={field.id}>
          <span>{field.label}</span>
          {field.kind === "checkbox" ? (
            <select value={String(home.extraInputs?.[field.id] ?? "Unknown")} onChange={(event) => updateExtra(field.id, event.target.value === "Unknown" ? "Unknown" : event.target.value === "true")}>
              <option value="Unknown">Unknown</option><option value="true">Yes</option><option value="false">No</option>
            </select>
          ) : field.kind === "select" ? (
            <select value={home.extraInputs?.[field.id] ?? "Unknown"} onChange={(event) => updateExtra(field.id, event.target.value)}>
              <option>Unknown</option>{field.choices.map((choice) => <option key={choice}>{choice}</option>)}
            </select>
          ) : (
            <input type="number" min={field.minimum} max={field.maximum} value={home.extraInputs?.[field.id] ?? ""} onChange={(event) => updateExtra(field.id, event.target.value === "" ? "Unknown" : Number(event.target.value))} />
          )}
          {field.helper && <small>{field.helper}</small>}
        </label>
      ))}
    </section>
  );
}

function ProgressDots({ step }) {
  return (
    <div className="progressDots" aria-label={`Step ${step} of 4`}>
      {[1, 2, 3, 4].map((dot) => (
        <span key={dot} className={dot <= step ? "active" : ""} />
      ))}
    </div>
  );
}

function MobileCalculatorChrome({ children, screen, setScreen, onBack, onViewMode, home }) {
  const isBrandTheme = themeFromSearch(window.location.search) === "brand";
  const shellRef = useRef(null);
  useEffect(() => {
    shellRef.current?.scrollTo(0, 0);
    shellRef.current?.querySelector(".screen")?.scrollTo(0, 0);
    const heading = shellRef.current?.querySelector(".screen h1, .screen h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }, [screen]);
  return (
    <div className={`phoneShell${hasEntryNavigation(screen) ? " entryNavShell" : ""}`} ref={shellRef}>
      <div className="bannerWrap">
        <img src={isBrandTheme ? brandPreviewLogo : VPSF_BANNER} alt="VPSF Value Per Square Foot" />
        <span className="brandCredit">POWERED BY GREEN BUILDER MEDIA</span>
        {screen === 0 && <span className="freeSeal" aria-label="A free report card for your home">
          A FREE REPORT CARD FOR YOUR HOME
          <Sparkles className="freeSealSparkle" size={13} strokeWidth={2.2} aria-hidden="true" />
        </span>}
      </div>
      <button type="button" className="mobileDesktopSwitch" onClick={() => onViewMode("desktop")}>
        <Maximize2 size={14} aria-hidden="true" />
        Desktop view
      </button>
      {screen > 0 && screen !== 12 && (
        <button className="backButton" onClick={() => (onBack ? onBack() : setScreen(Math.max(0, screen - 1)))} aria-label="Go back">
          <ChevronLeft size={24} strokeWidth={4} />
        </button>
      )}
      {children}
      {screen === 0 && <div className="measurementFooter" aria-label="Measuring performance, durability, efficiency, and resilience">
        <strong>MEASURING</strong>
        <div className="measurementValues">
          <span>Performance</span>
          <span>Durability</span>
          <span>Efficiency</span>
          <span>Resilience</span>
        </div>
      </div>}
      {[1,2,3,14,29,30].includes(screen) && home?.address && home?.analysisLevel && <AnalysisDraft home={home} compact/>}
      {screen !== 12 && <BottomNav active={[4, 5, 9, 10, 17, 18, 19, 24, 31].includes(screen) ? "My Scores" : [25, 27].includes(screen) ? "Help?" : "Menu"} setScreen={setScreen} />}
    </div>
  );
}

function CalculatorChrome({ viewMode, ...props }) {
  return viewMode === "desktop"
    ? <DesktopCalculatorChrome {...props} />
    : <MobileCalculatorChrome {...props} />;
}

function BottomNav({ active, setScreen }) {
  const icons = { Restart: Home, "My Scores": ClipboardList, "Help?": CircleHelp, Menu };
  return (
    <nav className="bottomNav" aria-label="Main navigation">
      {bottomNavigationItems.map(({ label, screen }) => {
        const Icon = icons[label];
        return <button key={label} className={active === label || (active === "Pillars" && label === "My Scores") ? "active" : ""} onClick={() => setScreen(screen)}>
          <Icon size={17} />
          <span>{label}</span>
        </button>;
      })}
    </nav>
  );
}

function MiniScore({ pillar, value }) {
  const Icon = pillar.icon;
  const pct = Math.round((value / pillar.max) * 100);
  return (
    <div className={`miniScore ${pillar.accent}`}>
      <div className="miniRing" style={{ background: `conic-gradient(#16834f ${pct * 3.6}deg, #e6edf3 0)` }}>
        <div className="miniRingInner">
          <Icon size={17} />
          <strong>{value}</strong>
          <em>/{pillar.max}</em>
        </div>
      </div>
      <span>{pillar.short}</span>
    </div>
  );
}

const listingSources = [
  ["MLS", Home, "Import MLS Listing", "Use a listing number, address, URL, or listing sheet."],
  ["Zillow", FileSearch, "Import Zillow Listing", "Connect through a licensed API when available."],
  ["Realtor.com", FileSearch, "Import Realtor.com Listing", "Connect through a licensed API when available."],
  ["Redfin", FileSearch, "Import Redfin Listing", "Connect through a licensed API when available."]
];

const quickScanSources = [
  ["Public records", "Year built, size, parcel, tax, and sales signals"],
  ["Permits", "Roof, HVAC, solar, window, water heater, and remodel history"],
  ["Risk layers", "Flood, wind, climate, utility, and location context"]
];



const stateNameToCode = {
  alabama: "AL",
  alaska: "AK",
  arizona: "AZ",
  arkansas: "AR",
  california: "CA",
  colorado: "CO",
  connecticut: "CT",
  delaware: "DE",
  florida: "FL",
  georgia: "GA",
  hawaii: "HI",
  idaho: "ID",
  illinois: "IL",
  indiana: "IN",
  iowa: "IA",
  kansas: "KS",
  kentucky: "KY",
  louisiana: "LA",
  maine: "ME",
  maryland: "MD",
  massachusetts: "MA",
  michigan: "MI",
  minnesota: "MN",
  mississippi: "MS",
  missouri: "MO",
  montana: "MT",
  nebraska: "NE",
  nevada: "NV",
  "new hampshire": "NH",
  "new jersey": "NJ",
  "new mexico": "NM",
  "new york": "NY",
  "north carolina": "NC",
  "north dakota": "ND",
  ohio: "OH",
  oklahoma: "OK",
  oregon: "OR",
  pennsylvania: "PA",
  "rhode island": "RI",
  "south carolina": "SC",
  "south dakota": "SD",
  tennessee: "TN",
  texas: "TX",
  utah: "UT",
  vermont: "VT",
  virginia: "VA",
  washington: "WA",
  "west virginia": "WV",
  wisconsin: "WI",
  wyoming: "WY"
};

const streetSuffixWords = new Set([
  "alley",
  "aly",
  "avenue",
  "ave",
  "av",
  "boulevard",
  "blvd",
  "circle",
  "cir",
  "court",
  "ct",
  "drive",
  "dr",
  "highway",
  "hwy",
  "lane",
  "ln",
  "parkway",
  "pkwy",
  "place",
  "pl",
  "road",
  "rd",
  "square",
  "sq",
  "street",
  "st",
  "terrace",
  "ter",
  "trail",
  "trl",
  "way"
]);

function normalizeState(value) {
  const trimmed = (value || "").trim();
  if (trimmed.length === 2) return trimmed.toUpperCase();
  return stateNameToCode[trimmed.toLowerCase()] || trimmed;
}

function parseAddressParts(rawAddress) {
  const value = (rawAddress || "").replace(/\s+/g, " ").trim();
  const commaParts = value.split(",").map((part) => part.trim()).filter(Boolean);
  if (commaParts.length >= 3) {
    const stateZip = commaParts[2].replace(/United States/i, "").trim().split(/\s+/);
    return {
      address: commaParts[0],
      city: commaParts[1],
      state: normalizeState(stateZip[0] || ""),
      zip: stateZip.find((part) => /^\d{5}/.test(part)) || ""
    };
  }

  const stateZipMatch = value.match(/^(.*?)\s+([A-Z]{2}|[A-Za-z ]+)\s+(\d{5}(?:-\d{4})?)$/);
  if (stateZipMatch) {
    const beforeState = stateZipMatch[1].trim();
    const beforeStateWords = beforeState.split(/\s+/);
    const suffixIndex = beforeStateWords.findLastIndex((word) =>
      streetSuffixWords.has(word.toLowerCase().replace(/[^\w]/g, ""))
    );
    if (suffixIndex > 0 && suffixIndex < beforeStateWords.length - 1) {
      return {
        address: beforeStateWords.slice(0, suffixIndex + 1).join(" "),
        city: beforeStateWords.slice(suffixIndex + 1).join(" "),
        state: normalizeState(stateZipMatch[2]),
        zip: stateZipMatch[3]
      };
    }
  }

  const looseMatch = value.match(/^(.*?)([A-Za-z][A-Za-z .'-]+?)\s+([A-Z]{2}|[A-Za-z ]+)\s+(\d{5}(?:-\d{4})?)$/);
  if (looseMatch) {
    return {
      address: looseMatch[1].trim().replace(/[,\s]+$/, ""),
      city: looseMatch[2].trim().replace(/[,\s]+$/, ""),
      state: normalizeState(looseMatch[3]),
      zip: looseMatch[4]
    };
  }

  return { address: value, city: "", state: "", zip: "" };
}

function hasUsableValue(value) {
  return value !== undefined && value !== null && value !== "" && value !== "Unknown" && value !== "None / Unknown";
}

function joinUniqueNotes(...notes) {
  const seen = new Set();
  return notes
    .filter(Boolean)
    .flatMap((note) => String(note).split(/(?<=\.)\s+/))
    .map((note) => note.trim())
    .filter(Boolean)
    .filter((note) => {
      const key = note.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join(" ");
}

function mergePropertyFacts(primary, fallback) {
  if (!primary) return fallback;
  if (!fallback) return primary;

  const merged = mergeProviderFields(primary, fallback);
  merged.sourceNote = joinUniqueNotes(primary.sourceNote, fallback.sourceNote);
  return merged;
}

function mergeSavedPropertySnapshot(current, saved) {
  if (!saved || typeof saved !== "object") return current;
  const merged = { ...current, provenance: {...current.provenance, ...saved.provenance} };
  const protectedFields = new Set(["address", "city", "state", "zip"]);
  Object.entries(saved).forEach(([key, value]) => {
    if (key === "sourceNote" || key === "provenance") return;
    if (protectedFields.has(key) && hasUsableValue(merged[key])) return;
    if (hasUsableValue(value)) {
      merged[key] = value;
      if (!saved.provenance?.[key]) delete merged.provenance[key];
    }
  });
  if (current.sourceNote || saved.sourceNote) {
    merged.sourceNote = joinUniqueNotes(current.sourceNote, saved.sourceNote);
  }
  if (merged.permitEvidence) merged.permitEvidence = permitEvidenceForHome(merged);
  return merged;
}

function savedPropertyToHome(record) {
  return mergeSavedPropertySnapshot(
    {
      ...defaultHome,
      address: record.address || "",
      city: record.city || "",
      state: normalizeState(record.state || ""),
      zip: record.zip || "",
      sourceNote: "Loaded saved property details from the VPSF archive. No new property-data API pull was used."
    },
    record.latestSnapshot
  );
}

function savedPropertyToHomeForEnteredAddress(record, enteredAddress) {
  const parsedAddress = parseAddressParts(enteredAddress);
  return mergeSavedPropertySnapshot(
    {
      ...defaultHome,
      address: parsedAddress.address || record.address || "",
      city: parsedAddress.city || record.city || "",
      state: normalizeState(parsedAddress.state || record.state || ""),
      zip: parsedAddress.zip || record.zip || "",
      sourceNote: "Loaded saved property details from the VPSF archive. No new property-data API pull was used."
    },
    record.latestSnapshot
  );
}

function formatSavedAddress(record) {
  return [
    record.address,
    record.city,
    [normalizeState(record.state), record.zip].filter(Boolean).join(" ")
  ].filter(Boolean).join(", ");
}

function homeFromExistingScan(enteredAddress, geocode, rentcastProperty, discoveredProperty, riskEnrichment) {
  const home = rawHomeFromExistingScan(enteredAddress, geocode, rentcastProperty, discoveredProperty, riskEnrichment);
  const provenance = {...home.provenance};
  for (const key of ['address','city','state','zip']) {
    if (home[key] && home[key] !== 'Unknown') provenance[key] = {origin:'imported',source:'Address lookup'};
  }
  if (riskEnrichment) for (const key of ['climateZone']) {
    if (home[key] && home[key] !== 'Unknown') provenance[key] = {origin:'imported',source:'Geographic risk enrichment'};
  }
  return {...home,provenance};
}

function rawHomeFromExistingScan(enteredAddress, geocode, rentcastProperty, discoveredProperty, riskEnrichment) {
  const publicRecordProperty = mergePropertyFacts(rentcastProperty, discoveredProperty);
  const enteredParts = parseAddressParts(enteredAddress);

  if (publicRecordProperty) {
    return {
      ...defaultHome,
      ...publicRecordProperty,
      provenance: {...defaultHome.provenance, ...importedHome(publicRecordProperty).provenance},
      latitude: geocode?.latitude ?? null,
      longitude: geocode?.longitude ?? null,
      wildfire: riskEnrichment?.wildfire ?? null,
      address: enteredParts.address || geocode?.address || publicRecordProperty.address || enteredAddress,
      city: enteredParts.city || geocode?.city || publicRecordProperty.city || "",
      state: normalizeState(enteredParts.state || geocode?.state || publicRecordProperty.state || ""),
      zip: enteredParts.zip || geocode?.zip || publicRecordProperty.zip || "",
      climateZone: riskEnrichment?.climateZone || publicRecordProperty.climateZone || "Unknown",
      flood: publicRecordProperty.flood || "Unknown",
      sourceNote: `${publicRecordProperty.sourceNote || "Public property facts returned."} ${riskEnrichment?.sourceNote || ""}`.trim(),
    };
  }

  const resolvedAddress = geocode?.normalizedAddress || enteredAddress;
  const parsedAddress = parseAddressParts(resolvedAddress);

  return {
    ...defaultHome,
    latitude: geocode?.latitude ?? null,
    longitude: geocode?.longitude ?? null,
    wildfire: riskEnrichment?.wildfire ?? null,
    address: geocode?.address || parsedAddress.address || enteredAddress,
    city: geocode?.city || parsedAddress.city,
    state: normalizeState(geocode?.state || parsedAddress.state),
    zip: geocode?.zip || parsedAddress.zip,
    squareFeet: "Unknown",
    yearBuilt: "Unknown",
    homeType: "Unknown",
    stories: "Unknown",
    bedrooms: "Unknown",
    bathrooms: "Unknown",
    garage: "Unknown",
    lotSize: "Unknown",
    climateZone: riskEnrichment?.climateZone || "Unknown",
    occupancy: "Owner Occupied",
    hvac: "Unknown",
    hvacAge: "Unknown",
    waterHeater: "Unknown",
    waterHeaterAge: "Unknown",
    roof: "Unknown",
    roofAge: "Unknown",
    windows: "Unknown",
    insulation: "Unknown",
    solar: "None",
    hers: "Code-Minimum",
    evReady: "None",
    fortified: "None",
    flood: "Unknown",
    ventilation: "Exhaust Only",
    healthCert: "None",
    carbonStrategy: "No Accounting",
    waterStandard: "Code-Minimum",
    leak: "None",
    insurance: "None / Unknown",
    maintenance: "None",
    sourceNote: geocode
      ? `Mapbox verified the address only. ${riskEnrichment?.sourceNote || "Property facts still need RentCast, documents, photos, or manual confirmation."}`
      : "Address lookup was unavailable. Property facts still need documents, photos, or manual confirmation."
  };
}

function StartScreen({ setScreen, setSelectedProperty, setResultMode, setHome, onQueryStarted, onCaptureApply, onListingSelect, initialAddress, onPermitLookup, lookupGeneration, certificationCatalog }) {
  const [address, setAddress] = useState(initialAddress || presentationAddress);
  const [isScanningAddress, setIsScanningAddress] = useState(false);
  const [scanNote, setScanNote] = useState("");
  const [savedLookup, setSavedLookup] = useState(null);
  const [photoSearchRequest, setPhotoSearchRequest] = useState({ id: 0, address: "" });
  const [entryFlow, dispatchEntryFlow] = useReducer(analysisEntryReducer, analysisEntryInitialState);
  const savedMatch = savedMatchForAddress(savedLookup, address);
  const lookupMounted = useRef(true);
  useEffect(() => {
    lookupMounted.current = true;
    return () => { lookupMounted.current = false; lookupGeneration.current++; };
  }, [lookupGeneration]);

  useEffect(() => {
    let current = true;
    setSavedLookup(null);
    const parsedAddress = parseAddressParts(address);
    if (isPresentationAddress(address) || !parsedAddress.address || parsedAddress.address.length < 5) {
      return undefined;
    }

    const timer = window.setTimeout(async () => {
      const result = await findSavedProperty(parsedAddress);
      if (current) setSavedLookup({lookupAddress:address, property:result?.found ? result.property : null});
    }, 350);

    return () => { current = false; window.clearTimeout(timer); };
  }, [address]);

  const applySavedAutofill = () => {
    if (!savedMatch) return;
    lookupGeneration.current++;
    setIsScanningAddress(false);
    onPermitLookup(null);
    dispatchEntryFlow({type:"back"});
    const savedHome = savedPropertyToHome(savedMatch);
    setAddress(formatSavedAddress(savedMatch));
    setHome(savedHome);
    setScanNote("Saved property details loaded from the VPSF archive.");
  };

  const searchAddress = async (event) => {
    event.preventDefault();
    const query = address.trim();
    if (query.length < 5) {
      setScanNote("Enter a complete property address first.");
      return;
    }
    const generation = ++lookupGeneration.current;
    dispatchEntryFlow({type:"back"});
    setIsScanningAddress(true);
    setScanNote("Confirming the property address…");
    const addressResult = await resolveAddressSearch(query, geocodeProperty);
    if (!lookupMounted.current || lookupGeneration.current !== generation) return;
    setAddress(addressResult.address);
    setScanNote(addressResult.confirmed
      ? "Address confirmed. Searching available property sources."
      : "Address accepted for manual review. Automated confirmation is unavailable.");
    setPhotoSearchRequest(current => ({ id: current.id + 1, address: addressResult.address }));
    setIsScanningAddress(false);
  };

  const startExistingHomeScan = async (level, certificationProgramId, listingFacts = null) => {
    if (isScanningAddress) return;
    if (address.trim().length < 5) { setScanNote("Enter a property address first."); return; }
    const generation = ++lookupGeneration.current;
    const isCurrent = () => lookupMounted.current && lookupGeneration.current === generation;
    onPermitLookup(null);

    if (isPresentationAddress(address)) {
      setIsScanningAddress(true);
      setScanNote("");
      try {
        const {home: profile} = await getHardieDemo();
        if (!isCurrent()) return;
        const prepared = homeWithCertificationChoice(prepareAnalysisHome(mergeListingFacts(profile,listingFacts), level),certificationProgramId,certificationCatalog?.data);
        setHome(prepared);
        setSelectedProperty(null);
        setResultMode("manual");
        await onQueryStarted(prepared, "presentation", isCurrent);
        if (!isCurrent()) return;
        setScreen(analysisRoute(level));
      } catch {
        if (!isCurrent()) return;
        const fallbackHome = homeWithCertificationChoice(
          prepareAnalysisHome(mergeListingFacts(homeFromExistingScan(address),listingFacts), level),
          certificationProgramId,
          certificationCatalog?.data,
        );
        setHome(fallbackHome);
        setSelectedProperty(null);
        setResultMode("manual");
        onPermitLookup(fallbackHome);
        setScanNote("Demo details are unavailable. Continue with manual confirmation.");
        await onQueryStarted(fallbackHome, "manual_fallback", isCurrent);
        if (!isCurrent()) return;
        setScreen(analysisRoute(level));
      } finally {
        if (isCurrent()) setIsScanningAddress(false);
      }
      return;
    }
    const existingHome = demoProperties[0];
    setIsScanningAddress(true);
    setScanNote("");
    setSelectedProperty(existingHome);
    try {
      const parsedAddress = parseAddressParts(address);
      const savedResult = savedMatch
        ? { found: true, property: savedMatch }
        : await findSavedProperty(parsedAddress);
      if (!isCurrent()) return;
      if (savedResult?.found && savedResult.property) {
        let savedHome = savedPropertyToHomeForEnteredAddress(savedResult.property, address);
        try {
          const geocode = await geocodeProperty(formatSavedAddress(savedResult.property));
          if (!isCurrent()) return;
          const [riskResult,discoveryResult]=await Promise.allSettled([
            enrichPropertyRisk({
              state: geocode.state,
              zip: geocode.zip,
              county: geocode.county,
              latitude: savedHome.latitude ?? geocode.latitude,
              longitude: savedHome.longitude ?? geocode.longitude
            }),
            discoverPublicProperty(geocode.normalizedAddress || formatSavedAddress(savedResult.property)),
          ]);
          if (!isCurrent()) return;
          const risk=riskResult.status === 'fulfilled' ? riskResult.value : {};
          if (discoveryResult.status === 'fulfilled') savedHome=mergePropertyFacts(savedHome,discoveryResult.value);
          savedHome = {
            ...savedHome,
            climateZone: risk.climateZone !== "Unknown" ? risk.climateZone : savedHome.climateZone,
            wildfire: risk.wildfire ?? savedHome.wildfire
          };
        } catch (error) {
          if (!isCurrent()) return;
          console.warn("Saved location risk lookup unavailable.", error);
        }
        if (!isCurrent()) return;
        savedHome.provenance = {...savedHome.provenance};
        for (const key of ['address','city','state','zip']) if (savedHome[key] && savedHome[key] !== 'Unknown') savedHome.provenance[key] = {origin:'imported',source:'Address lookup'};
        savedHome = homeWithCertificationChoice(prepareAnalysisHome(mergeListingFacts(savedHome,listingFacts), level),certificationProgramId,certificationCatalog?.data);
        setHome(savedHome);
        onPermitLookup(savedHome);
        setScanNote("Saved property details loaded from the VPSF archive. No new property-data API pull was used.");
        await onQueryStarted(savedHome, "saved_archive", isCurrent);
        if (!isCurrent()) return;
        setResultMode("manual");
        setScreen(analysisRoute(level));
        return;
      }

      const geocode = await geocodeProperty(address);
      if (!isCurrent()) return;
      const normalizedAddress = geocode.normalizedAddress || address;
      let rentcastProperty = null;
      let discoveredProperty = null;
      let riskEnrichment = null;
      const [rentcastResult, discoveryResult] = await Promise.allSettled([
        enrichPropertyWithRentCast(normalizedAddress),
        discoverPublicProperty(normalizedAddress),
      ]);
      if (!isCurrent()) return;
      if (rentcastResult.status === "fulfilled") rentcastProperty = rentcastResult.value;
      else console.warn("RentCast enrichment unavailable.", rentcastResult.reason);
      if (discoveryResult.status === "fulfilled") discoveredProperty = discoveryResult.value;
      else console.warn("Exact-address public discovery unavailable.", discoveryResult.reason);
      try {
        riskEnrichment = await enrichPropertyRisk({
          latitude: geocode.latitude,
          longitude: geocode.longitude,
          state: geocode.state || rentcastProperty?.state,
          zip: geocode.zip || rentcastProperty?.zip,
          county: geocode.county,
        });
      } catch (riskError) {
        if (!isCurrent()) return;
        console.warn("Risk enrichment unavailable.", riskError);
      }
      if (!isCurrent()) return;
      const scannedHome = homeFromExistingScan(address, geocode, rentcastProperty, discoveredProperty, riskEnrichment);
      const prepared = homeWithCertificationChoice(prepareAnalysisHome(mergeListingFacts(importedHome(scannedHome),listingFacts), level),certificationProgramId,certificationCatalog?.data);
      setHome(prepared);
      onPermitLookup(prepared);
      const publicFactsLoaded = Boolean(rentcastProperty || discoveredProperty);
      setScanNote(publicFactsLoaded ? "Address, public facts, and risk context loaded." : "Address normalized with Mapbox. Property facts still need confirmation.");
      await onQueryStarted(prepared, rentcastProperty && discoveredProperty ? "rentcast+public-web" : rentcastProperty ? "rentcast" : discoveredProperty ? "public-web" : "mapbox", isCurrent);
    } catch (error) {
      if (!isCurrent()) return;
      const fallbackHome = homeWithCertificationChoice(prepareAnalysisHome(mergeListingFacts(homeFromExistingScan(address),listingFacts), level),certificationProgramId,certificationCatalog?.data);
      setHome(fallbackHome);
      onPermitLookup(fallbackHome);
      setScanNote("Address lookup is unavailable. Continue with manual confirmation.");
      await onQueryStarted(fallbackHome, "manual_fallback", isCurrent);
    } finally {
      if (isCurrent()) {
        setResultMode("manual");
        setIsScanningAddress(false);
        setScreen(analysisRoute(level));
      }
    }
  };

  return (
    <div className={`screen startScreen ${entryFlow.page === "depth" ? "depthSelectionScreen" : ""}`}>
      {entryFlow.page === "address" && <>
        <h1>Analyze an existing home</h1>
        <p className="centerCopy">Enter any address and the calculator will score the home's performance strengths and weaknesses.</p>
      </>}
      <section className={`existingHomeCard ${entryFlow.page === "depth" ? "depthSelectionCard" : ""}`}>
        {entryFlow.page === "address" && <div className="desktopEntryIntro">
          <h2>Start with the property</h2>
          <p>Search an address to collect available records and establish the home’s starting point.</p>
        </div>}
        {entryFlow.page === "address" && <form className="addressLookup" onSubmit={searchAddress}>
          <MapPin size={18} />
          <input
            value={address}
            disabled={isScanningAddress}
            onChange={(event) => { lookupGeneration.current++; setIsScanningAddress(false); onPermitLookup(null); dispatchEntryFlow({type:"back"}); setScanNote(""); setAddress(event.target.value); }}
            aria-label="Property address"
            placeholder="Enter home address"
          />
          <button type="submit" aria-label="Search address" disabled={isScanningAddress || address.trim().length < 5}>
            <Search size={18} aria-hidden="true" />
            <span>Search</span>
          </button>
        </form>}
        <AddressPhoto address={address} searchRequest={photoSearchRequest} flow={entryFlow} onFlowAction={dispatchEntryFlow} onChooseLevel={startExistingHomeScan} certificationCatalog={certificationCatalog} busy={isScanningAddress} />
        {entryFlow.page === "address" && <section className="desktopInitialEvidence" aria-label="Initial evidence ready">
          <h3>Initial evidence ready</h3>
          <div>
            <span><CheckCircle2 size={17}/><b>Property record</b><small>Address matched</small></span>
            <span><CheckCircle2 size={17}/><b>Permit history</b><small>Records checked</small></span>
            <span><CheckCircle2 size={17}/><b>Regional risk</b><small>Location connected</small></span>
            <span><CheckCircle2 size={17}/><b>Exterior evidence</b><small>Photo available</small></span>
          </div>
        </section>}
        {scanNote && <p className="addressScanNote">{scanNote}</p>}
        {entryFlow.page === "address" && savedMatch && (
          <button className="savedAddressAutofill" type="button" onClick={applySavedAutofill}>
            Autofill saved address: {formatSavedAddress(savedMatch)}
          </button>
        )}

      </section>
      {entryFlow.page === "address" && <button className="secondaryButton archivedScoresEntry" type="button" onClick={() => setScreen(31)}>Archived Scores <ArrowRight size={18} /></button>}
    </div>
  );
}


function DemoHelpButton({ title, body }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="demoHelpButton" onClick={() => setOpen(true)} aria-label={`Help: ${title}`}>
        ?
      </button>
      {open && (
        <div className="demoOverlay" onClick={() => setOpen(false)}>
          <div className="demoModal" onClick={(event) => event.stopPropagation()}>
            <strong>{title}</strong>
            <p>{body}</p>
            <button className="primaryButton" onClick={() => setOpen(false)}>Got it</button>
          </div>
        </div>
      )}
    </>
  );
}

function DemoMlsImportScreen({ selectedProperty, setSelectedProperty, setResultMode, setScreen, onUploadApply }) {
  const selectedListing = demoProperties[0];
  const demoMls = demoMlsFromProperty(selectedListing);

  useEffect(() => {
    setSelectedProperty(selectedListing);
  }, [setSelectedProperty, selectedListing]);

  return (
    <div className="screen formScreen demoMlsScreen withNav">
      <h2>Import MLS Listing</h2>
      <p className="subhead tightSubhead">
        Enter a listing number, address, or documents to create a VPSF report.
      </p>

      <section className="mlsPropertyPreview">
        <div className="mlsPhotoWrap">
          <img src={demoOrlandoHome} alt="1313 Cognition Drive exterior" />
          <span>DEMO LISTING</span>
        </div>
        <div>
          <strong>{selectedListing.name}</strong>
          <p>{selectedListing.address}</p>
          
        </div>
      </section>

      <section className="formSection demoFormSection">
        <h3 className="importOptionsTitle">Import Options</h3>
        <p className="importOptionsHelp">The listing above is a demo. Reviewed document details open your property form.</p>

        <label className="field fieldWide demoField">
          <span>Enter MLS Number</span>
          <div className="fieldWithHelp">
            <input value={demoMls.mlsNumber} readOnly />
            <DemoHelpButton
              title="MLS Number"
              body="In the finished version, this field can query an MLS connector or licensed listing-data API to retrieve property facts and listing text."
            />
          </div>
        </label>

        <label className="field fieldWide demoField">
          <span>Enter Property Address</span>
          <div className="fieldWithHelp">
            <input value={demoMls.address} readOnly />
            <DemoHelpButton
              title="Address Lookup"
              body="This can trigger geocoding, climate-zone lookup, flood-risk checks, utility-rate lookup, and local market comparison."
            />
          </div>
        </label>

        <DocumentUpload onApply={onUploadApply} />
      </section>

      

      <button className="primaryButton stickyButton scanReportButton" onClick={() => {
        setSelectedProperty(selectedListing);
        setResultMode("demo");
        setScreen(12);
      }}>
        Scan and Report <ArrowRight size={18} />
      </button>
      <button className="secondaryButton" onClick={() => setScreen(0)}>
        Back to Start
      </button>
      <BottomNav active="Menu" setScreen={setScreen} />
    </div>
  );
}

function DemoAnalyzingScreen({ setScreen, autoAdvance = true }) {
  useEffect(() => {
    if (!autoAdvance) return undefined;
    const timer = window.setTimeout(() => {
      setScreen(4);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [autoAdvance, setScreen]);

  return (
    <div className="screen analyzingScreen">
      <div className="analyzingStage">
        <div className="brainOrb cognitionBrainOrb">
          <img src={cognitionIcon} alt="COGNITION analyzing" className="brainPulseIcon cognitionBrainIcon" />
          <div className="brainRing one" />
          <div className="brainRing two" />
          <div className="brainRing three" />
        </div>

        <h2>ANALYZING ...</h2>
        <p>
          COGNITION Smart Parse is checking available inputs, identifying confirmed and missing specs,
          and preparing the seven VPSF pillars.
        </p>

        <div className="analysisSteps">
          <span>Reviewing address data</span>
          <span>Checking confirmed home features</span>
          <span>Generating VPSF report</span>
        </div>
      </div>
    </div>
  );
}

function PropertyDetails({ home, update, setScreen, onEvidence, onListingSelect, onConfirmPermit, certificationPreview, certificationCatalog }) {
  return (
    <div className="screen formScreen">
      <ProgressDots step={1} />
      <h2>Add Property Details</h2>
      <p className="subhead">Review the details we found and fill in what you know.</p>
      {home.analysisLevel !== "broad" && <AnalysisEvidence home={home} onApply={onEvidence} onListingSelect={onListingSelect}/>}
      <EvidenceSummary home={home}/>
      <PermitHistory home={home} onConfirmPermit={onConfirmPermit}/>
      {Array.isArray(home.photoReview) && <section className="photoFindings formSection">
        <h3>Review photo findings</h3>
        <p className="photoReviewIntro">Check the suggested details below and correct anything that does not match your home. Then complete the remaining property details.</p>
        {!home.photoReview.length && <p>No clear details could be extracted. Add details below or try close-ups of equipment labels.</p>}
        {home.photoReview.filter(row=>FIELD_META[row.field]).map(row=>{
          const meta=FIELD_META[row.field], isNote=meta.target==='photoObservations';
          const value=(isNote ? home.photoObservations?.[row.field] : home[row.field]) || '';
          const change=value=>isNote ? update('photoObservations',{...home.photoObservations,[row.field]:value},{photoReview:true}) : update(row.field,value,{photoReview:true});
          return <div className="photoFinding" key={row.field}>
            <label>{FIELD_LABELS[row.field] || row.field}
              {meta.input==='text' ? <input value={value} maxLength={300} onChange={event=>change(event.target.value)}/> : <select value={value} onChange={event=>change(event.target.value)}>
                <option value="">Not specified</option>
                {value && !WALK_OPTIONS[row.field].includes(value) && <option>{value}</option>}
                {WALK_OPTIONS[row.field].map(option=><option key={option}>{option}</option>)}
              </select>}
            </label>
            {photoFindingConflictText(row,value) && <p>{photoFindingConflictText(row,value)}</p>}
            <details><summary>What the photos show</summary><p>{row.evidence}</p><p>{row.uncertainty}</p></details>
          </div>;
        })}
      </section>}


      <section className="formSection">
        <h3>Property Information</h3>
        <Field wide label="Property Address" value={home.address} onChange={(v) => update("address", v)} />
        <Field label="Home Type" value={home.homeType} onChange={(v) => update("homeType", v)} options={selectOptions.homeType} />
        {(/multi|duplex|triplex|fourplex/i.test(home.homeType || '')) && <Field label="Number of Units" value={home.unitCount} onChange={(v) => update("unitCount", v)} />}
        <Field label="Year Built" value={home.yearBuilt} onChange={(v) => update("yearBuilt", v)} />
        <Field label="Square Footage" value={home.squareFeet} onChange={(v) => update("squareFeet", v)} />
        <Field label="Stories" value={home.stories} onChange={(v) => update("stories", v)} options={selectOptions.stories} />
        <Field label="Climate Zone" value={home.climateZone} onChange={(v) => update("climateZone", v)} options={climateZoneOptionsFor(home.climateZone)} />
        <Field label="Zip Code" value={home.zip} onChange={(v) => update("zip", v)} />
        <Field label="Lot Size" value={home.lotSize} onChange={(v) => update("lotSize", v)} />
      </section>

      <section className="formSection">
        <h3>Home Characteristics</h3>
        <Field wide label="Occupancy Type" value={home.occupancy} onChange={(v) => update("occupancy", v)} options={selectOptions.occupancy} />
        <Field label="Bedrooms" value={home.bedrooms} onChange={(v) => update("bedrooms", v)} />
        <Field label="Bathrooms" value={home.bathrooms} onChange={(v) => update("bathrooms", v)} />
        <Field wide label="Garage / Parking" value={home.garage} onChange={(v) => update("garage", v)} />
      </section>



      {home.analysisLevel !== "broad" && <Certifications catalogState={certificationCatalog} home={home} update={update} preview={certificationPreview} Field={Field} options={depthOptions}/>}

      <button className="primaryButton stickyButton" onClick={() => setScreen(2)}>
        Next: Home Specs <ArrowRight size={18} />
      </button>
    </div>
  );
}

function HomeSpecs({ home, update, setScreen, customFields, updateExtra }) {
  return (
    <div className="screen formScreen compactFormScreen">
      <ProgressDots step={2} />
      <h2>Add Home Specs</h2>
      <p className="subhead">Start with energy, resilience, and health details.</p>

      <section className="formSection compactSpecsSection">
        <h3>Energy</h3>
        <Field label="HERS Score" value={home.hers} onChange={(v) => update("hers", v)} options={selectOptions.hers} />
        <Field wide label="HVAC System" value={home.hvac} onChange={(v) => update("hvac", v)} options={selectOptions.hvac} />
        {(/boiler/i.test(home.hvac) || home.hvac === "Hydronic Heating") && <Field wide label="Hydronic Heat Source" value={home.hydronicSource ?? ""} onChange={(v) => update("hydronicSource", v)} options={heatingResilienceOptions.hydronicSource} />}
        <Field wide label="Heat Distribution" value={home.heatingDistribution ?? ""} onChange={(v) => update("heatingDistribution", v)} options={heatingResilienceOptions.heatingDistribution} />
        {["Hydronic Radiant", "Hydronic Radiators / Baseboards"].includes(home.heatingDistribution) && <Field wide label="Hydronic Controls" value={home.heatingControls ?? ""} onChange={(v) => update("heatingControls", v)} options={heatingResilienceOptions.heatingControls} />}
        <details className="field fieldWide"><summary>Boiler, heat pump, or radiant heat?</summary><p>A combination boiler supplies space heating and domestic hot water. Radiant describes heat delivery, not the fuel or efficiency.</p><p>Use the equipment label to confirm AFUE for a fuel-burning boiler. Heat pumps use COP, which varies with operating conditions. Ground-source systems use ground heat; air-to-water systems use outdoor air.</p><p>Natural gas ranks above heating oil in this model; ground-source heat pumps rank higher. These are model weights, not measured carbon savings. For a heat pump serving water-based heating, select Hydronic Heating and its heat source.</p></details>
        <Field label="HVAC Age" value={home.hvacAge} onChange={(v) => update("hvacAge", v)} options={selectOptions.hvacAge} />
        <Field wide label="Water Heating" value={home.waterHeater} onChange={(v) => update("waterHeater", v)} options={selectOptions.waterHeater} />
        <Field label="Water Heater Age" value={home.waterHeaterAge} onChange={(v) => update("waterHeaterAge", v)} options={selectOptions.waterHeaterAge} />
        <Field label="Solar / Battery" value={home.solar} onChange={(v) => update("solar", v)} options={selectOptions.solar} />
        <Field wide label="EV Readiness" value={home.evReady} onChange={(v) => update("evReady", v)} options={selectOptions.evReady} />
      </section>

      <section className="formSection compactSpecsSection">
        <h3>Resilience + Health</h3>
        <Field label="Flood Design" value={home.flood} onChange={(v) => update("flood", v)} options={selectOptions.flood} />
        <Field wide label="Wildfire Mitigation" value={home.wildfireMitigation ?? ""} onChange={(v) => update("wildfireMitigation", v)} options={heatingResilienceOptions.wildfireMitigation} />
        <Field wide label="Extreme-Temperature Protection" value={home.temperatureProtection ?? ""} onChange={(v) => update("temperatureProtection", v)} options={heatingResilienceOptions.temperatureProtection} />
        <Field wide label="Wind / Tornado Protection" value={home.windProtection ?? ""} onChange={(v) => update("windProtection", v)} options={heatingResilienceOptions.windProtection} />
        <details className="field fieldWide"><summary>Which protections qualify?</summary><p>Select installed features supported by product specifications, installation records, or an inspection. Choose Unknown when unsure. Each selection replaces the previous option; points do not stack within a field.</p><p>A safe room protects occupants, not the whole house. Opening protection is not tornado shelter. Use a qualified designer to verify applicable FEMA guidance and ICC 500. Wildfire mitigation does not change the area's mapped risk.</p></details>
        <Field wide label="Siding material" value={home.siding ?? ""} onChange={v=>update("siding",v)} options={["Unknown","Wood clapboard","Wood siding","Cedar shingles","Engineered wood","Vinyl","Fiber cement","Brick","Stucco","Metal","Other"]} />
        <Field label="Roof type" value={home.roof} onChange={v=>update("roof",v)} options={["Unknown","Asphalt shingles","Architectural Shingle","Metal","Clay tile","Concrete tile","Other"]} />
        <Field label="Roof Age" value={home.roofAge} onChange={(v) => update("roofAge", v)} />
        <Field label="Roof fire rating" value={home.roofFireRating || 'Unknown'} onChange={value => update('roofFireRating',value)} options={depthOptions.roofFireRating}/>
        <Field label="Ventilation" value={home.ventilation} onChange={(v) => update("ventilation", v)} options={selectOptions.ventilation} />
      </section>

      <CustomScoringFields fields={customFields} home={home} updateExtra={updateExtra} pillars={["energy", "health", "resilience"]} />
      <button className="primaryButton" onClick={() => setScreen(14)}>
        Next: Water, Carbon + Financial <ArrowRight size={18} />
      </button>
    </div>
  );
}

function HomeSpecsMore({ home, update, setScreen, customFields, updateExtra }) {
  return (
    <div className="screen formScreen compactFormScreen">
      <ProgressDots step={3} />
      <h2>More Home Specs</h2>
      <p className="subhead">Finish the water, carbon, and ownership-risk inputs.</p>

      <section className="formSection compactSpecsSection">
        <h3>Carbon, Water + Financial</h3>
        <Field label="Carbon Strategy" value={home.carbonStrategy} onChange={(v) => update("carbonStrategy", v)} options={selectOptions.carbonStrategy} />
        {fixtureFields.map(([key,label]) => <Field key={key} label={label} value={home[key] || 'Unknown'} onChange={value => update(key,value)} options={fixtureOptions}/>)}
        <Field label="Irrigation system" value={home.irrigation ?? ""} onChange={(v) => update("irrigation", v)} options={["Unknown", "No irrigation", "Conventional Irrigation", "Smart Irrigation", "Drip Irrigation", "Xeriscaping"]} />
        <Field label="Leak Protection" value={home.leak} onChange={(v) => update("leak", v)} options={selectOptions.leak} />
        <details className="field fieldWide"><summary>What is PIETIM?</summary><p>Principal, interest, energy, taxes, insurance, and maintenance: the monthly cost of owning the home. Choose the range for these costs as a percentage of gross monthly household income. This is an ownership-cost estimate, not lender qualification.</p></details>
        <Field label="PIETIM" value={home.pietim} onChange={(v) => update("pietim", v)} options={selectOptions.pietim} />
      </section>

      <section className="formSection compactSpecsSection">
        <h3>Community + Mobility</h3>
        <details className="field fieldWide"><summary>What does walkability mean?</summary><p>Walk Score is a separate 0–100 measure of access to nearby destinations. Enter a known score or choose Unknown. VPSF uses the EPA National Walkability Index, a location-based 1–20 index, for sourced walkability points. These scales are different. Missing EPA data is shown as unverified.</p></details>
        <Field label="WalkScore" value={home.walkscore} onChange={(v) => update("walkscore", v)} options={selectOptions.walkscore} />
        <Field label="Transit / Services" value={home.transit} onChange={(v) => update("transit", v)} options={selectOptions.transit} />
        <Field label="Green Space" value={home.greenspace} onChange={(v) => update("greenspace", v)} options={selectOptions.greenspace} />
        <Field label="Bike Access" value={home.bike} onChange={(v) => update("bike", v)} options={selectOptions.bike} />
      </section>

      <CustomScoringFields fields={customFields} home={home} updateExtra={updateExtra} pillars={["water", "carbon", "financial", "community"]} />
      <button className="primaryButton" onClick={() => setScreen(3)}>
        Review & Confirm <ArrowRight size={18} />
      </button>
    </div>
  );
}

function ReviewScreen({ home, setScreen, onGenerateScore, isScoring, scoreError, certificationPreview, certificationCatalog, showCompleteness = true, showDraft = true }) {
  const propertyRows = [
    [MapPin, `${home.address}`, `${home.city}, ${home.state} ${home.zip}`],
    [Home, home.homeType, `${home.squareFeet} sq ft • ${home.stories} stories`],
    [ClipboardList, `Year Built: ${home.yearBuilt}`, `${home.bedrooms} Bed • ${home.bathrooms} Bath • ${home.garage}`],
    [Sun, `Climate Zone: ${home.climateZone}`, `Lot Size: ${home.lotSize}`]
  ];
  const specRows = [
    [Zap, "HVAC System", home.hvacAge && home.hvacAge !== "Unknown" ? `${home.hvac} • ${home.hvacAge}` : home.hvac],
    [Droplets, "Water Heating", home.waterHeaterAge && home.waterHeaterAge !== "Unknown" ? `${home.waterHeater} • ${home.waterHeaterAge}` : home.waterHeater],
    [Home, "Roofing", home.roofAge && home.roofAge !== "Unknown" ? `${home.roof} • ${home.roofAge}` : home.roof],
    [Wind, "Ventilation", home.ventilation],
    [Zap, "Heat Distribution", home.heatingDistribution || "Unknown"],
    [Zap, "Hydronic Heat Source", home.hydronicSource || "Unknown"],
    [Zap, "Hydronic Controls", home.heatingControls || "Unknown"],
    [Shield, "Siding", home.siding || "Unknown"],
    [Shield, "Wildfire Mitigation", home.wildfireMitigation || "Unknown"],
    [Shield, "Temperature Protection", home.temperatureProtection || "Unknown"],
    [Shield, "Wind / Tornado Protection", home.windProtection || "Unknown"],
    [Sun, "Solar", home.solar]
  ];

  return (
    <div className="screen reviewScreen">
      <ProgressDots step={3} />
      <h2>Review & Confirm</h2>
      <p className="subhead">Review your information before generating your score.</p>

      <section className="summaryCard">
        <div className="summaryHeader"><h3>Property Summary</h3><button onClick={() => setScreen(1)}>Edit/Add Details</button></div>
        {propertyRows.map(([Icon, a, b]) => (
          <div className="summaryRow" key={a}>
            <Icon size={18} />
            <div><strong>{a}</strong><span>{b}</span></div>
          </div>
        ))}
      </section>

      <section className="summaryCard">
        <div className="summaryHeader"><h3>KEY SYSTEMS</h3><button onClick={() => setScreen(2)}>Edit/Add Details</button></div>
        {specRows.map(([Icon, a, b]) => (
          <div className="summaryRow compact" key={a}>
            <Icon size={17} />
            <strong>{a}</strong>
            <span>{b}</span>
          </div>
        ))}
        <button className="textLink" onClick={() => setScreen(2)}>View all specs</button>
      </section>

      {showCompleteness && <CompletenessSummary home={home} expanded={home.analysisLevel === "inclusive"}/>}
      <CertificationFindings data={certificationPreview?.data} catalog={certificationCatalog?.data}/>
      {certificationPreview?.error && <p role="status">{certificationPreview.error} You can return to property details to retry.</p>}
      {showDraft && home.analysisLevel === "inclusive" && <AnalysisDraft home={home}/>}
      <button className="primaryButton stickyButton" onClick={onGenerateScore} disabled={isScoring}>
        {isScoring ? "Generating VPSF Score..." : "Generate VPSF Score"} <ArrowRight size={18} />
      </button>
      {scoreError && <p className="sourceNote" role="alert">{scoreError}</p>}
    </div>
  );
}

function ScoreUnavailable({ setScreen }) {
  return (
    <div className="screen withNav">
      <header className="screenTop"><h2>Results need updating</h2><ClipboardList size={18} /></header>
      <p className="subhead">Review this home's details and generate its VPSF score to see results for this property.</p>
      <button className="primaryButton" onClick={() => setScreen(3)}>Review &amp; Generate Score <ArrowRight size={18} /></button>
      <BottomNav active="My Scores" setScreen={setScreen} />
    </div>
  );
}

function ResultStreetAddress({ streetAddress }) {
  return streetAddress ? <p className="resultStreetAddress">{streetAddress}</p> : null;
}

function Dashboard({ result, setScreen, setSelectedPillar, streetAddress, home, certificationCatalog, showCompleteness = true, products, advice }) {
  const scoreInfo = classification(result.total);
  const pct = Math.min(100, Math.round((result.total / 1000) * 100));
  return (
    <div className="screen dashboardScreen withNav">
      <header className="screenTop"><h2>VPSF Score Overview</h2><PrintOptions result={result} home={result.property ? {...result.property, demoScenario:"example"} : home} pillars={PILLARS} products={products} advice={advice?.data}/></header>
      <ResultStreetAddress streetAddress={streetAddress} />
      <div className="dashboardReportPanel">
        <div className="scoreOverviewHero">
          <div className="scoreGauge" style={{ background: `conic-gradient(#176b45 ${pct * 3.6}deg, #dce9e1 0)` }}>
            <div>
              <strong>{result.total}</strong>
              <span>VPSF SCORE</span>
              <em>out of 1000</em>
            </div>
          </div>
          <div className="scoreOverviewCopy">
            <span>Overall home performance</span>
            <h3 className="scoreTitle rankingTitle">RANKING = {scoreInfo.label}</h3>
            <p>{pct}% of available VPSF points</p>
            <DataConfidence home={result.property || home} onReview={result.property ? undefined : ()=>setScreen(29)}/>
          </div>
        </div>
        <section className="pillarPanel">
          <h3>Pillar Performance</h3>
          <p>Tap a pillar to see details & recommendations.</p>
          <div className="pillarGrid">
            {PILLARS.map((pillar) => (
              <button className="pillarTap" key={pillar.key} onClick={() => { setSelectedPillar(pillar.key); setScreen(10); }}>
                <MiniScore pillar={pillar} value={result.scores[pillar.key]} />
              </button>
            ))}
          </div>
        </section>
      </div>

      {showCompleteness && home?.analysisLevel && home.analysisLevel !== "broad" && <CompletenessSummary home={home} expanded={home.analysisLevel === "inclusive"}/>}
      <CertificationFindings data={result.certificationEvidence} catalog={certificationCatalog?.data}/>
      <button className="primaryButton diveButton" onClick={() => setScreen(6)}>
        Help Me Improve this Score <ArrowRight size={18} />
      </button>
      <button className="secondaryButton improveScoreButton" onClick={() => setScreen(18)}>
        Future Cost Liability <ArrowRight size={18} />
      </button>
      <button className="secondaryButton" onClick={() => setScreen(5)}>
        Learn More About These Metrics <ArrowRight size={18} />
      </button>
      <BottomNav active="Pillars" setScreen={setScreen} />
    </div>
  );
}


function pillarPerformanceLabel(value, max) {
  const pct = value / max;
  if (pct >= 0.85) return "Excellent";
  if (pct >= 0.72) return "Strong";
  if (pct >= 0.6) return "Good";
  if (pct >= 0.45) return "Needs Attention";
  return "Priority Upgrade";
}

function takeawaySentence(key, isBest) {
  const best = {
    energy: "Your heat pump systems, solar readiness, and efficient envelope put this home ahead of most homes in energy performance.",
    water: "WaterSense performance, leak protection, and drought-tolerant landscaping reduce waste and help lower monthly utility exposure.",
    health: "Ventilation, low/no-VOC materials, and IAQ monitoring support a healthier indoor environment for buyers.",
    resilience: "FORTIFIED-level details, flood-resistant design, and backup power reduce risk from storms and outages.",
    carbon: "Documented materials, efficient electrification, and lower-carbon selections improve the home’s long-term carbon profile.",
    financial: "Lower operating risk, documented warranties, and insurance-related features improve ownership cost stability.",
    community: "Nearby services, bike access, shared amenities, and green space improve daily livability and market appeal."
  };
  const weak = {
    energy: "Missing demand-response readiness or additional efficiency documentation is keeping the energy score from reaching the top tier.",
    water: "Low-flow fixtures, smart irrigation, and leak detection are the clearest near-term path to reducing operating costs and lifting the VPSF score.",
    health: "Limited ventilation, low-emission material documentation, or IAQ monitoring can reduce buyer confidence in indoor health.",
    resilience: "Missing roof, flood, fire, or backup-power documentation can raise insurance and ownership-risk concerns.",
    carbon: "Weak material disclosure or lack of EPD-backed products makes the carbon story harder to prove.",
    financial: "Limited insurance, warranty, or maintenance-cost evidence can make ownership risk harder to quantify.",
    community: "Limited transit, bike access, or nearby services can weaken the home’s location-value story."
  };
  return (isBest ? best : weak)[key] || "This pillar has a clear impact on the home’s value per square foot story.";
}

function TakeawayCard({ title, pillar, value, isBest, onOpenKnowHow }) {
  const Icon = pillar.icon;
  const pct = Math.round((value / pillar.max) * 100);
  return (
    <section className={`takeawayCard ${isBest ? "best" : "weak"}`}>
      <div className="takeawayGauge" style={{ background: `conic-gradient(var(--takeaway-ring) ${pct * 3.6}deg, #dfe7ed 0)` }}>
        <div><Icon size={20} /><strong>{value}</strong><span>/{pillar.max}</span></div>
      </div>
      <div className="takeawayText">
        <em>{title}</em>
        <h3>{pillar.label}</h3>
        <strong>{pillarPerformanceLabel(value, pillar.max)}</strong>
        <p>{takeawaySentence(pillar.key, isBest)}</p>
      </div>
      <button className="knowHowButton" onClick={() => onOpenKnowHow(pillar.key)}>
        Open {knowHowArchive[pillar.key].title} <ArrowRight size={16} />
      </button>
    </section>
  );
}


function PillarDetailScreen({ result, selectedPillar, setScreen, setActivePillar, home, resultMode }) {
  const pillar = PILLARS.find((item) => item.key === selectedPillar) || PILLARS[0];
  const details = pillar.key === "resilience" ? { ...PILLAR_DETAILS.resilience, ...resilienceFeatures(home), summary: resilienceActionSummary(home) } : resultMode === "demo" ? PILLAR_DETAILS[pillar.key] : {
    ...PILLAR_DETAILS[pillar.key],
    pros: recordedPillarFeatures(home, pillar.key),
    cons: ["Unrecorded features have not been verified. Review your home details to add supporting information."]
  };
  const Icon = pillar.icon;
  const value = result.scores[pillar.key];
  const pct = Math.round((value / pillar.max) * 100);
  const assessedCommunity = pillar.key === "community" && resultMode !== "demo";
  const communityPros = assessedCommunity ? [
    result.walkability?.status === "available" && result.walkability.value >= 11 ? `EPA National Walkability Index ${result.walkability.value.toFixed(1)} / 20` : null,
    home.transit?.includes("Nearby") ? "Nearby transit and services recorded" : null,
    /Green|Park/i.test(home.greenspace || "") ? "Green space recorded" : null,
    home.amenities?.includes("Shared") ? "Shared amenities recorded" : null,
    home.bike?.includes("Bike") ? "Bike access recorded" : null
  ].filter(Boolean) : details.pros;
  const communityCons = assessedCommunity ? [
    result.walkability?.status !== "available" ? "EPA walkability could not be verified for this location" : null,
    !home.transit?.includes("Nearby") ? "Nearby transit is not documented" : null,
    !/Green|Park/i.test(home.greenspace || "") ? "Green space is not documented" : null,
    !home.bike?.includes("Bike") ? "Bike access is not documented" : null
  ].filter(Boolean) : details.cons;

  return (
    <div className="screen pillarDetailScreen withNav">
      <header className="screenTop"><h2>{details.title}</h2></header>

      <section className={`pillarDetailHero ${pillar.accent}`}>
        <div className="takeawayGauge" style={{ background: `conic-gradient(var(--takeaway-ring) ${pct * 3.6}deg, #dfe7ed 0)` }}>
          <div><Icon size={20} /><strong>{value}</strong><span>/{pillar.max}</span></div>
        </div>
        <div>
          <em>{pillarPerformanceLabel(value, pillar.max)}</em>
          <p>{pillar.key === "resilience" && value < 140 && <><strong>MORE RESILIENCE NEEDED</strong><br /></>}{pillarActionSummary(pillar.key, home)}</p>
        </div>
      </section>



      <section className="prosConsGrid">
        <article className="prosCard">
          <h3>Pros</h3>
          <ul>
            {(assessedCommunity ? communityPros : details.pros).map((item) => (
              <li key={item}><Check size={15} /> {item}</li>
            ))}
            {assessedCommunity && communityPros.length === 0 && <li>No verified community strengths recorded yet.</li>}
          </ul>
        </article>

        <article className="consCard">
          <h3>Cons</h3>
          <ul>
            {(assessedCommunity ? communityCons : details.cons).map((item) => (
              <li key={item}><Flame size={15} /> {item}</li>
            ))}
          </ul>
        </article>
      </section>

      {pillar.key !== "resilience" && <div className="sourceNote"><p>{details.summary}</p>{result.explanations?.[pillar.key] && <p>{result.explanations[pillar.key]}</p>}</div>}
      <button type="button" className="textLink" onClick={()=>setScreen(26)}>About this pillar <ArrowRight size={15}/></button>
      {assessedCommunity && result.walkability?.status === "available" && <p className="sourceNote">EPA National Walkability Index: {result.walkability.value.toFixed(1)} / 20, 2019 census block group {result.walkability.blockGroup}. <a href={result.walkability.sourceUrl} target="_blank" rel="noreferrer">EPA source</a></p>}

      {pillar.key === "resilience" && result.explanations?.resilience && (
        <div className="sourceNote resilienceSummary"><p>{result.explanations.resilience}</p>{resilienceRecordNotes(home) && <p><em>{resilienceRecordNotes(home)}</em></p>}</div>
      )}

      <button className="primaryButton" onClick={() => {
        setActivePillar(selectedPillar);
        setScreen(6);
      }}>
        View {pillar.label} Recommendations <ArrowRight size={18} />
      </button>

      <button className="secondaryButton" onClick={() => setScreen(5)}>
        Skip to Key Takeaway <Sparkles size={18} />
      </button>

      <BottomNav active="Pillars" setScreen={setScreen} />
    </div>
  );
}

function PillarDefinitionScreen({ selectedPillar, setScreen, onOpenArchive }) {
  const pillar = PILLARS.find((item) => item.key === selectedPillar) || PILLARS[0];
  const content = pillarDefinitionTopics[pillar.key];
  const Icon = pillar.icon;

  return (
    <div className="screen pillarDefinitionScreen withNav">
      <header className="screenTop"><h2>{PILLAR_DETAILS[pillar.key].title}</h2><Icon size={19} /></header>
      <p className="pillarDefinitionIntro">{content.intro}</p>
      {pillar.key === "resilience" && <section className="copyCard">
        <h3>Understanding Resilience</h3>
        <p>{educationFallbacks.resilience.intro}</p>
        <p>{educationFallbacks.resilience.background}</p>
        <ul className="smartSummaryList">{educationFallbacks.resilience.howItWorks.map(item => <li key={item}><Check size={15} />{item}</li>)}</ul>
      </section>}
      <section className="pillarDefinitionTopics">
        <h3>What This Pillar Covers</h3>
        <ul>
          {content.topics.map((topic) => <li key={topic}><Check size={17} aria-hidden="true" /><span>{topic}</span></li>)}
        </ul>
      </section>
      <button className="secondaryButton" type="button" onClick={() => onOpenArchive(pillar.key)}>
        Explore {knowHowArchive[pillar.key].title} <ArrowRight size={18} />
      </button>
      <BottomNav active="Menu" setScreen={setScreen} />
    </div>
  );
}

function PillarBreakdown({ result, advice, setScreen, setSelectedKnowHowPillar, setKnowHowReturnScreen, setActivePillar, streetAddress }) {
  const act = t => {
    if (t.action.destination === "details") return setScreen(1);
    if (t.action.destination === "products") { setActivePillar(t.pillar); return setScreen(7); }
    setSelectedKnowHowPillar(t.pillar); setKnowHowReturnScreen(5); setScreen(22);
  };
  return <div className="screen keyTakeawayScreen withNav">
    <header className="screenTop"><h2>Key Takeaway</h2></header>
    <ResultStreetAddress streetAddress={streetAddress} />
    <KeyTakeaways advice={advice} result={result} onAction={act}/>
    <button className="primaryButton" onClick={()=>setScreen(17)}>View Path to 700 VPSF <ArrowRight size={18}/></button>
    <BottomNav active="My Scores" setScreen={setScreen}/>
  </div>;
}

const demoRecommendationDetails = [
  {
    id: "energy-hvac",
    pillar: "energy",
    icon: Zap,
    eyebrow: "Energy Performance",
    title: "Upgrade HVAC + Smart Controls",
    gain: "+16 pts",
    copy: "Improve heating and cooling efficiency with high-performance heat pumps, smart controls, and better load management.",
    bullets: [
      "Replace aging equipment with high-efficiency heat pump technology.",
      "Use smart controls to reduce peak demand and operating costs.",
      "Document equipment efficiency ratings for resale and appraisal support.",
      "Pair HVAC upgrades with envelope improvements for stronger energy gains."
    ]
  },
  {
    id: "energy-water-heating",
    pillar: "energy",
    icon: Zap,
    eyebrow: "Energy + Water",
    title: "Install Heat Pump Water Heating",
    gain: "+15 pts",
    copy: "Heat pump water heaters can reduce water-heating energy demand and strengthen the home's operating-cost story.",
    bullets: [
      "Reduce electric resistance water-heating demand.",
      "Improve annual utility-cost performance.",
      "Support demand flexibility where utility programs are available.",
      "Strengthen both Energy and Financial Risk scoring."
    ]
  },
  {
    id: "water-fixtures",
    pillar: "water",
    icon: Droplets,
    eyebrow: "Water Performance",
    title: "Install Low-Flow Fixtures + Smart Irrigation",
    gain: "+18 pts",
    copy: "The demo home’s weakest score is water. Start with efficient faucets, showerheads, toilets, smart irrigation, and leak detection.",
    bullets: [
      "Replace older faucets and showerheads with WaterSense-labeled low-flow fixtures.",
      "Install high-efficiency toilets to reduce indoor water demand.",
      "Add smart irrigation controls to reduce outdoor water waste.",
      "Pair fixture upgrades with whole-home leak detection for a stronger water-risk story."
    ]
  },
  {
    id: "water-leak-detection",
    pillar: "water",
    icon: Droplets,
    eyebrow: "Water Risk",
    title: "Add Whole-Home Leak Detection",
    gain: "+8 pts",
    copy: "Leak detection can reduce water losses, limit property damage risk, and support insurance conversations.",
    bullets: [
      "Install an automatic shutoff valve.",
      "Monitor unusual water flow patterns.",
      "Protect against hidden plumbing leaks.",
      "Create a low-cost path to better water-risk performance."
    ]
  },
  {
    id: "health-ventilation",
    pillar: "health",
    icon: HeartPulse,
    eyebrow: "Health + Air Quality",
    title: "Add Balanced Fresh-Air Ventilation",
    gain: "+14 pts",
    copy: "A balanced ERV or HRV can improve fresh-air delivery, humidity control, and indoor environmental quality.",
    bullets: [
      "Improve controlled ventilation instead of relying on leakage.",
      "Reduce humidity and stale-air complaints.",
      "Support healthy-home marketing language.",
      "Pair with filtration and low-emitting materials."
    ]
  },
  {
    id: "health-filtration",
    pillar: "health",
    icon: HeartPulse,
    eyebrow: "Health Protection",
    title: "Upgrade Filtration + Moisture Controls",
    gain: "+10 pts",
    copy: "Better filtration and moisture control improve health resilience in humid and high-allergen markets.",
    bullets: [
      "Upgrade HVAC filtration.",
      "Reduce indoor particulate exposure.",
      "Control moisture at bathrooms, kitchens, and mechanical rooms.",
      "Improve documentation for health-oriented buyers."
    ]
  },
  {
    id: "roof-risk",
    pillar: "resilience",
    icon: Shield,
    eyebrow: "Resilience & Financial Risk",
    title: "Plan for Asphalt Roof Replacement",
    gain: "+14 pts",
    copy: "A 12-year-old asphalt roof creates near-term ownership risk in a hot, humid climate.",
    bullets: [
      "Document roof age, remaining useful life, and replacement budget.",
      "Consider impact-resistant shingles or reflective roofing.",
      "Use roof upgrades to support insurance and resilience messaging.",
      "Pair replacement with roof-deck and moisture-management documentation."
    ]
  },
  {
    id: "resilience-backup-power",
    pillar: "resilience",
    icon: Shield,
    eyebrow: "Resilience",
    title: "Add Backup Power Readiness",
    gain: "+12 pts",
    copy: "Battery, generator, or critical-load panel readiness can improve resilience where power failures are frequent.",
    bullets: [
      "Protect key circuits during outages.",
      "Support medical, refrigeration, and communications needs.",
      "Improve disaster readiness in storm-prone regions.",
      "Pair with solar-ready infrastructure when possible."
    ]
  },
  {
    id: "carbon-materials",
    pillar: "carbon",
    icon: Leaf,
    eyebrow: "Carbon & Materials",
    title: "Document Lower-Carbon Materials",
    gain: "+10 pts",
    copy: "EPD-backed products and material disclosures make the carbon story easier to prove.",
    bullets: [
      "Collect EPDs for concrete, insulation, roofing, and finishes.",
      "Prioritize lower-carbon materials during replacement cycles.",
      "Document durable materials that reduce replacement frequency.",
      "Create a credible carbon-performance narrative."
    ]
  },
  {
    id: "tree-risk",
    pillar: "community",
    icon: Leaf,
    eyebrow: "Site + Ownership Risk",
    title: "Manage Tree Cover and Storm Exposure",
    gain: "+8 pts",
    copy: "Tree canopy can reduce cooling loads, but large trees also increase maintenance, storm cleanup, and removal exposure.",
    bullets: [
      "Document tree cover and distance from rooflines.",
      "Budget for pruning, limb removal, and storm-season maintenance.",
      "Preserve strategic shade while reducing branch-over-roof risk.",
      "Use tree management to balance HVAC savings with ownership-risk reduction."
    ]
  },
  {
    id: "community-connectivity",
    pillar: "community",
    icon: Home,
    eyebrow: "Community Access",
    title: "Improve Broadband + Service Access Documentation",
    gain: "+6 pts",
    copy: "Documenting broadband, transit, and nearby services strengthens the community value story.",
    bullets: [
      "Verify available internet speeds and providers.",
      "Show proximity to health services, schools, and daily needs.",
      "Document walkability, bike access, and transit options.",
      "Flag access gaps that reduce marketability."
    ]
  },
  {
    id: "ownership-insurance",
    pillar: "financial",
    icon: Wallet,
    eyebrow: "Financial Risk",
    title: "Reduce Insurance and Maintenance Exposure",
    gain: "+12 pts",
    copy: "Roof condition, leak protection, storm readiness, and equipment age shape ownership risk and buyer confidence.",
    bullets: [
      "Document insurance-relevant upgrades.",
      "Estimate major replacement timelines.",
      "Identify near-term maintenance costs.",
      "Prioritize upgrades that reduce surprise expenses."
    ]
  }
];

const educationFallbacks = {
  energy: {
    title: "Energy Systems",
    intro: "Energy upgrades work best when equipment, controls, and the building envelope are evaluated as one home-performance system.",
    background: "Energy performance is building science in motion: heat, air, and moisture all move through a home, and every mechanical system has to respond to that load. A high-value upgrade is not just a new box outside the house. It is the right-sized equipment, a tighter and better insulated enclosure, smarter controls, and documentation that proves the home can deliver comfort with less waste.",
    howItWorks: [
      "Heat flows from warm areas to cooler areas through walls, roofs, windows, slabs, and air leaks. Better envelopes reduce the load before equipment ever turns on.",
      "Heat pumps move heat instead of burning fuel or using electric resistance, which can deliver several units of heat for each unit of electricity consumed.",
      "Smart controls, zoning, and variable-speed equipment keep temperatures steadier and reduce cycling losses.",
      "Solar, storage, and demand-response-ready equipment can shift energy use toward cleaner or lower-cost hours."
    ],
    sustainableAspects: [
      "Load reduction first: air sealing, insulation, windows, and shading usually make equipment smaller and more effective.",
      "Electrification with efficient heat pumps supports cleaner operation as the grid gets cleaner.",
      "Right-sized equipment avoids short cycling, comfort problems, and unnecessary material use.",
      "Measured ratings, permits, commissioning notes, and maintenance records make the performance claim durable at resale."
    ],
    why: [
      "Heat pumps and heat pump water heaters move heat instead of creating it, which can cut operating energy while supporting electrification.",
      "Smart thermostats and controls improve comfort, scheduling, and peak-load management.",
      "Documentation matters: model numbers, efficiency ratings, install dates, and maintenance records help turn upgrades into resale evidence."
    ],
    verify: [
      "HVAC type, fuel, capacity, efficiency rating, install year, and thermostat/control platform.",
      "Water heater type, tank size, UEF or efficiency rating, install year, and leak protection.",
      "Solar PV size, inverter age, battery capacity, and interconnection or monitoring records."
    ],
    vpsf: "VPSF rewards efficient, documented systems because they reduce operating cost uncertainty and make performance easier to prove."
  },
  water: {
    title: "Water Performance",
    intro: "Water upgrades combine lower fixture demand with damage prevention, irrigation control, and clear documentation.",
    background: "Water performance matters because a home uses water twice: first as a resource, then as a source of energy demand when it is heated, pumped, or wasted through leaks. The most sustainable strategy is to reduce unnecessary flow while protecting the building from water damage, which is one of the most expensive and disruptive failure modes in housing.",
    howItWorks: [
      "Efficient fixtures control flow and pressure so occupants use less water without feeling a major performance penalty.",
      "Hot-water distribution affects both water and energy use because long pipe runs waste water while occupants wait for hot water.",
      "Leak sensors and automatic shutoff valves detect abnormal flow or moisture and stop damage before it spreads.",
      "Smart irrigation responds to rainfall, soil moisture, plant needs, and local climate instead of watering on a fixed schedule."
    ],
    sustainableAspects: [
      "WaterSense-labeled fixtures and toilets are simple, durable, and easy for buyers to verify.",
      "Compact plumbing layouts, pipe insulation, and demand-controlled recirculation reduce hot-water waste.",
      "Leak protection preserves materials, reduces mold risk, and lowers ownership risk.",
      "Drought-tolerant landscaping and weather-based irrigation reduce outdoor demand where it matters most."
    ],
    why: [
      "Efficient fixtures reduce daily indoor water use without requiring major remodeling.",
      "Leak detection and automatic shutoff can reduce costly water-damage risk.",
      "Smart irrigation and climate-aware landscaping help limit outdoor waste."
    ],
    verify: [
      "WaterSense labels, toilet flush ratings, showerhead flow rates, and faucet specs.",
      "Leak detector brand, shutoff capability, and install date.",
      "Irrigation controller type, rain sensor, soil-moisture sensor, and landscaping notes."
    ],
    vpsf: "VPSF improves when water savings and water-damage risk reduction are both documented."
  },
  health: {
    title: "Indoor Air Quality",
    intro: "Healthy-home upgrades focus on fresh air, filtration, humidity control, and lower-emitting materials.",
    background: "Indoor air quality sits at the intersection of health, comfort, and energy. As homes get tighter, accidental leaks are no longer a reliable source of fresh air. A better building-science approach is to control the air that enters, filter it, manage humidity, and avoid bringing pollutants into the home in the first place.",
    howItWorks: [
      "Ventilation replaces stale indoor air with outdoor air at a predictable rate.",
      "ERVs and HRVs exchange heat between outgoing and incoming air; ERVs also transfer some moisture, which can help in humid or dry climates.",
      "Filtration captures particles such as dust, pollen, smoke, and some fine particulates as air passes through HVAC or dedicated filtration systems.",
      "Source control reduces pollutants from finishes, combustion appliances, garages, moisture problems, and stored chemicals."
    ],
    sustainableAspects: [
      "Balanced ventilation provides fresh air without depending on random leakage.",
      "ERV or HRV systems recover energy that would otherwise be lost through ventilation.",
      "Low-emitting materials and good moisture control reduce health risks without adding operating energy.",
      "Accessible filters, sensors, and service records help owners maintain performance over time."
    ],
    why: [
      "Tighter homes need intentional ventilation instead of relying on uncontrolled leakage.",
      "ERVs and HRVs can provide balanced fresh air while recovering some heating or cooling energy.",
      "Filtration, moisture control, and IAQ monitoring make invisible performance more visible."
    ],
    verify: [
      "Ventilation type: exhaust-only, supply-only, balanced ERV, or balanced HRV.",
      "Filter rating, IAQ sensors, humidity controls, and bath/kitchen exhaust details.",
      "Low/no-VOC finishes, formaldehyde documentation, and healthy-home certifications."
    ],
    vpsf: "VPSF improves when health claims are supported by systems and documentation, not just marketing language."
  },
  resilience: {
    title: "Resilience Upgrades",
    intro: "Resilience value comes from reducing damage risk, outage risk, and insurance uncertainty.",
    background: "Resilience is the part of building science that asks how a home performs when conditions are not normal: storms, heat waves, outages, floods, smoke, hail, wind, or insurance pressure. The best resilience improvements are specific to the local hazard and are documented well enough that owners, buyers, insurers, and appraisers can understand the risk reduction.",
    howItWorks: [
      "The roof, drainage plane, windows, doors, and foundation manage water, wind, and impact before damage reaches the interior.",
      "Backup power protects defined critical loads such as refrigeration, communications, medical equipment, pumps, and selected HVAC circuits.",
      "Moisture-resistant assemblies and drainage details help the home dry after wetting events.",
      "Hazard data such as flood maps, wind zones, wildfire exposure, and heat risk help prioritize the right upgrades."
    ],
    sustainableAspects: [
      "Durable roofs, flashing, underlayments, and attachments extend service life and reduce replacement waste.",
      "Solar plus battery storage can provide cleaner backup power than portable fossil-fuel generators for many loads.",
      "Passive survivability, including shade, insulation, and natural cooling strategies, reduces dependence on emergency power.",
      "Climate-specific upgrades prevent overbuilding while focusing money and materials where risk is highest."
    ],
    why: [
      "Roof age, roof type, impact resistance, and deck attachment can heavily shape storm and insurance risk.",
      "Backup power helps preserve critical loads during outages.",
      "Flood, wind, fire, and moisture details matter most when they are matched to local hazards."
    ],
    verify: [
      "Roof material, install year, impact rating, underlayment, permits, and warranty.",
      "Battery, generator, transfer switch, or critical-load panel details.",
      "Flood elevation, drainage, defensible space, storm shutters, and insurance documentation."
    ],
    vpsf: "VPSF rewards resilience when the home can show lower exposure to predictable local risks."
  },
  carbon: {
    title: "Carbon + Materials",
    intro: "Material value is strongest when durability and carbon documentation travel with the home.",
    background: "Carbon and materials performance looks beyond utility bills to the climate impact of the products used to build, repair, and improve the home. The building-science question is whether materials are durable, low-emitting, appropriate for the climate, and backed by disclosures that make their impacts visible instead of assumed.",
    howItWorks: [
      "Embodied carbon comes from extraction, manufacturing, transport, installation, maintenance, and replacement of building products.",
      "Environmental Product Declarations help compare materials using standardized life-cycle data.",
      "Durability matters because a lower-carbon product that fails early may perform worse over the life of the home.",
      "Material choices also affect moisture safety, fire resistance, indoor air quality, and thermal performance."
    ],
    sustainableAspects: [
      "Use lower-carbon concrete mixes, recycled content, responsibly sourced wood, and verified insulation where appropriate.",
      "Choose assemblies that are durable, repairable, and suited to local moisture and hazard conditions.",
      "Prioritize products with EPDs, HPDs, Declare labels, or other credible disclosures.",
      "Avoid replacing sound materials prematurely; reuse and maintenance can be more sustainable than cosmetic replacement."
    ],
    why: [
      "EPDs and product disclosures make lower-carbon choices verifiable.",
      "Durable materials can reduce replacement cycles and waste.",
      "Electrification and solar readiness can support a cleaner operating-carbon story."
    ],
    verify: [
      "EPDs, recycled content, product declarations, and manufacturer documentation.",
      "Concrete, insulation, roofing, siding, flooring, and finish specifications.",
      "Expected service life, warranty terms, and replacement history."
    ],
    vpsf: "VPSF gives more credit when material claims are documented and connected to durability or lower replacement risk."
  },
  community: {
    title: "Community Value",
    intro: "Community value captures the daily usefulness of location: services, mobility, broadband, trees, and livability.",
    background: "Community value recognizes that sustainability is not only inside the property line. A home can perform better for its occupants when daily needs are nearby, mobility options are practical, broadband is reliable, and landscape features reduce heat while avoiding avoidable risk.",
    howItWorks: [
      "Access to services changes transportation energy, time cost, and long-term livability.",
      "Transit, walking, biking, and safe street networks reduce dependence on one expensive transportation mode.",
      "Tree canopy can lower surrounding temperatures, shade roofs and walls, and improve stormwater absorption.",
      "Broadband access supports remote work, home energy monitoring, telehealth, and connected devices."
    ],
    sustainableAspects: [
      "Compact access to daily services can reduce transportation emissions and household costs.",
      "Healthy tree canopy provides shade and cooling when trees are well maintained and correctly located.",
      "Reliable broadband makes smart home systems more useful and supports work-from-home resilience.",
      "Walkable and bikeable context broadens buyer value without requiring every trip to be a car trip."
    ],
    why: [
      "Fast broadband and nearby services can affect remote work, aging in place, and day-to-day convenience.",
      "Walk, bike, and transit access reduce dependence on driving where those options are realistic.",
      "Tree canopy can help cooling loads, but unmanaged trees can add roof and storm risk."
    ],
    verify: [
      "Broadband providers, speed tiers, and service availability.",
      "Distance to transit, grocery, medical care, schools, parks, and daily services.",
      "Tree proximity to rooflines, pruning history, and shade benefits."
    ],
    vpsf: "VPSF treats community strengths as value multipliers when they are measurable and relevant to buyers."
  },
  financial: {
    title: "Ownership Risk",
    intro: "Ownership-risk education turns hidden future costs into a clearer replacement and insurance story.",
    background: "Ownership risk is where building performance becomes financial clarity. Major systems have useful lives, failure modes, and maintenance needs. When those details are unknown, buyers discount value or inherit surprise costs. When they are documented, the home can tell a stronger story about comfort, durability, insurability, and future capital needs.",
    howItWorks: [
      "Each major system has an expected service life that depends on type, climate, installation quality, and maintenance.",
      "Insurance risk is shaped by roof condition, hazard exposure, mitigation features, and local market rules.",
      "Permits, invoices, warranties, and inspection reports turn claims into evidence.",
      "A replacement timeline helps separate urgent safety or durability needs from optional upgrades."
    ],
    sustainableAspects: [
      "Preventive maintenance extends the life of existing systems and avoids premature replacement.",
      "Risk-reducing upgrades such as roof improvements, leak protection, and storm mitigation protect materials already invested in the home.",
      "Clear records help buyers value performance and may support financing, appraisal, or insurance conversations.",
      "Lifecycle planning encourages durable, right-timed upgrades instead of reactive emergency replacements."
    ],
    why: [
      "Aging roof, HVAC, water heater, and major systems create near-term cost uncertainty.",
      "Insurance-relevant improvements can matter as much as cosmetic upgrades in risk-prone markets.",
      "Maintenance history reduces buyer doubt and helps explain value per square foot."
    ],
    verify: [
      "Install dates, warranties, service records, permits, and contractor invoices.",
      "Insurance discounts, inspection reports, mitigation certificates, and claim history where available.",
      "Replacement timelines for roof, HVAC, water heater, appliances, and envelope components."
    ],
    vpsf: "VPSF improves when future cost exposure is documented and the buyer can see what has already been handled."
  }
};

const knowHowArchive = {
  energy: {
    title: "Energy Insights",
    intro: "Energy know-how focuses on lowering utility exposure, improving comfort, electrifying major systems, and documenting performance so efficiency translates into durable value."
  },
  water: {
    title: "Water Insights",
    intro: "Water know-how covers efficient fixtures, leak detection, drought response, irrigation controls, water reuse, and the local risks that turn water performance into value."
  },
  health: {
    title: "Health Insights",
    intro: "Health know-how connects ventilation, filtration, humidity, source control, low-emitting materials, and IAQ monitoring to buyer confidence and long-term comfort."
  },
  resilience: {
    title: "Resilience Insights",
    intro: "Resilience know-how centers on climate risk, roof and envelope durability, backup power, insurability, storm protection, fire risk, and recovery cost reduction."
  },
  carbon: {
    title: "Carbon Insights",
    intro: "Carbon and materials know-how helps translate embodied carbon, EPDs, durability, recycled content, and low-carbon product choices into a clearer value story."
  },
  financial: {
    title: "Ownership Insights",
    intro: "Ownership know-how looks at insurance, utility bills, maintenance exposure, replacement timing, warranties, and the total cost of living in a home."
  },
  community: {
    title: "Community Insights",
    intro: "Community know-how connects location, transportation choices, broadband, nearby services, green space, and daily livability to a home's practical value."
  }
};

const educationByRecommendation = {
  "resilience-siding": {
    title: "Siding and Wildfire Resistance",
    intro: "Siding can help keep a nearby fire from reaching the wall behind it. Material choice matters, but so do the joints, openings, and other parts of the wall.",
    background: "A wall can face flying embers, intense radiant heat, or direct flames from burning plants, fences, and decks. Noncombustible siding does not add fuel, but it cannot make the whole house fireproof.",
    howItWorks: [
      "Wood clapboard, cedar, and engineered wood: untreated wood-based siding can ignite and sustain burning. Do not assume a wood product is ignition-resistant without documentation for that exact product.",
      "Vinyl: heat can deform or melt it, exposing the sheathing or wall cavity. The layers underneath then become especially important.",
      "Fiber cement: noncombustible lap siding and panels do not contribute fuel as wood does. Check product documentation and install joints, flashing, and clearances as specified.",
      "Brick, stone, and traditional stucco: noncombustible surfaces can protect the wall. Cracks, transitions, and exposed edges still need attention; synthetic stucco systems are not interchangeable with traditional stucco.",
      "Metal: noncombustible, but it transfers heat and thin panels can distort. The backing, insulation, and complete wall design matter."
    ],
    why: ["Replace combustible cladding where wildfire exposure makes it a priority. Also address vulnerable vents, windows, and eaves.", "Keep combustible debris and attachments away from the wall so they cannot hold flames against it."],
    verify: ["Ask for the exact product's noncombustibility or ignition-resistance documentation and local code acceptance.", "A surface flame-spread rating is not a whole-wall fire-resistance rating. Ask which test and wall assembly a claimed rating covers.", "Have the installer check joints, penetrations, flashing, and ember entry into gaps behind the siding."],
    vpsf: "The new VPSF model assigns 30 Resilience points to recorded noncombustible siding, within the pillar's 200-point cap. The recommendation shows the available gain for your assessment's model. This is a scoring rule, not a measured reduction in fire risk.",
    sources: [
      {label: "University of California: Siding and wildfire", url: "https://ucanr.edu/program/uc-anr-fire-network/siding"},
      {label: "DOE Building America: Design for Wildfire Resistance", url: "https://basc.pnnl.gov/information/design-wildfire-resistance"}
    ]
  },
  "energy-hvac": {
    ...educationFallbacks.energy,
    title: "HVAC + Smart Controls",
    intro: "Modern HVAC value comes from the equipment, the controls, and how well the system fits the home's envelope.",
    background: "HVAC is often the largest comfort system in the home, but its real performance depends on loads, ducts, air sealing, insulation, humidity, and controls. A sustainable HVAC upgrade starts by lowering the load, then selecting right-sized equipment that can run efficiently at part load instead of blasting on and off.",
    howItWorks: [
      "A load calculation estimates how much heating and cooling the home actually needs after accounting for insulation, windows, air leakage, orientation, and climate.",
      "Variable-speed heat pumps modulate output so they can run longer at lower power, improving comfort and efficiency.",
      "Duct sealing, proper airflow, and refrigerant charge are as important as the nameplate efficiency rating.",
      "Smart controls can coordinate setbacks, humidity, occupancy, time-of-use rates, and demand-response events."
    ],
    sustainableAspects: [
      "Cold-climate or high-efficiency heat pumps reduce fossil-fuel dependence when correctly specified.",
      "Right-sized systems use fewer materials and avoid wasteful oversizing.",
      "Sealed, insulated ducts protect delivered efficiency and comfort.",
      "Commissioning records, model numbers, and efficiency ratings help prove value."
    ],
    why: [
      "High-performance heat pumps can deliver efficient heating and cooling, including cold-climate performance when specified correctly.",
      "Inverter-driven systems and smart controls can reduce energy waste while improving comfort and load management.",
      "The strongest VPSF evidence includes install date, equipment type, SEER2/HSPF2/COP where available, and maintenance history."
    ]
  },
  "energy-water-heating": {
    ...educationFallbacks.energy,
    title: "Heat Pump Water Heating",
    intro: "Water heating is one of the clearest electrification upgrades because heat pump water heaters can sharply reduce energy use.",
    background: "Water heating is a steady year-round energy load, which makes it a high-leverage place to improve performance. Heat pump water heaters are especially valuable because they use the surrounding air as a heat source, but the installation location, tank size, controls, condensate handling, and noise all affect how well they work in the real home.",
    howItWorks: [
      "A small refrigeration cycle pulls heat from nearby air and transfers it into stored water.",
      "Hybrid controls can use heat-pump mode for efficiency and resistance backup for high-demand periods.",
      "The unit cools and dehumidifies the surrounding space, which can be beneficial or problematic depending on location and climate.",
      "Timers, smart controls, and mixing valves can improve comfort while shifting operation to lower-cost or cleaner hours."
    ],
    sustainableAspects: [
      "High UEF ratings reduce energy use compared with standard electric resistance water heaters.",
      "Smart scheduling pairs well with solar production and time-of-use rates.",
      "Leak pans, drains, sensors, and shutoff valves reduce water-damage risk.",
      "Adequate space volume and ducting, when needed, preserve efficiency and comfort."
    ],
    why: [
      "Heat pump water heaters use surrounding air as a heat source, often cutting water-heating energy compared with electric resistance models.",
      "Smart modes, leak detection, and demand-response readiness can add operating and resilience value.",
      "Install location, condensate handling, capacity, and recovery performance should be documented."
    ]
  },
  "health-ventilation": {
    ...educationFallbacks.health,
    title: "Balanced Ventilation",
    intro: "A tighter, more efficient home needs deliberate fresh-air design, especially when humidity, smoke, allergens, or CO2 are concerns."
  },
  "roof-risk": {
    ...educationFallbacks.resilience,
    title: "Roof Age + Climate Defense",
    intro: "Roofing is both a durability system and an insurance signal. Age, material, attachment, and local hazards all matter."
  },
  "resilience-backup-power": {
    ...educationFallbacks.resilience,
    title: "Backup Power Readiness",
    intro: "Backup power is strongest when it protects defined critical loads and pairs cleanly with solar, storage, or generator infrastructure."
  },
  "water-fixtures": {
    ...educationFallbacks.water,
    title: "Fixtures + Smart Irrigation"
  },
  "water-leak-detection": {
    ...educationFallbacks.water,
    title: "Leak Detection + Automatic Shutoff"
  },
  "carbon-materials": educationFallbacks.carbon,
  "tree-risk": educationFallbacks.community,
  "community-connectivity": educationFallbacks.community,
  "ownership-insurance": educationFallbacks.financial
};

const educationVideoIds = new Set([
  "energy-water-heating", "water-fixtures", "water-leak-detection",
  "health-ventilation", "health-filtration", "roof-risk",
  "resilience-backup-power", "carbon-materials", "tree-risk",
  "community-connectivity", "ownership-insurance"
]);

function educationForRecommendation(recommendation) {
  const key = recommendation.id || recommendation.pillar || "energy";
  if (key === "resilience-siding") return { key, content: educationByRecommendation[key] };
  if (recommendation.changes) return { key, content: {
    title: recommendation.title, intro: recommendation.copy,
    why: ["This option addresses a remaining scoring opportunity in the current home record. An installer or assessor should verify suitability before the work is specified."], verify: Object.entries(recommendation.changes).map(([field, value]) => `${field === "hvac" ? "HVAC" : field.replace(/([A-Z])/g, " $1").replace(/^./, letter => letter.toUpperCase())}: ${value}`),
    vpsf: "The estimate uses the published scoring model and remaining pillar capacity. Verify current features and installation suitability; it is not a savings or performance guarantee."
  } };
  const content = educationByRecommendation[key] || educationFallbacks[recommendation.pillar] || educationFallbacks.energy;
  return { key, content };
}

async function openEducationForRecommendation(recommendation, setScreen, setSelectedEducation, setEducationReturnScreen, returnScreen = 15) {
  const { key, content } = educationForRecommendation(recommendation);
  setSelectedEducation({ ...content, key });
  setEducationReturnScreen(returnScreen);
  setScreen(21);
  if (recommendation.changes || key === "resilience-siding") return;

  const cachedContent = await getEducationContent(key);
  const cachedHasRichSections = Boolean(cachedContent?.background || cachedContent?.howItWorks?.length || cachedContent?.sustainableAspects?.length);
  if (cachedContent && cachedHasRichSections) {
    setSelectedEducation({ ...cachedContent, key });
    return;
  }

  const persistedContent = await cacheEducationContent(key, {
    ...content,
    source: content.source || "deepthink",
    sourceUrl: content.sourceUrl || "https://www.greenbuildermedia.com"
  });
  if (persistedContent) {
    setSelectedEducation({ ...persistedContent, key });
  }
}

function canRequestProductSpecs(product) {
  return Boolean(product?.id);
}

const pillarLabelMap = {
  energy: "Energy",
  water: "Water",
  health: "Health",
  resilience: "Resilience",
  carbon: "Carbon & Materials",
  community: "Community",
  financial: "Financial Risk"
};

function productMatchesPillar(product, pillarKey) {
  if (!pillarKey) return true;
  const haystack = `${product.pillar || ""} ${product.category || ""} ${product.name || ""} ${product.description || ""} ${product.improvement || ""}`.toLowerCase();

  const tests = {
    energy: ["energy", "hvac", "heat pump", "water heater", "solar", "battery", "thermostat"],
    water: ["water", "fixture", "faucet", "shower", "toilet", "irrigation", "rainwater", "leak"],
    health: ["health", "air", "ventilation", "erv", "filtration", "iaq", "humidity"],
    resilience: ["resilience", "roof", "shingle", "storm", "impact", "generator", "battery", "window", "hurricane"],
    carbon: ["carbon", "material", "epd", "low-carbon", "concrete", "insulation"],
    community: ["community", "mobility", "transit", "broadband", "walk", "bike", "tree"],
    financial: ["financial", "insurance", "maintenance", "ownership", "cost", "risk"]
  };

  return (tests[pillarKey] || [pillarKey]).some((term) => haystack.includes(term));
}

function recommendationMatchesPillar(recommendation, pillarKey) {
  if (!pillarKey) return true;
  return recommendation.pillar === pillarKey || recommendation.pillarGains?.[pillarKey] > 0;
}



function IapmoWaterResources() {
  return <section className="recommendationCard iapmoResources" aria-label="IAPMO water resources">
    <div className="recHead"><Droplets size={22} /><span>IAPMO · VPSF Sponsor</span></div>
    <h3>Right-size your home's plumbing</h3>
    <p>IAPMO's Water Demand Calculator estimates peak indoor water demand to help plumbing professionals size water supply pipes for modern fixtures and appliances.</p>
    <div className="iapmoResourceLinks">
      <a href="https://iapmo.org/we-stand/water-demand-calculator" target="_blank" rel="noopener noreferrer">Access IAPMO Water Demand Calculator <ExternalLink size={16} aria-hidden="true" /></a>
      <a href="https://309276.fs1.hubspotusercontent-na1.net/hubfs/309276/IAPMO/Why%20Right%20Sizing%20Water%20Calculations%20Matter.pdf" target="_blank" rel="noopener noreferrer">Read Why Right Sizing Water Calculations Matter (PDF) <ExternalLink size={16} aria-hidden="true" /></a>
    </div>
    <p className="sourceNote">Both resources open in a new tab, keeping your VPSF evaluation here. The calculator download requires Excel.</p>
  </section>;
}

function Recommendations({ onProductOptions, advice, result, setScreen, setSelectedRecommendation, setSelectedEducation, setEducationReturnScreen, activePillar, setActivePillar, streetAddress, catalogProducts, setSelectedProduct, onProductClick }) {
  const filteredRecommendations = [...(advice?.data?.advisoryRecommendations || []), ...assessmentImprovements(result)].map(rec => ({ ...rec, gain: rec.gainPoints == null ? "Recommended" : `+${rec.gainPoints} pts`, icon: rec.pillar === "energy" ? Zap : rec.pillar === "water" ? Droplets : rec.pillar === "health" ? HeartPulse : Shield, eyebrow: pillarLabelMap[rec.pillar], bullets: [rec.copy] })).filter((rec) =>
    recommendationMatchesPillar(rec, activePillar)
  );
  const activeLabel = activePillar ? pillarLabelMap[activePillar] || "Selected" : null;
  const totalGain = filteredRecommendations.reduce((sum, rec) => {
    const numeric = Number(String(rec.gain).replace(/[^0-9]/g, ""));
    return sum + (Number.isFinite(numeric) ? numeric : 0);
  }, 0);

  return (
    <div className="screen recommendations withNav">
      <header className="screenTop"><h2>{activeLabel ? `${activeLabel} Recommendations` : "Recommendations"}</h2></header>
      <ResultStreetAddress streetAddress={streetAddress} />

      {activeLabel && (
        <section className="contextBanner">
          <strong>{activeLabel} Improvement Path</strong>
          <span>Showing {filteredRecommendations.length} targeted recommendations · Potential gain +{totalGain} VPSF</span>
          <button onClick={() => setActivePillar(null)}>Show All Recommendations</button>
        </section>
      )}

      <p className="sourceNote">Estimates use this assessment's scoring model and remaining pillar capacity, in the order shown. Confirm existing features and suitability before work; gains are not guaranteed savings.</p>
      {!filteredRecommendations.length && <p>No additional scored upgrades are identified for this selection. Review your home details or generate a new score for the current model.</p>}

      {filteredRecommendations.map((rec) => {
        const Icon = rec.icon;
        const matchedProducts = productsForRecommendation(rec, catalogProducts);
        return (
          <article className="recommendationCard" key={rec.id}>
            <div className="recommendationCopy">
              <div className="recHead"><Icon size={22} /><span>{rec.eyebrow}</span><strong>{rec.gain}</strong></div>
              <h3>{rec.title}</h3>
              <p>{rec.copy}</p>
              {rec.pillarGains && <p className="sourceNote">{Object.entries(rec.pillarGains).map(([key, gain]) => `${pillarLabelMap[key] || key} ${gain > 0 ? "+" : ""}${gain}`).join(" · ")}</p>}
              <div className="recommendationCardActions">
                <button onClick={() => {
                  setSelectedRecommendation(rec);
                  openEducationForRecommendation(rec, setScreen, setSelectedEducation, setEducationReturnScreen, 6);
                }}>Learn More <ArrowRight size={15} /></button>
                <button onClick={() => onProductOptions(rec)}>Recommended Products <ArrowRight size={15} /></button>
              </div>
            </div>
            <div className="desktopRecProducts" aria-label={`Products for ${rec.title}`}>
              {matchedProducts.map(product => <button className="desktopRecProduct" type="button" key={product.id} onClick={() => {
                onProductClick(product, "desktop_improvement_path");
                setSelectedProduct(product);
                setScreen(13);
              }}>
                <span>{product.image ? <img src={product.image} alt="" loading="lazy" /> : <Package size={28}/>}</span>
                <div><SponsoredLabel product={product}/><strong>{product.brand || product.name || product.product}</strong><small>{product.productType || product.category || product.product || product.name}</small></div>
                <ArrowRight size={16}/>
              </button>)}
              {!matchedProducts.length && <div className="desktopRecProductPlaceholder" aria-label={`Product to be confirmed for ${rec.title}`}>
                <span>TK</span>
                <div><strong>Product to come</strong><small>No matching catalog product yet</small></div>
              </div>}
              <button className="moreLikeThis" type="button" onClick={() => onProductOptions(rec)}>
                More like this <ArrowRight size={15} />
              </button>
            </div>
          </article>
        );
      })}
      {(!activePillar || activePillar === "water") && <IapmoWaterResources />}
      <button className="primaryButton" onClick={() => setScreen(18)}>View Future Cost Exposure <ArrowRight size={18} /></button>
      <button className="secondaryButton" onClick={() => setScreen(7)}>
        {activeLabel ? `View ${activeLabel} Products` : "View Recommended Products"}
      </button>
      <BottomNav active="Recommendations" setScreen={setScreen} />
    </div>
  );
}

function RecommendationDetail({ recommendation, setScreen, setSelectedEducation, setEducationReturnScreen }) {
  const Icon = recommendation.icon;
  const openEducation = () => openEducationForRecommendation(recommendation, setScreen, setSelectedEducation, setEducationReturnScreen, 15);

  return (
    <div className="screen recommendationDetailScreen withNav">
      <header className="screenTop"><h2>Smart Summary</h2><Icon size={20} /></header>

      <section className="recommendationSummaryHero">
        <div className="recHead"><Icon size={24} /><span>{recommendation.eyebrow}</span><strong>{recommendation.gain}</strong></div>
        <h3>{recommendation.title}</h3>
        <p>{recommendation.copy}</p>
      </section>

      <section className="copyCard">
        <h3>Details</h3>
        <ul className="smartSummaryList">
          {recommendation.bullets.map((item) => (
            <li key={item}><Check size={15} /> {item}</li>
          ))}
        </ul>
      </section>

      <button className="primaryButton" onClick={openEducation}>
        Learn More <ArrowRight size={18} />
      </button>
      <button className="primaryButton" onClick={() => setScreen(16)}>See Product Categories <ArrowRight size={18} /></button>
      <button className="secondaryButton" onClick={() => setScreen(6)}>Return to Recommendations</button>

      <BottomNav active="Recommendations" setScreen={setScreen} />
    </div>
  );
}

function openKnowHowArticle(event) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const bounds = event.currentTarget.closest(".phoneShell")?.getBoundingClientRect();
  if (!bounds) return;

  const width = Math.round(Math.min(bounds.width, window.screen.availWidth || window.innerWidth));
  const height = Math.round(Math.min(bounds.height, window.screen.availHeight || window.innerHeight));
  const left = Math.round(window.screenX + bounds.left);
  const top = Math.round(window.screenY + Math.max(0, window.outerHeight - window.innerHeight) + bounds.top);
  const features = `popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`;
  const reader = window.open("about:blank", "_blank", features);

  // Keep the normal link as a fallback when the browser blocks popup windows.
  if (!reader) return;
  reader.opener = null;
  reader.location.replace(event.currentTarget.href);
  reader.focus();
  event.preventDefault();
}

function ArchivePagination({ listing, onChange, position }) {
  return (
    <nav className="archivePagination" aria-label={`Article pages ${position}`}>
      <button type="button" aria-label="Previous article page" title="Previous page" disabled={listing.page === 1} onClick={() => onChange(listing.page - 1)}><ChevronLeft size={20} /></button>
      <select aria-label={`Article page ${position}`} value={listing.page} onChange={(event) => onChange(Number(event.target.value))}>
        {Array.from({ length: listing.pageCount }, (_, index) => <option value={index + 1} key={index + 1}>Page {index + 1} of {listing.pageCount}</option>)}
      </select>
      <button type="button" aria-label="Next article page" title="Next page" disabled={listing.page === listing.pageCount} onClick={() => onChange(listing.page + 1)}><ChevronRight size={20} /></button>
    </nav>
  );
}

function KnowHowArchiveScreen({ pillarKey, setScreen, returnScreen }) {
  const archive = knowHowArchive[pillarKey] || knowHowArchive.energy;
  const articles = knowHowCatalog.pillars[pillarKey] || knowHowCatalog.pillars.energy;
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const listStart = useRef(null);
  const listing = useMemo(() => getArchivePage(articles, page, query), [articles, page, query]);
  const changePage = (nextPage) => {
    setPage(nextPage);
    listStart.current?.scrollIntoView({ block: "start" });
    listStart.current?.focus({ preventScroll: true });
  };
  return (
    <div className="screen knowHowArchiveScreen withNav">
      <header className="screenTop">
        <h2>{archive.title}</h2>
        <BookOpen size={18} />
      </header>

      <section className="knowHowIntro">
        <p>{archive.intro}</p>
        <span>{articles.length} articles from Green Builder Media</span>
      </section>

      {pillarKey === "water" && <IapmoWaterResources />}
      <label className="archiveSearch">
        <Search size={18} aria-hidden="true" />
        <input type="search" aria-label="Search this archive" placeholder="Search articles" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
      </label>
      <p className="archiveCount" ref={listStart} tabIndex={-1} aria-live="polite">{listing.total ? `${listing.start}-${listing.end} of ${listing.total} articles` : "No matching articles"}</p>
      {listing.pageCount > 1 && <ArchivePagination listing={listing} onChange={changePage} position="top" />}

      <section className="knowHowArticleList" aria-label={`${archive.title} articles`}>
        {listing.articles.map((article) => (
          <a className="knowHowArticleCard" href={article.url} target="_blank" rel="noopener noreferrer" key={article.url}>
            {article.date && <time dateTime={article.date}>{new Date(`${article.date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</time>}
            <strong>{article.title}</strong>
            <p>{article.description}</p>
          </a>
        ))}
      </section>

      {listing.pageCount > 1 && <ArchivePagination listing={listing} onChange={changePage} position="bottom" />}
      <button className="secondaryButton" onClick={() => setScreen(returnScreen)}>
        {returnScreen === 26 ? `Return to ${PILLAR_DETAILS[pillarKey]?.title || "Pillar"}` : returnScreen === 23 ? "Return to Menu" : "Return to Key Takeaway"}
      </button>
      <BottomNav active={[23, 26].includes(returnScreen) ? "Menu" : "Pillars"} setScreen={setScreen} />
    </div>
  );
}


function EducationDetail({ education, setScreen, returnScreen }) {
  const content = education || educationFallbacks.energy;
  const [isVideoExpanded, setIsVideoExpanded] = useState(false);
  const [videoLandscape, setVideoLandscape] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const videoRef = useRef(null);
  const videoTimeRef = useRef(0);
  const videoId = content.title === "HVAC + Smart Controls" ? "hvac-smart-controls" : educationVideoIds.has(content.key) ? `learn-more-${content.key}` : null;
  const returnLabel = returnScreen === 6 ? "Return to Recommendations" : "Return to Smart Summary";
  const howItWorks = content.howItWorks || [];
  const sustainableAspects = content.sustainableAspects || [];
  const why = content.why || [];
  const verify = content.verify || [];
  const openVideoFullscreen = () => {
    setIsVideoExpanded((expanded) => !expanded);
  };
  const toggleVideoPlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => setIsVideoPlaying(false));
    else video.pause();
  };
  const formatVideoTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  useEffect(() => {
    if (!isVideoExpanded) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setIsVideoExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVideoExpanded]);
  return (
    <div className="screen educationDetailScreen withNav">
      <header className="screenTop"><h2>Learn More</h2><BookOpen size={18} /></header>

      <section className="recommendationSummaryHero educationHero">
        <span>Educational Guide</span>
        <h3>{content.title}</h3>
        <p>{content.intro}</p>
      </section>

      {videoId ? (
        <section className={`copyCard educationVideoCard${isVideoExpanded ? " isExpanded" : ""}${isVideoExpanded && videoLandscape ? " userLandscape" : ""}`} aria-label={`${content.title} video`}>
          <div className="educationVideoFrame">
            <video
              key={videoId}
              ref={videoRef}
              controls={!isVideoExpanded}
              playsInline
              preload="metadata"
              poster={`/videos/${videoId}-poster.jpg?v=2`}
              src={`/videos/${videoId}.mp4?v=2`}
              aria-label={`${content.title} educational video`}
              onTimeUpdate={(event) => { videoTimeRef.current = event.currentTarget.currentTime; setVideoTime(event.currentTarget.currentTime); }}
              onLoadedMetadata={(event) => { event.currentTarget.currentTime = videoTimeRef.current; setVideoDuration(event.currentTarget.duration); }}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              onVolumeChange={(event) => setIsVideoMuted(event.currentTarget.muted)}
            />
          </div>
          {isVideoExpanded ? (
            <button type="button" className="videoExit" onClick={() => setIsVideoExpanded(false)} aria-label="Close expanded video" title="Close video"><Minimize2 size={22} /></button>
          ) : null}
          {isVideoExpanded ? (
            <div className="educationVideoControls">
              <button type="button" className="videoRotate" onClick={() => setVideoLandscape(value => !value)} aria-label={videoLandscape ? "Return video to portrait" : "Rotate video to landscape"} title="Rotate video"><RotateCw size={20} /></button>
              <button type="button" onClick={toggleVideoPlayback} aria-label={isVideoPlaying ? "Pause video" : "Play video"} title={isVideoPlaying ? "Pause" : "Play"}>{isVideoPlaying ? <Pause size={20} /> : <Play size={20} />}</button>
              <span>{formatVideoTime(videoTime)} / {formatVideoTime(videoDuration)}</span>
              <input type="range" min="0" max={videoDuration} step="0.1" value={videoTime} onChange={(event) => { if (videoRef.current) videoRef.current.currentTime = Number(event.target.value); }} aria-label="Video position" />
              <button type="button" onClick={() => { if (videoRef.current) videoRef.current.muted = !videoRef.current.muted; }} aria-label={isVideoMuted ? "Unmute video" : "Mute video"} title={isVideoMuted ? "Unmute" : "Mute"}>{isVideoMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
              <button type="button" onClick={openVideoFullscreen} aria-label="Exit full screen" title="Exit full screen"><Minimize2 size={20} /></button>
            </div>
          ) : (
            <button type="button" className="educationVideoFullscreen" onClick={openVideoFullscreen} title="Watch full screen">
              <Maximize2 size={17} /> Full screen
            </button>
          )}
        </section>
      ) : content.background ? (
        <section className="copyCard">
          <h3>Background</h3>
          <p>{content.background}</p>
        </section>
      ) : null}

      {howItWorks.length ? (
        <section className="copyCard">
          <h3>How It Works</h3>
          <ul className="smartSummaryList">
            {howItWorks.map((item) => (
              <li key={item}><Check size={15} /> {item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {sustainableAspects.length ? (
        <section className="copyCard">
          <h3>Most Sustainable Aspects</h3>
          <ul className="smartSummaryList">
            {sustainableAspects.map((item) => (
              <li key={item}><Check size={15} /> {item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="copyCard">
        <h3>Why It Matters</h3>
        <ul className="smartSummaryList">
          {why.map((item) => (
            <li key={item}><Check size={15} /> {item}</li>
          ))}
        </ul>
      </section>

      <section className="copyCard">
        <h3>What to Verify</h3>
        <ul className="smartSummaryList">
          {verify.map((item) => (
            <li key={item}><ClipboardList size={15} /> {item}</li>
          ))}
        </ul>
      </section>

      <section className="copyCard vpsfEducationNote">
        <h3>VPSF Impact</h3>
        <p>{content.vpsf}</p>
      </section>

      {content.sources?.length > 0 && <section className="copyCard"><h3>Sources</h3><ul>{content.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul></section>}

      <button className="primaryButton" onClick={() => setScreen(16)}>See Product Categories <ArrowRight size={18} /></button>
      <button className="secondaryButton" onClick={() => setScreen(returnScreen)}>{returnLabel}</button>

      <BottomNav active="Recommendations" setScreen={setScreen} />
    </div>
  );
}


function ProductCategories({ products, onChoose, setScreen }) {
  const categories = catalogCategories(products);
  return <div className="screen withNav categoryDirectory">
    <header className="screenTop"><h2>Product Categories</h2><Package size={18} /></header>
    <p className="guideLead">Browse every category in the VPSF product catalog. Choose a category to see its products.</p>
    <div className="categoryLinks">
      {categories.map(category => <button key={category.id} onClick={() => onChoose(category.id)}>
        <span>{category.label}<small>{category.count} {category.count === 1 ? "product" : "products"}</small></span><ChevronRight size={18} />
      </button>)}
    </div>
    {!categories.length && <p>No products are available yet. Please check again shortly.</p>}
    <button className="secondaryButton" onClick={() => onChoose(null)}>Browse All Products</button>
    <BottomNav active="Menu" setScreen={setScreen} />
  </div>;
}

function Products({ isDemo = false, browseAll, setBrowseAll, products, recommendedProducts, advice, setScreen, setSelectedProduct, activePillar, setActivePillar, activeCategory, setActiveCategory, onProductClick, propertyAddress }) {
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  useEffect(() => setVisibleCount(12), [query, browseAll, activePillar, activeCategory]);
  const filteredProducts = focusedProducts(searchProducts((browseAll ? products : recommendedProducts).filter((product) => !activePillar || (product.pillars?.length ? product.pillars.includes(activePillar) : productMatchesPillar(product, activePillar))), query), activeCategory, {all: browseAll});
  const activeLabel = activeCategory ? catalogCategories(products).find(c => c.id === activeCategory)?.label : activePillar ? pillarLabelMap[activePillar] || "Selected" : null;

  return (
    <div className="screen products withNav">
      <header className="screenTop"><h2>{activeLabel ? `${activeLabel} Products` : "Recommended Products"}</h2><Filter size={18} /></header>
      {propertyAddress && <p className="assessedAddress">For <strong>{propertyAddress}</strong></p>}

      {activeLabel && (
        <section className="contextBanner">
          <strong>{activeLabel}</strong>
          <span>{activeCategory ? `Showing ${filteredProducts.length} options in this category. Premiere Partners appear first.` : "Showing products matched to the selected pillar path."}</span>
          <button onClick={() => { setActivePillar(null); setActiveCategory(null); setBrowseAll(true); }}>Show All Products</button>
        </section>
      )}

      <div className="productViewToggle" aria-label="Product view">
        <button aria-pressed={!browseAll} onClick={()=>setBrowseAll(false)}>For this home</button>
        <button aria-pressed={browseAll} onClick={()=>setBrowseAll(true)}>Browse all products</button>
      </div>
      <div className="adviceFilters">
        <label><span>Pillar</span><select value={activePillar||""} onChange={e=>setActivePillar(e.target.value||null)}><option value="">All pillars</option>{PILLARS.map(p=><option key={p.key} value={p.key}>{p.label}</option>)}</select></label>
        <label><span>Category</span><select value={activeCategory||""} onChange={e=>setActiveCategory(e.target.value||null)}><option value="">All categories</option>{catalogCategories(products).map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
      </div>
      <label className="field"><span>Find a product</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Product, brand, or feature" /></label>
      <p className="productPhotoCredit" aria-live="polite">{filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}</p>
      {!browseAll && <AdviceStatus advice={advice}/>}
      <div className="productList">
        {!filteredProducts.length && <p>No matching products are available in this selection. Confirm the home details or browse the full catalog; a product purchase may not be the next step.</p>}
        {filteredProducts.slice(0,visibleCount).map((product, index) => (
          <React.Fragment key={product.id}>
          {!isDemo && !browseAll && (index === 0 || product.match?.group !== filteredProducts[index-1].match?.group) && <h3 className="matchGroupHeading">{product.match?.group === "matched" ? "Matched to recorded needs" : "Needs verification"}</h3>}
          <article className={`productCard${product.imageCredit ? " productCardWithPhoto" : ""}`}>
            <div className="productImage realProductImage">
              {product.image ? <img src={product.image} alt={product.imageAlt || product.name} loading="lazy" decoding="async" /> : <Package size={44} aria-hidden="true" />}
            </div>
            <div>
              {product.imageCredit && <small className="productPhotoCredit">{product.imageCredit}</small>}
              <div className="productCategoryLine"><span>{product.category}</span><SponsoredLabel product={product}/></div>
              <h3>{product.name}</h3>
              <button className="primaryButton" onClick={() => {
                onProductClick(product, "product_request");
                setSelectedProduct({...product, openRequest: true});
                setScreen(13);
              }}>Request Specifications/Pricing <ArrowRight size={15} /></button>
              <p>{product.description}</p>
              <MatchExplanation product={product} isDemo={isDemo}/>
              {!isDemo && <em>{product.improvement}</em>}
              <button onClick={() => {
                onProductClick(product, "product_listing");
                setSelectedProduct(product);
                setScreen(13);
              }}>
                More Details <ArrowRight size={15} />
              </button>
            </div>
          </article></React.Fragment>
        ))}
      </div>
      {filteredProducts.length > visibleCount && <button className="secondaryButton" onClick={()=>setVisibleCount(n=>n+12)}>Show more products ({filteredProducts.length-visibleCount} remaining)</button>}
      <button className="secondaryButton" onClick={() => setScreen(28)}>Browse Product Categories</button>
      <button className="primaryButton" onClick={() => setScreen(8)}>Share Your Score</button>
      <BottomNav active="Menu" setScreen={setScreen} />
    </div>
  );
}

function ProductDetail({ isDemo = false, product, home, setScreen, onSubmitLead }) {
  const [showLeadForm, setShowLeadForm] = useState(!!product.openRequest);
  const allowSpecRequest = canRequestProductSpecs(product);

  return (
    <div className="screen productDetailScreen withNav">
      <header className="screenTop"><h2>Product Details</h2><Package size={18} /></header>

      {showLeadForm && allowSpecRequest && <ProductRequestForm product={product} home={home} onSubmitLead={onSubmitLead} onBack={() => setShowLeadForm(false)} />}

      <section className="productHeroCard">
        {product.image ? <img src={product.image} alt={product.imageAlt || product.name} /> : <Package size={44} aria-hidden="true" />}
        <div>
          {product.imageCredit && <small className="productPhotoCredit">{product.imageCredit}</small>}
          <div className="productCategoryLine"><span>{product.category}</span><SponsoredLabel product={product}/></div>
          <h3>{product.name}</h3>
          {!isDemo && <em>{product.improvement}</em>}
        </div>
      </section>

      {product.description && <p>{product.description}</p>}
      {!!product.awards?.length && <p className="productPhotoCredit">Green Builder Sustainable Products of the Year: {product.awards.map((award,i)=><React.Fragment key={`${award.year}-${i}`}>{i > 0 ? ', ' : ''}<a href={award.sourceUrl} target="_blank" rel="noopener noreferrer">{award.year}</a></React.Fragment>)}</p>}
      {!showLeadForm && (
        <>
          {allowSpecRequest && <button className="primaryButton" onClick={() => setShowLeadForm(true)}>Request Specifications/Pricing <ArrowRight size={18} /></button>}
          {companyWebsite(product) && <a className="secondaryButton" href={companyWebsite(product)} target="_blank" rel="noopener noreferrer">Company Website <ArrowRight size={18} /></a>}

          <button className="secondaryButton" onClick={() => setScreen(7)}>
            Return to Products
          </button>
        </>
      )}



      <BottomNav active="Menu" setScreen={setScreen} />
    </div>
  );
}


function PathTo700Screen({ result, setScreen, streetAddress }) {
  const current = result.total;
  const goal = 700;
  const steps = assessmentImprovements(result).map(item => [item.title, item.gainPoints]);
  const totalGain = steps.reduce((sum, [, gain]) => sum + gain, 0);
  const projected = Math.min(1000, current + totalGain);
  const progressPct = Math.min(100, Math.round((current / 1000) * 100));
  const projectedPct = Math.min(100, Math.round((projected / 1000) * 100));

  return (
    <div className="screen path700Screen withNav">
      <header className="screenTop"><h2>Path to 700 VPSF</h2><Sparkles size={18} /></header>
      <ResultStreetAddress streetAddress={streetAddress} />

      <section className="pathHeroCard">
        <p>{current >= goal ? "This assessment already meets the 700-point goal." : "Model-based upgrade estimates for this home's recorded features. These options may not reach 700; update missing details and evaluate further improvements."}</p>
        <div className="pathScoreRow">
          <div><strong>{current}</strong><span>Current</span></div>
          <ArrowRight size={22} />
          <div><strong>{projected}</strong><span>Projected</span></div>
        </div>
        <div className="pathBar">
          <i style={{ width: `${progressPct}%` }} />
          <b style={{ left: `${projectedPct}%` }} />
        </div>
        <div className="pathLabels"><span>0</span><span>Goal: {goal}</span><span>1,000</span></div>
      </section>

      <section className="upgradePlanCard">
        <h3>Recommended Path</h3>
        {!steps.length && <p>No additional scored steps are identified. Review your details or generate a new score for the current model.</p>}
        {steps.map(([name, gain]) => (
          <div className="upgradeStep" key={name}>
            <span>{name}</span>
            <strong>+{gain} VPSF</strong>
          </div>
        ))}
        <div className="upgradeStep total">
          <span>Total Potential Gain</span>
          <strong>+{totalGain}</strong>
        </div>
      </section>

      <button className="primaryButton" onClick={() => setScreen(6)}>View Recommendations <ArrowRight size={18} /></button>
      <BottomNav active="Recommendations" setScreen={setScreen} />
    </div>
  );
}

const FUTURE_COST_ACTIONS = ['roof-replacement', 'hvac-replacement', 'water-heater-replacement'];

function backendCostDisplay(response, fallback) {
  const fallbackIds = {'roof-replacement':'roof', 'hvac-replacement':'hvac', 'water-heater-replacement':'waterHeater'};
  const fallbackRows = new Map(fallback.rows.map(row => [row.id, row]));
  const rows = response.estimates.map(item => {
    const prior = fallbackRows.get(fallbackIds[item.actionId] || item.actionId) || {};
    const assemblies = item.assemblies || [];
    return {
      id: item.actionId,
      label: item.name,
      type: 'Installed project planning range',
      ageYears: prior.ageYears ?? null,
      low: item.installed.low,
      typical: item.installed.typical,
      high: item.installed.high,
      confidence: item.confidence,
      timing: prior.timing || {label: 'Timing is unknown until system age and condition are confirmed.'},
      includedInTotal: Boolean(prior.includedInTotal),
      includedWork: [...new Set(assemblies.flatMap(assembly => assembly.included || []))],
      excludedWork: [...new Set(assemblies.flatMap(assembly => assembly.excluded || []))],
      assumptions: [...new Set([...(item.assumptions || []), ...assemblies.flatMap(assembly => assembly.assumptions || [])])],
      missingData: item.questions || [],
      sources: [...new Map(assemblies.flatMap(assembly => assembly.sources || []).map(source => [source.id, source])).values()],
      sharedWith: prior.sharedWith || null,
    };
  });
  const included = rows.filter(row => row.includedInTotal && !row.sharedWith);
  const sum = key => included.reduce((total, row) => total + row[key], 0);
  return {
    catalogVersion: response.catalogVersion,
    asOf: response.estimatedAt.slice(0, 10),
    location: {label: response.region.label, note: response.region.basis},
    rows,
    total: {low:sum('low'), typical:sum('typical'), high:sum('high'), hasIncluded:Boolean(included.length), excluded:rows.filter(row => !row.includedInTotal).map(row => ({id:row.id, reason:row.timing?.label || 'Outside the 10-year planning horizon'})), label:'Likely 10-year planning exposure', coverageNote:'This subtotal includes only replacement timing windows that fall wholly within the next 10 years. Other project ranges remain visible above.'},
    assumptions: ['Amounts are installed-cost planning ranges. Final price depends on measured scope, specifications, access, permits, and contractor conditions.'],
  };
}

function useCostEstimates(home) {
  const fallback = useMemo(() => buildFutureCosts(home), [home]);
  const [estimate, setEstimate] = useState(fallback);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setEstimate(fallback);
    setLoading(true);
    getCostEstimates(home, FUTURE_COST_ACTIONS, {}, controller.signal)
      .then(response => setEstimate(backendCostDisplay(response, fallback)))
      .catch(error => {
        if (error?.name !== 'AbortError') setEstimate(fallback);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [home, fallback]);
  return {estimate, loading};
}

function FutureCostExposureScreen({ home, setScreen, streetAddress }) {
  const {estimate, loading} = useCostEstimates(home);
  const dollars = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  const range = row => `${dollars(row.low)}–${dollars(row.high)}`;

  return (
    <div className="screen futureCostScreen withNav">
      <header className="screenTop"><h2>Future Cost Exposure</h2><Wallet size={18} /></header>
      <ResultStreetAddress streetAddress={streetAddress} />

      <section className="costIntroCard">
        <h3>Potential Major Expenses</h3>
        <p>Replacement planning for this home's recorded roof, heating system, and water heater. Age suggests a planning window; it does not establish condition or predict failure.</p>
        <div className="costMeta"><span><b>Planning region</b>{estimate.location.label}</span><span><b>Catalog</b>{estimate.catalogVersion}</span></div>
        <p>{estimate.location.note}</p>
        {loading && <p className="sourceNote" role="status">Refreshing these ranges with the reviewed regional estimator…</p>}
      </section>

      <section className="costPlanningList" aria-label="Replacement planning estimates">
        {estimate.rows.map(row => (
          <article className="copyCard costPlanningItem" key={row.id}>
            <h3>{row.label}</h3>
            <p>{row.type}{row.ageYears === null ? "" : ` · ${row.ageYears} years old`}</p>
            <strong className="costRange">{row.sharedWith ? "Included with shared boiler" : range(row)}</strong>
            <div className="costTypical"><span>Typical planning value</span><b>{dollars(row.typical ?? Math.round((row.low + row.high) / 2))}</b><em>{row.confidence || estimate.confidence || 'preliminary'} confidence</em></div>
            <p>{row.timing.label}</p>
            <p className="sourceNote">{row.includedInTotal ? "Included in the 10-year planning subtotal." : estimate.total.excluded.find(item => item.id === row.id)?.reason}</p>
            <details><summary>Estimate details &amp; sources</summary>
              {!!row.includedWork?.length && <><h4>Included work</h4><ul>{row.includedWork.map(note => <li key={note}>{note}</li>)}</ul></>}
              {!!row.excludedWork?.length && <><h4>Not included</h4><ul>{row.excludedWork.map(note => <li key={note}>{note}</li>)}</ul></>}
              <h4>Assumptions</h4><ul>{row.assumptions.map(note => <li key={note}>{note}</li>)}</ul>
              {!!row.missingData.length && <><h4>Improve this estimate</h4><ul>{row.missingData.map(note => <li key={note}>{note}</li>)}</ul></>}
              {row.sources.map(source => <p key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a>{(source.reviewedAt || source.accessedAt) && <small> Reviewed {source.reviewedAt || source.accessedAt}</small>}</p>)}
              <p className="sourceNote">Contractor bids are still recommended before purchase or construction; the range above is the planning result, not a substitute for a bid.</p>
            </details>
          </article>
        ))}
      </section>
      <section className="copyCard costPlanningTotal">
        <h3>{estimate.total.label}</h3>
        <strong className="costRange">{estimate.total.hasIncluded === false ? "No modeled replacements fall wholly within 10 years" : range(estimate.total)}</strong>
        {estimate.total.hasIncluded !== false && <p><b>Typical planning value:</b> {dollars(estimate.total.typical ?? Math.round((estimate.total.low + estimate.total.high) / 2))}</p>}
        <p>{estimate.total.coverageNote}</p>
        <details><summary>Scope &amp; assumptions</summary><ul>{estimate.assumptions.map(note => <li key={note}>{note}</li>)}</ul><p>Sources reviewed {estimate.asOf}.</p></details>
      </section>
      <button className="secondaryButton" onClick={() => setScreen(2)}>Review Equipment Details</button>

      <button className="primaryButton" onClick={() => setScreen(19)}>Compare This Home <ArrowRight size={18} /></button>
      <button className="secondaryButton" onClick={() => setScreen(7)}>View Product Solutions</button>
      <BottomNav active="Recommendations" setScreen={setScreen} />
    </div>
  );
}

function CompetingHomeComparisonScreen({ result, setScreen, streetAddress }) {
  const comparisons = [
    { label: "This Home", value: result.total },
    { label: "Typical Existing", value: 480 },
    { label: "Typical New", value: 720 },
    { label: "Net-Zero", value: 920 }
  ];
  const max = 1000;

  return (
    <div className="screen comparisonScreen withNav">
      <header className="screenTop"><h2>Competing Home Comparison</h2><BarChartIcon /></header>
      <ResultStreetAddress streetAddress={streetAddress} />

      <section className="comparisonCard">
        <h3>VPSF Score Context</h3>
        <p>See how this home compares with common market alternatives.</p>
        <div className="comparisonBars">
          {comparisons.map((item) => (
            <div className="comparisonBar" key={item.label}>
              <strong>{item.value}</strong>
              <div><i style={{ height: `${Math.round((item.value / max) * 100)}%` }} /></div>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="copyCard comparisonNote">
        <h3>What this means</h3>
        <p>Higher VPSF scores signal better performance, lower operating costs, stronger documentation, and a clearer value story for buyers.</p>
      </section>

      <button className="primaryButton" onClick={() => setScreen(8)}>Share Your Score <ArrowRight size={18} /></button>
      <button className="secondaryButton" onClick={() => setScreen(9)}>Create VPSF Report Card</button>
      <BottomNav active="Menu" setScreen={setScreen} />
    </div>
  );
}

function BarChartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 19V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M4 19H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 16V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 16V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 16V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}


function marketingOverviewForProperty(property) {
  if (property?.assessed) return `This evaluation summarizes the recorded features of ${property.address || "your home"}. Review the pillar scores and recommendations to identify improvements, and update the home details as work is completed.`;
  if (property?.id === "vision-house") {
    return "This high-performance Orlando showcase home already sits near the top of the VPSF scale, with strong energy, health, resilience, and water systems. Its market story should emphasize lower operating costs, verified performance, and long-term value protection.";
  }

  if (property?.id === "net-zero") {
    return "This net-zero showcase residence is positioned as a future-ready asset with exceptional energy, carbon, resilience, and water performance. The strongest message is not just sustainability—it is reduced risk, lower lifetime costs, and premium resale positioning.";
  }

  return "This well-maintained Orlando-area home is located in a hot, humid, high-utility-rate market and has several good performance features, but it needs greater attention to water conservation to stay ahead of operating costs. Adding smart irrigation, leak detection, and reflective roofing would dramatically improve its VPSF status.";
}

function MarketingStudio({ selectedProperty, setScreen }) {
  return (
    <div className="screen marketing withNav">
      <header className="screenTop"><h2>Share Your Score</h2></header>

      <section className="marketingHero realHomeHero">
        {!selectedProperty.assessed && <img
          src={demoOrlandoHome}
          alt={`${selectedProperty.name} exterior`}
          className="marketingHeroPhoto"
        />}
        <div className="marketingHeroContent">
          <strong>{selectedProperty.name}</strong>
          <p>{selectedProperty.address}</p>
          
        </div>
      </section>

      <section className="copyCard overviewCard">
        <h3>Home Evaluation Overview</h3>
        <p>{marketingOverviewForProperty(selectedProperty)}</p>
      </section>

      <section className="copyCard highlightCard">
        <h3>Performance Highlights</h3>
        <ul className="checkList">
          <li><Check size={15} /> Review the current home's seven pillar scores in the report card</li>
          <li><Check size={15} /> Compare recorded features with the improvement recommendations</li>
          <li><Check size={15} /> Confirm equipment and documentation before planning upgrades</li>
        </ul>
      </section>

      <button className="primaryButton" onClick={() => setScreen(9)}>Generate VPSF Report Card <ClipboardList size={18} /></button>
      <BottomNav active="Menu" setScreen={setScreen} />
    </div>
  );
}

const MENU_ICONS = {
  Evaluate: Home,
  "Your Custom Results": ClipboardList,
  "The Seven Pillars": Layers,
  "Building Science Basics": BookOpen,
  "Products & Value": Package,
  "Share Your Score": Share2
};

const ECO_TIP_IMAGES = {
  sprinkler: sprinklerTipImage,
  "water-heater": waterHeaterTipImage,
  "cool-roof": certainteedSolarisThumb
};

function MyScoresScreen({ onNavigate, setScreen, archiveError }) {
  return (
    <div className="screen myScoresScreen withNav">
      <header className="screenTop"><h2>My Scores</h2><ClipboardList size={18} /></header>
      <button className="secondaryButton" onClick={() => setScreen(31)}>Archived Scores</button>
      {archiveError && <p role="alert">{archiveError}</p>}
      <div className="scoreLinks" aria-label="Results">
        {getResultsMenuItems().map((item) => (
          <button type="button" key={item.id} onClick={() => onNavigate(item.target.screen)}>
            <span>{item.label}</span><ChevronRight size={18} />
          </button>
        ))}
      </div>
      <BottomNav active="My Scores" setScreen={setScreen} />
    </div>
  );
}

const HELP_ACTION_LABELS = {
  0: "Analyze a Home",
  3: "Review Home Details",
  7: "Recommended Products",
  23: "Menu",
  24: "My Scores"
};

function GuideEntryBody({ entry }) {
  return (
    <div className="guideEntryBody">
      <p className="guideLead">{entry.body}</p>
      {entry.sections?.length > 0 && (
        <dl className="guidePoints">
          {entry.sections.map(({ heading, text }) => (
            <div className="guidePoint" key={heading}>
              <dt>{heading}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function HelpAnswer({ entry, onNavigate }) {
  return (
    <details className="helpEntry">
      <summary><span>{entry.question || entry.title}</span><ChevronRight size={17} /></summary>
      <GuideEntryBody entry={entry} />
      {Number.isInteger(entry.screen) && (
        <button type="button" className="helpAction" onClick={() => onNavigate(entry.screen)}>
          Open {HELP_ACTION_LABELS[entry.screen] || SCREEN_LABELS[entry.screen]} <ArrowRight size={16} />
        </button>
      )}
    </details>
  );
}

function HelpScreen({ onNavigate, onOpenGuide, setScreen }) {
  const [guide, setGuide] = useState(null);
  const [guideError, setGuideError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const hasQuery = query.trim().length >= 2;

  useEffect(() => {
    let active = true;
    getHelpGuide().then((data) => {
      if (!active) return;
      setGuide(data);
      setGuideError(!data);
    });
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    if (!hasQuery) {
      setResults([]);
      setSearching(false);
      setSearchError(false);
      return;
    }
    let active = true;
    setSearching(true);
    setSearchError(false);
    const timer = setTimeout(() => {
      searchHelpGuide(query.trim()).then((data) => {
        if (!active) return;
        setResults(data?.results || []);
        setSearchError(!data);
        setSearching(false);
      });
    }, 180);
    return () => { active = false; clearTimeout(timer); };
  }, [query, hasQuery, retry]);

  return (
    <div className="screen helpScreen withNav">
      <header className="screenTop"><h2>Help</h2><CircleHelp size={18} /></header>
      <label className="helpSearchLabel" htmlFor="helpQuery">Search the VPSF guide</label>
      <div className="helpSearchBox">
        <Search size={18} />
        <input id="helpQuery" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type a question" autoComplete="off" />
      </div>
      {hasQuery ? (
        <section className="helpContent" aria-live="polite">
          <h3>Search Results</h3>
          {searching ? <p className="helpStatus">Searching...</p> : searchError ? <p className="helpStatus">Search is unavailable right now. Try again shortly.</p> : results.length ? (
            <>
              <article className="helpTopResult">
                <h4>{results[0].question || results[0].title}</h4>
                <GuideEntryBody entry={results[0]} />
                {Number.isInteger(results[0].screen) && <button type="button" className="helpAction" onClick={() => onNavigate(results[0].screen)}>Open {HELP_ACTION_LABELS[results[0].screen] || SCREEN_LABELS[results[0].screen]} <ArrowRight size={16} /></button>}
              </article>
              {results.slice(1).map((entry) => <HelpAnswer key={entry.id} entry={entry} onNavigate={onNavigate} />)}
            </>
          ) : <p className="helpStatus">No matching guide entries. Try a different phrase.</p>}
        </section>
      ) : guide ? (
        <>
          <section className="helpContent">
            <h3>Frequently Asked Questions</h3>
            {guide.faqs.map((entry) => <HelpAnswer key={entry.id} entry={entry} onNavigate={onNavigate} />)}
          </section>
          <button type="button" className="helpBrowseLink" onClick={() => onOpenGuide(guide)}>
            <BookOpen size={19} /><span>Browse the full guide</span><ChevronRight size={18} />
          </button>
        </>
      ) : guideError ? (
        <div className="helpUnavailable"><p>Help is unavailable right now.</p><button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button></div>
      ) : <p className="helpStatus">Loading guide...</p>}
      <BottomNav active="Help?" setScreen={setScreen} />
    </div>
  );
}

function FullGuideScreen({ guide, chapterIndex, setChapterIndex, onExit, onNavigate, setScreen }) {
  const topRef = useRef(null);
  const chapters = manualChapters(guide);
  const chapter = manualChapterAt(chapters, chapterIndex);
  const groups = chapters.reduce((grouped, entry) => {
    (grouped[entry.category] ||= []).push(entry);
    return grouped;
  }, {});

  useEffect(() => {
    topRef.current?.closest(".phoneShell")?.scrollTo(0, 0);
  }, [chapterIndex]);

  return (
    <div className="screen fullGuideScreen withNav" ref={topRef}>
      <header className="screenTop manualScreenTop">
        <h2>VPSF Field Guide</h2>
        <button type="button" onClick={onExit} aria-label="Close guide" title="Close guide"><X size={20} /></button>
      </header>
      {chapter ? (
        <>
          <button type="button" className="manualContentsButton" onClick={() => setChapterIndex(null)}><BookOpen size={16} /> Contents</button>
          <article className="manualArticle">
            <div className="manualArticleMeta"><span>{chapter.category}</span><span>{String(chapter.number).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span></div>
            <h3>{chapter.title}</h3>
            <GuideEntryBody entry={chapter} />
            {Number.isInteger(chapter.screen) && (
              <div className="manualRelated">
                <strong>Related screen</strong>
                <button type="button" onClick={() => onNavigate(chapter.screen)}>
                  {HELP_ACTION_LABELS[chapter.screen] || SCREEN_LABELS[chapter.screen]} <ArrowRight size={16} />
                </button>
              </div>
            )}
          </article>
          <nav className="manualPager" aria-label="Guide chapter navigation">
            <button type="button" onClick={() => setChapterIndex(chapterIndex - 1)} disabled={chapterIndex === 0}><ChevronLeft size={18} /> Previous</button>
            <button type="button" onClick={() => setChapterIndex(chapterIndex + 1)} disabled={chapterIndex === chapters.length - 1}>Next <ChevronRight size={18} /></button>
          </nav>
        </>
      ) : (
        <>
          <div className="manualContentsHeader"><h3>Contents</h3><span>{chapters.length} chapters</span></div>
          <p className="manualIntro">Property data, score interpretation, and improvement decisions.</p>
          <nav className="manualContents" aria-label="Guide chapters">
            {Object.entries(groups).map(([category, entries]) => (
              <section key={category}>
                <h4>{category}</h4>
                {entries.map((entry) => (
                  <button type="button" key={entry.id} onClick={() => setChapterIndex(entry.number - 1)}>
                    <span className="manualChapterNumber">{String(entry.number).padStart(2, "0")}</span>
                    <span>{entry.title}</span>
                    <ChevronRight size={17} />
                  </button>
                ))}
              </section>
            ))}
          </nav>
        </>
      )}
      <BottomNav active="Help?" setScreen={setScreen} />
    </div>
  );
}

function MenuScreen({ onNavigate, setScreen, tip }) {
  const groups = buildMenuGroups(PILLARS, demoRecommendationDetails);
  return (
    <div className="screen menuScreen withNav">
      <header className="screenTop"><h2>Menu</h2><Menu size={18} /></header>
      <div className="menuGroups">
        {groups.map((group) => {
          const Icon = MENU_ICONS[group.title];
          if (group.target) {
            return (
              <div className="menuGroup" key={group.title}>
                <button className="menuDirect" type="button" onClick={() => onNavigate(group.target)}>
                  <Icon size={20} /><span>{group.title}</span><ChevronRight className="menuChevron" size={18} />
                </button>
              </div>
            );
          }
          return (
            <details className="menuGroup" key={group.title}>
              <summary><Icon size={20} /><span>{group.title}</span><ChevronRight className="menuChevron" size={18} /></summary>
              <div className="menuItems">
                {group.items.map((item, index) => (
                  <React.Fragment key={item.id}>
                    {item.subsection && item.subsection !== group.items[index - 1]?.subsection && <h3>{item.subsection}</h3>}
                    <button type="button" onClick={() => onNavigate(item.target)} aria-label={item.subsection ? `${item.subsection}: ${item.label}` : item.label}>
                      <span>{item.label}</span><ChevronRight size={17} />
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </details>
          );
        })}
      </div>
      <EcoTipCard tip={tip} />
      <BottomNav active="Menu" setScreen={setScreen} />
    </div>
  );
}

function LabelScreen({ result, property, products, setScreen, streetAddress, certificationCatalog, compact }) {
  const info = classification(result.total);
  const [shareStatus, setShareStatus] = useState("");
  const shareReport = async () => {
    try {
      const text = reportText(result, property, PILLARS);
      if (navigator.share) await navigator.share({ title: "VPSF REPORT CARD", text });
      else {
        await navigator.clipboard.writeText(text);
        setShareStatus("Report copied to clipboard.");
      }
    } catch (error) {
      if (error.name !== "AbortError") setShareStatus("Sharing is unavailable. You can download the PDF instead.");
    }
  };
  return (
    <div className="screen labelScreen withNav">
      <header className="screenTop"><h2>VPSF REPORT CARD</h2><ClipboardList size={18} /></header>
      <ResultStreetAddress streetAddress={streetAddress} />
      <section className="homeLabel">
        <div className="labelTop"><ClipboardList size={22} /><strong>VPSF REPORT CARD</strong></div>
        <p className="reportProperty">{reportAddress(property)}</p>
        <div className="reportScoreSummary">
          <div className="labelScore" data-tone={info.tone}>
            <div className="reportTotal"><strong>{result.total}</strong><small>out of 1,000</small></div>
            <div><span>{info.label}</span><em>Model-based rating</em></div>
          </div>
          <div className="reportScorePercent" aria-label={`${Math.round(result.total / 10)}% of available VPSF points`}>
            <div><i style={{ width: `${Math.round(result.total / 10)}%` }} /></div>
            <strong>{Math.round(result.total / 10)}% of available VPSF points</strong>
          </div>
        </div>
        <h3>Pillar Scores</h3>
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          const value = result.scores[pillar.key];
          const pct = Math.round((value / pillar.max) * 100);
          return (
            <div className="labelPillar" key={pillar.key} data-tone={pillarTone(value, pillar.max)}>
              <Icon size={14} />
              <span>{pillar.short}</span>
              <div><i style={{ width: `${pct}%` }} /></div>
              <b>{gradeFor(value, pillar.max)}</b>
              <em>{value}/{pillar.max}</em>
            </div>
          );
        })}
        {compact ? <details className="reportDetails">
          <summary>About this report &amp; certifications</summary>
          <p className="reportLimitations">{REPORT_LIMITATIONS}</p>
          <CertificationFindings data={result.certificationEvidence} catalog={certificationCatalog?.data}/>
        </details> : <>
          <p className="reportLimitations">{REPORT_LIMITATIONS}</p>
          <CertificationFindings data={result.certificationEvidence} catalog={certificationCatalog?.data}/>
        </>}
        <div className="labelActions">
          <PrintOptions result={result} home={result.property ? {...property, demoScenario:"example"} : property} pillars={PILLARS} products={products}/>
          <button onClick={shareReport}><Share2 size={15} />Share Report</button>
        </div>
        {shareStatus && <p role="status">{shareStatus}</p>}
      </section>
      <BottomNav active="Menu" setScreen={setScreen} />
    </div>
  );
}

export default function App() {
  if (window.location.search.includes("admin=true")) {
    return <AdminDemo />;
  }

  const [screen, setScreenState] = useState(() => new URLSearchParams(window.location.hash.slice(1)).has("draft") ? 31 : 0);
  const archiveReturnScreenRef = useRef(0);
  const [viewMode, setViewModeState] = useState(() => calculatorViewModeFromSearch(window.location.search, window.localStorage));
  const [desktopSaveStatus, setDesktopSaveStatus] = useState("");
  const [desktopPillarProgress, setDesktopPillarProgress] = useState(createDesktopPillarProgress);
  const [menuVisit, setMenuVisit] = useState(-1);
  const menuReturnScreenRef = useRef(4);
  const menuDestinationScreenRef = useRef(null);
  const scoresReturnScreenRef = useRef(4);
  const scoresDestinationScreenRef = useRef(null);
  const helpReturnScreenRef = useRef(4);
  const helpDestinationScreenRef = useRef(null);
  const guideDestinationScreenRef = useRef(null);
  const [selectedPillar, setSelectedPillar] = useState("energy");
  const [manualGuide, setManualGuide] = useState(null);
  const [manualChapterIndex, setManualChapterIndex] = useState(null);
  const [activePillar, setActivePillar] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [browseAll, setBrowseAll] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(demoProducts[0]);
  const [selectedRecommendation, setSelectedRecommendation] = useState(demoRecommendationDetails[0]);
  const [selectedEducation, setSelectedEducation] = useState(educationByRecommendation[demoRecommendationDetails[0].id]);
  const [educationReturnScreen, setEducationReturnScreen] = useState(15);
  const [selectedKnowHowPillar, setSelectedKnowHowPillar] = useState("energy");
  const [knowHowReturnScreen, setKnowHowReturnScreen] = useState(5);
  const [selectedProperty, setSelectedProperty] = useState(demoProperties[0]);
  const [resultMode, setResultMode] = useState("manual");
  const [home, setHomeState] = useState(defaultHome);
  useEffect(() => {
    setDesktopPillarProgress(createDesktopPillarProgress());
  }, [home.address, home.city, home.state, home.zip]);
  const setViewMode = useCallback((mode) => {
    if (requestCalculatorViewMode(window, mode) === "opened") return;
    setViewModeState(mode === "desktop" ? "desktop" : "mobile");
  }, []);
  const permitCancelRef = useRef(null);
  const [permitLookupEpoch, setPermitLookupEpoch] = useState(0);
  const permitIdentity = home.analysisLevel ? JSON.stringify(permitRequest(home)) : 'null';
  useEffect(() => {
    if (permitIdentity === 'null') return undefined;
    const cancel = schedulePermitLookup(home, lookupPermitHistory, setHome);
    permitCancelRef.current = cancel;
    return cancel;
  }, [permitIdentity, permitLookupEpoch]);
  const startPermitLookup = (property) => {
    permitCancelRef.current?.();
    if (!property) {
      setHome(current => current.permitEvidence ? {...current, permitEvidence:null} : current);
      return;
    }
    // Restart even for a repeated scan of the same address. Never await permits.
    setPermitLookupEpoch(current => current + 1);
  };
  const [listingSource, setListingSource] = useState("mls");
  const listingReturnRef = useRef(1);
  const [customFields, setCustomFields] = useState([]);
  const [hasAssessedHome, setHasAssessedHome] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const [isScoring, setIsScoring] = useState(false);
  const [scoreError, setScoreError] = useState("");
  const [archiveError, setArchiveError] = useState("");
  const [scoreRequests] = useState(createScoreRequestSession);
  const lookupGeneration = useRef(0);
  const setScreen = useCallback(target => {
    if (target !== 0) lookupGeneration.current++;
    if (target !== 12 && scoreRequests.pending()) {
      scoreRequests.invalidate();
      setIsScoring(false);
    }
    setScreenState(target);
  }, [scoreRequests]);
  const setHome = useCallback(value => {
    const wasScoring = scoreRequests.pending();
    scoreRequests.invalidate();
    if (wasScoring) {
      setIsScoring(false);
      setScreenState(current => current === 12 ? 3 : current);
    }
    setHomeState(value);
  }, [scoreRequests]);
  useEffect(() => () => scoreRequests.invalidate(), [scoreRequests]);
  const [products, setProducts] = useState([]);
  const sessionId = useMemo(() => getOrCreateSessionId(), []);
  const [queryId, setQueryId] = useState(null);
  const queryIdRef = useRef(null);
  const previousArchivedHomeRef = useRef(defaultHome);
  const demoResult = useMemo(() => resultFromDemoProperty(selectedProperty), [selectedProperty]);
  const result = resultForCurrentAssessment(resultMode, demoResult, apiResult);
  const certificationPreview = useCertificationPreview(home);
  const certificationCatalog = useCertificationCatalog();
  const effectiveHome = useMemo(
    () => presentationInput(presentationInput(home, certificationPreview.data), apiResult),
    [home, certificationPreview.data, apiResult],
  );
  const propertyAddress = assessedHomeAddress({ resultMode, selectedProperty, home, hasAssessedHome });
  const streetAddress = assessedHomeStreetAddress({ resultMode, selectedProperty, home, hasAssessedHome });
  const adviceHome = resultMode === "demo" ? demoAdviceHome(selectedProperty) : effectiveHome;
  const advice = useHomeAdvice(adviceHome, resultMode === "demo" ? undefined : result?.modelVersion, Boolean(result));
  const recommendedProducts = joinAdviceProducts(products, advice.data);
  const ecoTip = useEcoTip(menuVisit, home.climateZone);
  const pillarAboutReturnRef = useRef(null);
  const navigateFromUI = (target) => {
    if (target === 31 && screen !== 31) archiveReturnScreenRef.current = screen;
    if (target === 26) pillarAboutReturnRef.current = screen === 10 ? 10 : null;
    if (target === 16) { setBrowseAll(false); setActivePillar(selectedRecommendation.pillar); setActiveCategory(null); }
    if (target === 28) { setActiveCategory(null); setActivePillar(null); }
    if (target === 7 && ![28, 13].includes(screen)) setActiveCategory(null);
    if (target === 23) {
      if (screen !== 23) {
        menuReturnScreenRef.current = screen;
        menuDestinationScreenRef.current = null;
      }
      if (screen !== 23) setMenuVisit(nextMenuVisit);
    }
    if (target === 24) {
      if (screen !== 24) scoresReturnScreenRef.current = screen;
      scoresDestinationScreenRef.current = null;
      menuDestinationScreenRef.current = null;
      helpDestinationScreenRef.current = null;
    }
    if (target === 25) {
      if (screen !== 25) helpReturnScreenRef.current = screen;
      helpDestinationScreenRef.current = null;
      menuDestinationScreenRef.current = null;
      scoresDestinationScreenRef.current = null;
    }
    setScreen(target);
  };
  const update = (key, value, {photoReview = false} = {}) => {
    if (["address", "city", "state", "zip"].includes(key) && home[key] !== value) permitCancelRef.current?.();
    setApiResult(null);
    setScoreError("");
    setHome((current) => {
      const locationChanged = ["address", "city", "state", "zip"].includes(key) && current[key] !== value;
      return {
        ...(photoReview ? applyReviewedPhotoValue(current,key,value) : {...confirmedEdit(current, key, value),...heatingSelectionPatch(current, key, value)}),
        ...(locationChanged ? {
          latitude: null, longitude: null, wildfire: null,
          sourceNote: "Location changed. Previous location risk is no longer used; verify the updated address before scoring."
        } : {})
      };
    });
  };
  const handleCaptureApply = (facts, photoReview, preserveExisting = false, evidenceSource) => {
    if (["address", "city", "state", "zip"].some(key => facts[key] && facts[key] !== home[key])) permitCancelRef.current?.();
    setApiResult(null); setScoreError(""); setHasAssessedHome(false);
    setQueryId(null); queryIdRef.current = null;
    setHome(current => {
      const next=applyAnalysisEvidence(current,facts,photoReview,{fresh:!preserveExisting && (current === defaultHome || !!current.demoScenario)});
      if(evidenceSource === "documents") for(const key of Object.keys(facts)) if(next[key] === facts[key] && !photoReview?.editedFields?.includes(key)) next.provenance[key]={origin:"imported",source:"Reviewed document extraction",date:new Date().toISOString()};
      return next;
    });
  };
  const updateExtra = (key, value) => update("extraInputs", { ...(home.extraInputs || {}), [key]: value });

  useEffect(() => {
    getScoringFormFields().then(setCustomFields).catch(() => setCustomFields([]));
  }, []);

  useEffect(() => {
    queryIdRef.current = queryId;
  }, [queryId]);

  const handleQueryStarted = async (property, source, isCurrent = () => true) => {
    if (!isCurrent()) return;
    if (property.demoScenario) {
      setQueryId(null);
      queryIdRef.current = null;
      previousArchivedHomeRef.current = property;
      setApiResult(null);
      return;
    }
    setHasAssessedHome(true);
    setApiResult(null);
    setScoreError("");
    const record = await trackPropertyQuery({
      sessionId,
      address: property.address,
      city: property.city,
      state: property.state,
      zip: property.zip,
      source,
      snapshot: property
    });
    if (!isCurrent()) return;
    if (record?.id) {
      setQueryId(record.id);
      queryIdRef.current = record.id;
      const archivedProperty = prepareAnalysisHome(property.analysisLevel === "broad" ? property : mergeSavedPropertySnapshot(property, record.latestSnapshot), property.analysisLevel);
      setHome(current => mergeArchivedPermitEvidence(current, archivedProperty, property));
      previousArchivedHomeRef.current = archivedProperty;
    }
  };

  const handleGenerateScore = async () => {
    setHasAssessedHome(true);
    setResultMode("manual");
    setScreen(12);
    setIsScoring(true);
    setApiResult(null);
    setScoreError("");
    await scoreRequests.run({
      input:home,
      request:scoreProperty,
      minimumDelay:3200,
      onSuccess:(score, snapshot) => {
        setApiResult(score);
        try { saveEvaluation(snapshot, score); setArchiveError(""); }
        catch (error) { setArchiveError(`Score generated, but the browser archive could not be saved: ${error.message}`); }
        if (queryId) trackProgress({
          sessionId, queryId, screen:4, screenLabel:SCREEN_LABELS[4], snapshot,
          vpsfScore:score.total, scoreLabel:score.label, scoreRunId:score.scoreRunId
        }).catch(error => console.warn("Score progress tracking unavailable.", error));
      },
      onError:() => setScoreError("We couldn't generate a score right now. Please try again; your home details are still here."),
      onFinish:succeeded => {
        setIsScoring(false);
        setScreen(succeeded ? 4 : 3);
      }
    });
  };

  const inquiryHome = inquiryHomeFor({resultMode, selectedProperty, hasAssessedHome, home});
  const handleSubmitLead = async (lead) => {
    await submitLead(leadForHome(lead, inquiryHome, result, selectedProduct));
    if (queryId && !home.demoScenario) {
      await trackProgress({
        sessionId,
        queryId,
        screen,
        screenLabel: SCREEN_LABELS[screen] || "Product Lead",
        snapshot: home,
        leadName: lead.name,
        leadEmail: lead.email,
        leadProductId: lead.productId,
        leadAction: lead.action
      }).catch(() => {});
    }
  };

  const handleProductClick = async (product, context) => {
    if (home.demoScenario || !queryId) return;
    await trackProductClick({
      sessionId,
      queryId,
      productId: product.id,
      productName: product.name || `${product.brand || ""} ${product.product || ""}`.trim(),
      pillar: product.pillar || "",
      context
    });
  };

  useEffect(() => {
    if (home.demoScenario) {previousArchivedHomeRef.current=home;return;}
    const timer = window.setTimeout(async () => {
      const previousHome = previousArchivedHomeRef.current;
      const detailChanges = Object.keys(home)
        .filter((key) => previousHome[key] !== home[key])
        .map((key) => ({
          field: key,
          previousValue: previousHome[key] ?? "",
          newValue: home[key] ?? ""
        }));

      let activeQueryId = queryIdRef.current;
      if (!activeQueryId && detailChanges.length) {
        const record = await trackPropertyQuery({
          sessionId,
          address: home.address,
          city: home.city,
          state: home.state,
          zip: home.zip,
          source: "manual_entry",
          snapshot: home
        });
        if (record?.id) {
          activeQueryId = record.id;
          queryIdRef.current = record.id;
          setQueryId(record.id);
        }
      }

      if (!activeQueryId) {
        previousArchivedHomeRef.current = home;
        return;
      }

      await trackProgress({
        sessionId,
        queryId: activeQueryId,
        screen,
        screenLabel: SCREEN_LABELS[screen] || "Unknown",
        snapshot: home,
        detailChanges
      });
      previousArchivedHomeRef.current = home;
    }, 700);

    return () => window.clearTimeout(timer);
  }, [home, screen, sessionId]);

  useEffect(() => {
    let isMounted = true;
    getProductRecommendations()
      .then((apiProducts) => {
        if (!isMounted) return;
        setProducts(apiProducts.map((product) => ({
          ...product,
          image: product.image || productPhotos[product.id]?.image || demoProducts.find(item => item.id === product.id)?.image,
          imageAlt: product.image ? product.name : productPhotos[product.id]?.imageAlt || product.name,
          imageCredit: product.imageCredit || (product.image ? null : productPhotos[product.id]?.imageCredit)
        })));
      })
      .catch(() => {
        if (isMounted) setProducts([]);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleBack = () => {
    if (screen === 31) {setScreen(archiveReturnScreenRef.current); return;}
    if (screen === 26 && pillarAboutReturnRef.current !== null) {setScreen(pillarAboutReturnRef.current);pillarAboutReturnRef.current=null;return;}
    if (screen === 30) { setScreen(1); return; }
    if (screen === 14) { setScreen(2); return; }
    if (screen === 3 && home.analysisLevel && home.analysisLevel !== "broad") { setScreen(14); return; }
    if (screen === 29 || screen === 1 || (screen === 3 && home.analysisLevel === "broad")) { setScreen(screen === 1 && home.analysisLevel === "inclusive" ? 29 : 0); return; }
    if (screen === 11) { setScreen(listingReturnRef.current); return; }
    if (screen === 27) {
      setScreen(25);
      return;
    }
    if (screen === guideDestinationScreenRef.current) {
      guideDestinationScreenRef.current = null;
      setScreen(27);
      return;
    }
    if (screen === 23) {
      setScreen(menuReturnScreenRef.current);
      return;
    }
    if (screen === 24) {
      if (scoresReturnScreenRef.current === 23) setMenuVisit(nextMenuVisit);
      setScreen(scoresReturnScreenRef.current);
      return;
    }
    if (screen === 25) {
      if (helpReturnScreenRef.current === 23) setMenuVisit(nextMenuVisit);
      setScreen(helpReturnScreenRef.current);
      return;
    }
    if (screen === scoresDestinationScreenRef.current) {
      scoresDestinationScreenRef.current = null;
      setScreen(24);
      return;
    }
    if (screen === helpDestinationScreenRef.current) {
      helpDestinationScreenRef.current = null;
      setScreen(25);
      return;
    }
    if (screen === menuDestinationScreenRef.current) {
      menuDestinationScreenRef.current = null;
      setMenuVisit(nextMenuVisit);
      setScreen(23);
      return;
    }
    if (screen === 22) {
      setScreen(knowHowReturnScreen);
      return;
    }
    if (screen === 21) {
      setScreen(educationReturnScreen);
      return;
    }
    if (screen === 20) {
      setScreen(16);
      return;
    }
    if (screen === 16) {
      setScreen(6);
      return;
    }
    if (screen === 13) {
      setScreen(7);
      return;
    }
    if (screen === 28) {
      setScreen(7);
      return;
    }
    if (screen === 7 && activeCategory) {
      setActiveCategory(null);
      setScreen(28);
      return;
    }
    if (screen === 12 && resultMode !== "demo") {
      setScreen(3);
      return;
    }
    setScreen(Math.max(0, screen - 1));
  };

  const handleMenuNavigate = (target) => {
    menuDestinationScreenRef.current = [0, 11].includes(target.screen) ? null : target.screen;
    if (target.pillar) {
      if (target.screen === 22) {
        setSelectedKnowHowPillar(target.pillar);
        setKnowHowReturnScreen(23);
      } else {
        setSelectedPillar(target.pillar);
      }
    }
    if (target.recommendationId) {
      const recommendation = demoRecommendationDetails.find(({ id }) => id === target.recommendationId);
      if (!recommendation) return;
      setSelectedRecommendation(recommendation);
      openEducationForRecommendation(recommendation, navigateFromUI, setSelectedEducation, setEducationReturnScreen, 23);
      return;
    }
    if ([6, 7].includes(target.screen)) setActivePillar(null);
    navigateFromUI(target.screen);
  };

  const openPillarArchive = (pillarKey) => {
    setSelectedKnowHowPillar(pillarKey);
    setKnowHowReturnScreen(26);
    navigateFromUI(22);
  };

  const handleScoresNavigate = (target) => {
    scoresDestinationScreenRef.current = target;
    if ([6, 7].includes(target)) setActivePillar(null);
    navigateFromUI(target);
  };

  const handleHelpNavigate = (target) => {
    helpDestinationScreenRef.current = target;
    if ([6, 7].includes(target)) setActivePillar(null);
    navigateFromUI(target);
  };

  const openFullGuide = (guide) => {
    setManualGuide(guide);
    setManualChapterIndex(null);
    guideDestinationScreenRef.current = null;
    setScreen(27);
  };

  const resumeArchivedDraft = draft=>{startPermitLookup(draft);setHome(draft);setApiResult(null);setQueryId(null);queryIdRef.current=null;setHasAssessedHome(false);setResultMode("manual");setScreen(draft.analysisLevel === "inclusive" ? 29 : 1);};

  const openArchivedEvaluation = (entry, edit) => {
    permitCancelRef.current?.();
    setHome(entry.home);
    previousArchivedHomeRef.current = entry.home;
    setQueryId(null); queryIdRef.current = null;
    setSelectedProperty(null);
    setResultMode("manual");
    setApiResult(edit ? null : entry.result);
    setHasAssessedHome(!edit);
    setScoreError("");
    setActivePillar(null); setActiveCategory(null);
    scoresDestinationScreenRef.current = edit ? 1 : 4;
    setScreen(edit ? 1 : 4);
  };

  const exitFullGuide = () => {
    guideDestinationScreenRef.current = null;
    setScreen(25);
  };

  const handleGuideNavigate = (target) => {
    guideDestinationScreenRef.current = target;
    navigateFromUI(target);
  };

  const handleDesktopSaveDraft = async () => {
    try {
      setDesktopSaveStatus("Saving…");
      const saved = await saveDraftEverywhere(home);
      setDesktopSaveStatus(saved.message);
      window.dispatchEvent(new Event("vpsf-analysis-draft-changed"));
    } catch (error) {
      setDesktopSaveStatus(error?.message || "This draft could not be saved.");
    }
  };

  const handleDesktopPillarNext = () => {
    const next = advanceDesktopPillar(desktopPillarProgress);
    setDesktopPillarProgress(next);
    if (next.finished) setScreen(desktopPillarDestination(next));
  };
  const auditAddress = [home.address, home.city, home.state, home.zip].filter(Boolean).join(", ");
  const desktopPropertyImage = resultMode === "demo"
    ? (selectedProperty?.image || demoOrlandoHome)
    : home.exteriorPhoto || home.photo || (isPresentationAddress(auditAddress) ? demoCaliforniaExterior : null);
  const certificationRailEvidence = result?.certificationEvidence || certificationPreview?.data;
  const hasCertificationRailEvidence = !!(
    certificationRailEvidence?.derivedFeatures?.length ||
    certificationRailEvidence?.recognitions?.length ||
    certificationRailEvidence?.conflicts?.length
  );

  return (
    <main className="app" data-theme={themeFromSearch(window.location.search)} data-view-mode={viewMode}>
      <CalculatorChrome
        viewMode={viewMode}
        screen={screen}
        setScreen={navigateFromUI}
        onBack={handleBack}
        onViewMode={setViewMode}
        home={home}
        propertyImage={desktopPropertyImage}
        result={result}
        onSaveDraft={handleDesktopSaveDraft}
        saveStatus={desktopSaveStatus}
        activeDesktopPillar={desktopPillarProgress.active}
        completedDesktopPillars={desktopPillarProgress.completed}
        onDesktopPillarSelect={pillar => {
          setDesktopPillarProgress(current => selectDesktopPillar(current, pillar));
          navigateFromUI(29);
        }}
        documentTools={viewMode === "desktop" && screen === 29 ? <div className="desktopDocumentTools">
          <AnalysisEvidence home={home} onApply={(facts,review,source)=>handleCaptureApply(facts,review,true,source)} onListingSelect={source=>{listingReturnRef.current=29;setListingSource(source);navigateFromUI(11);}}/>
          {desktopPillarProgress.active === "resilience" && <RegionalWildfireEvidence home={home}/>}
          <CompletenessSummary home={home}/>
        </div> : null}
        sidebarTools={viewMode === "desktop" && (screen === 3 || (screen === 4 && home.analysisLevel !== "broad")) ? <CompletenessSummary home={home} expanded={home.analysisLevel === "inclusive"}/> : null}
        propertyRailTools={viewMode === "desktop" && hasCertificationRailEvidence ? <CertificationFindings data={certificationRailEvidence} catalog={certificationCatalog?.data}/> : null}
      >
        {archiveError && screen === 4 && <p className="sourceNote" role="alert">{archiveError} Your current score is still available.</p>}
        {(() => {
          const showAnalysisContext = home.analysisLevel && [1,2,3,4,5,6,9,10,12,14,17,18,19,29,30].includes(screen) && ![4,9].includes(screen) && !(viewMode === "desktop" && [3,29].includes(screen));
          const showAnalysisAddress = ![12].includes(screen) && (screen !== 4 || viewMode !== "desktop");
          return showAnalysisContext && showAnalysisAddress ? <AnalysisContextLine home={home}/> : null;
        })()}
        {screen === 0 && <StartScreen certificationCatalog={certificationCatalog} lookupGeneration={lookupGeneration} onPermitLookup={startPermitLookup} initialAddress={presentationAddress} setScreen={navigateFromUI} setSelectedProperty={setSelectedProperty} setResultMode={setResultMode} setHome={setHome} onQueryStarted={handleQueryStarted} onCaptureApply={handleCaptureApply} onListingSelect={source=>{listingReturnRef.current=1;setListingSource(source); navigateFromUI(11);}} />}
        {screen === 1 && <PropertyDetails certificationCatalog={certificationCatalog} home={home} certificationPreview={certificationPreview} update={update} setScreen={navigateFromUI} onEvidence={(facts,review,source)=>handleCaptureApply(facts,review,true,source)} onConfirmPermit={permitNumber=>setHome(current=>confirmPermitWork(current,permitNumber))} onListingSelect={source=>{listingReturnRef.current=1;setListingSource(source); navigateFromUI(11);}} />}
        {screen === 2 && <HomeSpecs home={home} update={update} setScreen={navigateFromUI} customFields={customFields} updateExtra={updateExtra} />}
        {screen === 29 && (viewMode === "desktop"
          ? <DesktopPillarWizard home={effectiveHome} update={update} Field={Field} options={depthOptions} activePillar={desktopPillarProgress.active} completed={desktopPillarProgress.completed} onNext={handleDesktopPillarNext}/>
          : <InclusiveEvidence home={effectiveHome} update={update} Field={Field} options={depthOptions} onEvidence={(facts,review,source)=>handleCaptureApply(facts,review,true,source)} onListingSelect={source=>{listingReturnRef.current=29;setListingSource(source);navigateFromUI(11);}} onContinue={()=>setScreen(1)}/>)}
        {screen === 3 && home.analysisLevel === "broad" && <BroadReview home={effectiveHome} onSubmit={handleGenerateScore} onBack={()=>setScreen(0)} busy={isScoring} error={scoreError}/>}
        {screen === 3 && home.analysisLevel !== "broad" && (
          <ReviewScreen
            certificationCatalog={certificationCatalog}
            certificationPreview={certificationPreview}
            home={home}
            setScreen={navigateFromUI}
            onGenerateScore={resultMode === "demo" ? () => setScreen(12) : handleGenerateScore}
            isScoring={isScoring}
            scoreError={scoreError}
            showCompleteness={viewMode !== "desktop"}
            showDraft={viewMode !== "desktop"}
          />
        )}
        {requiresAssessmentScore(screen) && !result && <ScoreUnavailable setScreen={navigateFromUI} />}
        {screen === 4 && result && <Dashboard products={recommendedProducts} advice={advice} certificationCatalog={certificationCatalog} home={effectiveHome} result={result} setScreen={navigateFromUI} setSelectedPillar={setSelectedPillar} streetAddress={streetAddress} showCompleteness={viewMode !== "desktop"} />}
        {screen === 5 && result && <PillarBreakdown result={result} advice={advice} setActivePillar={setActivePillar} setScreen={navigateFromUI} setSelectedKnowHowPillar={setSelectedKnowHowPillar} setKnowHowReturnScreen={setKnowHowReturnScreen} streetAddress={streetAddress} />}
        {screen === 6 && result && <Recommendations result={result} onProductOptions={rec => {setSelectedRecommendation(rec); setBrowseAll(false); setActivePillar(rec.pillar); navigateFromUI(7); setActiveCategory(recommendationCategory(rec));}} advice={advice} setScreen={navigateFromUI} setSelectedRecommendation={setSelectedRecommendation} setSelectedEducation={setSelectedEducation} setEducationReturnScreen={setEducationReturnScreen} activePillar={activePillar} setActivePillar={setActivePillar} streetAddress={streetAddress} catalogProducts={products} setSelectedProduct={setSelectedProduct} onProductClick={handleProductClick} />}
        {screen === 7 && <Products isDemo={!!home.demoScenario} browseAll={browseAll || !propertyAddress} setBrowseAll={setBrowseAll} products={products} recommendedProducts={recommendedProducts} advice={advice} setScreen={navigateFromUI} setSelectedProduct={setSelectedProduct} activePillar={activePillar} setActivePillar={setActivePillar} activeCategory={activeCategory} setActiveCategory={setActiveCategory} onProductClick={handleProductClick} propertyAddress={propertyAddress} />}
        {screen === 8 && <MarketingStudio selectedProperty={resultMode === "demo" ? selectedProperty : { ...home, name: home.address, address: propertyAddress || home.address, assessed: true }} setScreen={navigateFromUI} />}
        {screen === 9 && result && <LabelScreen compact={viewMode === "mobile"} certificationCatalog={certificationCatalog} result={result} property={resultMode === "demo" ? result.property : effectiveHome} products={recommendedProducts} setScreen={navigateFromUI} streetAddress={streetAddress} />}
        {screen === 10 && result && <PillarDetailScreen result={result} selectedPillar={selectedPillar} setScreen={navigateFromUI} setActivePillar={setActivePillar} home={effectiveHome} resultMode={resultMode} />}
        {screen === 11 && <ListingImport key={listingSource} source={listingSource} onApply={facts=>{const parsed = parseAddressParts(facts.address || ""); handleCaptureApply({...parsed,...facts,address:parsed.address || facts.address}, undefined, true); setSelectedProperty(null); setResultMode("manual"); navigateFromUI(listingReturnRef.current);}} />}
        {screen === 12 && <DemoAnalyzingScreen setScreen={navigateFromUI} autoAdvance={resultMode === "demo"} />}
        {screen === 13 && <ProductDetail isDemo={!!home.demoScenario} home={inquiryHome} product={selectedProduct} setScreen={navigateFromUI} onSubmitLead={handleSubmitLead} />}
        {screen === 14 && <HomeSpecsMore home={home} update={update} setScreen={navigateFromUI} customFields={customFields} updateExtra={updateExtra} />}
        {screen === 15 && <RecommendationDetail recommendation={selectedRecommendation} setScreen={navigateFromUI} setSelectedEducation={setSelectedEducation} setEducationReturnScreen={setEducationReturnScreen} />}
        {screen === 16 && <Products isDemo={!!home.demoScenario} browseAll={browseAll || !propertyAddress} setBrowseAll={setBrowseAll} products={products} recommendedProducts={recommendedProducts} advice={advice} setScreen={navigateFromUI} setSelectedProduct={setSelectedProduct} activePillar={activePillar} setActivePillar={setActivePillar} activeCategory={activeCategory} setActiveCategory={setActiveCategory} onProductClick={handleProductClick} propertyAddress={streetAddress} />}
        {screen === 17 && result && <PathTo700Screen result={result} setScreen={navigateFromUI} streetAddress={streetAddress} />}
        {screen === 18 && result && <FutureCostExposureScreen home={resultMode === "demo" ? selectedProperty : effectiveHome} setScreen={navigateFromUI} streetAddress={streetAddress} />}
        {screen === 19 && result && <CompetingHomeComparisonScreen result={result} setScreen={navigateFromUI} streetAddress={streetAddress} />}

        {screen === 21 && <EducationDetail education={selectedEducation} setScreen={navigateFromUI} returnScreen={educationReturnScreen} />}
        {screen === 22 && <KnowHowArchiveScreen key={selectedKnowHowPillar} pillarKey={selectedKnowHowPillar} setScreen={navigateFromUI} returnScreen={knowHowReturnScreen} />}
        {screen === 23 && <MenuScreen key={menuVisit} onNavigate={handleMenuNavigate} setScreen={navigateFromUI} tip={ecoTip} />}
        {screen === 31 && <EvaluationArchive onOpen={openArchivedEvaluation} onResume={resumeArchivedDraft} onBack={()=>setScreen(archiveReturnScreenRef.current)} backLabel={archiveReturnScreenRef.current === 0 ? "Back to address search" : archiveReturnScreenRef.current === 24 ? "Back to My Scores" : "Back"} />}
        {screen === 24 && <MyScoresScreen archiveError={archiveError} onNavigate={handleScoresNavigate} setScreen={navigateFromUI} />}
        {screen === 25 && <HelpScreen onNavigate={handleHelpNavigate} onOpenGuide={openFullGuide} setScreen={navigateFromUI} />}
        {screen === 26 && <PillarDefinitionScreen selectedPillar={selectedPillar} setScreen={navigateFromUI} onOpenArchive={openPillarArchive} />}
        {screen === 27 && <FullGuideScreen guide={manualGuide} chapterIndex={manualChapterIndex} setChapterIndex={setManualChapterIndex} onExit={exitFullGuide} onNavigate={handleGuideNavigate} setScreen={navigateFromUI} />}
        {screen === 28 && <ProductCategories products={products} setScreen={navigateFromUI} onChoose={category => { setBrowseAll(true); setActiveCategory(category); setActivePillar(null); navigateFromUI(7); }} />}
      </CalculatorChrome>

      <style>{`
        :root {
          --navy: #071a2c;
          --navy-2: #0d2943;
          --blue: #126fd2;
          --bright-blue: #29aef5;
          --green: #2f9b4d;
          --green-2: #5fc16f;
          --gold: #f2a51a;
          --red: #e44f46;
          --ink: #0a2340;
          --muted: #65758a;
          --line: #dfe6ee;
          --soft: #f6f8fb;
          --card: #ffffff;
          --body-muted: #52657a;
          --body-copy: #40556c;
          --surface-tint: #f7fbff;
          --surface-tint-2: #fbfdff;
          --accent-line: #cfe0f1;
          --accent-line-soft: #d9e7f3;
          --back-color: #0a7faa;
          --icon-ink: #42627e;
          --surface-selected: #e9f4fe;
          --selection-tint: #eef7ff;
        }

        .app[data-theme="greenpro"] {
          --navy: #244449;
          --navy-2: #315b5a;
          --blue: #315b5a;
          --bright-blue: #3d8177;
          --green: #18843e;
          --green-2: #3e9d5a;
          --gold: #ab762d;
          --ink: #263d3e;
          --muted: #526763;
          --line: #d3d9cf;
          --soft: #f4f5ee;
          --card: #fffefa;
          --body-muted: #536760;
          --body-copy: #485d57;
          --surface-tint: #f4f7f1;
          --surface-tint-2: #fafbf7;
          --accent-line: #cad8ce;
          --accent-line-soft: #dce5db;
          --back-color: #315b5a;
          --icon-ink: #476963;
          --surface-selected: #e6f0e6;
          --selection-tint: #eaf3ea;
          background: transparent;
        }

        .app[data-theme="greenpro"] .bannerWrap img {
          filter: hue-rotate(-34deg) saturate(.8);
        }

        .app[data-theme="greenpro"] .primaryButton {
          box-shadow: 0 10px 22px rgba(36, 68, 73, .18);
        }

        .app[data-theme="brand"] {
          --navy: #202938;
          --navy-2: #324655;
          --blue: #187386;
          --bright-blue: #2fb2b0;
          --green: #007359;
          --green-2: #00cb93;
          --gold: #a14937;
          --red: #b13f33;
          --ink: #202938;
          --muted: #536773;
          --line: #dce7e8;
          --soft: #f4f8f7;
          --card: #ffffff;
          --body-muted: #536773;
          --body-copy: #3e5661;
          --surface-tint: #f0f8f8;
          --surface-tint-2: #f9fbfb;
          --accent-line: #c4dde1;
          --accent-line-soft: #dcebed;
          --back-color: #187386;
          --icon-ink: #187386;
          --surface-selected: #e8f4f3;
          --selection-tint: #eaf7f5;
          background: transparent;
          font-family: "Source Sans 3 Variable", "Segoe UI", Arial, sans-serif;
        }

        .app[data-theme="brand"] :where(.phoneShell) {
          border-color: #187386;
          box-shadow: none;
        }

        .app[data-theme="brand"] :where(.bannerWrap) {
          background: #ffffff;
          border-bottom: 1px solid var(--line);
          padding: 3px 20px;
        }

        .app[data-theme="brand"] .bannerWrap img {
          object-fit: contain;
        }

        .app[data-theme="brand"] .primaryButton {
          box-shadow: 0 9px 24px rgba(24, 115, 134, .16);
        }

        * { box-sizing: border-box; }
        html, body, #root { background: transparent; }
        body { margin: 0; }
        button, input, select { font: inherit; }
        button { cursor: pointer; }

        .app {
          height: 100vh;
          height: 100dvh;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 28px;
          background: transparent;
          color: var(--ink);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
        }
        .mobileDesktopSwitch {
          flex: 0 0 auto;
          align-self: stretch;
          min-height: 30px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border: 0;
          border-bottom: 1px solid var(--line);
          background: #f7fbfc;
          color: var(--blue);
          padding: 4px 12px;
          font-size: 11px;
          font-weight: 850;
        }
        .mobileDesktopSwitch:hover { background: #eef7f8; }
        .mobileDesktopSwitch:focus-visible { outline: 2px solid var(--blue); outline-offset: -3px; }

        .phoneShell {
          width: 390px;
          height: min(820px, calc(100dvh - 56px));
          display: flex;
          flex-direction: column;
          overflow: hidden;
          overscroll-behavior: contain;
          background: var(--card);
          border: 3pt solid var(--blue);
          border-radius: 28px;
          box-shadow: none;
          position: relative;
          scrollbar-width: thin;
        }

        .bannerWrap {
          width: 100%;
          height: 72px;
          flex: 0 0 72px;
          position: relative;
          background: var(--navy);
          overflow: hidden;
          border-radius: 28px 28px 0 0;
        }
        .bannerWrap img {
          width: 100%;
          height: calc(100% - 15px);
          display: block;
          object-fit: cover;
          object-position: center;
        }
        .brandCredit {
          display: block;
          height: 15px;
          line-height: 15px;
          color: #ffffff;
          text-align: center;
          font-size: 11.7px;
          font-weight: 600;
          letter-spacing: 0;
          white-space: nowrap;
        }
        .app[data-theme="brand"] .brandCredit { color: var(--blue); }

        .screen {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-width: thin;
          padding: 26px 22px 88px;
        }
        .phoneShell:has(.backButton) .screen {
          padding-top: 34px;
        }

        .entryNavShell { display: flex; flex-direction: column; overflow: hidden; }
        .entryNavShell .bannerWrap { flex: 0 0 72px; }
        .entryNavShell > .screen { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding-bottom: 24px; scrollbar-width: thin; }
        .entryNavShell > .bottomNav { position: static; flex: 0 0 62px; width: 100%; margin: 0; }
        .entryNavShell .stickyButton { position: static; }

        .withNav { display: flex; flex-direction: column; padding-bottom: 82px; }
        .withNav > .bottomNav { margin-top: auto; }

        .menuGroups { display: grid; gap: 2px; margin-top: 14px; }
        .menuGroup { border-top: 1px solid var(--line); }
        .menuGroup:last-child { border-bottom: 1px solid var(--line); }
        .menuGroup summary, .menuDirect { display: flex; align-items: center; gap: 12px; min-height: 58px; list-style: none; color: var(--ink); font-size: 17px; font-weight: 800; line-height: 1.2; cursor: pointer; }
        .menuDirect { width: 100%; padding: 0; border: 0; background: transparent; text-align: left; }
        .menuGroup summary span, .menuDirect span { flex: 1; min-width: 0; }
        .menuGroup summary::-webkit-details-marker { display: none; }
        .menuGroup summary > svg:first-child, .menuDirect > svg:first-child { flex: 0 0 auto; color: var(--blue); }
        .menuGroup .menuChevron { margin-left: auto; color: var(--muted); transition: transform .2s ease; }
        .menuDirect .menuChevron { flex: 0 0 auto; margin-left: auto; color: var(--muted); }
        .menuGroup[open] .menuChevron { transform: rotate(90deg); }
        .menuItems { margin: 0 0 10px 10px; padding-left: 22px; border-left: 1px solid var(--line); }
        .menuItems h3 { margin: 20px 0 6px; color: var(--muted); font-size: 11px; font-weight: 800; text-transform: uppercase; }
        .menuItems button { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 48px; padding: 11px 0; border: 0; border-bottom: 1px solid var(--line); background: transparent; color: var(--ink); text-align: left; font-size: 14px; font-weight: 550; line-height: 1.35; }
        .menuItems button span { min-width: 0; }
        .menuItems button svg { flex: 0 0 auto; color: var(--blue); }
        .menuItems button:hover { color: var(--blue); }
        .menuGroup summary:focus-visible, .menuDirect:focus-visible, .menuItems button:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
        .scoreLinks { margin-top: 20px; border-top: 1px solid var(--line); }
        .scoreLinks button { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 57px; padding: 12px 2px; border: 0; border-bottom: 1px solid var(--line); background: transparent; color: var(--ink); text-align: left; font-size: 15px; font-weight: 700; line-height: 1.3; }
        .scoreLinks button svg { flex: 0 0 auto; color: var(--blue); }
        .scoreLinks button:hover { color: var(--blue); }
        .scoreLinks button:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
        .assessedAddress { margin: 7px 0 0; color: var(--body-muted); text-align: center; font-size: 13px; line-height: 1.4; overflow-wrap: anywhere; }
        .assessedAddress strong { color: var(--ink); font-weight: 700; }
        .resultStreetAddress { margin: 5px 0 16px; color: var(--body-muted); text-align: center; font-size: 12px; line-height: 1.4; overflow-wrap: anywhere; }
        .helpSearchLabel { display: block; margin: 22px 0 8px; color: var(--ink); font-size: 13px; font-weight: 800; }
        .helpSearchBox { display: flex; align-items: center; gap: 9px; min-height: 48px; padding: 0 12px; border: 1px solid var(--line); border-radius: 8px; background: #fff; color: var(--blue); }
        .helpSearchBox:focus-within { border-color: var(--blue); outline: 2px solid var(--blue); outline-offset: 1px; }
        .helpSearchBox input { width: 100%; min-width: 0; height: 46px; border: 0; outline: 0; background: transparent; color: var(--ink); font: inherit; font-size: 14px; }
        .helpContent { margin-top: 25px; }
        .helpContent h3, .helpBrowse h3 { margin: 0 0 11px; color: var(--ink); font-size: 16px; line-height: 1.3; }
        .helpEntry { border-top: 1px solid var(--line); }
        .helpEntry:last-child { border-bottom: 1px solid var(--line); }
        .helpEntry summary, .helpBrowse > summary { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 57px; list-style: none; cursor: pointer; color: var(--ink); font-size: 14px; font-weight: 750; line-height: 1.35; }
        .helpEntry summary::-webkit-details-marker, .helpBrowse > summary::-webkit-details-marker { display: none; }
        .helpEntry summary svg, .helpBrowse > summary svg { flex: 0 0 auto; color: var(--blue); transition: transform .2s ease; }
        .helpEntry[open] summary svg, .helpBrowse[open] > summary svg { transform: rotate(90deg); }
        .guideLead { margin: 0 0 13px; color: var(--ink); font-size: 13px; line-height: 1.55; }
        .guidePoints { margin: 0 0 16px; }
        .guidePoint { padding: 11px 0; border-top: 1px solid var(--line); }
        .guidePoint dt { color: var(--blue); font-size: 12px; font-weight: 800; line-height: 1.3; }
        .guidePoint dd { margin: 3px 0 0; color: var(--ink); font-size: 13px; line-height: 1.5; }
        .helpEntry .helpAction { margin: 0 0 16px; }
        .helpAction { display: inline-flex; align-items: center; gap: 6px; padding: 0; border: 0; background: transparent; color: var(--blue); font-size: 13px; font-weight: 800; text-align: left; cursor: pointer; }
        .helpAction svg { flex: 0 0 auto; }
        .helpAction:hover { text-decoration: underline; text-underline-offset: 2px; }
        .helpEntry summary:focus-visible, .helpBrowse > summary:focus-visible, .helpAction:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
        .helpTopResult { padding: 2px 0 18px; border-bottom: 1px solid var(--line); }
        .helpTopResult h4 { margin: 0 0 8px; color: var(--ink); font-size: 16px; line-height: 1.3; }
        .helpBrowseLink { display: flex; align-items: center; gap: 11px; width: 100%; margin-top: 20px; padding: 18px 0; border: 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); background: transparent; color: var(--ink); text-align: left; font-size: 14px; font-weight: 800; }
        .helpBrowseLink span { flex: 1; }
        .helpBrowseLink svg { color: var(--blue); flex: 0 0 auto; }
        .helpBrowseLink:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
        .manualScreenTop { padding-bottom: 16px; border-bottom: 2px solid var(--ink); }
        .manualScreenTop h2 { font-size: 19px; }
        .manualScreenTop button { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; background: transparent; color: var(--ink); }
        .manualScreenTop button:focus-visible, .manualContentsButton:focus-visible, .manualContents button:focus-visible, .manualPager button:focus-visible, .manualRelated button:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
        .manualContentsHeader { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-top: 25px; }
        .manualContentsHeader h3 { margin: 0; color: var(--ink); font-size: 22px; line-height: 1.15; }
        .manualContentsHeader span { color: var(--muted); font-size: 11px; font-weight: 700; white-space: nowrap; }
        .manualIntro { margin: 8px 0 20px; color: var(--body-copy); font-size: 13px; line-height: 1.45; }
        .manualContents section { margin: 21px 0 0; }
        .manualContents h4 { margin: 0 0 7px; color: var(--blue); font-size: 11px; font-weight: 850; text-transform: uppercase; }
        .manualContents button { display: grid; grid-template-columns: 26px minmax(0, 1fr) 18px; align-items: center; gap: 8px; width: 100%; min-height: 48px; padding: 10px 0; border: 0; border-top: 1px solid var(--line); background: transparent; color: var(--ink); font-size: 13px; font-weight: 700; line-height: 1.25; text-align: left; }
        .manualContents button:last-child { border-bottom: 1px solid var(--line); }
        .manualContents button svg { color: var(--blue); }
        .manualChapterNumber { color: var(--muted); font-size: 11px; font-weight: 850; font-variant-numeric: tabular-nums; }
        .manualContentsButton { display: inline-flex; align-items: center; gap: 7px; margin-top: 19px; padding: 6px 0; border: 0; background: transparent; color: var(--blue); font-size: 12px; font-weight: 800; }
        .manualArticle { margin-top: 17px; border-top: 1px solid var(--line); }
        .manualArticleMeta { display: flex; justify-content: space-between; gap: 10px; margin-top: 17px; color: var(--blue); font-size: 11px; font-weight: 850; text-transform: uppercase; font-variant-numeric: tabular-nums; }
        .manualArticleMeta span:last-child { color: var(--muted); white-space: nowrap; }
        .manualArticle h3 { margin: 16px 0 19px; color: var(--ink); font-size: 22px; line-height: 1.2; }
        .manualArticle .guideLead { font-size: 14px; line-height: 1.6; }
        .manualArticle .guidePoint { padding: 13px 0; }
        .manualArticle .guidePoint dd { font-size: 14px; line-height: 1.55; }
        .manualRelated { margin-top: 28px; padding-top: 15px; border-top: 1px solid var(--line); }
        .manualRelated strong { display: block; margin-bottom: 8px; color: var(--muted); font-size: 11px; text-transform: uppercase; }
        .manualRelated button { display: inline-flex; align-items: center; gap: 7px; padding: 0; border: 0; background: transparent; color: var(--blue); font-size: 13px; font-weight: 800; }
        .manualPager { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 28px; }
        .manualPager button { display: flex; align-items: center; justify-content: center; gap: 5px; min-height: 42px; padding: 0 10px; border: 1px solid var(--line); border-radius: 5px; background: #fff; color: var(--blue); font-size: 13px; font-weight: 800; }
        .manualPager button:disabled { color: var(--muted); opacity: .5; cursor: default; }
        .helpStatus, .helpUnavailable p { margin: 16px 0; color: var(--muted); font-size: 13px; line-height: 1.45; }
        .helpUnavailable button { border: 0; background: transparent; color: var(--blue); padding: 0; font-weight: 800; cursor: pointer; }
        .ecoTip { display: grid; grid-template-columns: 108px minmax(0, 1fr); align-items: start; gap: 13px; margin-top: 14px; padding: 0 0 8px; }
        .ecoTipImage { display: block; width: 108px; height: 118px; object-fit: cover; border-radius: 6px; }
        .ecoTipCopy { min-width: 0; }
        .ecoTipCopy h3 { margin: 0 0 7px; color: var(--blue); font-size: 14px; line-height: 1.2; font-weight: 900; }
        .ecoTipCopy h3 span { display: block; margin-top: 3px; color: var(--ink); font-size: 17px; font-weight: 800; text-transform: none; }
        .ecoTipCopy p { margin: 0; color: var(--ink); font-size: 14px; line-height: 1.4; }
        .ecoTipCopy a { display: inline-block; margin-top: 8px; color: var(--blue); font-size: 12px; line-height: 1.3; text-decoration: underline; text-underline-offset: 2px; }
        .ecoTipCopy a:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }

        .backButton {
          position: absolute;
          top: 116px;
          left: 18px;
          z-index: 20;
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--back-color);
          border-radius: 999px;
          background: var(--back-color);
          color: #ffffff;
          box-shadow: 0 6px 16px rgba(10, 127, 170, 0.22);
        }
        .backButton svg {
          width: 17px;
          height: 17px;
          stroke-width: 5;
        }

        .brandRow {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 9px;
          margin-bottom: 38px;
          color: var(--ink);
        }
        .logoMark {
          width: 30px;
          height: 30px;
          display: grid;
          place-items: center;
          color: var(--green);
          font-weight: 950;
          border: 2px solid var(--green);
          border-radius: 8px;
        }
        .brandRow strong { display: block; font-size: 28px; letter-spacing: -0.04em; line-height: 1; }
        .brandRow span { display: block; font-size: 9px; font-weight: 900; letter-spacing: .08em; max-width: 90px; }

        h1, h2, h3, p { margin-top: 0; }
        h1 { font-size: 25px; letter-spacing: -0.04em; margin-bottom: 8px; }
        h2 { font-size: 18px; letter-spacing: -0.03em; text-align: center; margin-bottom: 8px; }
        h3 { font-size: 12px; text-transform: uppercase; letter-spacing: .05em; color: var(--ink); }
        .centerCopy, .subhead { color: var(--body-copy); line-height: 1.45; font-size: 14px; text-align: center; }
        .sourceNote {
          border: 1px solid var(--accent-line-soft);
          background: var(--surface-tint);
          border-radius: 10px;
          color: var(--body-copy);
          font-size: 12px;
          line-height: 1.4;
          padding: 10px 12px;
          margin: 12px 0 0;
        }

        .startScreen { position: relative; }
        .freeSeal {
          position: absolute;
          top: 7px;
          right: 8px;
          z-index: 3;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 108px;
          min-height: 36px;
          padding: 5px 9px;
          border: 1px solid #d6a52e;
          border-radius: 7px;
          background: #fffaf0;
          color: var(--ink);
          box-shadow: 0 4px 10px rgba(9, 33, 59, .1);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: .065em;
          line-height: 1.15;
          text-align: center;
          text-wrap: balance;
          overflow: visible;
        }
        .bannerWrap:has(.freeSeal) img {
          width: calc(100% - 104px);
          padding-left: 12px;
        }
        .freeSealSparkle {
          position: absolute;
          top: -6px;
          right: -5px;
          color: #d6a52e;
          filter: drop-shadow(0 1px 2px rgba(92, 59, 0, .2));
          transform-origin: 50% 50%;
          animation: freeSealSparkleMotion 5.4s cubic-bezier(.16, 1, .3, 1) infinite;
        }
        @keyframes freeSealSparkleMotion {
          0%, 78%, 100% { opacity: .45; transform: scale(.78) rotate(-8deg); }
          84% { opacity: 1; transform: scale(1.2) rotate(8deg); }
          90% { opacity: .62; transform: scale(.9) rotate(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .freeSealSparkle { animation: none; opacity: .75; transform: none; }
        }
        .startScreen h1 { text-align: center; font-size: 24px; }
        .measurementFooter {
          flex: 0 0 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-width: 0;
          padding: 0 10px;
          border-top: 1px solid var(--line);
          background: #fff;
          color: var(--ink);
          text-align: center;
        }
        .measurementFooter > strong {
          color: var(--blue);
          font-size: 9px;
          font-weight: 850;
          letter-spacing: .13em;
          white-space: nowrap;
        }
        .measurementValues {
          display: grid;
          grid-template-columns: repeat(4, max-content);
          justify-content: center;
          font-size: 9.5px;
          font-weight: 700;
          line-height: 1;
        }
        .measurementValues span + span::before {
          content: "•";
          margin: 0 5px;
          color: var(--gold);
        }
        @media (max-width: 380px) {
          .measurementFooter { gap: 6px; padding-inline: 7px; }
          .measurementValues { font-size: 8.5px; }
          .measurementValues span + span::before { margin-inline: 3px; }
        }
        .existingHomeCard {
          border: 1px solid var(--accent-line);
          background: linear-gradient(180deg, #ffffff 0%, var(--surface-tint) 100%);
          border-radius: 14px;
          padding: 14px;
          margin-top: 18px;
          box-shadow: 0 14px 30px rgba(9, 33, 59, 0.08);
        }
        .addressLookup {
          height: 48px;
          display: grid;
          grid-template-columns: 22px minmax(0, 1fr) auto;
          gap: 8px;
          align-items: center;
          border: 1px solid var(--accent-line);
          background: #fff;
          border-radius: 10px;
          padding: 0 6px 0 12px;
          color: var(--blue);
        }
        .addressLookup input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          color: var(--ink);
          font-size: 13px;
          font-weight: 750;
          background: transparent;
        }
        .addressLookup button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          min-width: 72px;
          min-height: 34px;
          padding: 0 10px;
          border: 0;
          border-radius: 7px;
          background: var(--blue);
          color: #fff;
          font-size: 11px;
          font-weight: 850;
        }
        .addressLookup button:disabled { opacity: .45; cursor: default; }
        .addressLookup button:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
        .quickScanButton { margin-top: 12px; }
        .quickScanButton:disabled {
          opacity: .78;
          cursor: wait;
        }
        .addressScanNote {
          margin: 8px 0 0;
          color: var(--body-muted);
          font-size: 11px;
          line-height: 1.35;
          text-align: center;
        }
        .savedAddressAutofill {
          width: 100%;
          margin-top: 8px;
          border: 1px solid var(--accent-line);
          border-radius: 9px;
          background: var(--surface-tint);
          color: var(--blue);
          cursor: pointer;
          font-size: 11px;
          font-weight: 850;
          line-height: 1.25;
          padding: 9px 10px;
          text-align: left;
        }
        .quickScanGrid {
          display: grid;
          gap: 8px;
          margin-top: 12px;
        }
        .quickScanGrid div {
          display: grid;
          grid-template-columns: 18px 82px 1fr;
          gap: 7px;
          align-items: center;
          color: #37506a;
          font-size: 11px;
          line-height: 1.25;
        }
        .quickScanGrid svg { color: var(--green); }
        .quickScanGrid strong {
          color: var(--ink);
          font-size: 11px;
        }
        .startActions { display: grid; gap: 12px; margin: 22px 0; }
        .modernStartActions { margin-bottom: 12px; }
        .startActions button {
          display: grid;
          grid-template-columns: 50px 1fr;
          gap: 12px;
          align-items: center;
          width: 100%;
          text-align: left;
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 13px;
          padding: 14px;
          color: var(--ink);
          box-shadow: 0 8px 22px rgba(9, 33, 59, 0.05);
        }
        .actionIcon {
          width: 46px;
          height: 46px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: var(--surface-selected);
          color: var(--blue);
        }
        .startActions strong { display: block; font-size: 14px; }
        .startActions em { display: block; margin-top: 4px; color: var(--body-muted); font-style: normal; font-size: 12px; line-height: 1.35; }
        .captureStrip {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin: 0 0 13px;
        }
        .captureStrip span {
          min-height: 42px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          border: 1px solid var(--accent-line-soft);
          background: var(--surface-tint-2);
          border-radius: 10px;
          padding: 8px 10px;
          color: var(--body-muted);
          font-size: 11px;
          line-height: 1.15;
        }
        .captureStrip strong {
          color: var(--blue);
          font-size: 9px;
          text-transform: uppercase;
          margin-bottom: 3px;
        }
        .listingImportPanel {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 12px;
          padding: 12px 14px;
          margin-top: 12px;
        }
        .listingImportPanel summary {
          color: var(--ink);
          font-size: 12px;
          font-weight: 850;
          cursor: pointer;
        }
        .listingImportGrid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 12px;
        }
        .listingImportGrid button {
          min-height: 38px;
          display: grid;
          grid-template-columns: 20px 1fr;
          gap: 6px;
          align-items: center;
          border: 1px solid var(--accent-line-soft);
          background: var(--surface-tint);
          border-radius: 9px;
          padding: 8px;
          color: var(--ink);
          text-align: left;
          font-size: 10px;
          font-weight: 800;
        }
        .listingImportGrid svg { color: var(--blue); }

        .smartParse {
          border: 1px solid #cfe6c9;
          background: #f1f8ee;
          border-radius: 13px;
          padding: 16px;
          margin-top: 16px;
        }
        .smartParse > svg { color: var(--green); margin-right: 5px; vertical-align: middle; }
        .smartParse strong { color: #164d2b; }
        .smartParse p { margin: 8px 0 10px; color: #3f5b48; line-height: 1.4; font-size: 13px; }
        .smartParse ul, .checkList { margin: 0; padding: 0; list-style: none; display: grid; gap: 0; }
        .smartParse li, .checkList li { display: flex; align-items: center; gap: 8px; color: #244633; font-size: 12px; padding: 2px 0; line-height: 1.1; }
        .existingSmartParse { margin-top: 13px; }
        .confidenceLegend {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
        }
        .confidenceLegend span {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          height: 28px;
          border-radius: 8px;
          background: rgba(255,255,255,.72);
          color: #244633;
          font-size: 10px;
          font-weight: 850;
        }
        .confidenceLegend i {
          width: 8px;
          height: 8px;
          border-radius: 99px;
          display: block;
        }
        .sourcePublic { background: var(--green); }
        .sourceInferred { background: var(--gold); }
        .sourceMissing { background: #9ba8b9; }

        .progressDots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 22px;
          height: 24px;
          margin-bottom: 14px;
        }
        .progressDots span {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #c7d0db;
          position: relative;
        }
        .progressDots span:not(:last-child)::after {
          content: "";
          width: 22px;
          height: 2px;
          background: #d9e1e9;
          position: absolute;
          left: 9px;
          top: 4px;
        }
        .progressDots span.active { background: var(--blue); }
        .progressDots span.active:not(:last-child)::after { background: var(--blue); }

        .formSection, .summaryCard, .detailCard, .recommendationCard, .productCard, .copyCard, .smartDataUpsell {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 14px;
          padding: 14px;
          margin-top: 14px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.04);
        }
        .formSection {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .formSection h3 { grid-column: 1 / -1; margin-bottom: 0; }
        .field { display: block; }
        .fieldWide { grid-column: 1 / -1; }
        .field span {
          display: block;
          color: #273f59;
          font-size: 11px;
          font-weight: 750;
          margin-bottom: 5px;
        }
        .field input, .field select {
          width: 100%;
          height: 42px;
          color: var(--ink);
          background: var(--surface-tint-2);
          border: 1px solid #d9e3ec;
          border-radius: 8px;
          padding: 0 10px;
          outline: none;
          font-size: 12px;
          font-weight: 650;
        }
        .field input:focus, .field select:focus { border-color: var(--blue); box-shadow: 0 0 0 3px color-mix(in srgb, var(--blue) 12%, transparent); }

        .primaryButton, .secondaryButton {
          width: 100%;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          border-radius: 10px;
          font-weight: 850;
          font-size: 13px;
          margin-top: 16px;
        }
        .primaryButton { border: 0; background: var(--blue); color: white; box-shadow: 0 10px 22px rgba(18,111,210,.2); }
        .secondaryButton { border: 1px solid var(--line); background: #fff; color: var(--ink); }
        .iapmoResourceLinks { display: grid; gap: 12px; margin: 16px 0; }
        .iapmoResourceLinks a { color: var(--blue); font-weight: 700; line-height: 1.4; text-decoration: underline; overflow-wrap: anywhere; }
        .iapmoResourceLinks svg { display: inline; vertical-align: middle; }
        .documentUpload { min-width: 0; display: grid; gap: 12px; }
        .documentUpload p { margin: 0; font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
        .documentUpload input[type="file"] { width: 100%; max-width: 100%; padding: 12px 4px; }
        .documentUpload input[type="checkbox"] { width: 18px; height: 18px; min-height: 18px; margin: 12px 6px 12px 0; }
        .documentUpload button:disabled { opacity: .55; cursor: not-allowed; }
        .documentUpload [role="alert"] { color: #a12720; }
        .stickyButton { position: sticky; bottom: 16px; }

        .summaryHeader, .screenTop {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .screenTop h2 { text-align: center; flex: 1; margin: 0; }
        .screenTop svg { color: var(--ink); }
        .summaryHeader h3 { margin: 0; }
        .summaryHeader button, .textLink {
          background: transparent;
          border: 0;
          color: var(--blue);
          padding: 0;
          font-weight: 800;
          font-size: 11px;
        }
        .summaryRow {
          display: grid;
          grid-template-columns: 24px 1fr;
          gap: 9px;
          align-items: start;
          margin-top: 13px;
          font-size: 12px;
        }
        .summaryRow svg { color: var(--icon-ink); }
        .summaryRow strong { display: block; color: var(--ink); }
        .summaryRow span { color: var(--body-muted); }
        .summaryRow.compact { grid-template-columns: 24px 1fr 1fr; align-items: center; }

        .scoreGauge {
          width: 178px;
          height: 178px;
          border-radius: 50%;
          margin: 24px auto 14px;
          display: grid;
          place-items: center;
        }
        .scoreGauge > div {
          width: 130px;
          height: 130px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #fff;
          box-shadow: inset 0 0 0 1px #e4ebf2;
        }
        .scoreGauge strong { font-size: 46px; letter-spacing: -0.07em; color: #1e5c32; line-height: .9; }
        .scoreGauge span { font-size: 11px; font-weight: 900; color: var(--ink); }
        .scoreGauge em { font-style: normal; font-size: 10px; color: var(--body-muted); margin-top: -14px; }
        .scoreTitle { color: var(--green); text-align: center; font-size: 15px; margin: 0; }
        .scoreMeaning { text-align: center; color: var(--body-muted); font-size: 13px; margin: 4px 0 12px; }
        .meaningButton {
          height: 34px;
          display: block;
          margin: 0 auto 18px;
          padding: 0 18px;
          border: 1px solid #ccd9e5;
          color: #123e66;
          background: #fff;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 800;
        }
        .pillarPanel h3 { margin-bottom: 2px; }
        .pillarPanel p { color: var(--body-muted); font-size: 12px; margin-bottom: 10px; }
        .pillarGrid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 14px 16px;
          justify-items: center;
          margin-top: 12px;
        }
        .pillarTap {
          border: 0;
          background: transparent;
          padding: 0;
          width: 76px;
        }
        .miniScore {
          --ring: var(--green);
          color: var(--ink);
          display: grid;
          justify-items: center;
          gap: 6px;
        }
        .miniScore.blue { --ring: var(--bright-blue); }
        .miniScore.gold { --ring: var(--gold); }
        .miniScore span { font-size: 11px; font-weight: 850; line-height: 1.05; }
        .miniRing {
          width: 66px;
          height: 66px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          box-shadow: inset 0 0 0 1px #dfe8f0;
        }
        .miniRingInner {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0;
          box-shadow: 0 0 0 1px #eef3f7;
          overflow: hidden;
        }
        .miniScore svg { 
          color: var(--ring); 
          width: 14px;
          height: 14px;
          margin: 0 0 1px;
          flex: 0 0 auto;
        }
        .miniScore strong { 
          font-size: 17px; 
          line-height: 1; 
          letter-spacing: -0.04em;
          flex: 0 0 auto;
        }
        .miniScore em { 
          font-size: 8px; 
          line-height: 1;
          color: var(--body-muted);
          font-style: normal; 
          flex: 0 0 auto;
        }
        .diveButton {
          margin: 22px 0 8px;
          height: 50px;
          text-transform: uppercase;
          letter-spacing: .04em;
        }

        .pillarHero {
          display: grid;
          grid-template-columns: 88px 1fr;
          gap: 14px;
          align-items: center;
          margin-top: 18px;
        }
        .smallGauge {
          width: 82px;
          height: 82px;
          border-radius: 50%;
          display: grid;
          place-items: center;
        }
        .smallGauge > div {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          background: #fff;
          display: grid;
          place-items: center;
          box-shadow: inset 0 0 0 1px #e4ebf2;
        }
        .smallGauge strong { font-size: 22px; line-height: .9; }
        .smallGauge span { font-size: 10px; color: var(--body-muted); margin-top: -8px; }
        .pillarHero h3 { color: var(--green); margin-bottom: 4px; }
        .pillarHero p { color: var(--body-muted); font-size: 12px; line-height: 1.4; margin: 4px 0 0; }

        .pillarDetailHero {
          --takeaway-ring: var(--green);
          display: grid;
          grid-template-columns: 82px 1fr;
          gap: 14px;
          align-items: center;
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          padding: 14px;
          margin-top: 18px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.05);
        }
        .pillarDetailHero.blue { --takeaway-ring: var(--bright-blue); }
        .pillarDetailHero.gold { --takeaway-ring: var(--gold); }
        .pillarDetailHero em {
          display: block;
          color: var(--takeaway-ring);
          font-style: normal;
          font-weight: 950;
          font-size: 15px;
          margin-bottom: 6px;
        }
        .pillarDetailHero p {
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.4;
          margin: 0;
        }
        .pillarDefinitionScreen .screenTop h2 { font-size: 20px; }
        .pillarDefinitionIntro {
          margin: 28px 0 24px;
          color: var(--ink);
          font-size: 16px;
          line-height: 1.5;
        }
        .pillarDefinitionTopics { border-top: 1px solid var(--line); padding-top: 20px; }
        .pillarDefinitionTopics h3 { margin: 0 0 8px; color: var(--ink); font-size: 17px; line-height: 1.3; }
        .pillarDefinitionTopics ul { list-style: none; padding: 0; margin: 0; }
        .pillarDefinitionTopics li {
          display: grid;
          grid-template-columns: 18px minmax(0, 1fr);
          gap: 10px;
          align-items: start;
          padding: 12px 0;
          border-bottom: 1px solid var(--line);
          color: var(--body-muted);
          font-size: 14px;
          line-height: 1.45;
        }
        .pillarDefinitionTopics li svg { color: var(--green); margin-top: 2px; }
        .pillarDefinitionScreen .secondaryButton { min-height: 50px; height: auto; padding: 12px; text-align: center; }
        .prosConsGrid {
          display: grid;
          gap: 14px;
          margin-top: 16px;
        }
        .prosCard, .consCard {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          padding: 15px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.05);
        }
        .prosCard h3, .consCard h3 {
          font-size: 14px;
          margin-bottom: 12px;
        }
        .prosCard h3 { color: var(--green); }
        .consCard h3 { color: #c68200; }
        .prosCard ul, .consCard ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: grid;
          gap: 9px;
        }
        .prosCard li, .consCard li {
          display: grid;
          grid-template-columns: 18px 1fr;
          gap: 8px;
          align-items: start;
          color: #344d66;
          font-size: 13px;
          line-height: 1.35;
        }
        .prosCard svg { color: var(--green); margin-top: 1px; }
        .consCard svg { color: var(--gold); margin-top: 1px; }

        .keyHeader h2 { font-size: 22px; }
        .takeawayCard {
          --takeaway-ring: var(--green);
          display: grid;
          grid-template-columns: 82px 1fr;
          gap: 14px;
          align-items: center;
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          padding: 14px;
          margin-top: 14px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.05);
        }
        .takeawayCard.weak { --takeaway-ring: var(--gold); }
        .takeawayGauge {
          width: 74px;
          height: 74px;
          border-radius: 50%;
          display: grid;
          place-items: center;
        }
        .takeawayGauge > div {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: inset 0 0 0 1px #e4ebf2;
        }
        .takeawayGauge svg { color: var(--takeaway-ring); margin-bottom: 1px; }
        .takeawayGauge strong { font-size: 20px; line-height: .9; color: var(--ink); }
        .takeawayGauge span { font-size: 9px; color: var(--body-muted); margin-top: 1px; }
        .takeawayText em {
          display: block;
          color: var(--body-muted);
          font-size: 12px;
          font-style: normal;
          font-weight: 850;
          margin-bottom: 5px;
        }
        .takeawayText h3 {
          color: var(--ink);
          font-size: 12px;
          margin-bottom: 4px;
        }
        .takeawayText strong {
          display: block;
          color: var(--green);
          font-size: 15px;
          margin-bottom: 5px;
        }
        .takeawayCard.weak .takeawayText strong { color: #c68200; }
        .takeawayText p {
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.38;
          margin: 0;
        }
        .knowHowButton {
          grid-column: 1 / -1;
          min-height: 42px;
          border: 1px solid #cfe1f1;
          border-radius: 10px;
          background: #f4f9ff;
          color: var(--blue);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 950;
          letter-spacing: .035em;
          text-transform: uppercase;
        }
        .knowHowArchiveScreen .screenTop h2 {
          font-size: 20px;
        }
        .knowHowIntro p {
          font-size: 13px;
          line-height: 1.55;
        }
        .knowHowIntro span {
          display: block;
          margin: 10px 0 16px;
          color: var(--blue);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0;
        }
        .archiveSearch {
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid var(--line);
          border-radius: 6px;
          padding: 8px 12px;
        }
        .archiveSearch input {
          width: 100%;
          min-width: 0;
          border: 0;
          background: transparent;
          font: inherit;
          font-size: 14px;
          padding: 4px 0;
        }
        .archiveSearch svg { flex-shrink: 0; }
        .archiveCount { font-size: 12px; color: var(--body-muted); scroll-margin-top: 16px; }
        .archivePagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 16px 0;
        }
        .archivePagination button {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          padding: 0;
          flex: 0 0 40px;
          border: 1px solid var(--line);
          border-radius: 6px;
          background: white;
          color: var(--blue);
          cursor: pointer;
        }
        .archivePagination button:disabled { opacity: 0.35; cursor: default; }
        .archivePagination select {
          width: 140px;
          max-width: 100%;
          height: 40px;
          border: 1px solid var(--line);
          border-radius: 6px;
          background: white;
          padding: 0 10px;
          font: inherit;
          font-size: 13px;
          color: var(--navy);
        }
        .knowHowArticleList {
          display: grid;
          margin-top: 14px;
        }
        .knowHowArticleCard {
          display: grid;
          gap: 7px;
          border-bottom: 1px solid var(--line);
          background: #fff;
          padding: 16px 0;
          color: inherit;
          text-decoration: none;
          overflow-wrap: anywhere;
        }
        .knowHowArticleCard time { font-size: 11px; color: var(--body-muted); }
        .knowHowArticleCard:hover strong { text-decoration: underline; }
        .knowHowArticleCard strong {
          color: var(--blue);
          font-size: 13px;
          line-height: 1.25;
        }
        .knowHowArticleCard p {
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.45;
          margin: 0;
        }
        .compactDetail { margin-top: 16px; }

        .detailRow {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #e8eef4;
          font-size: 13px;
        }
        .detailRow.total { border-bottom: 0; font-weight: 900; }
        .detailCard p { color: var(--body-muted); font-size: 13px; line-height: 1.45; margin-bottom: 0; }

        .tabs { display: flex; gap: 8px; margin: 18px 0; }
        .tabs button {
          border: 1px solid var(--line);
          background: #f5f8fb;
          color: #273f59;
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 11px;
          font-weight: 800;
        }
        .tabs button.active { background: var(--blue); color: white; border-color: var(--blue); }
        .recommendationCard { padding: 16px; }
        .recHead { display: flex; align-items: center; gap: 8px; }
        .recHead svg { color: var(--bright-blue); }
        .recHead span { text-transform: uppercase; color: var(--blue); font-size: 10px; font-weight: 950; flex: 1; }
        .recHead strong { color: var(--red); font-size: 12px; }
        .recommendationCard h3 { text-transform: none; letter-spacing: 0; font-size: 14px; margin: 10px 0 4px; }
        .recommendationCard p { color: var(--body-muted); line-height: 1.45; font-size: 13px; }
        .recommendationCardActions {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          margin-top: 14px;
        }
        .recommendationCard button, .productCard button {
          border: 0;
          background: transparent;
          color: var(--blue);
          font-size: 12px;
          padding: 0;
          font-weight: 850;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .productCard {
          display: grid;
          grid-template-columns: 76px 1fr;
          gap: 12px;
          align-items: center;
        }
        .productImage {
          width: 76px;
          height: 76px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          color: #fff;
          background: linear-gradient(135deg, #aeb9c2, #56616d);
          overflow: hidden;
        }
        .realProductImage {
          background: #f4f7fa;
          border: 1px solid #dbe6ef;
        }
        .realProductImage img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: contain;
        }
        .productImage.heater { background: linear-gradient(135deg, #e8edf1, #94a4b2); color: #17314d; }
        .productImage.tank { background: linear-gradient(135deg, #709583, #2d5e4d); }
        .productImage.roof { background: linear-gradient(135deg, #9a9c9c, #3e474a); }
        .productImage.erv { background: linear-gradient(135deg, #d8dfe5, #7d8b97); color: #17314d; }
        .productCard span { text-transform: uppercase; color: var(--blue); font-size: 10px; font-weight: 900; }
        .productCard h3 { text-transform: none; letter-spacing: 0; font-size: 13px; margin: 4px 0; }
        .productCard p { color: var(--green); font-size: 12px; margin-bottom: 5px; }
        .productCard em {
          display: block;
          color: var(--gold);
          font-size: 11px;
          font-style: normal;
          font-weight: 950;
          margin-bottom: 8px;
        }


        .productList {
          display: grid;
          gap: 9px;
        }
        .products .productCard {
          margin-top: 0;
          padding: 10px;
          grid-template-columns: 70px 1fr;
          gap: 10px;
        }
        .products .productImage {
          width: 70px;
          height: 70px;
        }
        .productHeroCard {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          margin-top: 18px;
          box-shadow: 0 10px 26px rgba(9, 33, 59, 0.06);
        }
        .productHeroCard img {
          width: 100%;
          height: 280px;
          display: block;
          object-fit: contain;
          background: #f4f7fa;
        }
        .productHeroCard div {
          padding: 15px;
        }
        .productHeroCard span {
          display: block;
          color: var(--blue);
          text-transform: uppercase;
          font-size: 11px;
          font-weight: 950;
          margin-bottom: 5px;
        }
        .productHeroCard h3 {
          text-transform: none;
          letter-spacing: 0;
          font-size: 18px;
          margin-bottom: 7px;
        }
        .productHeroCard em {
          color: var(--gold);
          font-style: normal;
          font-weight: 950;
          font-size: 12px;
        }
        .leadFormCard {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          padding: 15px;
          margin-top: 14px;
          box-shadow: 0 10px 26px rgba(9, 33, 59, 0.06);
        }
        .leadFormCard h3 {
          text-transform: none;
          letter-spacing: 0;
          font-size: 16px;
          margin-bottom: 12px;
        }
        .leadFormActions {
          display: grid;
          grid-template-columns: 1fr;
          gap: 8px;
          margin-top: 12px;
        }
        .leadFormActions .primaryButton,
        .leadFormActions .secondaryButton {
          margin-top: 0;
        }

        .copyCard h3, .smartDataUpsell h3 { text-transform: none; letter-spacing: 0; font-size: 15px; margin-bottom: 8px; }
        .copyCard p, .smartDataUpsell p { color: var(--body-muted); font-size: 13px; line-height: 1.5; margin-bottom: 0; }
        .educationVideoFrame { width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 6px; background: #061d33; }
        .educationVideoFrame video { display: block; width: 100%; height: 100%; object-fit: contain; }
        .educationVideoFullscreen { display: inline-flex; align-items: center; gap: 7px; margin-top: 10px; padding: 4px 0; border: 0; background: none; color: var(--blue); font: inherit; font-size: 13px; font-weight: 750; cursor: pointer; }
        .educationVideoFullscreen:focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; }
        .educationVideoCard.isExpanded { position: fixed; inset: 0; z-index: 1000; display: flex; flex-direction: column; justify-content: center; margin: 0; padding: 0; border: 0; border-radius: 0; background: #000; }
        .educationVideoCard.isExpanded .educationVideoFrame { flex: 1; width: 100vw; min-height: 0; aspect-ratio: auto; border-radius: 0; background: #000; }
        .educationVideoCard.isExpanded .educationVideoFullscreen { position: absolute; right: 12px; top: 12px; z-index: 1; margin: 0; padding: 8px 10px; border-radius: 4px; background: rgba(0, 0, 0, .65); color: #fff; }
        .educationVideoControls { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 4px 12px; background: #000; color: #fff; font-size: 13px; font-variant-numeric: tabular-nums; }
        .educationVideoControls button { display: grid; place-items: center; flex: 0 0 32px; width: 32px; height: 32px; border: 0; background: none; color: #fff; cursor: pointer; }
        .educationVideoControls input { flex: 1; min-width: 40px; accent-color: #54c7eb; }
        .smartDataUpsell { display: grid; grid-template-columns: 34px 1fr; gap: 12px; background: #f4f9ff; }
        .smartDataUpsell svg { color: var(--blue); }


        .realHomeHero {
          display: block;
          padding: 0;
          overflow: hidden;
        }
        .marketingHeroPhoto {
          width: 100%;
          height: 176px;
          object-fit: cover;
          display: block;
          background: #eef4f8;
        }
        .marketingHeroContent {
  padding: 10px 14px 6px;
}
        .marketingHeroContent strong {
          display: block;
          color: var(--ink);
          font-size: 18px;
          line-height: 1.1;
          margin-bottom: 5px;
        }
        .marketingHeroContent p {
  color: var(--body-muted);
  font-size: 12px;
  line-height: 1.25;
  margin: 0 0 4px;
}
        .heroBadges {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }
        .heroBadges span {
          background: #eef5fb;
          color: var(--blue);
          border: 1px solid #d9e8f4;
          border-radius: 999px;
          padding: 4px 9px;
          font-size: 10px;
          font-weight: 900;
        }
        .overviewCard p {
  font-size: 13px;
  line-height: 1.2;
  margin: 0;
}
        .overviewCard,
        .highlightCard {
          padding: 14px 16px !important;
          margin-top: 10px !important;
        }
        .overviewCard h3,
        .highlightCard h3 {
          margin-bottom: 8px;
        }
        .highlightCard .checkList {
  gap: 4px;
}
        .highlightCard .checkList li {
  font-size: 12px;
  line-height: 1.2;
}
        .homeLabel {
          flex-shrink: 0;
          margin-top: 18px;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid #d2dde8;
          background: #fff;
          box-shadow: 0 10px 28px rgba(9, 33, 59, 0.08);
        }
        .labelTop {
          background: var(--navy);
          color: white;
          padding: 15px;
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 16px;
        }
        .labelTop svg { flex-shrink: 0; }
        .homeLabel [data-tone="poor"] { --score-color: #b42318; }
        .homeLabel [data-tone="caution"] { --score-color: #986000; }
        .homeLabel [data-tone="positive"] { --score-color: #0b7371; }
        .homeLabel [data-tone="good"] { --score-color: #23834b; }
        .labelScore {
          display: grid;
          grid-template-columns: max-content minmax(0, 1fr);
          align-items: center;
          padding: 18px 18px 8px;
          gap: 15px;
        }
        .reportTotal strong { display: block; color: var(--score-color); font-size: 50px; line-height: 1; letter-spacing: 0; }
        .reportTotal small { display: block; font-size: 12px; color: var(--body-muted); margin-top: 5px; }
        .labelScore span { color: var(--score-color); display: block; font-weight: 950; text-transform: uppercase; font-size: 15px; overflow-wrap: anywhere; }
        .labelScore em { color: var(--body-muted); font-style: normal; font-size: 12px; }
        .homeLabel > p { padding: 0 18px 14px; color: var(--body-muted); font-size: 12px; border-bottom: 1px solid #e7edf3; }
        .homeLabel .reportProperty { padding-top: 14px; margin: 0; font-weight: 700; overflow-wrap: anywhere; }
        .homeLabel .reportLimitations { padding-top: 14px; margin-top: 14px; line-height: 1.5; border-top: 1px solid #e7edf3; border-bottom: 0; }
        .homeLabel h3 { padding: 0 18px; margin: 13px 0 8px; }
        .labelPillar {
          display: grid;
          grid-template-columns: 18px 78px 1fr 28px 48px;
          align-items: center;
          gap: 7px;
          padding: 6px 18px;
          font-size: 11px;
        }
        .labelPillar svg { color: var(--score-color); }
        .labelPillar div { height: 7px; background: #e5ebf1; border-radius: 99px; overflow: hidden; }
        .labelPillar i { display: block; height: 100%; background: var(--score-color); border-radius: 99px; }
        .labelPillar b { background: var(--score-color); color: white; border-radius: 99px; text-align: center; padding: 2px 0; font-size: 10px; }
        .labelPillar em { color: var(--body-muted); font-style: normal; text-align: right; }
        .labelActions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 0 18px 14px; }
        .labelActions :is(button:not(.printOptions button), .printOptionsTrigger) { min-height: 42px; padding: 8px; display: flex; align-items: center; justify-content: center; gap: 6px; border: 0; background: var(--blue); color: white; border-radius: 8px; font-size: 11px; font-weight: 900; }
        .labelActions svg { flex-shrink: 0; }



        .importOptionsTitle {
          color: var(--navy);
          font-size: 20px;
          font-weight: 950;
          letter-spacing: .01em;
          text-transform: none;
        }
        .demoPropertySelector {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 14px;
          padding: 14px;
          margin-top: 12px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.04);
        }
        .demoPropertySelector h3 {
          color: var(--navy);
          font-size: 13px;
          margin-bottom: 10px;
        }
        .demoPropertyCards {
          display: grid;
          gap: 9px;
        }
        .demoPropertyCards button {
          text-align: left;
          border: 1px solid #dbe6ef;
          background: var(--surface-tint-2);
          border-radius: 12px;
          padding: 11px 12px;
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 3px 10px;
          align-items: center;
        }
        .demoPropertyCards button.active {
          border-color: var(--blue);
          background: var(--selection-tint);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--blue) 10%, transparent);
        }
        .demoPropertyCards strong {
          color: var(--ink);
          font-size: 13px;
        }
        .demoPropertyCards span {
          color: var(--body-muted);
          font-size: 11px;
        }
        .demoPropertyCards em {
          grid-row: 1 / span 2;
          grid-column: 2;
          color: var(--green);
          font-style: normal;
          font-weight: 950;
          font-size: 12px;
        }



        .mlsPhotoWrap {
          position: relative;
          height: 132px;
          overflow: hidden;
        }
        .mlsPhotoWrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          background: #eef4f8;
        }
        .mlsPhotoWrap span {
          position: absolute;
          top: 10px;
          left: 10px;
          background: rgba(7, 26, 44, .92);
          color: #fff;
          border: 1px solid rgba(242, 165, 26, .92);
          border-radius: 999px;
          padding: 5px 10px;
          font-size: 10px;
          font-weight: 950;
          letter-spacing: .08em;
        }
        .importOptionsHelp {
          grid-column: 1 / -1;
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.35;
          margin: -2px 0 2px;
        }

        .mlsPropertyPreview {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          margin-top: 12px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.05);
        }
        .mlsPropertyPreview > div:not(.mlsPhotoWrap) {
          padding: 10px 12px 11px;
        }
        .mlsPropertyPreview strong {
          display: block;
          color: var(--ink);
          font-size: 17px;
          line-height: 1.1;
          margin-bottom: 5px;
        }
        .mlsPropertyPreview p {
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.35;
          margin: 0 0 9px;
        }
        .uploadDropZone {
          min-height: 76px;
          border-width: 2px;
          background: var(--surface-tint);
        }
        .uploadDropZone strong {
          font-size: 13px;
        }

        .demoBadge {
          width: max-content;
          margin: 0 auto 10px;
          padding: 6px 10px;
          border-radius: 999px;
          background: #fff6df;
          color: #9a6400;
          border: 1px solid #f2d387;
          font-size: 10px;
          font-weight: 950;
          letter-spacing: .08em;
        }
        .demoAssetNote {
          display: grid;
          grid-template-columns: 28px 1fr;
          gap: 10px;
          align-items: start;
          border: 1px solid #cfe6c9;
          background: #f1f8ee;
          border-radius: 14px;
          padding: 14px;
          margin-top: 16px;
        }
        .demoAssetNote svg { color: var(--green); }
        .demoAssetNote strong { color: #164d2b; font-size: 13px; }
        .demoAssetNote p { color: #3f5b48; font-size: 12px; line-height: 1.4; margin: 5px 0 0; }
        .demoFormSection {
          grid-template-columns: 1fr;
        }
        .fieldWithHelp {
          display: grid;
          grid-template-columns: 1fr 34px;
          gap: 8px;
          align-items: center;
        }
        .demoHelpButton {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 2px solid var(--gold);
          background: var(--navy-2);
          color: white;
          font-weight: 950;
          box-shadow: 0 6px 16px rgba(7, 26, 44, 0.18);
        }
        .fakeUpload {
          display: grid;
          grid-template-columns: 28px 1fr 34px;
          gap: 10px;
          align-items: center;
          min-height: 54px;
          border: 1px dashed #b9c8d6;
          background: var(--surface-tint-2);
          border-radius: 10px;
          padding: 10px;
        }
        .fakeUpload > svg { color: var(--blue); }
        .fakeUpload strong { display: block; font-size: 12px; color: var(--ink); }
        .fakeUpload em { display: block; font-size: 11px; color: var(--body-muted); font-style: normal; margin-top: 2px; }
        .demoParsePreview {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 14px;
          padding: 14px;
          margin-top: 14px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.04);
        }
        .demoParsePreview ul {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 8px;
        }
        .demoParsePreview li {
          display: grid;
          grid-template-columns: 18px 1fr;
          gap: 8px;
          color: #344d66;
          font-size: 12px;
          line-height: 1.35;
        }
        .demoParsePreview svg { color: var(--green); margin-top: 1px; }
        .demoOverlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(7, 26, 44, .45);
          display: grid;
          place-items: center;
          padding: 24px;
        }
        .demoModal {
          width: min(340px, 100%);
          background: #fff;
          border-radius: 18px;
          padding: 18px;
          box-shadow: 0 22px 70px rgba(0,0,0,.28);
          border: 1px solid var(--line);
        }
        .demoModal strong { display: block; font-size: 16px; color: var(--ink); }
        .demoModal p { color: var(--body-muted); font-size: 13px; line-height: 1.45; margin: 8px 0 14px; }


        .scanReportButton {
          text-transform: uppercase;
          letter-spacing: .05em;
        }
        .analyzingScreen {
          min-height: 680px;
          display: grid;
          place-items: center;
          padding-bottom: 42px;
          background:
            radial-gradient(circle at center 38%, rgba(41, 174, 245, .16), transparent 34%),
            linear-gradient(180deg, #ffffff 0%, #f4f8fc 100%);
        }
        .analyzingStage {
          text-align: center;
          width: 100%;
          max-width: 310px;
          margin: 0 auto;
        }
        .brainOrb {
          width: 150px;
          height: 150px;
          margin: 0 auto 26px;
          border-radius: 50%;
          position: relative;
          display: grid;
          place-items: center;
          background:
            radial-gradient(circle at 50% 50%, rgba(242, 165, 26, .22), transparent 36%),
            radial-gradient(circle at 50% 50%, rgba(41, 174, 245, .25), transparent 62%),
            linear-gradient(135deg, var(--navy), var(--navy-2));
          box-shadow:
            0 22px 60px rgba(7, 26, 44, .24),
            inset 0 0 0 2px rgba(255,255,255,.08);
          overflow: visible;
        }
        .brainPulseIcon {
          color: #ffffff;
          z-index: 3;
          filter: drop-shadow(0 0 14px rgba(242, 165, 26, .55));
          animation: brainPulse 1.4s ease-in-out infinite;
        }
        .brainRing {
          position: absolute;
          inset: 10px;
          border-radius: 50%;
          border: 2px solid rgba(242, 165, 26, .62);
          animation: brainOrbit 2.2s linear infinite;
        }
        .brainRing.two {
          inset: 22px;
          border-color: rgba(41, 174, 245, .58);
          animation-duration: 1.6s;
          animation-direction: reverse;
        }
        .brainRing.three {
          inset: -8px;
          border-color: rgba(47, 155, 77, .28);
          animation-duration: 3.4s;
        }
        .analyzingStage h2 {
          font-size: 24px;
          letter-spacing: .11em;
          color: var(--navy);
          margin-bottom: 10px;
        }
        .analyzingStage p {
          color: var(--body-muted);
          font-size: 13px;
          line-height: 1.5;
          margin-bottom: 18px;
        }
        .analysisSteps {
          display: grid;
          gap: 8px;
        }
        .analysisSteps span {
          display: block;
          padding: 10px 12px;
          border: 1px solid #dbe6ef;
          border-radius: 999px;
          background: rgba(255,255,255,.82);
          color: #27435f;
          font-size: 12px;
          font-weight: 800;
          animation: stepGlow 1.8s ease-in-out infinite;
        }
        .analysisSteps span:nth-child(2) { animation-delay: .35s; }
        .analysisSteps span:nth-child(3) { animation-delay: .7s; }

        @keyframes brainPulse {
          0%, 100% { transform: scale(1); opacity: .92; }
          50% { transform: scale(1.12); opacity: 1; }
        }
        @keyframes brainOrbit {
          0% { transform: rotate(0deg) scale(1); opacity: .72; }
          50% { transform: rotate(180deg) scale(1.06); opacity: 1; }
          100% { transform: rotate(360deg) scale(1); opacity: .72; }
        }
        @keyframes stepGlow {
          0%, 100% { box-shadow: 0 0 0 rgba(41,174,245,0); transform: translateY(0); }
          50% { box-shadow: 0 8px 22px rgba(41,174,245,.14); transform: translateY(-1px); }
        }

        .bottomNav {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 62px;
          border-top: 1px solid #e5edf4;
          background: rgba(255,255,255,.96);
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          backdrop-filter: blur(12px);
        }
        .bottomNav button {
          border: 0;
          background: transparent;
          display: grid;
          place-items: center;
          align-content: center;
          gap: 3px;
          color: #596d82;
          font-size: 10px;
        }
        .bottomNav button.active { color: var(--blue); font-weight: 900; }


        .demoMlsScreen {
          padding-bottom: 150px;
        }
        .demoMlsScreen .stickyButton {
          position: relative;
          bottom: auto;
          margin-top: 16px;
          z-index: 1;
        }
        .demoMlsScreen .secondaryButton {
          margin-top: 8px;
        }
        
        .demoMlsScreen .uploadDropZone {
          min-height: 62px;
          padding: 8px 10px;
          align-items: center;
        }
        .demoMlsScreen .uploadDropZone strong {
          font-size: 12px;
          line-height: 1.2;
        }
        .demoMlsScreen .uploadDropZone em {
          font-size: 10px;
          line-height: 1.2;
        }
        .demoMlsScreen .formSection {
          gap: 8px;
        }
        .demoMlsScreen .field span {
          margin-bottom: 4px;
        }

        .affordableUpgradeCard {
          background: #fff6e8;
          border: 2px solid #f2cf82;
        }
        .affordableUpgradeCard h3 {
          color: var(--ink);
          font-weight: 950;
          letter-spacing: .02em;
        }
        .affordableUpgradeCard p {
          font-size: 13px;
          line-height: 1.35;
          margin-top: 8px;
          margin-bottom: 0;
        }
        .affordableUpgradeCard .detailRow {
          padding: 8px 0;
        }
        .affordableUpgradeCard .detailRow strong {
          color: var(--green);
          font-weight: 950;
          font-size: 1.05rem;
        }


        .demoMlsScreen .scanReportButton {
          position: relative;
          z-index: 2;
          margin-top: 14px;
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: .05em;
        }


        .keyTakeawayScreen {
          padding-bottom: 132px;
        }
        .keyInsightsAction {
          position: relative;
          z-index: 5;
          margin-bottom: 18px;
        }
        .affordableUpgradeCard {
          padding: 12px 14px;
        }
        .affordableUpgradeCard p {
          font-size: 12px;
          line-height: 1.28;
          margin-top: 7px;
        }
        .affordableUpgradeCard .detailRow {
          padding: 7px 0;
          font-size: 12px;
        }
        .demoMlsScreen {
          padding-top: 20px;
        }
        .demoMlsScreen .tightSubhead {
          font-size: 12px;
          line-height: 1.28;
          margin-bottom: 10px;
        }
        .demoMlsScreen .mlsPropertyPreview {
          margin-top: 10px;
        }
        .demoMlsScreen .mlsPhotoWrap {
          height: 116px;
        }
        .demoMlsScreen .mlsPropertyPreview > div:not(.mlsPhotoWrap) {
          padding: 8px 10px 9px;
        }
        .demoMlsScreen .heroBadges {
          gap: 5px;
        }
        .demoMlsScreen .heroBadges span {
          padding: 3px 7px;
          font-size: 9px;
        }
        .demoMlsScreen .formSection {
          margin-top: 10px;
          padding: 12px;
          gap: 7px;
        }
        .demoMlsScreen .importOptionsHelp {
          font-size: 11px;
          line-height: 1.25;
          margin-bottom: 0;
        }
        .demoMlsScreen .field input {
          height: 38px;
          font-size: 11px;
        }
        
        
        
        
        .demoMlsScreen .scanReportButton {
          margin-top: 12px;
          margin-bottom: 8px;
        }


        .compactFormScreen {
          padding-bottom: 120px;
        }
        .compactSpecsSection {
          gap: 8px;
          padding: 12px;
        }
        .compactSpecsSection .field input,
        .compactSpecsSection .field select {
          height: 38px;
          font-size: 11px;
        }
        .compactSpecsSection .field span {
          margin-bottom: 4px;
        }
        .cognitionBrainOrb {
          background: transparent;
          box-shadow: none;
          overflow: visible;
        }
        .cognitionBrainIcon {
          width: 116px;
          height: 116px;
          object-fit: contain;
          z-index: 3;
          filter: drop-shadow(0 12px 26px rgba(7,26,44,.18));
        }
        .cognitionBrainOrb .brainRing {
          border-color: rgba(10, 127, 170, .38);
        }
        .recommendationSummaryHero {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          padding: 15px;
          margin-top: 18px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.05);
        }
        .recommendationSummaryHero h3 {
          text-transform: none;
          letter-spacing: 0;
          font-size: 17px;
          margin: 12px 0 6px;
        }
        .recommendationSummaryHero p {
          color: var(--body-muted);
          font-size: 13px;
          line-height: 1.4;
          margin: 0;
        }
        .educationHero {
          border-color: var(--accent-line);
          background: linear-gradient(180deg, var(--surface-tint) 0%, #ffffff 100%);
        }
        .educationHero span {
          color: var(--blue);
          display: block;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .04em;
          text-transform: uppercase;
        }
        .vpsfEducationNote {
          background: var(--surface-tint);
          border-color: var(--accent-line);
        }
        .smartSummaryList {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 9px;
        }
        .smartSummaryList li {
          display: grid;
          grid-template-columns: 18px 1fr;
          gap: 8px;
          color: #344d66;
          font-size: 13px;
          line-height: 1.35;
        }
        .smartSummaryList svg {
          color: var(--green);
          margin-top: 1px;
        }


        .compactMatchHero {
          margin-top: 18px;
          padding: 13px;
        }
        .matchProductList {
          display: grid;
          gap: 10px;
          margin-top: 14px;
        }
        .matchProductCard {
          display: grid;
          grid-template-columns: 48px 1fr;
          gap: 12px;
          align-items: start;
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 15px;
          padding: 12px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.04);
        }
        .matchIcon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          background: var(--selection-tint);
          color: var(--bright-blue);
          border: 1px solid #d7eafa;
        }
        .matchProductCard span {
          display: block;
          color: var(--blue);
          text-transform: uppercase;
          font-size: 10px;
          font-weight: 950;
          margin-bottom: 3px;
        }
        .matchProductCard h3 {
          text-transform: none;
          letter-spacing: 0;
          color: var(--ink);
          font-size: 14px;
          margin-bottom: 4px;
        }
        .matchProductCard p {
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.35;
          margin-bottom: 5px;
        }
        .matchProductCard em {
          color: var(--green);
          font-style: normal;
          font-weight: 950;
          font-size: 12px;
        }


        .rankingTitle {
          color: var(--green);
          text-align: center;
          font-size: 15px;
          margin: 0 0 14px;
          letter-spacing: .08em;
        }
        .matchingProductsScreen,
        .products {
          padding-bottom: 120px;
        }
        .matchingProductsScreen .matchProductList {
          margin-top: 18px;
          padding-bottom: 8px;
        }
        .matchingProductsScreen .primaryButton,
        .matchingProductsScreen .secondaryButton,
        .products .primaryButton {
          position: relative;
          z-index: 3;
        }
        .bottomNav {
          position: sticky;
          bottom: 0;
          z-index: 50;
          margin-left: -22px;
          margin-right: -22px;
          margin-bottom: -82px;
        }


        .matchImage {
          width: 58px;
          height: 58px;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid #d7eafa;
          background: var(--selection-tint);
        }
        .matchImage img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }
        .matchingProductsScreen .matchProductCard {
          grid-template-columns: 58px 1fr;
        }


        .pathHeroCard,
        .upgradePlanCard,
        .costIntroCard,
        .costListCard,
        .comparisonCard {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          padding: 15px;
          margin-top: 18px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.05);
        }
        .pathHeroCard p,
        .costIntroCard p,
        .comparisonCard p {
          color: var(--body-muted);
          font-size: 13px;
          line-height: 1.45;
          margin-bottom: 14px;
        }
        .pathScoreRow {
          display: grid;
          grid-template-columns: 1fr 34px 1fr;
          align-items: center;
          gap: 12px;
          color: var(--green);
          margin-bottom: 13px;
        }
        .pathScoreRow div {
          display: grid;
          gap: 1px;
        }
        .pathScoreRow div:last-child {
          text-align: right;
        }
        .pathScoreRow strong {
          font-size: 30px;
          line-height: 1;
          color: var(--green);
        }
        .pathScoreRow span {
          color: var(--body-muted);
          font-size: 11px;
          font-weight: 850;
        }
        .pathBar {
          position: relative;
          height: 10px;
          border-radius: 999px;
          overflow: hidden;
          background: #e7eef4;
        }
        .pathBar i {
          display: block;
          height: 100%;
          background: var(--green);
          border-radius: 999px;
        }
        .pathBar b {
          position: absolute;
          top: -4px;
          width: 4px;
          height: 18px;
          border-radius: 999px;
          background: var(--gold);
          transform: translateX(-2px);
        }
        .pathLabels {
          display: flex;
          justify-content: space-between;
          margin-top: 6px;
          color: var(--body-muted);
          font-size: 10px;
          font-weight: 850;
        }
        .upgradePlanCard h3,
        .costIntroCard h3,
        .comparisonCard h3 {
          margin-bottom: 11px;
        }
        .upgradeStep {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 8px 0;
          border-bottom: 1px solid #e8eef4;
          font-size: 12px;
          color: #273f59;
        }
        .upgradeStep strong {
          color: var(--green);
          white-space: nowrap;
        }
        .upgradeStep.total {
          border-bottom: 0;
          margin-top: 4px;
          font-weight: 950;
        }
        .costItem {
          display: grid;
          grid-template-columns: 38px 1fr 58px;
          gap: 10px;
          align-items: center;
          padding: 11px 0;
          border-bottom: 1px solid #e8eef4;
        }
        .costItem > div:first-child {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          background: #f4f8fc;
          color: var(--blue);
          display: grid;
          place-items: center;
        }
        .costItem strong {
          display: block;
          color: var(--ink);
          font-size: 13px;
        }
        .costItem span {
          color: var(--body-muted);
          font-size: 11px;
        }
        .costItem em {
          color: var(--red);
          font-style: normal;
          font-size: 11px;
          font-weight: 950;
          text-align: right;
        }
        .costTotal {
          margin-top: 14px;
          padding: 14px;
          border: 1px solid #f1d48b;
          background: #fff6e8;
          border-radius: 12px;
          text-align: center;
        }
        .costTotal span {
          display: block;
          color: var(--body-muted);
          font-size: 11px;
          margin-bottom: 5px;
        }
        .costTotal strong {
          color: var(--red);
          font-size: 24px;
        }
        .comparisonBars {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          align-items: end;
          min-height: 174px;
          margin-top: 14px;
        }
        .comparisonBar {
          display: grid;
          justify-items: center;
          gap: 7px;
          min-width: 0;
        }
        .comparisonBar strong {
          color: var(--green);
          font-size: 15px;
        }
        .comparisonBar div {
          width: 34px;
          height: 112px;
          border-radius: 999px;
          background: #e7eef4;
          display: flex;
          align-items: end;
          overflow: hidden;
        }
        .comparisonBar i {
          width: 100%;
          display: block;
          background: linear-gradient(180deg, var(--bright-blue), var(--blue));
          border-radius: 999px;
        }
        .comparisonBar:first-child i {
          background: linear-gradient(180deg, var(--green-2), var(--green));
        }
        .comparisonBar:last-child i {
          background: linear-gradient(180deg, #8d5cf6, #5c36c9);
        }
        .comparisonBar span {
          color: var(--body-muted);
          font-size: 10px;
          line-height: 1.15;
          text-align: center;
          font-weight: 850;
        }
        .comparisonNote {
          margin-top: 14px;
        }


        .recommendations .recommendationCard:first-of-type,
        .products .productList {
          margin-top: 18px;
        }
        .recommendations .recommendationCard {
          margin-top: 10px;
        }
        .products .productCard {
          margin-top: 0;
        }


        .productLeadFormCard {
          margin-top: 18px;
        }
        .leadFormIntro {
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.35;
          margin: -4px 0 12px;
        }
        .photoUploadSection {
          grid-template-columns: 1fr;
        }
        .homePhotoUpload {
          grid-template-columns: 28px 1fr;
          min-height: 72px;
          border-style: dashed;
          background: var(--surface-tint);
        }
        .homePhotoUpload strong {
          font-size: 12px;
          line-height: 1.25;
        }
        .homePhotoUpload em {
          font-size: 11px;
          line-height: 1.3;
        }


        .inlineDetailsButton {
          appearance: none;
          border: 0;
          background: transparent;
          color: var(--blue);
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 0 0;
          margin: 0;
          font-size: 12px;
          font-weight: 950;
          cursor: pointer;
        }
        .inlineDetailsButton svg {
          stroke-width: 3;
        }


        .contextBanner {
          border: 1px solid #d6e7f7;
          background: #f1f8ff;
          border-radius: 14px;
          padding: 12px 14px;
          margin: 10px 0 14px;
          display: grid;
          gap: 5px;
        }
        .contextBanner strong {
          color: var(--ink);
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: .04em;
        }
        .contextBanner span {
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.3;
        }
        .contextBanner button {
          justify-self: start;
          border: 0;
          background: transparent;
          color: var(--blue);
          font-size: 12px;
          font-weight: 900;
          padding: 3px 0 0;
          cursor: pointer;
        }

        @media (max-width: 540px) {
          .app { padding: 0; }
          .phoneShell { width: 100%; height: 100dvh; border-radius: 0; box-shadow: none; }
          .bannerWrap { border-radius: 0; }
  

        .importOptionsTitle {
          color: var(--navy);
          font-size: 20px;
          font-weight: 950;
          letter-spacing: .01em;
          text-transform: none;
        }
        .demoPropertySelector {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 14px;
          padding: 14px;
          margin-top: 12px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.04);
        }
        .demoPropertySelector h3 {
          color: var(--navy);
          font-size: 13px;
          margin-bottom: 10px;
        }
        .demoPropertyCards {
          display: grid;
          gap: 9px;
        }
        .demoPropertyCards button {
          text-align: left;
          border: 1px solid #dbe6ef;
          background: var(--surface-tint-2);
          border-radius: 12px;
          padding: 11px 12px;
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 3px 10px;
          align-items: center;
        }
        .demoPropertyCards button.active {
          border-color: var(--blue);
          background: var(--selection-tint);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--blue) 10%, transparent);
        }
        .demoPropertyCards strong {
          color: var(--ink);
          font-size: 13px;
        }
        .demoPropertyCards span {
          color: var(--body-muted);
          font-size: 11px;
        }
        .demoPropertyCards em {
          grid-row: 1 / span 2;
          grid-column: 2;
          color: var(--green);
          font-style: normal;
          font-weight: 950;
          font-size: 12px;
        }



        .mlsPhotoWrap {
          position: relative;
          height: 132px;
          overflow: hidden;
        }
        .mlsPhotoWrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          background: #eef4f8;
        }
        .mlsPhotoWrap span {
          position: absolute;
          top: 10px;
          left: 10px;
          background: rgba(7, 26, 44, .92);
          color: #fff;
          border: 1px solid rgba(242, 165, 26, .92);
          border-radius: 999px;
          padding: 5px 10px;
          font-size: 10px;
          font-weight: 950;
          letter-spacing: .08em;
        }
        .importOptionsHelp {
          grid-column: 1 / -1;
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.35;
          margin: -2px 0 2px;
        }

        .mlsPropertyPreview {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          margin-top: 12px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.05);
        }
        .mlsPropertyPreview > div:not(.mlsPhotoWrap) {
          padding: 10px 12px 11px;
        }
        .mlsPropertyPreview strong {
          display: block;
          color: var(--ink);
          font-size: 17px;
          line-height: 1.1;
          margin-bottom: 5px;
        }
        .mlsPropertyPreview p {
          color: var(--body-muted);
          font-size: 12px;
          line-height: 1.35;
          margin: 0 0 9px;
        }
        .uploadDropZone {
          min-height: 76px;
          border-width: 2px;
          background: var(--surface-tint);
        }
        .uploadDropZone strong {
          font-size: 13px;
        }

        .demoBadge {
          width: max-content;
          margin: 0 auto 10px;
          padding: 6px 10px;
          border-radius: 999px;
          background: #fff6df;
          color: #9a6400;
          border: 1px solid #f2d387;
          font-size: 10px;
          font-weight: 950;
          letter-spacing: .08em;
        }
        .demoAssetNote {
          display: grid;
          grid-template-columns: 28px 1fr;
          gap: 10px;
          align-items: start;
          border: 1px solid #cfe6c9;
          background: #f1f8ee;
          border-radius: 14px;
          padding: 14px;
          margin-top: 16px;
        }
        .demoAssetNote svg { color: var(--green); }
        .demoAssetNote strong { color: #164d2b; font-size: 13px; }
        .demoAssetNote p { color: #3f5b48; font-size: 12px; line-height: 1.4; margin: 5px 0 0; }
        .demoFormSection {
          grid-template-columns: 1fr;
        }
        .fieldWithHelp {
          display: grid;
          grid-template-columns: 1fr 34px;
          gap: 8px;
          align-items: center;
        }
        .demoHelpButton {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 2px solid var(--gold);
          background: var(--navy-2);
          color: white;
          font-weight: 950;
          box-shadow: 0 6px 16px rgba(7, 26, 44, 0.18);
        }
        .fakeUpload {
          display: grid;
          grid-template-columns: 28px 1fr 34px;
          gap: 10px;
          align-items: center;
          min-height: 54px;
          border: 1px dashed #b9c8d6;
          background: var(--surface-tint-2);
          border-radius: 10px;
          padding: 10px;
        }
        .fakeUpload > svg { color: var(--blue); }
        .fakeUpload strong { display: block; font-size: 12px; color: var(--ink); }
        .fakeUpload em { display: block; font-size: 11px; color: var(--body-muted); font-style: normal; margin-top: 2px; }
        .demoParsePreview {
          border: 1px solid var(--line);
          background: #fff;
          border-radius: 14px;
          padding: 14px;
          margin-top: 14px;
          box-shadow: 0 8px 20px rgba(9, 33, 59, 0.04);
        }
        .demoParsePreview ul {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 8px;
        }
        .demoParsePreview li {
          display: grid;
          grid-template-columns: 18px 1fr;
          gap: 8px;
          color: #344d66;
          font-size: 12px;
          line-height: 1.35;
        }
        .demoParsePreview svg { color: var(--green); margin-top: 1px; }
        .demoOverlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(7, 26, 44, .45);
          display: grid;
          place-items: center;
          padding: 24px;
        }
        .demoModal {
          width: min(340px, 100%);
          background: #fff;
          border-radius: 18px;
          padding: 18px;
          box-shadow: 0 22px 70px rgba(0,0,0,.28);
          border: 1px solid var(--line);
        }
        .demoModal strong { display: block; font-size: 16px; color: var(--ink); }
        .demoModal p { color: var(--body-muted); font-size: 13px; line-height: 1.45; margin: 8px 0 14px; }


        .scanReportButton {
          text-transform: uppercase;
          letter-spacing: .05em;
        }
        .analyzingScreen {
          min-height: 680px;
          display: grid;
          place-items: center;
          padding-bottom: 42px;
          background:
            radial-gradient(circle at center 38%, rgba(41, 174, 245, .16), transparent 34%),
            linear-gradient(180deg, #ffffff 0%, #f4f8fc 100%);
        }
        .analyzingStage {
          text-align: center;
          width: 100%;
          max-width: 310px;
          margin: 0 auto;
        }
        .brainOrb {
          width: 150px;
          height: 150px;
          margin: 0 auto 26px;
          border-radius: 50%;
          position: relative;
          display: grid;
          place-items: center;
          background:
            radial-gradient(circle at 50% 50%, rgba(242, 165, 26, .22), transparent 36%),
            radial-gradient(circle at 50% 50%, rgba(41, 174, 245, .25), transparent 62%),
            linear-gradient(135deg, var(--navy), var(--navy-2));
          box-shadow:
            0 22px 60px rgba(7, 26, 44, .24),
            inset 0 0 0 2px rgba(255,255,255,.08);
          overflow: visible;
        }
        .brainPulseIcon {
          color: #ffffff;
          z-index: 3;
          filter: drop-shadow(0 0 14px rgba(242, 165, 26, .55));
          animation: brainPulse 1.4s ease-in-out infinite;
        }
        .brainRing {
          position: absolute;
          inset: 10px;
          border-radius: 50%;
          border: 2px solid rgba(242, 165, 26, .62);
          animation: brainOrbit 2.2s linear infinite;
        }
        .brainRing.two {
          inset: 22px;
          border-color: rgba(41, 174, 245, .58);
          animation-duration: 1.6s;
          animation-direction: reverse;
        }
        .brainRing.three {
          inset: -8px;
          border-color: rgba(47, 155, 77, .28);
          animation-duration: 3.4s;
        }
        .analyzingStage h2 {
          font-size: 24px;
          letter-spacing: .11em;
          color: var(--navy);
          margin-bottom: 10px;
        }
        .analyzingStage p {
          color: var(--body-muted);
          font-size: 13px;
          line-height: 1.5;
          margin-bottom: 18px;
        }
        .analysisSteps {
          display: grid;
          gap: 8px;
        }
        .analysisSteps span {
          display: block;
          padding: 10px 12px;
          border: 1px solid #dbe6ef;
          border-radius: 999px;
          background: rgba(255,255,255,.82);
          color: #27435f;
          font-size: 12px;
          font-weight: 800;
          animation: stepGlow 1.8s ease-in-out infinite;
        }
        .analysisSteps span:nth-child(2) { animation-delay: .35s; }
        .analysisSteps span:nth-child(3) { animation-delay: .7s; }

        @keyframes brainPulse {
          0%, 100% { transform: scale(1); opacity: .92; }
          50% { transform: scale(1.12); opacity: 1; }
        }
        @keyframes brainOrbit {
          0% { transform: rotate(0deg) scale(1); opacity: .72; }
          50% { transform: rotate(180deg) scale(1.06); opacity: 1; }
          100% { transform: rotate(360deg) scale(1); opacity: .72; }
        }
        @keyframes stepGlow {
          0%, 100% { box-shadow: 0 0 0 rgba(41,174,245,0); transform: translateY(0); }
          50% { box-shadow: 0 8px 22px rgba(41,174,245,.14); transform: translateY(-1px); }
        }

        .bottomNav { position: sticky; }
        }
        .screen > .bottomNav { display: none; }
        .phoneShell > .bottomNav { position: relative; flex: 0 0 62px; width: 100%; margin: 0; }
        .screen.withNav { padding-bottom: 24px; }
        .categoryLinks { display: grid; margin-bottom: 20px; }
        .categoryLinks button { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 18px 0; border: 0; border-bottom: 1px solid var(--line); background: transparent; color: var(--ink); text-align: left; font-size: 16px; font-weight: 750; }
        .categoryLinks small { display: block; margin-top: 4px; color: var(--body-muted); font-size: 13px; font-weight: 400; }
        .costPlanningList { display: grid; gap: 16px; }
        .costPlanningItem, .costPlanningTotal { margin-top: 16px; }
        .costPlanningItem h3, .costPlanningTotal h3 { text-transform: none; }
        .costMeta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 14px 0; }
        .costMeta span, .costTypical { border: 1px solid #cfe1e4; border-radius: 12px; background: #f4faf9; padding: 11px 13px; }
        .costMeta b, .costTypical span { display: block; color: #526b78; font-size: 11px; letter-spacing: .05em; text-transform: uppercase; }
        .costTypical { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 2px 12px; margin: 12px 0; }
        .costTypical b { color: #124f35; font-size: 21px; }
        .costTypical em { grid-column: 1 / -1; color: #087f65; font-size: 12px; font-style: normal; font-weight: 700; text-transform: capitalize; }
        .costRange { display: block; margin: 12px 0; color: var(--blue); font-size: 21px; line-height: 1.3; overflow-wrap: anywhere; }
        .futureCostScreen > *, .categoryDirectory > * { flex-shrink: 0; }
        .futureCostScreen details { margin-top: 14px; font-size: 13px; line-height: 1.5; }
        .futureCostScreen summary { cursor: pointer; color: var(--blue); font-weight: 700; }
        .futureCostScreen details h4 { margin: 16px 0 6px; }
        .futureCostScreen details small { display: block; color: #647985; margin-top: 3px; }
        .futureCostScreen li { margin: 8px 0; }
        .futureCostScreen a { color: var(--blue); }
        @media (max-width: 520px) { .costMeta { grid-template-columns: 1fr; } }
        .educationVideoCard.isExpanded { width: 100%; height: 100dvh; }
        .educationVideoControls { flex: 0 0 auto; padding-bottom: max(8px, env(safe-area-inset-bottom)); }
        .videoRotate { display: none !important; }
        @media (max-width: 600px) and (orientation: portrait) {
          .videoRotate { display: grid !important; }
          .educationVideoCard.isExpanded.userLandscape { inset: auto; top: 0; left: 100vw; width: 100dvh; height: 100vw; transform: rotate(90deg); transform-origin: top left; }
          .educationVideoCard.isExpanded.userLandscape .educationVideoFrame { width: 100%; }
        }
        .videoExit { position: absolute; top: 12px; right: 12px; z-index: 2; display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid #fff; border-radius: 4px; background: #202938; color: #fff; }
      `}</style>
    </main>
  );
}
