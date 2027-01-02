(function(){const last={};function apply(el){if(!el||!el.style)return;for(const name in last)if(el.style.getPropertyValue(name)!==last[name])el.style.setProperty(name,last[name]);}
window.__lpSetViewportVars=function(pairs){try{pairs.forEach(([name,value])=>{last[name]=value;});apply(document.getElementById("lp-mobile-sheet"));if(document.documentElement.classList.contains("lp-drawer-open"))apply(window.__lpShownDrawer());}catch(_){}};window.__lpShownDrawer=function(){const states=document.documentElement.classList;if(states.contains("msb-mobile-drawer-checked")||states.contains("msb-mobile-drawer-closed"))return null;return document.querySelector(".md-sidebar--primary");};window.__lpApplyViewportVars=function(el){try{apply(el);}catch(_){}};})();(function(){const{lpFogEnabled,lpSetFogEnabled,LP_NAV_CTX_KEY,LP_RELATED_BODY_CACHE_KEY,LP_GPS_ROUTE_KEY,LP_GPS_ROUTE_TTL_MS,LP_GPS_ROUTE_TICKET_KEY,LP_GPS_ROUTE_TICKET_TTL_MS,LP_GUIDED_ROUTES_ITEM_ID,LP_GUIDED_ROUTES_PRICE,LP_GUIDED_ROUTES_NAME,lpShopApi,lpShopItemOwned,lpLocalMapAnimationsUnlocked,lpGuidedRoutesUnlocked,lpCurrencyBalance,lpQueueXpActivity,lpMotionReduced,lpConsumeGuestAction,lpAnyMapModalOpen,lpExtractRenderableTitleHtmlFromHeading,lpHasExplicitMastery,lpSplitRevealTitle,lpHasMathMarkup,lpEnsureMathDelimiters,lpExtractMathTexFromNode,lpNodeTitleNeedsTypeset,lpGpsClearRouteState,lpGpsNavigationType,LP_RELATED_KEYS,lpGpsLectureMapSync,lpGpsWeightedChoice,lpGpsEstimateLength,lpGpsNeedsWork,lpMapButtonSvg,lpGpsPlayButtonSvg,lpGpsShuffleButtonSvg,lpCompassButtonSvg,lpH1RouteTargetPinSvg,lpStripMathDelimiters,lpPrettyInlineMathText,lpKatexInlineMathHtml,lpBindTap,LP_MOBILE_SHEET_NAV_KEY,LP_MOBILE_SHEET_LAST_PAGE_KEY,LP_MOBILE_PANEL_ANIM_MS,LP_MOBILE_PANEL_CLOSE_ARROW_LEAD_MS,lpGetMobileSheetState,lpSetMobileSheetState,lpClearMobileSheetAnimTimer,lpGetMobileSheetBody,lpClearMobileSheetPanelInlineStyles,lpPrimeMobileSheetOpenAnimation,lpPrimeMobileSheetCloseAnimation,lpRunMobileSheetPanelAnimation,lpResetMobileSheetAnimClasses,lpSetMobileSheetExpandedImmediate,lpSetMobileSheetScrollGuards,lpStopMobileTapEvent,lpEventTimeNow,lpBindMobileTapAction,lpBindMobileSectionSummaryTaps,lpEnsurePanelSectionChevrons,lpInstallMobileSheetSelectionShield,lpSyncMobileSheetMotionPreference,lpSyncDesktopPanelShiftNow,lpH1RouteMarkerSvg,lpSplitInlineMathParts,lpSetPendingRouteTargetTitle,LP_ROUTE_MAP_MODE,LP_ROUTE_MAP_MAX_DISTANCE,lpRouteMapMode,lpRouteMapFollowsForward,lpPlaceH1RouteBar}=window.MkLP||{};const GRAPH_URL="assets/concept-graph.json";const LP_MAP_MODAL_Z=2147483400;const MASTERY_KEY="concept_mastery_v1";function lpWaitForMapGesture(maxWaitMs){const deadline=Date.now()+maxWaitMs;return new Promise((resolve)=>{const check=()=>{if(!document.querySelector("#lp-map-modal[data-lp-gesturing]")||Date.now()>=deadline)resolve();else setTimeout(check,64);};check();});}
function lpOfferGuidedRoutesUnlock(source){return lpOfferUnlock(LP_GUIDED_ROUTES_ITEM_ID,LP_GUIDED_ROUTES_NAME,LP_GUIDED_ROUTES_PRICE,source||"guided-routes");}
let __lpUnlockPromptBusy=false;async function lpOfferUnlock(itemId,itemName,price,source){try{if(__lpUnlockPromptBusy)return Promise.resolve({ok:false,busy:true});const api=lpShopApi();if(lpShopItemOwned(itemId))return Promise.resolve({ok:true,alreadyOwned:true});if(!api||typeof api.buyShopItem!=='function'){(window.MkDialog?window.MkDialog.alert:window.alert)('The shop is still loading. Please try again in a moment.');return Promise.resolve({ok:false,error:'shop_loading'});}
const balance=lpCurrencyBalance();if(balance+1e-9<Number(price||0)){(window.MkDialog?window.MkDialog.alert:window.alert)(`${itemName} needs ${price} EORbits. You currently have ${Math.round(balance * 10) / 10}.`);return Promise.resolve({ok:false,error:'insufficient_funds'});}
__lpUnlockPromptBusy=true;const ok=await(window.MkDialog?window.MkDialog.confirm(`Unlock ${itemName} for ${price} EORbits?`):window.confirm(`Unlock ${itemName} for ${price} EORbits?`));__lpUnlockPromptBusy=false;if(!ok)return Promise.resolve({ok:false,cancelled:true});return api.buyShopItem(itemId,{source:source||itemId}).then((res)=>{if(!res||res.ok===false){(window.MkDialog?window.MkDialog.alert:window.alert)(res&&res.error==='insufficient_funds'?'Not enough EORbits.':'Unlock failed. Please try again.');return res||{ok:false};}
try{window.dispatchEvent(new CustomEvent('mk-shop-inventory-change',{detail:{itemId,source:source||itemId}}));}catch(_){}
return res;});}catch(err){__lpUnlockPromptBusy=false;try{(window.MkDialog?window.MkDialog.alert:window.alert)((window.MkErrorText||((_,words)=>words))(err,'Unlock failed. Please try again.'));}catch(_){}
return Promise.resolve({ok:false,error:String(err&&err.message||err)});}}
function lpRecordXpActivity(metric,detail){if(window.__mkExamMode)return;try{const d=Object.assign({source:"learning-path",path:currentRelPath?currentRelPath():location.pathname},detail||{});if(window.MkXpActivity&&typeof window.MkXpActivity.record==="function"){window.MkXpActivity.record(metric,d);return;}
if(window.MkXpActivity){if(metric==="map_open"&&typeof window.MkXpActivity.recordMapOpened==="function"){window.MkXpActivity.recordMapOpened(d);return;}
if(metric==="guided_study_start"&&typeof window.MkXpActivity.recordGuidedStudyStarted==="function"){window.MkXpActivity.recordGuidedStudyStarted(d);return;}}
if(window.MkAccountData&&typeof window.MkAccountData.recordActivity==="function"){window.MkAccountData.recordActivity(metric,d,{source:d.source||"learning-path",scope:`${metric}:${d.actionStateKey || d.path || d.eventName || Date.now()}`,throttleMs:0});return;}
lpQueueXpActivity(metric,d);document.dispatchEvent(new CustomEvent("mk:xp-activity",{detail:Object.assign({metric},d)}));}catch(_){}}
installFooterAwareSidebarSpacePatchV2();function installFooterAwareSidebarSpacePatchV2(){const BUILD="mk-footer-aware-sidebar-space-v2-footer-overlay-no-lag";if(window.__mkFooterAwareSidebarSpacePatch===BUILD){try{if(window.MkFooterAwareSidebars&&typeof window.MkFooterAwareSidebars.refresh==="function"){window.MkFooterAwareSidebars.refresh();}}catch(_){}
return;}
window.__mkFooterAwareSidebarSpacePatch=BUILD;const STYLE_ID="mk-footer-aware-sidebar-space-style-v2";let raf=0;let mo=null;let mobileCleared=false;let footerObserver=null;let observedFooters=[];let footerVisibility=new Map();let footerNearViewport=false;function isDesktopLayout(){try{return!!(window.matchMedia&&window.matchMedia("(min-width: 901px)").matches);}catch(_){return(Number(window.innerWidth)||0)>=901;}}
function viewportHeight(){return Math.max(0,Number(window.innerHeight)||Number(document.documentElement.clientHeight)||0);}
function disconnectFooterObserver(){if(footerObserver){try{footerObserver.disconnect();}catch(_){}}
footerObserver=null;observedFooters=[];footerVisibility=new Map();footerNearViewport=false;}
function refreshFooterObserver(){const next=Array.prototype.slice.call(document.querySelectorAll(".md-footer, footer")).filter(function(footer){return footer instanceof HTMLElement;});const same=next.length===observedFooters.length&&next.every(function(footer,index){return footer===observedFooters[index];});if(same&&footerObserver)return;disconnectFooterObserver();observedFooters=next;if(!next.length)return;if(typeof window.IntersectionObserver!=="function")return;footerVisibility=new Map(next.map(function(footer){return[footer,false];}));footerObserver=new IntersectionObserver(function(entries){entries.forEach(function(entry){footerVisibility.set(entry.target,!!entry.isIntersecting);});const near=observedFooters.some(function(footer){return footerVisibility.get(footer)===true;});if(near===footerNearViewport)return;footerNearViewport=near;},{root:null,rootMargin:"180px 0px 180px 0px",threshold:0});next.forEach(function(footer){try{footerObserver.observe(footer);}catch(_){}});}
function mutationTouchesSidebarOrFooter(records){const selector=".md-sidebar, .md-footer, footer, .lp-secondary-fallback";for(let i=0;i<records.length;i++){const record=records[i];const target=record&&record.target;if(target&&target.nodeType===1&&target.closest&&target.closest(selector))return true;const changed=Array.prototype.slice.call((record&&record.addedNodes)||[]).concat(Array.prototype.slice.call((record&&record.removedNodes)||[]));for(let j=0;j<changed.length;j++){const node=changed[j];if(!node||node.nodeType!==1)continue;if((node.matches&&node.matches(selector))||(node.querySelector&&node.querySelector(selector)))return true;}}
return false;}
function asArray(list){return Array.prototype.slice.call(list||[]);}
function removeOldStyles(){["mk-footer-aware-sidebar-space-style-v1","mk-footer-aware-sidebar-space-style-v2"].forEach(function(id){const old=document.getElementById(id);if(old&&old.id!==STYLE_ID&&old.parentNode)old.parentNode.removeChild(old);});}
function ensureStyles(){removeOldStyles();const existing=document.getElementById(STYLE_ID);if(existing)return;const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
  @media (min-width: 901px){
    /* Material owns sidebar height/overflow. The footer masks the sidebars at
       page end, so no JavaScript geometry follows document scroll. */
    html.mk-footer-aware-sidebars .md-footer,
    html.mk-footer-aware-sidebars footer.md-footer,
    html.mk-footer-aware-sidebars body > footer{
      position:relative !important;
      z-index:90 !important;
      isolation:isolate !important;
    }
    html.mk-footer-aware-sidebars #msb-desktop-scrollbar{
      z-index:35 !important;
    }
  }
  `;(document.head||document.documentElement).appendChild(st);}
function clearManagedStyles(){document.documentElement.classList.remove("mk-footer-aware-sidebars","mk-footer-offscreen-sidebars");}
function clearManagedStylesOnce(){if(mobileCleared)return;clearManagedStyles();mobileCleared=true;}
function apply(){raf=0;if(!isDesktopLayout()){clearManagedStylesOnce();return;}
mobileCleared=false;ensureStyles();const html=document.documentElement;html.classList.add("mk-footer-aware-sidebars");}
function schedule(){if(!isDesktopLayout()){if(raf){try{window.cancelAnimationFrame(raf);}catch(_){}
raf=0;}
clearManagedStylesOnce();disconnectFooterObserver();return;}
if(raf)return;raf=window.requestAnimationFrame(apply);}
function applyNow(){if(raf){try{window.cancelAnimationFrame(raf);}catch(_){}
raf=0;}
apply();}
window.MkFooterAwareSidebars={refresh:function(){ensureStyles();refreshFooterObserver();schedule();},apply:apply,applyNow:applyNow,isFooterNear:function(){return footerNearViewport;}};function refresh(){if(!isDesktopLayout()){schedule();return;}
ensureStyles();refreshFooterObserver();schedule();}
["resize","orientationchange","pageshow","load"].forEach(function(name){window.addEventListener(name,refresh,{passive:true});});document.addEventListener("DOMContentLoaded",refresh,{once:true});document.addEventListener("DOMContentSwitch",refresh);try{mo=new MutationObserver(function(records){if(!mutationTouchesSidebarOrFooter(records||[]))return;refreshFooterObserver();schedule();});mo.observe(document.documentElement,{childList:true,subtree:true});}catch(_){}
refresh();window.setTimeout(refresh,120);window.setTimeout(refresh,420);}
function __mkInstallSharedJsonFetch(){try{if(typeof window.__mkFetchJsonShared==="function")return window.__mkFetchJsonShared;window.__mkFetchJsonShared=function(url,options){const key=String(url||"");if(!key)return Promise.resolve(null);if(!window.__mkSharedJsonPromiseMap)window.__mkSharedJsonPromiseMap=Object.create(null);const map=window.__mkSharedJsonPromiseMap;if(map[key])return map[key];const opts=Object.assign({credentials:"same-origin"},options||{});const p=fetch(key,opts).then((r)=>{if(!r||!r.ok)throw new Error(`Failed to fetch JSON: ${key}`);return r.json();}).catch((err)=>{try{delete map[key];}catch(_){}
throw err;});map[key]=p;return p;};return window.__mkFetchJsonShared;}catch(_){return function(url,options){return fetch(String(url||""),Object.assign({credentials:"same-origin"},options||{})).then((r)=>{if(!r||!r.ok)throw new Error(`Failed to fetch JSON: ${url}`);return r.json();});};}}
const __mkFetchJsonShared=__mkInstallSharedJsonFetch();function __mkRunIdle(task,timeoutMs){const fn=typeof task==="function"?task:function(){};const timeout=Math.max(0,Number(timeoutMs)||0);if(typeof window.__mkRunWhenInteractionIdle==="function"){return window.__mkRunWhenInteractionIdle(function(){try{fn();}catch(_){}},timeout);}
try{if(typeof window.requestIdleCallback==="function"){return window.requestIdleCallback(()=>{try{fn();}catch(_){}},timeout?{timeout}:undefined);}}catch(_){}
return window.setTimeout(()=>{try{fn();}catch(_){}},timeout?Math.min(timeout,180):120);}
function __lpIsPhoneTouch(){try{if(!window.matchMedia)return false;const coarse=window.matchMedia('(pointer: coarse)').matches;if(!coarse)return false;const isTablet=window.matchMedia('(min-width: 768px)').matches&&window.matchMedia('(min-height: 700px)').matches;return!isTablet;}catch(_){return false;}}
let siteRootUrl="";function getSiteRootUrl(){return siteRootUrl||(siteRootUrl=findSiteRootUrl());}
function findSiteRootUrl(){const script=document.querySelector('script[src*="assets/javascripts/bundle"]');const link=document.querySelector('link[href*="assets/stylesheets/main"]')||document.querySelector('link[href*="assets/stylesheets"]');const attr=script?script.getAttribute("src"):(link?link.getAttribute("href"):null);const assetUrl=attr?new URL(attr,document.baseURI):new URL(document.baseURI);const p=assetUrl.pathname;const idx=p.indexOf("/assets/");if(idx>=0)return assetUrl.origin+p.slice(0,idx+1);const base=new URL(document.baseURI);if(!base.pathname.endsWith("/"))base.pathname+="/";return base.origin+base.pathname;}
function normLoc(loc){return String(loc||"").split("#")[0].replace(/^\/+/g,"");}
function lpCanonKey(loc){const s0=normLoc(loc).replace(/\\/g,"/");if(!s0)return"";let s=s0.replace(/\/index\.html?$/i,"");s=s.replace(/\/+$/g,"");return s;}
function lpPairKey(a,b){const ca=lpCanonKey(a);const cb=lpCanonKey(b);const lo=ca<cb?ca:cb;const hi=ca<cb?cb:ca;return`${lo}||${hi}`;}
function currentRelPath(){const siteRoot=new URL(getSiteRootUrl());const rootPath=siteRoot.pathname.endsWith("/")?siteRoot.pathname:siteRoot.pathname+"/";let p=String(window.location.pathname||"");if(p.startsWith(rootPath))p=p.slice(rootPath.length);return p.replace(/^\/+/g,"");}
function isConceptPage(relPath){const p=String(relPath||"").toLowerCase();if(!p)return false;if(p.endsWith("/"))return false;if(!p.endsWith(".html"))return false;if(p==="index.html"||p.endsWith("/index.html"))return false;const segs=String(relPath||"").split("/").filter(Boolean);return segs.length>=2;}
function escapeHtml(s){return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");}
function cleanTitle(s){return String(s||"").replaceAll("\u00B6","").replace(/\s+/g," ").trim();}
function toAbsoluteUrl(loc){const root=getSiteRootUrl();const cleanLoc=String(loc).replace(/^\//,"");return new URL(cleanLoc,root).toString().split("#")[0]+"#top";}
function toAbsolutePageUrl(loc){const root=getSiteRootUrl();const cleanLoc=String(loc).replace(/^\//,"");return new URL(cleanLoc,root).toString().split("#")[0];}
function lpResolveSiteHref(href,fallbackLoc){const loc=normLoc(fallbackLoc||"");if(loc&&isConceptPage(loc))return toAbsoluteUrl(loc);const raw=String(href||"").trim();if(!raw)return"";if(raw.startsWith("#"))return raw;try{const abs=new URL(raw,document.baseURI);const rel=urlToRelPath(abs.toString());if(rel&&isConceptPage(rel))return toAbsoluteUrl(rel);if(/^[a-z][a-z0-9+.-]*:/i.test(raw)||raw.startsWith("//")||raw.startsWith("/")){return abs.toString();}}catch(_){}
const clean=raw.replace(/^\/+/,"").replace(/^(?:\.\/)+/,"").replace(/^(?:\.\.\/)+/,"");if(clean&&isConceptPage(clean))return toAbsoluteUrl(clean);return raw;}
function lpNavHrefFromAnchor(a){if(!a)return"";try{const loc=(a.dataset&&a.dataset.lpLoc)?a.dataset.lpLoc:(a.getAttribute("data-lp-loc")||"");const raw=a.getAttribute("href")||a.href||"";return lpResolveSiteHref(raw,loc);}catch(_){return"";}}
function isSameOriginUrl(u){try{const url=new URL(u,document.baseURI);return url.origin===window.location.origin;}catch(_){return false;}}
function urlToRelPath(u){try{const siteRoot=new URL(getSiteRootUrl());const url=new URL(u,document.baseURI);if(url.origin!==siteRoot.origin)return null;const rootPath=siteRoot.pathname.endsWith("/")?siteRoot.pathname:siteRoot.pathname+"/";let p=url.pathname;if(p.startsWith(rootPath))p=p.slice(rootPath.length);return p.replace(/^\/+/g,"");}catch(_){return null;}}
function getPageTitleFromDom(){const h1=document.querySelector("article.md-content__inner h1");if(!h1)return"";try{const html=__lpSanitizeRenderedMathHtml(String(lpExtractRenderableTitleHtmlFromHeading(h1)||'').trim());if(html){const txt=__lpTitleHtmlToText(html);if(txt)return txt;}}catch(_){}
return cleanTitle(h1.textContent||"");}
function getPageTitleHtmlFromDom(){const h1=document.querySelector("article.md-content__inner h1");return h1?__lpSanitizeRenderedMathHtml(lpExtractRenderableTitleHtmlFromHeading(h1)):"";}
function lpPanelStatusIcon(loc,rec,fallbackM){return window.MkConceptConnections.statusFor(loc,rec,fallbackM);}
function lpScoreFor(loc,rec){const cm=window.ConceptMastery;try{if(cm&&typeof cm.scoreOf==="function")return cm.scoreOf(loc,{record:rec===undefined?getMastery(loc):rec});}catch(_){}
return null;}
function lpReadyFor(loc,rec){const cm=window.ConceptMastery;return cm&&typeof cm.readyValue==="function"?cm.readyValue(lpScoreFor(loc,rec)):0;}
let __lpMasteryCacheSignature=null;let __lpMasteryCacheAll=null;let __lpMasteryRecordCache=new Map();let __lpMasterySignatureReadAt=Number.NEGATIVE_INFINITY;let __lpMasterySignatureValue='';let __lpMasteryCanonIndex=null;function lpInvalidateMasteryCache(){__lpMasteryCacheSignature=null;__lpMasteryCacheAll=null;__lpMasteryRecordCache=new Map();__lpMasterySignatureReadAt=Number.NEGATIVE_INFINITY;__lpMasteryCanonIndex=null;}
function lpMasteryCanonIndex(all){if(__lpMasteryCanonIndex)return __lpMasteryCanonIndex;const index=new Map();try{Object.keys(all||{}).forEach((storedKey)=>{const canon=lpCanonKey(storedKey);if(!canon||index.has(canon))return;index.set(canon,all[storedKey]);});}catch(_){}
__lpMasteryCanonIndex=index;return index;}
function lpReadMasteryAllCached(){if(!window.ConceptMastery||typeof window.ConceptMastery._readAll!=="function")return null;const sig=lpCurrentMasterySignature();if(__lpMasteryCacheAll&&__lpMasteryCacheSignature===sig)return __lpMasteryCacheAll;let all=null;try{all=window.ConceptMastery._readAll()||{};}catch(_){all=null;}
if(!all||typeof all!=="object"||Array.isArray(all))return null;__lpMasteryCacheSignature=sig;__lpMasteryCacheAll=all;__lpMasteryRecordCache=new Map();__lpMasteryCanonIndex=null;return all;}
function getMastery(loc){if(!window.ConceptMastery)return null;const key=normLoc(loc);if(!key)return null;const all=lpReadMasteryAllCached();if(all){if(__lpMasteryRecordCache.has(key))return __lpMasteryRecordCache.get(key);let raw=all[key]||all[key.replace(/\/+$/,"")]||null;if(!raw){const canon=lpCanonKey(key);if(canon)raw=lpMasteryCanonIndex(all).get(canon)||null;}
const rec=raw?(typeof window.ConceptMastery._normaliseRecord==="function"?window.ConceptMastery._normaliseRecord(raw):raw):null;__lpMasteryRecordCache.set(key,rec);return rec;}
return window.ConceptMastery.get(key);}
function lpCurrentMasterySignature(){try{const now=Date.now();if(now-__lpMasterySignatureReadAt<16)return __lpMasterySignatureValue;__lpMasterySignatureValue=String(localStorage.getItem(MASTERY_KEY)||"");__lpMasterySignatureReadAt=now;return __lpMasterySignatureValue;}catch(_){return"";}}
function lpWasVisited(loc){const rec=getMastery(loc);if(!rec)return false;return!!(rec.visited||(Number(rec.visitCount)||0)>0||(Number(rec.viewCount)||0)>0||(Number(rec.lastViewed)||0)>0||(Number(rec.lastReviewed)||0)>0||(Array.isArray(rec.history)&&rec.history.length>0));}
try{if(!window.__lpMasteryCacheInvalidationInstalled){window.__lpMasteryCacheInvalidationInstalled=true;window.addEventListener("conceptMasteryChanged",lpInvalidateMasteryCache);window.addEventListener("storage",(e)=>{try{if(e&&(e.key===MASTERY_KEY||e.key===null))lpInvalidateMasteryCache();}catch(_){}});}}catch(_){}
function lpMapReadinessData(loc,record,reader){const rec=record===undefined?getMastery(loc):record;const m=rec&&typeof rec.m==="number"?rec.m:null;let score=null;try{score=reader?reader(loc,rec):lpScoreFor(loc,rec);}catch(_){}
const hasEvidence=!!(score&&score.hasEvidence);const pct=hasEvidence?score.score:0;const rated=lpHasExplicitMastery(rec,m);const visited=!rated&&!!(rec&&rec.visited);const level=rated?({3:"mastered",2:"clear",1:"unclear",0:"unknown"}[m]||"unrated"):(visited?"visited":"unrated");return{pct,level,rated,visited,hasEvidence};}
function lpLimitDependentsForMap(graph,loc){return uniq(getDependents(graph,loc)).sort((a,b)=>{const ka=lpCanonKey(a),kb=lpCanonKey(b);return ka<kb?-1:ka>kb?1:0;}).slice(0,10);}
try{localStorage.removeItem("lp_map_keep_expansions_v1");localStorage.removeItem("lp_map_kept_expansions_v1");}catch(_){}
async function loadGraph(){const root=getSiteRootUrl();const url=new URL(GRAPH_URL,root).toString();const graph=await __mkFetchJsonShared(url).catch(()=>null);if(!graph)throw new Error("failed to load graph");try{if(graph.titleMath&&typeof graph.titleMath==="object")window.__lpTitleMathHtml=graph.titleMath;}catch(_){}
return graph;}
async function typesetMathSafe(elements){try{const els=(elements||[]).filter(Boolean);if(!els.length)return;const needsTypeset=(el)=>{try{if(!el)return false;const pendingSelector='script[type^="math/tex"], script[type^="math/asciimath"], [data-lp-pending-math="1"], .arithmatex';if(el.matches&&el.matches(pendingSelector))return true;if(el.querySelector&&el.querySelector(pendingSelector))return true;const raw=String((el.getAttribute&&(el.getAttribute("data-lp-raw-title")||el.getAttribute("data-tex")||el.getAttribute("data-latex")||el.getAttribute("data-math")))||"");if(lpHasMathMarkup(raw))return true;const text=String(el.textContent||"");if(lpHasMathMarkup(text))return true;const html=String(el.innerHTML||"");return lpHasMathMarkup(html)&&!/<(?:mjx-container|math)\b|class=["'][^"']*(?:katex|MathJax)/i.test(html);}catch(_){return true;}};const targets=els.filter(needsTypeset);if(!targets.length)return;if(window.__mkRenderDynamicMathAsync){await window.__mkRenderDynamicMathAsync(targets).catch(()=>{});return;}
if(window.__mkRenderDynamicMath){await Promise.resolve(window.__mkRenderDynamicMath(targets)).catch(()=>{});return;}
if(window.MathJax&&typeof window.MathJax.typesetPromise==="function"){const sp=window.MathJax.startup&&window.MathJax.startup.promise;if(sp&&typeof sp.then==="function")await sp;await window.MathJax.typesetPromise(targets).catch(()=>{});}}catch(_){}}
function lpCacheTitleElement(graphRef,titleEl){try{if(!titleEl)return;const loc=titleEl.getAttribute&&titleEl.getAttribute('data-lp-title-loc')?normLoc(titleEl.getAttribute('data-lp-title-loc')||''):normLoc((titleEl.closest&&titleEl.closest('[data-lp-loc]')&&titleEl.closest('[data-lp-loc]').getAttribute('data-lp-loc'))||'');if(!loc)return;const html=__lpSanitizeRenderedMathHtml(String(titleEl.innerHTML||'').trim());const rawTitle=String((titleEl.getAttribute&&titleEl.getAttribute('data-lp-raw-title'))||'').trim();const text=lpTitleTextForCache(titleEl,html);if(html)__lpSetTitleHtmlCache(graphRef,loc,html,true);if(text){__lpSetTitleCache(graphRef,loc,text,true);if(!(rawTitle&&lpHasMathMarkup(rawTitle))){__lpForceGraphNodeTitle(graphRef,loc,text);}}}catch(_){}}
async function lpTypesetTitleElements(graphRef,root){try{const host=root&&root.querySelectorAll?root:null;if(!host)return;const els=Array.from(host.querySelectorAll('.lp-name, .lp-h1-route-target-text')).filter((el)=>lpNodeTitleNeedsTypeset(el));if(!els.length)return;await typesetMathSafe(els);els.forEach((el)=>{try{lpDeduplicateRenderedMathInTitleEl(el);}catch(_){}});els.forEach((el)=>lpCacheTitleElement(graphRef,el));}catch(_){}}
function lpRebuildTitleElFromRawMath(titleEl){try{if(!titleEl||!titleEl.querySelectorAll)return false;const rawTitle=String((titleEl.getAttribute&&titleEl.getAttribute('data-lp-raw-title'))||'').trim();if(!rawTitle||!lpHasMathMarkup(rawTitle))return false;const parts=lpSplitInlineMathParts(rawTitle);if(!Array.isArray(parts)||!parts.some((part)=>part&&part.type==='math'))return false;const renderedNodes=[];let prevRoot=null;let prevSig='';Array.from(titleEl.querySelectorAll('mjx-container, .MathJax, math, .katex')).forEach((node)=>{try{const sig=`${String(node.tagName || '').toLowerCase()}|${cleanTitle(node.textContent || '')}`;if(!sig)return;if(prevRoot&&sig===prevSig){let p=node.previousSibling;while(p&&p.nodeType===3&&!String(p.textContent||'').trim())p=p.previousSibling;const adjacentCopy=(p===prevRoot)||!!(prevRoot.contains&&prevRoot.contains(node));if(adjacentCopy){prevRoot=node;prevSig=sig;return;}}
renderedNodes.push(node.cloneNode(true));prevRoot=node;prevSig=sig;}catch(_){}});if(!renderedNodes.length)return false;while(titleEl.firstChild)titleEl.removeChild(titleEl.firstChild);let mathIdx=0;parts.forEach((part)=>{if(!part)return;if(part.type==='text'){const txt=String(part.text||'');if(txt)titleEl.appendChild(document.createTextNode(txt));return;}
const rendered=renderedNodes[mathIdx++]||null;if(rendered)titleEl.appendChild(rendered);});return mathIdx>0;}catch(_){return false;}}
function lpTitleTextForCache(titleEl,sanitizedHtml){try{const html=String(sanitizedHtml||'').trim();const rawTitle=String((titleEl&&titleEl.getAttribute&&titleEl.getAttribute('data-lp-raw-title'))||'').trim();if(rawTitle&&lpHasMathMarkup(rawTitle))return cleanTitle(rawTitle);if(html&&/<(?:mjx-container|math)\b|class=["\'][^"\']*katex/i.test(html)){const txt=__lpTitleHtmlToText(html);if(txt)return txt;}}catch(_){}
return cleanTitle((titleEl&&titleEl.textContent)||'');}
function lpDeduplicateRenderedMathInTitleEl(titleEl){try{if(!titleEl)return;const rebuilt=lpRebuildTitleElFromRawMath(titleEl);const raw=String(titleEl.innerHTML||'').trim();if(!raw)return;try{const mathEls=Array.from(titleEl.querySelectorAll('mjx-container, .MathJax, math, .katex'));if(mathEls.length>1){const sigOf=(el)=>String(el.tagName||'').toLowerCase()+'|'+cleanTitle(el.textContent||'');const isMathEl=(el)=>!!(el&&el.matches&&el.matches('mjx-container, .MathJax, math, .katex'));mathEls.forEach((el)=>{if(!el.isConnected)return;let prev=el.previousSibling;while(prev&&prev.nodeType===3&&!String(prev.textContent||'').trim())prev=prev.previousSibling;if(prev&&prev.nodeType===1&&isMathEl(prev)&&sigOf(prev)===sigOf(el)){try{el.remove();}catch(_){}}});}}catch(_){}
try{const fullText=String(titleEl.textContent||'').trim();const half=Math.floor(fullText.length/2);if(half>0){const firstHalf=fullText.slice(0,half).trim();const secondHalf=fullText.slice(half).trim();if(firstHalf&&secondHalf&&firstHalf===secondHalf){const rawTitle=String((titleEl.getAttribute&&titleEl.getAttribute('data-lp-raw-title'))||'').trim();if(rawTitle){const rebuilt2=lpRebuildTitleElFromRawMath(titleEl);if(!rebuilt2){titleEl.textContent=firstHalf;}}}}}catch(_){}
const afterDedup=String(titleEl.innerHTML||'').trim();const cleaned=__lpSanitizeRenderedMathHtml(afterDedup);if(cleaned&&cleaned!==afterDedup)titleEl.innerHTML=cleaned;else if(rebuilt&&cleaned)titleEl.innerHTML=cleaned;}catch(_){}}
function saveNavContext(ctx){try{sessionStorage.setItem(LP_NAV_CTX_KEY,JSON.stringify(ctx));}catch(_){}}
function lpGpsNormalizeRoutePath(path){const out=[];const seen=new Set();for(const raw of(Array.isArray(path)?path:[])){const loc=normLoc(raw);if(!loc||!isConceptPage(loc))continue;const key=lpCanonKey(loc);if(seen.has(key))continue;seen.add(key);out.push(loc);}
return out;}
function lpGpsReadRouteState(){try{const raw=sessionStorage.getItem(LP_GPS_ROUTE_KEY);if(!raw)return null;const obj=JSON.parse(raw);if(!obj||!obj.ts)return null;if((Date.now()-Number(obj.ts))>LP_GPS_ROUTE_TTL_MS){sessionStorage.removeItem(LP_GPS_ROUTE_KEY);return null;}
const path=lpGpsNormalizeRoutePath(obj.path);if(!path.length)return null;const target=normLoc(obj.target||path[path.length-1]||'');let currentIndex=Number.isFinite(Number(obj.currentIndex))?Number(obj.currentIndex):0;currentIndex=Math.max(0,Math.min(path.length-1,currentIndex));return{ts:Number(obj.ts)||Date.now(),target,path,currentIndex,currentLoc:normLoc(obj.currentLoc||path[currentIndex]||''),origin:obj.origin==='random'?'random':'',completed:!!obj.completed};}catch(_){return null;}}
function lpGpsWriteRouteState(state){try{if(!state){sessionStorage.removeItem(LP_GPS_ROUTE_KEY);return;}
const path=lpGpsNormalizeRoutePath(state.path);if(!path.length){sessionStorage.removeItem(LP_GPS_ROUTE_KEY);return;}
let currentIndex=Number.isFinite(Number(state.currentIndex))?Number(state.currentIndex):0;currentIndex=Math.max(0,Math.min(path.length-1,currentIndex));const payload={ts:Date.now(),target:normLoc(state.target||path[path.length-1]||''),path,currentIndex,currentLoc:normLoc(state.currentLoc||path[currentIndex]||''),completed:!!state.completed};if(state.origin==='random')payload.origin='random';sessionStorage.setItem(LP_GPS_ROUTE_KEY,JSON.stringify(payload));}catch(_){}}
function lpGpsReadRouteTicket(){try{const raw=sessionStorage.getItem(LP_GPS_ROUTE_TICKET_KEY);if(!raw)return null;const obj=JSON.parse(raw);if(!obj||!obj.ts)return null;if((Date.now()-Number(obj.ts))>LP_GPS_ROUTE_TICKET_TTL_MS){sessionStorage.removeItem(LP_GPS_ROUTE_TICKET_KEY);return null;}
const to=normLoc(obj.to||'');if(!to)return null;return{ts:Number(obj.ts)||0,to};}catch(_){return null;}}
function lpGpsWriteRouteTicket(loc){try{const to=normLoc(loc||'');if(!to){sessionStorage.removeItem(LP_GPS_ROUTE_TICKET_KEY);return;}
sessionStorage.setItem(LP_GPS_ROUTE_TICKET_KEY,JSON.stringify({ts:Date.now(),to}));}catch(_){}}
function lpGpsValidateRouteEntryForPage(currentLoc){const state=lpGpsReadRouteState();if(!state)return null;const cur=normLoc(currentLoc||currentRelPath());if(!cur)return state;const navType=lpGpsNavigationType();if(navType==='reload')return state;if(navType==='back_forward'&&lpGpsRouteIndexForLoc(state,cur)>=0)return state;const ticket=lpGpsReadRouteTicket();if(ticket&&lpCanonKey(ticket.to)===lpCanonKey(cur))return state;lpGpsClearRouteState();return null;}
function lpGpsClearPlanCache(targetLoc){const target=normLoc(targetLoc||currentRelPath());const memKey=`${currentRelPath()}::${lpCanonKey(target)}`;try{if(window.__lpGpsPlanMem&&Object.prototype.hasOwnProperty.call(window.__lpGpsPlanMem,memKey)){delete window.__lpGpsPlanMem[memKey];}}catch(_){}}
function lpGpsRerollPlan(targetLoc){lpGpsClearRouteState();lpGpsClearPlanCache(targetLoc);}
function lpGpsRouteIndexForLoc(state,loc){if(!state||!Array.isArray(state.path))return-1;const key=lpCanonKey(loc);if(!key)return-1;return state.path.findIndex((it)=>lpCanonKey(it)===key);}
function lpGpsSyncRouteStateForPage(currentLoc){const state=lpGpsReadRouteState();if(!state)return null;const cur=normLoc(currentLoc||currentRelPath());if(!cur)return state;const idx=lpGpsRouteIndexForLoc(state,cur);if(idx<0)return state;const done=idx===(state.path.length-1)&&lpCanonKey(cur)===lpCanonKey(state.target);if(state.currentIndex!==idx||state.currentLoc!==cur||state.completed!==done){state.currentIndex=idx;state.currentLoc=cur;state.completed=done;lpGpsWriteRouteState(state);}
return state;}
function lpGpsBuildRouteStateFromPlan(plan,startIndex){const steps=plan&&Array.isArray(plan.steps)?plan.steps:[];const path=lpGpsNormalizeRoutePath(steps.map((step)=>step&&step.loc));if(!path.length)return null;let idx=Number.isFinite(Number(startIndex))?Number(startIndex):0;idx=Math.max(0,Math.min(path.length-1,idx));return{target:normLoc((plan&&plan.target)||path[path.length-1]||''),path,currentIndex:idx,currentLoc:path[idx]||'',completed:idx===path.length-1&&lpCanonKey(path[idx])===lpCanonKey((plan&&plan.target)||path[path.length-1]||'')};}
function lpGpsOpenStepFromPlan(plan,stepIndex){const state=lpGpsBuildRouteStateFromPlan(plan,stepIndex);if(!state||!state.path.length)return;lpGpsWriteRouteState(state);hideKnowledgeGpsModal();const dest=state.path[state.currentIndex]||state.target;try{const destAbs=toAbsoluteUrl(dest);const curAbs=window.location.href.split('#')[0];const destAbs0=destAbs.split('#')[0];if(curAbs===destAbs0){window.location.replace(destAbs);return;}}catch(_){}
lpNavigate(toAbsoluteUrl(dest),dest,{keepGpsRoute:true});}
function lpGpsNavigateActiveRouteTo(stepIndex){const state=lpGpsReadRouteState();if(!state||!state.path.length)return;let idx=Number.isFinite(Number(stepIndex))?Number(stepIndex):state.currentIndex;idx=Math.max(0,Math.min(state.path.length-1,idx));state.currentIndex=idx;state.currentLoc=state.path[idx]||'';state.completed=idx===state.path.length-1&&lpCanonKey(state.currentLoc)===lpCanonKey(state.target);lpGpsWriteRouteState(state);lpNavigate(toAbsoluteUrl(state.currentLoc),state.currentLoc,{keepGpsRoute:true});}
function lpGpsActiveTargetForPage(currentLoc){const state=lpGpsSyncRouteStateForPage(currentLoc);const cur=normLoc(currentLoc||currentRelPath());if(!state||!cur)return cur;return lpGpsRouteIndexForLoc(state,cur)>=0?normLoc(state.target||cur):cur;}
function installPanelClickHardFix(){if(window.__lpPanelHardFixV2)return;window.__lpPanelHardFixV2=true;function handle(e){try{if(!e)return;const target=e.target&&e.target.closest?e.target:null;if(!target)return;const inPanel=target.closest("#lp-side-panel");if(!inPanel)return;if("button"in e&&e.button!==0)return;if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const openBtn=target.closest("#lp-side-panel [data-lp-open-map]");if(openBtn){e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();lpOpenConceptMap({tab:"near",opener:openBtn});return;}
const gpsBtn=target.closest("#lp-side-panel [data-lp-open-gps]");if(gpsBtn){e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();const targetLoc=lpGpsActiveTargetForPage(gpsBtn.getAttribute('data-lp-target')||inPanel.dataset.lpCurrentLoc||currentRelPath());const gpsModal=document.getElementById("lp-gps-modal");if(gpsModal&&typeof gpsModal.__lpOpen==="function")gpsModal.__lpOpen(targetLoc);else if(typeof showKnowledgeGpsModal==='function')showKnowledgeGpsModal(window.__lpLearningPathGraph,targetLoc);return;}
const routeMapBtn=target.closest("#lp-side-panel [data-lp-open-route-map]");if(routeMapBtn){e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();if(routeMapBtn.disabled)return;const mode=lpRouteMapMode(routeMapBtn.getAttribute('data-lp-open-route-map'));lpOpenConceptMap({tab:mode===LP_ROUTE_MAP_MODE.FROM_HERE?"dep":"pre",opener:routeMapBtn}).then(opened=>{if(opened)lpRecordXpActivity("map_open",{source:"learning-path-panel-open-route-map",eventName:"data-lp-open-route-map",mode});});return;}
if(lpIsMobileSheet())return;const a=target.closest('a.lp-row[href]');if(!a)return;e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();lpNavigate(lpNavHrefFromAnchor(a),(a.dataset&&a.dataset.lpLoc)?a.dataset.lpLoc:"");}catch(_){}}
window.addEventListener("pointerdown",handle,true);window.addEventListener("click",(e)=>{if(typeof e.detail==="number"&&e.detail!==0)return;handle(e);},true);}
function lpNavigate(href,fallbackLoc,opts){const finalHref=lpResolveSiteHref(href,fallbackLoc);try{const fromRel=currentRelPath();const toRel=urlToRelPath(finalHref)||normLoc(fallbackLoc||"");const keepGpsRoute=!!(opts&&opts.keepGpsRoute);if(keepGpsRoute)lpGpsWriteRouteTicket(toRel||fallbackLoc||'');else lpGpsClearRouteState();if(fromRel&&toRel&&isConceptPage(fromRel)&&isConceptPage(toRel)){saveNavContext({ts:Date.now(),from:normLoc(fromRel),fromTitle:getPageTitleFromDom(),to:normLoc(toRel),});}}catch(_){}
try{window.location.href=finalHref||href;}catch(_){}}
function setupInternalNavCapture(){installPanelClickHardFix();if(window.__lpNavCaptureInstalledV2)return;window.__lpNavCaptureInstalledV2=true;document.addEventListener("click",(e)=>{try{if(!e||e.defaultPrevented)return;if(e.button!==0)return;if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(!a||a.hasAttribute('download')||a.matches('#lp-map-modal a.cm-p, #course-map a.cu-home'))return;const href=a.getAttribute("href");if(!href)return;if(a.getAttribute("target")==="_blank")return;if(!isSameOriginUrl(href))return;const preserveRoute=!!(a.matches&&a.matches('[data-lp-h1-route-jump]'));if(!preserveRoute){try{const abs=new URL(href,document.baseURI);const leavesCurrentDocument=abs.origin===window.location.origin&&(abs.pathname!==window.location.pathname||abs.search!==window.location.search);if(leavesCurrentDocument)lpGpsClearRouteState();}catch(_){}}
const toRel=urlToRelPath(href);if(!toRel||!isConceptPage(toRel))return;const fromRel=currentRelPath();if(!fromRel||!isConceptPage(fromRel))return;saveNavContext({ts:Date.now(),from:normLoc(fromRel),fromTitle:getPageTitleFromDom(),to:normLoc(toRel),});}catch(_){}},true);}
function uniq(arr){return Array.from(new Set((arr||[]).map(normLoc))).filter(Boolean);}
function __lpMapLastSlug(loc){try{let s=normLoc(loc).replace(/\\/g,"/");s=s.replace(/\/index\.html?$/i,"").replace(/\.html?$/i,"").replace(/\/+$/g,"");return decodeURIComponent((s.split("/").filter(Boolean).pop()||"")).replace(/_/g,"-").trim();}catch(_){return"";}}
function __lpMapHasMath(s){return/\\\(|\\\[|\$\$[\s\S]+?\$\$|\$[^$]+\$|<(?:mjx-container|math)\b|class=["'][^"']*katex/i.test(String(s||""));}
function __lpCollapseRepeatedMathLetters(s){return cleanTitle(String(s||"")).replace(/\b([A-Za-z])\1+(?=[-–—−_ ]?[A-Za-z])/g,"$1").replace(/([A-Za-z])\s+\1(?=[-–—−_ ]?[A-Za-z])/g,"$1").replace(/([A-Za-z])\s+\1\s+\1(?=[-–—−_ ]?[A-Za-z])/g,"$1");}
function __lpRemoveSingleLetterMathKey(s){return __lpMapTitleKey(String(s||"").replace(/(^|[\s-–—−_])([A-Za-z])(?=[\s-–—−_]+[A-Za-z])/g,"$1").replace(/[\s-–—−_]+/g," "));}
function __lpRawMathTitleFromGraphNode(graph,key,aliases){try{const node=__lpReadGraphNodeForLoc(graph,key,aliases)||null;if(!node||typeof node!=="object")return"";const vals=[node.title,node.name,node.label].map((x)=>cleanTitle(x||"")).filter(Boolean);for(const v of vals)if(__lpMapHasMath(v))return v;return"";}catch(_){return"";}}
function __lpShouldBlockTitleMutation(graph,key,incomingTitle,aliases){try{const incoming=cleanTitle(incomingTitle||"");if(!incoming)return true;const sourceMath=__lpRawMathTitleFromGraphNode(graph,key,aliases);if(sourceMath&&!__lpMapHasMath(incoming))return true;if(!__lpMapHasMath(incoming)&&__lpTitleTextLooksBrokenForLoc(key,incoming))return true;}catch(_){}
return false;}
function __lpMapTitleWord(w,i,prev){const x=String(w||"").trim();if(!x)return"";const lo=x.toLowerCase();if(["and","or","of","in","on","to","for","the","a","an","th"].includes(lo))return lo;if(i>0&&["test","series","norm","metric","space","axis","algebra","field","root","set","rule","function"].includes(lo))return lo;if(prev&&String(prev).toLowerCase()==="th")return x.charAt(0).toUpperCase()+x.slice(1);return x.charAt(0).toUpperCase()+x.slice(1);}
function __lpShouldAutoMathSlugToken(tok,next,prev,parts){const t=String(tok||"").trim().toLowerCase();const n=String(next||"").trim().toLowerCase();const p=String(prev||"").trim().toLowerCase();const all=Array.isArray(parts)?parts.map((x)=>String(x||"").toLowerCase()):[];if(t==="a"||t==="an")return false;if(t==="m"&&n==="test"&&all.includes("weierstrass"))return true;if(t==="p"&&(n==="series"||n==="test"||n==="norm"||n==="space"))return true;if(t==="q"&&(n==="series"||n==="test"||n==="norm"||n==="space"))return true;if(t==="n"&&(n==="th"||n==="root"))return true;if((t==="x"||t==="y"||t==="z")&&n==="axis")return true;if((t==="l"||t==="r")&&(n==="space"||n==="norm"))return true;if(p==="weierstrass"&&n==="test")return true;return false;}
function __lpMapMathTitleFromSlug(loc){const slug0=__lpMapLastSlug(loc);const slug=String(slug0||"").trim();if(!slug)return"";if(__lpMapHasMath(slug)){return cleanTitle(slug.replace(/_/g,"-").replace(/\\\)\s*[-–—]\s*/g,"\\)-").replace(/\s+/g," "));}
const paren=slug.match(/^\(([A-Za-z])\)[-–—_](.+)$/);if(paren){const letter=paren[1];const rest=String(paren[2]||"").split(/[-–—_]+/).filter(Boolean);if(rest.length)return cleanTitle(`\\(${letter}\\)-${rest.map((w, i) => __lpMapTitleWord(w, i + 1, i ? rest[i - 1] : letter)).join(" ")}`);}
const parts=slug.split(/[-–—_]+/).filter(Boolean);if(parts.length<2)return"";const out=[];let used=false;for(let i=0;i<parts.length;i++){const tok=parts[i]||"";const next=parts[i+1]||"";const prev=parts[i-1]||"";if(/^[A-Za-z]$/.test(tok)&&next&&__lpShouldAutoMathSlugToken(tok,next,prev,parts)){const mathTok=(String(tok).toLowerCase()==="m"&&parts.some((x)=>String(x).toLowerCase()==="weierstrass"))?"M":tok;out.push(`\\(${mathTok}\\)-${__lpMapTitleWord(next, i + 1, mathTok)}`);used=true;i++;}else{out.push(__lpMapTitleWord(tok,i,parts[i-1]||""));}}
return used?cleanTitle(out.join(" ")):"";}
function __lpMapPlainMathTitle(s){return cleanTitle(String(s||"").replace(/\\\(([^)]*)\\\)/g,"$1").replace(/\\\[([\s\S]*?)\\\]/g,"$1").replace(/\$([^$]+)\$/g,"$1").replace(/\\/g,""));}
function __lpMapTitleKey(s){return cleanTitle(s||"").toLowerCase().replace(/[\s_]+/g,"").replace(/[–—−]/g,"-");}
function __lpPlainTitleForArticleFix(s){const raw=String(s||"").trim();if(!raw)return"";try{if(/<[a-z][\s\S]*>/i.test(raw)){const txt=__lpTitleHtmlToText(raw);if(txt)return cleanTitle(txt);}}catch(_){}
return cleanTitle(__lpMapPlainMathTitle(raw));}
function __lpFixFalseArticleASetTitleForLoc(loc,title){try{const raw=String(title||"");if(!raw)return"";const plain=__lpPlainTitleForArticleFix(raw);if(!plain)return"";const hasFalseASet=/\ba\s*[-–—−]\s*sets?\b/.test(plain)||/\baa\s*[-–—−]\s*sets?\b/.test(plain)||/\ba\s+a\s*[-–—−]\s*sets?\b/.test(plain);if(!hasFalseASet)return"";const slugWords=__lpMapLastSlug(loc).replace(/[-–—−_]+/g," ").toLowerCase();const plainCtx=plain.toLowerCase();const context=`${plainCtx} ${slugWords}`;const articleContext=/\bof\s+a(?:\s*[-–—−]\s*|\s+)sets?\b/.test(context)||/\b(interior|exterior|closure|boundary|complement)\b/.test(context);if(!articleContext)return"";return cleanTitle(plain.replace(/\ba\s+a\s*[-–—−]\s*(sets?)\b/g,"a $1").replace(/\baa\s*[-–—−]\s*(sets?)\b/g,"a $1").replace(/\ba\s*[-–—−]\s*(sets?)\b/g,"a $1"));}catch(_){return"";}}
const __lpRepairedTitles=new Map();function __lpRepairTitleMathFromLoc(loc,title){const key=`${loc || ""}\n${title || ""}`;let known=__lpRepairedTitles.get(key);if(known===undefined){if(__lpRepairedTitles.size>4000)__lpRepairedTitles.clear();__lpRepairedTitles.set(key,known=__lpRepairedTitle(loc,title));}
return known;}
function __lpRepairedTitle(loc,title){const raw=String(title||"");const articleFixed=__lpFixFalseArticleASetTitleForLoc(loc,raw);const cur=articleFixed||cleanTitle(raw);if(!loc)return cur||raw;if(__lpMapHasMath(raw))return cur||raw;const fixed=__lpMapMathTitleFromSlug(loc);if(!fixed)return cur;if(!cur)return fixed;const plain=__lpMapPlainMathTitle(fixed);const curCollapsed=__lpCollapseRepeatedMathLetters(cur);const curKey=__lpMapTitleKey(cur);const curCollapsedKey=__lpMapTitleKey(curCollapsed);const plainKey=__lpMapTitleKey(plain);if(curKey===plainKey||curCollapsedKey===plainKey)return fixed;const plainNoLettersKey=__lpRemoveSingleLetterMathKey(plain);const curNoLettersKey=__lpRemoveSingleLetterMathKey(curCollapsed);if(plainNoLettersKey&&(curKey===plainNoLettersKey||curCollapsedKey===plainNoLettersKey||curNoLettersKey===plainNoLettersKey)){return fixed;}
const first=(plain.match(/^([A-Za-z])[-–—]/)||[])[1]||"";if(first){const noFirstKey=__lpMapTitleKey(plain.replace(/^[A-Za-z][-–—]/,"-"));if(curKey===noFirstKey||curCollapsedKey===noFirstKey||/^[-–—−]/.test(cur)){const suffix=cur.replace(/^[–—−]/,"-");if(/^-/.test(suffix))return`\\(${first}\\)${suffix}`;return fixed;}}
const letters=new Set();__lpMapLastSlug(loc).replace(/(?:^|-)([A-Za-z])-(?=[A-Za-z])/g,(_m,c)=>{letters.add(String(c).toLowerCase());return _m;});if(letters.size){const out=cur.replace(/\b([A-Za-z])[-–—](?=[A-Za-z])/g,(m,c)=>letters.has(String(c).toLowerCase())?`\\(${c}\\)-`:m);if(out!==cur)return out;}
return cur;}
function __lpTitleTextLooksBrokenForLoc(loc,title){try{const fixed=__lpRepairTitleMathFromLoc(loc,title||"");const cur=cleanTitle(title||"");return!!(fixed&&cur&&fixed!==cur&&__lpMapHasMath(fixed));}catch(_){return false;}}
function __lpRenderedTitleHtmlLooksBrokenForLoc(loc,html){try{const rawHtml=String(html||'').trim();if(!rawHtml||!/<(?:mjx-container|math)\b|class=["\'][^"\']*katex/i.test(rawHtml))return false;const fixed=__lpMapMathTitleFromSlug(loc);if(!fixed||!__lpMapHasMath(fixed))return false;const expectedPlain=cleanTitle(__lpMapPlainMathTitle(fixed));const actualPlain=cleanTitle(__lpCollapseRepeatedMathLetters(__lpTitleHtmlToText(rawHtml)));if(!expectedPlain||!actualPlain)return false;const expectedKey=__lpMapTitleKey(expectedPlain);const actualKey=__lpMapTitleKey(actualPlain);if(!expectedKey||!actualKey)return false;if(actualKey===expectedKey)return false;const m=expectedPlain.match(/^([A-Za-z])\s*[-–—−]\s*(.+)$/);if(m){const withoutLetterKey=__lpMapTitleKey(String(m[2]||''));const withoutLetterHyphenKey=__lpMapTitleKey('-'+String(m[2]||''));if(actualKey===withoutLetterKey||actualKey===withoutLetterHyphenKey)return true;}
return true;}catch(_){return false;}}
function __lpRepairTitleHtmlFromLoc(loc,html){const raw=String(html||"").trim();if(!raw)return"";const sanitized=__lpSanitizeRenderedMathHtml(raw);if(!sanitized)return"";const articleFixed=__lpFixFalseArticleASetTitleForLoc(loc,sanitized);if(articleFixed)return escapeHtml(articleFixed);if(/<(?:mjx-container|math)\b|class=["\'][^"\']*katex/i.test(sanitized)){if(__lpRenderedTitleHtmlLooksBrokenForLoc(loc,sanitized))return"";return sanitized;}
try{if(__lpTitleTextLooksBrokenForLoc(loc,__lpTitleHtmlToText(sanitized)))return"";}catch(_){}
return sanitized;}
function __lpReadGraphNodeForLoc(graph,key,aliases){try{const nodes=graph&&graph.nodes;const k=normLoc(key);const ck=lpCanonKey(k);if(!nodes||!k)return null;if(nodes instanceof Map){if(nodes.has(k))return nodes.get(k);if(aliases)return nodes.get((aliases.get(ck)||[])[0])||null;for(const[kk,vv]of nodes.entries())if(lpCanonKey(kk)===ck)return vv;return null;}
if(Object.prototype.hasOwnProperty.call(nodes,k))return nodes[k];const bare=k.replace(/\/+$/g,"");const slash=bare?`${bare}/`:"";if(bare&&Object.prototype.hasOwnProperty.call(nodes,bare))return nodes[bare];if(slash&&Object.prototype.hasOwnProperty.call(nodes,slash))return nodes[slash];if(aliases)return nodes[(aliases.get(ck)||[])[0]]||null;for(const kk of Object.keys(nodes))if(lpCanonKey(kk)===ck)return nodes[kk];}catch(_){}
return null;}
function nodeTitle(graph,loc){const key=normLoc(loc);const sourceRawMath=__lpRawMathTitleFromGraphNode(graph,key);if(sourceRawMath)return __lpRepairTitleMathFromLoc(key,sourceRawMath);const n=__lpReadGraphNodeForLoc(graph,key)||null;const direct=__lpRepairTitleMathFromLoc(key,(n&&(n.title||n.name||n.label))||"");if(direct)return direct;if(lpCanonKey(key)===lpCanonKey(currentRelPath())){const curTitle=__lpRepairTitleMathFromLoc(key,getPageTitleFromDom());if(curTitle)return curTitle;}
const cached=__lpRepairTitleMathFromLoc(key,__lpGetTitleCache(graph,key)||"");if(cached)return cached;const idxTitle=__lpRepairTitleMathFromLoc(key,__lpGetSearchIndexPageTitleSync(key)||"");if(idxTitle)return idxTitle;try{const seg=String(key).split("/").filter(Boolean).pop()||String(key);const fallback=cleanTitle(decodeURIComponent(seg).replace(/\.html?$/i,"").replace(/[-_]+/g," "));return __lpRepairTitleMathFromLoc(key,fallback);}catch(_){}
return __lpRepairTitleMathFromLoc(key,key);}
function lpNodeTitleDisplay(graph,loc,fallbackTitle){const key=normLoc(loc);const text=__lpRepairTitleMathFromLoc(key,fallbackTitle||nodeTitle(graph,key)||key);if(lpCanonKey(key)===lpCanonKey(currentRelPath())){const curHtml=__lpRepairTitleHtmlFromLoc(key,String(getPageTitleHtmlFromDom()||"").trim());if(curHtml)return{text,html:curHtml};}
const cachedHtml=__lpRepairTitleHtmlFromLoc(key,String(__lpGetTitleHtmlCache(graph,key)||"").trim());if(cachedHtml)return{text,html:cachedHtml};return{text,html:""};}
function getPrereqs(graph,loc){return uniq((graph&&graph.prereqOf&&graph.prereqOf[loc])?graph.prereqOf[loc]:[]);}
function getDependents(graph,loc){return uniq((graph&&graph.dependents&&graph.dependents[loc])?graph.dependents[loc]:[]);}
function __lpPushRelatedLike(out,v){if(!v)return;if(Array.isArray(v)){for(const it of v)__lpPushRelatedLike(out,it);return;}
const t=typeof v;if(t==="string"){out.push(v);return;}
if(t==="object"){if(typeof v.loc==="string")out.push(v.loc);else if(typeof v.path==="string")out.push(v.path);else if(typeof v.href==="string")out.push(urlToRelPath(v.href)||v.href);else if(typeof v.url==="string")out.push(urlToRelPath(v.url)||v.url);else{for(const kk of Object.keys(v)){if(typeof kk==="string")out.push(kk);}}}}
function getRelated(graph,loc){const key=normLoc(loc);const out=[];const pushAny=(v)=>__lpPushRelatedLike(out,v);try{__lpRestoreRelatedBodyCacheFromSession(graph);}catch(_){}
try{const c=graph&&graph.__lpRelatedFromBody;if(c){if(c instanceof Map)pushAny(c.get(key));else pushAny(c[key]);}}catch(_){}
for(const k of LP_RELATED_KEYS){try{const v=graph&&graph[k]?graph[k][key]:null;if(v)pushAny(v);}catch(_){}}
try{const n=graph&&graph.nodes?(graph.nodes[key]||graph.nodes[key.replace(/\/$/,"")]||null):null;if(n){for(const k of LP_RELATED_KEYS){if(n[k])pushAny(n[k]);}
if(n.links&&typeof n.links==="object"){if(n.links.related)pushAny(n.links.related);if(n.links.similar)pushAny(n.links.similar);if(n.links.seeAlso)pushAny(n.links.seeAlso);}}}catch(_){}
return uniq(out).map(normLoc).filter((x)=>x&&x!==key&&isConceptPage(x));}
function rankDependents(graph,currentLoc,resolveTitle){return lpPanelEngine().rankDependents(graph,currentLoc,resolveTitle);}
function suggestBackfill(graph,currentLoc,limit,resolveTitle){return lpPanelEngine().suggestBackfill(graph,currentLoc,limit,resolveTitle);}
function lpGpsMasteryMeta(loc){const rec=getMastery(loc);const m=rec&&typeof rec.m==="number"?rec.m:null;const cm=window.ConceptMastery;const score=lpScoreFor(loc,rec);const ready=lpReadyFor(loc,rec);const weak=cm&&typeof cm.needsWork==="function"?cm.needsWork(score):true;const tier=score&&score.tier?score.tier.key:"none";const scoreText=score&&score.hasEvidence?`Mastery ${score.score}`:"No evidence yet";const label={3:"Mastered",2:"Clear",1:"Partial",0:"Unknown"}[m]||"Not rated";return{rec,m,ready,weak,tier,scoreText,label};}
function lpGpsDistanceMap(graph,targetLoc,maxDepth){const target=normLoc(targetLoc);const limit=Math.max(1,Number(maxDepth)||6);const dist=new Map();if(!target)return dist;const q=[target];dist.set(target,0);for(let qi=0;qi<q.length;qi+=1){const cur=q[qi];const d=Number(dist.get(cur)||0);if(d>=limit)continue;for(const raw of getPrereqs(graph,cur)){const pre=normLoc(raw);if(!pre||!isConceptPage(pre))continue;const nd=d+1;if(!dist.has(pre)||nd<dist.get(pre)){dist.set(pre,nd);q.push(pre);}}}
return dist;}
function lpGpsLectureNumForLoc(loc){const map=lpGpsLectureMapSync();if(!map)return 0;try{return Number(map.get(__lpCanonPath(normLoc(loc)))||0)||0;}catch(_){return 0;}}
function lpGpsAvgReadyForPath(path){const arr=Array.isArray(path)?path:[];if(!arr.length)return 0;let sum=0;for(const loc of arr){const meta=lpGpsMasteryMeta(loc);sum+=Number(meta&&meta.ready)||0;}
return sum/arr.length;}
function lpGpsWeakRatioForPath(path){const arr=Array.isArray(path)?path:[];if(!arr.length)return 0;let weak=0;for(const loc of arr){if(lpGpsNeedsWork(lpGpsMasteryMeta(loc)))weak+=1;}
return weak/arr.length;}
function lpGpsLecturePenaltyForPath(path){const arr=Array.isArray(path)?path:[];if(arr.length<2)return 0;let penalty=0;for(let i=1;i<arr.length;i+=1){const prevLecture=lpGpsLectureNumForLoc(arr[i-1]);const nextLecture=lpGpsLectureNumForLoc(arr[i]);if(!prevLecture||!nextLecture)continue;if(prevLecture>nextLecture)penalty+=3+(prevLecture-nextLecture)*1.25;else if(nextLecture-prevLecture>1)penalty+=(nextLecture-prevLecture-1)*0.35;}
return penalty;}
function lpGpsChainKey(path){return(Array.isArray(path)?path:[]).map((loc)=>lpCanonKey(loc)).join(" -> ");}
function lpGpsCandidatePrereqs(graph,loc,distMap){const current=normLoc(loc);const currentLecture=lpGpsLectureNumForLoc(current);return uniq(getPrereqs(graph,current).map(normLoc).filter(Boolean).filter(isConceptPage)).sort((a,b)=>{const ma=lpGpsMasteryMeta(a);const mb=lpGpsMasteryMeta(b);const weakA=lpGpsNeedsWork(ma)?1:0;const weakB=lpGpsNeedsWork(mb)?1:0;if(weakB!==weakA)return weakB-weakA;const la=lpGpsLectureNumForLoc(a);const lb=lpGpsLectureNumForLoc(b);const aLate=currentLecture&&la?(la>currentLecture?1:0):0;const bLate=currentLecture&&lb?(lb>currentLecture?1:0):0;if(aLate!==bLate)return aLate-bLate;if(currentLecture&&la&&lb){const da=Math.abs(currentLecture-la);const db=Math.abs(currentLecture-lb);if(da!==db)return da-db;}
const fa=lpGpsIsFoundationNode(graph,a)?1:0;const fb=lpGpsIsFoundationNode(graph,b)?1:0;if(fb!==fa)return fb-fa;const pa=getPrereqs(graph,a).length;const pb=getPrereqs(graph,b).length;if(pa!==pb)return pa-pb;const distA=Number(distMap.get(normLoc(a))||0);const distB=Number(distMap.get(normLoc(b))||0);if(distB!==distA)return distB-distA;const ta=String(nodeTitle(graph,a)||a||"");const tb=String(nodeTitle(graph,b)||b||"");return ta.localeCompare(tb,undefined,{sensitivity:"base"});});}
function lpGpsEnumerateChainPaths(graph,targetLoc,maxDepth,distMap){const target=normLoc(targetLoc);const maxCandidates=64;const maxBranch=5;const out=[];const seen=new Set();function visit(loc,depth,stackKeys){const key=normLoc(loc);if(!key||!isConceptPage(key))return[[key].filter(Boolean)];const canon=lpCanonKey(key);if(!canon)return[[key]];if(depth>=maxDepth)return[[key]];const nextStack=new Set(stackKeys||[]);nextStack.add(canon);const prereqs=lpGpsCandidatePrereqs(graph,key,distMap).filter((pre)=>!nextStack.has(lpCanonKey(pre))).slice(0,maxBranch);if(!prereqs.length)return[[key]];const chains=[];for(const pre of prereqs){const preChains=visit(pre,depth+1,nextStack);for(const chain of preChains){const nextChain=chain.concat([key]);const chainKey=lpGpsChainKey(nextChain);if(seen.has(chainKey))continue;seen.add(chainKey);chains.push(nextChain);if(chains.length>=maxCandidates||out.length+chains.length>=maxCandidates)break;}
if(chains.length>=maxCandidates||out.length+chains.length>=maxCandidates)break;}
if(!chains.length)return[[key]];return chains;}
const chains=visit(target,0,new Set());for(const chain of chains){const normed=uniq((Array.isArray(chain)?chain:[]).map(normLoc).filter(Boolean));if(!normed.length)continue;const chainKey=lpGpsChainKey(normed);if(seen.has(`final:${chainKey}`))continue;seen.add(`final:${chainKey}`);out.push(normed);if(out.length>=maxCandidates)break;}
if(!out.length&&target)out.push([target]);return out;}
function lpGpsScoreChainPath(graph,path){const chain=Array.isArray(path)?path:[];if(!chain.length){return{weight:1,avgReady:1,weakRatio:0,lecturePenalty:0,depthBonus:0};}
const avgReady=lpGpsAvgReadyForPath(chain);const weakRatio=lpGpsWeakRatioForPath(chain);const lecturePenalty=lpGpsLecturePenaltyForPath(chain);let depthBonus=Math.min(1.2,Math.max(0,chain.length-1)*0.08);if(chain.length<=2)depthBonus*=0.5;const lowReadyBias=Math.max(0.08,1.12-avgReady);const weakBias=0.28+weakRatio*0.9;const penaltyScale=1/(1+Math.max(0,lecturePenalty));const foundationBias=lpGpsIsFoundationNode(graph,chain[0])?1.08:1;const weight=Math.max(0.05,lowReadyBias*weakBias*penaltyScale*foundationBias+depthBonus);return{weight,avgReady,weakRatio,lecturePenalty,depthBonus};}
function lpGpsStatusForStep(loc,targetLoc){if(lpCanonKey(loc)===lpCanonKey(targetLoc))return"target";const meta=lpGpsMasteryMeta(loc);if(meta.tier==="none"||meta.tier==="weak")return"learn";if(meta.tier==="partial")return"review";return"solid";}
function lpGpsStepButtonHtml(graph,loc,stepIndex,opts){const options=opts&&typeof opts==='object'?opts:{};const display=lpNodeTitleDisplay(graph,loc,nodeTitle(graph,loc));const titleText=cleanTitle(display.text||nodeTitle(graph,loc)||loc);const rawHtml=String(display.html||'').trim();const titleHtml=rawHtml||escapeHtml(titleText);const cls=options.className?` ${escapeHtml(options.className)}`:'';const label=options.ariaLabel||titleText;return`<button type="button" class="lp-gps-step-link${cls}" data-lp-gps-go-index="${escapeHtml(String(stepIndex))}" data-lp-gps-step-loc="${escapeHtml(normLoc(loc))}" aria-label="Open ${escapeHtml(label)} in the guided study">${titleHtml}</button>`;}
function lpGpsIsFoundationNode(graph,loc){const pres=getPrereqs(graph,loc).map(normLoc).filter(Boolean);return pres.length===0;}
function lpGpsSortSupportLocs(graph,locs,distMap){return(locs||[]).slice().sort((a,b)=>{const ma=lpGpsMasteryMeta(a);const mb=lpGpsMasteryMeta(b);const needA=lpGpsNeedsWork(ma)?1:0;const needB=lpGpsNeedsWork(mb)?1:0;if(needB!==needA)return needB-needA;const fa=lpGpsIsFoundationNode(graph,a)?1:0;const fb=lpGpsIsFoundationNode(graph,b)?1:0;if(fb!==fa)return fb-fa;const da=Number(distMap.get(normLoc(a))||0);const db=Number(distMap.get(normLoc(b))||0);if(db!==da)return db-da;const at=String(nodeTitle(graph,a)||a||"");const bt=String(nodeTitle(graph,b)||b||"");return at.localeCompare(bt,undefined,{sensitivity:"base"});});}
function lpGpsCollectSideSupports(graph,spineSet,stepLoc,prevLoc,distMap){const prevKey=prevLoc?lpCanonKey(prevLoc):"";const pres=uniq(getPrereqs(graph,stepLoc).map(normLoc).filter(Boolean).filter(isConceptPage));const extras=pres.filter((loc)=>{if(prevKey&&lpCanonKey(loc)===prevKey)return false;return!spineSet.has(normLoc(loc));});return lpGpsSortSupportLocs(graph,extras,distMap).slice(0,4);}
function lpGpsStepWhy(graph,step,nextLoc,targetLoc){const meta=step.meta||{};const title=nodeTitle(graph,nextLoc||targetLoc);const parts=[];if(step.isTarget){parts.push('This is the page you are trying to reach.');}else if(nextLoc){parts.push(`Study this before ${title}.`);}
if(meta.m==null)parts.push('Not rated yet.');else if(meta.m===0)parts.push("Currently marked Unknown.");else if(meta.m===1)parts.push('Currently marked Partial.');else if(meta.m===2)parts.push('Currently marked Clear.');else if(meta.m===3)parts.push('Currently marked Mastered.');return parts.join(' ');}
function lpBuildKnowledgeGpsPlan(graph,targetLoc,opts){const options=opts&&typeof opts==='object'?opts:{};const target=normLoc(targetLoc);const activeState=options.activeState&&lpCanonKey(options.activeState.target||'')===lpCanonKey(target)?options.activeState:null;const maxDepth=7;const distMap=lpGpsDistanceMap(graph,target,maxDepth);const directPrereqs=uniq(getPrereqs(graph,target).map(normLoc).filter(Boolean).filter(isConceptPage));const readyMin=Number(window.ConceptMastery&&window.ConceptMastery.READINESS_READY_MIN)||0.75;const missingPrereqs=directPrereqs.filter((loc)=>lpGpsMasteryMeta(loc).ready<readyMin);let routeLocs=[];if(activeState&&Array.isArray(activeState.path)&&activeState.path.length){routeLocs=lpGpsNormalizeRoutePath(activeState.path);}
const memKey=`${currentRelPath()}::${lpCanonKey(target)}`;try{if(!window.__lpGpsPlanMem||window.__lpGpsPlanMemPage!==currentRelPath()){window.__lpGpsPlanMem=Object.create(null);window.__lpGpsPlanMemPage=currentRelPath();}
const cached=window.__lpGpsPlanMem[memKey];if(!routeLocs.length&&Array.isArray(cached)&&cached.length)routeLocs=cached.slice();}catch(_){}
if(!routeLocs.length){const chainCandidates=lpGpsEnumerateChainPaths(graph,target,maxDepth,distMap);const scored=chainCandidates.map((path)=>{const score=lpGpsScoreChainPath(graph,path);return Object.assign({path},score);}).sort((a,b)=>{if(b.weight!==a.weight)return b.weight-a.weight;if(a.lecturePenalty!==b.lecturePenalty)return a.lecturePenalty-b.lecturePenalty;if(b.weakRatio!==a.weakRatio)return b.weakRatio-a.weakRatio;if(a.avgReady!==b.avgReady)return a.avgReady-b.avgReady;return(b.path.length||0)-(a.path.length||0);});const picked=lpGpsWeightedChoice(scored.slice(0,24))||scored[0]||null;routeLocs=picked&&Array.isArray(picked.path)&&picked.path.length?picked.path.slice():(target?[target]:[]);try{if(!window.__lpGpsPlanMem||window.__lpGpsPlanMemPage!==currentRelPath()){window.__lpGpsPlanMem=Object.create(null);window.__lpGpsPlanMemPage=currentRelPath();}
window.__lpGpsPlanMem[memKey]=routeLocs.slice();}catch(_){}}
if(!routeLocs.length&&target)routeLocs=[target];const routeSet=new Set(routeLocs.map(normLoc).filter(Boolean));const steps=routeLocs.map((loc,idx)=>{const meta=lpGpsMasteryMeta(loc);const nextLoc=idx<routeLocs.length-1?routeLocs[idx+1]:null;const prevLoc=idx>0?routeLocs[idx-1]:null;const isTarget=idx===routeLocs.length-1;const sideSupports=lpGpsCollectSideSupports(graph,routeSet,loc,prevLoc,distMap);return{loc,title:nodeTitle(graph,loc),meta,status:lpGpsStatusForStep(loc,target),dist:Number(distMap.get(normLoc(loc))||0),why:lpGpsStepWhy(graph,{meta,isTarget},nextLoc,target),sideSupports,isTarget,stepNumber:idx+1,stepLabel:isTarget?'target page':(idx===0?'start here':`step ${idx + 1}`),nextLoc};});const anchorExtras=lpGpsSortSupportLocs(graph,directPrereqs.filter((loc)=>!routeSet.has(normLoc(loc))),distMap).slice(0,6);const currentReadyNow=missingPrereqs.length===0&&steps.length<=1;const headline=currentReadyNow?'You can work on this page now.':(missingPrereqs.length>0?`${missingPrereqs.length} direct prerequisite${missingPrereqs.length === 1 ? '' : 's'} still need support.`:'This route is one connected prerequisite chain. Reloading the page may show a different valid chain.');return{mode:'guided',target,steps,allSteps:steps,missingPrereqs,directPrereqs,anchorExtras,suggestedStart:steps[0]||null,estimatedLength:lpGpsEstimateLength(steps.length),estimatedCount:steps.length,directPrereqCount:directPrereqs.length,currentReadyNow,headline};}
function lpRenderKnowledgeGpsCard(graph,plan,currentLoc,activeState){const steps=(plan&&Array.isArray(plan.steps))?plan.steps:[];const start=plan&&plan.suggestedStart?plan.suggestedStart:null;const targetStep=steps.length?steps[steps.length-1]:null;const cur=normLoc(currentLoc||currentRelPath());const state=activeState&&lpCanonKey(activeState.target)===lpCanonKey(plan&&plan.target)?activeState:null;const currentIndex=state?lpGpsRouteIndexForLoc(state,cur):-1;const targetTitle=targetStep?cleanTitle(nodeTitle(graph,targetStep.loc)||targetStep.loc):'this page';const renderRouteTitle=(step,stepIdx,isCurrent)=>{const title=cleanTitle(nodeTitle(graph,step.loc)||step.loc);const currentBadge=isCurrent?'<span class="lp-gps-current-badge" aria-label="Current step">Current</span>':'';if(isCurrent){const display=lpNodeTitleDisplay(graph,step.loc,nodeTitle(graph,step.loc));const rawHtml=String(display&&display.html||'').trim();const titleHtml=rawHtml||escapeHtml(cleanTitle((display&&display.text)||title));return`<span class="lp-gps-current-title" data-lp-title-loc="${escapeHtml(normLoc(step.loc))}">${titleHtml}</span>${currentBadge}`;}
const linkCls=step.isTarget?'lp-gps-target-link lp-gps-node-link':'lp-gps-node-link';return`${lpGpsStepButtonHtml(graph, step.loc, stepIdx, { className: linkCls, ariaLabel: title })}${currentBadge}`;};const renderActionBar=()=>{const startLabel=(state&&currentIndex>=0)?'Restart guided study':'Start guided study';const continueLabel=(state&&currentIndex>=0)?(currentIndex<(state.path.length-1)?'Continue guided study':'Finish guided study'):'';return`
      <div class="lp-gps-actions">
        <button type="button" class="lp-gps-cta is-primary" data-lp-gps-start="1">
          <span class="lp-gps-cta-icon" aria-hidden="true">${lpGpsPlayButtonSvg()}</span>
          <span>${escapeHtml(startLabel)}</span>
        </button>
        ${continueLabel ? `<button type="button" class="lp-gps-cta" ${currentIndex<(state.path.length-1)?`data-lp-gps-next-index="${escapeHtml(String(currentIndex + 1))}"`:'data-lp-gps-clear="1"'}>
          <span class="lp-gps-cta-icon" aria-hidden="true">${lpCompassButtonSvg()}</span>
          <span>${escapeHtml(continueLabel)}</span>
        </button>` : ''}
        <button type="button" class="lp-gps-cta" data-lp-gps-reroll="1">
          <span class="lp-gps-cta-icon" aria-hidden="true">${lpGpsShuffleButtonSvg()}</span>
          <span>Another valid path</span>
        </button>
      </div>
    `;};const renderRoute=()=>{if(!steps.length)return`<div class="lp-gps-empty">No route available yet.</div>`;return`
      <div class="lp-gps-route" aria-label="Knowledge route">
        ${steps.map((step, idx) => {
          const courseLabel = __lpCourseLabelFromRelPath(step.loc) || '';
          const lectureNum = lpGpsLectureNumForLoc(step.loc);
          const courseLecture = courseLabel ? (lectureNum ? `${courseLabel} · Lecture ${lectureNum}` : courseLabel) : (lectureNum ? `Lecture ${lectureNum}` : '');
          const masteryText = step.meta && step.meta.label ? step.meta.label : 'Not rated';
          // Same per-concept score as the map badges and Concept connections:
          // ratings and AI checks only; a visit adds nothing.
          const scoreText = (step.meta && step.meta.scoreText) || lpGpsMasteryMeta(step.loc).scoreText;
          const isCurrent = lpCanonKey(step.loc) === lpCanonKey(cur);
          // Say why each stop is on the route (2026-10-14 user test).
          const nextTitle = step.nextLoc ? cleanTitle(nodeTitle(graph, step.nextLoc) || step.nextLoc) : '';
          const reason = step.isTarget
            ? 'The page this route leads to.'
            : (nextTitle ? `Comes before ${nextTitle}, which builds on it.` : '');
          return `
            <div class="lp-gps-route-step is-${escapeHtml(String(step.status||'solid'))} ${step.isTarget?'is-target-card':''} ${isCurrent?'is-current-page':''}">
              <div class="lp-gps-route-rail" aria-hidden="true">
                <div class="lp-gps-route-dot">${idx+1}</div>
                ${idx<steps.length-1?'<div class="lp-gps-route-line"></div><div class="lp-gps-route-arrow">↓</div>':''}
              </div>
              <div class="lp-gps-route-card">
                <div class="lp-gps-route-title">${renderRouteTitle(step,idx,isCurrent)}</div>
                <div class="lp-gps-route-meta">
                  <span class="lp-gps-meta-pill">${escapeHtml(masteryText)}</span>
                  <span class="lp-gps-meta-pill">${escapeHtml(scoreText)}</span>
                  ${courseLecture?`<span class="lp-gps-meta-course">${escapeHtml(courseLecture)}</span>`:''}
                </div>
                ${reason?`<div class="lp-gps-route-reason">${escapeHtml(reason)}</div>`:''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;};return`
    <div class="lp-gps-card">
      <div class="lp-gps-head">
        <div>
          <div class="lp-gps-title">Knowledge GPS</div>
          <div class="lp-gps-sub">${state && currentIndex >= 0 ? 'This is your current guided study route.' : 'This is one valid route into this page, not the only one.'} Each step is a prerequisite of the next, so every idea comes before the page that uses it.</div>
        </div>
      </div>

      <div class="lp-gps-stats">
        <div class="lp-gps-stat">
          <span class="lp-gps-stat-k">Start</span>
          <span class="lp-gps-stat-v">${start ? lpGpsStepButtonHtml(graph, start.loc, 0, { className: 'lp-gps-inline-link', ariaLabel: cleanTitle(nodeTitle(graph, start.loc) || start.loc) }) : '<span class="lp-gps-inline-link">This page</span>'}</span>
        </div>
        <div class="lp-gps-stat">
          <span class="lp-gps-stat-k">Target</span>
          <span class="lp-gps-stat-v">${targetStep ? `<span class="lp-gps-target-inline">${escapeHtml(targetTitle)}</span>` : '<span class="lp-gps-target-inline">This page</span>'}</span>
        </div>
        <div class="lp-gps-stat">
          <span class="lp-gps-stat-k">Route size</span>
          <span class="lp-gps-stat-v">${escapeHtml(String((plan && plan.estimatedCount) || 1))} step${Number((plan && plan.estimatedCount) || 1) === 1 ? '' : 's'} · ${escapeHtml((plan && plan.estimatedLength) || 'Start here')}</span>
        </div>
      </div>

      ${renderActionBar()}
      ${renderRoute()}
    </div>
  `;}
function lpBindKnowledgeGpsActions(root,graph,plan,targetLoc){if(!root)return;const target=normLoc(targetLoc||(plan&&plan.target)||currentRelPath());const bindAll=(selector,fn)=>{root.querySelectorAll(selector).forEach((el)=>lpBindTap(el,(e)=>{try{if(e&&e.preventDefault)e.preventDefault();}catch(_){}
fn(el);}));};bindAll('[data-lp-gps-go-index]',(el)=>{const idx=Number(el.getAttribute('data-lp-gps-go-index')||0);lpGpsOpenStepFromPlan(plan,idx);});bindAll('[data-lp-gps-start]',()=>{const run=()=>{lpRecordXpActivity("guided_study_start",{source:"knowledge-gps-start",eventName:"data-lp-gps-start"});lpGpsOpenStepFromPlan(plan,0);};if(lpShopItemOwned(LP_GUIDED_ROUTES_ITEM_ID))run();else lpOfferUnlock(LP_GUIDED_ROUTES_ITEM_ID,LP_GUIDED_ROUTES_NAME,LP_GUIDED_ROUTES_PRICE,"knowledge-gps-start").then((res)=>{if(res&&res.ok!==false)run();});});bindAll('[data-lp-gps-restart]',()=>{const run=()=>{lpRecordXpActivity("guided_study_start",{source:"knowledge-gps-restart",eventName:"data-lp-gps-restart"});lpGpsOpenStepFromPlan(plan,0);};if(lpShopItemOwned(LP_GUIDED_ROUTES_ITEM_ID))run();else lpOfferUnlock(LP_GUIDED_ROUTES_ITEM_ID,LP_GUIDED_ROUTES_NAME,LP_GUIDED_ROUTES_PRICE,"knowledge-gps-restart").then((res)=>{if(res&&res.ok!==false)run();});});bindAll('[data-lp-gps-next-index]',(el)=>{const idx=Number(el.getAttribute('data-lp-gps-next-index')||0);lpGpsNavigateActiveRouteTo(idx);});bindAll('[data-lp-gps-reroll]',()=>{lpGpsRerollPlan(target);try{const modal=document.getElementById('lp-gps-modal');if(modal&&typeof modal.__lpRender==='function')modal.__lpRender(window.__lpLearningPathGraph||graph,target);}catch(_){}});bindAll('[data-lp-gps-clear]',()=>{lpGpsClearRouteState();try{const g=window.__lpLearningPathGraph||graph;const p=mountPanel(g);const t=mountH1Tools(g);const b=mountH1RouteBar(g);typesetMathSafe([p,t,b]).catch(()=>{});}catch(_){}
hideKnowledgeGpsModal();});}
function ensureKnowledgeGpsModal(graph){let modal=document.getElementById('lp-gps-modal');if(!modal){modal=document.createElement('div');modal.id='lp-gps-modal';modal.setAttribute('aria-hidden','true');modal.style.display='none';modal.innerHTML=`
        <div class="lp-gps-mbox" role="dialog" aria-modal="true" aria-label="Knowledge GPS">
          <button class="lp-gps-close" type="button" aria-label="Close"><svg class="mk-glyph" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
          <div class="lp-gps-mbody" data-lp-gps-modal-root="1"></div>
        </div>
      `;document.body.appendChild(modal);const closeBtn=modal.querySelector('.lp-gps-close');lpBindTap(closeBtn,()=>hideKnowledgeGpsModal());modal.addEventListener('click',(e)=>{if(e.target===modal)hideKnowledgeGpsModal();});window.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&modal.style.display!=='none')hideKnowledgeGpsModal();});}
const root=modal.querySelector('[data-lp-gps-modal-root]');if(root&&!root.dataset.lpGpsBound){root.dataset.lpGpsBound='1';}
modal.__lpRender=(g,targetLoc)=>{const activeGraph=g||window.__lpLearningPathGraph||graph;if(!activeGraph||!root)return;const target=normLoc(targetLoc||currentRelPath());modal.dataset.lpTargetLoc=target;const activeState=lpGpsSyncRouteStateForPage(currentRelPath());const plan=lpBuildKnowledgeGpsPlan(activeGraph,target,{activeState});root.innerHTML=lpRenderKnowledgeGpsCard(activeGraph,plan,currentRelPath(),activeState);lpBindKnowledgeGpsActions(root,activeGraph,plan,target);try{typesetMathSafe([root]);}catch(_){}};modal.__lpOpen=(targetLoc)=>showKnowledgeGpsModal(window.__lpLearningPathGraph||graph,targetLoc||modal.dataset.lpTargetLoc||currentRelPath());return modal;}
function showKnowledgeGpsModal(graph,targetLoc){ensureGpsStylesOnce();ensureKnowledgeGpsModalStylesOnce();const modal=ensureKnowledgeGpsModal(graph);modal.__lpRender(graph,targetLoc);modal.style.display='flex';modal.classList.add('lp-open');try{modal.style.setProperty('z-index',String(LP_MAP_MODAL_Z),'important');}catch(_){}
modal.setAttribute('aria-hidden','false');setLpModalScrollLock(true);if(window.MkDocSheet)modal.__lpReleaseCover=window.MkDocSheet.cover(modal);}
function hideKnowledgeGpsModal(){const modal=document.getElementById('lp-gps-modal');if(!modal||modal.style.display==='none')return;lpInstallClickShield(560);modal.classList.remove('lp-open');modal.setAttribute('aria-hidden','true');modal.style.display='none';if(modal.__lpReleaseCover){modal.__lpReleaseCover();modal.__lpReleaseCover=null;}
setLpModalScrollLock(false);}
function ensureKnowledgeGpsModalStylesOnce(){if(document.getElementById('lp-gps-modal-style-v1'))return;const st=document.createElement('style');st.id='lp-gps-modal-style-v1';st.textContent=`
      #lp-gps-modal{
        position:fixed;
        inset:0;
        z-index:10020;
        display:none;
        align-items:center;
        justify-content:center;
        padding:14px;
        background: rgba(7,10,20,.44);
        backdrop-filter: blur(10px) saturate(1.06);
        -webkit-backdrop-filter: blur(10px) saturate(1.06);
      }
      #lp-gps-modal.lp-open{ display:flex; }
      #lp-gps-modal .lp-gps-mbox{
        position:relative;
        width:min(760px, calc(100vw - 20px));
        max-height:min(90vh, calc(100vh - 20px));
        border-radius:20px;
        border:1px solid var(--md-default-fg-color--lightest);
        background: color-mix(in srgb, var(--md-default-bg-color) 78%, transparent);
        box-shadow:0 22px 60px rgba(0,0,0,.32);
        overflow:hidden;
      }
      #lp-gps-modal .lp-gps-mbody{
        overflow:auto;
        max-height:min(90vh, calc(100vh - 20px));
        padding:16px;
      }
      #lp-gps-modal .lp-gps-close{
        position:absolute;
        top:12px;
        right:12px;
        width:38px;
        height:38px;
        border:none;
        border-radius:999px;
        background: rgba(15,23,42,.08);
        color: inherit;
        cursor:pointer;
        z-index:2;
        font-size:1.1rem;
        line-height:1;
      }
      html[data-md-color-scheme="slate"] #lp-gps-modal .lp-gps-close,
      body[data-md-color-scheme="slate"] #lp-gps-modal .lp-gps-close{ background: rgba(255,255,255,.08); }
      #lp-gps-modal .lp-gps-close:hover{ background: rgba(99,102,241,.14); }
      #lp-gps-modal .lp-gps-card{ margin:0; }
      @media (max-width: 700px){
        #lp-gps-modal{ padding:0; align-items:stretch; justify-content:stretch; }
        #lp-gps-modal .lp-gps-mbox{
          width:100%;
          max-height:100%;
          border-radius:0;
          border:none;
        }
        #lp-gps-modal .lp-gps-mbody{
          max-height:100vh;
          padding:14px 14px 20px;
        }
        #lp-gps-modal .lp-gps-close{ top:10px; right:10px; }
      }
    `;document.head.appendChild(st);}
function ensureGpsStylesOnce(){const old=document.getElementById('lp-gps-style-v1');if(old&&old.parentNode)old.parentNode.removeChild(old);try{if(window.__lpActivateStaticCss)window.__lpActivateStaticCss();}catch(_){};}
function injectStylesOnce(){try{if(window.__lpActivateStaticCss)window.__lpActivateStaticCss();}catch(_){};}
function lpPanelEngine(overrides){return window.MkConceptConnections.createEngine(Object.assign({getMastery,nodeTitle,titleDisplay:lpNodeTitleDisplay,statusIcon:lpPanelStatusIcon,toAbsoluteUrl,repairTitleHtml:__lpRepairTitleHtmlFromLoc,titleHtmlToText:__lpTitleHtmlToText,hasMath:lpHasMathMarkup},overrides));}
function findSectionHtmlByHeadingText(headingRegex){const inner=document.querySelector("article.md-content__inner");if(!inner)return null;const heads=Array.from(inner.querySelectorAll("h2, h3"));const normHead=(s)=>cleanTitle(s||"").replace(/[^\p{L}\p{N}\s]/gu,"").replace(/\s+/g," ").trim();const h=heads.find((x)=>headingRegex.test(normHead(x.textContent||"")));if(!h)return null;const parts=[];let n=h.nextElementSibling;while(n){const tag=(n.tagName||"").toLowerCase();if(tag==="h2"||tag==="h3")break;parts.push(n.outerHTML);n=n.nextElementSibling;}
return parts.length?parts.join("\n"):null;}
function extractConceptLinksFromLiveSection(headingRegex){try{const inner=document.querySelector("article.md-content__inner");if(!inner)return[];const normHead=(s)=>cleanTitle(s||"").replace(/[^\p{L}\p{N}\s]/gu,"").replace(/\s+/g," ").trim();const heads=Array.from(inner.querySelectorAll("h2, h3"));const h=heads.find((x)=>headingRegex.test(normHead(x.textContent||"")));if(!h)return[];const items=[];const seen=new Set();let n=h.nextElementSibling;while(n){const tag=(n.tagName||"").toLowerCase();if(tag==="h2"||tag==="h3")break;const links=n.querySelectorAll?Array.from(n.querySelectorAll("a[href]")):[];for(const a of links){const href=a.getAttribute("href");if(!href||!isSameOriginUrl(href))continue;const rel=urlToRelPath(href);if(!rel||!isConceptPage(rel))continue;const loc=normLoc(rel);if(!loc||seen.has(loc))continue;seen.add(loc);const rawHtml=String(a.innerHTML||"").trim();const titleHtml=rawHtml?(__lpRepairTitleHtmlFromLoc(loc,rawHtml)||__lpSanitizeRenderedMathHtml(rawHtml)||""):"";const textFromHtml=titleHtml?__lpTitleHtmlToText(titleHtml):"";const textFromDom=cleanTitle(a.textContent||"");const title=__lpRepairTitleMathFromLoc(loc,textFromHtml||textFromDom||cleanTitle(loc));items.push({loc,title,titleHtml});}
n=n.nextElementSibling;}
return items;}catch(_){return[];}}
function extractConceptLinksFromHtml(html,baseUrl){try{const doc=new DOMParser().parseFromString(`<div>${html}</div>`,"text/html");const as=Array.from(doc.querySelectorAll("a[href]"));const items=[];const seen=new Set();for(const a of as){const href=a.getAttribute("href");if(!href)continue;let resolvedHref="";try{resolvedHref=new URL(href,baseUrl||document.baseURI).toString();}catch(_){continue;}
if(!isSameOriginUrl(resolvedHref))continue;const rel=urlToRelPath(resolvedHref);if(!rel||!isConceptPage(rel))continue;const loc=normLoc(rel);if(seen.has(loc))continue;seen.add(loc);const rawHtml=String(a.innerHTML||"").trim();const titleHtml=rawHtml?(__lpRepairTitleHtmlFromLoc(loc,rawHtml)||__lpSanitizeRenderedMathHtml(rawHtml)||""):"";const textFromHtml=titleHtml?__lpTitleHtmlToText(titleHtml):"";const textFromDom=cleanTitle(a.textContent||"");const t=__lpRepairTitleMathFromLoc(loc,textFromHtml||textFromDom||cleanTitle(loc));items.push({loc,title:t,titleHtml});}
return items;}catch(_){return[];}}
function __lpFindSectionHtmlInDoc(doc,headingRegex){try{const inner=doc.querySelector("article.md-content__inner");if(!inner)return null;const heads=Array.from(inner.querySelectorAll("h2, h3"));const normHead=(s)=>cleanTitle(s||"").replace(/[^\p{L}\p{N}\s]/gu,"").replace(/\s+/g," ").trim();const h=heads.find((x)=>headingRegex.test(normHead(x.textContent||"")));if(!h)return null;const parts=[];let n=h.nextElementSibling;while(n){const tag=(n.tagName||"").toLowerCase();if(tag==="h2"||tag==="h3")break;parts.push(n.outerHTML);n=n.nextElementSibling;}
return parts.length?parts.join("\n"):null;}catch(_){return null;}}
function __lpExtractRelatedLocsFromFullHtml(html,baseUrl){try{const doc=new DOMParser().parseFromString(String(html||""),"text/html");const section=__lpFindSectionHtmlInDoc(doc,/^related concepts$/i)||__lpFindSectionHtmlInDoc(doc,/^related$/i)||null;if(!section)return[];const items=extractConceptLinksFromHtml(section,baseUrl)||[];return(items||[]).map((x)=>(x&&x.loc)?normLoc(x.loc):"").filter(Boolean);}catch(_){return[];}}
function __lpEnsureTitleCache(graph){try{if(!graph)return null;if(!graph.__lpTitleByLoc)graph.__lpTitleByLoc=new Map();return graph.__lpTitleByLoc;}catch(_){return null;}}
function __lpBuildTitleAliasIndex(collection){const aliases=new Map();const keys=collection instanceof Map?collection.keys():Object.keys(collection||{});for(const key of keys)__lpIndexTitleAlias(aliases,key);return aliases;}
function __lpIndexTitleAlias(aliases,key){const canonical=lpCanonKey(key);let keys=aliases.get(canonical);if(!keys)aliases.set(canonical,keys=[]);if(!keys.includes(key))keys.push(key);return keys;}
function __lpScoreTitleCandidate(loc,title){const t=cleanTitle(title||"");if(!t)return-1;let score=0;if(/[A-Z]/.test(t))score+=20;try{const seg=String(normLoc(loc)).split("/").filter(Boolean).pop()||"";const slugText=cleanTitle(decodeURIComponent(seg).replace(/\.html?$/i,"").replace(/[-_]+/g," "));if(t.toLowerCase()!==slugText.toLowerCase())score+=10;}catch(_){}
score+=Math.min(10,t.length/10);return score;}
function __lpGetTitleCache(graph,key,aliases){try{const k=normLoc(key);const ck=lpCanonKey(k);const c=graph&&graph.__lpTitleByLoc;if(!c||!k)return"";const candidates=[];const addCandidate=(locKey,value)=>{const t=cleanTitle(value||"");if(!t)return;if(lpCanonKey(locKey)!==ck)return;candidates.push({loc:locKey,title:t,score:__lpScoreTitleCandidate(locKey,t)});};if(c instanceof Map){if(c.has(k))addCandidate(k,c.get(k));const kBare=k.replace(/\/+$/g,"");const kSlash=kBare?(kBare+"/"):"";if(kBare&&c.has(kBare))addCandidate(kBare,c.get(kBare));if(kSlash&&c.has(kSlash))addCandidate(kSlash,c.get(kSlash));if(aliases){for(const kk of aliases.get(ck)||[])addCandidate(kk,c.get(kk));}else{for(const[kk,vv]of c.entries())addCandidate(kk,vv);}}else{if(Object.prototype.hasOwnProperty.call(c,k))addCandidate(k,c[k]);const kBare=k.replace(/\/+$/g,"");const kSlash=kBare?(kBare+"/"):"";if(kBare&&Object.prototype.hasOwnProperty.call(c,kBare))addCandidate(kBare,c[kBare]);if(kSlash&&Object.prototype.hasOwnProperty.call(c,kSlash))addCandidate(kSlash,c[kSlash]);for(const kk of aliases?(aliases.get(ck)||[]):Object.keys(c))addCandidate(kk,c[kk]);}
if(!candidates.length)return"";candidates.sort((a,b)=>b.score-a.score);return __lpRepairTitleMathFromLoc(k,candidates[0].title);}catch(_){return"";}}
function __lpEnsureTitleHtmlCache(graph){try{if(!graph)return null;if(!graph.__lpTitleHtmlByLoc)graph.__lpTitleHtmlByLoc=new Map();return graph.__lpTitleHtmlByLoc;}catch(_){return null;}}
function __lpStripDuplicateRenderedMathText(root,doc){try{if(!root||!doc||!root.querySelectorAll)return;const RENDERED_SEL='mjx-container, .MathJax, math, .katex';const RENDERED_BOUNDARY_SEL='mjx-container, .MathJax, .katex';const renderedRoots=Array.from(root.querySelectorAll(RENDERED_BOUNDARY_SEL)).filter((el)=>{try{return!(el.parentElement&&el.parentElement.closest(RENDERED_BOUNDARY_SEL));}
catch(_){return true;}});if(!renderedRoots.length)return;try{let prevRoot=null;let prevSig='';renderedRoots.forEach((el)=>{const tex=lpExtractMathTexFromNode(el)||'';const visible=__lpRenderedMathPlainText(el)||'';const sig=String(el.tagName||'').toLowerCase()+'|'+cleanTitle(tex||visible||el.textContent||'');if(prevRoot&&sig===prevSig){let p=el.previousSibling;while(p&&p.nodeType===3&&!String(p.textContent||'').trim())p=p.previousSibling;if(p===prevRoot){try{el.remove();}catch(_){}
return;}}
prevRoot=el;prevSig=sig;});}catch(_){}
const liveRenderedRoots=Array.from(root.querySelectorAll(RENDERED_BOUNDARY_SEL)).filter((el)=>{try{return!(el.parentElement&&el.parentElement.closest(RENDERED_BOUNDARY_SEL));}
catch(_){return true;}});if(!liveRenderedRoots.length)return;const canonical=(value)=>cleanTitle(String(value||'').replace(/\u00a0/g,' ').replace(/[{}]/g,'').replace(/\\left|\\right/g,'').replace(/\$+/g,'').replace(/^\\\(|\\\)$/g,'').replace(/^\\\[|\\\]$/g,'').replace(/\s+/g,' '));const renderedTexts=liveRenderedRoots.map((el)=>canonical(lpExtractMathTexFromNode(el)||__lpRenderedMathPlainText(el)||el.textContent||'')).filter(Boolean);const renderedSet=new Set(renderedTexts);const renderedJoined=canonical(renderedTexts.join(' '));const isInsideRenderedMath=(node)=>{try{const el=node&&(node.nodeType===1?node:node.parentElement);return!!(el&&el.closest&&el.closest(RENDERED_SEL));}catch(_){return false;}};const nodeHasRendered=(node)=>{if(!node||node.nodeType!==1)return false;try{return!!((node.matches&&node.matches(RENDERED_SEL))||(node.querySelector&&node.querySelector(RENDERED_SEL)));}catch(_){return false;}};const shouldDropRawMathText=(txt)=>{const raw=String(txt||'').trim();if(!raw)return false;const norm=canonical(raw);if(!norm)return false;if(/^\\\([\s\S]+\\\)$/.test(raw)||/^\\\[[\s\S]+\\\]$/.test(raw)||/^\$[\s\S]+\$$/.test(raw))return true;if(/\\\(|\\\)|\\\[|\\\]|\$\$/.test(raw))return true;if(renderedSet.has(norm))return true;if(renderedJoined&&norm===renderedJoined)return true;if(renderedTexts.length>1){const pieces=norm.split(/\s+/).filter(Boolean);if(pieces.length>1&&pieces.every((piece)=>renderedSet.has(piece)))return true;}
return false;};const walker=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){return isInsideRenderedMath(node)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});const drop=[];while(walker.nextNode()){const node=walker.currentNode;if(!node||!node.parentNode)continue;const txt=String(node.nodeValue||'');if(!txt||!txt.trim())continue;const parent=node.parentNode;const hasRenderedSibling=Array.from(parent.childNodes||[]).some((sib)=>sib&&sib!==node&&nodeHasRendered(sib));if(hasRenderedSibling&&shouldDropRawMathText(txt))drop.push(node);}
drop.forEach((node)=>{try{node.nodeValue='';}catch(_){}});Array.from(root.querySelectorAll('span, i, b, em, strong, small')).forEach((el)=>{try{if(!el||!el.parentNode||!el.querySelectorAll)return;if(isInsideRenderedMath(el))return;if(el.querySelector(RENDERED_SEL))return;const txt=String(el.textContent||'');if(!txt||!txt.trim())return;const hasRenderedSibling=Array.from(el.parentNode.childNodes||[]).some((sib)=>sib&&sib!==el&&nodeHasRendered(sib));if(hasRenderedSibling&&shouldDropRawMathText(txt))el.remove();}catch(_){}});}catch(_){}}
function __lpRenderedMathRootsWithin(scope){try{if(!scope||!scope.querySelectorAll)return[];const ROOT_SEL='mjx-container, .MathJax, .katex, math';const BOUNDARY_SEL='mjx-container, .MathJax, .katex';const ASSISTIVE_SEL='.katex-mathml, mjx-assistive-mml, .mjx-assistive-mml, .MJX_Assistive_MathML';return Array.from(scope.querySelectorAll(ROOT_SEL)).filter((el)=>{try{if(!el||!el.matches)return false;if(el.closest&&el.closest(ASSISTIVE_SEL))return false;const parentRendered=el.parentElement&&el.parentElement.closest&&el.parentElement.closest(BOUNDARY_SEL);if(parentRendered&&scope.contains(parentRendered))return false;return true;}catch(_){return true;}});}catch(_){return[];}}
function __lpSanitizeRenderedMathHtml(html){const raw=String(html||"").trim();if(!raw)return"";try{const doc=new DOMParser().parseFromString(`<div data-lp-title-html-root="1">${raw}</div>`,"text/html");const root=doc.querySelector('[data-lp-title-html-root="1"]')||doc.body;if(!root)return raw;const removeSelectors=['.MathJax_Preview','.MJX_LiveRegion','.MJX_Assistive_MathML','.mjx-assistive-mml','mjx-assistive-mml','[aria-hidden="false"].MJX_Assistive_MathML','annotation','annotation-xml'];Array.from(root.querySelectorAll(removeSelectors.join(','))).forEach((node)=>{try{node.remove();}catch(_){}});Array.from(root.querySelectorAll('.arithmatex')).forEach((node)=>{try{const rendered=__lpRenderedMathRootsWithin(node);if(rendered.length){const wrap=doc.createElement('span');wrap.className='lp-math-rendered';const seen=new Set();for(const child of rendered){const sig=`${String(child.tagName || '').toLowerCase()}|${cleanTitle(child.textContent || '')}`;if(seen.has(sig))continue;seen.add(sig);try{wrap.appendChild(child.cloneNode(true));}catch(_){}}
if(!wrap.childNodes.length)return;node.replaceWith(wrap);return;}
let rawMath='';const scriptMath=Array.from(node.querySelectorAll('script[type^="math/tex"]'));if(scriptMath.length){rawMath=scriptMath.map((el)=>String(el.textContent||'').trim()).filter(Boolean).join(' ');if(rawMath){const firstType=String(scriptMath[0].getAttribute('type')||'').toLowerCase();rawMath=firstType.indexOf('mode=display')>=0?`\\[${rawMath}\\]`:`\\(${rawMath}\\)`;}}
if(!rawMath)rawMath=String(node.textContent||'').trim();if(!rawMath)return;const wrap=doc.createElement('span');wrap.className='lp-math-raw';wrap.textContent=rawMath;node.replaceWith(wrap);}catch(_){}});Array.from(root.querySelectorAll('script[type^="math/tex"], script[type^="math/asciimath"]')).forEach((node)=>{try{const rawMath=String(node.textContent||'').trim();if(!rawMath){node.remove();return;}
const typ=String(node.getAttribute('type')||'').toLowerCase();const wrap=doc.createElement('span');wrap.className='lp-math-raw';wrap.textContent=lpEnsureMathDelimiters(rawMath,typ.indexOf('mode=display')>=0);node.replaceWith(wrap);}catch(_){}});const hasRenderedMath=__lpRenderedMathRootsWithin(root).length>0;if(hasRenderedMath){__lpStripDuplicateRenderedMathText(root,doc);const walker=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT);const drop=[];while(walker.nextNode()){const node=walker.currentNode;const txt=String(node&&node.nodeValue||'');const norm=txt.replace(/\s+/g,' ').trim();if(!norm)continue;if(/^\\\(.+\\\)$/.test(norm)||/^\\\[.+\\\]$/.test(norm)||/^\$.+\$$/.test(norm)||/\\\(|\\\)|\\\[|\\\]/.test(norm)){drop.push(node);}}
drop.forEach((node)=>{try{node.nodeValue='';}catch(_){}});}
return String(root.innerHTML||'').trim();}catch(_){return raw;}}
function __lpRenderedMathPlainText(el){try{if(!el||!el.cloneNode)return"";const clone=el.cloneNode(true);if(clone.querySelectorAll){if(clone.matches&&clone.matches('.katex')){const htmlBranch=clone.querySelector('.katex-html');if(htmlBranch)return cleanTitle(htmlBranch.textContent||'');}
Array.from(clone.querySelectorAll(['.katex-mathml','mjx-assistive-mml','.mjx-assistive-mml','.MJX_Assistive_MathML','.MathJax_Preview','.MJX_LiveRegion','annotation','annotation-xml'].join(','))).forEach((n)=>{try{n.remove();}catch(_){}});}
return cleanTitle(clone.textContent||"");}catch(_){return"";}}
function __lpTitleHtmlToText(html){try{const doc=new DOMParser().parseFromString(`<div>${String(html || "")}</div>`,"text/html");const root=doc.body||doc;try{root.querySelectorAll('.katex-html, mjx-assistive-mml, .MJX_LiveRegion, .MathJax_Preview').forEach((el)=>{try{el.remove();}catch(_){}});}catch(_){}
return cleanTitle(root.textContent||"");}catch(_){return cleanTitle(String(html||"").replace(/<[^>]+>/g," "));}}
function __lpGetTitleHtmlCache(graph,key){try{const k=normLoc(key);const ck=lpCanonKey(k);const c=graph&&graph.__lpTitleHtmlByLoc;if(!c||!k)return"";const candidates=[];const addCandidate=(locKey,value)=>{const html=__lpSanitizeRenderedMathHtml(value);if(!html)return;if(lpCanonKey(locKey)!==ck)return;const text=__lpTitleHtmlToText(html);candidates.push({loc:locKey,html,score:__lpScoreTitleCandidate(locKey,text)+(/<(?:mjx-container|math)\b|class=["\'][^"\']*katex/i.test(html)||/\$[^$]+\$/.test(html)?15:0)});};if(c instanceof Map){if(c.has(k))addCandidate(k,c.get(k));const kBare=k.replace(/\/+$/g,"");const kSlash=kBare?(kBare+"/"):"";if(kBare&&c.has(kBare))addCandidate(kBare,c.get(kBare));if(kSlash&&c.has(kSlash))addCandidate(kSlash,c.get(kSlash));for(const[kk,vv]of c.entries())addCandidate(kk,vv);}else{if(Object.prototype.hasOwnProperty.call(c,k))addCandidate(k,c[k]);const kBare=k.replace(/\/+$/g,"");const kSlash=kBare?(kBare+"/"):"";if(kBare&&Object.prototype.hasOwnProperty.call(c,kBare))addCandidate(kBare,c[kBare]);if(kSlash&&Object.prototype.hasOwnProperty.call(c,kSlash))addCandidate(kSlash,c[kSlash]);for(const kk of Object.keys(c))addCandidate(kk,c[kk]);}
if(!candidates.length)return"";candidates.sort((a,b)=>b.score-a.score);return candidates[0].html;}catch(_){return"";}}
function __lpSetTitleHtmlCache(graph,key,html,force){try{const k=normLoc(key);const raw=__lpSanitizeRenderedMathHtml(html);if(!k||!raw)return;if(__lpRenderedTitleHtmlLooksBrokenForLoc(k,raw))return;const c=__lpEnsureTitleHtmlCache(graph);if(!c)return;const prevBest=String(__lpGetTitleHtmlCache(graph,k)||"").trim();const nextScore=__lpScoreTitleCandidate(k,__lpTitleHtmlToText(raw));const prevScore=__lpScoreTitleCandidate(k,__lpTitleHtmlToText(prevBest));if(!force&&prevBest&&nextScore<prevScore)return;if(c instanceof Map){c.set(k,raw);for(const[kk]of c.entries()){if(lpCanonKey(kk)===lpCanonKey(k))c.set(kk,raw);}}else{c[k]=raw;for(const kk of Object.keys(c)){if(lpCanonKey(kk)===lpCanonKey(k))c[kk]=raw;}}}catch(_){}}
function __lpSetTitleCache(graph,key,title,force,batch){try{const k=normLoc(key);const incoming=cleanTitle(title||"");if(__lpShouldBlockTitleMutation(graph,k,incoming,batch&&batch.nodes))return;const t=__lpRepairTitleMathFromLoc(k,incoming);if(!k||!t)return;const c=__lpEnsureTitleCache(graph);if(!c)return;const aliases=batch&&batch.cache;const prevBest=cleanTitle(__lpGetTitleCache(graph,k,aliases)||"");if(!force&&prevBest&&__lpScoreTitleCandidate(k,t)<__lpScoreTitleCandidate(k,prevBest))return;if(prevBest&&lpHasMathMarkup(prevBest)&&!lpHasMathMarkup(t))return;if(c instanceof Map){c.set(k,t);for(const kk of aliases?__lpIndexTitleAlias(aliases,k):c.keys()){if(lpCanonKey(kk)===lpCanonKey(k))c.set(kk,t);}}else{c[k]=t;for(const kk of aliases?__lpIndexTitleAlias(aliases,k):Object.keys(c)){if(lpCanonKey(kk)===lpCanonKey(k))c[kk]=t;}}}catch(_){}}
function __lpForceGraphNodeTitle(graph,key,title,aliases){try{const k=normLoc(key);const ck=lpCanonKey(k);const incoming=cleanTitle(title||"");if(__lpShouldBlockTitleMutation(graph,k,incoming,aliases))return;const t=__lpRepairTitleMathFromLoc(k,incoming);if(!graph||!graph.nodes||!t||!k)return;let hit=false;for(const kk of aliases?(aliases.get(ck)||[]):Object.keys(graph.nodes)){if(lpCanonKey(kk)!==ck)continue;const oldNode=graph.nodes[kk];const nextNode=(oldNode&&typeof oldNode==="object")?oldNode:{};const oldTitle=cleanTitle((nextNode&&(nextNode.title||nextNode.name||nextNode.label))||"");if(oldTitle&&lpHasMathMarkup(oldTitle)&&!lpHasMathMarkup(t)){hit=true;continue;}
nextNode.title=t;if("name"in nextNode)nextNode.name=t;if("label"in nextNode)nextNode.label=t;graph.nodes[kk]=nextNode;hit=true;}
if(!hit){graph.nodes[k]={title:t};if(aliases)__lpIndexTitleAlias(aliases,k);}}catch(_){}}
function __lpReadSessionRelatedBodyCache(){let obj={};try{const raw=sessionStorage.getItem(LP_RELATED_BODY_CACHE_KEY);if(raw){const parsed=JSON.parse(raw);if(parsed&&typeof parsed==="object")obj=parsed;}}catch(_){obj={};}
try{if(__lpRelatedCachePending){for(const k in __lpRelatedCachePending){if(Object.prototype.hasOwnProperty.call(__lpRelatedCachePending,k))obj[k]=__lpRelatedCachePending[k];}}}catch(_){}
return obj;}
let __lpRelatedCachePending=null;let __lpRelatedCacheFlushTimer=0;function __lpFlushSessionRelatedBodyCache(){__lpRelatedCacheFlushTimer=0;const pending=__lpRelatedCachePending;__lpRelatedCachePending=null;if(!pending)return;try{const obj=__lpReadSessionRelatedBodyCache();for(const k in pending){if(Object.prototype.hasOwnProperty.call(pending,k))obj[k]=pending[k];}
sessionStorage.setItem(LP_RELATED_BODY_CACHE_KEY,JSON.stringify(obj));}catch(_){}}
function __lpWriteSessionRelatedBodyCache(key,arr){try{const k=normLoc(key);if(!k||!isConceptPage(k))return;if(!__lpRelatedCachePending)__lpRelatedCachePending=Object.create(null);__lpRelatedCachePending[k]=Array.isArray(arr)?uniq(arr.map(normLoc).filter(Boolean)):[];if(__lpRelatedCacheFlushTimer)return;__lpRelatedCacheFlushTimer=setTimeout(__lpFlushSessionRelatedBodyCache,400);}catch(_){}}
try{window.addEventListener("pagehide",__lpFlushSessionRelatedBodyCache);document.addEventListener("visibilitychange",function(){if(document.hidden)__lpFlushSessionRelatedBodyCache();});}catch(_){}
function __lpRestoreRelatedBodyCacheFromSession(graph){try{if(!graph||graph.__lpRelatedSessionRestored)return;graph.__lpRelatedSessionRestored=true;const obj=__lpReadSessionRelatedBodyCache();const entries=Object.entries(obj||{});if(!entries.length)return;if(!graph.__lpRelatedFromBody)graph.__lpRelatedFromBody=new Map();const c=graph.__lpRelatedFromBody;for(const[rawKey,rawArr]of entries){const k=normLoc(rawKey);if(!k||!isConceptPage(k))continue;const arr=Array.isArray(rawArr)?uniq(rawArr.map(normLoc).filter(Boolean)):[];if(c instanceof Map)c.set(k,arr);else c[k]=arr;}}catch(_){}}
function __lpGetRelatedCache(graph,key){try{const k=normLoc(key);const c=graph&&graph.__lpRelatedFromBody;if(!c)return null;if(c instanceof Map)return c.get(k)||null;return Object.prototype.hasOwnProperty.call(c,k)?(c[k]||null):null;}catch(_){return null;}}
function __lpSetRelatedCache(graph,key,arr){try{const k=normLoc(key);const next=uniq(Array.isArray(arr)?arr.map(normLoc).filter(Boolean):[]);const prev=__lpGetRelatedCache(graph,k)||[];const changed=(prev.length!==next.length||prev.some((x,i)=>normLoc(x)!==normLoc(next[i])));if(!graph.__lpRelatedFromBody)graph.__lpRelatedFromBody=new Map();if(graph.__lpRelatedFromBody instanceof Map)graph.__lpRelatedFromBody.set(k,next);else graph.__lpRelatedFromBody[k]=next;__lpWriteSessionRelatedBodyCache(k,next);if(changed){try{window.dispatchEvent(new CustomEvent("lp:related-cache-updated",{detail:{loc:k}}));}catch(_){}}}catch(_){}}
const LP_RELATED_PREFETCH_CONCURRENCY=2;const LP_RELATED_FETCH_TIMEOUT_MS=15000;const __lpRelatedFetchQueue=[];let __lpRelatedFetchActive=0;function __lpPumpRelatedFetchQueue(){while(__lpRelatedFetchActive<LP_RELATED_PREFETCH_CONCURRENCY&&__lpRelatedFetchQueue.length){const job=__lpRelatedFetchQueue.shift();if(!job)continue;__lpRelatedFetchActive+=1;Promise.resolve().then(job.task).then(job.resolve,job.reject).finally(()=>{__lpRelatedFetchActive=Math.max(0,__lpRelatedFetchActive-1);__lpPumpRelatedFetchQueue();});}}
function __lpRunRelatedFetch(task){return new Promise((resolve,reject)=>{__lpRelatedFetchQueue.push({task,resolve,reject});__lpPumpRelatedFetchQueue();});}
function __lpRelatedCompanionUrl(fullUrl){try{const u=new URL(String(fullUrl||""),document.baseURI);if(u.origin!==window.location.origin||!/\.html$/i.test(u.pathname||""))return"";u.pathname=u.pathname.replace(/\.html$/i,".preview.html");u.search="";u.hash="";return u.toString();}catch(_){return"";}}
function __lpFetchRelatedPageHtml(fullUrl){const init={credentials:"same-origin",priority:"low"};let controller=null;try{controller=new AbortController();}catch(_){}
if(controller)init.signal=controller.signal;const fetchFull=()=>fetch(fullUrl,init).then((r)=>{if(!r||!r.ok)throw new Error("HTTP "+(r?r.status:"fetch failed"));return r.text();});const companionUrl=__lpRelatedCompanionUrl(fullUrl);const request=!companionUrl?fetchFull():fetch(companionUrl,init).then((r)=>(r&&r.ok)?r.text():"").then((html)=>{const value=String(html||"");const valid=/<meta\b[^>]*name=["']mk-hover-preview["'][^>]*content=["']1["'][^>]*>/i.test(value)&&/<article\b/i.test(value)&&/\bmd-content__inner\b/i.test(value);return valid?value:"";}).catch(()=>"").then((html)=>html||fetchFull());let timeoutId=0;const deadline=new Promise((resolve,reject)=>{timeoutId=window.setTimeout(()=>{try{controller&&controller.abort();}catch(_){}
reject(new Error("Related-page fetch timed out"));},LP_RELATED_FETCH_TIMEOUT_MS);});return Promise.race([request,deadline]).finally(()=>{if(timeoutId)clearTimeout(timeoutId);});}
function __lpEnsureRelatedFromBody(graph,loc,onUpdate){try{if(!graph)return Promise.resolve([]);const key=normLoc(loc);if(!key||!isConceptPage(key))return Promise.resolve([]);const cached=__lpGetRelatedCache(graph,key);if(cached)return Promise.resolve(cached);if(graph.related&&Array.isArray(graph.related[key]))return Promise.resolve(graph.related[key]);if(!graph.__lpRelatedFetchPromises)graph.__lpRelatedFetchPromises=new Map();if(graph.__lpRelatedFetchPromises.has(key))return graph.__lpRelatedFetchPromises.get(key);const url=toAbsolutePageUrl(key);const p=__lpRunRelatedFetch(()=>__lpFetchRelatedPageHtml(url).then(async(html2)=>{await lpWaitForMapGesture(15000);await new Promise((resolve)=>__mkRunIdle(resolve,1200));try{const doc=new DOMParser().parseFromString(String(html2||""),"text/html");const h1=doc.querySelector("article.md-content__inner h1")||doc.querySelector("h1");const h1t=cleanTitle(h1?(h1.textContent||""):"");const h1html=lpExtractRenderableTitleHtmlFromHeading(h1);if(h1t){__lpSetTitleCache(graph,key,h1t,true);__lpForceGraphNodeTitle(graph,key,h1t);}
if(h1html)__lpSetTitleHtmlCache(graph,key,h1html,true);const section=__lpFindSectionHtmlInDoc(doc,/^related concepts$/i)||__lpFindSectionHtmlInDoc(doc,/^related$/i)||null;const items=section?(extractConceptLinksFromHtml(section,url)||[]):[];for(const it of items){if(it&&it.loc&&it.title)__lpSetTitleCache(graph,it.loc,it.title,false);if(it&&it.loc&&it.titleHtml)__lpSetTitleHtmlCache(graph,it.loc,it.titleHtml,false);}
const arr=(items||[]).map((x)=>(x&&x.loc)?normLoc(x.loc):"").filter((loc2)=>loc2&&lpCanonKey(loc2)!==lpCanonKey(key));__lpSetRelatedCache(graph,key,arr);if(typeof onUpdate==="function")onUpdate(key,arr);return arr;}catch(_){const arr=(__lpExtractRelatedLocsFromFullHtml(html2,url)||[]).filter((loc2)=>loc2&&lpCanonKey(loc2)!==lpCanonKey(key));__lpSetRelatedCache(graph,key,arr);if(typeof onUpdate==="function")onUpdate(key,arr);return arr;}}).catch(()=>[])).finally(()=>{try{graph.__lpRelatedFetchPromises.delete(key);}catch(_){}});graph.__lpRelatedFetchPromises.set(key,p);return p;}catch(_){return Promise.resolve([]);}}
function __lpPrefetchRelatedForLocs(graph,locs,onUpdate,limit){try{const uniqLocs=Array.from(new Set((locs||[]).map(normLoc))).filter(Boolean);const cap=Math.max(0,Math.min(40,Number(limit||0)||0));const slice=cap?uniqLocs.slice(0,cap):uniqLocs;if(!slice.length)return Promise.resolve([]);const out=new Array(slice.length);let cursor=0;const worker=async()=>{for(;;){const i=cursor++;if(i>=slice.length)return;try{out[i]=await __lpEnsureRelatedFromBody(graph,slice[i],onUpdate);}catch(_){out[i]=[];}}};const lanes=Math.min(LP_RELATED_PREFETCH_CONCURRENCY,slice.length);const workers=[];for(let i=0;i<lanes;i++)workers.push(worker());return Promise.all(workers).then(()=>out);}catch(_){return Promise.resolve([]);}}
async function __lpPrimeSidebarRelated(graph,currentLoc,opts){try{if(!graph)return;const cur=normLoc(currentLoc);if(!cur||!isConceptPage(cur))return;const deep=!!(opts&&opts.deep);const curTitle=cleanTitle(getPageTitleFromDom());const curTitleHtml=getPageTitleHtmlFromDom();if(curTitle){__lpSetTitleCache(graph,cur,curTitle,true);__lpForceGraphNodeTitle(graph,cur,curTitle);}
if(curTitleHtml)__lpSetTitleHtmlCache(graph,cur,curTitleHtml,true);const relatedHtml=findSectionHtmlByHeadingText(/^related concepts$/i)||findSectionHtmlByHeadingText(/^related$/i)||null;const fromBody=relatedHtml?extractConceptLinksFromHtml(relatedHtml):[];try{(fromBody||[]).forEach((it)=>{if(!it||!it.loc)return;if(it.title)__lpSetTitleCache(graph,it.loc,it.title,false);if(it.titleHtml)__lpSetTitleHtmlCache(graph,it.loc,it.titleHtml,false);});}catch(_){}
const bodyLocs=(fromBody||[]).map((x)=>x&&x.loc?normLoc(x.loc):"").filter((loc2)=>loc2&&lpCanonKey(loc2)!==lpCanonKey(cur));try{__lpSetRelatedCache(graph,cur,bodyLocs);}catch(_){}
const nb=getNeighbourhood(graph,cur,1,1,"off")||{nodes:[]};const firstWave=uniq([cur,...getPrereqs(graph,cur),...getDependents(graph,cur),...bodyLocs,...((nb&&nb.nodes)||[])]).filter(Boolean);await __lpPrefetchRelatedForLocs(graph,firstWave,null,deep?18:8);}catch(_){}}
function getNeighbourhood(graph,start,maxBackDist,maxFwdDist,relMode){if(!graph||!start)return{level:new Map(),nodes:[],edges:[],core:[]};const level=new Map();level.set(start,0);const prereqs=uniq(getPrereqs(graph,start));const dependents=lpLimitDependentsForMap(graph,start);const relateds=uniq(getRelated(graph,start)).filter((x)=>!prereqs.includes(x)&&!dependents.includes(x)&&x!==start);for(const p of prereqs)level.set(p,-1);for(const d of dependents)level.set(d,1);for(const r of relateds)level.set(r,0.5);const core=uniq([start,...prereqs,...dependents]);let nodes=uniq([start,...prereqs,...dependents,...relateds]);const nodeSet=new Set(nodes);const edges=[];const seen=new Set();for(const p of prereqs){if(!nodeSet.has(p))continue;const k=`${lpCanonKey(start)}|${lpCanonKey(p)}|prereq`;if(seen.has(k))continue;seen.add(k);edges.push({from:start,to:p,type:"prereq"});}
for(const d of dependents){if(!nodeSet.has(d))continue;const k=`${lpCanonKey(d)}|${lpCanonKey(start)}|prereq`;if(seen.has(k))continue;seen.add(k);edges.push({from:d,to:start,type:"prereq"});}
const relStart=new Set((getRelated(graph,start)||[]).map(lpCanonKey).filter(Boolean));for(const r of relateds){if(!nodeSet.has(r))continue;const pairKey=lpPairKey(start,r);if(!pairKey||seen.has(pairKey+"|related"))continue;if(!relStart.has(lpCanonKey(r)))continue;seen.add(pairKey+"|related");const lo=start<r?start:r;const hi=start<r?r:start;edges.push({from:lo,to:hi,type:"related"});}
const deg=new Map();for(const e of edges){deg.set(e.from,(deg.get(e.from)||0)+1);deg.set(e.to,(deg.get(e.to)||0)+1);}
nodes=nodes.filter((n)=>n===start||(deg.get(n)||0)>0);const keep=new Set(nodes);for(const k of Array.from(level.keys())){if(!keep.has(k))level.delete(k);}
return{level,nodes,edges:edges.filter((e)=>keep.has(e.from)&&keep.has(e.to)),core:core.filter((n)=>keep.has(n))};}
function lpFallbackLiteMathHtml(rawMath){const body=lpStripMathDelimiters(rawMath);const pretty=lpPrettyInlineMathText(rawMath||"");return`<span class="lp-lite-math" aria-label="${escapeHtml(body)}">${escapeHtml(pretty || body)}</span>`;}
function lpPrerenderedTitleMathHtml(rawMath){try{const table=window.__lpTitleMathHtml||(window.__lpLearningPathGraph&&window.__lpLearningPathGraph.titleMath);if(!table)return"";const key=lpStripMathDelimiters(rawMath).replace(/[\s{}]/g,"");return Object.prototype.hasOwnProperty.call(table,key)?String(table[key]||""):"";}catch(_){return"";}}
function lpMapInlineMathSegmentHtml(rawMath){const katexHtml=lpPrerenderedTitleMathHtml(rawMath)||lpKatexInlineMathHtml(rawMath);if(katexHtml)return katexHtml;return lpFallbackLiteMathHtml(rawMath);}
function lpLiteMathTitleHtml(rawTitle){const src=String(rawTitle||"");if(!src)return"";try{const parts=lpSplitRevealTitle(src);if(!Array.isArray(parts)||!parts.some((p)=>p&&p.type==="math"))return escapeHtml(src);return parts.map((part)=>{if(!part)return"";if(part.type!=="math")return escapeHtml(part.text||"");return lpMapInlineMathSegmentHtml(part.text||"");}).join("");}catch(_){return escapeHtml(src);}}
function setLpModalScrollLock(on){const html=document.documentElement;const body=document.body;if(!body)return;if(on){if(body.classList.contains("lp-modal-open"))return;const y=window.scrollY||document.documentElement.scrollTop||0;body.dataset.lpScrollY=String(y);body.classList.add("lp-modal-open");try{html&&html.classList&&html.classList.add("lp-modal-open");}catch(_){}
try{html&&html.style&&html.style.setProperty("overflow","hidden","important");}catch(_){}
try{body&&body.style&&body.style.setProperty("overflow","hidden","important");}catch(_){}
return;}
if(!body.classList.contains("lp-modal-open"))return;const y=Number(body.dataset.lpScrollY||"0")||0;body.classList.remove("lp-modal-open");try{html&&html.classList&&html.classList.remove("lp-modal-open");}catch(_){}
try{html&&html.style&&html.style.removeProperty("overflow");}catch(_){}
try{body&&body.style&&body.style.removeProperty("overflow");}catch(_){}
delete body.dataset.lpScrollY;try{window.scrollTo(0,y);}catch(_){}}
function lpInstallClickShield(durationMs=520){try{if(!__lpTouchPrimaryDevice())return;if(document.getElementById("lp-click-shield"))return;const shield=document.createElement("div");shield.id="lp-click-shield";shield.setAttribute("aria-hidden","true");shield.style.cssText="position:fixed;inset:0;z-index:2147483647;background:transparent;pointer-events:auto;";const kill=(e)=>{try{if(e&&e.cancelable)e.preventDefault();if(e){e.stopPropagation();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();}}catch(_){}
return false;};["pointerdown","pointerup","click","touchstart","touchend","mousedown","mouseup"].forEach((t)=>{shield.addEventListener(t,kill,{passive:false,capture:true});});document.body.appendChild(shield);window.setTimeout(()=>{try{shield.remove();}catch(_){}},Math.max(120,Number(durationMs)||520));}catch(_){}}
function __lpTouchPrimaryDevice(){try{if(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches)return true;return!!(navigator&&Number(navigator.maxTouchPoints)>0&&window.matchMedia&&!window.matchMedia("(pointer: fine)").matches);}catch(_){return false;}}
let __lpMapReady=null,pendingMapOpen=null;function lpMapGraph(){return window.__lpLearningPathGraph||null;}
function lpLoadConceptMap(){if(window.MkConceptMap){if(!window.__mkExamMode&&!window.MkMapChests&&window.MkStartupPrefs?.ensureScript){return window.MkStartupPrefs.ensureScript("map-chests.js").then(()=>true,()=>true);}
return Promise.resolve(true);}
if(!__lpMapReady){__lpMapReady=(async()=>{try{if(window.MkDeferredCss)window.MkDeferredCss.activate("maps");}catch(_){}
const css=document.querySelector('link[href*="stylesheets/concept-map"]');const styled=!css||css.sheet?null:new Promise((done)=>{css.addEventListener("load",done,{once:true});css.addEventListener("error",done,{once:true});setTimeout(done,4000);});const{ensureScript}=window.MkStartupPrefs;const parts=[ensureScript("map-exploration.js"),ensureScript("map-land.js")];if(!window.__mkExamMode){parts.push(ensureScript("map-chests.js").catch(()=>false),ensureScript("relics.js").catch(()=>false));ensureScript("map-chest-art.js").catch(()=>{});}
const[exploration,land]=await Promise.all(parts);const loaded=exploration&&land&&await ensureScript("concept-map.js");if(!loaded)throw new Error("The map scripts did not load");if(styled)await styled;return true;})().catch(()=>{__lpMapReady=null;return false;});}
return __lpMapReady;}
function lpPreloadConceptMap(){lpLoadConceptMap().then((ok)=>{if(ok)window.MkConceptMap.loadWorld();});}
function lpMapFailed(){const say=window.MkDialog?window.MkDialog.alert:window.alert;say("The concept map could not load. Check your connection and try again.");return false;}
const LP_CONCEPT_LOC=/^Year-\d+\/[^/]+\/(?!index\.html$)[^/]+\.html$/;async function lpOpenConceptMap(options){const opts=options||{};const near=!opts.tab||opts.tab==="near";pendingMapOpen?.abort();const request=pendingMapOpen=new AbortController();const{signal}=request,page=lpCanonKey(currentRelPath());const cancel=()=>request.abort();const current=()=>!signal.aborted&&lpCanonKey(currentRelPath())===page;document.addEventListener("click",e=>{if(!opts.opener?.contains(e.target))cancel();},{capture:true,signal});document.addEventListener("keydown",e=>{if(e.key==="Escape")cancel();},{capture:true,signal});for(const type of["pagehide","popstate","mk-account-workspace-changed","mk-account-login-change"]){window.addEventListener(type,cancel,{capture:true,signal});}
try{if(!lpMapGraph()){const graph=await loadGraph().catch(()=>null);if(!current())return false;window.__lpLearningPathGraph=graph;}
if(!lpMapGraph())return lpMapFailed();const loaded=await lpLoadConceptMap();if(!current())return false;if(!loaded)return lpMapFailed();if(!lpAnyMapModalOpen()&&!lpConsumeGuestAction("map",near?{source:"learning-path-local-map",title:"Concept maps"}:{source:"learning-path-route-map",title:"Guided study map"}))return false;}finally{cancel();if(pendingMapOpen===request)pendingMapOpen=null;}
if(near)lpRecordXpActivity("map_open",{source:"show-local-map-modal",eventName:"showLocalMapModal"});try{document.dispatchEvent(new CustomEvent("mk:map-opened",{detail:{source:near?"show-local-map-modal":"show-guided-study-map"}}));}catch(_){}
await window.MkConceptMap.open(opts);return true;}
function lpCloseConceptMap(){pendingMapOpen?.abort();try{if(window.MkConceptMap)window.MkConceptMap.close();}catch(_){}}
function lpLaunchMapRoute({mode,target,path}){const stops=(path||[]).map((loc)=>normLoc(loc)).filter(Boolean);if(!stops.length)return false;const forward=mode==="dep";const goal=forward?stops[stops.length-1]:normLoc(target||currentRelPath());const here=lpCanonKey(currentRelPath());const from=0;let index=from;if(lpCanonKey(stops[from])===here){const later=stops.findIndex((loc,i)=>i>from&&lpCanonKey(loc)!==here);const sooner=stops.findIndex((loc,i)=>i<from&&lpCanonKey(loc)!==here);index=later>=0?later:sooner>=0?sooner:from;}
const dest=stops[index];if(forward&&lpCanonKey(dest)===here)return false;const active=forward?null:lpGpsReadRouteState();const same=!!(active&&lpCanonKey(active.target)===lpCanonKey(goal)&&lpGpsChainKey(active.path)===lpGpsChainKey(stops));try{lpGpsWriteRouteState(Object.assign({target:goal,path:stops,currentIndex:index,currentLoc:dest,completed:index>=stops.length-1&&lpCanonKey(dest)===lpCanonKey(goal)},forward?{}:{origin:same?active.origin:""}));}catch(_){}
lpRecordXpActivity("guided_study_start",{source:"h1-study-start-launch",eventName:"data-lp-h1sg-launch"});if(lpCanonKey(dest)===here){try{mountH1RouteBar(lpMapGraph());}catch(_){}return true;}
lpNavigate(toAbsoluteUrl(dest),dest,{keepGpsRoute:true});return true;}
const lpMapDirection=(mode)=>mode==="dep"?LP_ROUTE_MAP_MODE.FROM_HERE:LP_ROUTE_MAP_MODE.TO_HERE;const lpMapAsset=(path)=>new URL(path,getSiteRootUrl()).toString();window.MkMapBridge=Object.freeze({z:LP_MAP_MODAL_Z,key:(loc)=>lpCanonKey(loc),loc:(loc)=>normLoc(loc),page:()=>{const rel=normLoc(currentRelPath());return LP_CONCEPT_LOC.test(rel)&&!document.querySelector('meta[name="mk-page-status"][content="404"]')?rel:"";},area:()=>(/^Year-\d+\/(?:[^/]+\/)?/.exec(currentRelPath())||[""])[0],concepts:()=>Object.keys(lpMapGraph()?.nodes||{}).filter((loc)=>LP_CONCEPT_LOC.test(loc)),viewed:(loc)=>{const rec=getMastery(loc)||{};return Math.max(Number(rec.lastViewed)||0,Number(rec.lastReviewed)||0);},url:(loc)=>toAbsoluteUrl(normLoc(loc)),title:(loc)=>nodeTitle(lpMapGraph(),loc)||"",titleHtml:(loc)=>lpLiteMathTitleHtml(nodeTitle(lpMapGraph(),loc)||""),courseName:(path)=>__lpCourseLabelFromRelPath(path),prereqs:(loc)=>getPrereqs(lpMapGraph(),normLoc(loc)),dependents:(loc)=>getDependents(lpMapGraph(),normLoc(loc)),related:(loc)=>getRelated(lpMapGraph(),normLoc(loc)),reach:(loc,mode)=>lpH1StudyStartDistanceMap(lpMapGraph(),loc,lpMapDirection(mode)),path:(loc,centre,mode)=>lpH1StudyStartPath(lpMapGraph(),loc,centre,null,null,lpMapDirection(mode)),readiness:(loc,reader)=>lpMapReadinessData(normLoc(loc),undefined,reader),visited:(loc)=>lpWasVisited(normLoc(loc)),extra:(loc)=>(lpMapGraph()?.nodes?.[normLoc(loc)]||{}).curriculumStatus==="enrichment",fog:()=>lpFogEnabled(),setFog:(on)=>lpSetFogEnabled(on),navigate:(loc)=>lpNavigate(toAbsoluteUrl(normLoc(loc)),normLoc(loc)),launch:lpLaunchMapRoute,mayGuide:async()=>lpGuidedRoutesUnlocked()||!!((await lpOfferGuidedRoutesUnlock("concept-map"))||{}).ok,open:lpOpenConceptMap,asset:lpMapAsset,json:(path)=>__mkFetchJsonShared(lpMapAsset(path)),forgetJson:(path)=>{try{delete window.__mkSharedJsonPromiseMap[lpMapAsset(path)];}catch(_){}},touch:()=>__lpIsPhoneTouch(),lock:(on)=>setLpModalScrollLock(on),shield:()=>lpInstallClickShield(560),animations:()=>lpLocalMapAnimationsUnlocked(),motionReduced:()=>lpMotionReduced()});function lpUseDesktopLearningPathSidebar(){try{if(lpIsMobileSheet&&lpIsMobileSheet())return false;}catch(_){}
try{return!!(window.matchMedia&&window.matchMedia("(min-width: 901px)").matches);}catch(_){return(window.innerWidth||0)>=901;}}
function secondarySidebarInnerIfVisible(){const sec=document.querySelector(".md-sidebar--secondary .md-sidebar__inner");if(!sec)return null;const shell=sec.closest(".md-sidebar--secondary")||sec;if(lpUseDesktopLearningPathSidebar()){try{shell.classList.add("lp-secondary-host-active");}catch(_){}
try{shell.style.removeProperty("display");shell.style.removeProperty("visibility");}catch(_){}
return sec;}
try{const cs=window.getComputedStyle(shell);if(cs.display==="none"||cs.visibility==="hidden")return null;}catch(_){}
const r=shell.getBoundingClientRect();if(!r||r.width<40||r.height<40)return null;return sec;}
function ensureDesktopLearningPathFallbackHost(){try{let aside=document.getElementById("lp-secondary-fallback");if(!lpUseDesktopLearningPathSidebar()){if(aside)aside.remove();return null;}
if(aside){const inner=aside.querySelector(".md-sidebar__inner");return inner||aside;}
const mainInner=document.querySelector(".md-main__inner")||document.querySelector("main.md-main")||null;if(!mainInner)return null;aside=document.createElement("aside");aside.id="lp-secondary-fallback";aside.className="md-sidebar md-sidebar--secondary lp-secondary-fallback";aside.setAttribute("data-md-component","sidebar");aside.setAttribute("data-md-type","toc");aside.innerHTML='<div class="md-sidebar__scrollwrap"><div class="md-sidebar__inner"></div></div>';const content=mainInner.querySelector(".md-content");if(content&&content.nextSibling)mainInner.insertBefore(aside,content.nextSibling);else mainInner.appendChild(aside);return aside.querySelector(".md-sidebar__inner")||aside;}catch(_){return null;}}
function ensurePanelHost(){if(lpUseDesktopLearningPathSidebar()){const sec=secondarySidebarInnerIfVisible();if(sec)return sec;const fallback=ensureDesktopLearningPathFallbackHost();if(fallback)return fallback;}else{try{const f=document.getElementById("lp-secondary-fallback");if(f)f.remove();}catch(_){}}
const inner=document.querySelector("article.md-content__inner");return inner||document.body;}
function lpRelocatePanelForViewport(){const panel=document.getElementById("lp-side-panel");if(!panel||lpIsMobileSheet()||panel.closest("#lp-mobile-sheet"))return;const active=panel.contains(document.activeElement)?document.activeElement:null;const host=ensurePanelHost();if(!host)return;if(isSecondaryHost(host)){if(panel.parentElement!==host)host.insertAdjacentElement("afterbegin",panel);}else{const article=document.querySelector("article.md-content__inner")||document.querySelector(".md-content__inner");const target=article&&article.parentElement||document.querySelector("main.md-main")||document.body;if(panel.parentElement!==target)target.appendChild(panel);}
if(active&&active.isConnected)active.focus({preventScroll:true});lpSyncDesktopPanelShiftNow();}
try{const panelBreakpoint=window.matchMedia("(min-width: 901px)");if(panelBreakpoint.addEventListener)panelBreakpoint.addEventListener("change",lpRelocatePanelForViewport);else if(panelBreakpoint.addListener)panelBreakpoint.addListener(lpRelocatePanelForViewport);}catch(_){}
function isSecondaryHost(el){return!!(el&&el.closest&&el.closest(".md-sidebar--secondary"));}
function normHeadingText(s){return cleanTitle(s||"").replace(/[^\p{L}\p{N}\s]/gu,"").replace(/\s+/g," ").trim();}
function restoreLpHiddenBodySections(){try{document.querySelectorAll('[data-lp-hidden="1"]').forEach((n)=>{try{["display","height","margin","padding","border","overflow","visibility"].forEach((prop)=>n.style.removeProperty(prop));}catch(_){}
try{delete n.dataset.lpHidden;}catch(_){try{n.removeAttribute("data-lp-hidden");}catch(__){}}});}catch(_){}}
function hideBodySectionByHeadingRegex(headingRegex){const inner=document.querySelector("article.md-content__inner");if(!inner)return;const heads=Array.from(inner.querySelectorAll("h2, h3"));const targets=heads.filter((x)=>headingRegex.test(normHeadingText(x.textContent||"")));targets.reverse();for(const h of targets){let n=h;while(n){const next=n.nextElementSibling;try{n.dataset.lpHidden="1";}catch(_){}
if(n===h){try{n.style.setProperty("display","block");n.style.setProperty("height","0");n.style.setProperty("margin","0");n.style.setProperty("padding","0");n.style.setProperty("border","0");n.style.setProperty("overflow","hidden");n.style.setProperty("visibility","hidden");}catch(_){}}else{try{n.style.display="none";}catch(_){}}
n=next;if(!n)break;const tag=(n.tagName||"").toLowerCase();if(tag==="h1"||tag==="h2"||tag==="h3")break;if(n.matches('.mk-last-updated, .mk-article-end, .mk-page-comments, .ph-ends, [data-rf-stop], .rf-stop'))break;if(n.matches&&n.matches('.md-source-file, .md-source-file__fact, .md-content__button, .md-content__button + *, .md-content__inner > footer'))break;}
try{if(h.id)document.querySelectorAll('.md-nav--secondary a[href="#'+CSS.escape(h.id)+'"]').forEach((a)=>{const item=a.closest("li")||a;item.dataset.lpHidden="1";item.style.display="none";});}catch(_){}}}
function syncSecondaryTocVisibility(show){try{document.querySelectorAll('.md-sidebar--secondary .md-nav--secondary').forEach((el)=>{if(show)el.style.removeProperty('display');else el.style.display='none';});}catch(_){}}
function hideRedundantBodySections(){restoreLpHiddenBodySections();hideBodySectionByHeadingRegex(/^prerequisites$/i);hideBodySectionByHeadingRegex(/^related concepts$/i);hideBodySectionByHeadingRegex(/^related$/i);}
function lpIsMobileSheet(){try{return!!window.MkPhone||__lpIsPhoneTouch()&&window.matchMedia('(max-width: 768px)').matches;}catch(_){return false;}}
function lpGetMobileSheetLastPage(){try{return normLoc(sessionStorage.getItem(LP_MOBILE_SHEET_LAST_PAGE_KEY)||"");}catch(_){return"";}}
function lpSetMobileSheetLastPage(v){try{sessionStorage.setItem(LP_MOBILE_SHEET_LAST_PAGE_KEY,normLoc(v||""));}catch(_){}}
function lpMobileSheetMotionEnabled(){try{return lpIsMobileSheet()&&!lpMotionReduced();}catch(_){return false;}}
function lpPanelSectionStateKey(details){try{if(!details||!details.classList)return"";if(details.classList.contains("lp-forward")||details.classList.contains("lp-deps"))return"deps";if(details.classList.contains("lp-pres"))return"pres";if(details.classList.contains("lp-rel"))return"rel";if(details.classList.contains("lp-map"))return"map";const summary=details.querySelector&&details.querySelector(":scope > summary.lp-sum .lp-sum-left");return cleanTitle(summary&&summary.textContent||"");}catch(_){return"";}}
function lpSnapshotPanelUiState(panel){const state={open:Object.create(null),panelScrollTop:0,sheetBodyScrollTop:0};if(!panel||!panel.querySelectorAll)return state;try{state.panelScrollTop=Math.max(0,Number(panel.scrollTop)||0);}catch(_){}
try{const sheetBody=panel.closest&&panel.closest("#lp-mobile-sheet")?lpGetMobileSheetBody(panel.closest("#lp-mobile-sheet")):null;if(sheetBody)state.sheetBodyScrollTop=Math.max(0,Number(sheetBody.scrollTop)||0);}catch(_){}
try{panel.querySelectorAll("details.lp-acc").forEach((details)=>{const key=lpPanelSectionStateKey(details);if(key)state.open[key]=!!details.open;});}catch(_){}
return state;}
function lpRestorePanelUiState(panel,state){if(!panel||!state||!panel.querySelectorAll)return;try{panel.querySelectorAll("details.lp-acc").forEach((details)=>{const key=lpPanelSectionStateKey(details);if(key&&Object.prototype.hasOwnProperty.call(state.open||{},key))details.open=!!state.open[key];});}catch(_){}
try{if(state.panelScrollTop)panel.scrollTop=state.panelScrollTop;}catch(_){}
try{if(state.sheetBodyScrollTop){const sheetBody=panel.closest&&panel.closest("#lp-mobile-sheet")?lpGetMobileSheetBody(panel.closest("#lp-mobile-sheet")):null;if(sheetBody)sheetBody.scrollTop=state.sheetBodyScrollTop;}}catch(_){}}
function ensureMobileSheetShell(){let backdrop=document.getElementById("lp-mobile-backdrop");if(!backdrop){backdrop=document.createElement("div");backdrop.id="lp-mobile-backdrop";backdrop.setAttribute("aria-hidden","true");document.body.appendChild(backdrop);backdrop.addEventListener("touchmove",(e)=>{if(e&&e.cancelable)e.preventDefault();},{passive:false});}
let root=document.getElementById("lp-mobile-sheet");if(!root){root=document.createElement("div");root.id="lp-mobile-sheet";root.className="lp-collapsed";try{window.__lpApplyViewportVars&&window.__lpApplyViewportVars(root);}catch(_){}
root.innerHTML=`
      <div class="lp-msheet">
        <div class="lp-msheet-head">
          <div class="lp-msheet-txt">
            <div class="lp-msheet-title">Concept connections</div>
            <div class="lp-msheet-sub">Concept maps</div>
          </div>
          <div class="lp-msheet-actions">
            <button class="lp-msheet-btn lp-msheet-iconbtn" type="button" data-lp-ms-openmap aria-label="Open concept maps" title="Open concept maps">${lpMapButtonSvg()}</button>
            <button class="lp-msheet-btn lp-msheet-toggle" type="button" aria-label="Expand concept connections" aria-expanded="false" aria-controls="lp-msheet-body" data-lp-ms-toggle>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>
            </button>
          </div>
        </div>
        <div class="lp-msheet-body" id="lp-msheet-body" data-lp-ms-body></div>
      </div>
    `;if(!document.documentElement.classList.contains("mk-app-booting"))root.classList.add("lp-msheet-enter");root.addEventListener("animationend",function lpMsheetEntered(ev){if(!ev||!ev.target||!ev.target.classList||!ev.target.classList.contains("lp-msheet"))return;root.classList.remove("lp-msheet-enter");root.removeEventListener("animationend",lpMsheetEntered);});window.setTimeout(()=>{try{root.classList.remove("lp-msheet-enter");}catch(_){}},1200);document.body.appendChild(root);lpSayMobileSheetState(root);}
root.classList.add("lp-mounted");return{backdrop,root};}
function lpSayMobileSheetState(root){const say=()=>{const html=document.documentElement,has=(name)=>root.classList.contains(name);html.classList.toggle("lp-sheet-open",has("lp-expanded")||has("lp-panel-opening"));html.classList.toggle("lp-sheet-docked",has("lp-mounted")&&has("lp-collapsed"));};new MutationObserver(say).observe(root,{attributes:true,attributeFilter:["class"]});say();}
function lpSetMobileSheetExpanded(open){const root=document.getElementById("lp-mobile-sheet");const backdrop=document.getElementById("lp-mobile-backdrop");if(!root||!backdrop)return;const wantOpen=!!open;if(root.classList.contains("lp-animating")){if(wantOpen!==root.classList.contains("lp-panel-opening"))lpSetMobileSheetExpandedImmediate(wantOpen);return;}
const isExpanded=root.classList.contains("lp-expanded")&&!root.classList.contains("lp-panel-closing");const isCollapsed=root.classList.contains("lp-collapsed")&&!root.classList.contains("lp-panel-opening");if((wantOpen&&isExpanded)||(!wantOpen&&isCollapsed)){lpSetMobileSheetExpandedImmediate(wantOpen);return;}
if(!lpMobileSheetMotionEnabled()){lpSetMobileSheetExpandedImmediate(wantOpen);return;}
lpClearMobileSheetAnimTimer(root);lpResetMobileSheetAnimClasses(root);backdrop.classList.add("lp-open");backdrop.setAttribute("aria-hidden","false");lpSetMobileSheetScrollGuards(true);if(wantOpen){const measures=lpPrimeMobileSheetOpenAnimation(root);root.classList.add("lp-animating","lp-panel-opening");lpSetMobileSheetState("expanded");lpRunMobileSheetPanelAnimation(root,measures,true);root.__lpPanelAnimTimer=window.setTimeout(()=>{root.__lpPanelAnimTimer=0;root.classList.remove("lp-animating","lp-panel-opening","lp-panel-rows-hidden");lpClearMobileSheetPanelInlineStyles(root);},LP_MOBILE_PANEL_ANIM_MS);return;}
root.classList.remove("lp-collapsed");root.classList.add("lp-expanded");const measures=lpPrimeMobileSheetCloseAnimation(root);root.classList.add("lp-animating","lp-panel-closing");lpSetMobileSheetState("collapsed");root.__lpPanelCloseStartTimer=window.setTimeout(()=>{root.__lpPanelCloseStartTimer=0;if(!root.classList.contains("lp-panel-closing"))return;lpRunMobileSheetPanelAnimation(root,measures,false);},LP_MOBILE_PANEL_CLOSE_ARROW_LEAD_MS);root.__lpPanelAnimTimer=window.setTimeout(()=>{root.__lpPanelAnimTimer=0;root.classList.remove("lp-expanded");root.classList.add("lp-collapsed");root.classList.remove("lp-animating","lp-panel-closing","lp-panel-rows-hidden");lpClearMobileSheetPanelInlineStyles(root);backdrop.classList.remove("lp-open");backdrop.setAttribute("aria-hidden","true");lpSetMobileSheetScrollGuards(false);},LP_MOBILE_PANEL_CLOSE_ARROW_LEAD_MS+LP_MOBILE_PANEL_ANIM_MS);}
function unmountMobileSheet(){try{lpSetMobileSheetExpandedImmediate(false);}catch(_){}}
function lpInstallMobileSheetClickContainmentShield(){if(window.__lpMobileSheetClickContainmentShieldInstalled)return;window.__lpMobileSheetClickContainmentShieldInstalled=true;const STYLE_ID="lp-mobile-sheet-click-containment-style-v1";const ABSORB_MS=760;let absorbUntil=0;function ensureStyle(){if(document.getElementById(STYLE_ID))return;const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
@media (max-width: 768px), (pointer: coarse) {
  /* The sheet card is an interaction island: taps on its visual rectangle must
     never fall through to the page/mastery widget underneath. */
  #lp-mobile-sheet.lp-expanded,
  #lp-mobile-sheet.lp-animating{
    z-index: 2147482200 !important;
    top: 0 !important;
    /* Keep expanded/animating card on the exact same bottom baseline as the
       collapsed card. Do not use bottom:0 + padding-bottom here, otherwise the
       two states sit a few pixels apart on mobile Safari/Chrome. */
    bottom: max(4px, calc(env(safe-area-inset-bottom, 0px) - 9px)) !important;
    min-height: 0 !important;
    height: auto !important;
    padding: 0 12px !important;
    display: flex !important;
    align-items: flex-end !important;
    justify-content: center !important;
    pointer-events: auto !important;
  }
  #lp-mobile-sheet.lp-expanded .lp-msheet,
  #lp-mobile-sheet.lp-animating .lp-msheet{
    flex: 0 0 auto !important;
    margin: 0 auto !important;
  }
  #lp-mobile-backdrop.lp-open{
    z-index: 2147482190 !important;
  }
  #lp-mobile-sheet.lp-expanded .lp-msheet,
  #lp-mobile-sheet.lp-animating .lp-msheet,
  #lp-mobile-sheet.lp-expanded .lp-msheet-body,
  #lp-mobile-sheet.lp-animating .lp-msheet-body,
  #lp-mobile-sheet.lp-expanded #lp-side-panel,
  #lp-mobile-sheet.lp-animating #lp-side-panel{
    pointer-events: auto !important;
  }
}
`;(document.head||document.documentElement).appendChild(st);}
function mobileLike(){try{return!!(window.matchMedia&&(window.matchMedia("(max-width: 768px)").matches||window.matchMedia("(hover: none) and (pointer: coarse)").matches||window.matchMedia("(pointer: coarse)").matches));}catch(_){return false;}}
function sheetRoot(){return document.getElementById("lp-mobile-sheet");}
function sheetCard(){const root=sheetRoot();return root&&root.querySelector?root.querySelector(".lp-msheet"):null;}
function isSheetOpenOrAnimating(root){try{return!!(root&&root.classList&&(root.classList.contains("lp-expanded")||root.classList.contains("lp-panel-opening")||root.classList.contains("lp-panel-closing")||root.classList.contains("lp-animating")));}catch(_){return false;}}
function isOtherLpModalTarget(target){try{if(!target||!target.closest)return false;return!!target.closest("#lp-map-modal.lp-open, #lp-gps-modal.lp-open, #mm-modal, .mw-ready-popover, #mw-recap-popover");}catch(_){return false;}}
function eventPoint(e){try{if(!e)return null;const t=(e.touches&&e.touches[0])||(e.changedTouches&&e.changedTouches[0]);if(t)return{x:Number(t.clientX)||0,y:Number(t.clientY)||0};if(typeof e.clientX==="number"&&typeof e.clientY==="number"){return{x:Number(e.clientX)||0,y:Number(e.clientY)||0};}}catch(_){}
return null;}
function pointInRect(pt,rect){if(!pt||!rect)return false;const pad=1.5;return pt.x>=rect.left-pad&&pt.x<=rect.right+pad&&pt.y>=rect.top-pad&&pt.y<=rect.bottom+pad;}
function consume(e,preventDefault){try{if(preventDefault&&e&&e.cancelable)e.preventDefault();if(e&&typeof e.stopPropagation==="function")e.stopPropagation();if(e&&typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();}catch(_){}}
function collapseSheet(){try{lpSetMobileSheetExpanded(false);}
catch(_){try{lpSetMobileSheetExpandedImmediate(false);}catch(__){}}}
function globalGuard(e){try{ensureStyle();if(!mobileLike())return;const now=Date.now();const root=sheetRoot();const open=isSheetOpenOrAnimating(root);if(!open){if(now<absorbUntil)consume(e,true);return;}
const target=e&&e.target;if(isOtherLpModalTarget(target))return;const card=sheetCard();const inDomSheet=!!(target&&target.closest&&target.closest("#lp-mobile-sheet .lp-msheet"));const pt=eventPoint(e);const rect=card&&card.getBoundingClientRect?card.getBoundingClientRect():null;const inVisualSheet=pointInRect(pt,rect);if(inDomSheet)return;if(inVisualSheet){absorbUntil=now+ABSORB_MS;consume(e,true);return;}
absorbUntil=now+ABSORB_MS;consume(e,true);collapseSheet();}catch(_){}}
function insideBubbleStop(e){try{if(!mobileLike())return;const root=sheetRoot();if(!isSheetOpenOrAnimating(root))return;const target=e&&e.target;if(!(target&&target.closest&&target.closest("#lp-mobile-sheet .lp-msheet")))return;if(typeof e.stopPropagation==="function")e.stopPropagation();}catch(_){}}
const types=["pointerdown","pointerup","pointercancel","mousedown","mouseup","click","dblclick","contextmenu"];types.forEach((type)=>{try{window.addEventListener(type,globalGuard,{passive:false,capture:true});}catch(_){}
try{document.addEventListener(type,globalGuard,{passive:false,capture:true});}catch(_){}});function bindRootBubbleStop(){ensureStyle();const root=sheetRoot();if(!root||root.dataset.lpClickContainmentBubbleBound==="1")return;root.dataset.lpClickContainmentBubbleBound="1";types.forEach((type)=>{try{root.addEventListener(type,insideBubbleStop,{passive:true,capture:false});}catch(_){}});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindRootBubbleStop,{once:true});else bindRootBubbleStop();document.addEventListener("DOMContentSwitch",bindRootBubbleStop);window.addEventListener("pageshow",bindRootBubbleStop,{passive:true});try{const mo=new MutationObserver((records)=>{for(const record of records||[]){for(const node of(record&&record.addedNodes)||[]){if(!node||node.nodeType!==1)continue;try{if(node.id==="lp-mobile-sheet"||(node.querySelector&&node.querySelector("#lp-mobile-sheet"))){bindRootBubbleStop();return;}}catch(_){}}}});const start=()=>{try{if(document.body)mo.observe(document.body,{childList:true,subtree:true});}catch(_){}};if(document.body)start();else document.addEventListener("DOMContentLoaded",start,{once:true});}catch(_){}}
function bindMobileSheetLinkGestures(){const root=document.getElementById("lp-mobile-sheet");if(!root||root.dataset.lpMsTapBound==="1")return;root.dataset.lpMsTapBound="1";let st=null;let suppressClickUntil=0;let lastManualNavAt=0;const MOVE_PX=10;const TAP_MS=450;function nameTarget(e){return e&&e.target&&e.target.closest?e.target.closest("#lp-mobile-sheet .lp-name"):null;}
function rowFromName(name){return name&&name.closest?name.closest("a.lp-row[href]"):null;}
function navToRow(row){if(!row)return false;const href=lpNavHrefFromAnchor(row);const loc=(row.dataset&&row.dataset.lpLoc)?row.dataset.lpLoc:"";if(!href)return false;try{const toRel=urlToRelPath(href)||href;sessionStorage.setItem(LP_MOBILE_SHEET_NAV_KEY,normLoc(toRel));}catch(_){}
lastManualNavAt=Date.now();lpNavigate(href,loc);return true;}
root.addEventListener("pointerdown",(e)=>{const name=nameTarget(e);if(!name)return;const row=rowFromName(name);if(!row)return;st={pid:e.pointerId,x:e.clientX,y:e.clientY,t0:lpEventTimeNow(),moved:false,row};},{passive:true,capture:true});root.addEventListener("pointermove",(e)=>{if(!st||e.pointerId!==st.pid)return;const dx=e.clientX-st.x;const dy=e.clientY-st.y;if((dx*dx+dy*dy)>(MOVE_PX*MOVE_PX))st.moved=true;},{passive:true,capture:true});root.addEventListener("pointerup",(e)=>{if(!st||e.pointerId!==st.pid)return;const dt=lpEventTimeNow()-st.t0;const row=st.row;const ok=!st.moved&&dt<TAP_MS;st=null;if(!ok){suppressClickUntil=Date.now()+800;return;}
lpStopMobileTapEvent(e,true);navToRow(row);},{passive:false,capture:true});root.addEventListener("click",(e)=>{const name=nameTarget(e);if(!name)return;const row=rowFromName(name);if(!row)return;lpStopMobileTapEvent(e,true);const now=Date.now();if(now<suppressClickUntil||now-lastManualNavAt<900)return;navToRow(row);},{passive:false,capture:true});root.addEventListener("contextmenu",(e)=>{if(!nameTarget(e)&&!(e.target&&e.target.closest&&e.target.closest("#lp-mobile-sheet")))return;try{if(e&&typeof e.stopPropagation==="function")e.stopPropagation();}catch(_){}},{passive:true,capture:false});root.addEventListener("pointercancel",()=>{st=null;suppressClickUntil=Date.now()+500;},{passive:true,capture:true});}
function mountMobileSheet(panel,graph){if(window.MkPhone)return window.MkPhone.mountConnections(panel);const{backdrop,root}=ensureMobileSheetShell();const body=root.querySelector("[data-lp-ms-body]");const btnToggle=root.querySelector("[data-lp-ms-toggle]");const btnOpenMap=root.querySelector("[data-lp-ms-openmap]");const head=root.querySelector(".lp-msheet-head");lpInstallMobileSheetSelectionShield();lpInstallMobileSheetClickContainmentShield();for(const control of[btnOpenMap,btnToggle]){if(control&&!control.__lpWorldPreload){control.__lpWorldPreload=true;try{control.addEventListener('pointerdown',()=>{try{lpPreloadConceptMap();}catch(_){}},{once:true,passive:true});}catch(_){}}}
if(body){body.innerHTML="";body.appendChild(panel);lpBindMobileSectionSummaryTaps(panel);}
try{const curLoc=panel&&panel.dataset?(panel.dataset.lpCurrentLoc||currentRelPath()):currentRelPath();root.dataset.lpGpsTarget=lpGpsActiveTargetForPage(curLoc);}catch(_){}
if(root.dataset.lpMsBound!=="1"){root.dataset.lpMsBound="1";const lpConsumeBackdropEvent=(e)=>{try{if(e&&e.cancelable)e.preventDefault();if(e&&typeof e.stopPropagation==="function")e.stopPropagation();if(e&&typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();}catch(_){}};const lpCollapseFromBackdrop=(e)=>{lpConsumeBackdropEvent(e);try{lpSetMobileSheetExpanded(false);}catch(_){}};backdrop.addEventListener("pointerdown",lpConsumeBackdropEvent,{passive:false,capture:true});backdrop.addEventListener("pointerup",(e)=>{if(e&&e.target!==backdrop)return;lpCollapseFromBackdrop(e);},{passive:false,capture:true});backdrop.addEventListener("click",lpConsumeBackdropEvent,{passive:false,capture:true});backdrop.addEventListener("touchstart",lpConsumeBackdropEvent,{passive:false,capture:true});backdrop.addEventListener("touchend",(e)=>{if(e&&e.target!==backdrop)return;lpCollapseFromBackdrop(e);},{passive:false,capture:true});backdrop.addEventListener("touchcancel",lpConsumeBackdropEvent,{passive:false,capture:true});if(root.dataset.lpMsRootOutsideCloseBound!=="1"){root.dataset.lpMsRootOutsideCloseBound="1";const closeFromRootOutside=(e)=>{try{const t=e&&e.target;if(t&&t.closest&&t.closest("#lp-mobile-sheet .lp-msheet"))return;lpConsumeBackdropEvent(e);lpSetMobileSheetExpanded(false);}catch(_){}};root.addEventListener("pointerup",closeFromRootOutside,{passive:false,capture:true});root.addEventListener("click",closeFromRootOutside,{passive:false,capture:true});root.addEventListener("touchend",closeFromRootOutside,{passive:false,capture:true});}
lpBindMobileTapAction(btnToggle,"lpMsToggleTapBound",()=>{const open=root.classList.contains("lp-expanded")&&!root.classList.contains("lp-panel-closing");lpSetMobileSheetExpanded(!open);},{movePx:12,tapMs:760,allowReverse:true});lpBindMobileTapAction(btnOpenMap,"lpMsOpenMapTapBound",()=>{lpOpenConceptMap({tab:"near",opener:btnOpenMap});},{movePx:12,tapMs:760});}
let forceCollapsed=false;const currentSheetPage=normLoc(currentRelPath());try{const flag=sessionStorage.getItem(LP_MOBILE_SHEET_NAV_KEY)||"";if(flag&&normLoc(flag)===currentSheetPage){forceCollapsed=true;sessionStorage.removeItem(LP_MOBILE_SHEET_NAV_KEY);}}catch(_){}
if(!forceCollapsed){try{const lastMountedPage=lpGetMobileSheetLastPage();if(lastMountedPage&&lastMountedPage!==currentSheetPage)forceCollapsed=true;}catch(_){}}
if(forceCollapsed){lpSetMobileSheetExpandedImmediate(false);}else{lpSetMobileSheetExpandedImmediate(lpGetMobileSheetState()==="expanded");}
try{lpSetMobileSheetLastPage(currentSheetPage);}catch(_){}
bindMobileSheetLinkGestures();}
if(!window.__lpMobileSheetMotionSyncInstalled){window.__lpMobileSheetMotionSyncInstalled=true;window.addEventListener("mk:site-motion-change",lpSyncMobileSheetMotionPreference);window.addEventListener("mk:motionchange",lpSyncMobileSheetMotionPreference);}
function lpEmitPanelShellMounted(panel,loc){try{const rel=normLoc(loc||currentRelPath());if(!panel||panel.__lpShellMountedRel===rel)return;panel.__lpShellMountedRel=rel;window.__lpShellMountedRel=rel;window.dispatchEvent(new CustomEvent("lp:shell-mounted",{detail:{relPath:window.__lpShellMountedRel,panelId:panel&&panel.id||""}}));}catch(_){}}
function lpEmitPanelReady(panel,loc){try{window.__lpPanelReadyRel=normLoc(loc||currentRelPath());window.dispatchEvent(new CustomEvent("lp:panel-ready",{detail:{relPath:window.__lpPanelReadyRel,panelId:panel&&panel.id||""}}));}catch(_){}}
function lpMarkPanelReady(panel,loc){if(!panel)return;try{delete panel.dataset.lpShell;}catch(_){try{panel.removeAttribute("data-lp-shell");}catch(__){}}
try{delete panel.dataset.lpEarlyShell;}catch(_){try{panel.removeAttribute("data-lp-early-shell");}catch(__){}}
try{panel.removeAttribute("aria-busy");}catch(_){}
try{panel.classList.remove("lp-pending");}catch(_){}
try{lpSyncDesktopPanelShiftNow();}catch(_){}
lpEmitPanelReady(panel,loc);}
function mountPanelShell(currentLoc){const loc=normLoc(currentLoc||currentRelPath());if(!loc||!isConceptPage(loc))return null;try{injectStylesOnce();}catch(_){}
try{ensureGpsStylesOnce();}catch(_){}
const existing=document.getElementById("lp-side-panel");if(existing){const existingLoc=normLoc(existing.dataset&&existing.dataset.lpCurrentLoc);if(existingLoc===loc){lpEmitPanelShellMounted(existing,loc);return existing;}}
const host=ensurePanelHost();if(!host)return null;const prevUiState=existing?lpSnapshotPanelUiState(existing):null;const panel=existing||document.createElement("div");panel.id="lp-side-panel";panel.className="lp-pending";panel.dataset.lpCurrentLoc=loc;panel.dataset.lpShell="1";panel.innerHTML=`
      <div class="lp-head">
        <div class="lp-title">Concept connections</div>
      </div>
      ${window.MkConceptConnections && window.MkConceptConnections.mapEntryHtml ? window.MkConceptConnections.mapEntryHtml(true) : ""}
      <details class="lp-acc lp-forward lp-deps" open>
        <summary class="lp-sum" aria-label="Toggle Dependents section">
          <span class="lp-sum-left">Dependents</span>
          <span class="lp-sum-right"><span class="lp-sum-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="m6 9 6 6 6-6"/></svg></span></span>
        </summary>
        <div class="lp-body"><div class="lp-empty">Loading...</div></div>
      </details>
      <details class="lp-acc lp-pres" open>
        <summary class="lp-sum" aria-label="Toggle Prerequisites section">
          <span class="lp-sum-left">Prerequisites</span>
          <span class="lp-sum-right"><span class="lp-sum-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="m6 9 6 6 6-6"/></svg></span></span>
        </summary>
        <div class="lp-body"><div class="lp-empty">Loading...</div></div>
      </details>
      <details class="lp-acc lp-rel" open>
        <summary class="lp-sum" aria-label="Toggle Related concepts section">
          <span class="lp-sum-left">Related concepts</span>
          <span class="lp-sum-right"><span class="lp-sum-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="m6 9 6 6 6-6"/></svg></span></span>
        </summary>
        <div class="lp-body"><div class="lp-empty">Loading...</div></div>
      </details>
    `;if(lpIsMobileSheet()){const article=document.querySelector("article.md-content__inner")||document.querySelector(".md-content__inner");const mountHost=(article&&article.parentElement)?article.parentElement:(document.querySelector("main.md-main")||document.body);if(panel.parentElement!==mountHost)mountHost.appendChild(panel);}else if(isSecondaryHost(host)){if(panel.parentElement!==host)host.insertAdjacentElement("afterbegin",panel);}else{const article=document.querySelector("article.md-content__inner")||document.querySelector(".md-content__inner");const mountHost=(article&&article.parentElement)?article.parentElement:(document.querySelector("main.md-main")||document.body);if(panel.parentElement!==mountHost)mountHost.appendChild(panel);}
try{lpEnsurePanelSectionChevrons(panel);}catch(_){}
try{lpRestorePanelUiState(panel,prevUiState);}catch(_){}
try{lpSyncDesktopPanelShiftNow();}catch(_){}
lpEmitPanelShellMounted(panel,loc);return panel;}
function mountPanel(graph){const host=ensurePanelHost();if(!host)return null;const old=document.getElementById("lp-side-panel");const currentLoc=normLoc(currentRelPath());if(!currentLoc||!isConceptPage(currentLoc))return null;const panelTitleHtml=window.MkConceptConnections.titleHtmlMap();try{panelTitleHtml.forEach((html,loc)=>{__lpSetTitleHtmlCache(graph,loc,html,false);});}catch(_){}
const panelTitleFor=window.MkConceptConnections.createTitleResolver(window.MkConceptConnections.readBootstrap(currentLoc),loc=>nodeTitle(graph,loc));const panelRenderEngine=lpPanelEngine({titleDisplay:(graphRef,loc,text)=>panelTitleHtml.has(normLoc(loc))?{text,html:panelTitleHtml.get(normLoc(loc))}:lpNodeTitleDisplay(graphRef,loc,text)});const panelBuildList=items=>panelRenderEngine.buildList(items,graph,panelTitleFor);const depsAll=rankDependents(graph,currentLoc,panelTitleFor);const forward=window.MkConceptConnections.stableOrder(currentLoc,"deps",depsAll.filter((x)=>x.m!==3)).slice(0,6);const prereqsAll=suggestBackfill(graph,currentLoc,99,panelTitleFor);const filterOutUsed=items=>window.MkConceptConnections.filterRelated(items,forward,prereqsAll,currentLoc,panelTitleFor);let relatedItemsFromBodyRaw=extractConceptLinksFromLiveSection(/^related concepts$/i);if(!relatedItemsFromBodyRaw.length)relatedItemsFromBodyRaw=extractConceptLinksFromLiveSection(/^related$/i);try{(relatedItemsFromBodyRaw||[]).forEach((it)=>{if(!it||!it.loc)return;if(it.title)__lpSetTitleCache(graph,it.loc,it.title,false);if(it.titleHtml)__lpSetTitleHtmlCache(graph,it.loc,it.titleHtml,false);});}catch(_){}
try{const arr=(relatedItemsFromBodyRaw||[]).map((x)=>(x&&x.loc)?normLoc(x.loc):"").filter((loc2)=>loc2&&lpCanonKey(loc2)!==lpCanonKey(currentLoc));__lpSetRelatedCache(graph,currentLoc,arr);}catch(_){}
const related=getRelated(graph,currentLoc);const relatedBodyByCanon=new Map();try{(relatedItemsFromBodyRaw||[]).forEach((x)=>{if(!x||!x.loc)return;const k=lpCanonKey(x.loc);if(!k||relatedBodyByCanon.has(k))return;relatedBodyByCanon.set(k,x);});}catch(_){}
const relatedMerged=filterOutUsed(uniq([...((relatedItemsFromBodyRaw||[]).map((x)=>x&&x.loc).filter(Boolean)),...(related||[])]).map((loc)=>{const bodyItem=relatedBodyByCanon.get(lpCanonKey(loc))||null;return{loc,title:(bodyItem&&bodyItem.title)||panelTitleFor(loc),titleHtml:(bodyItem&&bodyItem.titleHtml)||""};}));try{const sidebarSeedLocs=uniq([currentLoc,...((forward||[]).map((x)=>x&&x.loc).filter(Boolean)),...((prereqsAll||[]).map((x)=>x&&x.loc).filter(Boolean)),...((relatedItemsFromBodyRaw||[]).map((x)=>x&&x.loc).filter(Boolean)),...(related||[])]);__mkRunIdle(()=>{try{__lpPrefetchRelatedForLocs(graph,sidebarSeedLocs,null,20);}catch(_){}},1200);}catch(_){}
const nextPanelHtml=window.MkConceptConnections.renderPanel({forward,prereqsAll,related:relatedMerged},panelBuildList,lpFogEnabled());if(old&&old.__lpDrawn===currentLoc+"\n"+nextPanelHtml&&old.parentElement===host&&isSecondaryHost(host)&&!lpIsMobileSheet())return old;const prevUiState=old?lpSnapshotPanelUiState(old):null;const panel=old||document.createElement("div");panel.id="lp-side-panel";panel.className="lp-pending";panel.dataset.lpCurrentLoc=currentLoc;panel.__lpDrawn=currentLoc+"\n"+nextPanelHtml;if(!window.MkConceptConnections.reuseEarlyPanel(panel,{forward,prereqsAll,related:relatedMerged})){panel.innerHTML=nextPanelHtml;}
delete panel.dataset.lpEarlyShell;delete panel.dataset.lpShell;try{lpEnsurePanelSectionChevrons(panel);}catch(_){}
try{lpRestorePanelUiState(panel,prevUiState);}catch(_){}
try{lpBindMobileSectionSummaryTaps(panel);}catch(_){}
if(old&&lpIsMobileSheet()){mountMobileSheet(panel,graph);}else if(old){if(isSecondaryHost(host)){if(panel.parentElement!==host)host.insertAdjacentElement("afterbegin",panel);}else{const article=document.querySelector("article.md-content__inner")||document.querySelector(".md-content__inner");const mountHost=(article&&article.parentElement)?article.parentElement:(document.querySelector("main.md-main")||document.body);if(panel.parentElement!==mountHost)mountHost.appendChild(panel);}
try{lpBindMobileSectionSummaryTaps(panel);}catch(_){}}else if(lpIsMobileSheet()){mountMobileSheet(panel,graph);}else if(isSecondaryHost(host)){host.insertAdjacentElement("afterbegin",panel);}else{const article=document.querySelector("article.md-content__inner")||document.querySelector(".md-content__inner");const mountHost=(article&&article.parentElement)?article.parentElement:(document.querySelector("main.md-main")||document.body);mountHost.appendChild(panel);}
const mapBtn=panel.querySelector('[data-lp-open-map]');if(mapBtn){lpBindTap(mapBtn,()=>lpOpenConceptMap({tab:"near",opener:mapBtn}));const preloadWorld=()=>{try{lpPreloadConceptMap();}catch(_){}};try{for(const control of[mapBtn,...panel.querySelectorAll('[data-lp-open-route-map]')]){for(const type of['pointerenter','pointerdown'])control.addEventListener(type,preloadWorld,{once:true,passive:true});control.addEventListener('focus',preloadWorld,{once:true});}}catch(_){}}
const gpsBtn=panel.querySelector('[data-lp-open-gps]');hideRedundantBodySections();return panel;}
function lpH1RouteStopHtml(graph,loc,idx,opts){const options=opts&&typeof opts==='object'?opts:{};const title=cleanTitle(nodeTitle(graph,loc)||loc||'');const classes=['lp-h1-route-stop'];if(options.kind)classes.push(`is-${options.kind}`);if(options.isCurrent)classes.push('is-current');if(options.isStart)classes.push('is-start');if(options.isEnd)classes.push('is-end');const href=toAbsoluteUrl(loc);const total=Number(options.total)||0;const stepText=total?`Step ${Number(idx) + 1} of ${total}`:'';const aria=options.isCurrent?`Current step${stepText ? ' (' + stepText + ')' : ''}: ${title}`:`${options.kind === 'start' ? 'Start' : (options.kind === 'end' ? 'Target' : (stepText || 'Route step'))}: ${title}`;const tip=`${stepText ? stepText + ': ' : ''}${title}`;const inner=options.isCurrent?`<span class="lp-h1-route-marker" aria-hidden="true">${lpH1RouteMarkerSvg()}</span>`:'<span class="lp-h1-route-dotcore" aria-hidden="true"></span>';const number=!options.isCurrent&&total?`<span class="lp-h1-route-num" aria-hidden="true">${Number(idx) + 1}</span>`:'';return`<a href="${href}" data-lp-loc="${escapeHtml(normLoc(loc))}" data-lp-h1-route-jump="${escapeHtml(String(idx))}" class="${classes.join(' ')}" aria-label="${escapeHtml(aria)}" title="${escapeHtml(tip)}">${inner}${number}<span class="lp-sr-only">${escapeHtml(title)}</span></a>`;}
function lpH1RouteTitleHtml(graph,loc,className){const display=lpNodeTitleDisplay(graph,loc,nodeTitle(graph,loc));const titleText=cleanTitle(display.text||nodeTitle(graph,loc)||loc||'');const raw=String(display.html||'').trim();const rendered=/<(?:mjx-container|math)\b|class=["\'][^"\']*katex/i.test(raw);const pending=raw?(!rendered&&lpHasMathMarkup(raw)):lpHasMathMarkup(titleText);const attrs=pending?` data-lp-pending-math="1" data-lp-raw-title="${escapeHtml(titleText)}"`:'';return`<span class="${escapeHtml(className)}${pending ? ' lp-math-pending' : ''}"${attrs}>${raw || escapeHtml(titleText)}</span>`;}
function lpH1RouteTargetHtml(graph,loc,idx,opts){const options=opts&&typeof opts==='object'?opts:{};const display=lpNodeTitleDisplay(graph,loc,nodeTitle(graph,loc));const titleText=cleanTitle(display.text||nodeTitle(graph,loc)||loc||'');const href=toAbsoluteUrl(loc);const aria=options.isCurrent?`Current target: ${titleText}`:`Target: ${titleText}`;if(options.mobileIconOnly){const classes=['lp-h1-route-target','lp-h1-route-target--icon'];if(options.isCurrent)classes.push('is-current');if(options.isEnd)classes.push('is-end');return`<a href="${href}" data-lp-loc="${escapeHtml(normLoc(loc))}" data-lp-h1-route-jump="${escapeHtml(String(idx))}" class="${classes.join(' ')}" aria-label="${escapeHtml(aria)}"><span class="lp-h1-route-target-icon" aria-hidden="true">${lpH1RouteTargetPinSvg()}</span><span class="lp-sr-only">${escapeHtml(titleText)}</span></a>`;}
const titleHtmlRaw=String(display.html||'').trim();const titleHtmlHasRenderedMath=/<(?:mjx-container|math)\b|class=["\'][^"\']*katex/i.test(titleHtmlRaw);const titleNeedsTypeset=titleHtmlRaw?(!titleHtmlHasRenderedMath&&lpHasMathMarkup(titleHtmlRaw)):lpHasMathMarkup(titleText);const titleHtml=titleHtmlRaw||escapeHtml(titleText);const textClass=`lp-h1-route-target-text${titleNeedsTypeset ? ' lp-math-pending' : ''}`;const textAttrs=titleNeedsTypeset?` data-lp-pending-math="1" data-lp-raw-title="${escapeHtml(titleText)}"`:'';const classes=['lp-h1-route-target'];if(options.isCurrent)classes.push('is-current');if(options.isEnd)classes.push('is-end');const pinHtml=options.isEnd?`<span class="lp-h1-route-target-pin" aria-hidden="true">${lpH1RouteTargetPinSvg()}</span>`:'';return`<a href="${href}" data-lp-loc="${escapeHtml(normLoc(loc))}" data-lp-h1-route-jump="${escapeHtml(String(idx))}" class="${classes.join(' ')}" aria-label="${escapeHtml(aria)}">${pinHtml}<span class="${textClass}"${textAttrs}>${titleHtml}</span></a>`;}
function lpTypesetPendingH1RouteMath(graph,root){const host=root&&root.querySelectorAll?root:null;if(!host)return Promise.resolve();const pending=Array.from(host.querySelectorAll('[data-lp-pending-math="1"]'));if(!pending.length)return Promise.resolve();pending.forEach((el)=>{try{lpSetPendingRouteTargetTitle(el,el.getAttribute('data-lp-raw-title')||el.textContent||'');}catch(_){}});return typesetMathSafe(pending).catch(()=>{}).then(()=>{pending.forEach((el)=>{try{el.classList.remove('lp-math-pending');el.removeAttribute('data-lp-pending-math');const anchor=el.closest&&el.closest('[data-lp-loc]');const loc=anchor&&anchor.dataset?normLoc(anchor.dataset.lpLoc||''):'';const html=String(el.innerHTML||'').trim();if(loc&&html)__lpSetTitleHtmlCache(graph,loc,html,true);}catch(_){}});});}
function lpH1RouteDotsHtml(graph,path,fromIndex,toIndexExclusive){const start=Math.max(0,Number(fromIndex)||0);const end=Math.max(start,Number(toIndexExclusive)||0);const items=[];for(let idx=start;idx<end;idx+=1){const loc=normLoc(path[idx]);if(!loc)continue;items.push(lpH1RouteStopHtml(graph,loc,idx,{kind:'mid',total:path.length}));}
if(!items.length)return'';return`<span class="lp-h1-route-dots">${items.join('')}</span>`;}
function lpRandomRouteHref(){try{const url=new URL('random.html',getSiteRootUrl());url.searchParams.set('mode','route');return url.toString();}catch(_){return'random.html?mode=route';}}
function lpRenderH1RouteBar(graph,currentLoc){const cur=normLoc(currentLoc||currentRelPath());const state=lpGpsSyncRouteStateForPage(cur);if(!state||!Array.isArray(state.path)||!state.path.length)return'';const idx=lpGpsRouteIndexForLoc(state,cur);if(idx<0)return'';const path=state.path.slice();const last=path.length-1;const isMobile=!!(window.matchMedia&&window.matchMedia('(max-width: 768px)').matches);const isRandom=state.origin==='random';const routeName=isRandom?'Random route':'Guided study';const pieces=isMobile?[]:[`<span class="lp-h1-route-label">${routeName}</span>`];const countText=path.length>1?`Step ${idx + 1} of ${path.length}`:routeName;const goalHtml=isMobile&&idx+1<last?`<span class="lp-h1-route-goal">Goal: ${lpH1RouteTitleHtml(graph, normLoc(path[last]), 'lp-h1-route-goal-text')}</span>`:'';let actionHtml='';if(idx<last){const nextLoc=normLoc(path[idx+1]);actionHtml=`<a class="lp-h1-route-next" href="${toAbsoluteUrl(nextLoc)}" data-lp-loc="${escapeHtml(nextLoc)}" data-lp-h1-route-jump="${escapeHtml(String(idx + 1))}"><span class="lp-h1-route-next-label">${idx + 1 === last ? 'Goal' : 'Next'}:</span> ${lpH1RouteTitleHtml(graph, nextLoc, 'lp-h1-route-next-text')}<span class="lp-h1-route-next-arrow" aria-hidden="true">→</span></a>`;}else if(last>0&&isRandom){actionHtml=`<span class="lp-h1-route-done">Goal reached.</span><a class="lp-h1-route-next" href="${escapeHtml(lpRandomRouteHref())}" data-lp-random-route-again="1">New random route<span class="lp-h1-route-next-arrow" aria-hidden="true">→</span></a>`;}else if(last>0){actionHtml='<span class="lp-h1-route-done">Goal reached.</span>';}
const mapHtml=last>0?`<button type="button" class="lp-h1-route-map" data-lp-h1-route-map="1" aria-label="Show this route on the map" title="Show this route on the map"><span class="lp-h1-route-map-icon" aria-hidden="true">${lpMapButtonSvg()}</span><span>Map</span></button>`:'';const countHtml=`<div class="lp-h1-route-meta"><span class="lp-h1-route-count">${countText}</span>${goalHtml}${actionHtml}${mapHtml}</div>`;const pushPiece=(html,withArrow=true)=>{const s=String(html||'').trim();if(!s)return;if(withArrow&&pieces.length)pieces.push('<span class="lp-h1-route-arrow" aria-hidden="true">→</span>');pieces.push(s);};if(idx===0){pushPiece(lpH1RouteStopHtml(graph,normLoc(path[0]),0,{kind:'start',isStart:true,isCurrent:true,total:path.length}),false);pushPiece(lpH1RouteDotsHtml(graph,path,1,last));if(last>0)pushPiece(lpH1RouteTargetHtml(graph,normLoc(path[last]),last,{isEnd:true,mobileIconOnly:isMobile}));}else if(idx===last){pushPiece(lpH1RouteStopHtml(graph,normLoc(path[0]),0,{kind:'start',isStart:true,total:path.length}),false);pushPiece(lpH1RouteDotsHtml(graph,path,1,last));pushPiece(lpH1RouteTargetHtml(graph,normLoc(path[last]),last,{isEnd:true,isCurrent:true,mobileIconOnly:isMobile}));}else{pushPiece(lpH1RouteStopHtml(graph,normLoc(path[0]),0,{kind:'start',isStart:true,total:path.length}),false);pushPiece(lpH1RouteDotsHtml(graph,path,1,idx));pushPiece(lpH1RouteStopHtml(graph,normLoc(path[idx]),idx,{kind:'current',isCurrent:true,total:path.length}));pushPiece(lpH1RouteDotsHtml(graph,path,idx+1,last));pushPiece(lpH1RouteTargetHtml(graph,normLoc(path[last]),last,{isEnd:true,mobileIconOnly:isMobile}));}
return`
      <div class="lp-h1-routebar" data-lp-h1-routebar="1" aria-label="${routeName} progress">
        <div class="lp-h1-route-track">${pieces.join('')}</div>
        ${countHtml}
      </div>
    `;}
function lpH1StudyStartDistanceMap(graph,targetLoc,mode,maxDepth){const forward=lpRouteMapFollowsForward(lpRouteMapMode(mode));const target=normLoc(targetLoc||currentRelPath());const depthLimit=Math.max(1,Number(maxDepth)||LP_ROUTE_MAP_MAX_DISTANCE);const dist=new Map();if(!graph||!target||!isConceptPage(target))return dist;const q=[target];dist.set(target,0);for(let qi=0;qi<q.length;qi+=1){const cur=q[qi];const d=Number(dist.get(cur)||0);if(d>=depthLimit)continue;const nextLocs=forward?getDependents(graph,cur):getPrereqs(graph,cur);for(const raw of nextLocs){const next=normLoc(raw);if(!next||!isConceptPage(next))continue;const nd=d+1;if(nd>depthLimit)continue;if(!dist.has(next)||nd<Number(dist.get(next)||0)){dist.set(next,nd);q.push(next);}}}
return dist;}
function lpH1StudyStartPath(graph,startLoc,targetLoc,distMap,parentOf,mode){const forward=lpRouteMapFollowsForward(lpRouteMapMode(mode));const start=normLoc(startLoc||"");const target=normLoc(targetLoc||currentRelPath());const dist=distMap instanceof Map?distMap:lpH1StudyStartDistanceMap(graph,target,mode);const parentMap=parentOf instanceof Map?parentOf:null;if(!start||!target||!dist.has(start))return[];if(lpCanonKey(start)===lpCanonKey(target))return[target];const towardRoot=[];const seen=new Set();let cur=start;let guard=0;if(parentMap&&parentMap.size){while(cur&&!seen.has(lpCanonKey(cur))&&guard<512){guard+=1;towardRoot.push(cur);seen.add(lpCanonKey(cur));if(lpCanonKey(cur)===lpCanonKey(target))break;const next=normLoc(parentMap.get(cur)||"");if(!next)break;cur=next;}
if(!towardRoot.length||lpCanonKey(towardRoot[towardRoot.length-1]||"")!==lpCanonKey(target)){towardRoot.push(target);}}else{cur=start;guard=0;while(cur&&!seen.has(lpCanonKey(cur))&&guard<512){guard+=1;towardRoot.push(cur);seen.add(lpCanonKey(cur));if(lpCanonKey(cur)===lpCanonKey(target))break;const curDist=Number(dist.get(cur));if(!Number.isFinite(curDist)||curDist<=0)break;const options=uniq(forward?getPrereqs(graph,cur):getDependents(graph,cur)).map(normLoc).filter(Boolean).filter((next)=>dist.has(next)&&Number(dist.get(next))===curDist-1).filter((next)=>!seen.has(lpCanonKey(next))).sort((a,b)=>{const ta=cleanTitle(nodeTitle(graph,a)||a||"");const tb=cleanTitle(nodeTitle(graph,b)||b||"");return ta.localeCompare(tb,undefined,{sensitivity:"base"});});if(!options.length)break;cur=options[0]||"";}
if(!towardRoot.length||lpCanonKey(towardRoot[towardRoot.length-1]||"")!==lpCanonKey(target)){towardRoot.push(target);}}
const normalized=lpGpsNormalizeRoutePath(towardRoot);if(!normalized.length)return[];return forward?normalized.slice().reverse():normalized;}
function lpBindH1Tools(root,graph){if(!root)return;root.querySelectorAll('[data-lp-h1-route-map]').forEach((btn)=>{if(btn.dataset.lpBound)return;btn.dataset.lpBound='1';lpBindTap(btn,()=>{const state=lpGpsReadRouteState();const activeGraph=graph||window.__lpLearningPathGraph;if(!state){mountH1RouteBar(activeGraph);return lpOpenConceptMap({tab:'pre',loc:currentRelPath()});}
if(!activeGraph)return;lpOpenConceptMap({tab:"pre",loc:state.target,route:{path:state.path.slice()},opener:btn}).then(opened=>{if(opened)lpRecordXpActivity("map_open",{source:"h1-route-bar-map",eventName:"data-lp-h1-route-map"});});});});root.querySelectorAll('[data-lp-h1-route-jump]').forEach((btn)=>{if(btn.dataset.lpBound)return;btn.dataset.lpBound='1';lpBindTap(btn,()=>{if(!lpGpsReadRouteState())return lpNavigate(btn.href,btn.dataset.lpLoc);lpGpsNavigateActiveRouteTo(Number(btn.getAttribute('data-lp-h1-route-jump')||0));});});}
function mountH1RouteBar(graph){const inner=document.querySelector('article.md-content__inner');const h1=inner?inner.querySelector('h1'):null;if(!inner||!h1)return null;const existing=inner.querySelector('.lp-h1-routebar');const html=lpRenderH1RouteBar(graph,currentRelPath());if(!html){if(existing)existing.remove();return null;}
let bar=existing;if(!bar){const wrap=document.createElement('div');wrap.innerHTML=html.trim();bar=wrap.firstElementChild;h1.insertAdjacentElement('afterend',bar);}else{const wrap=document.createElement('div');wrap.innerHTML=html.trim();const next=wrap.firstElementChild;existing.replaceWith(next);bar=next;}
lpPlaceH1RouteBar(inner,h1,bar);lpBindH1Tools(bar,graph);try{bar.__lpTypesetPromise=lpTypesetPendingH1RouteMath(graph,bar).catch(()=>{});}catch(_){try{bar.__lpTypesetPromise=Promise.resolve();}catch(_){}}
return bar;}
function mountH1Tools(graph){const inner=document.querySelector("article.md-content__inner");const h1=inner?inner.querySelector("h1"):null;if(!inner||!h1)return null;lpBindH1Tools(h1,graph);return h1;}
function mountTopWhyLine(){const inner=document.querySelector("article.md-content__inner");if(!inner)return null;const existing=inner.querySelector('.lp-top-why');if(existing)existing.remove();return null;}
function __lpIsMobileUi(){try{return!!(window.matchMedia&&(window.matchMedia("(pointer: coarse)").matches||window.matchMedia("(max-width: 768px)").matches));}catch(_){return false;}}
function __lpReleaseStaleSearchUiIfSafe(){try{if(!__lpIsMobileUi())return;if(!isConceptPage(currentRelPath()))return;const html=document.documentElement;const body=document.body;const searchActive=(html&&html.classList&&html.classList.contains("md-search--active"))||(body&&body.classList&&body.classList.contains("md-search--active"))||(document.querySelector('input.md-toggle[data-md-toggle="search"]')?.checked===true);if(searchActive)return;document.querySelectorAll("[data-md-scrollfix]").forEach((el)=>{try{el.removeAttribute("data-md-scrollfix");}catch(_){}});try{html&&html.classList&&html.classList.remove("md-search--active");}catch(_){}
try{body&&body.classList&&body.classList.remove("md-search--active");}catch(_){}
const clearLock=(el)=>{if(!el||!el.style)return;el.style.overflow="";el.style.position="";el.style.top="";el.style.left="";el.style.right="";el.style.height="";el.style.width="";el.style.touchAction="";};clearLock(html);clearLock(body);const ov=document.querySelector(".md-search__overlay");if(ov&&ov.style){ov.style.display="";ov.style.pointerEvents="";}
const shell=document.querySelector(".md-search");if(shell&&shell.style)shell.style.pointerEvents="";}catch(_){}}
const __LP_COURSE_LINKS_ATTR="data-lp-course-lecture-linked";function __lpPruneCourseLectureLines(){try{document.querySelectorAll(".lp-course-lecture").forEach((el)=>{try{el.remove();}catch(_){}});}catch(_){}}
function __lpClearCourseLectureMarker(inner){try{if(!inner)return;inner.removeAttribute(__LP_COURSE_LINKS_ATTR);}catch(_){}}
function __lpSetCourseLectureMarker(inner,courseToken,lectureToken){try{if(!inner)return;const course=String(courseToken||"").trim().toLowerCase();const lecture=String(lectureToken||"").trim().toLowerCase();if(!course||!lecture){__lpClearCourseLectureMarker(inner);return;}
inner.setAttribute(__LP_COURSE_LINKS_ATTR,`${course}||${lecture}`);}catch(_){}}
function __lpGetCourseLectureMarker(inner){try{return inner?String(inner.getAttribute(__LP_COURSE_LINKS_ATTR)||""):"";}catch(_){return"";}}
function __lpFindLiveSectionNodes(headingRegex){try{const inner=document.querySelector("article.md-content__inner");if(!inner)return null;const heads=Array.from(inner.querySelectorAll("h2, h3"));const h=heads.find((x)=>headingRegex.test(normHeadingText(x.textContent||"")));if(!h)return null;const nodes=[];let n=h.nextElementSibling;while(n){const tag=(n.tagName||"").toLowerCase();if(tag==="h2"||tag==="h3")break;if(n.matches&&n.matches('.md-source-file, .md-source-file__fact, .md-content__button, .md-content__button + *, .md-content__inner > footer'))break;nodes.push(n);n=n.nextElementSibling;}
return{inner,heading:h,nodes};}catch(_){return null;}}
function __lpUnwrapSourceCourseLectureLinks(root){try{const scope=root&&root.querySelectorAll?root:document;scope.querySelectorAll('a[data-lp-course-link-origin="sources"]').forEach((a)=>{const parent=a.parentNode;if(!parent)return;while(a.firstChild)parent.insertBefore(a.firstChild,a);a.remove();});}catch(_){}}
function __lpBuildSourceFindLink(token,kind,text){const a=document.createElement('a');a.textContent=String(text||'');try{a.setAttribute('data-lp-find-kind',String(kind||''));}catch(_){}
try{a.setAttribute('data-lp-course-link-origin','sources');}catch(_){}
__lpBindFindLink(a,token);return a;}
function __lpWrapElementContentsWithSourceLink(el,token,kind,targetText){try{if(!el||!el.parentNode)return null;if(el.closest&&el.closest('a[href]'))return null;if(el.querySelector&&el.querySelector('a[href], button, input, select, textarea'))return null;const text=cleanTitle(el.textContent||'');const want=cleanTitle(targetText||'');if(!text||!want||text!==want)return null;const a=__lpBuildSourceFindLink(token,kind,el.textContent||targetText||'');while(el.firstChild)a.appendChild(el.firstChild);el.appendChild(a);return a;}catch(_){return null;}}
function __lpFindExactElementInSection(sectionNodes,targetText){const want=cleanTitle(targetText||'');if(!want)return null;const pool=[];for(const node of(sectionNodes||[])){if(!node||node.nodeType!==1)continue;pool.push(node);try{pool.push(...Array.from(node.querySelectorAll('*')).reverse());}catch(_){}}
for(const el of pool){try{if(!el||!el.parentNode)continue;if(el.closest&&el.closest('a[href]'))continue;if(el.querySelector&&el.querySelector('a[href], button, input, select, textarea'))continue;const tag=String(el.tagName||'').toLowerCase();if(!/^(li|p|span|div|td|th|dd|dt|code|strong|em|small|b|i)$/.test(tag))continue;const text=cleanTitle(el.textContent||'');if(text===want)return el;}catch(_){}}
return null;}
function __lpWrapTextNodeMatch(textNode,targetText,token,kind){try{if(!textNode||textNode.nodeType!==3)return null;const raw=String(textNode.nodeValue||'');if(!raw)return null;const want=String(targetText||'');if(!want)return null;const lowerRaw=raw.toLowerCase();const lowerWant=want.toLowerCase();const idx=lowerRaw.indexOf(lowerWant);if(idx<0)return null;const matchText=raw.slice(idx,idx+want.length);const parent=textNode.parentNode;if(!parent)return null;const before=idx>0?textNode.splitText(idx):textNode;const after=before.splitText(want.length);const a=__lpBuildSourceFindLink(token,kind,matchText);a.textContent=matchText;parent.replaceChild(a,before);return a||after;}catch(_){return null;}}
function __lpLinkifyTextInSection(sectionNodes,targetText,token,kind){const exactEl=__lpFindExactElementInSection(sectionNodes,targetText);if(exactEl)return __lpWrapElementContentsWithSourceLink(exactEl,token,kind,targetText);for(const root of(sectionNodes||[])){if(!root||!root.ownerDocument)continue;try{const walker=root.ownerDocument.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){try{const parent=node&&node.parentElement;if(!parent)return NodeFilter.FILTER_REJECT;if(parent.closest&&parent.closest('a[href], script, style, textarea, button, input, select'))return NodeFilter.FILTER_REJECT;const value=String(node.nodeValue||'');if(!value||!value.trim())return NodeFilter.FILTER_REJECT;return value.toLowerCase().includes(String(targetText||'').toLowerCase())?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;}catch(_){return NodeFilter.FILTER_SKIP;}}});let node;while((node=walker.nextNode())){const linked=__lpWrapTextNodeMatch(node,targetText,token,kind);if(linked)return linked;}}catch(_){}}
return null;}
const __LP_FIND_KEY_V2="find_pending_token_v2";const __LP_FIND_KEY_V1="find_pending_token_v1";const __LP_FIND_RUN_LOCK="__find_autoflow_ran_v2__";const __LP_FIND_SCROLL_KEY="lp_find_scroll_to_results_v1";let __lpSearchIndexPromise=null;function __lpCanonPath(p){const s=String(p||"").split("#")[0].replace(/^\/+/g,"");const s2=s.replace(/index\.html?$/i,"").replace(/\/+$|\s+$/g,"");return s2;}
function __lpAsStringList(x){if(!x)return[];if(Array.isArray(x))return x.map(String).filter(Boolean);if(typeof x==="string")return[x];return[];}
function __lpGetTagsFromDoc(d){const out=[];out.push(...__lpAsStringList(d&&d.tags));out.push(...__lpAsStringList(d&&d.tag));out.push(...__lpAsStringList(d&&d.meta&&d.meta.tags));out.push(...__lpAsStringList(d&&d.meta&&d.meta.tag));out.push(...__lpAsStringList(d&&d.meta&&d.meta["tags"]));return out.map((s)=>String(s).trim()).filter(Boolean);}
function __lpCourseLabelFromRelPath(path){const p=String(path||"").replace(/^\/+/,"");const segs=p.split("/").filter(Boolean);if(segs.length<2)return"";let courseSeg=segs[1]||"";courseSeg=courseSeg.replace(/^\d+[a-z]-/i,"");courseSeg=courseSeg.replace(/-/g," ").trim();const parts=courseSeg.split(/\s+/).filter(Boolean);if(parts.length>=3&&/^Math$/i.test(parts[0])&&/^[IVX]+$/i.test(parts[1])){return`${parts[0]} ${parts[1]}: ${parts.slice(2).join(" ")}`;}
return courseSeg;}
function __lpRomanToInt(raw){const s=String(raw||"").toUpperCase().trim();if(!s)return 0;const vals={I:1,V:5,X:10,L:50};let total=0;let prev=0;for(let i=s.length-1;i>=0;i-=1){const v=vals[s[i]]||0;if(!v)return 0;if(v<prev)total-=v;else{total+=v;prev=v;}}
return total;}
function __lpCourseTokenFromRelPath(path){try{const p=String(path||"").replace(/^\/+/,"");const segs=p.split("/").filter(Boolean);if(segs.length<2)return"";let courseSeg=String(segs[1]||"").replace(/^\d+[a-z]-/i,"");if(/^OR-Modell?ing$/i.test(courseSeg))return"orm";const words=courseSeg.split(/[-_\s]+/).map((x)=>String(x||"").trim()).filter(Boolean);if(!words.length)return"";if(/^math$/i.test(words[0]||"")&&words[1]&&/^[IVXL]+$/i.test(words[1])){const n=__lpRomanToInt(words[1]);const rest=words.slice(2).filter((w)=>!/^(for|and|of|the|to|in|eor)$/i.test(w));const suffix=rest.map((w)=>w.charAt(0).toLowerCase()).join("");return n&&suffix?`m${n}${suffix}`:"";}
const meaningful=words.filter((w)=>!/^(for|and|of|the|to|in|eor)$/i.test(w));return meaningful.map((w)=>w.charAt(0).toLowerCase()).join("").slice(0,12);}catch(_){return"";}}
function __lpLectureInfoFromSection(section){try{const nodes=section&&Array.isArray(section.nodes)?section.nodes:[];const text=nodes.map((n)=>String((n&&n.textContent)||"")).join(" ");const m=text.match(/\b(week|lecture)\s*0*(\d{1,3})\b/i);if(!m)return null;const kind=String(m[1]||"").toLowerCase()==="week"?"week":"lecture";const num=parseInt(m[2],10)||0;return num?{kind,num}:null;}catch(_){return null;}}
async function __lpLoadSearchIndexOnce(){if(__lpSearchIndexPromise)return __lpSearchIndexPromise;const request=(async()=>{const root=getSiteRootUrl();const held=typeof window.__mkSearchIndexDemand==="function"&&!window.__mkSearchIndexRelease;const url=new URL(held?"assets/search-pages.json":"search/search_index.json",root).toString();const shared=__mkFetchJsonShared(url);const j=await shared;if(!j||!Array.isArray(j.docs)){for(const name of["__mkSharedJsonPromiseMap","__mkMaterialSearchIndexPromises"]){const cache=window[name];if(cache&&cache[url]===shared)delete cache[url];}
throw new Error("Invalid search index");}
return j.docs;})();const pending=request.catch(()=>{if(__lpSearchIndexPromise===pending)__lpSearchIndexPromise=null;return[];});__lpSearchIndexPromise=pending;return pending;}
async function __lpInSteps(count,size,work){const pause=()=>new Promise((go)=>{try{if(typeof scheduler!=="undefined"&&typeof scheduler.postTask==="function"){scheduler.postTask(go,{priority:"background"});return;}}catch(_){}
setTimeout(go,0);});for(let from=0,began=performance.now();from<count;from+=size){work(from,from+size);if(performance.now()-began>=8){await pause();began=performance.now();}}}
function __lpBuildSearchIndexTitleMap(docs,map=new Map()){for(const d of(docs||[])){const rawLoc=String((d&&d.location)||"");if(!rawLoc||rawLoc.includes("#"))continue;const loc=normLoc(rawLoc);const title=__lpRepairTitleMathFromLoc(loc,d&&d.title);if(!loc||!title||!isConceptPage(loc))continue;const ck=__lpCanonPath(loc);if(!ck)continue;const prev=cleanTitle(map.get(ck)||"");if(!prev||__lpScoreTitleCandidate(loc,title)>=__lpScoreTitleCandidate(loc,prev)){map.set(ck,title);}}
return map;}
function __lpBuildSearchIndexLectureMap(docs){const map=new Map();const re=/^([a-z0-9]+)[-_]?(lecture|week)0*(\d+)$/i;for(const d of(docs||[])){const rawLoc=String((d&&d.location)||"");if(!rawLoc||rawLoc.includes("#"))continue;const loc=normLoc(rawLoc);if(!loc||!isConceptPage(loc))continue;const ck=__lpCanonPath(loc);if(!ck||map.has(ck))continue;const tags=__lpGetTagsFromDoc(d);let lectureNum=0;for(const rawTag of tags){const m=String(rawTag||"").trim().toLowerCase().match(re);if(!m)continue;lectureNum=parseInt(m[3],10)||0;break;}
if(lectureNum)map.set(ck,lectureNum);}
return map;}
async function __lpPrimeLectureMapFromSearchIndex(){try{if(window.__lpSearchIndexLectureMap instanceof Map&&window.__lpSearchIndexLectureMap.size){return window.__lpSearchIndexLectureMap;}
const docs=await __lpLoadSearchIndexOnce();if(window.__lpSearchIndexLectureMap instanceof Map&&window.__lpSearchIndexLectureMap.size)return window.__lpSearchIndexLectureMap;const map=__lpBuildSearchIndexLectureMap(docs);window.__lpSearchIndexLectureMap=map;return map;}catch(_){return new Map();}}
async function __lpPrimeTitlesFromSearchIndex(graph){try{const docs=await __lpLoadSearchIndexOnce();const map=new Map();await __lpInSteps(docs.length,60,(from,to)=>__lpBuildSearchIndexTitleMap(docs.slice(from,to),map));window.__lpSearchIndexPageTitleMap=map;const cache=__lpEnsureTitleCache(graph),nodes=graph&&graph.nodes,titles=Array.from(map.entries());const known=()=>(cache instanceof Map?cache.size:Object.keys(cache||{}).length)+Object.keys(nodes||{}).length;let batch=null,size=-1;await __lpInSteps(titles.length,40,(from,to)=>{if(known()!==size)batch={cache:__lpBuildTitleAliasIndex(cache),nodes:__lpBuildTitleAliasIndex(nodes)};for(const[loc,title]of titles.slice(from,to)){if(!loc||!title)continue;__lpSetTitleCache(graph,loc,title,true,batch);__lpForceGraphNodeTitle(graph,loc,title,batch.nodes);}
size=known();});return map;}catch(_){return new Map();}}
function __lpGetSearchIndexPageTitleSync(loc){try{const map=window.__lpSearchIndexPageTitleMap;if(!(map instanceof Map))return"";return __lpRepairTitleMathFromLoc(loc,map.get(__lpCanonPath(loc))||"");}catch(_){return"";}}
function __lpBuildDirectFindHref(token,kind){const q=String(token||"").trim().replace(/\s+/g," ");if(!q)return"";try{const url=new URL("find.html",getSiteRootUrl());url.searchParams.set("src","lp_direct");url.searchParams.set("lp_direct","1");url.searchParams.set("q",q);url.searchParams.set("lp_token",q);const k=String(kind||"").trim().toLowerCase();if(k==="course"||k==="lecture"||k==="week")url.searchParams.set("lp_kind",k);url.hash="search-results";return url.toString();}catch(_){return"";}}
function __lpSeedPendingFindToken(token){const q=String(token||"").trim().replace(/\s+/g," ");if(!q)return false;const nonce=`${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;try{sessionStorage.removeItem(__LP_FIND_RUN_LOCK);sessionStorage.setItem(__LP_FIND_KEY_V2,JSON.stringify({q,nonce}));sessionStorage.setItem(__LP_FIND_KEY_V1,q);sessionStorage.setItem(__LP_FIND_SCROLL_KEY,JSON.stringify({q,nonce,ts:Date.now(),source:"learning-path"}));return true;}catch(_){try{sessionStorage.setItem(__LP_FIND_KEY_V1,q);}catch(__){}
try{sessionStorage.setItem(__LP_FIND_SCROLL_KEY,JSON.stringify({q,nonce,ts:Date.now(),source:"learning-path"}));}catch(__){}
return true;}}
function __lpGoFindWithToken(token,kind){const href=__lpBuildDirectFindHref(token,kind);if(!href)return;__lpSeedPendingFindToken(token);try{lpSetMobileSheetExpanded(false);}catch(_){}
try{window.location.assign(href);}catch(_){}}
function __lpBindFindLink(a,token){if(!a)return;const initialKind=(a.getAttribute("data-lp-find-kind")||"").trim().toLowerCase();const href=__lpBuildDirectFindHref(token,initialKind);if(href){try{a.setAttribute("href",href);}catch(_){}}
try{a.setAttribute("data-lp-find-token",String(token||"").trim());}catch(_){}
if(a.dataset.lpFindBound==="1")return;a.dataset.lpFindBound="1";a.addEventListener("click",(e)=>{try{if(!e)return;if(e.defaultPrevented)return;if(typeof e.button==="number"&&e.button!==0)return;if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const tk=(a.getAttribute("data-lp-find-token")||token||"").trim();if(!tk)return;if(e.cancelable)e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();const kd=(a.getAttribute("data-lp-find-kind")||initialKind||"").trim().toLowerCase();__lpGoFindWithToken(tk,kd);}catch(_){}},true);a.addEventListener("keydown",(e)=>{try{if(!e)return;if(e.defaultPrevented)return;if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;if(e.key!=="Enter"&&e.key!==" ")return;const tk=(a.getAttribute("data-lp-find-token")||token||"").trim();if(!tk)return;if(e.cancelable)e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();__lpGoFindWithToken(tk);}catch(_){}},true);}
async function mountCourseLectureLine(){const inner=document.querySelector("article.md-content__inner");if(!inner)return null;__lpPruneCourseLectureLines();__lpClearCourseLectureMarker(inner);__lpUnwrapSourceCourseLectureLinks(inner);const rel=currentRelPath();if(!isConceptPage(rel))return null;const section=__lpFindLiveSectionNodes(/^sources$/i)||__lpFindLiveSectionNodes(/^source$/i)||null;if(!section||!Array.isArray(section.nodes)||!section.nodes.length)return null;const courseLabel=__lpCourseLabelFromRelPath(rel);const courseToken=__lpCourseTokenFromRelPath(rel)||courseLabel;const courseText=courseLabel||courseToken;const lectureInfo=__lpLectureInfoFromSection(section);let lectureNum=lectureInfo?lectureInfo.num:0;let lectureKind=lectureInfo?lectureInfo.kind:"lecture";if(!lectureNum){try{const cached=window.__lpSearchIndexLectureMap;const n=cached instanceof Map?Number(cached.get(__lpCanonPath(rel))||0):0;if(n>0)lectureNum=n;}catch(_){}}
if(!courseToken||!lectureNum)return null;const pad=String(lectureNum||0).padStart(2,"0");const lectureToken=`${courseToken}-${lectureKind}${pad}`;const lectureText=`${lectureKind === "week" ? "Week" : "Lecture"} ${lectureNum}`;const courseLink=inner.querySelector('a.mk-source-course')||__lpLinkifyTextInSection(section.nodes,courseText,courseToken,'course');const lectureLink=__lpLinkifyTextInSection(section.nodes,lectureText,lectureToken,lectureKind);if(courseLink&&lectureLink){__lpSetCourseLectureMarker(inner,courseToken,lectureToken);}
return lectureLink||courseLink||null;}
function __lpMarkObservedContentRefs(){try{window.__lpObservedRel=currentRelPath();window.__lpObservedArticleInner=document.querySelector("article.md-content__inner")||null;window.__lpObservedMainContainer=document.querySelector("main.md-main")||null;}catch(_){window.__lpObservedRel="";window.__lpObservedArticleInner=null;window.__lpObservedMainContainer=null;}}
function __lpScheduleDeepPrime(graph,rel){try{const relKey=normLoc(rel);if(!relKey)return;const ticket=(window.__lpDeepPrimeTicket||0)+1;window.__lpDeepPrimeTicket=ticket;__mkRunIdle(async()=>{try{if(ticket!==window.__lpDeepPrimeTicket)return;if(normLoc(currentRelPath())!==relKey)return;await __lpPrimeSidebarRelated(graph,relKey,{deep:true});}catch(_){}},4500);}catch(_){}}
function lpRefreshOpenMapsForMastery(){window.__lpDependentPickCache=new Map();if(window.__lpDependentPickCacheState)window.__lpDependentPickCacheState.current="";try{if(window.MkConceptMap)window.MkConceptMap.refresh();}catch(_){}}
function removeMasteryWatcher(){const prev=window.__lpMasteryWatcher;if(!prev)return;try{if(prev&&typeof prev.cancel==="function"){prev.cancel();return;}
if(typeof prev==="number")clearInterval(prev);else if(prev.intervalId)clearInterval(prev.intervalId);}catch(_){}
try{if(prev.storageHandler)window.removeEventListener("storage",prev.storageHandler);}catch(_){}
try{if(prev.masteryHandler)window.removeEventListener("conceptMasteryChanged",prev.masteryHandler);}catch(_){}
window.__lpMasteryWatcher=null;}
function lpMasteryLooksTheSame(before,after){if(before===after)return true;const uncounted=new Set(["viewCount","visitCount","lastViewed","updatedAt","visited"]);const tidy=(record)=>{const own=window.ConceptMastery&&window.ConceptMastery._normaliseRecord;return typeof own==="function"?own(record):record||{};};const rating=(record)=>JSON.stringify(record,(name,value)=>uncounted.has(name)?undefined:name==="history"&&Array.isArray(value)?value.filter((row)=>row&&row.kind!=="view"):value);try{const here=lpCanonKey(currentRelPath()),blank=rating(tidy({}));const shown=(text)=>{const all=JSON.parse(text||"{}");const rows=[];for(const key of Object.keys(all)){const record=tidy(all[key]),own=rating(record);if(own!==blank)rows.push(key+own);if(record.visited&&lpCanonKey(key)!==here)rows.push(key);}
return rows.sort().join("\n");};return shown(before)===shown(after);}catch(_){return false;}}
function installMasteryWatcher(onChange){removeMasteryWatcher();let last=lpCurrentMasterySignature();let raf=0;const schedule=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;try{onChange&&onChange();}catch(_){}});};const markChanged=()=>{last=lpCurrentMasterySignature();schedule();};const lookAgain=()=>{const before=last;last=lpCurrentMasterySignature();if(!lpMasteryLooksTheSame(before,last))schedule();};const intervalId=setInterval(()=>{if(!document.hidden)lookAgain();},6000);const storageHandler=(e)=>{if(!e)return;if(e.key===null)markChanged();else if(e.key===MASTERY_KEY)lookAgain();};const masteryHandler=(ev)=>{try{const d=ev&&ev.detail&&typeof ev.detail==="object"?ev.detail:{};const kind=String(d.kind||d.type||d.event||d.action||"").toLowerCase().trim();const changeKind=String(d.changeKind||d.change_kind||"").toLowerCase().trim();const hasRatingSignal=!!(d.ratingChanged||d.hasRating||d.hadRating||d.level!=null||d.mastery!=null||["create","change","clear"].includes(changeKind));if(!hasRatingSignal&&(kind==="view"||kind==="visit"||kind==="seen"))return;}catch(_){}
markChanged();};window.addEventListener("storage",storageHandler);window.addEventListener("conceptMasteryChanged",masteryHandler);const cancel=()=>{try{clearInterval(intervalId);}catch(_){}
try{if(raf)cancelAnimationFrame(raf);}catch(_){}
raf=0;try{window.removeEventListener("storage",storageHandler);}catch(_){}
try{window.removeEventListener("conceptMasteryChanged",masteryHandler);}catch(_){}
try{if(window.__lpMasteryWatcher&&window.__lpMasteryWatcher.cancel===cancel)window.__lpMasteryWatcher=null;}catch(_){}};window.__lpMasteryWatcher={intervalId,storageHandler,masteryHandler,cancel};}
async function main(){__lpMarkObservedContentRefs();injectStylesOnce();ensureGpsStylesOnce();setupInternalNavCapture();const rel=currentRelPath();if(!isConceptPage(rel)){removeMasteryWatcher();window.__lpLastRenderedRel="";syncSecondaryTocVisibility(true);restoreLpHiddenBodySections();try{document.querySelectorAll(".lp-course-lecture").forEach((x)=>x.remove());}catch(_){}
try{const inner=document.querySelector("article.md-content__inner");__lpClearCourseLectureMarker(inner);__lpUnwrapSourceCourseLectureLinks(inner);}catch(_){}
try{document.querySelectorAll(".lp-top-why").forEach((x)=>x.remove());}catch(_){}
unmountMobileSheet();return;}
__lpReleaseStaleSearchUiIfSafe();syncSecondaryTocVisibility(false);lpGpsValidateRouteEntryForPage(rel);try{mountPanelShell(rel);}catch(_){}
const existingPanel=document.getElementById("lp-side-panel");const existingInner=document.querySelector("article.md-content__inner");const existingCourseLinks=__lpGetCourseLectureMarker(existingInner);if(window.__lpLastRenderedRel===rel&&existingPanel&&(existingCourseLinks||window.__lpCourseLineMountRel===rel)){hideRedundantBodySections();__lpMarkObservedContentRefs();return;}
let graph;try{graph=await loadGraph();window.__lpLearningPathGraph=graph;}catch(e){console.error(e);return;}
try{__mkRunIdle(()=>{try{__lpPrimeTitlesFromSearchIndex(graph).catch(()=>new Map());}catch(_){}
try{__lpPrimeLectureMapFromSearchIndex().catch(()=>new Map());}catch(_){}},1400);}catch(_){}
mountTopWhyLine();const h1Tools=mountH1Tools(graph);const h1RouteBar=mountH1RouteBar(graph);const panel=mountPanel(graph);lpMarkPanelReady(panel,rel);await typesetMathSafe([panel,h1Tools]);if(h1RouteBar&&h1RouteBar.__lpTypesetPromise&&typeof h1RouteBar.__lpTypesetPromise.then==="function"){await h1RouteBar.__lpTypesetPromise;}else{await typesetMathSafe([h1RouteBar]);}
await lpTypesetTitleElements(graph,panel);await lpTypesetTitleElements(graph,h1Tools);await lpTypesetTitleElements(graph,h1RouteBar);window.__lpCourseLineMountRel=rel;let courseLine=null;try{courseLine=await mountCourseLectureLine().catch(()=>null);if(normLoc(currentRelPath())===normLoc(rel)){await typesetMathSafe([courseLine]);if(courseLine)courseLine.classList.remove("lp-pending");}}catch(_){courseLine=null;}finally{if(window.__lpCourseLineMountRel===rel)window.__lpCourseLineMountRel="";}
window.__lpCourseLinePromise=Promise.resolve(courseLine);try{const relForPrime=rel;__mkRunIdle(async()=>{try{if(normLoc(currentRelPath())!==normLoc(relForPrime))return;await __lpPrimeSidebarRelated(graph,relForPrime,{deep:false});}catch(_){}},420);}catch(_){}
window.__lpLastRenderedRel=rel;__lpMarkObservedContentRefs();__lpScheduleDeepPrime(graph,rel);const redraw=async()=>{if(currentRelPath()!==rel)return;const p2=mountPanel(graph);const t2=mountH1Tools(graph);const b2=mountH1RouteBar(graph);await typesetMathSafe([p2,t2]);if(b2&&b2.__lpTypesetPromise&&typeof b2.__lpTypesetPromise.then==="function"){await b2.__lpTypesetPromise;}else{await typesetMathSafe([b2]);}
await lpTypesetTitleElements(graph,p2);await lpTypesetTitleElements(graph,t2);await lpTypesetTitleElements(graph,b2);lpMarkPanelReady(p2,rel);__lpScheduleDeepPrime(graph,rel);};installMasteryWatcher(()=>{lpRefreshOpenMapsForMastery(graph);window.removeEventListener("mk:map-closed",window.__lpRedrawOwed);if(!window.MkConceptMap||!window.MkConceptMap.isOpen())return redraw();window.__lpRedrawOwed=redraw;window.addEventListener("mk:map-closed",redraw,{once:true});});}
function lpEmitUnifiedReady(){try{window.__mkLearningPathReadyRel=String(location.pathname||"");window.dispatchEvent(new CustomEvent("mk:learning-path-ready",{detail:{pathname:location.pathname||"",relPath:currentRelPath()||""}}));if(window.__mkUnifiedFirstPaintProbe)window.__mkUnifiedFirstPaintProbe();}catch(_){}}
function __lpReleasePreloadHold(token){if(!token)return;try{window.__rkRelease&&window.__rkRelease(token);}catch(_){}}
function __lpRunMainSerial(){if(window.__lpMainRunning){window.__lpMainPending=true;return;}
window.__lpMainRunning=true;const preloadHold=(()=>{try{return window.__rkHold?window.__rkHold("learning-path"):null;}catch(_){return null;}})();let preloadHoldReleased=false;let preloadHoldTimer=0;const releasePreloadHold=()=>{if(preloadHoldReleased)return;preloadHoldReleased=true;if(preloadHoldTimer){try{window.clearTimeout(preloadHoldTimer);}catch(_){}
preloadHoldTimer=0;}
__lpReleasePreloadHold(preloadHold);};if(preloadHold){try{preloadHoldTimer=window.setTimeout(releasePreloadHold,1200);}catch(_){preloadHoldTimer=0;}}
(async()=>{try{await main();}catch(_){}finally{window.__lpMainRunning=false;if(window.__lpMainPending){window.__lpMainPending=false;scheduleMain();}else{lpEmitUnifiedReady();}
requestAnimationFrame(()=>{requestAnimationFrame(releasePreloadHold);});}})();}
function scheduleMain(){if(window.__lpMainScheduled)return;window.__lpMainScheduled=true;__lpMarkObservedContentRefs();try{const rel=currentRelPath();if(isConceptPage(rel)){syncSecondaryTocVisibility(false);mountPanelShell(rel);}}catch(_){}
setTimeout(()=>{window.__lpMainScheduled=false;__lpRunMainSerial();},0);}
try{const rel0=currentRelPath();if(isConceptPage(rel0)){loadGraph().catch(()=>null);__mkRunIdle(()=>{try{__lpLoadSearchIndexOnce().catch(()=>[]);}catch(_){}
try{__lpPrimeLectureMapFromSearchIndex().catch(()=>new Map());}catch(_){}},900);}}catch(_){}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",scheduleMain);}else{scheduleMain();}
function restoreGuidedRouteFromHistory(){const state=lpGpsReadRouteState();const loc=currentRelPath();if(state&&lpGpsRouteIndexForLoc(state,loc)>=0)lpGpsWriteRouteTicket(loc);scheduleMain();}
window.addEventListener("popstate",restoreGuidedRouteFromHistory);window.addEventListener("pageshow",(e)=>{try{if(e&&e.persisted){restoreGuidedRouteFromHistory();if(lpMapGraph())mountH1RouteBar(lpMapGraph());}}catch(_){}});const mo=new MutationObserver(()=>{const rel=currentRelPath();if(!isConceptPage(rel)){window.__lpObservedRel=rel;window.__lpObservedArticleInner=null;window.__lpObservedMainContainer=null;unmountMobileSheet();return;}
const currentInner=document.querySelector("article.md-content__inner")||null;const currentMain=document.querySelector("main.md-main")||null;const relChanged=window.__lpObservedRel!==rel;const innerChanged=currentInner!==(window.__lpObservedArticleInner||null);const mainChanged=currentMain!==(window.__lpObservedMainContainer||null);if(!relChanged&&!innerChanged&&!mainChanged)return;__lpReleaseStaleSearchUiIfSafe();if(relChanged)lpCloseConceptMap();scheduleMain();});try{const target=document.querySelector("main.md-main")||document.body;mo.observe(target,{childList:true,subtree:true});}catch(_){}})();(function(){try{try{if(window.__lpActivateStaticCss)window.__lpActivateStaticCss();}catch(_){};}catch(_){}})();(function(){function lpClearDrawerScrollfix(){try{const drawerToggle=document.querySelector('[data-md-toggle="drawer"]');if(!drawerToggle||drawerToggle.checked)return;document.querySelectorAll('[data-md-scrollfix]').forEach(function(el){try{el.removeAttribute('data-md-scrollfix');}catch(_){}});const html=document.documentElement;const body=document.body;[html,body].forEach(function(el){if(!el||!el.style)return;if(el.classList&&el.classList.contains('lp-modal-open'))return;el.style.overflow='';el.style.position='';el.style.top='';el.style.left='';el.style.right='';el.style.width='';el.style.height='';});}catch(_){}}
function lpInstallDrawerWatcher(){const toggle=document.querySelector('[data-md-toggle="drawer"]');if(!toggle||toggle._lpDrawerFixBound)return;toggle._lpDrawerFixBound=true;toggle.addEventListener('change',lpClearDrawerScrollfix);}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',lpInstallDrawerWatcher,{once:true});}else{lpInstallDrawerWatcher();}
document.addEventListener('DOMContentSwitch',lpInstallDrawerWatcher);})();(function(){"use strict";const STATE={timers:[],vvBound:false,drawerBound:false,searchSyncBound:false,cleanupRaf:0,};function isPhoneMobile(){try{if(!window.matchMedia)return false;const coarse=window.matchMedia("(pointer: coarse)").matches||window.matchMedia("(hover: none)").matches;if(!coarse)return false;const isTablet=window.matchMedia("(min-width: 768px)").matches&&window.matchMedia("(min-height: 700px)").matches;return!isTablet;}catch(_){return false;}}
function ensureStyles(){try{if(window.__lpActivateStaticCss)window.__lpActivateStaticCss();}catch(_){};}
function syncViewportVars(){try{if(!isPhoneMobile())return;const root=document.documentElement;if(!root||!root.style)return;let vvHeight=window.innerHeight||0;let bottomGap=0;const vv=window.visualViewport;if(vv){vvHeight=Math.round(vv.height||vvHeight||0);bottomGap=Math.max(0,Math.round((window.innerHeight||0)-((vv.height||0)+(vv.offsetTop||0))));}
const heightText=`${Math.max(0, vvHeight)}px`;const gapText=`${Math.max(0, bottomGap)}px`;window.__lpSetViewportVars([["--lp-mobile-vv-height",heightText],["--lp-mobile-vv-bottom-gap",gapText]]);}catch(_){}}
function bindVisualViewport(){if(STATE.vvBound)return;STATE.vvBound=true;let rerunRaf=0;const rerunNow=()=>{rerunRaf=0;syncViewportVars();syncSearchSheetVisibility();};const rerun=()=>{if(rerunRaf)return;rerunRaf=requestAnimationFrame(rerunNow);};window.addEventListener("resize",rerun,{passive:true});window.addEventListener("orientationchange",rerun,{passive:true});window.addEventListener("pageshow",rerun,{passive:true});document.addEventListener("DOMContentSwitch",rerun);if(!STATE.searchSyncBound){STATE.searchSyncBound=true;const rerunSoon=()=>{window.setTimeout(rerun,0);};document.addEventListener("focusin",rerun,true);document.addEventListener("focusout",rerunSoon,true);document.addEventListener("input",rerun,true);document.addEventListener("change",rerunSoon,true);document.addEventListener("click",rerunSoon,true);document.addEventListener("keydown",rerunSoon,true);}
try{if(window.visualViewport){window.visualViewport.addEventListener("resize",rerun,{passive:true});window.visualViewport.addEventListener("scroll",()=>{const sheet=document.getElementById("lp-mobile-sheet");const sheetActive=!!(sheet&&sheet.classList&&(sheet.classList.contains("lp-expanded")||sheet.classList.contains("lp-panel-opening")||sheet.classList.contains("lp-panel-closing")||sheet.classList.contains("lp-animating")));const drawer=getDrawerToggle();if(!isSearchActive()&&!sheetActive&&!(drawer&&drawer.checked))return;rerun();},{passive:true});}}catch(_){}}
function getDrawerToggle(){return document.querySelector('[data-md-toggle="drawer"]');}
function isSearchActive(){try{const html=document.documentElement;const body=document.body;const toggle=document.querySelector('input.md-toggle[data-md-toggle="search"], input#__search, #__search');return!!((toggle&&toggle.checked)||(html&&html.classList&&html.classList.contains("md-search--active"))||(body&&body.classList&&body.classList.contains("md-search--active")));}catch(_){return false;}}
function syncSearchSheetVisibility(){try{const html=document.documentElement;const body=document.body;const searchOn=!!(isPhoneMobile()&&isSearchActive());if(html&&html.classList)html.classList.toggle('lp-mobile-search-active',searchOn);if(body&&body.classList)body.classList.toggle('lp-mobile-search-active',searchOn);if(!searchOn)return;try{const api=window.MkLP||{};if(typeof api.lpSetMobileSheetExpandedImmediate==='function'){api.lpSetMobileSheetExpandedImmediate(false);}
if(typeof api.lpSetMobileSheetScrollGuards==='function'){api.lpSetMobileSheetScrollGuards(false);}}catch(_){}
const backdrop=document.getElementById('lp-mobile-backdrop');if(backdrop){try{backdrop.classList.remove('lp-open');}catch(_){}
try{backdrop.setAttribute('aria-hidden','true');}catch(_){}}}catch(_){}}
function hasLearningPathModalLock(){try{const body=document.body;if(body&&body.classList&&body.classList.contains("lp-modal-open"))return true;const ids=["lp-map-modal","lp-gps-modal"];return ids.some((id)=>{const el=document.getElementById(id);return!!(el&&el.classList&&el.classList.contains("lp-open"));});}catch(_){return false;}}
function shouldClearDrawerArtifacts(){if(!isPhoneMobile())return false;const drawer=getDrawerToggle();if(drawer&&drawer.checked)return false;if(isSearchActive())return false;if(hasLearningPathModalLock())return false;return true;}
function clearInlineLockStyles(el){if(!el||!el.style)return;["overflow","overflow-x","overflow-y","position","top","left","right","bottom","height","width","touch-action","padding-right","margin-right","transform","transition","animation","-webkit-overflow-scrolling"].forEach((prop)=>{try{el.style.removeProperty(prop);}catch(_){}});}
function clearDrawerArtifactsNow(){try{if(!shouldClearDrawerArtifacts())return;const html=document.documentElement;const body=document.body;const topSrc=(body&&body.style&&body.style.top)||(html&&html.style&&html.style.top)||"";const lockedY=/-?\d+px/.test(topSrc)?Math.abs(parseInt(topSrc,10)):0;document.querySelectorAll("[data-md-scrollfix]").forEach((el)=>{try{el.removeAttribute("data-md-scrollfix");}catch(_){}});try{html&&html.removeAttribute("data-md-scrollfix");}catch(_){}
try{body&&body.removeAttribute("data-md-scrollfix");}catch(_){}
["md-sidebar--active","md-nav--active","md-overlay--active","md-dialog--active"].forEach((cls)=>{try{html&&html.classList&&html.classList.remove(cls);}catch(_){}
try{body&&body.classList&&body.classList.remove(cls);}catch(_){}});[html,body].forEach(clearInlineLockStyles);document.querySelectorAll(".md-container, .md-main, .md-content, .md-grid, .md-page, .md-sidebar, .md-sidebar__inner, .md-sidebar__scrollwrap").forEach(clearInlineLockStyles);const overlay=document.querySelector(".md-overlay, .md-drawer__overlay, .md-sidebar__overlay, .md-search__overlay");if(overlay&&overlay.style){try{overlay.style.removeProperty("display");overlay.style.removeProperty("pointer-events");}catch(_){}}
if(lockedY>0){try{window.scrollTo(0,lockedY);}catch(_){}}
try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}catch(_){}}catch(_){}}
function scheduleDrawerCleanupBurst(){STATE.timers.forEach((id)=>{try{window.clearTimeout(id);}catch(_){}});STATE.timers=[];if(STATE.cleanupRaf){try{cancelAnimationFrame(STATE.cleanupRaf);}catch(_){}
STATE.cleanupRaf=0;}
const delays=[0,50,140,280,520,900];delays.forEach((delay)=>{const id=window.setTimeout(()=>{syncViewportVars();syncSearchSheetVisibility();clearDrawerArtifactsNow();},delay);STATE.timers.push(id);});STATE.cleanupRaf=requestAnimationFrame(()=>{requestAnimationFrame(()=>{syncViewportVars();syncSearchSheetVisibility();clearDrawerArtifactsNow();STATE.cleanupRaf=0;});});}
function bindDrawerFix(){const drawer=getDrawerToggle();if(!drawer||drawer.dataset.lpDrawerCleanupBound==="1")return;drawer.dataset.lpDrawerCleanupBound="1";drawer.addEventListener("change",()=>{if(!drawer.checked)scheduleDrawerCleanupBurst("drawer-close");});}
function boot(){ensureStyles();requestAnimationFrame(syncViewportVars);syncSearchSheetVisibility();bindVisualViewport();bindDrawerFix();}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",boot,{once:true});}else{boot();}
document.addEventListener("DOMContentSwitch",()=>{ensureStyles();syncViewportVars();syncSearchSheetVisibility();bindDrawerFix();scheduleDrawerCleanupBurst("dom-switch");});})();(function(){"use strict";const STYLE_ID="lp-mobile-sheet-panel-anim-style-v3";function ensureStyles(){const old=document.getElementById(STYLE_ID);if(old)old.remove();const legacyIds=["lp-mobile-sheet-panel-anim-style-v2","lp-mobile-sheet-panel-anim-style-v1"];for(const legacyId of legacyIds){const legacy=document.getElementById(legacyId);if(legacy)legacy.remove();}
const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
@media (max-width: 768px), (pointer: coarse) {
  #lp-mobile-sheet.lp-animating .lp-msheet-body{
    display:block !important;
    overflow:hidden !important;
  }

  #lp-mobile-sheet #lp-side-panel details.lp-acc{
    border:1px solid var(--md-default-fg-color--lightest) !important;
    border-radius:16px !important;
    padding:.72rem .8rem !important;
    margin-top:.68rem !important;
    background:rgba(255,255,255,.035) !important;
    overflow:hidden !important;
    box-sizing:border-box !important;
  }

  #lp-mobile-sheet #lp-side-panel details.lp-acc:first-of-type{
    border-top:1px solid var(--md-default-fg-color--lightest) !important;
    padding-top:.72rem !important;
    margin-top:.55rem !important;
  }

  #lp-mobile-sheet #lp-side-panel details.lp-acc .lp-body{
    margin-top:.52rem !important;
  }

  #lp-mobile-sheet #lp-side-panel details.lp-acc .lp-sum-left{
    display:inline-block;
    transform-origin:left center;
  }

  #lp-mobile-sheet.lp-panel-rows-hidden #lp-side-panel details.lp-acc .lp-body > *{
    display:none !important;
  }

  html[data-md-color-scheme="default"] #lp-mobile-sheet #lp-side-panel details.lp-acc,
  body[data-md-color-scheme="default"] #lp-mobile-sheet #lp-side-panel details.lp-acc{
    background:rgba(0,0,0,.022) !important;
    border-color:rgba(0,0,0,.10) !important;
    box-shadow:0 6px 14px rgba(15,23,42,.05) !important;
  }

  html[data-md-color-scheme="slate"] #lp-mobile-sheet #lp-side-panel details.lp-acc,
  body[data-md-color-scheme="slate"] #lp-mobile-sheet #lp-side-panel details.lp-acc{
    background:rgba(255,255,255,.035) !important;
    border-color:rgba(255,255,255,.10) !important;
    box-shadow:0 10px 24px rgba(0,0,0,.14) !important;
  }
}
`;(document.head||document.documentElement).appendChild(st);}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",ensureStyles,{once:true});}else{ensureStyles();}
document.addEventListener("DOMContentSwitch",ensureStyles);window.addEventListener("pageshow",ensureStyles);})();(function(){"use strict";const STYLE_ID="lp-mobile-sheet-focus-box-style-v5";function ensureStyles(){const oldIds=[STYLE_ID,"lp-mobile-sheet-focus-box-style-v4","lp-mobile-sheet-focus-box-style-v3","lp-mobile-sheet-focus-box-style-v2","lp-mobile-sheet-focus-box-style-v1"];oldIds.forEach((id)=>{const node=document.getElementById(id);if(node)node.remove();});const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
@media (max-width: 768px), (pointer: coarse) {
  /* Closed backdrop must not block taps or scroll. */
  #lp-mobile-backdrop{
    display: none !important;
    pointer-events: none !important;
    background: transparent !important;
    opacity: 1 !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    touch-action: auto !important;
    -webkit-tap-highlight-color: transparent !important;
    -webkit-user-select: none !important;
    user-select: none !important;
    -webkit-touch-callout: none !important;
  }

  /* Open backdrop: click-lock only. Keep page content outside the sheet normal. */
  #lp-mobile-backdrop.lp-open{
    position: fixed !important;
    inset: 0 !important;
    top: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    left: 0 !important;
    display: block !important;
    pointer-events: auto !important;
    background: transparent !important;
    opacity: 1 !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    touch-action: none !important;
    -webkit-tap-highlight-color: transparent !important;
    -webkit-user-select: none !important;
    user-select: none !important;
    -webkit-touch-callout: none !important;
  }

  /* Same docked baseline as the final alignment patch below (2026-10-20). */
  #lp-mobile-sheet{
    bottom: max(4px, calc(env(safe-area-inset-bottom, 0px) - 9px)) !important;
    padding: 0 12px !important;
  }

  /* Chrome: the dock variables in learning-path.css (scheme and theme aware)
     own the opaque paper, 1px border, top highlight and soft shadow. Shadows
     are box-shadow only: a filter drop-shadow chain on a fixed element cost
     a GPU pass per scrolled frame. */
  #lp-mobile-sheet .lp-msheet{
    position: relative !important;
    border-width: 1px !important;
    border-color: var(--lp-dock-line, rgba(27,31,36,.15)) !important;
    background: var(--lp-dock-bg, #fff) !important;
    box-shadow: var(--lp-dock-shadow, 0 6px 16px rgba(15,23,42,.10), 0 18px 40px rgba(15,23,42,.12)) !important;
    filter: none !important;
    -webkit-filter: none !important;
  }

  /* The reused inner side-panel must not create a second glow layer. */
  #lp-mobile-sheet #lp-side-panel{
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
  }
}
`;(document.head||document.documentElement).appendChild(st);}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",ensureStyles,{once:true});}else{ensureStyles();}
document.addEventListener("DOMContentSwitch",ensureStyles);window.addEventListener("pageshow",ensureStyles);})();(function(){const STYLE_ID='lp-route-mask-mobile-fixes-v8';function ensureStyles(){if(document.getElementById(STYLE_ID))return;const st=document.createElement('style');st.id=STYLE_ID;st.textContent=`
/* Route-map masking + mobile polish */
@media (max-width: 900px), (hover: none) and (pointer: coarse){
  /* Mobile route-bar end pin: optically center it inside the small round slot. */
  article.md-content__inner .lp-h1-route-target--icon{
    width: 22px !important;
    min-width: 22px !important;
    height: 22px !important;
    min-height: 22px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    line-height: 0 !important;
  }
  article.md-content__inner .lp-h1-route-target--icon .lp-h1-route-target-icon{
    width: 20px !important;
    height: 20px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    line-height: 0 !important;
  }
  article.md-content__inner .lp-h1-route-target--icon .lp-h1-route-target-icon svg{
    width: 16px !important;
    height: 16px !important;
    display: block !important;
    transform: translateY(.7px) !important;
    transform-origin: 50% 50% !important;
  }
}
`;(document.head||document.documentElement).appendChild(st);}
function sync(){ensureStyles();}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',sync,{once:true});}else{sync();}
document.addEventListener('DOMContentSwitch',sync);window.addEventListener('resize',sync);})();(function(){"use strict";const STYLE_ID="lp-mobile-drawer-interop-fix-style-v2";const STATE={timers:[],raf:0,globalsBound:false,mo:null,};function isPhoneMobile(){try{if(!window.matchMedia)return false;const coarse=window.matchMedia("(pointer: coarse)").matches||window.matchMedia("(hover: none)").matches;if(!coarse)return false;const isTablet=window.matchMedia("(min-width: 768px)").matches&&window.matchMedia("(min-height: 700px)").matches;return!isTablet;}catch(_){return false;}}
function getDrawerToggle(){return(document.querySelector('input.md-toggle[data-md-toggle="drawer"]')||document.querySelector('input#__drawer')||document.querySelector('#__drawer')||document.querySelector('[data-md-toggle="drawer"]')||null);}
function isDrawerOpen(){try{const t=getDrawerToggle();return!!(t&&t.checked);}catch(_){return false;}}
function isSearchActive(){try{const html=document.documentElement;const body=document.body;const toggle=document.querySelector('input.md-toggle[data-md-toggle="search"], input#__search, #__search');return!!((toggle&&toggle.checked)||(html&&html.classList&&html.classList.contains('md-search--active'))||(body&&body.classList&&body.classList.contains('md-search--active')));}catch(_){return false;}}
function hasLearningPathModalLock(){try{const body=document.body;if(body&&body.classList&&body.classList.contains('lp-modal-open'))return true;return['lp-map-modal','lp-gps-modal'].some((id)=>{const el=document.getElementById(id);return!!(el&&el.classList&&el.classList.contains('lp-open'));});}catch(_){return false;}}
function ensureStyles(){const old=document.getElementById(STYLE_ID);if(old)return;const st=document.createElement('style');st.id=STYLE_ID;st.textContent=`
@media (max-width: 768px), (pointer: coarse) {
  html.lp-drawer-open #lp-mobile-sheet,
  body.lp-drawer-open #lp-mobile-sheet,
  html.lp-drawer-open #lp-mobile-backdrop,
  body.lp-drawer-open #lp-mobile-backdrop{
    display: none !important;
    pointer-events: none !important;
  }
}
`;(document.head||document.documentElement).appendChild(st);}
function syncDrawerClass(){try{const open=!!(isPhoneMobile()&&isDrawerOpen());const html=document.documentElement;const body=document.body;if(html&&html.classList)html.classList.toggle('lp-drawer-open',open);if(body&&body.classList)body.classList.toggle('lp-drawer-open',open);}catch(_){}}
function syncViewportVars(){try{if(!isPhoneMobile())return;const root=document.documentElement;if(!root||!root.style)return;let vvHeight=window.innerHeight||0;let bottomGap=0;const vv=window.visualViewport;if(vv){vvHeight=Math.round(vv.height||vvHeight||0);bottomGap=Math.max(0,Math.round((window.innerHeight||0)-((vv.height||0)+(vv.offsetTop||0))));}
const heightText=`${Math.max(0, vvHeight)}px`;const gapText=`${Math.max(0, bottomGap)}px`;window.__lpSetViewportVars([['--lp-mobile-vv-height',heightText],['--lp-mobile-vv-bottom-gap',gapText]]);}catch(_){}}
function clearInlineLockStyles(el){if(!el||!el.style)return;['overflow','overflow-x','overflow-y','position','top','left','right','bottom','height','width','touch-action','padding-right','margin-right','transform','transition','animation','-webkit-overflow-scrolling'].forEach((prop)=>{try{el.style.removeProperty(prop);}catch(_){}});}
function shouldClearAfterDrawerClose(){if(!isPhoneMobile())return false;if(isDrawerOpen())return false;if(isSearchActive())return false;if(hasLearningPathModalLock())return false;return true;}
function clearDrawerArtifactsNow(){try{syncDrawerClass();syncViewportVars();if(!shouldClearAfterDrawerClose())return;const html=document.documentElement;const body=document.body;const topSrc=(body&&body.style&&body.style.top)||(html&&html.style&&html.style.top)||'';const lockedY=/-?\d+px/.test(topSrc)?Math.abs(parseInt(topSrc,10)):0;document.querySelectorAll('[data-md-scrollfix]').forEach((el)=>{try{el.removeAttribute('data-md-scrollfix');}catch(_){}});try{html&&html.removeAttribute&&html.removeAttribute('data-md-scrollfix');}catch(_){}
try{body&&body.removeAttribute&&body.removeAttribute('data-md-scrollfix');}catch(_){}
['md-sidebar--active','md-nav--active','md-overlay--active','md-dialog--active'].forEach((cls)=>{try{html&&html.classList&&html.classList.remove(cls);}catch(_){}
try{body&&body.classList&&body.classList.remove(cls);}catch(_){}});[html,body].forEach(clearInlineLockStyles);document.querySelectorAll('.md-container, .md-main, .md-content, .md-grid, .md-page, .md-sidebar, .md-sidebar__inner, .md-sidebar__scrollwrap').forEach(clearInlineLockStyles);document.querySelectorAll('.md-overlay, .md-drawer__overlay, .md-sidebar__overlay').forEach((el)=>{if(!el||!el.style)return;try{el.style.setProperty('display','none','important');}catch(_){}
try{el.style.setProperty('pointer-events','none','important');}catch(_){}
try{el.style.setProperty('opacity','0','important');}catch(_){}
try{el.style.setProperty('visibility','hidden','important');}catch(_){}});if(lockedY>0){try{window.scrollTo(0,lockedY);}catch(_){}}
try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}catch(_){}}catch(_){}}
function scheduleCleanupBurst(){STATE.timers.forEach((id)=>{try{clearTimeout(id);}catch(_){}});STATE.timers=[];if(STATE.raf){try{cancelAnimationFrame(STATE.raf);}catch(_){}
STATE.raf=0;}
const delays=[0,40,100,180,320,520,820,1200];delays.forEach((delay)=>{const id=window.setTimeout(()=>{clearDrawerArtifactsNow();},delay);STATE.timers.push(id);});STATE.raf=requestAnimationFrame(()=>{requestAnimationFrame(()=>{clearDrawerArtifactsNow();STATE.raf=0;});});}
function bindDrawerToggle(){const drawer=getDrawerToggle();if(!drawer||drawer.dataset.lpDrawerInteropBound==='1')return;drawer.dataset.lpDrawerInteropBound='1';drawer.addEventListener('change',()=>{syncDrawerClass();if(!drawer.checked)scheduleCleanupBurst();});}
function closeDrawerFromOutsideTap(e){try{if(!isPhoneMobile())return;if(!isDrawerOpen())return;if(!e)return;const tgt=e.target;if(!tgt||!tgt.closest)return;if(tgt.closest('.md-sidebar--primary'))return;if(tgt.closest('label[for="__drawer"], [data-md-toggle="drawer"], .md-header__button[for="__drawer"]'))return;if(tgt.closest('#lp-map-modal, #lp-gps-modal'))return;const drawer=getDrawerToggle();if(!drawer||!drawer.checked)return;if(e.cancelable)e.preventDefault();if(typeof e.stopPropagation==='function')e.stopPropagation();if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();drawer.checked=false;try{drawer.dispatchEvent(new Event('change',{bubbles:true}));}catch(_){}
syncDrawerClass();}catch(_){}}
function bindGlobals(){if(STATE.globalsBound)return;STATE.globalsBound=true;document.addEventListener('pointerdown',closeDrawerFromOutsideTap,{passive:false,capture:true});document.addEventListener('click',closeDrawerFromOutsideTap,{passive:false,capture:true});document.addEventListener('DOMContentSwitch',()=>{ensureStyles();bindDrawerToggle();syncDrawerClass();syncViewportVars();});}
function boot(){ensureStyles();bindDrawerToggle();bindGlobals();syncDrawerClass();requestAnimationFrame(syncViewportVars);}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',boot,{once:true});}else{boot();}})();(function(){"use strict";const STYLE_ID="lp-mobile-search-sheet-stability-fix-v1";function ensureStyle(){if(document.getElementById(STYLE_ID))return;const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
@media (max-width: 768px), (pointer: coarse) {
  /* Keep the learning-path card pinned to one visual position.
     Do not let keyboard / visualViewport gap lift it upward. */
  #lp-mobile-sheet {
    bottom: max(4px, calc(env(safe-area-inset-bottom, 0px) - 9px)) !important;
    transform: none !important;
  }

  /* When header search is open, keep the card visible under the blur instead of
     hiding it and then re-showing it a few frames later. */
  html.lp-mobile-search-active #lp-mobile-sheet,
  body.lp-mobile-search-active #lp-mobile-sheet {
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    bottom: max(4px, calc(env(safe-area-inset-bottom, 0px) - 9px)) !important;
    transform: none !important;
    animation: none !important;
  }

  html.lp-mobile-search-active #lp-mobile-sheet .lp-msheet,
  body.lp-mobile-search-active #lp-mobile-sheet .lp-msheet,
  html.lp-mobile-search-active #lp-mobile-sheet .lp-msheet-head,
  body.lp-mobile-search-active #lp-mobile-sheet .lp-msheet-head,
  html.lp-mobile-search-active #lp-mobile-sheet .lp-msheet-body,
  body.lp-mobile-search-active #lp-mobile-sheet .lp-msheet-body {
    transform: none !important;
    animation: none !important;
  }

  /* Search owns the full-screen blur. The learning-path backdrop should stay off. */
  html.lp-mobile-search-active #lp-mobile-backdrop,
  body.lp-mobile-search-active #lp-mobile-backdrop {
    display: none !important;
    pointer-events: none !important;
    opacity: 0 !important;
    visibility: hidden !important;
  }
}
`;(document.head||document.documentElement).appendChild(st);}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",ensureStyle,{once:true});}else{ensureStyle();}
document.addEventListener("DOMContentSwitch",ensureStyle);})();(function(){const STYLE_ID='lp-mobile-map-header-offset-v2';const STACK_VAR='--lp-mobile-top-stack-offset';const SHEET_VAR='--lp-mobile-sheet-max-h';let rafId=0;function isPhoneLike(){try{return!!(window.matchMedia&&(window.matchMedia('(max-width: 900px)').matches||window.matchMedia('(hover: none) and (pointer: coarse)').matches));}catch(_){return false;}}
function isVisible(el){if(!el)return false;try{const cs=window.getComputedStyle(el);if(!cs)return false;if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity||1)===0)return false;const r=el.getBoundingClientRect();return!!(r&&r.width>0&&r.height>0);}catch(_){return false;}}
function currentTopStackBottom(){if(!isPhoneLike())return 0;let bottom=0;const candidates=[document.querySelector('.md-header'),document.querySelector('.md-tabs')];for(const el of candidates){if(!isVisible(el))continue;try{const rect=el.getBoundingClientRect();const cs=window.getComputedStyle(el);const isPinned=cs.position==='fixed'||(cs.position==='sticky'&&rect.top<=2)||rect.top<=2;if(!isPinned)continue;bottom=Math.max(bottom,Math.round(rect.bottom));}catch(_){}}
return Math.max(0,bottom);}
function sheetTopLimit(stackBottom){return stackBottom+8;}
function applySheetLimit(stackBottom){const sheet=document.getElementById('lp-mobile-sheet');if(!sheet||!isPhoneLike()||!sheet.classList.contains('lp-mounted'))return;try{const rect=sheet.getBoundingClientRect();const pad=parseFloat(window.getComputedStyle(sheet).paddingBottom)||0;const room=Math.round(rect.bottom-pad-sheetTopLimit(stackBottom));if(rect.bottom<=0||room<=0)return;const text=`${Math.max(160, room)}px`;if(sheet.style.getPropertyValue(SHEET_VAR)!==text)sheet.style.setProperty(SHEET_VAR,text);}catch(_){}}
function applyOffset(){try{const host=document.getElementById('lp-mobile-sheet');if(!host)return;const offset=currentTopStackBottom();const text=`${offset}px`;if((host.style.getPropertyValue(STACK_VAR)||'0px')!==text)host.style.setProperty(STACK_VAR,text);applySheetLimit(offset);}catch(_){}}
function scheduleApply(){try{if(rafId)cancelAnimationFrame(rafId);}catch(_){}
rafId=requestAnimationFrame(()=>{rafId=0;applyOffset();});}
function ensureStyle(){if(document.getElementById(STYLE_ID))return;const st=document.createElement('style');st.id=STYLE_ID;st.textContent=`
@media (max-width: 900px), (hover: none) and (pointer: coarse){
  #lp-mobile-sheet .lp-msheet{
    display: flex !important;
    flex-direction: column !important;
    max-height: min(calc(var(--lp-mobile-vv-height, 100svh) - var(${STACK_VAR}, 0px) - max(env(safe-area-inset-bottom, 0px), var(--lp-mobile-vv-bottom-gap, 0px)) - 30px), var(${SHEET_VAR}, 100vh)) !important;
  }

  #lp-mobile-sheet .lp-msheet-body{
    flex: 1 1 auto !important;
    min-height: 0 !important;
  }

  #lp-mobile-sheet.lp-expanded .lp-msheet-body{
    max-height: none !important;
  }

}
`;(document.head||document.documentElement).appendChild(st);}
function mutationTouchesHeaderOffsetHosts(records){const selector='#lp-mobile-sheet';for(const record of records||[]){const target=record&&record.target;if(target&&target.nodeType===1&&target.closest&&target.closest(selector))return true;const nodes=Array.from((record&&record.addedNodes)||[]).concat(Array.from((record&&record.removedNodes)||[]));for(const node of nodes){if(!node||node.nodeType!==1)continue;if((node.matches&&node.matches(selector))||(node.querySelector&&node.querySelector(selector)))return true;}}
return false;}
function run(){ensureStyle();scheduleApply();bindSheetObserver();}
function bindSheetObserver(){try{const sheet=document.getElementById('lp-mobile-sheet');if(!sheet||sheet.__lpSheetLimitObserverBound)return;sheet.__lpSheetLimitObserverBound=true;new MutationObserver(()=>scheduleApply()).observe(sheet,{attributes:true,attributeFilter:['class']});}catch(_){}}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',run,{once:true});}else{run();}
window.addEventListener('resize',scheduleApply,{passive:true});window.addEventListener('orientationchange',scheduleApply,{passive:true});window.addEventListener('pageshow',scheduleApply,{passive:true});try{if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleApply,{passive:true});}catch(_){}
document.addEventListener('DOMContentSwitch',run);try{const mo=new MutationObserver((records)=>{if(mutationTouchesHeaderOffsetHosts(records))run();});if(document.body){mo.observe(document.body,{childList:true});}else{window.addEventListener('DOMContentLoaded',()=>{try{if(document.body)mo.observe(document.body,{childList:true});}catch(_){}},{once:true});}}catch(_){}})();(function(){"use strict";const STYLE_ID="lp-final-panel-drawer-restore-v5";const COVER_ID="lp-drawer-dim-cover";const OLD_STYLE_IDS=["lp-final-panel-drawer-restore-v1","lp-final-panel-drawer-restore-v2","lp-final-panel-drawer-restore-v3","lp-final-panel-drawer-restore-v4"];const STATE={timers:[],raf:0,bound:false,coverBound:false};function isPhoneOrMobileDrawerViewport(){try{if(!window.matchMedia)return false;return!!(window.matchMedia("(max-width: 900px)").matches||window.matchMedia("(pointer: coarse)").matches||window.matchMedia("(hover: none)").matches);}catch(_){return(window.innerWidth||0)<=900;}}
function getDrawerToggle(){return(document.querySelector('input.md-toggle[data-md-toggle="drawer"]')||document.querySelector('input#__drawer')||document.querySelector('#__drawer')||document.querySelector('[data-md-toggle="drawer"]')||null);}
function isDrawerOpen(){try{const t=getDrawerToggle();if(t&&typeof t.checked==="boolean")return!!t.checked;const html=document.documentElement;const body=document.body;return!!((html&&html.classList&&(html.classList.contains("md-sidebar--active")||html.classList.contains("md-nav--active")))||(body&&body.classList&&(body.classList.contains("md-sidebar--active")||body.classList.contains("md-nav--active"))));}catch(_){return false;}}
function isSearchActive(){try{const html=document.documentElement;const body=document.body;const toggle=document.querySelector('input.md-toggle[data-md-toggle="search"], input#__search, #__search');return!!((toggle&&toggle.checked)||(html&&html.classList&&html.classList.contains("md-search--active"))||(body&&body.classList&&body.classList.contains("md-search--active")));}catch(_){return false;}}
function hasLpModalLock(){try{const body=document.body;if(body&&body.classList&&body.classList.contains("lp-modal-open"))return true;return["lp-map-modal","lp-gps-modal"].some((id)=>{const el=document.getElementById(id);return!!(el&&el.classList&&el.classList.contains("lp-open"));});}catch(_){return false;}}
function ensureStyle(){OLD_STYLE_IDS.forEach((id)=>{const old=document.getElementById(id);if(old&&old.parentNode){try{old.parentNode.removeChild(old);}catch(_){}}});let st=document.getElementById(STYLE_ID);if(st)return;st=document.createElement("style");st.id=STYLE_ID;(document.head||document.documentElement).appendChild(st);st.textContent=`
@media (min-width: 901px){
  .md-sidebar--secondary.lp-secondary-host-active,
  .lp-secondary-fallback{
    display:block !important;
    visibility:visible !important;
    opacity:1 !important;
    width:15.5rem !important;
    flex:0 0 15.5rem !important;
    max-width:15.5rem !important;
    order:3 !important;
    box-sizing:border-box !important;
  }
  .md-sidebar--secondary.lp-secondary-host-active .md-nav--secondary{ display:none !important; }
  .md-sidebar--secondary.lp-secondary-host-active .md-sidebar__inner,
  .lp-secondary-fallback .md-sidebar__inner{ display:block !important; visibility:visible !important; }
  .lp-secondary-fallback{ position:relative !important; padding:0 .6rem !important; }
  .lp-secondary-fallback .md-sidebar__scrollwrap{ height:auto !important; max-height:none !important; overflow:visible !important; }
  .lp-secondary-fallback .md-sidebar__inner{
    position:sticky !important;
    top:4.8rem !important;
    max-height:calc(100vh - 5.2rem) !important;
    overflow:auto !important;
    scrollbar-gutter:stable;
  }
}
@media (max-width: 900px){ .lp-secondary-fallback{ display:none !important; } }

@media (max-width: 900px), (pointer: coarse){
  html.lp-drawer-open #lp-mobile-sheet,
  body.lp-drawer-open #lp-mobile-sheet,
  html.lp-drawer-open #lp-mobile-backdrop,
  body.lp-drawer-open #lp-mobile-backdrop{
    display:none !important;
    visibility:hidden !important;
    pointer-events:none !important;
    opacity:0 !important;
  }

  html.lp-drawer-open,
  body.lp-drawer-open,
  html.lp-drawer-open .md-container,
  html.lp-drawer-open .md-main,
  html.lp-drawer-open .md-page,
  body.lp-drawer-open .md-container,
  body.lp-drawer-open .md-main,
  body.lp-drawer-open .md-page{
    background:var(--md-default-bg-color) !important;
  }

  /* Kill old pseudo-element based safe-area patches. They caused the bottom white/blank strip. */
  html.lp-drawer-open::before,
  html.lp-drawer-open::after,
  body.lp-drawer-open::before,
  body.lp-drawer-open::after{
    content:none !important;
    display:none !important;
  }

  /* Do not rely on Material's own overlay; it can stop above the iOS bottom bar. */
  html.lp-drawer-open .md-overlay,
  html.lp-drawer-open .md-drawer__overlay,
  html.lp-drawer-open .md-sidebar__overlay,
  body.lp-drawer-open .md-overlay,
  body.lp-drawer-open .md-drawer__overlay,
  body.lp-drawer-open .md-sidebar__overlay{
    display:none !important;
    visibility:hidden !important;
    opacity:0 !important;
    pointer-events:none !important;
  }

  html.lp-drawer-open .md-header,
  html.lp-drawer-open .md-tabs,
  body.lp-drawer-open .md-header,
  body.lp-drawer-open .md-tabs{
    z-index:2147482600 !important;
    isolation:isolate !important;
  }

  html.lp-drawer-open .md-sidebar--primary,
  body.lp-drawer-open .md-sidebar--primary{
    z-index:2147482500 !important;
    background:var(--md-default-bg-color) !important;
    height:var(--lp-drawer-sidebar-height, calc(100dvh + 96px)) !important;
    min-height:var(--lp-drawer-sidebar-height, calc(100dvh + 96px)) !important;
    max-height:none !important;
    padding-bottom:max(24px, env(safe-area-inset-bottom, 0px), var(--lp-mobile-vv-bottom-gap, 0px)) !important;
    box-sizing:border-box !important;
  }

  html.lp-drawer-open .md-sidebar--primary .md-sidebar__scrollwrap,
  html.lp-drawer-open .md-sidebar--primary .md-sidebar__inner,
  body.lp-drawer-open .md-sidebar--primary .md-sidebar__scrollwrap,
  body.lp-drawer-open .md-sidebar--primary .md-sidebar__inner{
    background:var(--md-default-bg-color) !important;
    min-height:var(--lp-drawer-sidebar-height, calc(100dvh + 96px)) !important;
    padding-bottom:max(24px, env(safe-area-inset-bottom, 0px), var(--lp-mobile-vv-bottom-gap, 0px)) !important;
    box-sizing:border-box !important;
  }

  #${COVER_ID}{
    position:fixed !important;
    display:none !important;
    left:var(--lp-drawer-cover-left, 0px) !important;
    top:var(--lp-drawer-cover-top, 0px) !important;
    width:var(--lp-drawer-cover-width, 100vw) !important;
    height:var(--lp-drawer-cover-height, calc(100dvh + 128px)) !important;
    min-height:calc(100dvh + 96px) !important;
    background:rgba(0,0,0,.55) !important;
    z-index:2147482400 !important;
    opacity:1 !important;
    visibility:visible !important;
    pointer-events:auto !important;
    touch-action:none !important;
    -webkit-tap-highlight-color:transparent !important;
    border:0 !important;
    margin:0 !important;
    padding:0 !important;
    transform:none !important;
    backdrop-filter:none !important;
    -webkit-backdrop-filter:none !important;
  }

  html.lp-drawer-open #${COVER_ID},
  body.lp-drawer-open #${COVER_ID},
  #${COVER_ID}.is-open{
    display:block !important;
  }
}
`;}
function ensureCover(){let cover=document.getElementById(COVER_ID);if(!cover){cover=document.createElement("div");cover.id=COVER_ID;cover.setAttribute("aria-hidden","true");cover.hidden=true;(document.body||document.documentElement).appendChild(cover);}
if(!STATE.coverBound){STATE.coverBound=true;const close=function(e){try{if(!isPhoneOrMobileDrawerViewport()||!isDrawerOpen())return;if(e&&e.cancelable)e.preventDefault();if(e&&typeof e.stopPropagation==="function")e.stopPropagation();if(e&&typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();closeDrawerAndCleanup();}catch(_){}};cover.addEventListener("pointerdown",close,{passive:false,capture:true});cover.addEventListener("touchstart",close,{passive:false,capture:true});cover.addEventListener("click",close,{passive:false,capture:true});}
return cover;}
function setCoverOpen(open){try{const cover=ensureCover();const state=open?"1":"0";if(cover.dataset.lpOpenState===state)return;cover.dataset.lpOpenState=state;cover.hidden=!open;cover.classList.toggle("is-open",!!open);cover.style.setProperty("display",open?"block":"none","important");cover.style.setProperty("pointer-events",open?"auto":"none","important");cover.style.setProperty("visibility",open?"visible":"hidden","important");cover.style.setProperty("opacity",open?"1":"0","important");}catch(_){}}
function visibleBottomOfTopChrome(){let bottom=0;[".md-header",".md-tabs","#current-course-bar"].forEach((sel)=>{try{const el=document.querySelector(sel);if(!el||!el.getBoundingClientRect)return;const cs=window.getComputedStyle(el);if(!cs||cs.display==="none"||cs.visibility==="hidden")return;const r=el.getBoundingClientRect();if(r&&r.width>0&&r.height>0)bottom=Math.max(bottom,Math.round(r.bottom||0));}catch(_){}});return Math.max(0,bottom);}
function syncViewportVars(){try{const root=document.documentElement;if(!root||!root.style)return;const de=document.documentElement;const vv=window.visualViewport;const winW=Math.max(0,Math.round(window.innerWidth||de.clientWidth||0));const winH=Math.max(0,Math.round(window.innerHeight||de.clientHeight||0));const vvW=Math.max(0,Math.round((vv&&vv.width)||winW||0));const vvH=Math.max(0,Math.round((vv&&vv.height)||winH||0));const vvTop=Math.max(0,Math.round((vv&&vv.offsetTop)||0));const bottomGap=vv?Math.max(0,Math.round((window.innerHeight||winH||0)-((vv.height||0)+(vv.offsetTop||0)))):0;window.__lpSetViewportVars([["--lp-mobile-vv-height",vvH+"px"],["--lp-mobile-vv-bottom-gap",bottomGap+"px"],]);}catch(_){}}
function syncDrawerCoverMetrics(){try{syncViewportVars();const de=document.documentElement;if(!de)return;const vv=window.visualViewport;const winW=Math.max(0,Math.round(window.innerWidth||de.clientWidth||0));const winH=Math.max(0,Math.round(window.innerHeight||de.clientHeight||0));const vvW=Math.max(0,Math.round((vv&&vv.width)||winW||0));const vvH=Math.max(0,Math.round((vv&&vv.height)||winH||0));const vvTop=Math.max(0,Math.round((vv&&vv.offsetTop)||0));const bottomGap=vv?Math.max(0,Math.round((window.innerHeight||winH||0)-((vv.height||0)+(vv.offsetTop||0)))):0;const viewportW=Math.max(winW,vvW,de.clientWidth||0);const viewportH=Math.max(winH,vvH+vvTop+bottomGap,de.clientHeight||0);const sidebar=document.querySelector(".md-sidebar--primary");let top=visibleBottomOfTopChrome();let left=0;if(sidebar&&sidebar.getBoundingClientRect){const r=sidebar.getBoundingClientRect();if(r&&r.width>0&&r.height>0){top=Math.max(0,Math.round(r.top||top||0));left=Math.max(0,Math.round(r.right||r.width||0));}}
if(!left||left<24){const fallback=Math.round(Math.min(viewportW*0.72,Math.max(280,viewportW*0.62)));left=Math.max(0,Math.min(viewportW,fallback));}
top=Math.max(0,Math.min(top,Math.max(0,viewportH-1)));left=Math.max(0,Math.min(left,viewportW));const extra=Math.max(96,bottomGap+64);const coverW=Math.max(0,viewportW-left);const coverH=Math.max(0,viewportH-top+extra);const sidebarH=Math.max(0,viewportH-top+extra);setDrawerVars({"--lp-drawer-cover-left":left+"px","--lp-drawer-cover-top":top+"px","--lp-drawer-cover-width":coverW+"px","--lp-drawer-cover-height":coverH+"px","--lp-drawer-sidebar-height":sidebarH+"px"});}catch(_){}}
function setDrawerVars(values){const cover=document.getElementById(COVER_ID);const drawer=values?window.__lpShownDrawer():document.querySelector(".md-sidebar--primary");[[cover,"--lp-drawer-cover-left"],[cover,"--lp-drawer-cover-top"],[cover,"--lp-drawer-cover-width"],[cover,"--lp-drawer-cover-height"],[drawer,"--lp-drawer-cover-width"],[drawer,"--lp-drawer-sidebar-height"]].forEach(([box,name])=>{if(!box||!box.style)return;const value=values?values[name]:"";if(box.style.getPropertyValue(name)===value)return;if(value)box.style.setProperty(name,value);else box.style.removeProperty(name);});}
function syncDrawerClass(){try{ensureStyle();const open=!!(isPhoneOrMobileDrawerViewport()&&isDrawerOpen());const html=document.documentElement;const body=document.body;if(html&&html.classList)html.classList.toggle("lp-drawer-open",open);if(body&&body.classList)body.classList.toggle("lp-drawer-open",open);if(open){syncDrawerCoverMetrics();setCoverOpen(true);try{const sheet=document.getElementById("lp-mobile-sheet");const folded=!!sheet&&/\blp-collapsed\b/.test(sheet.className)&&!/\blp-(expanded|animating|panel-opening|panel-closing)\b/.test(sheet.className);const api=window.MkLP||{};if(!folded){if(typeof api.lpSetMobileSheetExpandedImmediate==="function")api.lpSetMobileSheetExpandedImmediate(false);if(typeof api.lpSetMobileSheetScrollGuards==="function")api.lpSetMobileSheetScrollGuards(false);}}catch(_){}}else{setCoverOpen(false);}}catch(_){}}
function clearInlineLockStyles(el){if(!el||!el.style)return;["overflow","overflow-x","overflow-y","position","top","left","right","bottom","inset","height","min-height","max-height","width","min-width","max-width","touch-action","overscroll-behavior","overscroll-behavior-y","padding-right","padding-bottom","margin-right","margin-bottom","transform","transition","animation","-webkit-overflow-scrolling"].forEach((prop)=>{try{el.style.removeProperty(prop);}catch(_){}});}
function clearDrawerVars(){try{setDrawerVars(null);}catch(_){}}
function shouldClearAfterClose(){if(!isPhoneOrMobileDrawerViewport())return false;if(isDrawerOpen())return false;if(isSearchActive())return false;if(hasLpModalLock())return false;return true;}
function clearDrawerArtifactsNow(){try{syncViewportVars();syncDrawerClass();if(!shouldClearAfterClose())return;const html=document.documentElement;const body=document.body;const topSrc=(body&&body.style&&body.style.top)||(html&&html.style&&html.style.top)||"";const lockedY=/-?\d+px/.test(topSrc)?Math.abs(parseInt(topSrc,10)):0;setCoverOpen(false);clearDrawerVars();document.querySelectorAll("[data-md-scrollfix]").forEach((el)=>{try{el.removeAttribute("data-md-scrollfix");}catch(_){}});try{html&&html.removeAttribute&&html.removeAttribute("data-md-scrollfix");}catch(_){}
try{body&&body.removeAttribute&&body.removeAttribute("data-md-scrollfix");}catch(_){}
["lp-drawer-open","md-sidebar--active","md-nav--active","md-overlay--active","md-dialog--active"].forEach((cls)=>{try{html&&html.classList&&html.classList.remove(cls);}catch(_){}
try{body&&body.classList&&body.classList.remove(cls);}catch(_){}});[html,body].forEach(clearInlineLockStyles);document.querySelectorAll(".md-container, .md-main, .md-content, .md-grid, .md-page, .md-sidebar, .md-sidebar__inner, .md-sidebar__scrollwrap").forEach(clearInlineLockStyles);document.querySelectorAll(".md-overlay, .md-drawer__overlay, .md-sidebar__overlay").forEach((el)=>{if(!el||!el.style)return;try{el.style.setProperty("display","none","important");}catch(_){}
try{el.style.setProperty("pointer-events","none","important");}catch(_){}
try{el.style.setProperty("opacity","0","important");}catch(_){}
try{el.style.setProperty("visibility","hidden","important");}catch(_){}});try{const sheet=document.getElementById("lp-mobile-sheet");if(sheet&&sheet.style){["display","visibility","opacity","pointer-events"].forEach((prop)=>{try{sheet.style.removeProperty(prop);}catch(_){}});}}catch(_){}
if(lockedY>0){try{window.scrollTo(0,lockedY);}catch(_){}}}catch(_){}}
function clearTimers(){STATE.timers.forEach((id)=>{try{clearTimeout(id);}catch(_){}});STATE.timers=[];if(STATE.raf){try{cancelAnimationFrame(STATE.raf);}catch(_){}STATE.raf=0;}}
function openSyncBurst(){clearTimers();[0,16,50,100,180,320,520].forEach((delay)=>{const id=setTimeout(()=>{if(!isDrawerOpen())return;syncDrawerClass();},delay);STATE.timers.push(id);});STATE.raf=requestAnimationFrame(()=>{requestAnimationFrame(()=>{STATE.raf=0;if(!isDrawerOpen())return;syncDrawerClass();});});}
function cleanupBurst(){clearTimers();[0,40,100,180,320,520,820,1200,1700].forEach((delay)=>{const id=setTimeout(clearDrawerArtifactsNow,delay);STATE.timers.push(id);});STATE.raf=requestAnimationFrame(()=>{requestAnimationFrame(()=>{STATE.raf=0;clearDrawerArtifactsNow();});});}
function closeDrawerAndCleanup(){try{const drawer=getDrawerToggle();if(drawer&&typeof drawer.checked==="boolean"&&drawer.checked){drawer.checked=false;try{drawer.dispatchEvent(new Event("change",{bubbles:true}));}catch(_){}}
syncDrawerClass();cleanupBurst();}catch(_){}}
function bindDrawer(){const drawer=getDrawerToggle();if(!drawer||drawer.dataset.lpFinalDrawerRestoreBound==="v5")return;drawer.dataset.lpFinalDrawerRestoreBound="v5";drawer.addEventListener("change",()=>{ensureStyle();if(!isDrawerOpen())syncViewportVars();syncDrawerClass();if(drawer.checked)openSyncBurst();else cleanupBurst();});}
function closeDrawerFromOutsideTap(e){try{if(!isPhoneOrMobileDrawerViewport())return;if(!isDrawerOpen())return;const tgt=e&&e.target;if(!tgt||!tgt.closest)return;if(tgt.closest(".md-sidebar--primary"))return;if(tgt.closest('label[for="__drawer"], [data-md-toggle="drawer"], .md-header__button[for="__drawer"]'))return;if(tgt.closest("#lp-map-modal, #lp-gps-modal"))return;if(e.cancelable)e.preventDefault();if(typeof e.stopPropagation==="function")e.stopPropagation();if(typeof e.stopImmediatePropagation==="function")e.stopImmediatePropagation();closeDrawerAndCleanup();}catch(_){}}
function boot(){ensureStyle();ensureCover();if(!isDrawerOpen())requestAnimationFrame(syncViewportVars);syncDrawerClass();bindDrawer();if(isDrawerOpen())openSyncBurst();if(!STATE.bound){STATE.bound=true;document.addEventListener("pointerdown",closeDrawerFromOutsideTap,{passive:false,capture:true});document.addEventListener("click",closeDrawerFromOutsideTap,{passive:false,capture:true});["resize","orientationchange","pageshow"].forEach((ev)=>window.addEventListener(ev,()=>{if(!isDrawerOpen())syncViewportVars();syncDrawerClass();},{passive:true}));try{if(window.visualViewport){window.visualViewport.addEventListener("resize",()=>{if(!isDrawerOpen())syncViewportVars();syncDrawerClass();},{passive:true});window.visualViewport.addEventListener("scroll",()=>{if(!isDrawerOpen())return;syncDrawerClass();},{passive:true});}}catch(_){}
document.addEventListener("DOMContentSwitch",boot);}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();})();(function(){"use strict";const STYLE_ID="lp-mobile-drawer-keep-sheet-visible-v1";function ensureStyle(){if(document.getElementById(STYLE_ID))return;const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
@media (max-width: 768px), (pointer: coarse) {
  html.lp-drawer-open #lp-mobile-sheet.lp-mounted,
  body.lp-drawer-open #lp-mobile-sheet.lp-mounted{
    display:block !important;
    visibility:visible !important;
    opacity:1 !important;
    pointer-events:none !important;
    transform:none !important;
    animation:none !important;
  }

  html.lp-drawer-open #lp-mobile-sheet.lp-mounted .lp-msheet,
  body.lp-drawer-open #lp-mobile-sheet.lp-mounted .lp-msheet{
    visibility:visible !important;
    opacity:1 !important;
    transform:none !important;
    animation:none !important;
    pointer-events:none !important;
  }

  html.lp-drawer-open #lp-mobile-backdrop,
  body.lp-drawer-open #lp-mobile-backdrop{
    display:none !important;
    visibility:hidden !important;
    opacity:0 !important;
    pointer-events:none !important;
  }
}
`;(document.head||document.documentElement).appendChild(st);}
function run(){ensureStyle();}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",run,{once:true});}else{run();}
document.addEventListener("DOMContentSwitch",run);})();(function(){const LP_MAP_MODAL_IDS=['lp-map-modal','lp-gps-modal'];function lpMapModalIsOpen(modal){if(!modal||!modal.classList)return false;if(!modal.classList.contains('lp-open'))return false;if(modal.hidden)return false;if(modal.style&&modal.style.display==='none')return false;return true;}
function openMapModals(){const open=[];try{for(let i=0;i<LP_MAP_MODAL_IDS.length;i++){const modal=document.getElementById(LP_MAP_MODAL_IDS[i]);if(lpMapModalIsOpen(modal))open.push(modal);}
const cmm=document.getElementById('mk-course-mastery-map-modal');if(cmm&&!cmm.hidden)open.push(cmm);}catch(_){}
return open;}
function lpTopLevelHost(node){let el=node;while(el&&el.parentElement&&el.parentElement!==document.body)el=el.parentElement;return(el&&el.parentElement===document.body)?el:null;}
function lpStacksAboveMaps(target,maps){try{const host=lpTopLevelHost(target);if(!host)return false;if(host.localName==='dialog'&&host.matches(':modal'))return true;const cs=window.getComputedStyle(host);if(!cs||cs.position==='static')return false;const z=parseInt(cs.zIndex,10);if(!Number.isFinite(z))return false;let topMapZ=0;for(let i=0;i<maps.length;i++){const mz=parseInt(window.getComputedStyle(maps[i]).zIndex,10);if(Number.isFinite(mz)&&mz>topMapZ)topMapZ=mz;}
return z>topMapZ;}catch(_){return false;}}
function clickThroughGuard(e,passive){try{const maps=openMapModals();if(!maps.length)return;const target=e&&e.target;if(target&&target.nodeType===1){for(let i=0;i<maps.length;i++){if(maps[i]===target||maps[i].contains(target))return;}
if(lpStacksAboveMaps(target,maps))return;}
if(!passive&&e&&e.cancelable)e.preventDefault();if(e){e.stopPropagation();if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();}
return false;}catch(_){}}
function clickThroughGuardPassive(e){return clickThroughGuard(e,true);}
['pointerdown','pointerup','pointercancel','mousedown','mouseup','click','auxclick','dblclick','contextmenu'].forEach((type)=>{try{window.addEventListener(type,clickThroughGuard,{capture:true,passive:false});}catch(_){}
try{document.addEventListener(type,clickThroughGuard,{capture:true,passive:false});}catch(_){}});['touchstart','touchend','touchcancel'].forEach((type)=>{try{window.addEventListener(type,clickThroughGuardPassive,{capture:true,passive:true});}catch(_){}
try{document.addEventListener(type,clickThroughGuardPassive,{capture:true,passive:true});}catch(_){}});})();(function(){"use strict";const STYLE_ID="lp-mobile-sheet-header-and-baseline-fix-v1";function ensureStyle(){if(document.getElementById(STYLE_ID))return;const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
@media (max-width: 768px), (pointer: coarse) {
  /* Docked baseline (2026-10-20): was safe area + 18px, which left a wide gap
     above iOS 26 Safari's floating address bar. The safe area already clears
     the home indicator, so tuck 9px into it, never closer than 4px to the
     viewport edge (keeps the lower shadow on screen where the inset is 0).
     wiki-guides.css and mastery-widget.css stack their buttons on this line. */
  #lp-mobile-sheet{
    --lp-msheet-bottom: max(4px, calc(env(safe-area-inset-bottom, 0px) - 9px));
    bottom: var(--lp-msheet-bottom) !important;
  }

  #lp-mobile-sheet.lp-expanded,
  #lp-mobile-sheet.lp-animating{
    top: 0 !important;
    bottom: var(--lp-msheet-bottom) !important;
    min-height: 0 !important;
    height: auto !important;
    padding: 0 12px !important;
    display: flex !important;
    align-items: flex-end !important;
    justify-content: center !important;
  }

  #lp-mobile-sheet.lp-expanded .lp-msheet,
  #lp-mobile-sheet.lp-animating .lp-msheet,
  #lp-mobile-sheet.lp-collapsed .lp-msheet{
    margin-bottom: 0 !important;
  }

  /* Do not allow the whole header to behave like a giant toggle. */
  #lp-mobile-sheet .lp-msheet-head,
  #lp-mobile-sheet .lp-msheet-txt,
  #lp-mobile-sheet .lp-msheet-title,
  #lp-mobile-sheet .lp-msheet-sub{
    pointer-events: none !important;
    cursor: default !important;
  }

  #lp-mobile-sheet .lp-msheet-actions,
  #lp-mobile-sheet .lp-msheet-actions *,
  #lp-mobile-sheet [data-lp-ms-toggle],
  #lp-mobile-sheet [data-lp-ms-openmap],
  #lp-mobile-sheet [data-lp-ms-static],
  #lp-mobile-sheet [data-lp-ms-static] *{
    pointer-events: auto !important;
  }
}
`;(document.head||document.documentElement).appendChild(st);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ensureStyle,{once:true});else ensureStyle();try{document.addEventListener("DOMContentSwitch",ensureStyle);}catch(_){}
try{window.addEventListener("pageshow",ensureStyle,{passive:true});}catch(_){}})();(function(){"use strict";const BUILD="lp-desktop-panel-right-shift-v4-remount-stable";const STYLE_ID="lp-desktop-panel-right-shift-v4";const RAIL_SHIFT_VAR="--lp-desktop-panel-right-shift-current";const PANEL_SHIFT_VAR="--lp-panel-right-shift";const OLD_STYLE_IDS=["lp-desktop-panel-right-shift-v1","lp-desktop-panel-right-shift-v2","lp-desktop-panel-right-shift-v3"];const TARGET_SCROLLBAR_GAP_PX=30;const TARGET_VIEWPORT_GAP_PX=52;const MIN_RIGHT_GAP_PX=18;const MAX_SHIFT_PX=96;const MIN_PANEL_WIDTH_PX=180;const SHIFT_EPSILON_PX=0.5;if(window.__lpDesktopPanelRightShiftPatchBuild===BUILD){try{if(typeof window.__lpDesktopPanelRightShiftApplyNow==="function"){window.__lpDesktopPanelRightShiftApplyNow();}else if(typeof window.__lpDesktopPanelRightShiftSchedule==="function"){window.__lpDesktopPanelRightShiftSchedule();}}catch(_){}
return;}
window.__lpDesktopPanelRightShiftPatchBuild=BUILD;const state={raf:0,bound:false,observer:null,};function clamp(n,min,max){n=Number(n)||0;return Math.max(min,Math.min(max,n));}
function isDesktopViewport(){try{return!!(window.matchMedia&&window.matchMedia("(min-width: 901px)").matches);}catch(_){return(window.innerWidth||0)>=901;}}
function viewportRightEdge(){try{return Math.max(0,Number(document.documentElement&&document.documentElement.clientWidth)||0,Number(window.innerWidth)||0);}catch(_){return Number(window.innerWidth)||0;}}
function visibleRect(el){try{if(!el||!el.getBoundingClientRect)return null;const r=el.getBoundingClientRect();if(!r||r.width<=2||r.height<=2)return null;return r;}catch(_){return null;}}
function parsePx(raw){const n=parseFloat(String(raw||"0"));return Number.isFinite(n)?n:0;}
function shiftRails(){try{return Array.from(document.querySelectorAll(".md-sidebar--secondary"));}catch(_){return[];}}
function railShiftPx(panel){try{const rail=(panel&&panel.closest&&panel.closest(".md-sidebar--secondary"))||shiftRails()[0];return rail?parsePx(rail.style.getPropertyValue(RAIL_SHIFT_VAR)):0;}catch(_){return 0;}}
function writeRailShift(px){shiftRails().forEach(function(rail){try{if(rail.style.getPropertyValue(RAIL_SHIFT_VAR)!==px)rail.style.setProperty(RAIL_SHIFT_VAR,px);}catch(_){}});}
function readCurrentShiftPx(panel){try{if(!panel)return railShiftPx();const inlineRaw=panel.style&&panel.style.getPropertyValue?panel.style.getPropertyValue(PANEL_SHIFT_VAR):"";const computedRaw=inlineRaw||(window.getComputedStyle(panel).getPropertyValue(PANEL_SHIFT_VAR)||"");const n=parsePx(computedRaw);return Number.isFinite(n)?n:railShiftPx(panel);}catch(_){return railShiftPx(panel);}}
function writeShiftPx(panel,shift){writeRailShift(`${clamp(Math.round(Number(shift) || 0), 0, MAX_SHIFT_PX)}px`);try{if(panel&&panel.style&&panel.style.getPropertyValue(PANEL_SHIFT_VAR)){panel.style.removeProperty(PANEL_SHIFT_VAR);}}catch(_){}}
function panelRightLimit(panel){try{const scrollwrap=panel&&panel.closest?panel.closest(".md-sidebar__scrollwrap"):null;const sr=visibleRect(scrollwrap);if(sr){const sw=Math.max(0,Number(scrollwrap.offsetWidth||0)-Number(scrollwrap.clientWidth||0));return{right:Math.min(viewportRightEdge(),sr.right-sw-2),source:"scrollwrap"};}}catch(_){}
try{const rail=panel&&panel.closest?panel.closest(".md-sidebar--secondary, .lp-secondary-fallback"):null;const rr=visibleRect(rail);if(rr)return{right:Math.min(viewportRightEdge(),rr.right-2),source:"rail"};}catch(_){}
return{right:viewportRightEdge(),source:"viewport"};}
function articleRightEdge(){try{const el=document.querySelector(".md-content__inner")||document.querySelector(".md-content");const r=visibleRect(el);return r?Number(r.right):NaN;}catch(_){return NaN;}}
function panelIsInDesktopRail(panel){if(!panel||!panel.isConnected)return false;if(!isDesktopViewport())return false;try{if(panel.closest&&panel.closest("#lp-mobile-sheet"))return false;}catch(_){}
try{if(!panel.closest||!panel.closest(".md-sidebar--secondary, .lp-secondary-fallback"))return false;}catch(_){return false;}
try{const cs=window.getComputedStyle(panel);if(!cs||cs.display==="none"||cs.visibility==="hidden")return false;}catch(_){}
return true;}
function ensureStyle(){OLD_STYLE_IDS.forEach(function(id){try{const old=document.getElementById(id);if(old&&old.parentNode)old.parentNode.removeChild(old);}catch(_){}});let st=document.getElementById(STYLE_ID);if(!st){st=document.createElement("style");st.id=STYLE_ID;(document.head||document.documentElement).appendChild(st);}
const css=`
@media (min-width: 901px){
  .md-sidebar--secondary.lp-secondary-host-active #lp-side-panel,
  .lp-secondary-fallback #lp-side-panel{
    ${PANEL_SHIFT_VAR}: var(${RAIL_SHIFT_VAR}, 0px);
    transform: translate3d(var(${PANEL_SHIFT_VAR}), 0, 0) !important;
    transform-origin: top right !important;
    transition: none !important;
    will-change: transform;
  }

  /* Let the card move into the empty visual gutter without moving the scrollbar. */
  .md-sidebar--secondary.lp-secondary-host-active,
  .lp-secondary-fallback,
  .lp-secondary-fallback .md-sidebar__scrollwrap{
    overflow-x: visible !important;
  }
}

@media (max-width: 900px){
  #lp-side-panel{
    ${PANEL_SHIFT_VAR}: 0px !important;
    transform: none !important;
    transition: none !important;
    will-change: auto !important;
  }
}
`;if(st.textContent!==css)st.textContent=css;}
function syncPanelRightShift(){state.raf=0;ensureStyle();const panel=document.getElementById("lp-side-panel");if(!panel)return;if(!panelIsInDesktopRail(panel)){writeRailShift("0px");try{panel.style.removeProperty(PANEL_SHIFT_VAR);}catch(_){}
return;}
try{const rect=panel.getBoundingClientRect();if(!rect||rect.width<MIN_PANEL_WIDTH_PX)return;const currentShift=readCurrentShiftPx(panel);const naturalRight=Number(rect.right)-currentShift;const naturalLeft=Number(rect.left)-currentShift;const limit=panelRightLimit(panel);const limitRight=limit&&Number(limit.right);const rightRoom=limitRight-naturalRight;const articleRight=articleRightEdge();const leftGap=naturalLeft-articleRight;let shift;if(Number.isFinite(leftGap)){shift=Math.round((rightRoom-leftGap)/2);}else{const targetGap=limit&&limit.source==="viewport"?TARGET_VIEWPORT_GAP_PX:TARGET_SCROLLBAR_GAP_PX;shift=Math.round(rightRoom-targetGap);}
shift=clamp(shift,0,MAX_SHIFT_PX);if(limitRight-(naturalRight+shift)<MIN_RIGHT_GAP_PX){shift=clamp(Math.round(rightRoom-MIN_RIGHT_GAP_PX),0,MAX_SHIFT_PX);}
if(Math.abs(shift-railShiftPx(panel))>=SHIFT_EPSILON_PX){writeShiftPx(panel,shift);}else{try{if(panel.style&&panel.style.getPropertyValue(PANEL_SHIFT_VAR))panel.style.removeProperty(PANEL_SHIFT_VAR);}catch(_){}}}catch(_){}}
function scheduleSync(){if(state.raf)return;const cb=function(){syncPanelRightShift();};state.raf=window.requestAnimationFrame?window.requestAnimationFrame(cb):window.setTimeout(cb,16);}
function applyNow(){if(state.raf){try{window.cancelAnimationFrame?window.cancelAnimationFrame(state.raf):window.clearTimeout(state.raf);}catch(_){}
state.raf=0;}
syncPanelRightShift();}
function bind(){if(state.bound)return;state.bound=true;["resize","orientationchange","pageshow","load"].forEach(function(ev){try{window.addEventListener(ev,scheduleSync,{passive:true});}catch(_){}});try{document.addEventListener("DOMContentSwitch",scheduleSync);}catch(_){}
try{window.addEventListener("conceptMasteryChanged",scheduleSync,{passive:true});}catch(_){}
try{state.observer=new MutationObserver(function(mutations){for(const m of mutations){if(!m||!m.addedNodes)continue;for(const node of m.addedNodes){if(!node||node.nodeType!==1)continue;if((node.id==="lp-side-panel")||(node.querySelector&&node.querySelector("#lp-side-panel"))||(node.classList&&(node.classList.contains("lp-secondary-fallback")||node.classList.contains("lp-secondary-host-active")))){applyNow();return;}}}});const startObserver=function(){try{if(document.body)state.observer.observe(document.body,{childList:true,subtree:true});}catch(_){}};if(document.body)startObserver();else document.addEventListener("DOMContentLoaded",startObserver,{once:true});}catch(_){}}
try{window.__lpDesktopPanelRightShiftSchedule=scheduleSync;}catch(_){}
try{window.__lpDesktopPanelRightShiftApplyNow=applyNow;}catch(_){}
ensureStyle();bind();if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applyNow,{once:true});else applyNow();try{window.setTimeout(applyNow,120);}catch(_){}
try{window.setTimeout(applyNow,600);}catch(_){}})();(function(){try{if(document.getElementById('lp-h1-route-currentcolor-v28'))return;const st=document.createElement('style');st.id='lp-h1-route-currentcolor-v28';st.textContent=`
      article.md-content__inner .lp-h1-routebar{
        --lp-h1-route-ink: var(--md-default-fg-color);
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-target{
        color: var(--lp-h1-route-ink, var(--md-default-fg-color)) !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow svg,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow svg *,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop svg,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop svg *{
        color: currentColor !important;
        stroke: currentColor !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg [fill]:not([fill="none"]),
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow svg [fill]:not([fill="none"]),
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop svg [fill]:not([fill="none"]){
        fill: currentColor !important;
      }
    `;(document.head||document.documentElement).appendChild(st);}catch(_){}})();(function(){try{if(document.getElementById('lp-route-icon-currentcolor-v27'))return;const st=document.createElement('style');st.id='lp-route-icon-currentcolor-v27';st.textContent=`
      html[data-md-color-scheme="slate"] .lp-routebar svg,
      html[data-md-color-scheme="slate"] .lp-routebar svg *,
      body[data-md-color-scheme="slate"] .lp-routebar svg,
      body[data-md-color-scheme="slate"] .lp-routebar svg *{
        color:#fff !important;
        stroke:#fff !important;
      }
      html[data-mk-color-scheme="slate"] .lp-routebar svg [fill]:not([fill="none"]){
        fill:#fff !important;
      }
    `;(document.head||document.documentElement).appendChild(st);}catch(_){}})();(function(){try{if(document.getElementById('lp-h1-route-mobile-end-frame-v29'))return;const st=document.createElement('style');st.id='lp-h1-route-mobile-end-frame-v29';st.textContent=`
      article.md-content__inner .lp-h1-routebar{
        --lp-h1-route-ink: var(--md-typeset-a-color, var(--md-accent-fg-color, var(--md-default-fg-color)));
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-target{
        color: var(--lp-h1-route-ink, var(--md-typeset-a-color, var(--md-default-fg-color))) !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg{
        color: var(--lp-h1-route-ink, var(--md-typeset-a-color, var(--md-default-fg-color))) !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg path,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop.is-current .lp-h1-route-marker-svg path{
        fill: currentColor !important;
        stroke: none !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow{
        color: var(--lp-h1-route-ink, var(--md-typeset-a-color, var(--md-default-fg-color))) !important;
        opacity: .72 !important;
      }
      @media (max-width: 768px), (hover: none) and (pointer: coarse){
        article.md-content__inner .lp-h1-routebar .lp-h1-route-target--icon,
        article.md-content__inner .lp-h1-routebar .lp-h1-route-target--icon.is-current{
          width: 22px !important;
          min-width: 22px !important;
          height: 22px !important;
          min-height: 22px !important;
          padding: 0 !important;
          border-radius: 999px !important;
          border: 1px solid rgba(125,125,155,.22) !important;
          background: rgba(255,255,255,.04) !important;
          box-shadow: none !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          line-height: 0 !important;
        }
        html[data-md-color-scheme="slate"] article.md-content__inner .lp-h1-routebar .lp-h1-route-target--icon,
        html[data-md-color-scheme="slate"] article.md-content__inner .lp-h1-routebar .lp-h1-route-target--icon.is-current,
        body[data-md-color-scheme="slate"] article.md-content__inner .lp-h1-routebar .lp-h1-route-target--icon,
        body[data-md-color-scheme="slate"] article.md-content__inner .lp-h1-routebar .lp-h1-route-target--icon.is-current{
          border-color: rgba(255,255,255,.16) !important;
          background: rgba(255,255,255,.04) !important;
        }
        article.md-content__inner .lp-h1-routebar .lp-h1-route-target--icon .lp-h1-route-target-icon{
          color: #ef4444 !important;
          width: 20px !important;
          height: 20px !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          line-height: 0 !important;
        }
        article.md-content__inner .lp-h1-routebar .lp-h1-route-target--icon .lp-h1-route-target-icon svg{
          width: 16px !important;
          height: 16px !important;
          display: block !important;
          transform: translateY(.7px) !important;
          transform-origin: 50% 50% !important;
        }
      }
    `;(document.head||document.documentElement).appendChild(st);}catch(_){}})();(function(){try{if(document.getElementById('lp-h1-route-theme-split-v32'))return;const st=document.createElement('style');st.id='lp-h1-route-theme-split-v32';st.textContent=`
      article.md-content__inner .lp-h1-routebar{
        --lp-h1-route-theme-ink: var(--mk-theme-link-color, var(--md-accent-fg-color, var(--md-default-fg-color)));
        --lp-h1-route-default-ink: var(--md-default-fg-color);
      }

      /* Keep the separator arrows on the default text colour, not the shop theme. */
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow{
        color: var(--lp-h1-route-default-ink, var(--md-default-fg-color)) !important;
        -webkit-text-fill-color: currentColor !important;
        opacity: .72 !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow svg,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow svg *{
        color: currentColor !important;
        stroke: currentColor !important;
        filter: none !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-arrow svg [fill]:not([fill="none"]){
        fill: currentColor !important;
      }

      /* Theme colour: current-node SVG arrow in the first circle. */
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop.is-current .lp-h1-route-marker,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop.is-current .lp-h1-route-marker-svg{
        color: var(--lp-h1-route-theme-ink, var(--md-accent-fg-color)) !important;
        -webkit-text-fill-color: currentColor !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg *{
        color: currentColor !important;
        stroke: currentColor !important;
        filter: none !important;
      }
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg path,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-marker-svg [fill]:not([fill="none"]){
        fill: currentColor !important;
        stroke: none !important;
      }

      /* Theme colour: dot cores inside the route circles. */
      article.md-content__inner .lp-h1-routebar .lp-h1-route-stop .lp-h1-route-dotcore{
        background: var(--lp-h1-route-theme-ink, var(--md-accent-fg-color)) !important;
      }

      /* Theme colour: target node text, including rendered maths. */
      article.md-content__inner .lp-h1-routebar .lp-h1-route-target-text,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-target-text *,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-target-text mjx-container,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-target-text .MathJax,
      article.md-content__inner .lp-h1-routebar .lp-h1-route-target-text .katex{
        color: var(--lp-h1-route-theme-ink, var(--md-accent-fg-color)) !important;
        -webkit-text-fill-color: currentColor !important;
      }
    `;(document.head||document.documentElement).appendChild(st);}catch(_){}})();(function(){"use strict";const STYLE_ID="lp-mobile-sheet-enter-v1";function ensureStyle(){if(document.getElementById(STYLE_ID))return;const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
@keyframes lp-msheet-enter{from{transform:translate3d(0,calc(100% + 48px),0);}to{transform:none;}}
@media (max-width: 768px), (pointer: coarse) {
  html body #lp-mobile-sheet.lp-collapsed.lp-msheet-enter .lp-msheet{
    animation:lp-msheet-enter .32s cubic-bezier(.2,.8,.2,1) backwards;
  }
  html body #lp-mobile-sheet .lp-msheet{
    filter:none !important;
    -webkit-filter:none !important;
    box-shadow: var(--lp-dock-shadow, 0 6px 16px rgba(15,23,42,.10), 0 18px 40px rgba(15,23,42,.12)) !important;
  }
  html body #lp-mobile-sheet .lp-msheet-title{font-size:14px !important;line-height:1.2 !important;}
  html body #lp-mobile-sheet .lp-msheet-sub{font-size:12px !important;}
}
@media (prefers-reduced-motion: reduce) {
  /* No slide: hold the off-screen first frame briefly, then appear in place.
     An opacity fade would still make the title the LCP. */
  html body #lp-mobile-sheet.lp-collapsed.lp-msheet-enter .lp-msheet{animation:lp-msheet-enter 80ms steps(1,end) backwards;}
}
`;(document.head||document.documentElement).appendChild(st);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ensureStyle,{once:true});else ensureStyle();try{document.addEventListener("DOMContentSwitch",ensureStyle);}catch(_){}})();