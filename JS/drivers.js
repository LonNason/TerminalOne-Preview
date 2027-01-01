// Static, fictional examples for frontend testing. No data is transmitted or persisted.
const demoLoads=[
{id:"T1-1001",origin:"Phoenix, AZ",destination:"Omaha, NE",equipment:"Step deck",type:"Full",commodity:"Industrial equipment",weight:32500,miles:1310,rate:3650,pickup:"Next business day"},
{id:"T1-1002",origin:"Houston, TX",destination:"Chicago, IL",equipment:"Flatbed",type:"Full",commodity:"Steel products",weight:42000,miles:1085,rate:2950,pickup:"Next business day"},
{id:"T1-1003",origin:"Dallas, TX",destination:"Tulsa, OK",equipment:"Step deck",type:"Partial",commodity:"Crated machinery",weight:9500,miles:260,rate:850,pickup:"Flexible"},
{id:"T1-1004",origin:"Atlanta, GA",destination:"Jacksonville, FL",equipment:"Flatbed",type:"Full",commodity:"Building materials",weight:39500,miles:346,rate:1150,pickup:"Next business day"},
{id:"T1-1005",origin:"Oklahoma City, OK",destination:"Mobile, AL",equipment:"RGN / lowboy",type:"Full",commodity:"Construction equipment",weight:48000,miles:785,rate:3150,pickup:"Flexible"}];
const el=id=>document.getElementById(id);
const currency=n=>n.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
const decimal=n=>n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const number=n=>n.toLocaleString("en-US");
let searchCriteria={origin:"",destination:"",equipment:"",loadType:""};
function matches(text,filter){return !filter||text.toLowerCase()===filter.toLowerCase();}
let selectedLoad=null;
function renderLoads(){
  let results=demoLoads.filter(l=>matches(l.origin,searchCriteria.origin)&&matches(l.destination,searchCriteria.destination)&&(!searchCriteria.equipment||l.equipment===searchCriteria.equipment)&&(!searchCriteria.loadType||l.type===searchCriteria.loadType));
  if(el("sort").value==="rate")results.sort((a,b)=>b.rate-a.rate);
  if(el("sort").value==="rpm")results.sort((a,b)=>b.rate/b.miles-a.rate/a.miles);
  el("resultCount").textContent=results.length+" sample load"+(results.length===1?"":"s")+" found";
  el("loadResults").innerHTML=results.length?results.map(l=>`<article class="card shadow-sm border-0"><div class="card-body"><div class="row g-2 align-items-center"><div class="col-sm"><div class="d-flex align-items-center gap-2 flex-wrap mb-1"><span class="badge text-bg-light border">${l.type}</span><span class="small text-secondary">${l.equipment} · ${number(l.miles)} mi</span></div><h3 class="h6 fw-bold text-t1 mb-1">${l.origin} <span aria-hidden="true">→</span> ${l.destination}</h3><p class="small text-secondary mb-0">${l.commodity} · ${number(l.weight)} lb</p></div><div class="col-sm-auto d-flex d-sm-block align-items-center justify-content-between gap-2 text-sm-end"><div><div class="h5 mb-0 fw-bold">${currency(l.rate)}</div><div class="small text-secondary mb-sm-2">$${decimal(l.rate/l.miles)}/mi</div></div><button class="btn btn-sm btn-outline-secondary" data-load="${l.id}">View load</button></div></div></div></article>`).join(""):'<div class="card border-0 shadow-sm"><div class="card-body py-4 text-center"><p class="mb-2">No sample loads match your search.</p><button id="resetFilters" class="btn btn-outline-secondary btn-sm">Clear filters</button></div></div>';
}
el("searchForm").addEventListener("submit",e=>{e.preventDefault();searchCriteria=Object.fromEntries(Object.keys(searchCriteria).map(id=>[id,el(id).value]));renderLoads()});
el("sort").addEventListener("change",renderLoads);
el("loadResults").addEventListener("click",e=>{
  if(e.target.id==="resetFilters"){el("searchForm").reset();searchCriteria={origin:"",destination:"",equipment:"",loadType:""};renderLoads();return;}
  const id=e.target.closest("[data-load]")?.dataset.load;
  const l=demoLoads.find(x=>x.id===id);if(!l)return;selectedLoad=l;
  el("loadTitle").textContent=l.origin+" → "+l.destination;
  el("loadDetails").innerHTML=`<p class="small text-secondary">${l.id} · Sample posting</p><dl class="row mb-0"><dt class="col-6">Equipment</dt><dd class="col-6">${l.equipment}</dd><dt class="col-6">Load type</dt><dd class="col-6">${l.type}</dd><dt class="col-6">Commodity</dt><dd class="col-6">${l.commodity}</dd><dt class="col-6">Weight</dt><dd class="col-6">${number(l.weight)} lb</dd><dt class="col-6">Pickup</dt><dd class="col-6">${l.pickup}</dd><dt class="col-6">Loaded distance</dt><dd class="col-6">${number(l.miles)} mi</dd><dt class="col-6">Offered rate</dt><dd class="col-6 fw-bold">${currency(l.rate)}</dd></dl>`;
  el("inquiryStatus").classList.add("d-none");el("inquiryStatus").textContent="";
  bootstrap.Modal.getOrCreateInstance(el("loadModal")).show();
});
function previewContact(channel){
  if(!selectedLoad)return;
  el("inquiryStatus").textContent=channel+" preview for "+selectedLoad.id+" ("+selectedLoad.origin+" to "+selectedLoad.destination+"). "+(channel==="Call"?"No call was placed.":"No message was sent.")+" Production contact is not connected.";
  el("inquiryStatus").classList.remove("d-none");
}
el("callAboutLoad").addEventListener("click",()=>previewContact("Call"));
el("messageAboutLoad").addEventListener("click",()=>previewContact("Message"));
function setDemoMember(signedIn){el("demoMember").classList.toggle("d-none",!signedIn);el("demoGuest").classList.toggle("d-none",signedIn);}
el("demoSignOut").addEventListener("click",()=>setDemoMember(false));
el("demoSignIn").addEventListener("click",()=>setDemoMember(true));
const profileCopy={"My Account":"Future account settings and carrier affiliation verification.","My Truck Profile":"Future equipment configuration and truck information.","My Loads":"Future active and completed freight records.","Preferences":"Future freight, destination and communication preferences."};
el("demoMember").addEventListener("click",e=>{const name=e.target.closest("[data-profile]")?.dataset.profile;if(!name)return;el("profileTitle").textContent=name;el("profileCopy").textContent=profileCopy[name];bootstrap.Modal.getOrCreateInstance(el("profileModal")).show();});
el("availabilityForm").addEventListener("submit",e=>{e.preventDefault();
  const date=new Date(el("availableDate").value+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
  el("availabilityStatus").textContent="Preview: "+el("truckEquipment").value+" available in "+el("truckLocation").value+" on "+date+". "+(el("preferred").value?"Preferred destination: "+el("preferred").value+". ":"")+"Nothing was posted.";
  el("availabilityStatus").classList.remove("d-none");
});
renderLoads();