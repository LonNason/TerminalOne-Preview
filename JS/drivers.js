// Static, fictional examples for frontend testing. No data transmitted or persisted.
const demoLoads=[
{id:"T1-1001",origin:"Phoenix, AZ",destination:"Omaha, NE",equipment:"Step deck",type:"Full",commodity:"Industrial equipment",weight:32500,deckFeet:48,miles:1310,rate:3650,pickup:"Next business day"},
{id:"T1-1002",origin:"Houston, TX",destination:"Chicago, IL",equipment:"Flatbed",type:"Full",commodity:"Steel products",weight:42000,deckFeet:48,miles:1085,rate:2950,pickup:"Next business day"},
{id:"T1-1003",origin:"Dallas, TX",destination:"Tulsa, OK",equipment:"Step deck",type:"Partial",commodity:"Crated machinery",weight:9500,deckFeet:18,miles:260,rate:850,pickup:"Flexible"},
{id:"T1-1004",origin:"Atlanta, GA",destination:"Jacksonville, FL",equipment:"Flatbed",type:"Full",commodity:"Building materials",weight:39500,deckFeet:48,miles:346,rate:1150,pickup:"Next business day"},
{id:"T1-1005",origin:"Oklahoma City, OK",destination:"Mobile, AL",equipment:"RGN / lowboy",type:"Full",commodity:"Construction equipment",weight:48000,deckFeet:32,miles:785,rate:3150,pickup:"Flexible"},
{id:"T1-1006",origin:"Little Rock, AR",destination:"St. Louis, MO",equipment:"Step deck",type:"Partial",commodity:"Palletized equipment",weight:4500,deckFeet:12,miles:350,rate:600,pickup:"Flexible"},
{id:"T1-1007",origin:"Conroe, TX",destination:"Joliet, IL",equipment:"Flatbed",type:"Partial",commodity:"Crated parts",weight:7800,deckFeet:16,miles:1010,rate:900,pickup:"Flexible"},
{id:"T1-1008",origin:"Springfield, IL",destination:"Gary, IN",equipment:"Step deck",type:"Partial",commodity:"Fabricated steel",weight:6000,deckFeet:14,miles:210,rate:475,pickup:"Flexible"},
{id:"T1-1009",origin:"Denver, CO",destination:"Colby, KS",equipment:"Flatbed",type:"Full",commodity:"Lumber",weight:36000,deckFeet:48,miles:235,rate:350,pickup:"Flexible"},
{id:"T1-1010",origin:"Salina, KS",destination:"Kansas City, MO",equipment:"Flatbed",type:"Partial",commodity:"Crated equipment",weight:8500,deckFeet:16,miles:175,rate:500,pickup:"Flexible"},
{id:"T1-1011",origin:"Kansas City, MO",destination:"Joplin, MO",equipment:"Flatbed",type:"Full",commodity:"Building supplies",weight:32000,deckFeet:48,miles:155,rate:300,pickup:"Flexible"}];
// Coordinates for these fictional postings are taken from the shared location catalog v2.
const demoCoords={"Phoenix, AZ":[33.572154,-112.090132],"Omaha, NE":[41.262705,-96.053475],"Houston, TX":[29.785743,-95.388806],"Chicago, IL":[41.837045,-87.684939],"Dallas, TX":[32.793333,-96.766513],"Tulsa, OK":[36.127949,-95.902316],"Atlanta, GA":[33.762909,-84.422675],"Jacksonville, FL":[30.336864,-81.661603],"Oklahoma City, OK":[35.467079,-97.513657],"Mobile, AL":[30.668246,-88.107853],"Little Rock, AR":[34.725393,-92.358556],"St. Louis, MO":[38.635699,-90.244582],"Conroe, TX":[30.328717,-95.4846],"Joliet, IL":[41.516866,-88.147963],"Springfield, IL":[39.791063,-89.644572],"Gary, IN":[41.59074,-87.347113],"Denver, CO":[39.76185,-104.881105],"Colby, KS":[39.384348,-101.04509],"Salina, KS":[38.813085,-97.614477],"Kansas City, MO":[39.125155,-94.550313],"Joplin, MO":[37.075218,-94.501259]};
const el=id=>document.getElementById(id);
const currency=n=>n.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
const decimal=n=>n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const number=n=>n.toLocaleString("en-US");
const geo=TerminalRouteSearch;
const emptyCriteria=()=>({mode:"standard",origin:null,destination:null,pickupRadius:100,deliveryRadius:100,equipment:"",loadType:""});
let searchCriteria=emptyCriteria(), regularCriteria=null, visibleResults=new Map(), selectedLoad=null;
const num=id=>Number(el(id).value);
function point(id){const input=el(id);if(!input.value.trim()||!input.dataset.locationId)return null;const p=[Number(input.dataset.latitude),Number(input.dataset.longitude)];return geo.valid(p)?p:null;}
function message(msg,id="searchError"){const box=el(id);box.className=msg?"col-12 text-danger small":"col-12 d-none";box.textContent=msg;}
function criteria(){
  const a=point("origin"),b=point("destination"),radius=num("radius");
  if((el("origin").value.trim()&&!a)||(el("destination").value.trim()&&!b))throw Error("Choose a valid city and state from each location list.");
  return {...emptyCriteria(),origin:a,destination:b,pickupRadius:radius,deliveryRadius:radius,equipment:el("equipment").value,originLabel:el("origin").value.trim(),destinationLabel:el("destination").value.trim()};
}
function showRoutePanel(show){
  el("routePanel").classList.toggle("d-none",!show);
  el("openRoute").setAttribute("aria-expanded",String(show));
}
function syncPartial(){
  const partial=el("routePartials").checked;
  el("capacityOptions").classList.toggle("d-none",!partial);
  for(const id of ["availableLength","availableWeight"])el(id).disabled=!partial;
}
function resetRoute(){
  el("routeForm").reset();syncPartial();el("advancedRoute").open=false;showRoutePanel(false);message("","routeError");el("backToStandard").classList.add("d-none");
}
function activateRoute(c){
  const valid=!!(c.origin&&c.destination&&geo.miles(c.origin,c.destination)>=0.001);
  resetRoute();el("routeActions").classList.toggle("d-none",!valid);
  if(valid){el("routeSummary").textContent=c.originLabel+" → "+c.destinationLabel;el("pickupRadius").value=c.pickupRadius;el("deliveryRadius").value=c.deliveryRadius;}
}
el("openRoute").addEventListener("click",()=>{if(regularCriteria)showRoutePanel(el("openRoute").getAttribute("aria-expanded")!=="true");});
el("routePartials").addEventListener("change",syncPartial);
for(const id of ["pickupRadius","deliveryRadius","corridorRadius"])el(id).addEventListener("invalid",()=>{el("advancedRoute").open=true;});
el("routeForm").addEventListener("submit",e=>{
  e.preventDefault();if(!regularCriteria||!regularCriteria.origin||!regularCriteria.destination)return;
  const partial=el("routePartials").checked;
  searchCriteria={...regularCriteria,mode:partial?"partial":"route",loadType:partial?"Partial":"",pickupRadius:num("pickupRadius"),deliveryRadius:num("deliveryRadius"),corridorRadius:num("corridorRadius"),maxAddedMiles:num("maxAddedMiles"),availableLength:num("availableLength"),availableWeight:num("availableWeight")};
  message("","routeError");el("backToStandard").classList.remove("d-none");renderLoads();
});
el("backToStandard").addEventListener("click",()=>{if(!regularCriteria)return;searchCriteria={...regularCriteria};el("backToStandard").classList.add("d-none");showRoutePanel(false);el("sort").value="default";renderLoads();});
function resultFor(l,c){
  if((c.equipment&&l.equipment!==c.equipment)||(c.loadType&&l.type!==c.loadType))return null;
  const p=demoCoords[l.origin],d=demoCoords[l.destination];
  if(c.mode==="standard"){
    if(c.origin&&geo.miles(c.origin,p)>c.pickupRadius+1e-6)return null;
    if(c.destination&&geo.miles(c.destination,d)>c.deliveryRadius+1e-6)return null;
    return {load:l,route:null};
  }
  if(c.mode==="partial"&&(l.deckFeet>c.availableLength||l.weight>c.availableWeight))return null;
  const route=geo.matchRoute(c.origin,c.destination,p,d,{startRadius:c.pickupRadius,endRadius:c.deliveryRadius,corridorRadius:c.corridorRadius,maxAddedMiles:c.maxAddedMiles});
  return route?{load:l,route}:null;
}
function extraMiles(m){return m<1e-6?"No additional air miles":m<0.1?"Less than 0.1 mi":m.toFixed(1)+" mi";}
function extraRate(l,r){return r.addedMiles<0.1?null:l.rate/r.addedMiles;}
function syncSort(){
  const active=searchCriteria.mode!=="standard",select=el("sort");
  for(const option of select.options)if(option.value.startsWith("extra"))option.disabled=!active;
  if(!active&&select.value.startsWith("extra"))select.value="default";
}
function renderLoads(){
  syncSort();
  const results=demoLoads.map(l=>resultFor(l,searchCriteria)).filter(Boolean);
  if(el("sort").value==="rate")results.sort((a,b)=>b.load.rate-a.load.rate);
  if(el("sort").value==="extraMiles")results.sort((a,b)=>a.route.addedMiles-b.route.addedMiles);
  if(el("sort").value==="extraRate")results.sort((a,b)=>(extraRate(b.load,b.route)??-1)-(extraRate(a.load,a.route)??-1));
  visibleResults=new Map(results.map(r=>[r.load.id,r]));
  el("resultCount").textContent=results.length+" sample load"+(results.length===1?"":"s")+" found"+(searchCriteria.mode!=="standard"?" · air-mile screening":"");
  el("loadResults").innerHTML=results.length?results.map(({load:l,route:r})=>`<article class="card shadow-sm border-0"><div class="card-body"><div class="row g-2 align-items-center"><div class="col-sm"><div class="d-flex align-items-center gap-2 flex-wrap mb-1"><span class="badge text-bg-light border">${l.type}</span><span class="small text-secondary">${l.equipment} · ${number(l.miles)} mi</span></div><h3 class="h6 fw-bold text-t1 mb-1">${l.origin} <span aria-hidden="true">→</span> ${l.destination}</h3><p class="small text-secondary mb-0">${l.commodity} · ${number(l.weight)} lb${l.type==="Partial"?" · "+l.deckFeet+" ft":""}</p>${r?`<p class="small text-secondary mb-0 mt-1">Est. out-of-route: ${extraMiles(r.addedMiles)}${extraRate(l,r)!==null?" · $"+decimal(extraRate(l,r))+"/mi":""}</p>`:""}</div><div class="col-sm-auto d-flex d-sm-block align-items-center justify-content-between gap-2 text-sm-end"><div class="h5 mb-sm-2 mb-0 fw-bold">${currency(l.rate)}</div><button class="btn btn-sm btn-outline-secondary" data-load="${l.id}">View load</button></div></div></div></article>`).join(""):'<div class="card border-0 shadow-sm"><div class="card-body py-4 text-center"><p class="mb-2">No sample loads match your search.</p><button id="resetFilters" class="btn btn-outline-secondary btn-sm">Clear filters</button></div></div>';
}
el("searchForm").addEventListener("submit",e=>{e.preventDefault();try{regularCriteria=criteria();searchCriteria={...regularCriteria};message("");el("sort").value="default";el("searchResults").classList.remove("d-none");activateRoute(regularCriteria);renderLoads();}catch(err){message(err.message);}});
el("searchForm").addEventListener("reset",()=>{queueMicrotask(()=>{message("");regularCriteria=null;searchCriteria=emptyCriteria();el("sort").value="default";resetRoute();el("routeActions").classList.add("d-none");el("searchResults").classList.add("d-none");el("loadResults").replaceChildren();el("resultCount").textContent="";visibleResults.clear();});});
el("sort").addEventListener("change",renderLoads);
el("loadResults").addEventListener("click",e=>{
  if(e.target.id==="resetFilters"){el("searchForm").reset();return;}
  const id=e.target.closest("[data-load]")?.dataset.load;
  const result=visibleResults.get(id);if(!result)return;const {load:l,route:r}=result;selectedLoad=l;
  const routeDetails=r?`<dt class="col-6">Est. out-of-route miles</dt><dd class="col-6">${extraMiles(r.addedMiles)}</dd><dt class="col-6">Est. out-of-route rate per mile</dt><dd class="col-6 fw-bold">${extraRate(l,r)===null?"Not applicable":"$"+decimal(extraRate(l,r))}</dd>`:"";
  el("loadTitle").textContent=l.origin+" → "+l.destination;
  el("loadDetails").innerHTML=`<p class="small text-secondary">${l.id} · Sample posting</p><dl class="row mb-0"><dt class="col-6">Equipment</dt><dd class="col-6">${l.equipment}</dd><dt class="col-6">Load type</dt><dd class="col-6">${l.type}</dd><dt class="col-6">Commodity</dt><dd class="col-6">${l.commodity}</dd><dt class="col-6">Weight</dt><dd class="col-6">${number(l.weight)} lb</dd><dt class="col-6">Deck space</dt><dd class="col-6">${l.deckFeet} ft</dd><dt class="col-6">Pickup</dt><dd class="col-6">${l.pickup}</dd><dt class="col-6">Loaded distance</dt><dd class="col-6">${number(l.miles)} mi</dd><dt class="col-6">Offered rate</dt><dd class="col-6 fw-bold">${currency(l.rate)}</dd>${routeDetails}</dl>${r?'<p class="small text-secondary mb-2">*Based on calculated air miles, not actual road miles.</p><button class="btn btn-sm btn-outline-secondary w-100" type="button" id="calculateRoadMiles">Calculate Road Miles</button><p id="roadMileageStatus" class="small text-secondary mt-2 mb-0 d-none" role="status"></p>':""}`;
  el("inquiryStatus").classList.add("d-none");el("inquiryStatus").textContent="";
  bootstrap.Modal.getOrCreateInstance(el("loadModal")).show();
});
el("loadDetails").addEventListener("click",e=>{
  if(!e.target.closest("#calculateRoadMiles"))return;
  const status=el("roadMileageStatus");status.textContent="Road-mile calculation is not connected in this preview. Air-mile estimates are unchanged.";status.classList.remove("d-none");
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
