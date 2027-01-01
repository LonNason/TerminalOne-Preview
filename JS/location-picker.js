// Reusable location combobox. Data: 2025 Census places + USGS GNIS confirmed legacy communities, no ZIP codes.
(() => {
  const base = document.currentScript.src;
  const normalize = s => s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  let catalog = null, loading = null;
  function loadCatalog(){
    if (!loading) loading = Promise.all(Array.from({length:10},(_,i)=>fetch(new URL("../data/locations-"+i+".json?v=2",base)).then(r=>{if(!r.ok)throw Error("Location data unavailable");return r.json();}))).then(parts=>{
      catalog=parts.flat().map(([label,latitude,longitude])=>({id:label.toLowerCase(),label,latitude,longitude,cityKey:normalize(label.slice(0,label.lastIndexOf(",")).replace(/\s*\([^)]*\)$/,"")),key:normalize(label)}));return catalog;
    }).catch(err=>{loading=null;throw err;});
    return loading;
  }
  function attach(input){
    const wrapper=document.createElement("div");wrapper.className="position-relative";
    input.before(wrapper);wrapper.append(input);
    const list=document.createElement("div");list.id=input.id+"-locations";
    list.className="dropdown-menu w-100 overflow-auto";list.style.maxHeight="16rem";list.setAttribute("role","listbox");wrapper.append(list);
    const status=document.createElement("div");status.className="visually-hidden";status.id=input.id+"-location-status";status.setAttribute("aria-live","polite");wrapper.append(status);
    input.setAttribute("role","combobox");input.setAttribute("aria-autocomplete","list");input.setAttribute("aria-controls",list.id);input.setAttribute("aria-expanded","false");input.setAttribute("aria-describedby",status.id);input.setAttribute("autocomplete","off");
    let selected=null, results=[], active=-1, request=0;
    function validity(){input.setCustomValidity(input.value.trim()&&(!selected||input.value!==selected.label)?"Select a city and state from the suggestions.":"");}
    function close(){request++;list.classList.remove("show");input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");active=-1;}
    function open(){list.classList.add("show");input.setAttribute("aria-expanded","true");}
    function message(s){list.replaceChildren();const p=document.createElement("div");p.className="dropdown-item-text small text-secondary";p.textContent=s;list.append(p);status.textContent=s;results=[];active=-1;input.removeAttribute("aria-activedescendant");open();}
    function select(i){const item=results[i];if(!item)return;selected=item;input.value=item.label;input.dataset.locationId=item.id;input.dataset.latitude=item.latitude;input.dataset.longitude=item.longitude;validity();close();status.textContent=item.label+" selected";input.dispatchEvent(new Event("change",{bubbles:true}));}
    function setActive(i){if(!results.length)return;active=(i+results.length)%results.length;Array.from(list.children).forEach((node,j)=>{node.classList.toggle("active",j===active);node.setAttribute("aria-selected",j===active?"true":"false");});const node=list.children[active];input.setAttribute("aria-activedescendant",node.id);node.scrollIntoView({block:"nearest"});}
    async function suggest(){
      const query=normalize(input.value);const token=++request;
      if(!query||selected&&input.value===selected.label){close();return;}
      if(!catalog)message("Loading locations…");
      try{await loadCatalog();}catch{if(token===request&&document.activeElement===input)message("Locations unavailable. Type again to retry.");return;}
      if(token!==request||document.activeElement!==input)return;
      const words=query.split(" ");const ranked=[[],[],[],[]];
      for(const item of catalog){if(item.key===query)ranked[0].push(item);else if(item.cityKey===query)ranked[1].push(item);else if(item.key.startsWith(query))ranked[2].push(item);else if(words.every(w=>item.key.split(" ").some(k=>k.startsWith(w))))ranked[3].push(item);}
      results=ranked.flat().slice(0,12);active=-1;list.replaceChildren();input.removeAttribute("aria-activedescendant");
      if(!results.length){message("No matching location");return;}
      results.forEach((item,i)=>{const node=document.createElement("button");node.type="button";node.tabIndex=-1;node.className="dropdown-item text-wrap";node.id=list.id+"-"+i;node.setAttribute("role","option");node.setAttribute("aria-selected","false");node.textContent=item.label;node.addEventListener("mousedown",e=>e.preventDefault());node.addEventListener("click",()=>{select(i);input.focus();});list.append(node);});
      status.textContent=results.length+" suggestions available. Use arrow keys and Enter to select.";open();
    }
    function invalidate(){selected=null;delete input.dataset.locationId;delete input.dataset.latitude;delete input.dataset.longitude;validity();}
    input.addEventListener("input",()=>{invalidate();suggest();});
    input.addEventListener("focus",()=>{if(input.value&&!selected)suggest();});
    input.addEventListener("blur",()=>{close();validity();});
    input.addEventListener("keydown",e=>{
      if(e.key==="Escape"){close();return;}
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){if(!list.classList.contains("show")){if(input.value&&!selected){e.preventDefault();suggest();}return;}if(results.length){e.preventDefault();setActive(active<0?(e.key==="ArrowDown"?0:results.length-1):active+(e.key==="ArrowDown"?1:-1));}}
      if(e.key==="Enter"&&list.classList.contains("show")&&results.length){e.preventDefault();select(active<0?0:active);}
    });
    input.form?.addEventListener("reset",()=>{close();queueMicrotask(invalidate);});
    validity();
  }
  document.querySelectorAll("[data-location]").forEach(attach);
})();
