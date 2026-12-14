import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { BrowserRouter, NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import {
  ArrowUpRight, BedDouble, CalendarDays, ChevronDown, ClipboardList, CreditCard,
  FileCheck2, LayoutDashboard, LogOut, Menu, Plane, Plus, RefreshCw, Search,
  ShieldCheck, Users, Wallet, X,
} from "lucide-react";
import { api, errorMessage, unwrapList } from "./api";
import { AuthProvider, useAuth } from "./auth";

type Booking = {
  id: number; reference_code: string; service_type: string; status: string;
  total_price: string; currency: string; user: number; assigned_agent: number | null;
  created_at: string;
};
type Agent = { id: number; email: string; first_name: string; last_name: string; is_active: boolean; country: string; phone_number?: string };
type Payment = { id: string; tx_ref: string; amount: string; currency: string; status: string; payment_method: string; flutterwave_charge_id?: string; booking: number };
type Application = { id: number; status: string; user: number; agent?: number; created_at: string; visa_type?: { name?: string }; required_documents?: string[]; document_validation_errors?: unknown };
type Hotel = { id: number; hotel_name: string; city: string; country: string; available_rooms: number; is_available?: boolean; price_per_night: string; currency: string };
type Reservation = { id: number; hotel_name: string; status: string; check_in: string; check_out: string; guests: number; user: number };

function Protected({ children }: { children: ReactNode }) {
  const { token, user } = useAuth();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (user.user_type !== "admin" && user.user_type !== "agent") return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function LoginPage() {
  const { login, token, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (token && user) navigate("/", { replace: true }); }, [token, user, navigate]);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { await login(email, password); navigate("/", { replace: true }); }
    catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }
  return <main className="login-page">
    <section className="login-art">
      <div className="brand-mark"><Plane size={25}/></div>
      <div><div className="eyebrow">AIRFLOURISH OPERATIONS</div><h1>Every journey.<br/>Well managed.</h1><p>One workspace for the people who make every trip happen.</p></div>
      <div className="login-art-foot">TRAVEL MANAGEMENT PLATFORM · INTERNAL ACCESS</div>
    </section>
    <form className="login-card" onSubmit={submit}>
      <div className="brand-word"><span className="brand-dot"><Plane size={17}/></span> AirFlourish</div>
      <h2>Welcome back</h2><p className="muted">Sign in to your operations workspace.</p>
      <label>Email address<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@airflourish.com" required/></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/></label>
      {error && <div className="alert error">{error}</div>}
      <button className="primary full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <div className="secure-note"><ShieldCheck size={15}/> Secure access for authorized staff</div>
    </form>
  </main>;
}

function AppShell() {
  const { user, logout } = useAuth();
  const [mobileNav, setMobileNav] = useState(false);
  const isManager = user?.user_type === "admin";
  const links = [
    { to: "/", label: "Overview", icon: LayoutDashboard },
    { to: "/bookings", label: "Bookings", icon: CalendarDays },
    { to: "/applications", label: "Visa applications", icon: FileCheck2 },
    { to: "/hotels", label: "Hotels & stays", icon: BedDouble },
    { to: "/payments", label: "Payments", icon: Wallet },
    ...(isManager ? [{ to: "/agents", label: "Agent management", icon: Users }] : []),
  ];
  const displayName = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email || "Team member";
  return <div className="app-shell">
    <aside className={mobileNav ? "sidebar open" : "sidebar"}>
      <div className="sidebar-brand"><span className="brand-dot"><Plane size={17}/></span><span>AirFlourish<small>OPERATIONS</small></span><button className="icon-btn close-nav" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{links.map(item=><NavLink key={item.to} to={item.to} end={item.to==="/"} onClick={()=>setMobileNav(false)}><item.icon size={18}/><span>{item.label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="support-card"><div className="support-icon"><ShieldCheck size={17}/></div><b>Need a hand?</b><span>Contact your platform administrator for access support.</span></div><button className="logout-link" onClick={logout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    {mobileNav && <button className="nav-scrim" onClick={()=>setMobileNav(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>Operations</b></div><div className="top-actions"><span className="role-pill">{isManager ? "Platform Manager" : "Agent"}</span><div className="user-chip"><span className="avatar">{displayName.slice(0,1).toUpperCase()}</span><span><b>{displayName}</b><small>{user?.email}</small></span><ChevronDown size={15}/></div></div></header>
      <div className="page-wrap"><Routes>
        <Route path="/" element={<DashboardPage/>}/>
        <Route path="/bookings" element={<BookingsPage isManager={isManager}/>}/>
        <Route path="/applications" element={<ApplicationsPage isManager={isManager}/>}/>
        <Route path="/hotels" element={<HotelsPage/>}/>
        <Route path="/payments" element={<PaymentsPage isManager={isManager}/>}/>
        {isManager && <Route path="/agents" element={<AgentsPage/>}/>}
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes></div>
    </main>
  </div>;
}

function PageHeading({eyebrow,title,description,action}:{eyebrow:string;title:string;description:string;action?:ReactNode}) {
  return <div className="page-heading"><div><div className="eyebrow red">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function DashboardPage() {
  const { user } = useAuth();
  const [data,setData] = useState({bookings:[] as Booking[],apps:[] as Application[],payments:[] as Payment[],hotels:[] as Hotel[]});
  const [loading,setLoading] = useState(true);
  useEffect(()=>{let active=true; Promise.all([
    api.get("bookings/bookings/").then(r=>unwrapList<Booking>(r.data)).catch(()=>[]),
    api.get("visas/applications/").then(r=>unwrapList<Application>(r.data)).catch(()=>[]),
    api.get("payments/payments/").then(r=>unwrapList<Payment>(r.data)).catch(()=>[]),
    api.get("hotels/hotels/").then(r=>unwrapList<Hotel>(r.data)).catch(()=>[]),
  ]).then(([bookings,apps,payments,hotels])=>{if(active)setData({bookings,apps,payments,hotels});}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
  const pending = data.bookings.filter(x=>["pending","processing"].includes(x.status)).length;
  const openApps = data.apps.filter(x=>!["approved","rejected"].includes(x.status)).length;
  const successful = data.payments.filter(x=>x.status==="succeeded").length;
  return <>
    <PageHeading eyebrow="OPERATIONS OVERVIEW" title={`Good day, ${user?.first_name || "team"}.`} description="Here's what's happening across your travel operations today."/>
    <div className="welcome-banner"><div><span className="banner-kicker">YOUR OPERATIONS, IN ONE PLACE</span><h2>Make every journey<br/>feel effortless.</h2><p>Keep bookings moving, support travellers and stay ahead of every detail.</p></div><div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="plane-disc"><Plane size={44}/></div></div></div>
    <div className="section-head"><div><h2>At a glance</h2><p>Live totals from your shared AirFlourish workspace.</p></div><span className="live-label"><i/> LIVE DATA</span></div>
    <div className="stats-grid">
      <Stat icon={<CalendarDays/>} label="Total bookings" value={loading?"—":data.bookings.length} detail={`${pending} awaiting attention`} tone="red"/>
      <Stat icon={<FileCheck2/>} label="Visa applications" value={loading?"—":data.apps.length} detail={`${openApps} in progress`} tone="violet"/>
      <Stat icon={<Wallet/>} label="Successful payments" value={loading?"—":successful} detail="Verified transactions" tone="green"/>
      <Stat icon={<BedDouble/>} label="Hotel partners" value={loading?"—":data.hotels.length} detail="Available in catalogue" tone="amber"/>
    </div>
    <div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h3>Recent bookings</h3><p>Latest activity across the platform</p></div><NavLink to="/bookings" className="text-link">View all</NavLink></div>
      {data.bookings.slice(0,5).map(b=><div className="activity-row" key={b.id}><div className="activity-icon"><Plane size={17}/></div><div className="activity-main"><b>{b.reference_code}</b><span>{b.service_type.replace("_"," ")} · Booking #{b.id}</span></div><Status value={b.status}/><b className="amount">{b.currency||"NGN"} {b.total_price||"—"}</b></div>)}
      {!loading && data.bookings.length===0 && <Empty text="No bookings have been recorded yet."/>}
    </section><section className="panel"><div className="panel-head"><div><h3>Quick access</h3><p>Jump into your daily work</p></div></div><div className="quick-grid"><Quick to="/bookings" icon={<CalendarDays/>} title="Manage bookings" desc="Review and assign trips"/><Quick to="/applications" icon={<FileCheck2/>} title="Visa processing" desc="Track documents and status"/><Quick to="/hotels" icon={<BedDouble/>} title="Hotel availability" desc="Search stays and vacancies"/>{user?.user_type==="admin"&&<Quick to="/agents" icon={<Users/>} title="Manage agents" desc="Create and assign your team"/>}</div></section></div>
  </>;
}
function Stat({icon,label,value,detail,tone}:{icon:ReactNode;label:string;value:string|number;detail:string;tone:string}) {return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>;}
function Quick({to,icon,title,desc}:{to:string;icon:ReactNode;title:string;desc:string}) {return <NavLink to={to} className="quick-link"><span>{icon}</span><b>{title}</b><small>{desc}</small><ArrowUpRight size={15}/></NavLink>;}
function Status({value}:{value:string}) {const v=(value||"unknown").toLowerCase();return <span className={`status status-${v.replaceAll("_","-")}`}>{v.replaceAll("_"," ")}</span>;}
function Empty({text}:{text:string}) {return <div className="empty-state"><ClipboardList size={25}/><span>{text}</span></div>;}

function BookingsPage({isManager}:{isManager:boolean}) {
  const [items,setItems]=useState<Booking[]>([]),[agents,setAgents]=useState<Agent[]>([]),[loading,setLoading]=useState(true),[query,setQuery]=useState(""),[error,setError]=useState("");
  async function load(){setLoading(true);setError("");try{const r=await api.get("bookings/bookings/");setItems(unwrapList<Booking>(r.data));if(isManager){const a=await api.get("users/agents/");setAgents(unwrapList<Agent>(a.data));}}catch(e){setError(errorMessage(e));}finally{setLoading(false);}}
  useEffect(()=>{void load();},[]);
  async function assign(id:number,agentId:string){try{await api.post(`bookings/bookings/${id}/assign-agent/`,{agent_id:agentId ? Number(agentId) : null});await load();}catch(e){setError(errorMessage(e));}}
  async function updateStatus(id:number,status:string){try{await api.patch(`bookings/bookings/${id}/`,{status});await load();}catch(e){setError(errorMessage(e));}}
  const filtered=items.filter(x=>[x.reference_code,x.service_type,x.status,String(x.id)].join(" ").toLowerCase().includes(query.toLowerCase()));
  return <><PageHeading eyebrow="TRAVEL OPERATIONS" title="Bookings" description="Review traveller bookings and keep each journey moving."/><div className="panel table-panel"><div className="toolbar"><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search reference or service…"/></div><button className="secondary" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button></div>{error&&<div className="alert error">{error}</div>}<div className="table-scroll"><table><thead><tr><th>Booking</th><th>Service</th><th>Created</th><th>Amount</th><th>Status</th>{isManager&&<th>Assigned agent</th>}{!isManager&&<th>Update status</th>}</tr></thead><tbody>{filtered.map(b=><tr key={b.id}><td><b>{b.reference_code}</b><small>Booking #{b.id}</small></td><td className="capitalize">{b.service_type.replace("_"," ")}</td><td>{b.created_at?new Date(b.created_at).toLocaleDateString():"—"}</td><td>{b.currency||"NGN"} {b.total_price||"—"}</td><td><Status value={b.status}/></td>{isManager&&<td><select value={b.assigned_agent||""} onChange={e=>void assign(b.id,e.target.value)}><option value="">Unassigned</option>{agents.filter(a=>a.is_active).map(a=><option key={a.id} value={a.id}>{a.first_name} {a.last_name} · {a.email}</option>)}</select></td>}{!isManager&&<td><select value={b.status} onChange={e=>void updateStatus(b.id,e.target.value)}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="failed">Failed</option></select></td>}</tr>)}</tbody></table></div>{loading?<Empty text="Loading bookings…"/>:filtered.length===0?<Empty text="No matching bookings found."/>:null}</div></>;
}

function ApplicationsPage({isManager}:{isManager:boolean}) {
  const [items,setItems]=useState<Application[]>([]),[agents,setAgents]=useState<Agent[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
  const [selected,setSelected]=useState<Application|null>(null),[documentType,setDocumentType]=useState(""),[documentFile,setDocumentFile]=useState<File|null>(null),[uploading,setUploading]=useState(false);
  async function load(){
    setLoading(true);
    try{
      const response=await api.get("visas/applications/");
      const next=unwrapList<Application>(response.data);
      setItems(next);
      if(selected){setSelected(next.find(item=>item.id===selected.id)||null);}
      if(isManager){const agentResponse=await api.get("users/agents/");setAgents(unwrapList<Agent>(agentResponse.data));}
    }catch(e){setError(errorMessage(e));}
    finally{setLoading(false);}
  }
  useEffect(()=>{void load();},[]);
  async function assign(applicationId:number,agentId:string){
    try{await api.post(`visas/applications/${applicationId}/assign-agent/`,{agent_id:agentId?Number(agentId):null});await load();}
    catch(e){setError(errorMessage(e));}
  }
  async function uploadDocument(event:FormEvent){
    event.preventDefault();
    if(!selected||!documentType||!documentFile){setError("Choose a document type and file before uploading.");return;}
    setUploading(true);setError("");
    try{
      const form=new FormData();
      form.append("document_type",documentType);
      form.append("file",documentFile);
      await api.post(`visas/applications/${selected.id}/documents/`,form,{headers:{"Content-Type":"multipart/form-data"}});
      setDocumentFile(null);
      await load();
    }catch(e){setError(errorMessage(e));}
    finally{setUploading(false);}
  }
  const requiredDocs=selected?.required_documents||[];
  return <><PageHeading eyebrow="TRAVELLER SERVICES" title="Visa applications" description="Review application progress, assign agents and help travellers complete required documents."/><div className="panel table-panel"><div className="toolbar"><div className="toolbar-note"><FileCheck2 size={17}/> Applications assigned to your workspace</div><button className="secondary" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button></div>{error&&<div className="alert error">{error}</div>}<div className="table-scroll"><table><thead><tr><th>Application</th><th>Visa type</th><th>Traveller ID</th><th>Created</th><th>Status</th><th>Documents</th>{isManager&&<th>Assigned agent</th>}</tr></thead><tbody>{items.map(x=><tr key={x.id}><td><b>VA-{String(x.id).padStart(6,"0")}</b></td><td>{x.visa_type?.name||"Visa application"}</td><td>#{x.user}</td><td>{new Date(x.created_at).toLocaleDateString()}</td><td><Status value={x.status}/></td><td><button className="secondary small" onClick={()=>{setSelected(x);setDocumentType(x.required_documents?.[0]||"");setError("");}}>Manage documents</button></td>{isManager&&<td><select value={x.agent||""} onChange={e=>void assign(x.id,e.target.value)}><option value="">Unassigned</option>{agents.filter(a=>a.is_active).map(a=><option key={a.id} value={a.id}>{a.first_name} {a.last_name} · {a.email}</option>)}</select></td>}</tr>)}</tbody></table></div>{loading?<Empty text="Loading applications…"/>:items.length===0?<Empty text="No applications are assigned to your workspace."/>:null}</div>
    {selected&&<section className="panel doc-panel"><div className="panel-head"><div><h3>Documents · VA-{String(selected.id).padStart(6,"0")}</h3><p>Upload the documents required for this visa application.</p></div><button className="icon-btn" onClick={()=>setSelected(null)}><X/></button></div>
      {requiredDocs.length>0?<div className="doc-checklist">{requiredDocs.map(doc=><span key={doc}><FileCheck2 size={14}/>{doc}</span>)}</div>:<p className="muted">No required document list is available for this visa type yet.</p>}
      <form onSubmit={uploadDocument} className="upload-form"><label>Document type<select required value={documentType} onChange={e=>setDocumentType(e.target.value)}><option value="">Select document type</option>{requiredDocs.map(doc=><option key={doc} value={doc}>{doc}</option>)}</select></label><label>Choose file<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>setDocumentFile(e.target.files?.[0]||null)} required/></label><button className="primary" disabled={uploading||!documentType||!documentFile}>{uploading?"Uploading…":"Upload document"}</button></form>
      {Boolean(selected.document_validation_errors) && <div className="doc-errors"><b>Validation feedback</b><pre>{JSON.stringify(selected.document_validation_errors,null,2)}</pre></div>}
    </section>}
  </>;
}

function HotelsPage() {
  const [hotels,setHotels]=useState<Hotel[]>([]),[reservations,setReservations]=useState<Reservation[]>([]),[query,setQuery]=useState(""),[checkIn,setCheckIn]=useState(""),[checkOut,setCheckOut]=useState(""),[guests,setGuests]=useState("1"),[loading,setLoading]=useState(false),[error,setError]=useState("");
  async function load(){
    setLoading(true);setError("");
    try{
      const hotelRequest = checkIn && checkOut
        ? api.get("hotels/availability/",{params:{city:query,check_in:checkIn,check_out:checkOut,guests:Number(guests)||1}})
        : api.get("hotels/hotels/",{params:{city:query}});
      const [h,r]=await Promise.all([hotelRequest,api.get("hotels/reservations/")]);
      setHotels(unwrapList<Hotel>(h.data));setReservations(unwrapList<Reservation>(r.data));
    }catch(e){setError(errorMessage(e));}
    finally{setLoading(false);}
  }
  useEffect(()=>{void load();},[]);
  const visible=hotels.filter(h=>[h.hotel_name,h.city,h.country].join(" ").toLowerCase().includes(query.toLowerCase()));
  return <><PageHeading eyebrow="ACCOMMODATION" title="Hotels & stays" description="Check room availability and monitor reservations handled by your team."/>
    <div className="panel table-panel">
      <div className="panel-head"><div><h3>Search hotel availability</h3><p>Availability is calculated against active reservations for your selected dates.</p></div><button className="secondary" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button></div>
      <div className="form-grid hotel-search-grid">
        <label>City or destination<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. Lagos"/></label>
        <label>Check-in<input type="date" value={checkIn} onChange={e=>setCheckIn(e.target.value)}/></label>
        <label>Check-out<input type="date" value={checkOut} onChange={e=>setCheckOut(e.target.value)}/></label>
        <label>Guests<input type="number" min="1" value={guests} onChange={e=>setGuests(e.target.value)}/></label>
      </div>
      <div className="form-actions"><button className="primary" onClick={()=>void load()}><Search size={15}/> Check availability</button></div>
      {error&&<div className="alert error">{error}</div>}
      <div className="hotel-grid">{visible.slice(0,12).map(h=><article className="hotel-card" key={h.id}><div className="hotel-placeholder"><BedDouble size={27}/></div><div><b>{h.hotel_name}</b><span>{h.city}, {String(h.country)}</span><small>{h.available_rooms} rooms available</small></div><strong>{h.currency} {h.price_per_night||"Contact for price"} <small>/ night</small></strong><span className={h.is_available===false?"status status-cancelled":"status status-confirmed"}>{h.is_available===false?"No vacancy":"Available"}</span></article>)}</div>
      {loading&&<Empty text="Checking hotel availability…"/>}{!loading&&visible.length===0&&<Empty text="No matching hotels found."/>}
    </div>
    <section className="panel table-panel section-gap"><div className="panel-head"><div><h3>Recent reservations</h3><p>Hotel stays visible to your role</p></div></div><div className="table-scroll"><table><thead><tr><th>Hotel</th><th>Traveller</th><th>Check in</th><th>Check out</th><th>Guests</th><th>Status</th></tr></thead><tbody>{reservations.map(r=><tr key={r.id}><td><b>{r.hotel_name}</b></td><td>#{r.user}</td><td>{r.check_in}</td><td>{r.check_out}</td><td>{r.guests}</td><td><Status value={r.status}/></td></tr>)}</tbody></table></div>{!loading&&reservations.length===0&&<Empty text="No hotel reservations are assigned to your workspace."/>}</section>
  </>;
}

function PaymentsPage({isManager}:{isManager:boolean}) {
  const [items,setItems]=useState<Payment[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[busy,setBusy]=useState("");
  async function load(){setLoading(true);try{const r=await api.get("payments/payments/");setItems(unwrapList<Payment>(r.data));}catch(e){setError(errorMessage(e));}finally{setLoading(false);}}
  useEffect(()=>{void load();},[]);
  async function refund(id:string){if(!window.confirm("Submit a full refund request to Flutterwave for this payment?"))return;setBusy(id);setError("");try{await api.post(`payments/payments/${id}/refund/`);await load();}catch(e){setError(errorMessage(e));}finally{setBusy("");}}
  return <><PageHeading eyebrow="FINANCE & RECONCILIATION" title="Payments" description={isManager?"Review payment records and securely process eligible refunds.":"Review payments connected to bookings assigned to you."}/><div className="panel table-panel"><div className="toolbar"><div className="toolbar-note"><CreditCard size={17}/> Payment records</div><button className="secondary" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button></div>{error&&<div className="alert error">{error}</div>}<div className="table-scroll"><table><thead><tr><th>Transaction</th><th>Booking</th><th>Amount</th><th>Method</th><th>Status</th>{isManager&&<th>Action</th>}</tr></thead><tbody>{items.map(p=><tr key={p.id}><td><b>{p.tx_ref}</b><small>{p.id}</small></td><td>#{p.booking}</td><td>{p.currency} {p.amount}</td><td className="capitalize">{(p.payment_method||"—").replace("_"," ")}</td><td><Status value={p.status}/></td>{isManager&&<td>{p.status==="succeeded"?<button className="danger-quiet" disabled={busy===p.id} onClick={()=>void refund(p.id)}>{busy===p.id?"Submitting…":"Refund"}</button>:<span className="muted">—</span>}</td>}</tr>)}</tbody></table></div>{loading?<Empty text="Loading payments…"/>:items.length===0?<Empty text="No payment records found."/>:null}</div></>;
}

function AgentsPage() {
  const [agents,setAgents]=useState<Agent[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[showForm,setShowForm]=useState(false),[busy,setBusy]=useState(false);
  const [form,setForm]=useState({first_name:"",last_name:"",email:"",phone_number:"",country:"NG",password:""});
  async function load(){setLoading(true);try{const r=await api.get("users/agents/");setAgents(unwrapList<Agent>(r.data));}catch(e){setError(errorMessage(e));}finally{setLoading(false);}}
  useEffect(()=>{void load();},[]);
  async function create(event:FormEvent){event.preventDefault();setBusy(true);setError("");try{await api.post("users/agents/",form);setShowForm(false);setForm({first_name:"",last_name:"",email:"",phone_number:"",country:"NG",password:""});await load();}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
  async function toggle(agent:Agent){try{await api.patch(`users/agents/${agent.id}/`,{is_active:!agent.is_active});await load();}catch(e){setError(errorMessage(e));}}
  return <><PageHeading eyebrow="TEAM & ACCESS" title="Agent management" description="Create staff accounts, control access and organize your operations team." action={<button className="primary" onClick={()=>setShowForm(v=>!v)}><Plus size={17}/> Add agent</button>}/>{error&&<div className="alert error">{error}</div>}{showForm&&<form className="panel agent-form" onSubmit={create}><div className="panel-head"><div><h3>Create agent account</h3><p>New agents receive access to assigned operational work only.</p></div><button type="button" className="icon-btn" onClick={()=>setShowForm(false)}><X/></button></div><div className="form-grid"><label>First name<input required value={form.first_name} onChange={e=>setForm({...form,first_name:e.target.value})}/></label><label>Last name<input required value={form.last_name} onChange={e=>setForm({...form,last_name:e.target.value})}/></label><label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Phone number<input value={form.phone_number} onChange={e=>setForm({...form,phone_number:e.target.value})}/></label><label>Country code<input maxLength={2} required value={form.country} onChange={e=>setForm({...form,country:e.target.value.toUpperCase()})}/></label><label>Temporary password<input type="password" minLength={8} required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label></div><div className="form-actions"><button type="button" className="secondary" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary" disabled={busy}>{busy?"Creating…":"Create agent"}</button></div></form>}<div className="panel table-panel"><div className="toolbar"><div className="toolbar-note"><Users size={17}/> {agents.length} registered agents</div><button className="secondary" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button></div><div className="table-scroll"><table><thead><tr><th>Agent</th><th>Email</th><th>Phone</th><th>Country</th><th>Access</th><th>Action</th></tr></thead><tbody>{agents.map(a=><tr key={a.id}><td><b>{a.first_name} {a.last_name}</b><small>Agent #{a.id}</small></td><td>{a.email}</td><td>{a.phone_number||"—"}</td><td>{a.country}</td><td><Status value={a.is_active?"active":"inactive"}/></td><td><button className={a.is_active?"danger-quiet":"secondary small"} onClick={()=>void toggle(a)}>{a.is_active?"Deactivate":"Reactivate"}</button></td></tr>)}</tbody></table></div>{loading?<Empty text="Loading agents…"/>:agents.length===0?<Empty text="No agents have been registered yet."/>:null}</div></>;
}

function AppRoutes() {
  const { token } = useAuth();
  return <Routes><Route path="/login" element={token?<Navigate to="/" replace/>:<LoginPage/>}/><Route path="/*" element={<Protected><AppShell/></Protected>}/></Routes>;
}

export default function App() {
  return <AuthProvider><BrowserRouter><AppRoutes/></BrowserRouter></AuthProvider>;
}
