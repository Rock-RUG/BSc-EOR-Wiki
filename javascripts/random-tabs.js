(function(){"use strict";const BUILD="mk-random-tabs-shadow-mobile-v36-touch-navigation";if(window.__mkRandomTabsShadowBuild===BUILD){try{window.MkRandomTabs&&window.MkRandomTabs.refresh&&window.MkRandomTabs.refresh();}catch(_){}
return;}
window.__mkRandomTabsShadowBuild=BUILD;const IDS={style:"mk-random-tabs-shadow-style-v33",shell:"mk-random-tabs-shadow",yearPanel:"mk-random-tabs-year-panel",practisePanel:"mk-random-tabs-practise-panel",randomPanel:"mk-random-tabs-random-panel",trendingPanel:"mk-random-tabs-trending-panel",activityPanel:"mk-random-tabs-activity-panel",};const state={mounted:false,host:null,tabs:null,shell:null,openPanel:null,openTrigger:null,pinned:false,closeBound:false,resizeTimer:0,positionFrame:0,refreshTimer:0,searchStateTimer:0,hoverOpenTimer:0,hoverCloseTimer:0,mobileMenuMode:null,accountBadgeRaw:null,accountBadgeHasAccount:false,notificationBadgeCount:0,connectionBadgeCount:0,};function $(sel,root){return(root||document).querySelector(sel);}
function $all(sel,root){return Array.from((root||document).querySelectorAll(sel));}
function cleanText(node){return String(node&&node.textContent||"").replace(/\s+/g," ").trim();}
function textLower(node){return cleanText(node).toLowerCase();}
function hrefOf(a){return String(a&&a.href||(a&&a.getAttribute&&a.getAttribute("href"))||"");}
function hrefLower(a){return hrefOf(a).toLowerCase();}
function safeUrl(href){try{return new URL(href,document.baseURI);}catch(_){return null;}}
function siteRootUrl(){const asset=document.querySelector('script[src*="assets/javascripts/bundle"]')||document.querySelector('link[href*="assets/stylesheets/main"]')||document.querySelector('link[href*="assets/stylesheets"]')||document.querySelector('script[src*="assets/javascripts"]');const attr=asset?(asset.getAttribute("src")||asset.getAttribute("href")||""):"";const u=attr?safeUrl(attr):safeUrl(document.baseURI);if(!u)return document.baseURI;const idx=u.pathname.indexOf("/assets/");if(idx>=0)return u.origin+u.pathname.slice(0,idx+1);const base=safeUrl(document.baseURI);if(!base)return document.baseURI;if(!base.pathname.endsWith("/"))base.pathname+="/";return base.origin+base.pathname;}
function pathKey(href){const u=safeUrl(href);if(!u)return"";return u.pathname.replace(/\/index\.html$/i,"/").replace(/\/+$/g,"").toLowerCase();}
function legacyConceptFinderHref(href){try{const u=new URL(href);const legacy=/\/custom-random(?:\.html|\/(?:index\.html)?)?$/i;if(!legacy.test(u.pathname))return"";u.pathname=u.pathname.replace(legacy,"/find.html");return u.toString();}catch(_){return"";}}
function redirectLegacyConceptFinder(){const target=legacyConceptFinderHref(window.location.href);if(!target)return false;const fallback=document.getElementById("concept-finder-redirect");if(fallback)fallback.href=target;try{window.location.replace(target);}catch(_){}
return true;}
function samePath(a,b){const aa=pathKey(a);const bb=pathKey(b);return!!aa&&!!bb&&aa===bb;}
function accountFeatureEnabled(){try{return document.documentElement.getAttribute("data-mk-startup-account")!=="off"&&!document.documentElement.classList.contains("mk-startup-account-off");}catch(_){return true;}}
function siteAdminEnabled(){try{const p=JSON.parse(localStorage.getItem("mk_comment_profile_v1"))||{};return!window.__mkExamMode&&(/^rock(-rug)?$/i.test(String(p.name||"").trim())||/^rock(-rug)?$/i.test(String(p.accountKey||"").trim())||!!localStorage.getItem("ai_mqc_report_admin_token_v1"));}catch(_){return false;}}
function rankingsItems(trendingHref){const items=[{label:"Most viewed",href:makeTrendingMetricHref(trendingHref,"views"),noActive:true},{label:"Hardest concepts",href:makeTrendingMetricHref(trendingHref,"hardest"),noActive:true},{label:"Most mastered",href:makeTrendingMetricHref(trendingHref,"mastered"),noActive:true},{label:"Most tested",href:makeTrendingMetricHref(trendingHref,"tested"),noActive:true},];if(accountFeatureEnabled()){items.push({label:"Most active users",href:makeTrendingMetricHref(trendingHref,"users"),noActive:true},{label:"Active days",href:makeTrendingMetricHref(trendingHref,"active_days"),noActive:true},{label:"EOR Rating",href:makeTrendingMetricHref(trendingHref,"eor_rating"),noActive:true},{label:"Collection value",href:makeTrendingMetricHref(trendingHref,"collection_value"),noActive:true},);}
return items;}
function hasConnectedAccountForBadge(){const hasAccountKey=(obj)=>{try{return!!String((obj&&(obj.accountKey||obj.account_key||obj.nameKey||obj.name_key))||"").trim();}catch(_){return false;}};try{if(window.MkGuestAccess&&typeof window.MkGuestAccess.hasAccount==="function"&&window.MkGuestAccess.hasAccount())return true;}catch(_){}
try{if(window.MkLocalActivity&&typeof window.MkLocalActivity.getProfile==="function"){const prof=window.MkLocalActivity.getProfile();if(hasAccountKey(prof))return true;}}catch(_){}
try{const raw=localStorage.getItem("mk_comment_profile_v1")||"{}";if(raw===state.accountBadgeRaw)return!!state.accountBadgeHasAccount;state.accountBadgeRaw=raw;state.accountBadgeHasAccount=hasAccountKey(JSON.parse(raw||"{}"));return!!state.accountBadgeHasAccount;}catch(_){return false;}}
function updateAccountPromptBadge(){const badges=document.querySelectorAll('[data-mk-rt-account-badge]');if(!badges||!badges.length)return;const show=!hasConnectedAccountForBadge();badges.forEach((el)=>{if(!el)return;const inMenu=el.classList.contains("mk-rt-panel-account-badge");const label=el.parentElement&&el.parentElement.querySelector('.mk-rt-panel-label');if(inMenu&&label)label.textContent=show?"Connect an account":"Account";if(el.textContent!=="")el.textContent="";el.hidden=true;});}
function consumeGuestAction(action,detail){try{if(!action)return true;if(window.MkGuestAccess&&typeof window.MkGuestAccess.consume==="function"){return!!window.MkGuestAccess.consume(action,detail||{});}}catch(_){}
return true;}
function isHomeLink(a){const t=textLower(a);const h=hrefLower(a);if(t==="home")return true;try{const u=new URL(hrefOf(a),document.baseURI);const root=new URL(siteRootUrl());const p=u.pathname.replace(/\/index\.html$/i,"/").replace(/\/+$/g,"/");const rp=root.pathname.replace(/\/+$/g,"/");return p===rp;}catch(_){return/(^|\/)index\.html(?:[?#].*)?$/i.test(h);}}
function isFindLink(a){const t=textLower(a);const h=hrefLower(a);return t==="search & filter"||t==="concept finder"||t==="search"||h.includes("find.html")||/(^|\/)find(?:\/|\.html|$)/i.test(h);}
function isTrendingLink(a){const t=textLower(a);const h=hrefLower(a);return t==="trending"||t==="rankings"||h.includes("trending")||h.includes("rankings");}
function isYear1Link(a){const t=textLower(a);const h=hrefLower(a);return t==="year 1"||/(^|\/)year[-_ ]?1(?:\/|\.html|$)/i.test(h);}
function isYear3Link(a){const t=textLower(a);const h=hrefLower(a);return t==="year 3"||/(^|\/)year[-_ ]?3(?:\/|\.html|$)/i.test(h);}
function isYear2Link(a){const t=textLower(a);const h=hrefLower(a);return t==="year 2"||/(^|\/)year[-_ ]?2(?:\/|\.html|$)/i.test(h);}
function isCustomRandomLink(a){const h=hrefLower(a);const t=textLower(a);return(h.includes("custom")&&h.includes("random"))||t==="random picker"||t==="concept finder";}
function isCourseRandomLink(a){const h=hrefLower(a);const t=textLower(a);return(h.includes("random")&&h.includes("course"))||t==="course random";}
function isRandomConceptLink(a){const h=hrefLower(a);const t=textLower(a);if(isCustomRandomLink(a)||isCourseRandomLink(a))return false;if(t==="random"||t==="random concept")return true;if(!h.includes("random"))return false;if(h.includes("custom")||h.includes("course"))return false;return/(^|\/)random(?:\/|\.html|$)/i.test(h.split("#")[0].split("?")[0]);}
function makeRandomModeHref(randomHref,mode){try{const u=new URL(randomHref,document.baseURI);u.searchParams.set("mode",String(mode||"concept"));u.hash="";return u.toString();}catch(_){return randomHref;}}
function makeRandomRouteHref(randomHref){return makeRandomModeHref(randomHref,"route");}
function makeTrendingMetricHref(trendingHref,metric){try{const u=new URL(trendingHref||"trending.html",document.baseURI);u.searchParams.set("metric",metric||"views");u.hash="";return u.toString();}catch(_){return trendingHref||"#";}}
function canonicalDirPath(pathname){return String(pathname||"/").replace(/\/index\.html$/i,"/").replace(/\/+$/g,"/");}
function decodePathLabel(segment){let out=String(segment||"");try{out=decodeURIComponent(out);}catch(_){}
out=out.replace(/\.html$/i,"").replace(/[-_]+/g," ").replace(/\s+/g," ").trim();return out||"Course";}
function makeChildDirHref(parentHref,encodedSegment){try{const u=new URL(parentHref,document.baseURI);const base=canonicalDirPath(u.pathname);u.pathname=base+String(encodedSegment||"").replace(/^\/+|\/+$/g,"")+"/";u.search="";u.hash="";return u.toString();}catch(_){return parentHref||"#";}}
function collectYearCourseItems(yearLink,root,linkBase){if(!yearLink)return[];let yearUrl;try{yearUrl=new URL(hrefOf(yearLink),document.baseURI);}catch(_){return[];}
const basePath=canonicalDirPath(yearUrl.pathname);const seen=new Map();const source=root||document;const base=linkBase||document.baseURI;const selectors=[".md-sidebar--primary .md-nav a.md-nav__link[href]",".md-nav--primary a.md-nav__link[href]",".md-nav a.md-nav__link[href]",".md-tabs__list a.md-tabs__link[href]"];$all(selectors.join(","),source).forEach((a)=>{let u;try{u=new URL(a.getAttribute("href")||hrefOf(a),base);}catch(_){return;}
if(u.origin!==yearUrl.origin)return;const childPath=canonicalDirPath(u.pathname);if(!childPath.startsWith(basePath)||childPath===basePath)return;const rel=childPath.slice(basePath.length).replace(/^\/+|\/+$/g,"");if(!rel)return;const parts=rel.split("/").filter(Boolean);const first=parts[0]||"";if(!first||/^index(?:\.html)?$/i.test(first))return;if(/\/Year-3\/$/i.test(basePath)&&/^Bachelor-Thesis-EOR$/i.test(first))return;const key=first.toLowerCase();const item=seen.get(key)||{label:decodePathLabel(first),href:makeChildDirHref(yearUrl.toString(),first),order:seen.size,exactRoot:false,};const isExactRoot=parts.length===1;const label=cleanText(a);if(isExactRoot&&label){item.label=label;item.href=u.toString();item.exactRoot=true;}else if(!item.exactRoot&&label&&!/^(previous|next|home|year\s*[123])$/i.test(label)){item.label=item.label||label;}
seen.set(key,item);});return Array.from(seen.values()).sort((a,b)=>a.order-b.order).map((item)=>({label:item.label,href:item.href}));}
const yearCourseRequests=new Map();function loadYearCourseItems(item){const href=item&&item.href;const yearUrl=safeUrl(href);if(!yearUrl||yearUrl.origin!==window.location.origin)return Promise.resolve([]);const key=canonicalDirPath(yearUrl.pathname);if(yearCourseRequests.has(key))return yearCourseRequests.get(key);const request=fetch(yearUrl.toString(),{credentials:"same-origin"}).then((response)=>response.ok?response.text():"").then((html)=>html?collectYearCourseItems(item,new DOMParser().parseFromString(html,"text/html"),yearUrl.toString()):[]).catch(()=>[]).then((courses)=>{if(!courses.length)yearCourseRequests.delete(key);return courses;});yearCourseRequests.set(key,request);return request;}
window.__mkLoadYearCourseItems=loadYearCourseItems;function canUseHoverDropdown(){try{return!!(window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches);}catch(_){return false;}}
function isMobileMenuMode(){try{if(window.matchMedia&&window.matchMedia("(max-width: 720px)").matches)return true;}catch(_){}
return!canUseHoverDropdown();}
function findLinks(){const list=document.querySelector(".md-tabs__list");const links=list?$all("a.md-tabs__link[href]",list):[];const home=links.find(isHomeLink)||null;const find=links.find(isFindLink)||null;const trending=links.find(isTrendingLink)||null;const year1=links.find(isYear1Link)||null;const year2=links.find(isYear2Link)||null;const year3=links.find(isYear3Link)||null;const random=links.find(isRandomConceptLink)||null;const custom=links.find(isCustomRandomLink)||null;const course=links.find(isCourseRandomLink)||null;return{list,links,home,find,trending,year1,year2,year3,random,custom,course};}
function ensureStyles(){if(document.getElementById(IDS.style))return;const st=document.createElement("style");st.id=IDS.style;st.textContent=`
/* Shadow tabs: keep Material's original tab list in layout, but paint our own tabs above it. */
.md-tabs.mk-rt-active .md-tabs__list{
  visibility:hidden !important;
  pointer-events:none !important;
}
.md-tabs .mk-rt-host{
  position:relative !important;
}
#${IDS.shell}{
  position:absolute;
  inset:0;
  z-index:1;
  display:flex;
  align-items:center;
  width:100%;
  height:100%;
  box-sizing:border-box;
  pointer-events:auto;
  font-family:var(--md-text-font-family, inherit);
  font-size:var(--md-typeset-font-size, .8rem);
  line-height:1;
  color:inherit;
  overflow:visible;
  -webkit-font-smoothing:antialiased;
}
#${IDS.shell} .mk-rt-left,
#${IDS.shell} .mk-rt-right{
  display:flex;
  align-items:center;
  min-width:0;
  height:100%;
  gap:.3rem;
}
#${IDS.shell} .mk-rt-left{
  flex:0 1 auto;
}
#${IDS.shell} .mk-rt-spacer{
  flex:1 1 auto;
  min-width:1.2rem;
}
#${IDS.shell} .mk-rt-right{
  flex:0 0 auto;
  justify-content:flex-end;
}
#${IDS.shell} a.mk-rt-link,
#${IDS.shell} button.mk-rt-trigger{
  appearance:none;
  border:0 !important;
  outline:0;
  box-shadow:none !important;
  background:transparent !important;
  border-radius:0 !important;
  height:100%;
  min-height:2.4rem;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:.22rem;
  box-sizing:border-box;
  padding:0 .62rem;
  margin:0;
  /* --md-primary-bg-color--light is hsla(0,0%,100%,.7), which renders #c6cbe9 on
     the indigo header: 4.28:1 against the WCAG 2.1 AA minimum of 4.5:1 for normal
     text. These are the site's top-level links on every page, so they are worth
     clearing outright — .86 measures 5.5:1 on the same background. */
  color:rgba(255,255,255,.86);
  opacity:1;
  text-decoration:none !important;
  white-space:nowrap;
  font:inherit;
  font-weight:400;
  letter-spacing:.01em;
  cursor:pointer;
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
  transition:color 125ms ease, opacity 125ms ease;
}
/* Hover, focus and the open menu tint the tab's button face (state layer in
   wiki-interactions.css) and keep the tab's own ink: the accent ink measured
   1.8:1 on Forest's photo header. Tabs are buttons, so they never take an
   underline; underlines mark links (Rock, 2026-11-04). */
#${IDS.shell} :is(a.mk-rt-link,button.mk-rt-trigger):is(:hover,:focus-visible,[aria-expanded="true"]){
  opacity:1;
  text-decoration:none !important;
  background:transparent !important;
  box-shadow:none !important;
}
/* Theme headers choose their own ink (white at .96 or a dark ink on paper
   headers); the label sits on the tab's opaque face. */
:where(html[data-mk-interface-theme]) #${IDS.shell} a.mk-rt-link,
:where(html[data-mk-interface-theme]) #${IDS.shell} button.mk-rt-trigger{
  color:inherit;
}
#${IDS.shell} a.mk-rt-link.mk-rt-active,
#${IDS.shell} button.mk-rt-trigger.mk-rt-active{
  color:var(--md-primary-bg-color, #fff);
}
#${IDS.shell} .mk-rt-chevron{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:.7rem;
  height:.7rem;
  min-width:.7rem;
  border:0 !important;
  border-radius:0 !important;
  background:transparent !important;
  box-shadow:none !important;
  color:currentColor;
  opacity:.86;
  transform:rotate(0deg);
  transition:transform 130ms ease, color 125ms ease, opacity 125ms ease;
  pointer-events:none;
}
#${IDS.shell} button.mk-rt-trigger[aria-expanded="true"] .mk-rt-chevron{
  transform:rotate(180deg);
  color:inherit;
  opacity:1;
}
#${IDS.shell} .mk-rt-chevron svg{
  display:block;
  width:.7rem;
  height:.7rem;
  background:transparent !important;
  border-radius:0 !important;
  box-shadow:none !important;
}
.mk-rt-panel{
  position:fixed;
  z-index:9998;
  display:none;
  width:max-content;
  min-width:0;
  max-width:calc(100vw - 18px);
  margin:0;
  padding:.28rem 0;
  box-sizing:border-box;
  border-radius:12px;
  border:1px solid rgba(100, 116, 139, 0.14);
  border:1px solid color-mix(in srgb, var(--md-default-fg-color) 14%, transparent);
  background:var(--md-primary-fg-color);
  background:color-mix(in srgb, var(--md-primary-fg-color) 88%, var(--md-default-bg-color) 12%);
  color:var(--md-primary-bg-color, #fff);
  box-shadow:0 10px 26px rgba(0,0,0,.20);
  font-family:var(--md-text-font-family, inherit);
  font-size:var(--md-typeset-font-size, .8rem);
  font-weight:400;
  line-height:1.1;
  overflow:auto;
  overflow-x:hidden;
  overscroll-behavior:contain;
  max-height:min(72vh, 520px);
  -webkit-overflow-scrolling:touch;
  -webkit-font-smoothing:antialiased;
}
.mk-rt-panel.mk-rt-open{
  display:block;
}
/* An open phone menu sits above the Concept connections dock; the help buttons
   live in the top layer, so hide them while the menu is open. */
html.mk-rt-menu-open #wiki-guide-root :is(.wg-launcher,.wg-nudge),
html.mk-rt-menu-open #wiki-explain-root:not([data-wx-active="true"]) :is(.wx-toggle,.wx-hint){
  visibility:hidden !important;
  pointer-events:none !important;
}

/* Search safety:
   Do not hide the shadow tab bar itself. On desktop, Material may leave
   .md-search--active around briefly after blur, which used to make the whole
   tab row disappear. Only dropdown panels are suppressed while header search
   is active; the search suggestion layer is lifted by search-suggestions.js.
   setHeaderSearchActive() sets the class as soon as the search has the focus. */
html.mk-rt-search-active .mk-rt-panel{
  display:none !important;
  opacity:0 !important;
  visibility:hidden !important;
  pointer-events:none !important;
}
.mk-rt-badge{
  min-width:16px;
  height:16px;
  padding:0 4px;
  border-radius:999px;
  background:#d11a43;
  color:#fff;
  font-size:10px;
  font-weight:800;
  line-height:16px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  box-sizing:border-box;
  margin-left:.55rem;
}
.mk-rt-badge[hidden]{ display:none !important; }
#${IDS.shell} .mk-rt-trigger{ position:relative; }
#${IDS.shell} .mk-rt-trigger .mk-rt-label{ display:inline-flex; align-items:center; }
/* On the face's top-right corner, clear of the label. */
#${IDS.shell} .mk-rt-trigger .mk-rt-label .mk-rt-badge{
  position:absolute;
  right:0;
  top:0;
  border:1px solid var(--md-primary-fg-color);
  border:1px solid color-mix(in srgb, var(--md-primary-fg-color) 68%, transparent);
  margin-left:0;
}
.mk-rt-panel a.mk-rt-panel-item,
.mk-rt-panel button.mk-rt-panel-item{
  appearance:none;
  border:0;
  background:transparent;
  cursor:pointer;
  display:flex;
  align-items:center;
  gap:.55rem;
  width:100%;
  box-sizing:border-box;
  padding:.36rem .78rem;
  justify-content:flex-start;
  text-align:left;
  color:var(--md-primary-bg-color--light, rgba(255,255,255,.76));
  text-decoration:none !important;
  white-space:nowrap;
  font:inherit;
  line-height:1.1;
}
.mk-rt-panel .mk-rt-panel-label{ flex:0 1 auto; min-width:0; text-align:left; }
.mk-rt-panel .mk-rt-panel-item:has(.mk-rt-panel-hint){ flex-wrap:wrap; row-gap:.16rem; padding-top:.42rem; padding-bottom:.42rem; }
.mk-rt-panel .mk-rt-panel-hint{ order:9; flex:1 0 100%; contain:inline-size; font-size:.62rem; line-height:1.25; white-space:normal; opacity:.72; }
.mk-rt-panel:has(.mk-rt-panel-hint){ min-width:min(292px, 100%) !important; }
.mk-rt-panel .mk-rt-panel-account-badge{ margin-left:.35rem; flex:0 0 auto; }
/* Menus take their hover state layer from wiki-interactions.css; the accent
   ink marks keyboard focus, the current item and the dropdown and header skins. */
:where(html:is([data-mk-dropdown-skin],[data-mk-header-skin])) .mk-rt-panel a.mk-rt-panel-item:hover,
.mk-rt-panel a.mk-rt-panel-item:focus-visible,
:where(html:is([data-mk-dropdown-skin],[data-mk-header-skin])) .mk-rt-panel button.mk-rt-panel-item:hover,
.mk-rt-panel button.mk-rt-panel-item:focus-visible{
  color:var(--md-accent-fg-color) !important;
  background:transparent !important;
  box-shadow:none !important;
  outline:0;
}
.mk-rt-panel a.mk-rt-panel-item.mk-rt-active,
.mk-rt-panel button.mk-rt-panel-item.mk-rt-active{
  color:var(--md-primary-bg-color, #fff);
}
.mk-rt-panel .mk-rt-sep{
  height:1px;
  margin:.10rem .78rem;
  background:rgba(255,255,255,.18);
}
/* Group break: full width and stronger than the hairline between items. */
.mk-rt-panel .mk-rt-sep.mk-rt-sep--group{
  margin:.30rem 0;
  background:rgba(255,255,255,.36);
}
.mk-rt-panel .mk-rt-section-label{
  padding:.65rem .82rem .22rem; font-size:.62em; font-weight:750;
  letter-spacing:.025em; opacity:.78;
}
.mk-rt-panel .mk-rt-section-label:first-child{padding-top:.25rem}
.mk-rt-panel .mk-rt-group{
  display:block;
}
.mk-rt-panel .mk-rt-group summary{
  list-style:none;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:.7rem;
  padding:.36rem .78rem;
  color:var(--md-primary-bg-color--light, rgba(255,255,255,.76));
  white-space:nowrap;
  user-select:none;
}
.mk-rt-panel .mk-rt-group summary::-webkit-details-marker{ display:none; }
.mk-rt-panel .mk-rt-group summary::after{
  content:"";
  width:.62em;
  height:.62em;
  flex:0 0 auto;
  background:currentColor;
  -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 4 4 4-4 4'/%3E%3C/svg%3E") center/contain no-repeat; mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 4 4 4-4 4'/%3E%3C/svg%3E") center/contain no-repeat;
  opacity:.55;
  transform:rotate(0deg);
  transition:transform 120ms ease;
}
.mk-rt-panel .mk-rt-group[open] summary::after{ transform:rotate(90deg); }
.mk-rt-panel .mk-rt-group summary:hover{ color:var(--md-accent-fg-color) !important; }
.mk-rt-panel .mk-rt-group-body{ padding:.02rem 0 .14rem; }
.mk-rt-panel .mk-rt-group-body .mk-rt-panel-item{ padding-left:1.18rem; font-size:.74em; }
@media (max-height: 640px){ .mk-rt-panel{ max-height:calc(100vh - 74px); } }
html[data-md-color-scheme="default"] .mk-rt-panel,
body[data-md-color-scheme="default"] .mk-rt-panel{
  background:var(--md-default-bg-color);
  color:var(--md-default-fg-color);
  border-color:rgba(0,0,0,.10);
  box-shadow:0 10px 26px rgba(0,0,0,.16);
}
html[data-md-color-scheme="default"] .mk-rt-panel a.mk-rt-panel-item,
body[data-md-color-scheme="default"] .mk-rt-panel a.mk-rt-panel-item,
html[data-md-color-scheme="default"] .mk-rt-panel button.mk-rt-panel-item,
body[data-md-color-scheme="default"] .mk-rt-panel button.mk-rt-panel-item,
html[data-md-color-scheme="default"] .mk-rt-panel .mk-rt-group summary,
body[data-md-color-scheme="default"] .mk-rt-panel .mk-rt-group summary{
  color:var(--md-default-fg-color);
  color:color-mix(in srgb, var(--md-default-fg-color) 76%, transparent);
}
html[data-md-color-scheme="default"] .mk-rt-panel a.mk-rt-panel-item.mk-rt-active,
body[data-md-color-scheme="default"] .mk-rt-panel a.mk-rt-panel-item.mk-rt-active,
.mk-rt-panel button.mk-rt-panel-item.mk-rt-active{
  color:var(--md-default-fg-color);
}
html[data-md-color-scheme="default"] .mk-rt-panel .mk-rt-sep,
body[data-md-color-scheme="default"] .mk-rt-panel .mk-rt-sep{
  background:rgba(0,0,0,.10);
}
html[data-md-color-scheme="default"] .mk-rt-panel .mk-rt-sep.mk-rt-sep--group,
body[data-md-color-scheme="default"] .mk-rt-panel .mk-rt-sep.mk-rt-sep--group{
  background:rgba(0,0,0,.20);
}
/* Built-in dark palette (2026-10-20): the indigo primary mix clashed with the
   dark header and page, so the panel takes the site's raised dark surface
   (wiki-surfaces.css tokens). Interface themes, header and dropdown skins keep theirs. */
html:not([data-mk-interface-theme]):not([data-mk-image-interface-theme]):not([data-mk-header-skin]):not([data-mk-dropdown-skin]) body[data-md-color-scheme="slate"] .mk-rt-panel{
  background:linear-gradient(var(--ws-raised, #23262e), var(--ws-raised, #23262e)) var(--md-default-bg-color, #1e2129);
  color:var(--md-default-fg-color);
  border-color:var(--ws-border, rgba(255,255,255,.13));
  box-shadow:0 12px 30px rgba(0,0,0,.42);
}
html:not([data-mk-interface-theme]):not([data-mk-image-interface-theme]):not([data-mk-header-skin]):not([data-mk-dropdown-skin]) body[data-md-color-scheme="slate"] .mk-rt-panel .mk-rt-sep{ background:rgba(255,255,255,.10); }
html:not([data-mk-interface-theme]):not([data-mk-image-interface-theme]):not([data-mk-header-skin]):not([data-mk-dropdown-skin]) body[data-md-color-scheme="slate"] .mk-rt-panel .mk-rt-sep.mk-rt-sep--group{ background:rgba(255,255,255,.20); }
/* Cosmetic header skins are account-level choices injected by account-tracking.js.
   The dropdown panels live directly under document.body, so they must be
   styled here as well, not only through the Material header/tabs containers. */
html[data-mk-header-skin="header_skin_aurora"]{
  --mk-header-panel-bg:linear-gradient(135deg,#172554 0%,#155e75 46%,#0f766e 100%);
  --mk-header-panel-bg-glass:linear-gradient(135deg,rgba(23,37,84,.78) 0%,rgba(21,94,117,.72) 46%,rgba(15,118,110,.70) 100%);
  --mk-header-panel-border:rgba(103,232,249,.28);
}
html[data-mk-header-skin="header_skin_sunset"]{
  --mk-header-panel-bg:linear-gradient(135deg,#7c2d12 0%,#be123c 54%,#d97706 100%);
  --mk-header-panel-bg-glass:linear-gradient(135deg,rgba(124,45,18,.78) 0%,rgba(190,18,60,.72) 54%,rgba(217,119,6,.70) 100%);
  --mk-header-panel-border:rgba(253,186,116,.34);
}
html[data-mk-header-skin="header_skin_midnight"]{
  --mk-header-panel-bg:linear-gradient(135deg,#020617 0%,#111827 56%,#1e3a8a 100%);
  --mk-header-panel-bg-glass:linear-gradient(135deg,rgba(2,6,23,.84) 0%,rgba(17,24,39,.76) 56%,rgba(30,58,138,.72) 100%);
  --mk-header-panel-border:rgba(147,197,253,.25);
}
html[data-mk-header-skin] .mk-rt-panel{
  background:var(--mk-header-panel-bg) !important;
  color:rgba(255,255,255,.90) !important;
  border-color:var(--mk-header-panel-border) !important;
}
html[data-mk-header-skin] .mk-rt-panel a.mk-rt-panel-item,
html[data-mk-header-skin] .mk-rt-panel button.mk-rt-panel-item,
html[data-mk-header-skin] .mk-rt-panel .mk-rt-group summary,
html[data-mk-header-skin][data-md-color-scheme="default"] .mk-rt-panel a.mk-rt-panel-item,
html[data-mk-header-skin][data-md-color-scheme="default"] .mk-rt-panel button.mk-rt-panel-item,
html[data-mk-header-skin][data-md-color-scheme="default"] .mk-rt-panel .mk-rt-group summary{
  color:rgba(255,255,255,.80) !important;
}
html[data-mk-header-skin] .mk-rt-panel a.mk-rt-panel-item:hover,
html[data-mk-header-skin] .mk-rt-panel a.mk-rt-panel-item:focus-visible,
html[data-mk-header-skin] .mk-rt-panel button.mk-rt-panel-item:hover,
html[data-mk-header-skin] .mk-rt-panel button.mk-rt-panel-item:focus-visible{
  color:#fff !important;
  background:rgba(255,255,255,.08) !important;
}
html[data-mk-header-skin] .mk-rt-panel .mk-rt-sep{ background:rgba(255,255,255,.22) !important; }
/* account-cosmetics.css recolours every .mk-rt-sep for skins and themes through
   an :is() list containing an ID, so the group break needs the panel ID to stay
   stronger than the hairlines there. */
html:is([data-mk-header-skin],[data-mk-interface-theme]) #${IDS.activityPanel} .mk-rt-sep.mk-rt-sep--group{
  background:rgba(255,255,255,.42) !important;
  border-color:rgba(255,255,255,.42) !important;
}
html[data-mk-image-interface-theme] #${IDS.activityPanel} .mk-rt-sep.mk-rt-sep--group{
  background:rgba(172,230,193,.50) !important;
  border-color:rgba(172,230,193,.50) !important;
}
html[data-mk-dropdown-skin="dropdown_glass"] .mk-rt-panel{
  backdrop-filter:blur(5px) saturate(1.04) !important;
  -webkit-backdrop-filter:blur(5px) saturate(1.04) !important;
  background:var(--mk-header-panel-bg-glass-v58, var(--md-default-bg-color)) !important;
  border:1px solid rgba(255,255,255,.26) !important;
  box-shadow:0 18px 54px rgba(15,23,42,.20) !important;
  overflow:visible !important;
}
@supports (color: color-mix(in srgb, black, white)){
html[data-mk-dropdown-skin="dropdown_glass"] .mk-rt-panel{
  background:var(--mk-header-panel-bg-glass-v58, color-mix(in srgb,var(--md-default-bg-color) 54%,transparent)) !important;
}
}
html[data-mk-dropdown-skin="dropdown_cute"] .mk-rt-panel{
  border-radius:24px !important;
  overflow:hidden !important;
  box-shadow:0 18px 50px rgba(15,23,42,.22) !important;
}
html[data-mk-dropdown-skin="dropdown_cute"] .mk-rt-panel a.mk-rt-panel-item,
html[data-mk-dropdown-skin="dropdown_cute"] .mk-rt-panel button.mk-rt-panel-item{
  border-radius:14px !important;
  margin:2px 6px !important;
  width:auto !important;
}
.md-tab-dropdown-panel.md-random-dropdown-panel,
#random-dropdown-panel.md-random-dropdown-panel,
#year-dropdown-panel.md-random-dropdown-panel{
  backdrop-filter:none !important;
  -webkit-backdrop-filter:none !important;
}
html[data-mk-dropdown-skin="dropdown_glass"] .md-tab-dropdown-panel.md-random-dropdown-panel,
html[data-mk-dropdown-skin="dropdown_glass"] #random-dropdown-panel.md-random-dropdown-panel,
html[data-mk-dropdown-skin="dropdown_glass"] #year-dropdown-panel.md-random-dropdown-panel{
  backdrop-filter:blur(5px) saturate(1.04) !important;
  -webkit-backdrop-filter:blur(5px) saturate(1.04) !important;
  background:var(--mk-header-panel-bg-glass-v58, var(--md-default-bg-color)) !important;
  overflow:visible !important;
}
@supports (color: color-mix(in srgb, black, white)){
html[data-mk-dropdown-skin="dropdown_glass"] .md-tab-dropdown-panel.md-random-dropdown-panel,
html[data-mk-dropdown-skin="dropdown_glass"] #random-dropdown-panel.md-random-dropdown-panel,
html[data-mk-dropdown-skin="dropdown_glass"] #year-dropdown-panel.md-random-dropdown-panel{
  background:var(--mk-header-panel-bg-glass-v58, color-mix(in srgb,var(--md-default-bg-color) 54%,transparent)) !important;
}
}
.mk-rt-panel.mk-rt-mobile-year-course-panel{
  max-width:min(28rem, calc(100vw - 18px));
}
/* The Year menu of touch screens: the name opens the year, the arrow its courses. */
.mk-rt-panel .mk-rt-year-row{
  display:grid;
  grid-template-columns:minmax(max-content,1fr) 2.2rem;
  align-items:stretch;
}
.mk-rt-panel .mk-rt-year-row > .mk-rt-panel-item{
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
}
.mk-rt-panel button.mk-rt-year-arrow{
  justify-content:center;
  padding:0;
}
.mk-rt-panel .mk-rt-year-arrow svg{
  display:block;
  width:.7rem;
  height:.7rem;
}
.mk-rt-panel .mk-rt-year-back{
  font-weight:600;
}
.mk-rt-panel .mk-rt-year-empty{
  cursor:default;
  opacity:.68;
}
/* Rows a finger can hit, on tablets as well. */
@media (min-width: 721px) and (pointer: coarse){
  .mk-rt-panel :is(a,button).mk-rt-panel-item{
    padding-block:.6rem;
  }
}
@media (max-width: 76.1875em){
  /* The row starts and ends with the page's column. */
  #${IDS.shell}{
    font-size:.72rem;
    padding-inline:.8rem;
  }
  #${IDS.shell} a.mk-rt-link,
  #${IDS.shell} button.mk-rt-trigger{
    padding:0 .56rem;
    min-height:2.3rem;
    font-weight:400;
  }
  #${IDS.shell} .mk-rt-spacer{
    min-width:.65rem;
  }
}
/* The Year menu for screens without hover: a year, and an arrow to its courses. */
.mk-rt-panel button.mk-rt-year-text-btn{
  padding-block:.46rem;
}
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:hover,
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:focus,
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:focus-visible,
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:active,
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn.mk-rt-active{
  color:var(--md-primary-bg-color--light, rgba(255,255,255,.76)) !important;
  background:transparent !important;
  box-shadow:none !important;
  outline:0;
}
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:hover,
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:focus,
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:focus-visible,
.mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:active{
  color:var(--md-primary-bg-color--light, rgba(255,255,255,.76)) !important;
  background:transparent !important;
  box-shadow:none !important;
  outline:0;
}
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:hover,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:hover,
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:focus,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:focus,
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:focus-visible,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:focus-visible,
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:active,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn:active,
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn.mk-rt-active,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-text-btn.mk-rt-active,
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:hover,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:hover,
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:focus,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:focus,
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:focus-visible,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:focus-visible,
html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:active,
body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-year-panel .mk-rt-year-arrow:active{
  color:var(--md-default-fg-color) !important;
  color:color-mix(in srgb, var(--md-default-fg-color) 76%, transparent) !important;
}
/* Tablets have no hover, so they get the phone's Year menu at any width, and
   every menu row is tall enough for a finger. Computers keep their own size. */
@media (min-width: 720.02px) and (hover: none), (min-width: 720.02px) and (pointer: coarse), (min-width: 720.02px) and (pointer: none){
  .mk-rt-panel :is(a,button).mk-rt-panel-item,
  .mk-rt-panel .mk-rt-group summary,
  .mk-rt-panel .mk-rt-year-text-btn{
    min-height:2.2rem;
  }
  .mk-rt-panel .mk-rt-year-row{
    grid-template-columns:minmax(max-content,1fr) 2.4rem;
    justify-content:stretch;
    column-gap:0;
    width:auto;
  }
  .mk-rt-panel .mk-rt-year-text-btn{
    padding-right:.6rem;
  }
  .mk-rt-panel .mk-rt-year-arrow{
    width:2.4rem;
  }
  .mk-rt-panel .mk-rt-year-arrow svg{
    width:.7rem;
    height:.7rem;
  }
}
@media (min-width: 720.02px) and (max-width: 76.24em) and (hover: none), (min-width: 720.02px) and (max-width: 76.24em) and (pointer: coarse){
  #${IDS.shell}{
    padding-inline:8px;
  }
}
@media (max-width: 720px){
  /* Each tab wears a button face (wiki-interactions.css): the label keeps
     clear of its edge and the faces keep apart, scaled to the screen width. */
  #${IDS.shell}{
    font-size:.72rem;
    padding-inline:clamp(.3rem, 2vw, 1.05rem);
  }
  #${IDS.shell} .mk-rt-left,
  #${IDS.shell} .mk-rt-right{
    gap:clamp(.2rem, 1.5vw, .4rem);
  }
  #${IDS.shell} a.mk-rt-link,
  #${IDS.shell} button.mk-rt-trigger{
    padding:0 clamp(.25rem, 1.9vw, .56rem);
    gap:.14rem;
    min-height:2.25rem;
    letter-spacing:0;
  }
  #${IDS.shell} .mk-rt-spacer{
    min-width:clamp(.2rem, 1.5vw, .4rem);
  }

  /* Touch devices can keep :hover/:focus after the first tap: closed
     dropdown tabs stay plain; the open one keeps its tinted face. */
  #${IDS.shell} button.mk-rt-trigger:is(:hover,:focus,:focus-visible){
    background:transparent !important;
    box-shadow:none !important;
    outline:0 !important;
  }
  .mk-rt-panel{
    font-size:.74rem;
    border-radius:11px;
  }
  .mk-rt-panel a.mk-rt-panel-item,
  .mk-rt-panel button.mk-rt-panel-item{
    padding:.34rem .72rem;
    background:transparent !important;
  }
  .mk-rt-panel a.mk-rt-panel-item:hover,
  .mk-rt-panel a.mk-rt-panel-item:focus,
  .mk-rt-panel a.mk-rt-panel-item:focus-visible,
  .mk-rt-panel a.mk-rt-panel-item:active,
  .mk-rt-panel a.mk-rt-panel-item.mk-rt-active,
.mk-rt-panel button.mk-rt-panel-item.mk-rt-active{
    background:transparent !important;
    box-shadow:none !important;
  }
  .mk-rt-panel a.mk-rt-panel-item:hover,
  .mk-rt-panel a.mk-rt-panel-item:focus,
  .mk-rt-panel a.mk-rt-panel-item:focus-visible,
  .mk-rt-panel a.mk-rt-panel-item:active,
  .mk-rt-panel button.mk-rt-panel-item:hover,
  .mk-rt-panel button.mk-rt-panel-item:focus,
  .mk-rt-panel button.mk-rt-panel-item:focus-visible,
  .mk-rt-panel button.mk-rt-panel-item:active{
    color:var(--md-accent-fg-color) !important;
  }
  .mk-rt-panel a.mk-rt-panel-item.mk-rt-active,
.mk-rt-panel button.mk-rt-panel-item.mk-rt-active{
    color:var(--md-accent-fg-color) !important;
  }

  .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:hover,
  .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:focus,
  .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:focus-visible,
  .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:active,
  .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item.mk-rt-active{
    color:var(--md-primary-bg-color--light, rgba(255,255,255,.76)) !important;
    background:transparent !important;
    box-shadow:none !important;
    outline:0;
  }
  html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:hover,
  body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:hover,
  html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:focus,
  body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:focus,
  html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:focus-visible,
  body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:focus-visible,
  html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:active,
  body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item:active,
  html[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item.mk-rt-active,
  body[data-md-color-scheme="default"] .mk-rt-panel.mk-rt-mobile-trending-panel a.mk-rt-panel-item.mk-rt-active{
    color:var(--md-default-fg-color) !important;
    color:color-mix(in srgb, var(--md-default-fg-color) 76%, transparent) !important;
  }
 }
@media (max-width: 430px){
  #${IDS.shell}{
    font-size:min(.68rem, 3.5vw);
  }
}
    `.trim();(document.head||document.documentElement).appendChild(st);}
function chevronSvg(){return'<span class="mk-rt-chevron" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="m4 6 4 4 4-4"/></svg></span>';}
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;}
function makeLink(label,href,extraClass){const a=document.createElement("a");a.className="mk-rt-link"+(extraClass?" "+extraClass:"");a.href=href||"#";a.textContent=label;if(samePath(a.href,window.location.href))a.classList.add("mk-rt-active");return a;}
function makeTrigger(label,panelId){const btn=document.createElement("button");btn.type="button";btn.className="mk-rt-trigger";btn.id=panelId+"-trigger";btn.setAttribute("aria-haspopup","menu");btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls",panelId);const panel=document.getElementById(panelId);if(panel)panel.setAttribute("aria-labelledby",btn.id);btn.innerHTML=`<span class="mk-rt-label">${label}</span>${chevronSvg()}`;return btn;}
function ensurePanel(id){let panel=document.getElementById(id);if(!panel){panel=document.createElement("div");panel.id=id;panel.className="mk-rt-panel";panel.setAttribute("role","menu");panel.addEventListener("mouseenter",()=>{try{if(state.hoverCloseTimer)window.clearTimeout(state.hoverCloseTimer);}catch(_){}
state.hoverCloseTimer=0;});panel.addEventListener("mouseleave",()=>queueHoverClose());panel.addEventListener("focusin",clearHoverTimers);panel.addEventListener("keydown",(event)=>{if(!["ArrowDown","ArrowUp","Home","End"].includes(event.key))return;const items=visibleMenuItems(panel);if(!items.length)return;event.preventDefault();const current=items.indexOf(document.activeElement);const next=event.key==="Home"?0:event.key==="End"?items.length-1:event.key==="ArrowDown"?(current+1)%items.length:(current+items.length-1)%items.length;items[next].focus();});document.body.appendChild(panel);}
return panel;}
function resetPanelInteractionState(panel){try{const active=document.activeElement;if(active&&active.blur&&panel&&panel.contains(active))active.blur();}catch(_){}
try{if(!panel)return;panel.querySelectorAll('.mk-rt-year-text-btn, .mk-rt-year-arrow, .mk-rt-panel-item').forEach((node)=>{try{node.blur&&node.blur();}catch(_){}});}catch(_){}}
function queueLocalActivityOpen(kind){const type=kind||"visits";const request={type,ts:Date.now(),source:"top-tabs"};try{window.__mkPendingLocalActivityOpen=request;}catch(_){}
try{window.dispatchEvent(new CustomEvent("mk-open-local-activity",{detail:{type,source:"top-tabs",queued:true}}));}catch(_){}
return request;}
function openLocalActivity(kind){const type=kind||"visits";try{closeOpenPanel({returnFocus:true});if(window.MkLocalActivity&&typeof window.MkLocalActivity.open==="function"){try{delete window.__mkPendingLocalActivityOpen;}catch(_){window.__mkPendingLocalActivityOpen=null;}
window.MkLocalActivity.open(type);closeOpenPanel();return;}
let pendingRequest=queueLocalActivityOpen(type);closeOpenPanel();const failed=(message)=>{if(window.__mkPendingLocalActivityOpen!==pendingRequest)return;delete window.__mkPendingLocalActivityOpen;(window.MkDialog?window.MkDialog.alert:window.alert)(message);};window.MkStartupPrefs?.ensureFeature?.("account")?.then((on)=>{if(on===false)failed("Turn on Account in Site features first.");},()=>failed("This window could not load. Check your connection and try again."));let attempts=0;const retry=()=>{if(window.__mkPendingLocalActivityOpen!==pendingRequest)return;attempts+=1;try{if(window.MkLocalActivity&&typeof window.MkLocalActivity.open==="function"){window.MkLocalActivity.open(type);if(window.__mkPendingLocalActivityOpen===pendingRequest){try{delete window.__mkPendingLocalActivityOpen;}catch(_){window.__mkPendingLocalActivityOpen=null;}}
return;}
pendingRequest=queueLocalActivityOpen(type);}catch(_){}
if(attempts<20)window.setTimeout(retry,150);else{try{window.dispatchEvent(new CustomEvent("mk-local-activity-open-failed",{detail:{type,source:"top-tabs"}}));}catch(_){}}};window.setTimeout(retry,80);}catch(_){}}
function tryDirectRandomNavigation(item){try{if(!item||!item.randomDirect)return false;const api=window.MkRandom;if(!api||typeof api.jumpFromHref!=="function")return false;api.jumpFromHref(item.href||"",{source:"top-tabs"}).catch(()=>{try{window.location.assign(item.href||"#");}catch(_){}});return true;}catch(_){return false;}}
function openPlace(id){closeOpenPanel({returnFocus:true});const wait=new AbortController(),watch={capture:true,signal:wait.signal};window.setTimeout(()=>document.addEventListener("click",(ev)=>{if(ev.isTrusted)wait.abort();},watch),0);document.addEventListener("keydown",(ev)=>{if(ev.key==="Escape")wait.abort();},watch);window.MkStartupPrefs.ensureScript("site-places.js").then((ok)=>{if(wait.signal.aborted)return;wait.abort();if(window.MkSitePlaces)window.MkSitePlaces.open(`#mk-place=${id}`);else if(!ok&&window.MkDialog)window.MkDialog.alert("This could not be loaded. Check your connection and try again.");}).catch(()=>{});}
function makePanelItem(item){if(item&&item.place){const b=document.createElement("button");b.type="button";b.className="mk-rt-panel-item";b.dataset.mkPlace=item.place;b.setAttribute("role","menuitem");b.innerHTML=`<span class="mk-rt-panel-label">${item.label}</span>${item.place === "cards" ? '<span class="mk-rt-badge" data-mk-recall-badge hidden>0</span>' : ""}`;b.addEventListener("click",()=>openPlace(item.place));return b;}
if(item&&item.action==="local-activity"){const b=document.createElement("button");b.type="button";b.className="mk-rt-panel-item";b.dataset.mkLocalKind=item.kind||"";if(item.kind==="notifications"){b.innerHTML=`<span class="mk-rt-panel-label">${item.label || ""}</span><span class="mk-rt-badge" data-mk-rt-notification-badge hidden>0</span>`;}else if(item.kind==="connections"){b.innerHTML=`<span class="mk-rt-panel-label">${item.label || ""}</span><span class="mk-rt-badge" data-mk-rt-connection-badge hidden>0</span>`;}else if(item.kind==="info"){b.innerHTML=`<span class="mk-rt-panel-label">${item.label || ""}</span><span class="mk-rt-badge mk-rt-account-badge mk-rt-panel-account-badge" data-mk-rt-account-badge>1</span><span class="mk-rt-badge mk-rt-panel-account-badge" data-mk-rt-connection-badge hidden>0</span><span class="mk-rt-badge mk-rt-panel-account-badge" data-mk-rt-notification-badge hidden>0</span>`;}else if(item.kind==="study"){b.innerHTML=`<span class="mk-rt-panel-label">${item.label || ""}</span><span class="mk-rt-badge" data-mk-recall-badge hidden>0</span>`;}else if(item.kind==="shop"||item.kind==="rewards"){b.innerHTML=`<span class="mk-rt-panel-label">${item.label || ""}</span><span class="mk-rt-badge mk-rt-shop-discount-badge" data-mk-shop-discount-badge hidden>1</span>`;}else{b.innerHTML=`<span class="mk-rt-panel-label">${item.label || ""}</span>`;}
if(item.hint)b.insertAdjacentHTML("beforeend",`<span class="mk-rt-panel-hint">${item.hint}</span>`);b.setAttribute("role","menuitem");b.addEventListener("click",(ev)=>{ev.preventDefault();ev.stopPropagation();const deals=item.kind==="rewards"&&b.querySelector("[data-mk-shop-discount-badge]");const due=item.kind==="study"&&b.querySelector("[data-mk-recall-badge]");openLocalActivity(deals&&!deals.hidden?"shop":due&&!due.hidden?"review":item.kind||"visits");});return b;}
const a=document.createElement("a");a.className="mk-rt-panel-item";a.href=item.sitePath?new URL(item.sitePath,siteRootUrl()).toString():item.href||"#";const text=document.createElement("span");text.className="mk-rt-panel-label";text.textContent=item.label||"";a.appendChild(text);a.setAttribute("role","menuitem");if(item&&item.noActive)a.dataset.mkNoActive="1";if(!(item&&item.noActive)&&samePath(a.href,window.location.href))a.classList.add("mk-rt-active");a.addEventListener("click",(ev)=>{if(item&&item.guestAction&&!consumeGuestAction(item.guestAction,{title:item.label||"",path:item.href||"",source:"top-tabs"})){ev.preventDefault();ev.stopPropagation();return;}
resetPanelInteractionState(a.closest&&a.closest(".mk-rt-panel"));closeOpenPanel();if(!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey&&!ev.altKey&&tryDirectRandomNavigation(item)){ev.preventDefault();ev.stopPropagation();return;}},true);return a;}
function fillPanel(panel,items){if(!panel)return;resetPanelInteractionState(panel);panel.classList.remove("mk-rt-mobile-year-panel","mk-rt-mobile-trending-panel");panel.innerHTML="";(items||[]).forEach((item,idx)=>{if(item&&item.action==="section"){const label=el("div","mk-rt-section-label");label.textContent=item.label||"";label.setAttribute("role","presentation");panel.appendChild(label);return;}
if(item&&item.action==="divider"){const divider=el("div","mk-rt-sep mk-rt-sep--group");divider.setAttribute("role","separator");panel.appendChild(divider);return;}
if(idx>0&&items[idx-1].action!=="section"&&items[idx-1].action!=="divider")panel.appendChild(el("div","mk-rt-sep"));if(item&&item.action==="group"){const details=document.createElement("details");details.className="mk-rt-group";if(item.open)details.open=true;const summary=document.createElement("summary");summary.textContent=item.label||"";summary.setAttribute("role","menuitem");const body=document.createElement("div");body.className="mk-rt-group-body";(item.children||[]).forEach((child,cidx)=>{if(cidx>0)body.appendChild(el("div","mk-rt-sep"));body.appendChild(makePanelItem(child));});details.appendChild(summary);details.appendChild(body);panel.appendChild(details);return;}
panel.appendChild(makePanelItem(item||{}));});}
function fillMobileYearPanel(panel,items){if(!panel)return;resetPanelInteractionState(panel);panel.__mkRtYearItem=null;panel.classList.add("mk-rt-mobile-year-panel");panel.classList.remove("mk-rt-mobile-trending-panel","mk-rt-mobile-year-course-panel");panel.innerHTML="";(items||[]).forEach((item,idx)=>{if(idx>0)panel.appendChild(el("div","mk-rt-sep"));const row=document.createElement("div");row.className="mk-rt-year-row";row.setAttribute("role","none");const textBtn=document.createElement("button");textBtn.type="button";textBtn.className="mk-rt-panel-item mk-rt-year-text-btn";const text=el("span","mk-rt-panel-label");text.textContent=item&&item.label?item.label:"Year";textBtn.appendChild(text);textBtn.setAttribute("role","menuitem");let lastTextNavAt=0;const stopOnly=(ev)=>{if(!ev)return;try{ev.stopPropagation();}catch(_){}
try{ev.stopImmediatePropagation();}catch(_){}};const swallow=(ev)=>{if(!ev)return;try{ev.preventDefault();}catch(_){}
try{ev.stopPropagation();}catch(_){}
try{ev.stopImmediatePropagation();}catch(_){}};const navigateText=(ev)=>{swallow(ev);resetPanelInteractionState(panel);const href=item&&item.href?item.href:"#";if(!href||href==="#")return;const now=Date.now?Date.now():new Date().getTime();if(now-lastTextNavAt<520)return;lastTextNavAt=now;closeOpenPanel();window.setTimeout(()=>{try{window.location.assign(href);}catch(_){window.location.href=href;}},0);};["pointerdown","mousedown","touchstart"].forEach((eventName)=>{textBtn.addEventListener(eventName,stopOnly,{capture:true,passive:false});});textBtn.addEventListener("click",navigateText,true);textBtn.addEventListener("keydown",(ev)=>{if(ev.key==="Enter"||ev.key===" ")navigateText(ev);},true);row.appendChild(textBtn);const arrow=document.createElement("button");arrow.type="button";arrow.className="mk-rt-panel-item mk-rt-year-arrow";arrow.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>';arrow.setAttribute("role","menuitem");arrow.setAttribute("aria-label",`Show ${item && item.label ? item.label : "year"} courses`);let lastArrowOpenAt=0;const openCoursesFromArrow=(ev)=>{const keyboardActivation=ev&&(ev.type==="keydown"||(ev.type==="click"&&ev.detail===0));swallow(ev);resetPanelInteractionState(panel);const now=Date.now?Date.now():new Date().getTime();if(now-lastArrowOpenAt<420)return;lastArrowOpenAt=now;const needsDirectory=!(item&&item.children&&item.children.length);fillMobileYearCoursePanel(panel,item||{},items||[]);if(state.openPanel===panel&&state.openTrigger)placePanel(panel,state.openTrigger);if(keyboardActivation){const first=visibleMenuItems(panel)[0];if(first)first.focus({preventScroll:true});}
if(needsDirectory)loadYearCourseItems(item).then((courses)=>{if(!courses.length)return;item.children=courses.concat({label:`Browse all ${item.label} courses`,href:item.href});if(state.openPanel!==panel||panel.__mkRtYearItem!==item)return;const hadFocus=panel.contains(document.activeElement);fillMobileYearCoursePanel(panel,item,items||[]);if(state.openTrigger)placePanel(panel,state.openTrigger);if(hadFocus){const first=visibleMenuItems(panel)[0];if(first)first.focus({preventScroll:true});}});};["pointerdown","mousedown","touchstart"].forEach((eventName)=>{arrow.addEventListener(eventName,stopOnly,{capture:true,passive:false});});arrow.addEventListener("click",openCoursesFromArrow,true);arrow.addEventListener("keydown",(ev)=>{if(ev.key==="Enter"||ev.key===" ")openCoursesFromArrow(ev);},true);row.appendChild(arrow);panel.appendChild(row);});}
function fillMobileYearCoursePanel(panel,item,parentItems){if(!panel)return;resetPanelInteractionState(panel);panel.classList.add("mk-rt-mobile-year-panel","mk-rt-mobile-year-course-panel");panel.classList.remove("mk-rt-mobile-trending-panel");panel.__mkRtYearItem=item;panel.innerHTML="";const back=document.createElement("button");back.type="button";back.className="mk-rt-panel-item mk-rt-year-back";back.textContent=`‹ Back to Year`;back.setAttribute("role","menuitem");back.addEventListener("click",(ev)=>{const keyboardActivation=ev.detail===0;ev.preventDefault();ev.stopPropagation();resetPanelInteractionState(panel);fillMobileYearPanel(panel,parentItems||[]);if(state.openPanel===panel&&state.openTrigger)placePanel(panel,state.openTrigger);if(keyboardActivation){const arrows=panel.querySelectorAll(".mk-rt-year-arrow");const previous=arrows[Math.max(0,(parentItems||[]).indexOf(item))];if(previous)previous.focus({preventScroll:true});}});panel.appendChild(back);const courses=item&&item.children&&item.children.length?item.children:item&&item.href?[{label:`Browse all ${item.label} courses`,href:item.href}]:[];if(!courses.length){panel.appendChild(el("div","mk-rt-sep"));const empty=document.createElement("button");empty.type="button";empty.className="mk-rt-panel-item mk-rt-year-empty";empty.textContent="No course list found";empty.setAttribute("role","menuitem");empty.disabled=true;panel.appendChild(empty);return;}
courses.forEach((course,idx)=>{panel.appendChild(el("div","mk-rt-sep"));panel.appendChild(makePanelItem(course||{}));});}
function setTriggerActive(btn,items){const walk=(arr)=>(arr||[]).some((item)=>{if(!item)return false;if(samePath(item.href,window.location.href))return true;return walk(item.children||[]);});btn.classList.toggle("mk-rt-active",walk(items));}
function clearHoverTimers(){try{if(state.hoverOpenTimer)window.clearTimeout(state.hoverOpenTimer);}catch(_){}
try{if(state.hoverCloseTimer)window.clearTimeout(state.hoverCloseTimer);}catch(_){}
state.hoverOpenTimer=0;state.hoverCloseTimer=0;}
function mkRtHexToRgb(hex){const h=String(hex||"").replace(/^#/,"");if(h.length!==6)return[30,64,175];return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function mkRtRgbToCss(rgb){return`rgb(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])})`;}
function mkRtRgbToRgbaCss(rgb,alpha){const a=Math.max(0,Math.min(1,Number(alpha)));return`rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${Number.isFinite(a) ? a : 1})`;}
function mkRtMix(a,b,t){const x=Math.max(0,Math.min(1,Number(t)||0));return[a[0]+(b[0]-a[0])*x,a[1]+(b[1]-a[1])*x,a[2]+(b[2]-a[2])*x];}
function mkRtGradientColor(stops,t){const x=Math.max(0,Math.min(1,Number(t)||0));for(let i=0;i<stops.length-1;i+=1){const a=stops[i];const b=stops[i+1];if(x>=a[0]&&x<=b[0]){const local=(x-a[0])/Math.max(0.0001,b[0]-a[0]);return mkRtMix(mkRtHexToRgb(a[1]),mkRtHexToRgb(b[1]),local);}}
return mkRtHexToRgb(stops[stops.length-1][1]);}
function applyHeaderSkinPanelGradient(panel,triggerRect){if(!panel)return;const skin=String(document.documentElement.getAttribute("data-mk-header-skin")||"");const stopsBySkin={header_skin_aurora:[[0,"#172554"],[0.48,"#0f766e"],[1,"#6d28d9"]],header_skin_sunset:[[0,"#dc2626"],[0.50,"#be123c"],[1,"#f59e0b"]],header_skin_midnight:[[0,"#020617"],[0.58,"#111827"],[1,"#1e3a8a"]],};const stops=stopsBySkin[skin];if(!stops){try{panel.style.removeProperty("background");panel.style.removeProperty("border-color");}catch(_){}
return;}
const r=triggerRect||{left:0,width:0};const center=(Number(r.left||0)+Number(r.width||0)/2)/Math.max(1,window.innerWidth||document.documentElement.clientWidth||1);const c1=mkRtGradientColor(stops,center);const c0=mkRtGradientColor(stops,center-0.10);const c2=mkRtGradientColor(stops,center+0.16);const dark=mkRtMix(c1,[8,13,28],0.22);const useGlass=String(document.documentElement.getAttribute("data-mk-dropdown-skin")||"")==="dropdown_glass";const bg=useGlass?`linear-gradient(135deg, ${mkRtRgbToRgbaCss(c0, .50)} 0%, ${mkRtRgbToRgbaCss(c1, .44)} 48%, ${mkRtRgbToRgbaCss(c2, .46)} 100%)`:`linear-gradient(135deg, ${mkRtRgbToCss(c0)} 0%, ${mkRtRgbToCss(c1)} 48%, ${mkRtRgbToCss(c2)} 100%)`;try{panel.style.setProperty("background",bg,"important");panel.style.setProperty("border-color",`rgba(${Math.round(dark[0]+80)}, ${Math.round(dark[1]+80)}, ${Math.round(dark[2]+80)}, .34)`,"important");panel.style.setProperty("color","rgba(255,255,255,.90)","important");}catch(_){}}
function closeOpenPanel(options){const trigger=state.openTrigger;clearHoverTimers();if(state.positionFrame){window.cancelAnimationFrame(state.positionFrame);state.positionFrame=0;}
if(state.openPanel){resetPanelInteractionState(state.openPanel);try{state.openPanel.classList.remove("mk-rt-open");}catch(_){}}
if(state.openTrigger){try{state.openTrigger.setAttribute("aria-expanded","false");}catch(_){}
try{if(isMobileMenuMode()&&state.openTrigger.blur)state.openTrigger.blur();}catch(_){}}
state.openPanel=null;state.openTrigger=null;state.pinned=false;try{document.documentElement.classList.remove("mk-rt-menu-open","mk-rt-panel-open");}catch(_){}
try{if(window.__rfHideYearCoursePopoverV4)window.__rfHideYearCoursePopoverV4({force:true});}catch(_){}
if(options&&options.returnFocus&&trigger&&trigger.isConnected){try{trigger.focus({preventScroll:true});}catch(_){trigger.focus();}}}
function viewportBox(){try{const vv=window.visualViewport;if(vv){return{left:Math.round(vv.offsetLeft||0),top:Math.round(vv.offsetTop||0),right:Math.round((vv.offsetLeft||0)+(vv.width||window.innerWidth||0)),bottom:Math.round((vv.offsetTop||0)+(vv.height||window.innerHeight||0)),width:Math.round(vv.width||window.innerWidth||document.documentElement.clientWidth||0),height:Math.round(vv.height||window.innerHeight||document.documentElement.clientHeight||0),};}}catch(_){}
const w=Math.round(window.innerWidth||document.documentElement.clientWidth||0);const h=Math.round(window.innerHeight||document.documentElement.clientHeight||0);return{left:0,top:0,right:w,bottom:h,width:w,height:h};}
function clampNumber(value,min,max){const n=Math.round(Number(value)||0);if(max<min)return min;return Math.max(min,Math.min(max,n));}
function placePanel(panel,trigger,repositionOnly){if(!panel||!trigger)return;const r=trigger.getBoundingClientRect();const view=viewportBox();const placementKey=[r.left,r.top,r.right,r.bottom,r.width,view.left,view.top,view.width,view.height].join('|');if(repositionOnly&&panel.__mkRtPlacementKey===placementKey)return;panel.__mkRtPlacementKey=placementKey;panel.classList.add("mk-rt-open");panel.style.visibility="hidden";panel.style.left="0px";panel.style.top="0px";panel.style.width="max-content";applyHeaderSkinPanelGradient(panel,r);const gap=Math.max(8,Math.min(14,Math.round(view.width*0.018)||8));const availableW=Math.max(120,view.width-gap*2);const mobile=isMobileMenuMode();const panelFloor=mobile?Math.max(view.top+gap,r.bottom+6):view.top+gap;const availableH=Math.max(80,view.bottom-gap-panelFloor);const minW=Math.ceil(Math.max(r.width||0,0));panel.style.minWidth=minW?`${minW}px`:"0px";panel.style.maxWidth=`${availableW}px`;panel.style.maxHeight=`${availableH}px`;panel.style.overflowX="hidden";panel.style.setProperty("overflow-y","auto","important");panel.style.setProperty("touch-action","pan-y");panel.style.setProperty("overscroll-behavior","contain");let pw=Math.ceil(panel.getBoundingClientRect().width||panel.offsetWidth||panel.scrollWidth||120);if(pw>availableW){panel.style.width=`${availableW}px`;pw=availableW;}
let ph=Math.ceil(panel.getBoundingClientRect().height||panel.offsetHeight||panel.scrollHeight||80);if(ph>availableH){panel.style.maxHeight=`${availableH}px`;ph=availableH;}
let left=Math.round(r.left);const belowTop=Math.round(r.bottom+6);const aboveTop=Math.round(r.top-ph-6);const spaceBelow=view.bottom-gap-belowTop;const spaceAbove=aboveTop-(view.top+gap);let top=(ph>spaceBelow&&spaceAbove>spaceBelow)?aboveTop:belowTop;left=clampNumber(left,view.left+gap,view.right-gap-pw);top=clampNumber(top,panelFloor,view.bottom-gap-ph);panel.style.left=`${left}px`;panel.style.top=`${top}px`;panel.style.visibility="visible";}
function openPanelNow(panel,trigger,pinned){if(!panel||!trigger)return;try{window.__mkMarkInteractionBusy&&window.__mkMarkInteractionBusy(300);}catch(_){}
closeOpenPanel();state.openPanel=panel;state.openTrigger=trigger;state.pinned=!!pinned;trigger.setAttribute("aria-expanded","true");try{document.documentElement.classList.add("mk-rt-panel-open");if(isMobileMenuMode())document.documentElement.classList.add("mk-rt-menu-open");}catch(_){}
placePanel(panel,trigger);try{paintShopDiscountBadge();}catch(_){}}
function queueHoverOpen(panel,trigger){if(!canUseHoverDropdown())return;if(state.pinned)return;try{if(state.hoverCloseTimer)window.clearTimeout(state.hoverCloseTimer);}catch(_){}
state.hoverCloseTimer=0;if(state.openPanel===panel&&panel.classList.contains("mk-rt-open")){placePanel(panel,trigger);return;}
try{if(state.hoverOpenTimer)window.clearTimeout(state.hoverOpenTimer);}catch(_){}
state.hoverOpenTimer=0;openPanelNow(panel,trigger);}
function queueHoverClose(){if(!canUseHoverDropdown())return;try{if(state.hoverOpenTimer)window.clearTimeout(state.hoverOpenTimer);}catch(_){}
state.hoverOpenTimer=0;if(state.pinned)return;try{if(state.hoverCloseTimer)window.clearTimeout(state.hoverCloseTimer);}catch(_){}
state.hoverCloseTimer=window.setTimeout(()=>{state.hoverCloseTimer=0;if(state.pinned||isInOpenMenu(document.activeElement))return;const flyout=document.getElementById("rf-year-course-popover-v4");if(flyout&&flyout.matches(":hover"))return;closeOpenPanel();},280);}
function isInOpenMenu(target){if(!target)return false;const flyout=document.getElementById("rf-year-course-popover-v4");return!!((state.openPanel&&state.openPanel.contains(target))||(state.openTrigger&&state.openTrigger.contains(target))||(flyout&&flyout.contains(target)));}
function isTabTrigger(target){return!!(target&&target.closest&&target.closest("[data-mk-rt-bound]"));}
function visibleMenuItems(panel){return Array.from(panel.querySelectorAll('[role="menuitem"]')).filter((item)=>!item.disabled&&item.getClientRects().length&&window.getComputedStyle(item).visibility!=="hidden");}
function togglePanel(panel,trigger){if(!panel||!trigger)return;if(state.openPanel===panel&&panel.classList.contains("mk-rt-open")){if(state.pinned)closeOpenPanel();else{clearHoverTimers();state.pinned=true;}
return;}
openPanelNow(panel,trigger,true);}
function bindTrigger(trigger,panel,options){if(!trigger||!panel||trigger.dataset.mkRtBound==="1")return;trigger.dataset.mkRtBound="1";trigger.addEventListener("pointerdown",()=>{try{window.__mkMarkInteractionBusy&&window.__mkMarkInteractionBusy(300);}catch(_){}},{passive:true});trigger.addEventListener("click",(e)=>{e.preventDefault();e.stopPropagation();togglePanel(panel,trigger);});trigger.addEventListener("mouseenter",()=>queueHoverOpen(panel,trigger));trigger.addEventListener("mouseleave",()=>queueHoverClose());trigger.addEventListener("blur",()=>{if(canUseHoverDropdown())queueHoverClose();});trigger.addEventListener("keydown",(e)=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();openPanelNow(panel,trigger,true);const items=visibleMenuItems(panel);const item=e.key==="ArrowUp"?items[items.length-1]:items[0];if(item)item.focus();}});}
function isHeaderSearchRelatedTarget(target){try{if(!target||!target.closest)return false;return!!target.closest('.md-header .md-search, .md-header label[for="__search"], .md-header [data-md-component="search"], label[for="__search"], input#__search, input.md-toggle[data-md-toggle="search"]');}catch(_){return false;}}
function isHeaderSearchOpen(){try{const active=document.activeElement;const toggle=document.querySelector('input.md-toggle[data-md-toggle="search"], input#__search, #__search');const root=document.querySelector('.md-header .md-search');const focusedInSearch=!!(active&&active.closest&&active.closest('.md-header .md-search'));const checked=!!(toggle&&toggle.checked);if(focusedInSearch||checked)return true;const q=root?root.querySelector('input[data-md-component="search-query"]'):null;const output=root&&q&&String(q.value||'').trim()?root.querySelector('.md-search__output'):null;if(!output)return false;const cs=window.getComputedStyle?window.getComputedStyle(output):null;return output.offsetParent!==null&&(!cs||(cs.display!=='none'&&cs.visibility!=='hidden'&&cs.opacity!=='0'));}catch(_){return false;}}
function setHeaderSearchActive(active){try{document.documentElement.classList.toggle('mk-rt-search-active',!!active);if(document.body)document.body.classList.toggle('mk-rt-search-active',!!active);}catch(_){}
if(active)closeOpenPanel();}
function updateHeaderSearchStateSoon(delay){try{window.clearTimeout(state.searchStateTimer);}catch(_){}
state.searchStateTimer=window.setTimeout(()=>{state.searchStateTimer=0;setHeaderSearchActive(isHeaderSearchOpen());},Math.max(0,Number(delay)||0));}
function closeForHeaderSearchIfNeeded(event){const t=event&&event.target;const syntheticInput=event&&event.type==="input"&&event.isTrusted===false;if(isHeaderSearchRelatedTarget(t)&&(!syntheticInput||isHeaderSearchOpen())){setHeaderSearchActive(true);closeOpenPanel();}
updateHeaderSearchStateSoon(60);}
function bindGlobalCloseOnce(){if(state.closeBound)return;state.closeBound=true;let dismissPointerId=null;let dismissClickUntil=0;window.addEventListener("pointerdown",(e)=>{if(dismissPointerId===null)dismissClickUntil=0;const t=e&&e.target;if(!t)return;if(isInOpenMenu(t)||isTabTrigger(t))return;if(!state.openPanel)return;dismissPointerId=e.pointerId;window.__mkDropdownDismissToken=(window.__mkDropdownDismissToken||0)+1;dismissClickUntil=Date.now()+800;e.preventDefault();e.stopImmediatePropagation();},true);window.addEventListener("pointerup",(e)=>{if(dismissPointerId===null||e.pointerId!==dismissPointerId)return;dismissPointerId=null;dismissClickUntil=Date.now()+800;e.preventDefault();e.stopImmediatePropagation();closeOpenPanel();},true);window.addEventListener("pointercancel",()=>{dismissPointerId=null;dismissClickUntil=0;},true);window.addEventListener("click",(e)=>{const outsideOpenMenu=state.openPanel&&!isInOpenMenu(e.target)&&!isTabTrigger(e.target);if(Date.now()>dismissClickUntil&&!outsideOpenMenu)return;dismissClickUntil=0;e.preventDefault();e.stopImmediatePropagation();if(outsideOpenMenu)closeOpenPanel();},true);document.addEventListener("keydown",(e)=>{if(e.key==="Escape"&&state.openPanel&&!e.target.closest?.("#rf-year-course-popover-v4")){e.preventDefault();closeOpenPanel({returnFocus:true});}
else closeForHeaderSearchIfNeeded(e);},true);document.addEventListener("focusin",closeForHeaderSearchIfNeeded,true);document.addEventListener("focusin",(e)=>{if(state.openPanel&&!isInOpenMenu(e.target))closeOpenPanel();});document.addEventListener("input",closeForHeaderSearchIfNeeded,true);document.addEventListener("pointerdown",closeForHeaderSearchIfNeeded,true);document.addEventListener("click",()=>updateHeaderSearchStateSoon(80),true);document.addEventListener("keyup",()=>updateHeaderSearchStateSoon(80),true);window.addEventListener("pagehide",()=>closeOpenPanel(),{passive:true});window.addEventListener("pageshow",(e)=>{if(e.persisted)closeOpenPanel();updateHeaderSearchStateSoon(80);},{passive:true});window.addEventListener("resize",()=>{const mobileNow=isMobileMenuMode();if(state.mobileMenuMode!==null&&mobileNow!==state.mobileMenuMode){closeOpenPanel();refreshSoon(80);return;}
if(!state.openPanel||!state.openTrigger)return;window.clearTimeout(state.resizeTimer);state.resizeTimer=window.setTimeout(()=>placePanel(state.openPanel,state.openTrigger),80);});window.addEventListener("scroll",(e)=>{if(!state.openPanel||!state.openTrigger)return;if(isInOpenMenu(e.target))return;if(state.pinned){if(!state.positionFrame)state.positionFrame=window.requestAnimationFrame(()=>{state.positionFrame=0;if(state.openPanel&&state.openTrigger)placePanel(state.openPanel,state.openTrigger,true);});return;}
closeOpenPanel();},true);}
function buildShell(data){const shell=document.createElement("div");shell.id=IDS.shell;shell.setAttribute("data-build",BUILD);const left=el("div","mk-rt-left");const spacer=el("div","mk-rt-spacer");const right=el("div","mk-rt-right");const homeHref=data.home?data.home.href:new URL("index.html",siteRootUrl()).toString();left.appendChild(makeLink("Home",homeHref,"mk-rt-home"));if(data.year1&&data.year2){const yearItems=[{label:"Year 1",href:data.year1.href,children:collectYearCourseItems(data.year1)},{label:"Year 2",href:data.year2.href,children:collectYearCourseItems(data.year2)},];if(data.year3)yearItems.push({label:"Year 3",href:data.year3.href,children:collectYearCourseItems(data.year3)});const yearPanel=ensurePanel(IDS.yearPanel);if(isMobileMenuMode())fillMobileYearPanel(yearPanel,yearItems);else fillPanel(yearPanel,yearItems.map((item)=>({label:item.label,href:item.href})));const yearBtn=makeTrigger("Year",IDS.yearPanel);setTriggerActive(yearBtn,yearItems);bindTrigger(yearBtn,yearPanel);left.appendChild(yearBtn);}else if(data.year1){left.appendChild(makeLink("Year 1",data.year1.href));}else if(data.year2){left.appendChild(makeLink("Year 2",data.year2.href));}
if(data.trending&&!window.__mkExamMode){const label="Rankings";const trendingItems=rankingsItems(data.trending.href);const trendingPanel=ensurePanel(IDS.trendingPanel);fillPanel(trendingPanel,trendingItems);if(isMobileMenuMode())trendingPanel.classList.add("mk-rt-mobile-trending-panel");else trendingPanel.classList.remove("mk-rt-mobile-trending-panel");const trendingBtn=makeTrigger(label,IDS.trendingPanel);if(samePath(data.trending.href,window.location.href))trendingBtn.classList.add("mk-rt-active");bindTrigger(trendingBtn,trendingPanel);right.appendChild(trendingBtn);}
if(!window.__mkExamMode){const on=(slug)=>!document.documentElement.classList.contains(`mk-startup-${slug}-off`);const practiseItems=[];if(on("ai-quiz"))practiseItems.push({label:"Today’s concept",place:"daily"});if(on("mastery"))practiseItems.push({label:"Recall cards",place:"cards"});if(data.random&&on("ai-quiz"))practiseItems.push({label:"Random AI Quiz",href:makeRandomModeHref(data.random.href,"ai-untested"),guestAction:"random",randomDirect:true});if(accountFeatureEnabled())practiseItems.push({label:"Arena",place:"arena"});if(practiseItems.length){const practisePanel=ensurePanel(IDS.practisePanel);fillPanel(practisePanel,practiseItems);const practiseBtn=makeTrigger("Practise",IDS.practisePanel);setTriggerActive(practiseBtn,practiseItems);bindTrigger(practiseBtn,practisePanel);right.appendChild(practiseBtn);}}
if(data.random||data.find||data.custom){const randomItems=[];if(data.find||data.custom)randomItems.push({label:"Concept Finder",href:new URL("find.html",siteRootUrl()).toString(),guestAction:"concept_finder"});if(!document.documentElement.classList.contains("mk-startup-learning-path-off"))randomItems.push({label:"Concept Map",place:"map"});randomItems.push({label:"Concept Galaxy",href:new URL("galaxy.html",siteRootUrl()).toString()});if(!window.__mkExamMode)randomItems.push({label:"Interactive figures",href:new URL("figures.html",siteRootUrl()).toString()});if(!window.__mkExamMode)randomItems.push({label:"Teaching workbench",href:new URL("teaching.html",siteRootUrl()).toString()});randomItems.push({label:"Site guide",href:new URL("about.html",siteRootUrl()).toString()});if(data.random)randomItems.push({label:"Random concept",href:makeRandomModeHref(data.random.href,"unvisited"),guestAction:"random",randomDirect:true});if(data.random&&!document.documentElement.classList.contains("mk-startup-learning-path-off"))randomItems.push({label:"Random route",href:makeRandomRouteHref(data.random.href),guestAction:"guided_study",randomDirect:true});if(!data.find&&!data.custom&&data.course)randomItems.push({label:"Course Random",href:data.course.href,guestAction:"random"});const randomPanel=ensurePanel(IDS.randomPanel);fillPanel(randomPanel,randomItems);const randomBtn=makeTrigger("Explore",IDS.randomPanel);setTriggerActive(randomBtn,randomItems);bindTrigger(randomBtn,randomPanel);right.appendChild(randomBtn);}
if(accountFeatureEnabled()){const activityItems=[{label:"Account",action:"local-activity",kind:"info",hint:"Profile · Alerts · People · Activity · Settings"},{label:"Study",action:"local-activity",kind:"study",hint:"Progress · Review · Study sets · Saved"},{label:"Rewards",action:"local-activity",kind:"rewards",hint:"Collection · Level · Store"},];if(siteAdminEnabled())activityItems.push({label:"Admin",action:"local-activity",kind:"admin",hint:"Reports · AI quiz bugs · Edits · Prizes"});const activityPanel=ensurePanel(IDS.activityPanel);fillPanel(activityPanel,activityItems);const activityBtn=makeTrigger("My",IDS.activityPanel);activityBtn.dataset.mkLocalKind="my";{const lab=activityBtn.querySelector('.mk-rt-label')||activityBtn;lab.insertAdjacentHTML("beforeend",'<span class="mk-rt-badge mk-rt-account-badge" data-mk-rt-account-badge>1</span><span class="mk-rt-badge mk-rt-notification-badge mk-rt-notification-badge--trigger" data-mk-rt-notification-badge hidden>0</span><span class="mk-rt-badge mk-rt-shop-discount-badge mk-rt-shop-discount-badge--trigger" data-mk-shop-discount-badge hidden>1</span>');}
bindTrigger(activityBtn,activityPanel);right.appendChild(activityBtn);try{paintShopDiscountBadge();}catch(_){}}else{try{document.getElementById(IDS.activityPanel)?.remove();}catch(_){}}
shell.appendChild(left);shell.appendChild(spacer);shell.appendChild(right);return shell;}
function mount(){if(redirectLegacyConceptFinder())return true;ensureStyles();const tabs=document.querySelector(".md-tabs");const list=tabs?tabs.querySelector(".md-tabs__list"):null;const host=tabs?(tabs.querySelector(".md-grid")||tabs):null;if(!tabs||!host||!list)return false;const data=findLinks();if(!data.home&&!data.year1&&!data.year2&&!data.random&&!data.find&&!data.custom&&!data.trending)return false;closeOpenPanel();let existing=document.getElementById(IDS.shell);if(existing&&existing.parentNode!==host){try{existing.remove();}catch(_){}
existing=null;}
const shell=buildShell(data);if(existing){try{existing.replaceWith(shell);}catch(_){existing.remove();host.appendChild(shell);}}else{host.appendChild(shell);}
tabs.classList.add("mk-rt-active");host.classList.add("mk-rt-host");state.mounted=true;state.tabs=tabs;state.host=host;state.shell=shell;state.mobileMenuMode=isMobileMenuMode();try{shell.style.removeProperty('opacity');shell.style.removeProperty('visibility');shell.style.removeProperty('pointer-events');}catch(_){}
bindGlobalCloseOnce();updateHeaderSearchStateSoon(0);updateAccountPromptBadge();window.MkRandomTabs?.paintBadges();shell.setAttribute("data-mk-nav-ready","1");window.dispatchEvent(new CustomEvent("mk:random-tabs-ready"));return true;}
function refreshSoon(delay){window.clearTimeout(state.refreshTimer);state.refreshTimer=window.setTimeout(()=>{state.refreshTimer=0;const y=window.scrollY||document.documentElement.scrollTop||0;mount();if(y>2&&(window.scrollY||0)<2){try{window.scrollTo(0,y);}catch(_){}}},Math.max(0,Number(delay)||0));}
function initialMountWithRetry(){let tries=0;const run=()=>{tries+=1;if(mount())return;if(tries<30)window.setTimeout(run,tries<6?80:180);};run();}
function badgeOwner(){try{const p=JSON.parse(localStorage.getItem("mk_comment_profile_v1")||"{}")||{};return String(p.accountKey||p.account_key||p.nameKey||p.name_key||"").trim().toLowerCase();}catch(_){return"";}}
function setNotificationBadge(count){const n=Math.max(0,Math.min(99,Number(count)||0));state.notificationBadgeCount=n;state.notificationBadgeOwner=badgeOwner();const txt=n>=99?"99+":String(n);document.querySelectorAll('[data-mk-rt-notification-badge]').forEach((el)=>{if(!el)return;el.hidden=n<=0;el.textContent=txt;});paintShopDiscountBadge();}
function setConnectionBadge(count){const n=Math.max(0,Math.min(99,Number(count)||0));state.connectionBadgeCount=n;state.connectionBadgeOwner=badgeOwner();const txt=n>=99?"99+":String(n);document.querySelectorAll('[data-mk-rt-connection-badge]').forEach((el)=>{if(!el)return;el.hidden=n<=0;el.textContent=txt;});}
function shopDiscountsUnseen(){try{const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Amsterdam"}).format(Date.now());return localStorage.getItem("mk_shop_discount_seen_day_v1")!==today;}catch(_){return false;}}
function paintShopDiscountBadge(){const unseen=shopDiscountsUnseen();const hasAccount=hasConnectedAccountForBadge();document.querySelectorAll('[data-mk-shop-discount-badge]').forEach((el)=>{if(!el)return;const isTrigger=el.classList.contains("mk-rt-shop-discount-badge--trigger");el.hidden=!unseen||!hasAccount||(isTrigger&&state.notificationBadgeCount>0);});paintRecallBadge();}
let recountingDue=false;function paintRecallBadge(){let n=0;try{const d=JSON.parse(localStorage.getItem("mk_recall_due_v1")||"null");const now=Date.now();if(!recountingDue&&!window.__mkExamMode&&d?.on!==false&&Array.isArray(d?.due)&&d.zone!==Intl.DateTimeFormat().resolvedOptions().timeZone&&window.MkStartupPrefs?.ensureScript){recountingDue=true;window.MkStartupPrefs.ensureScript('recall-cards.js').then(ok=>ok&&window.MkRecallCards?.refreshDue?.()).catch(()=>{}).finally(()=>{recountingDue=false;});}
if(d&&d.on!==false&&Array.isArray(d.due)&&d.zone===Intl.DateTimeFormat().resolvedOptions().timeZone)n=Math.min(now<d.until?d.left:Number(d.cap)||30,d.due.filter((t)=>t<=now).length);}catch(_){}
document.querySelectorAll("[data-mk-recall-badge]").forEach((el)=>{el.hidden=n<=0;el.textContent=n>99?"99+":String(n);});}
window.MkRandomTabs={refresh:()=>refreshSoon(0),close:closeOpenPanel,setNotificationBadge,setConnectionBadge,updateAccountPromptBadge,paintShopDiscountBadge,paintRecallBadge,paintBadges(){const on=hasConnectedAccountForBadge(),reader=badgeOwner();setNotificationBadge(on&&state.notificationBadgeOwner===reader?state.notificationBadgeCount:0);setConnectionBadge(on&&state.connectionBadgeOwner===reader?state.connectionBadgeCount:0);},keepHoverOpen:clearHoverTimers,leaveHoverMenu:queueHoverClose,};window.addEventListener("mk-shop-discounts-seen",()=>{try{paintShopDiscountBadge();}catch(_){}});window.addEventListener("mk-guest-account-change",()=>{state.accountBadgeRaw=null;updateAccountPromptBadge();});window.addEventListener("mk-local-activity-change",(ev)=>{try{const t=ev&&ev.detail&&ev.detail.type||"";if(/profile|cloud-sync|account/i.test(String(t))){state.accountBadgeRaw=null;updateAccountPromptBadge();}}catch(_){}});window.addEventListener("storage",(ev)=>{if(!ev||!ev.key||ev.key==="mk_comment_profile_v1"){state.accountBadgeRaw=null;updateAccountPromptBadge();window.MkRandomTabs.paintBadges();}});function firstMount(){const has=(name)=>document.documentElement.classList.contains(name);if(!has("mk-phone")||!has("mk-app-booting")){initialMountWithRetry();return;}
window.addEventListener("mk:first-paint-settle",()=>{if(window.requestIdleCallback)window.requestIdleCallback(initialMountWithRetry,{timeout:1500});else window.setTimeout(initialMountWithRetry,200);},{once:true});}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",firstMount,{once:true});}else{firstMount();}
document.addEventListener("DOMContentSwitch",()=>refreshSoon(40));document.addEventListener("navigation:load",()=>refreshSoon(40));})();