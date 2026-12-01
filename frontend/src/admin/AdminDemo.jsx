import {Dashboard, SystemSettings, ReportDeliveryActivity} from './AdminOverview';
import {filterProducts,downloadCsv,screenLabel,settleAdminReads} from './adminData';
import {createAdminProduct,logoutAdmin} from '../api/client';
import LeadReports from "./LeadReports.jsx";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { getAdminProductClicks, getAdminProducts, getAdminPropertyQueries, loginAdmin, updateProductWeighting } from "../api/client";
import cognitionIcon from "../assets/cognition-icon.png";
import ScoresAndWeighting from "./ScoresAndWeighting";
import EcoTips from "./EcoTips";
import CertificationLibrary from "./CertificationLibrary";
import ProductMetadataEditor from "./ProductMetadataEditor";
import {
  BarChart3,
  BookOpen,
  Building2,
  ChevronDown,
  Download,
  Edit3,
  FileText,
  Gauge,
  Home,
  Layers,
  LineChart,
  Package,
  Plus,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Users,
  Zap
} from "lucide-react";

const PILLARS = ["Energy", "Water", "Health", "Resilience", "Carbon", "Financial", "Community"];

function Badge({ children, tone }) {
  return <span className={`badge ${tone || ""}`}>{children}</span>;
}

function WeightSelect({ value, onChange, disabled }) {
  return (
    <select
      disabled={disabled}
      aria-label="Recommendation weighting"
      className={`weightSelect ${value.toLowerCase()}`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option>Priority</option>
      <option>Standard</option>
      <option>Downgrade</option>
      <option>Hidden</option>
    </select>
  );
}

function Sidebar({ active, setActive }) {
  const navRef = useRef(null);
  useEffect(() => {
    if (window.innerWidth <= 700 && navRef.current) {
      const selected = navRef.current.querySelector(".active");
      if (selected) navRef.current.scrollLeft = selected.offsetLeft - navRef.current.clientWidth / 2 + selected.clientWidth / 2;
    }
  }, [active]);
  const items = [
    ["Dashboard", Gauge],
    ["Properties", Home],
    ["Scores and Weighting", Layers],
    ["Products", Package],
    ["Eco-Tips", BookOpen],
    ["Certifications", Shield],
    ["Activity", Users],
    ["Reports", BarChart3],
    ["Settings", Settings]
  ];

  return (
    <aside className="adminSidebar">
      <div className="adminLogo cognitionAdminLogo">
        <img
          src={cognitionIcon}
          alt="COGNITION"
          className="adminLogoIcon"
        />
        <strong>COGNITION</strong>
        <span>VPSF ADMIN</span>
      </div>

      <nav ref={navRef}>
        {items.map(([label, Icon]) => (
          <button
            key={label}
            className={active === label ? "active" : ""}
            onClick={() => setActive(label)}
          >
            <Icon size={18} /> {label}
          </button>
        ))}
      </nav>

      <div className="adminUser">
        <div>AD</div>
        <span>
          <strong>Admin User</strong>
          Authenticated session
        </span>
      </div>
    </aside>
  );
}

function Header({ active, onRefresh, loading }) {
  return (
    <header className="adminHeader">
      <div>
        <h1>{active === "Brand Weighting" ? "Product Recommendation Manager" : active}</h1>
        <p>
          {active === "Brand Weighting"
            ? "Manage brand and product priority weighting across the seven VPSF pillars."
            : active === "Scores and Weighting"
              ? "Inspect and publish the seven-pillar scoring model."
            : active === "Reports" ? "Review inquiries and build reports from saved product requests." : "VPSF administration"}
        </p>
      </div>
      {["Properties", "Products", "Brand Weighting"].includes(active) && <div className="headerActions">
        <button onClick={onRefresh} disabled={loading}>{loading ? 'Refreshing...' : 'Refresh data'}</button>
      </div>}
    </header>
  );
}

function formatDate(value) {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function scoreTone(score) {
  if (score == null) return "gray";
  if (score >= 700) return "green";
  if (score >= 500) return "gold";
  return "red";
}

function contactSummary(query) {
  if (!query.leadName && !query.leadEmail) return "None";
  return [query.leadName, query.leadEmail].filter(Boolean).join(" / ");
}

function BrandWeighting({ products, setProducts, passcode }) {
  const [pillar, setPillar] = useState("All");
  const [query,setQuery]=useState(''),[status,setStatus]=useState(''),[error,setError]=useState(''),[adding,setAdding]=useState(false),[creating,setCreating]=useState(false);
  const pending=useRef(new Set());
  const [pendingIds,setPendingIds]=useState([]);
  const [newProduct,setNewProduct]=useState({brand:'',product:'',pillar:'Energy',category:'',summary:''});
  const filtered=useMemo(()=>filterProducts(products,pillar,query),[pillar,products,query]);
  async function updateWeight(target,weight){
    if (!target.id || pending.current.has(target.id)) return;
    pending.current.add(target.id);setPendingIds([...pending.current]);setError('');setStatus('');
    try { const saved=await updateProductWeighting(target.id,weight,passcode);
      setProducts(current=>current.map(item=>item.id===target.id?{...item,weight:saved.weight}:item));
      setStatus(`${target.product}: ${saved.weight} saved.`);
    } catch(e){setError(`Could not save ${target.product}: ${e.message}. The previous weighting is unchanged.`);}
    finally{pending.current.delete(target.id);setPendingIds([...pending.current]);}
  }
  async function addProduct(event){
    event.preventDefault();if(creating)return;setCreating(true);setError('');
    try{const saved=await createAdminProduct(passcode,newProduct);setProducts(current=>[...current,saved]);setAdding(false);setNewProduct({brand:'',product:'',pillar:'Energy',category:'',summary:''});setStatus('Product added as Hidden. Configure its matching metadata before making it available.');}
    catch(e){setError(e.message);}finally{setCreating(false);}
  }

  const counts = products.reduce(
    (acc, item) => {
      acc[item.weight] = (acc[item.weight] || 0) + 1;
      return acc;
    },
    { Priority: 0, Standard: 0, Downgrade: 0, Hidden: 0 }
  );

  return (
    <div className="managerLayout">
      <main>
        {error&&<p role="alert">{error}</p>}{status&&<p role="status">{status}</p>}
        {adding&&<form className="panel contentEditor" onSubmit={addProduct} style={{padding:20}}><h2>Add product</h2>{['brand','product','category','summary'].map(key=><label key={key} style={{display:'block'}}>{key}<input required={key!=='summary'} maxLength={key==='summary'?4000:key==='brand'?160:key==='category'?120:255} value={newProduct[key]} onChange={e=>setNewProduct(p=>({...p,[key]:e.target.value}))}/></label>)}<label>Pillar<select value={newProduct.pillar} onChange={e=>setNewProduct(p=>({...p,pillar:e.target.value}))}>{PILLARS.map(p=><option key={p}>{p}</option>)}</select></label><button disabled={creating} type="submit">{creating?'Adding...':'Create hidden product'}</button></form>}
        <div className="toolbar">
          <label><Search size={16} /><input placeholder="Search brand or product..." value={query} onChange={event=>setQuery(event.target.value)}/></label>
          <div className="pillarFilters">
            {["All", ...PILLARS].map((item) => (
              <button key={item} className={pillar === item ? "active" : ""} onClick={() => setPillar(item)}>
                {item}
              </button>
            ))}
          </div>
        </div>

        <section className="tablePanel">
          <div className="tablePanelHeader">
            <div>
              <Building2 size={34} />
              <span>
                <h2>{pillar === "All" ? "All Recommendation Products" : `${pillar} Products`}</h2>
                <p>Priority breaks ties between relevant matches. Hidden products are excluded. Changes save immediately.</p>
              </span>
            </div>
            <button onClick={()=>setAdding(v=>!v)}><Plus size={16} /> {adding?"Cancel new product":"Add Product"}</button>
          </div>

          <table>
            <thead>
              <tr>
                <th>Brand</th>
                <th>Product</th>
                <th>Pillar</th>
                <th>Category</th>
                <th>Weighting</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {!filtered.length&&<tr><td colSpan="6">No products match these filters.</td></tr>}
              {filtered.map((item) => (
                <tr key={`${item.brand}-${item.product}`} className={item.weight === "Hidden" ? "mutedRow" : ""}>
                  <td><strong>{item.brand}</strong></td>
                  <td>{item.product}</td>
                  <td>{item.pillar}</td>
                  <td>{item.category}</td>
                  <td><WeightSelect value={item.weight} disabled={pendingIds.includes(item.id)} onChange={(weight) => updateWeight(item, weight)} /></td>
                  <td><button disabled={pendingIds.includes(item.id)} onClick={() => updateWeight(item,item.weight === "Hidden"?"Standard":"Hidden")}>{pendingIds.includes(item.id)?"Saving...":item.weight === "Hidden"?"Restore":"Hide"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>

      <aside className="rightRail">
        <Panel title="Weighting Summary">
          <SummaryLine tone="green" label="Priority Products" value={counts.Priority} />
          <SummaryLine tone="gray" label="Standard Products" value={counts.Standard} />
          <SummaryLine tone="red" label="Downgraded Products" value={counts.Downgrade} />
          <SummaryLine tone="dark" label="Hidden Products" value={counts.Hidden} />
        </Panel>

        <Panel title="Pillar Breakdown">
          {PILLARS.map((item) => (
            <SummaryLine key={item} tone="blue" label={item} value={products.filter((p) => p.pillar === item).length} />
          ))}
        </Panel>

        <Panel title="Catalog coverage">
          <p>{products.filter(p=>p.weight!=='Hidden').length} available products across {new Set(products.filter(p=>p.weight!=='Hidden').map(p=>p.brand)).size} brands. Counts describe the catalog, not impressions or placement share.</p>
        </Panel>
      </aside>
    </div>
  );
}

function Properties({ queries, productClicks, isLoading }) {
  if (isLoading) {
    return <section className="emptyPanel">Loading property query data...</section>;
  }

  return (
    <section className="tablePanel fullPanel">
      <div className="tablePanelHeader">
        <div><Home size={30} /><span><h2>Property Queries</h2><p>Latest 250 stored searches, funnel depth, scores, product clicks, and product-info requests. Export includes the displayed rows.</p></span></div>
        <button onClick={()=>downloadCsv('vpsf-property-queries.csv',['Address','City','State','ZIP','Score','Screen','Product clicks','Lead contact','Lead product','Updated'],queries.map(q=>[q.address,q.city,q.state,q.zip,q.vpsfScore,screenLabel(q.maxScreen,q.maxScreenLabel),q.productClicks,contactSummary(q),q.leadProductId,q.updatedAt]))}><Download size={16} /> Export CSV</button>
      </div>
      <table className="spreadsheetTable">
        <thead>
          <tr>
            <th>Address</th>
            <th>Market</th>
            <th>ZIP</th>
            <th>VPSF Score</th>
            <th>Furthest Screen</th>
            <th>Product Clicks</th>
            <th>Product Info Lead</th>
            <th>Lead Product</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {queries.map((item) => (
            <tr key={item.id}>
              <td><strong>{item.address || "Unknown"}</strong><small>{item.source}</small></td>
              <td>{[item.city, item.state].filter(Boolean).join(", ") || "Unknown"}</td>
              <td>{item.zip || "Unknown"}</td>
              <td><Badge tone={scoreTone(item.vpsfScore)}>{item.vpsfScore ?? "Not scored"}</Badge></td>
              <td>{screenLabel(item.maxScreen,item.maxScreenLabel)} <small>Screen {item.maxScreen}</small></td>
              <td>{item.productClicks}</td>
              <td>{contactSummary(item)}</td>
              <td>{item.leadProductId || "None"}</td>
              <td>{formatDate(item.updatedAt)}</td>
            </tr>
          ))}
          {!queries.length && (
            <tr>
              <td colSpan="9">No property queries have been stored yet.</td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="subTable">
        <h3>Recent Product Clicks</h3>
        <table className="spreadsheetTable">
          <thead><tr><th>Product</th><th>Pillar</th><th>Context</th><th>Query ID</th><th>Clicked</th></tr></thead>
          <tbody>
            {productClicks.slice(0, 12).map((item) => (
              <tr key={item.id}>
                <td><strong>{item.productName || item.productId}</strong></td>
                <td>{item.pillar || "Unknown"}</td>
                <td>{item.context}</td>
                <td>{item.queryId || "None"}</td>
                <td>{formatDate(item.createdAt)}</td>
              </tr>
            ))}
            {!productClicks.length && (
              <tr>
                <td colSpan="5">No product clicks recorded yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Panel({ title, children }) {
  return <section className="sidePanel"><h3>{title}</h3>{children}</section>;
}

function SummaryLine({ label, value, tone }) {
  return <div className="summaryLine"><i className={tone} /><span>{label}</span><strong>{value}</strong></div>;
}

function MiniBar({ label, value }) {
  return (
    <div className="miniBar">
      <span>{label}</span>
      <div><i style={{ width: `${value}%` }} /></div>
      <strong>{value}%</strong>
    </div>
  );
}

export default function AdminDemo() {
  const [passcode, setPasscode] = useState("");
  const [adminToken, setAdminToken] = useState(window.sessionStorage.getItem("vpsf_admin_session") || "");
  const isUnlocked = Boolean(adminToken);
  const [passcodeError, setPasscodeError] = useState("");
  const [active, setActive] = useState("Properties");
  const [visited, setVisited] = useState(["Properties"]);
  const [certificationRevision, setCertificationRevision] = useState(0);
  const [products, setProducts] = useState([]);
  const [queries, setQueries] = useState([]);
  const [productClicks, setProductClicks] = useState([]);
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [dataErrors,setDataErrors]=useState([]);

  useEffect(() => {
    if (!isUnlocked) return;
    let isMounted = true;
    setIsLoadingAdmin(true);
    settleAdminReads({products:()=>getAdminProducts(adminToken),queries:()=>getAdminPropertyQueries(adminToken),clicks:()=>getAdminProductClicks(adminToken)}).then(({data,errors,unauthorized})=>{
      if(!isMounted)return;
      if(unauthorized){setDataErrors(['Your session expired. Sign out and sign in again; unsaved edits are retained until you leave.']);return;}
      if(data.products)setProducts(data.products);
      if(data.queries)setQueries(data.queries);
      if(data.clicks)setProductClicks(data.clicks);
      setDataErrors(errors);
    }).finally(()=>{if(isMounted)setIsLoadingAdmin(false);});
    return () => {
      isMounted = false;
    };
  }, [adminToken, isUnlocked, refresh]);

  const unlockAdmin = async (event) => {
    event.preventDefault();
    try {
      const { token } = await loginAdmin(passcode);
      window.sessionStorage.setItem("vpsf_admin_session", token);
      setAdminToken(token);
      setPasscode("");
      setPasscodeError("");
    } catch (error) {
      setPasscodeError(error.message);
    }
  };

  async function signOut(){
    if(!window.confirm('Sign out? Any unsaved admin edits will be discarded.'))return;
    try{await logoutAdmin(adminToken);}catch(e){if(e.status!==401){setDataErrors([`Sign out failed: ${e.message}`]);return;}}
    window.sessionStorage.removeItem('vpsf_admin_session');setAdminToken('');setProducts([]);setQueries([]);setProductClicks([]);setVisited(['Properties']);setActive('Properties');setDataErrors([]);
  }
  const sections = {
    Dashboard: <Dashboard token={adminToken}/>,
    Properties: <Properties queries={queries} productClicks={productClicks} isLoading={isLoadingAdmin} />,
    "Scores and Weighting": <ScoresAndWeighting token={adminToken} certificationRevision={certificationRevision} />,
    Products: <><BrandWeighting products={products} setProducts={setProducts} passcode={adminToken} /><ProductMetadataEditor products={products} setProducts={setProducts} token={adminToken}/></>,
    "Eco-Tips": <EcoTips token={adminToken}/>,
    Certifications: <CertificationLibrary token={adminToken} onPublished={() => setCertificationRevision(v => v + 1)}/>,
    Activity: <Dashboard token={adminToken} activity/>,
    Reports: <><LeadReports products={products} token={adminToken}/><ReportDeliveryActivity token={adminToken}/></>,
    Settings: <SystemSettings token={adminToken} onLogout={signOut}/>
  };

  if (!isUnlocked) {
    return (
      <div className="adminLogin">
        <form onSubmit={unlockAdmin}>
          <img src={cognitionIcon} alt="COGNITION" />
          <h1>VPSF Admin</h1>
          <p>Enter the admin passcode to view property query data.</p>
          <input
            type="password"
            value={passcode}
            onChange={(event) => setPasscode(event.target.value)}
            placeholder="Passcode"
            autoFocus
          />
          {passcodeError && <span>{passcodeError}</span>}
          <button className="primary">Unlock Admin</button>
        </form>
        <style>{`
          * { box-sizing: border-box; }
          body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #071a2c; color: #0a2340; }
          .adminLogin { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #071a2c; }
          .adminLogin form { width: min(420px, 100%); display: grid; gap: 14px; padding: 30px; background: #fff; border: 1px solid #dfe7f0; border-radius: 12px; box-shadow: 0 18px 50px rgba(0,0,0,.22); }
          .adminLogin img { width: 52px; height: 52px; }
          .adminLogin h1 { margin: 0; font-size: 30px; }
          .adminLogin p { margin: 0 0 8px; color: #506179; }
          .adminLogin input { height: 46px; border: 1px solid #ccd9e8; border-radius: 8px; padding: 0 12px; font: inherit; }
          .adminLogin span { color: #d8262f; font-size: 13px; font-weight: 800; }
          .adminLogin button { height: 46px; border: 0; border-radius: 8px; background: #126fd2; color: #fff; font-weight: 900; cursor: pointer; }
        `}</style>
      </div>
    );
  }

  return (
    <div className="adminApp">
      <Sidebar active={active} setActive={next => {
        setVisited(current => current.includes(next) ? current : [...current, next]);
        setActive(next);
      }} />
      <main className="adminMain">
        <div style={{textAlign:"right",padding:"8px 24px"}}><button onClick={signOut}>Sign out</button></div>
        <Header active={active} onRefresh={() => setRefresh(v => v + 1)} loading={isLoadingAdmin} />
        <div className="adminContent">
          {dataErrors.length>0&&<div role="alert"><p>Some data could not be refreshed. Previously loaded records are retained.</p>{dataErrors.map(e=><p key={e}>{e}</p>)}<button onClick={()=>setRefresh(v=>v+1)} disabled={isLoadingAdmin}>Retry data load</button></div>}
          <p className="adminCacheNote">Loaded sections stay available during this session. Use Reload or Refresh for updates from other sessions. Unsaved edits are retained when switching sections.</p>
          {visited.map(name => <div key={`${adminToken}:${name}`} hidden={name !== active}>{sections[name]}</div>)}
        </div>
      </main>

      <style>{`
        :root {
          --navy: #071a2c;
          --navy2: #0c2d4b;
          --blue: #126fd2;
          --bright: #29aef5;
          --green: #219653;
          --red: #d8262f;
          --gold: #f2a51a;
          --muted: #607089;
          --line: #dfe7f0;
          --soft: #f5f8fc;
          --card: #ffffff;
        }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: var(--soft); color: #0a2340; }
        button, input { font: inherit; }
        .adminApp { min-height: 100vh; display: grid; grid-template-columns: 260px 1fr; background: #f6f9fd; }
        .adminSidebar { background: linear-gradient(180deg, #071a2c, #0b2d4c); color: #fff; padding: 24px 12px; display: flex; flex-direction: column; gap: 24px; }
        .adminLogo { display: grid; grid-template-columns: 50px 1fr; column-gap: 10px; align-items: center; padding: 0 8px 20px; }
        .adminLogo div { width: 46px; height: 46px; border-radius: 12px; border: 2px solid #2f93ff; display: grid; place-items: center; color: #f2c94c; }
        .adminLogo strong { font-size: 32px; line-height: .8; letter-spacing: .02em; }
        .adminLogo span { grid-column: 2; font-size: 13px; letter-spacing: .42em; font-weight: 800; }
        .adminSidebar nav { display: grid; gap: 6px; }
        .adminSidebar nav button { border: 0; color: #d8e8f8; background: transparent; display: flex; align-items: center; gap: 12px; padding: 13px 14px; border-radius: 10px; cursor: pointer; text-align: left; }
        .adminSidebar nav button.active { background: linear-gradient(90deg, #126fd2, #0d84f2); color: #fff; font-weight: 800; }
        .adminUser { margin-top: auto; border-top: 1px solid rgba(255,255,255,.18); padding: 18px 8px 0; display: flex; gap: 10px; align-items: center; }
        .adminUser div { width: 40px; height: 40px; border-radius: 999px; background: var(--blue); display: grid; place-items: center; font-weight: 900; }
        .adminUser span { display: grid; font-size: 12px; color: #c9d8e6; }
        .adminUser strong { color: #fff; font-size: 14px; }
        .adminMain { min-width: 0; }
        .adminMain button { min-height:40px; border:1px solid #ccd9e8; border-radius:7px; padding:8px 14px; background:#fff; color:#126fd2; font-weight:700; cursor:pointer; }
        .adminMain button:disabled { opacity:.55; cursor:wait; }
        .adminMain button:focus-visible { outline:3px solid #29aef5; outline-offset:2px; }
        .adminMain .panel dt { margin-top:14px; color:#607089; font-size:13px; }
        .adminMain .panel dd { margin:4px 0 0; overflow-wrap:anywhere; font-weight:600; }
        .adminCacheNote { color:#607089; font-size:13px; line-height:1.5; }
        .adminMain [role="alert"] { border-left:3px solid #d8262f; padding:10px 14px; background:#fff4f4; margin-bottom:16px; }

        .adminHeader { height: 112px; padding: 28px 32px; display: flex; align-items: start; justify-content: space-between; gap: 24px; border-bottom: 1px solid var(--line); background: #fff; }
        .adminHeader h1 { margin: 0 0 6px; font-size: 30px; letter-spacing: -.03em; }
        .adminHeader p { margin: 0; color: #40506a; }
        .headerActions { display: flex; gap: 12px; }
        .headerActions button, .tablePanelHeader button { height: 44px; border: 1px solid #cfe0f1; color: var(--blue); background: #fff; border-radius: 8px; padding: 0 18px; display: inline-flex; align-items: center; gap: 9px; font-weight: 800; cursor: pointer; }
        .headerActions .primary { background: var(--blue); color: #fff; border-color: var(--blue); }
        .adminContent { padding: 26px 32px; }
        .managerLayout { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 22px; }
        .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 22px; }
        .toolbar label { width: 330px; height: 44px; border: 1px solid #ccd9e8; background: #fff; border-radius: 8px; display: flex; align-items: center; gap: 9px; padding: 0 12px; color: #68788e; }
        .toolbar input { border: 0; outline: 0; width: 100%; }
        .pillarFilters { display: flex; flex-wrap: wrap; gap: 8px; }
        .pillarFilters button { height: 40px; border: 1px solid #cfe0f1; background: #fff; color: #22344c; border-radius: 8px; padding: 0 14px; font-weight: 700; cursor: pointer; }
        .pillarFilters button.active { background: var(--blue); border-color: var(--blue); color: #fff; }
        .tablePanel, .fullPanel, .sidePanel, .metric, .panel, .reportCard, .emptyPanel { background: #fff; border: 1px solid var(--line); border-radius: 12px; box-shadow: 0 10px 28px rgba(9,33,59,.04); }
        .tablePanelHeader { padding: 22px; border-bottom: 1px solid var(--line); display: flex; justify-content: space-between; gap: 18px; align-items: center; }
        .tablePanelHeader > div { display: flex; align-items: center; gap: 14px; color: var(--blue); }
        .tablePanelHeader h2 { margin: 0 0 4px; font-size: 17px; color: #0a2340; text-transform: uppercase; letter-spacing: .03em; }
        .tablePanelHeader p { margin: 0; color: #506179; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; font-size: 14px; }
        th { color: #071a2c; font-size: 12px; text-align: left; padding: 14px 22px; background: #fbfdff; border-bottom: 1px solid var(--line); }
        td { padding: 16px 22px; border-bottom: 1px solid var(--line); color: #102842; }
        td small { display: block; margin-top: 4px; color: #607089; font-size: 12px; }
        tr:last-child td { border-bottom: 0; }
        .subTable { border-top: 1px solid var(--line); padding-top: 18px; }
        .subTable h3 { margin: 0; padding: 0 22px 14px; font-size: 14px; text-transform: uppercase; letter-spacing: .04em; }
        .weightSelect { min-width: 160px; height: 38px; border: 1px solid #d4e0ec; background: #fff; border-radius: 8px; padding: 0 12px; font-size: 13px; font-weight: 900; text-transform: uppercase; }
        .weightSelect span, .summaryLine i { width: 11px; height: 11px; border-radius: 999px; display: inline-block; }
        .priority span, .green { background: var(--green); }
        .standard span, .gray { background: #9ba8b9; }
        .downgrade span, .red { background: var(--red); }
        .dark { background: #263449; }
        .blue { background: var(--blue); }
        .iconButton { border: 0; color: var(--blue); background: transparent; cursor: pointer; }
        .rightRail { display: grid; gap: 14px; align-content: start; }
        .sidePanel { padding: 18px; }
        .sidePanel h3 { margin: 0 0 16px; font-size: 14px; text-transform: uppercase; letter-spacing: .04em; }
        .summaryLine { display: grid; grid-template-columns: 14px 1fr auto; gap: 10px; align-items: center; padding: 8px 0; font-size: 14px; color: #263449; }
        .miniBar { display: grid; grid-template-columns: 92px 1fr 38px; gap: 9px; align-items: center; margin: 12px 0; font-size: 13px; }
        .miniBar div { height: 8px; border-radius: 999px; background: #e8eef5; overflow: hidden; }
        .miniBar i { height: 100%; display: block; border-radius: 999px; background: var(--blue); }
        .miniBar strong { text-align: right; }
        .finePrint { color: #708096; font-size: 12px; line-height: 1.4; }
        .gridPage { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
        .metric { padding: 18px; display: grid; gap: 7px; }
        .metric svg { color: var(--blue); }
        .metric span { color: #596a80; font-size: 13px; }
        .metric strong { font-size: 32px; }
        .metric em { color: var(--green); font-style: normal; font-size: 12px; font-weight: 800; }
        .panel { padding: 20px; }
        .panel.wide { grid-column: span 2; }
        .activityList p { border-bottom: 1px solid var(--line); padding: 10px 0; margin: 0; color: #40506a; }
        .reportCard { padding: 18px; display: grid; gap: 8px; }
        .reportCard svg { color: var(--blue); }
        .reportCard h2 { margin: 0; font-size: 16px; }
        .reportCard p { margin: 0; color: #617189; }
        .reportCard strong { font-size: 24px; }
        .badge { display: inline-flex; align-items: center; justify-content: center; border-radius: 999px; padding: 4px 9px; font-size: 12px; font-weight: 900; background: #eef4fb; color: var(--blue); }
        .badge.green { background: #e7f7ee; color: var(--green); }
        .badge.gold { background: #fff5de; color: #9a6400; }
        .badge.red { background: #ffe9e9; color: var(--red); }
        .emptyPanel { height: 460px; display: grid; place-items: center; text-align: center; padding: 40px; color: #52657a; }
        .emptyPanel svg { color: var(--blue); }
        .spreadsheetTable th, .spreadsheetTable td { white-space: nowrap; font-size: 13px; }

        .deleteButton {
          border: 1px solid #ffd4d4;
          background: #fff2f2;
          color: var(--red);
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 12px;
          font-weight: 900;
          cursor: pointer;
        }
        .mutedRow {
          opacity: .55;
        }
        .reportsPage {
          display: grid;
          gap: 22px;
        }
        .customReportGrid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }
        .customReportCard {
          background: #fff;
          border: 1px solid var(--line);
          border-radius: 12px;
          box-shadow: 0 10px 28px rgba(9,33,59,.04);
          padding: 22px;
        }
        .customReportCard h2 {
          margin: 0 0 6px;
          font-size: 18px;
        }
        .customReportCard p {
          color: #607089;
          margin: 0 0 16px;
          line-height: 1.4;
        }
        .customReportCard label {
          display: grid;
          gap: 6px;
          margin-top: 13px;
          color: #263449;
          font-size: 13px;
          font-weight: 800;
        }
        .customReportCard input,
        .customReportCard select {
          width: 100%;
          height: 42px;
          border: 1px solid #ccd9e8;
          border-radius: 8px;
          padding: 0 12px;
          background: #fbfdff;
          color: #102842;
          font-weight: 650;
        }
        .primaryReportButton {
          height: 44px;
          margin-top: 16px;
          border: 0;
          background: var(--blue);
          color: white;
          border-radius: 8px;
          padding: 0 18px;
          font-weight: 900;
          cursor: pointer;
        }
        .matchedProductBox {
          border: 1px solid #dfe7f0;
          background: #f8fbfe;
          border-radius: 10px;
          padding: 12px;
          margin-top: 13px;
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          align-items: center;
        }
        .matchedProductBox strong {
          width: 100%;
          font-size: 12px;
          color: #263449;
          text-transform: uppercase;
          letter-spacing: .04em;
        }
        .matchedProductBox span {
          background: #eef7ff;
          color: var(--blue);
          border: 1px solid #d0e6fb;
          border-radius: 999px;
          padding: 6px 10px;
          font-size: 12px;
          font-weight: 850;
        }
        .matchedProductBox em {
          color: #607089;
          font-style: normal;
          font-size: 13px;
        }
        .assemblingReport {
          min-height: 210px;
          display: grid;
          place-items: center;
          text-align: center;
          background: #fff;
          border: 1px solid var(--line);
          border-radius: 12px;
          box-shadow: 0 10px 28px rgba(9,33,59,.04);
          padding: 28px;
        }
        .assemblingReport h2 {
          margin: 14px 0 4px;
          color: #071a2c;
        }
        .assemblingReport p {
          margin: 0;
          color: #607089;
        }
        .reportSpinner {
          width: 58px;
          height: 58px;
          border-radius: 999px;
          border: 5px solid #dcecfb;
          border-top-color: var(--blue);
          animation: adminSpin 1s linear infinite;
        }
        .leadPreviewPanel {
          overflow-x: auto;
        }
        @keyframes adminSpin {
          to { transform: rotate(360deg); }
        }

        
        .fullWidthLeadPreview {
          width: 100%;
          grid-column: 1 / -1;
          max-width: 100%;
        }
        .fullWidthLeadPreview table {
          width: 100%;
          min-width: 1200px;
        }


        .prospectAnalysisPanel {
          background: #fff;
          border: 1px solid var(--line);
          border-radius: 12px;
          box-shadow: 0 10px 28px rgba(9,33,59,.04);
          padding: 22px;
          width: 100%;
          grid-column: 1 / -1;
        }
        .prospectHeader {
          display: flex;
          justify-content: space-between;
          gap: 18px;
          align-items: start;
          margin-bottom: 18px;
        }
        .prospectHeader h2 {
          margin: 0 0 5px;
          font-size: 20px;
        }
        .prospectHeader p {
          margin: 0;
          color: #607089;
        }
        .prospectGrid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
        }
        .prospectCard {
          border: 1px solid #dfe7f0;
          background: #fbfdff;
          border-radius: 12px;
          padding: 16px;
          min-height: 210px;
        }
        .prospectCard span {
          display: block;
          color: var(--blue);
          text-transform: uppercase;
          letter-spacing: .06em;
          font-size: 11px;
          font-weight: 950;
          margin-bottom: 9px;
        }
        .prospectCard strong {
          display: block;
          color: #071a2c;
          font-size: 20px;
          line-height: 1.15;
          margin-bottom: 12px;
        }
        .prospectCard p {
          color: #607089;
          font-size: 13px;
          line-height: 1.4;
          margin: 12px 0 0;
        }
        .regionChips {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }
        .regionChips em {
          font-style: normal;
          color: #0a2340;
          background: #eef7ff;
          border: 1px solid #d0e6fb;
          border-radius: 999px;
          padding: 6px 9px;
          font-size: 12px;
          font-weight: 850;
        }
        .roofAgeMeter {
          height: 14px;
          border-radius: 999px;
          background: #e8eef5;
          overflow: hidden;
          margin: 8px 0 10px;
        }
        .roofAgeMeter i {
          display: block;
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, var(--green), var(--gold), var(--red));
        }
        .leadTempWrap {
          display: grid;
          grid-template-columns: 94px 1fr;
          align-items: center;
          gap: 12px;
        }
        .leadTempGauge {
          width: 94px;
          height: 94px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          background:
            radial-gradient(circle at center, #fff 0 56%, transparent 57%),
            conic-gradient(var(--red) 0 18%, var(--gold) 18% 48%, var(--green) 48% 74%, #e8eef5 74% 100%);
          box-shadow: inset 0 0 0 1px #dfe7f0;
        }
        .leadTempGauge b {
          color: #071a2c;
          font-size: 22px;
        }
        .smartContextCard ul {
          margin: 0;
          padding-left: 18px;
          color: #40506a;
          font-size: 13px;
          line-height: 1.42;
        }
        .smartContextCard li {
          margin-bottom: 8px;
        }


        .scoringControlsPage { display:grid; gap:18px; }
        .weightingProfile,.impactPreview,.overridePanel{
          background:#fff;border:1px solid var(--line);border-radius:12px;padding:20px;
        }
        .weightingProfile{
          display:flex;justify-content:space-between;align-items:center;
        }
        .weightingProfile select,.pillarControlCard select{
          height:40px;border:1px solid #ccd9e8;border-radius:8px;padding:0 10px;
        }
        .profileNote{
          display:block;
          max-width:840px;
          margin-top:10px;
          color:#52657a;
          font-size:13px;
          line-height:1.45;
        }
        .impactGrid{
          display:grid;grid-template-columns:repeat(7,1fr);gap:10px;margin-top:12px;
        }
        .impactGrid div{
          background:#f5f8fc;padding:12px;border-radius:8px;text-align:center;
        }
        .pillarControlGrid{
          display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;
        }
        .pillarControlCard{
          background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px;
          display:grid;gap:10px;
        }
        .pillarControlCard h3{margin:0;color:var(--blue);}
        .pillarControlCard label{display:grid;gap:4px;font-size:13px;font-weight:700;}
        .overridePanel label{display:block;padding:6px 0;}


        .adminLogoIcon {
          width: 64px;
          height: 64px;
          object-fit: contain;
        }
        .sidebarBrand {
          display: flex;
          align-items: center;
          gap: 14px;
        }


        .cognitionAdminLogo {
          grid-template-columns: 60px 1fr;
        }
        .cognitionAdminLogo .adminLogoIcon {
          width: 54px;
          height: 54px;
          object-fit: contain;
          grid-row: span 2;
          filter: drop-shadow(0 8px 18px rgba(41,174,245,.24));
        }
        .cognitionAdminLogo strong {
          font-size: 20px;
          line-height: 1;
          letter-spacing: .02em;
        }
        .cognitionAdminLogo span {
          font-size: 11px;
          letter-spacing: .23em;
        }

        @media (max-width: 1050px) {
          .adminApp { width: 100%; grid-template-columns: minmax(0, 1fr); }
          .adminMain, .adminContent { min-width: 0; }
          .adminSidebar { position: relative; min-height: auto; }
          .managerLayout { grid-template-columns: 1fr; }
          .gridPage { grid-template-columns: repeat(2, 1fr); }
          .customReportGrid { grid-template-columns: 1fr; }
          .prospectGrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .tablePanel { overflow-x: auto; }
        }
        @media (max-width: 700px) {
          .adminSidebar { padding: 12px; gap: 8px; }
          .adminLogo { padding: 0 0 8px; grid-template-columns: 36px 1fr; }
          .adminLogoIcon { width: 36px; height: 36px; }
          .adminLogo strong { font-size: 22px; }
          .adminLogo span { font-size: 9px; letter-spacing: .18em; }
          .adminSidebar nav { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; position: relative; }
          .adminSidebar nav::-webkit-scrollbar { display: none; }
          .adminSidebar nav button { flex: 0 0 auto; white-space: nowrap; padding: 9px; }
          .adminUser { display: none; }
          .adminHeader { height: auto; padding: 16px; }
          .adminHeader h1 { font-size: 22px; }
          .adminContent { padding: 16px; }
        }
      `}</style>
    </div>
  );
}

