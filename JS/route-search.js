// Air-mile geographic screening. No routing service or external request is used.
(function(root){
  "use strict";
  const R=3958.7613, rad=x=>x*Math.PI/180, clamp=x=>Math.max(-1,Math.min(1,x));
  function valid(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180;}
  function angular(a,b){const p=rad(a[0]),q=rad(b[0]),dp=q-p,dl=rad(b[1]-a[1]);const h=Math.sin(dp/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(dl/2)**2;return 2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));}
  function miles(a,b){return R*angular(a,b);}
  function bearing(a,b){const p=rad(a[0]),q=rad(b[0]),dl=rad(b[1]-a[1]);return Math.atan2(Math.sin(dl)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(dl));}
  function project(a,b,p){
    const d=angular(a,p), heading=bearing(a,p)-bearing(a,b);
    return {along:R*Math.atan2(Math.sin(d)*Math.cos(heading),Math.cos(d)),cross:R*Math.abs(Math.asin(clamp(Math.sin(d)*Math.sin(heading))))};
  }
  function within(a,b,p,opts,role){
    const projection=project(a,b,p),total=miles(a,b),epsilon=1e-6;
    const startAllowed=role!=="delivery"&&miles(a,p)<=opts.startRadius+epsilon;
    const endAllowed=role!=="pickup"&&miles(b,p)<=opts.endRadius+epsilon;
    if(projection.along< -epsilon)return {...projection,accepted:startAllowed};
    if(projection.along>total+epsilon)return {...projection,accepted:endAllowed};
    return {...projection,accepted:projection.cross<=opts.corridorRadius+epsilon||startAllowed||endAllowed};
  }
  function matchRoute(a,b,p,d,opts){
    if(![a,b,p,d].every(valid)||miles(a,b)<1e-6)return null;
    const pick=within(a,b,p,opts,"pickup"),drop=within(a,b,d,opts,"delivery");
    if(!pick.accepted||!drop.accepted||pick.along>drop.along+1e-6)return null;
    const added=Math.max(0,miles(a,p)+miles(p,d)+miles(d,b)-miles(a,b));
    if(added>opts.maxAddedMiles+1e-6)return null;
    return {addedMiles:added,pickupCrossMiles:pick.cross,deliveryCrossMiles:drop.cross};
  }
  const api={valid,miles,project,within,matchRoute};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.TerminalRouteSearch=api;
})(typeof globalThis!=="undefined"?globalThis:this);
