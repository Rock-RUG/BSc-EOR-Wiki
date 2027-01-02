function __mkFetchSearchIndex(url,init){const shared=window.__mkFetchJsonShared;if(typeof shared==="function")return shared(url,init);return fetch(url,init).then(function(r){return r&&r.ok?r.json():null;});}
function getSiteRootUrl(){const script=document.querySelector('script[src*="assets/javascripts/bundle"]');const link=document.querySelector('link[href*="assets/stylesheets/main"]')||document.querySelector('link[href*="assets/stylesheets"]');const attr=script?script.getAttribute("src"):(link?link.getAttribute("href"):null);const assetUrl=attr?new URL(attr,document.baseURI):new URL(document.baseURI);const p=assetUrl.pathname;const idx=p.indexOf("/assets/");if(idx>=0)return assetUrl.origin+p.slice(0,idx+1);const base=new URL(document.baseURI);if(!base.pathname.endsWith("/"))base.pathname+="/";return base.origin+base.pathname;}
function safePath(loc){const s0=String(loc||"");return(s0.split("#")[0]||s0).replace(/^\/+/,"");}
function asStringList(x){if(!x)return[];if(Array.isArray(x))return x.map(String).filter(Boolean);if(typeof x==="string")return[x];return[];}
function getTagsFromDoc(d){const out=[];out.push(...asStringList(d&&d.tags));out.push(...asStringList(d&&d.tag));out.push(...asStringList(d&&d.meta&&d.meta.tags));out.push(...asStringList(d&&d.meta&&d.meta.tag));out.push(...asStringList(d&&d.meta&&d.meta["tags"]));return out.map(s=>String(s).trim()).filter(Boolean);}
function unitNounFromType(type){return String(type||"lecture").toLowerCase()==="week"?"Week":"Lecture";}
function unitInfoFromTags(tagSetOrArr){const tags=Array.isArray(tagSetOrArr)?tagSetOrArr:[];const withCourse=/^([a-z0-9]+)[-_]?(lecture|week)[-_]?0*(\d+)$/i;const bare=/^(lecture|week)[-_]?0*(\d+)$/i;for(const raw of tags){const t=String(raw||"").trim().toLowerCase();let m=t.match(withCourse);if(m){const unitType=String(m[2]||"lecture").toLowerCase();const unitNum=parseInt(m[3],10)||0;const unitNoun=unitNounFromType(unitType);return{courseCode:m[1],unitType,unitNum,lectureNum:unitNum,unitLabel:`${unitNoun} ${unitNum}`};}
m=t.match(bare);if(m){const unitType=String(m[1]||"lecture").toLowerCase();const unitNum=parseInt(m[2],10)||0;const unitNoun=unitNounFromType(unitType);return{courseCode:"",unitType,unitNum,lectureNum:unitNum,unitLabel:`${unitNoun} ${unitNum}`};}}
return null;}
function lectureNumFromTags(tagSetOrArr){const info=unitInfoFromTags(tagSetOrArr);return info?info.lectureNum:0;}
let __lectureMapPromise=null;function pageIndexUrl(){const held=typeof window.__mkSearchIndexDemand==="function"&&!window.__mkSearchIndexRelease;return new URL(held?"assets/search-pages.json":"search/search_index.json",getSiteRootUrl()).toString();}
function loadLectureMapOnce(){if(__lectureMapPromise)return __lectureMapPromise;__lectureMapPromise=(async()=>{const url=pageIndexUrl();const j=await __mkFetchSearchIndex(url,{cache:"no-cache"}).catch(()=>null);const docs=j&&Array.isArray(j.docs)?j.docs:[];const map=new Map();for(const d of docs){const loc=safePath(d&&d.location);if(!loc)continue;const key=loc;if(map.has(key))continue;const tags=getTagsFromDoc(d);const info=unitInfoFromTags(tags);if(info&&info.unitNum)map.set(key,info);}
return map;})();return __lectureMapPromise;}
function cleanTitle(title){const t=String(title||"").replace(/¶/g,"").replace(/\s*¶+\s*$/g,"").replace(/\s+/g," ").trim();if(!t)return"";return t.replace(/\s+-\s+BSc EOR Wiki\s*$/i,"").replace(/\s*¶+\s*$/g,"").trim();}
function courseLabelFromPath(path){const p=String(path||"").replace(/^\/+/,"");const segs=p.split("/").filter(Boolean);if(segs.length<2)return"";let courseSeg=segs[1];courseSeg=courseSeg.replace(/^\d+[a-z]-/i,"");courseSeg=courseSeg.replace(/-/g," ").trim();const parts=courseSeg.split(/\s+/).filter(Boolean);if(parts.length>=3&&/^Math$/i.test(parts[0])&&/^[IVX]+$/i.test(parts[1])){return`${parts[0]} ${parts[1].toUpperCase()}: ${parts.slice(2).join(" ")}`;}
return courseSeg;}
function rankedPageCourse(path,courseMap){const p=String(path||"").replace(/^\/+/,"");const segs=p.split("/").filter(Boolean);const practice=segs.length>=3&&/^practice$/i.test(segs[0]);if(segs.length<2||(practice&&segs.length<3))return{path:p,course:"",practice};const home=practice?(courseMap&&courseMap.homeBySlug.get(segs[1].toLowerCase()))||"":`${segs[0]}/${segs[1]}`;const course=(home&&courseMap&&courseMap.titles.get(home.toLowerCase()))||courseLabelFromPath(home||`${segs[0]}/${segs[1].replace(/(^|-)([a-z])/g, (m, dash, c) => dash + c.toUpperCase())}`);return{path:p,course,practice};}
function titleLooksLikePathForTrending(t){const s=String(t||"").trim();if(!s)return false;if(/^https?:\/\//i.test(s))return true;if(/\.html(?:[#?].*)?$/i.test(s)&&(s.includes("/")||s.includes("\\")))return true;if(/^[A-Za-z0-9._~%-]+(?:\/[A-Za-z0-9._~%-]+)+\.html$/i.test(s))return true;return false;}
function titleLookupKey(path){let p=String(path||"").trim();try{const u=new URL(p,document.baseURI);const root=new URL(getSiteRootUrl(),document.baseURI);if(u.origin===root.origin){let rp=root.pathname||"/";if(!rp.endsWith("/"))rp+="/";let up=u.pathname||"";if(up.toLowerCase().startsWith(rp.toLowerCase()))up=up.slice(rp.length);else up=up.replace(/^\/+/,"");p=up;}}catch(_){}
try{p=decodeURIComponent(p);}catch(_){}
return p.split("#")[0].split("?")[0].replace(/\\/g,"/").replace(/^\/+/,"").replace(/\/index\.html$/i,"/").replace(/\/+$/g,"").toLowerCase();}
function humanTitleFromPath(path){const base=String(path||"").split("#")[0].split("?")[0].split("/").pop()||String(path||"");return base.replace(/\.html$/i,"").replace(/[-_]+/g," ").replace(/\b\w/g,(m)=>m.toUpperCase()).trim()||String(path||"");}
function displayTitle(item,titleMap){const key=titleLookupKey(item&&item.path);const fromIndex=titleMap&&titleMap.get?(titleMap.get(key)||(key.endsWith(".html")?titleMap.get(key.slice(0,-5)):titleMap.get(key+".html"))||""):"";if(fromIndex&&!titleLooksLikePathForTrending(fromIndex))return fromIndex;const raw=cleanTitle(item&&item.title);if(raw&&!titleLooksLikePathForTrending(raw))return raw;return humanTitleFromPath(item&&item.path);}
function escapeTrendingHtml(s){return String(s||"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");}
function normaliseMathExpr(expr){let s=String(expr||"").trim();if(!s)return"";s=s.replace(/\\mathbb\s*\{\s*([RNZQC])\s*\}\s*\^\s*\{?\s*([A-Za-z0-9]+)\s*\}?/g,"\\mathbb{$1}^{$2}").replace(/\\mathbb\s*([RNZQC])\s*\^\s*\{?\s*([A-Za-z0-9]+)\s*\}?/g,"\\mathbb{$1}^{$2}").replace(/\\mathbb\s*\{\s*([RNZQC])\s*\}/g,"\\mathbb{$1}").replace(/\\mathbb\s*([RNZQC])/g,"\\mathbb{$1}").replace(/\s+/g," ").trim();return s;}
function normaliseKnownMathTitle(title){let s=String(title||"").trim();s=s.replace(/^p{2,}-series$/i,"p-series").replace(/^p{2,}-test$/i,"p-test").replace(/\bWeierstrass\s+M{2,}-test\b/i,"Weierstrass M-test").replace(/\bR+n?mathbb\s+R\^nR*n?\b/gi,"$\\mathbb{R}^{n}$");if(/^p-series$/i.test(s))return"$p$-series";if(/^p-test$/i.test(s))return"$p$-test";if(/^Weierstrass\s+M-test$/i.test(s))return"Weierstrass $M$-test";s=s.replace(/\$\$\s*([^$\n]+?)\s*\$\$/g,(_,expr)=>`$${normaliseMathExpr(expr)}$`);if(!/(?:\\\([^)]*\\\)|\$[^$\n]+\$)/.test(s)){s=s.replace(/\\mathbb\s*(?:\{\s*([RNZQC])\s*\}|([RNZQC]))\s*(?:\^\s*(?:\{\s*([A-Za-z0-9]+)\s*\}|([A-Za-z0-9]+)))?/g,(_,b1,b2,p1,p2)=>{const base=b1||b2;const pow=p1||p2||"";return pow?`$\\mathbb{${base}}^{${pow}}$`:`$\\mathbb{${base}}$`;});s=s.replace(/\bR\s*\^\s*([A-Za-z0-9]+)\b/g,(_,pow)=>{return`$\\mathbb{R}^{${pow}}$`;});}
return s;}
function titleToHtml(title){const src=normaliseKnownMathTitle(title);const re=/\$([^$\n]+?)\$|\\\((.*?)\\\)/g;let out="";let last=0;let m;while((m=re.exec(src))){out+=escapeTrendingHtml(src.slice(last,m.index));const expr=normaliseMathExpr(m[1]!=null?m[1]:m[2]);out+=`<span class="mk-title-math">\\(${escapeTrendingHtml(expr)}\\)</span>`;last=re.lastIndex;}
out+=escapeTrendingHtml(src.slice(last));return out;}
function displayCourseLecture(item,lectureMap,courseMap){const{path:p,course,practice}=rankedPageCourse(item.path,courseMap);const raw=lectureMap&&lectureMap.get(p)?lectureMap.get(p):null;const unitLabel=practice?"Worked problem":raw&&typeof raw==="object"?(raw.unitLabel||`${unitNounFromType(raw.unitType)} ${raw.unitNum || raw.lectureNum || ""}`.trim()):(raw?`Lecture ${raw}`:"");return[course,unitLabel].filter(Boolean);}
function courseLectureNode(parts,cls){const node=document.createElement("span");node.className=cls;(parts||[]).forEach((part,i)=>{if(i){const sep=document.createElement("span");sep.className="trending-course-sep";sep.setAttribute("aria-hidden","true");node.appendChild(sep);}
const text=document.createElement("span");text.textContent=part;node.appendChild(text);});if(parts&&parts.length)node.title=parts.join(" · ");return node;}
(function(){const API_BASE=String(window.MKDOCS_HOT_API_BASE||"https://hot.eor-wiki.workers.dev");const USER_RANKING_CACHE_TTL_MS=10*60*1000;const USER_RANKING_MEMORY_TTL_MS=60*1000;const latestRankingRequests=new Map();const RANKING_FETCH_TIMEOUT_MS=30000;function rankingFetch(url){const controller=typeof AbortController==="function"?new AbortController():null;let timer=0;if(controller){timer=window.setTimeout(()=>{try{controller.abort();}catch(_){}},RANKING_FETCH_TIMEOUT_MS);if(timer&&typeof timer.unref==="function")timer.unref();}
const request=fetch(url,Object.assign({cache:"no-store"},controller?{signal:controller.signal}:{}));const clear=()=>{if(timer)window.clearTimeout(timer);};request.then(clear,clear);return request;}
function ensureStylesOnce(){const STYLE_ID="trending-style-v25-ranking-disclosure";if(document.getElementById(STYLE_ID))return;try{const old24=document.getElementById("trending-style-v24-avatar-frame-safe-area");if(old24&&old24.parentNode)old24.parentNode.removeChild(old24);}catch(_){}
try{const old23=document.getElementById("trending-style-v23-board-refresh");if(old23&&old23.parentNode)old23.parentNode.removeChild(old23);}catch(_){}
try{const old22=document.getElementById("trending-style-v22-mobile-title-ellipsis");if(old22&&old22.parentNode)old22.parentNode.removeChild(old22);}catch(_){}
["trending-style-v9-solid-flame","trending-style-v10-outline-hot-h1","trending-style-v11-map-frame-sync","trending-style-v12-isolated-hot-hover","trending-style-v13-hot-mobile-menu","trending-style-v15-unified","trending-style-v14-hot-no-today-h1-right","trending-style-v15-unified-metric-switch","trending-style-v16-rankings-compact-switch","trending-style-v17-active-users-profile-cards","trending-style-v18-active-users-inline-frames","trending-style-v19-active-users-total-xp-align","trending-style-v21-ranking-labels"].forEach((id)=>{try{const old=document.getElementById(id);if(old&&old.parentNode)old.parentNode.removeChild(old);}catch(_){}});const st=document.createElement("style");st.id=STYLE_ID;st.textContent=`
/* Per-board freshness line + refresh button */
.trending-board-meta{
  display:flex; align-items:center; justify-content:space-between; gap:10px;
  margin-top:.5rem; padding-top:.5rem;
  border-top:1px solid var(--md-default-fg-color--lightest, rgba(0,0,0,.08));
  font-size:.82em; color:var(--md-default-fg-color--light, #6b7280);
}
.trending-board-time{ flex:1 1 auto; min-width:0; white-space:normal; overflow-wrap:break-word; }
.trending-board-refresh{
  flex:0 0 auto; display:inline-flex; align-items:center; gap:.35em;
  padding:.28rem .6rem; border-radius:999px; cursor:pointer;
  border:1px solid var(--md-default-fg-color--lighter, rgba(0,0,0,.16));
  background:var(--md-default-bg-color, #fff); color:inherit;
  font:inherit; font-size:.95em; line-height:1; transition:background .15s ease, border-color .15s ease;
}
.trending-board-refresh:hover{ border-color:var(--md-accent-fg-color, #2563eb); color:var(--md-accent-fg-color, #2563eb); }
.trending-board-refresh-icon{ display:inline-block; }
.trending-board-refresh.is-busy{ opacity:.6; pointer-events:none; }
.trending-board-refresh.is-busy .trending-board-refresh-icon{ animation:trending-board-spin .8s linear infinite; }
@keyframes trending-board-spin{ to{ transform:rotate(360deg); } }
.trending-user-ranking-note{
  margin:-.15rem 0 .7rem; padding:.48rem .62rem; border-radius:10px;
  background:color-mix(in srgb,var(--md-accent-fg-color,#2563eb) 7%,transparent);
  color:var(--md-default-fg-color--light,#6b7280); font-size:.76rem; line-height:1.4;
}
@media (max-width: 900px), (pointer: coarse){
  .trending-board-refresh-text{ display:none; }
  .trending-board-refresh{ padding:.34rem .5rem; }
  .trending-user-ranking-note{ margin:-.05rem 0 .62rem; font-size:.72rem; }
}

@media (max-width: 900px), (pointer: coarse){
  /* tabs: 4 buttons in one row */
  .trending-tabs{ display:flex; gap:12px; flex-wrap:wrap; align-items:center; }
  .trending-tab{ flex: 0 0 auto; width:auto; min-width:max-content; padding: .46rem .82rem; font-size: .96em; white-space:nowrap; }

  /* column head (Concept / views) */
  .trending-colhead{
    display:grid;
    grid-template-columns: 22px minmax(0, 1fr) max-content;
    column-gap: 10px;
    padding: .25rem 0 .55rem;
    margin-top: .25rem;
    opacity: .72;
    font-weight: 750;
    letter-spacing: .2px;
    min-width:0;
  }
  .trending-colhead > *{ min-width:0; }
  .trending-colhead-right{ justify-self:end; white-space:nowrap; }

  /* list: remove default left gutter; tighten rank column */
  .trending-list{ list-style:none !important; padding:0 !important; margin:0 !important; padding-inline-start:0 !important; min-width:0 !important; }
  .trending-item{
    display:grid;
    grid-template-columns: 22px minmax(0, 1fr) max-content;
    grid-template-areas:
      "rank title meta"
      ".    course meta";
    column-gap: 10px;
    row-gap: 2px;
    align-items:start;
    padding: .58rem 0;
    min-width:0;
    max-width:100%;
    overflow:hidden;
  }
  .trending-rank{ grid-area: rank; text-align:left; opacity:.8; min-width:0; }
  .trending-link{
    grid-area:title;
    display:block;
    min-width:0;
    max-width:100%;
    overflow-wrap:break-word;
    white-space:normal;
  }
  .trending-course{
    grid-area:course;
    display:block;
    min-width:0;
    max-width:100%;
    overflow-wrap:break-word;
    white-space:normal;
    text-align:left !important;
    justify-self:stretch;
    opacity:.72;
  }
  .trending-meta{ grid-area: meta; text-align:right; justify-self:end; opacity:.76; min-width:max-content; white-space:nowrap; }
}

.trending-link mjx-container,
.trending-link .MathJax{
  display:inline-block;
  vertical-align:baseline;
  border-bottom: max(1px, .06em) solid currentColor;
  padding-bottom: .02em;
}

.trending-link .mk-title-math{
  font-family: Georgia, "Times New Roman", serif;
  font-style: italic;
  font-weight: 500;
}

/* ===== Unified Trending page: metric switch + one table at a time ===== */
.trending-unified{
  width:100%;
}
.trending-metric-switch{
  display:flex;
  flex-direction:column;
  gap:.7rem;
  align-items:center;
  justify-content:center;
  margin:0 0 1rem;
}
.trending-metric-group{
  width:100%;
  min-width:0;
  overflow-x:auto;
  scrollbar-width:thin;
}
.trending-metric-row{
  display:flex;
  flex-wrap:nowrap;
  align-items:center;
  justify-content:center;
  gap:.7rem;
  width:max-content;
  min-width:100%;
  padding:.1rem .12rem .3rem;
  box-sizing:border-box;
}
.trending-metric-btn{
  appearance:none;
  flex:0 0 auto;
  width:auto;
  max-width:100%;
  min-width:max-content;
  border:1px solid color-mix(in srgb, var(--md-default-fg-color) 13%, transparent);
  background:color-mix(in srgb, var(--md-default-bg-color) 92%, var(--md-primary-fg-color) 8%);
  color:var(--md-default-fg-color);
  border-radius:999px;
  padding:.46rem 1.28rem;
  font:inherit;
  font-weight:750;
  line-height:1.12;
  white-space:nowrap;
  cursor:pointer;
  box-shadow:none;
  -webkit-tap-highlight-color:transparent;
}
.trending-metric-btn:hover,
.trending-metric-btn:focus-visible{
  border-color:var(--md-accent-fg-color);
  color:var(--md-default-fg-color);
  outline:0;
}
.trending-metric-btn.is-active{
  border-color:var(--md-accent-fg-color);
  background:color-mix(in srgb, var(--md-accent-fg-color) 14%, var(--md-default-bg-color) 86%);
  color:var(--md-default-fg-color);
}
.trending-unified .trending-grid{
  display:block;
}
.trending-unified .trending-block[hidden]{
  display:none !important;
}
.trending-unified .trending-block-title{
  display:block;
}
.trending-unified .trending-block-header{
  margin-top:.1rem;
}
.trending-unified .trending-tabs{
  margin-top:.15rem;
}



/* ===== Active users ranking: account-style profile rows ===== */
.trending-block.trending-user-block{
  --trending-user-rank-col:42px;
  --trending-user-xp-col:7.25rem;
  --trending-user-col-gap:14px;
}
.trending-block.trending-user-block .trending-list{
  list-style:none !important;
  padding:0 !important;
  margin:.55rem 0 0 !important;
  padding-inline-start:0 !important;
  width:100%;
  max-width:none;
  box-sizing:border-box;
}
.trending-user-item{
  list-style:none !important;
  display:grid !important;
  grid-template-columns:var(--trending-user-rank-col) minmax(0, 1fr) var(--trending-user-xp-col);
  grid-template-areas:none !important;
  align-items:center;
  column-gap:var(--trending-user-col-gap);
  width:100%;
  max-width:none;
  box-sizing:border-box;
  margin:.48rem 0;
  padding:.42rem 0;
  border:0;
  border-radius:0;
  background:transparent;
  box-shadow:none;
  overflow:visible;
}
.trending-user-item + .trending-user-item{
  border-top:0;
}

.trending-user-item .trending-rank{
  width:32px;
  text-align:center;
  color:color-mix(in srgb, var(--md-default-fg-color) 70%, transparent);
  font-weight:750;
  font-variant-numeric:tabular-nums;
  transform:translate(4px, 2px);
}
.trending-block.trending-user-block .trending-block-header{
  display:grid;
  grid-template-columns:minmax(0, 1fr) var(--trending-user-xp-col);
  align-items:end;
  column-gap:var(--trending-user-col-gap);
  width:100%;
  max-width:none;
  box-sizing:border-box;
}
.trending-block.trending-user-block .trending-tabs{
  min-width:0;
}
.trending-block.trending-user-block .trending-metahead{
  justify-self:end;
  text-align:right;
  width:var(--trending-user-xp-col);
  min-width:0;
}
.trending-user-profile{
  min-width:0;
  min-height:72px;
  display:grid;
  grid-template-columns:88px minmax(0, 1fr);
  align-items:center;
  column-gap:14px;
}
.trending-user-avatar,
.trending-user-avatar .trending-user-avatar-core{
  width:54px;
  height:54px;
  border-radius:999px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  box-sizing:border-box;
}
.trending-user-avatar{
  position:relative;
  flex:0 0 auto;
  justify-self:center;
  align-self:center;
  overflow:visible;
  isolation:isolate;
  background:transparent;
  color:var(--md-default-fg-color);
  font-weight:850;
  font-size:1rem;
  line-height:1;
}
.trending-user-avatar .trending-user-avatar-core{
  position:relative;
  z-index:1;
  overflow:hidden;
  border:1px solid color-mix(in srgb, var(--md-default-fg-color) 14%, transparent);
  background:color-mix(in srgb, var(--md-primary-fg-color) 14%, var(--md-default-bg-color));
}
.trending-user-avatar img{
  width:100%;
  height:100%;
  object-fit:cover;
  display:block;
  border-radius:inherit;
}
.trending-user-avatar .mk-avatar-frame-art{ position:absolute; filter:none!important; z-index:2; left:-40%; top:-40%; width:180%; height:180%; max-width:none; max-height:none; border:0; border-radius:0; object-fit:contain; pointer-events:none; }
.trending-user-avatar .mk-avatar-frame-ring{ position:absolute; z-index:3; inset:-3%; border-radius:50%; pointer-events:none; background:radial-gradient(closest-side,transparent 88%,hsl(var(--mk-ring) 62% 30%) 88.6% 90%,hsl(var(--mk-ring) 70% 52%) 90.8% 97%,hsl(var(--mk-ring) 62% 30%) 98%); }
.trending-user-main{
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:4px;
}
.trending-user-name-row{
  min-width:0;
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
}
.trending-user-name,
.trending-user-name:visited{
  color:var(--md-default-fg-color) !important;
  font-weight:850;
  font-size:1.08rem;
  text-decoration:none !important;
  background-image:none !important;
  line-height:1.18;
  white-space:nowrap;
}
.trending-user-name:hover,
.trending-user-name:focus{
  color:var(--md-accent-fg-color) !important;
  text-decoration:none !important;
  background-image:none !important;
}
.trending-user-quick{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex-wrap:wrap;
}
/* The pair travels together: on a phone the group wraps to the next line
   rather than stacking one button above the other. */
.trending-quick-buttons{
  display:inline-flex;
  align-items:center;
  gap:4px;
  flex-shrink:0;
}
.trending-quick-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:1.6rem;
  height:1.6rem;
  padding:0;
  border:1px solid color-mix(in srgb, var(--md-default-fg-color) 22%, transparent);
  border-radius:999px;
  background:transparent;
  color:var(--md-default-fg-color);
  cursor:pointer;
  opacity:.72;
}
.trending-quick-btn:hover,
.trending-quick-btn:focus-visible{ opacity:1; }
.trending-quick-btn[disabled]{ cursor:default; opacity:.4; }
.trending-quick-btn svg{ width:.92rem; height:.92rem; }
.trending-quick-sr{
  position:absolute;
  width:1px;
  height:1px;
  overflow:hidden;
  clip-path:inset(50%);
  white-space:nowrap;
}
.trending-quick-status{
  font-size:.66rem;
  font-weight:600;
  opacity:.78;
}
.trending-quick-status[data-error]{ color:var(--md-typeset-del-color, #c62828); opacity:1; }
.trending-user-level{
  position:relative;
  overflow:hidden;
  isolation:isolate;
  display:inline-flex;
  align-items:center;
  gap:5px;
  border:1px solid color-mix(in srgb, var(--md-accent-fg-color) 48%, transparent);
  background:color-mix(in srgb, var(--md-accent-fg-color) 10%, transparent);
  color:var(--md-default-fg-color);
  border-radius:999px;
  padding:.22rem .58rem;
  font-size:.72rem;
  font-weight:850;
  line-height:1;
  white-space:nowrap;
  box-sizing:border-box;
  min-width:3.65rem;
  justify-content:center;
}
.trending-user-level::after{
  content:"";
  position:absolute;
  right:-4px;
  top:50%;
  width:4px;
  height:42%;
  transform:translateY(-50%);
  border:1px solid color-mix(in srgb, var(--md-accent-fg-color) 48%, transparent);
  border-left:0;
  border-radius:0 999px 999px 0;
  background:color-mix(in srgb, var(--md-accent-fg-color) 8%, transparent);
  pointer-events:none;
}
.trending-user-level-fill{
  position:absolute;
  inset:0 auto 0 0;
  width:0%;
  max-width:100%;
  min-width:0;
  border-radius:inherit;
  background:linear-gradient(90deg, color-mix(in srgb, var(--md-accent-fg-color) 26%, transparent), color-mix(in srgb, var(--md-accent-fg-color) 14%, transparent));
  z-index:0;
  pointer-events:none;
}
.trending-user-level strong,
.trending-user-level .trending-user-level-xp{
  position:relative;
  z-index:1;
}
.trending-user-level-xp{
  display:none;
}
.trending-user-total-xp{
  color:color-mix(in srgb, var(--md-default-fg-color) 70%, transparent);
  font-size:.72rem;
  font-weight:600;
  white-space:nowrap;
  line-height:1;
}
.trending-user-intro{
  min-width:0;
  color:color-mix(in srgb, var(--md-default-fg-color) 72%, transparent);
  font-size:.84rem;
  line-height:1.35;
  white-space:normal;
  overflow-wrap:break-word;
}
.trending-user-intro.is-empty{
  opacity:.74;
  font-style:italic;
}
.trending-user-period-xp{
  justify-self:end;
  align-self:center;
  text-align:right;
  width:var(--trending-user-xp-col);
  min-width:0;
  font-size:.78rem;
  font-weight:600;
  font-variant-numeric:tabular-nums;
  color:var(--md-default-fg-color);
  white-space:nowrap;
}
.trending-quiz-correct-score{
  line-height:1.18;
}
.trending-block[data-metric="collection_value"] .trending-user-period-xp,
.trending-block[data-metric="spenders"] .trending-user-period-xp,
.trending-block[data-metric="eor_rating"] .trending-user-period-xp{
  white-space:normal;
  overflow-wrap:anywhere;
  line-height:1.25;
}
.trending-rating-value{
  display:block;
  font-size:.9rem;
  font-weight:750;
}
.trending-rating-change{
  display:block;
  font-size:.66rem;
  font-weight:600;
  opacity:.72;
}
.trending-user-name[aria-busy="true"]{ cursor:progress; opacity:.65; }
.trending-rivals-toggle{ appearance:none; border:1px solid color-mix(in srgb,var(--md-default-fg-color) 18%,transparent); border-radius:999px; background:transparent; color:inherit; font:inherit; font-size:.7rem; font-weight:700; padding:.3rem .7rem; cursor:pointer; }
.trending-rivals-toggle.is-active{ border-color:var(--md-accent-fg-color); color:var(--md-accent-fg-color); background:color-mix(in srgb,var(--md-accent-fg-color) 9%,transparent); }
.trending-rivals-toggle[hidden],.trending-rivals-note[hidden]{ display:none !important; }
.trending-rivals-bar{ display:flex; align-items:center; flex-wrap:wrap; gap:.35rem .6rem; margin:.1rem 0 .35rem; }
.trending-rivals-note{ margin:0; font-size:.68rem; opacity:.75; }
.trending-user-item.is-rival{ box-shadow:inset 3px 0 0 color-mix(in srgb,var(--md-accent-fg-color) 70%,transparent); }
.trending-rival-gap{ font-size:.66rem; font-weight:650; opacity:.78; }

.trending-profile-error{ flex-basis:100%; font-size:.65rem; }
.trending-quiz-wrong{
  display:block;
  margin-top:.18rem;
  color:color-mix(in srgb, var(--md-default-fg-color) 74%, transparent);
  font-size:.72rem;
  font-weight:500;
}

@media (max-width: 900px), (pointer: coarse){
  .trending-metric-switch{
    gap:.44rem;
    margin-bottom:.85rem;
  }
  .trending-metric-row{ gap:.44rem; }
  .trending-metric-btn{
    width:auto;
    min-width:max-content;
    border-radius:999px;
    padding:.34rem .46rem;
    font-size:.72rem;
    white-space:nowrap;
    text-align:center;
  }
  .trending-unified .trending-tabs{
    display:grid;
    grid-template-columns:repeat(2, minmax(0, 1fr));
    gap:.42rem;
  }
  .trending-unified .trending-tab{
    width:100%;
    max-width:100%;
    min-width:0;
    padding:.38rem .44rem;
    font-size:.70rem;
    white-space:normal;
    line-height:1.12;
    text-align:center;
    overflow-wrap:break-word;
  }
}



@media (max-width: 900px), (pointer: coarse){
  .trending-block.trending-user-block{
    --trending-user-rank-col:22px;
    --trending-user-xp-col:4.9rem;
    --trending-user-col-gap:8px;
  }
  .trending-user-item{
    grid-template-columns:var(--trending-user-rank-col) minmax(0, 1fr) var(--trending-user-xp-col) !important;
    grid-template-areas:none !important;
    column-gap:var(--trending-user-col-gap);
    margin:.42rem 0;
    padding:.58rem .5rem .58rem .45rem !important;
    border-radius:0;
    background:transparent;
    box-shadow:none;
  }
  .trending-user-item .trending-rank{
    width:20px;
    font-size:.78rem;
  }
  .trending-user-profile{
    min-height:62px;
    grid-template-columns:68px minmax(0, 1fr);
    column-gap:9px;
  }
  .trending-user-avatar,
  .trending-user-avatar .trending-user-avatar-core{
    width:40px;
    height:40px;
    font-size:.78rem;
  }
  .trending-user-name{
    font-size:.90rem;
  }
  .trending-user-level{
    padding:.16rem .44rem;
    font-size:.62rem;
  }
  .trending-user-level-xp{
    display:none;
  }
  .trending-user-total-xp{
    flex-basis:100%;
    font-size:.62rem;
    line-height:1.15;
  }
  .trending-user-intro{
    font-size:.70rem;
    max-width:100%;
  }
  .trending-user-period-xp{
    width:var(--trending-user-xp-col);
    min-width:0;
    font-size:.74rem;
  }
}

    `.trim();document.head.appendChild(st);}
function periodPhrase(p){return p==="today"?" today":p==="7d"?", last 7 days":p==="30d"?", last 30 days":", all time";}
function periodMetricLabel(period,metric){const m=String(metric||"views");const p=String(period||"7d");if(p==="honors")return m==="spenders"?"Spent that month":m==="eor_rating"?"Rating gained":m==="collection_value"?"Value gained that month":"XP that month";if(m==="collection_value")return p==="all"?"Collection value":"Change"+periodPhrase(p);if(m==="spenders")return p==="all"?"Total spent":"Spent"+periodPhrase(p);if(m==="eor_rating")return p==="all"?"EOR Rating":"Change"+periodPhrase(p);if(m==="popular")return p==="all"?"Total score":"Score"+periodPhrase(p);if(m==="hardest")return"First-try accuracy"+periodPhrase(p);if(m==="rising"){if(p==="today")return"Views vs yesterday";if(p==="30d")return"Views vs previous 30 days";return"Views vs previous 7 days";}
if(m==="mastered")return p==="all"?"Learners rating Mastered":"Rated Mastered"+periodPhrase(p);if(m==="lively")return"Liveliness"+periodPhrase(p);if(m==="saved")return"Saves"+periodPhrase(p);if(m==="tested")return"Answers"+periodPhrase(p);if(m==="comments")return"Comments"+periodPhrase(p);if(m==="active_days")return"Active days"+periodPhrase(p);if(m==="users")return p==="all"?"Total XP":"XP"+periodPhrase(p);if(m==="quiz_correct")return"Correct"+periodPhrase(p);return"Readers"+periodPhrase(p);}
function metricValue(item,metric){if(!item)return 0;if(metric==="active_days")return`${formatTrendingInteger(item.activeDays ?? item.score ?? item.count)} days`;if(metric==="collection_value")return`${formatTrendingInteger(item.score)} EORbits`;if(metric==="spenders")return`${formatTrendingInteger(item.spent != null ? item.spent : item.score)} EORbits`;if(metric==="eor_rating"){if(item.periodGain!=null)return formatRatingGain(item.periodGain);return formatTrendingInteger(item.rating!=null?item.rating:item.score);}
if(metric==="popular"||metric==="lively"){const v=item.score!=null?item.score:item.count;return Number.isInteger(Number(v))?String(Number(v)):String(Number(v||0).toFixed(1)).replace(/\.0$/,"");}
if(metric==="hardest"){const c=item.components||{};const pct=Number(c.accuracyPct!=null?c.accuracyPct:item.score)||0;return`${formatTrendingNumber(Math.round(pct * 10) / 10)}% right`;}
if(metric==="rising"){const c=item.components||{},current=Number(c.current!=null?c.current:item.count)||0;const previous=Number(c.previous||0),ratio=Number(c.ratio!=null?c.ratio:item.score)||0;return`×${formatTrendingNumber(Math.round(ratio * 10) / 10)} · ${formatTrendingInteger(current)} vs ${formatTrendingInteger(previous)}`;}
if(metric==="mastered"){const learners=Number(item.count||0);return`${formatTrendingInteger(learners)} ${learners === 1 ? "learner" : "learners"}`;}
if(metric==="users"){return formatTrendingXp(userPeriodXp(item));}
if(metric==="quiz_correct"){return formatTrendingInteger(userQuizCorrectCount(item));}
return String(item.count||0);}
function firstDefinedValue(obj,keys){const source=obj&&typeof obj==="object"?obj:{};const profile=source.profile&&typeof source.profile==="object"?source.profile:{};for(const key of keys||[]){if(source[key]!=null&&source[key]!=="")return source[key];if(profile[key]!=null&&profile[key]!=="")return profile[key];}
return"";}
let trendingNumberFallback=null;function trendingNumbers(){if(window.MkNumberFormat)return window.MkNumberFormat;if(!trendingNumberFallback){const make=(options)=>{try{return new Intl.NumberFormat("en-GB",options);}catch(_){return{format:(n)=>String(n)};}};const xp=make({minimumFractionDigits:1,maximumFractionDigits:1}),decimal=make({maximumFractionDigits:1}),whole=make({maximumFractionDigits:0});const finite=(value)=>{const n=Number(value||0);return Number.isFinite(n)?n:0;};trendingNumberFallback={xp:(value)=>xp.format(Math.round(finite(value)*10)/10),decimal:(value)=>decimal.format(Math.round(finite(value)*10)/10),eorbits:(value)=>whole.format(Math.floor(finite(value)+1e-9)),integer:(value)=>whole.format(Math.round(finite(value))),percent:(value)=>whole.format(Math.round(finite(value))),};}
return trendingNumberFallback;}
function formatTrendingNumber(value){return trendingNumbers().decimal(value);}
function formatTrendingInteger(value){return trendingNumbers().integer(Math.max(0,Number(value||0)||0));}
function trendingValueWithUnit(num,unit){return`<span class="trending-value-num">${escapeTrendingHtml(num)}</span><span class="trending-value-unit">${escapeTrendingHtml(unit)}</span>`;}
function formatTrendingXpNumber(value){return trendingNumbers().xp(value);}
function formatTrendingXp(value){return`${formatTrendingXpNumber(value)} XP`;}
function isTrendingUserMetric(metric){return metric==="users"||metric==="active_days"||metric==="quiz_correct"||isMilestoneMetric(metric);}
function isMilestoneMetric(metric){return metric==="collection_value"||metric==="spenders"||metric==="eor_rating";}
function formatRatingGain(value){const n=Math.round((Number(value)||0)*100)/100;const abs=Math.abs(n);const text=Number.isInteger(abs)?formatTrendingInteger(abs):String(abs);return n>0?`+${text}`:n<0?`−${text}`:"0";}
function normaliseBoardAggregate(raw){if(!raw||typeof raw!=="object"||(raw.kind!=="sum"&&raw.kind!=="mean"))return null;const value=Number(raw.value),count=Number(raw.count);return Number.isFinite(value)&&Number.isFinite(count)?{kind:raw.kind,value,count:Math.max(0,count)}:null;}
function boardAggregateParts(metric,period,agg){const n=formatTrendingInteger(agg.count),one=Number(agg.count)===1;const things=isTrendingUserMetric(metric)?(one?"public learner":"public learners"):(one?"concept":"concepts");if(metric==="hardest")return{label:"Overall",sub:`${n} first ${one ? "try" : "tries"}`,value:`${formatTrendingNumber(Math.round(agg.value * 10) / 10)}% right`};if(metric==="eor_rating"&&agg.kind==="mean")return{label:"Average",sub:`${n} ${things}`,value:formatTrendingInteger(agg.value)};const label=agg.kind==="mean"?"Average":"Total",sub=`${n} ${things}`;if(metric==="eor_rating")return{label,sub,value:formatRatingGain(agg.value)};if(metric==="collection_value")return{label,sub,value:`${period === "all" ? formatTrendingInteger(agg.value) : formatRatingGain(agg.value)} EORbits`};if(metric==="users")return{label,sub,value:formatTrendingXp(agg.value)};if(metric==="active_days")return{label,sub,value:`${formatTrendingInteger(agg.value)} days`};if(metric==="mastered")return{label,sub,value:`${formatTrendingInteger(agg.value)} ${Number(agg.value) === 1 ? "rating" : "ratings"}`};return{label,sub,value:formatTrendingInteger(agg.value)};}
function boardAggregateRow(metric,period,agg){const parts=boardAggregateParts(metric,period,agg);const li=el("li","trending-total");li.setAttribute("aria-label",`${parts.label}, ${parts.sub}: ${parts.value}`);const label=el("span","trending-total-label",parts.label);label.appendChild(el("span","trending-total-sub",parts.sub));li.appendChild(label);li.appendChild(el("span","trending-total-value",parts.value));return li;}
function ratingSecondaryHtml(item){const part=(cls,text)=>text?`<span class="${cls}">${escapeTrendingHtml(text)}</span>`:"";if(item&&item.periodGain!=null){return part("trending-rating-change-label","Rating ")+part("trending-rating-change-num",formatTrendingInteger(item.rating));}
const num=formatRatingGain(item&&item.ratingChange7d).replace(/^0$/,"±0");return part("trending-rating-change-num",num)+part("trending-rating-change-label"," in 7 days");}
function userQuizCorrectCount(item){const v=firstDefinedValue(item,["correctCount","correct","score","count","periodScore"]);const n=Number(v||0);return Number.isFinite(n)?Math.max(0,Math.round(n)):0;}
function userQuizWrongCount(item){const v=firstDefinedValue(item,["selectedWrongCount","selectedWrong","answeredWrongCount","wrongAnswerCount","wrongCount","wrong","incorrectCount","incorrect"]);const n=Number(v||0);return Number.isFinite(n)?Math.max(0,Math.round(n)):0;}
function formatQuizCorrectMetric(item){return`${formatTrendingInteger(userQuizCorrectCount(item))} correct`;}
function formatQuizWrongMetric(item){return`(${formatTrendingInteger(userQuizWrongCount(item))} wrong)`;}
const TRENDING_ACCOUNT_XP_CACHE_PREFIX="mk_account_xp_complete_cache_v6:";const TRENDING_ACCOUNT_XP_CACHE_LATEST_KEY="mk_account_xp_complete_cache_latest_v6";const TRENDING_PROFILE_KEY="mk_comment_profile_v1";function cleanTrendingProfileName(value){return String(value||"").replace(/[\u0000-\u001f<>]/g," ").replace(/\s+/g," ").trim();}
function readTrendingLocalProfile(){try{const obj=JSON.parse(localStorage.getItem(TRENDING_PROFILE_KEY)||"{}");return obj&&typeof obj==="object"?obj:{};}catch(_){return{};}}
function parseTrendingXpCache(raw){try{if(!raw)return null;const parsed=JSON.parse(raw);const score=parsed&&parsed.score?parsed.score:parsed;if(!score||typeof score!=="object")return null;if(!Array.isArray(score.breakdown)||!Array.isArray(score.dailySummary))return null;const total=Number(score.totalScore!=null?score.totalScore:score.totalXp!=null?score.totalXp:score.score);if(!Number.isFinite(total))return null;return Object.assign({},score,{totalScore:total,cachedAt:Number((parsed&&parsed.cachedAt)||score.cachedAt||score.lastSyncedAt||0)||0});}catch(_){return null;}}
function trendingSnapshotBelongsToProfile(score,profile){if(!score||!profile)return false;const accountKey=String(profile.accountKey||"").trim().toLowerCase();const profileName=cleanTrendingProfileName(profile.name||"").toLowerCase();const scoreKey=String(score.accountKey||score.account_key||"").trim().toLowerCase();const scoreName=cleanTrendingProfileName(score.name||score.title||score.username||score.displayName||"").toLowerCase();if(accountKey&&scoreKey&&accountKey===scoreKey)return true;if(profileName&&scoreName&&profileName===scoreName)return true;if(!scoreKey&&profileName&&scoreName===profileName)return true;return false;}
function readTrendingLiveAccountXpSnapshot(){try{if(!window.MkAccountData||typeof window.MkAccountData.xp!=="function")return null;const profile=readTrendingLocalProfile();const xp=window.MkAccountData.xp();if(!xp||typeof xp!=="object")return null;const total=Number(xp.totalScore!=null?xp.totalScore:xp.totalXp!=null?xp.totalXp:xp.score);if(!Number.isFinite(total))return null;const snap=Object.assign({},xp,{accountKey:profile.accountKey||xp.accountKey||"",name:profile.name||xp.name||"",avatar:profile.avatar||xp.avatar||"",avatarFrame:profile.avatarFrame||xp.selectedAvatarFrame||xp.avatarFrame||"level-1",selectedAvatarFrame:profile.avatarFrame||xp.selectedAvatarFrame||xp.avatarFrame||"level-1",bio:profile.bio||xp.bio||"",intro:profile.bio||xp.intro||xp.bio||"",totalScore:Math.round(total*10)/10,totalXp:Math.round(total*10)/10,score:Math.round(total*10)/10,cachedAt:Date.now(),isCompleteXp:true,sourceEvents:true,source:"Local account event file",equippedCosmetics:(window.MkAccountData&&typeof window.MkAccountData.getEquippedCosmetics==="function")?window.MkAccountData.getEquippedCosmetics():{}});return trendingSnapshotBelongsToProfile(snap,profile)?snap:null;}catch(_){return null;}}
function readTrendingCurrentXpSnapshot(){try{const live=readTrendingLiveAccountXpSnapshot();if(live)return live;const profile=readTrendingLocalProfile();const keys=new Set([TRENDING_ACCOUNT_XP_CACHE_LATEST_KEY]);const accountKey=String(profile.accountKey||"").trim().toLowerCase();const name=cleanTrendingProfileName(profile.name||"").toLowerCase();if(accountKey)keys.add(TRENDING_ACCOUNT_XP_CACHE_PREFIX+accountKey);if(name)keys.add(TRENDING_ACCOUNT_XP_CACHE_PREFIX+name);try{for(let i=0;i<localStorage.length;i+=1){const k=localStorage.key(i)||"";if(k===TRENDING_ACCOUNT_XP_CACHE_LATEST_KEY||k.indexOf(TRENDING_ACCOUNT_XP_CACHE_PREFIX)===0)keys.add(k);}}catch(_){}
const candidates=[];const seen=new Set();keys.forEach((key)=>{try{const raw=localStorage.getItem(key)||"";if(!raw||seen.has(raw))return;seen.add(raw);const score=parseTrendingXpCache(raw);if(score&&trendingSnapshotBelongsToProfile(score,profile))candidates.push(score);}catch(_){}});candidates.sort((a,b)=>Number(b.cachedAt||b.lastSyncedAt||0)-Number(a.cachedAt||a.lastSyncedAt||0));return candidates[0]||null;}catch(_){return null;}}
function trendingDayStart(period){const now=new Date();const utc=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate());if(period==="today")return new Date(utc).toISOString().slice(0,10);if(period==="7d")return new Date(utc-6*86400000).toISOString().slice(0,10);if(period==="30d")return new Date(utc-29*86400000).toISOString().slice(0,10);return"";}
function periodXpFromSnapshot(score,period){if(!score)return 0;if(period==="all")return Number(score.totalScore||0)||0;const start=trendingDayStart(period);if(!start)return Number(score.totalScore||0)||0;return(Array.isArray(score.dailySummary)?score.dailySummary:[]).reduce((sum,row)=>{const day=String(row&&row.day||"");if(day&&day>=start)return sum+Number(row&&row.score||0);return sum;},0);}
function patchCurrentUserRankingItems(items,period,options){const list=Array.isArray(items)?items:[];if(!list.length)return list;const opts=options&&typeof options==="object"?options:{};const preferLocalOwnScore=!!opts.preferLocalOwnScore;const profile=readTrendingLocalProfile();const accountKey=String(profile.accountKey||"").trim().toLowerCase();const profileName=cleanTrendingProfileName(profile.name||"").toLowerCase();if(!accountKey&&!profileName)return list;const snap=readTrendingCurrentXpSnapshot();if(!snap)return list;const snapKey=String(snap.accountKey||"").trim().toLowerCase();const snapName=cleanTrendingProfileName(snap.name||profile.name||"").toLowerCase();const belongs=(accountKey&&snapKey&&accountKey===snapKey)||(profileName&&snapName&&profileName===snapName)||(!snapKey&&profileName&&snapName===profileName);if(!belongs)return list;const localPeriodScore=Math.round(periodXpFromSnapshot(snap,period)*10)/10;const localTotalScore=Math.round(Number(firstDefinedValue(snap,["totalScore","totalXp","score"]))*10)/10;const useLocalXp=preferLocalOwnScore&&Number.isFinite(localPeriodScore)&&localPeriodScore>=0&&Number.isFinite(localTotalScore)&&localTotalScore>=0;let changed=false;const patched=list.map((it)=>{const itemKey=String(it&&(it.accountKey||it.account_key||"")||"").trim().toLowerCase();const itemName=cleanTrendingProfileName(it&&(it.name||it.title||it.username||it.displayName)||"").toLowerCase();const isMe=!!((accountKey&&itemKey&&accountKey===itemKey)||(profileName&&itemName&&profileName===itemName));if(!isMe)return it;changed=true;const serverPeriodScore=Math.round(userPeriodXp(it)*10)/10;const serverTotalScore=Math.round(userTotalXp(it)*10)/10;const periodScore=useLocalXp?localPeriodScore:(Number.isFinite(serverPeriodScore)?serverPeriodScore:0);const totalScore=useLocalXp?localTotalScore:(Number.isFinite(serverTotalScore)?serverTotalScore:0);const xpSnapshot=useLocalXp?snap:it;const level=Math.max(1,Math.floor(Number(xpSnapshot.level||1))||1);const selectedFrame=(profile.avatarFrame||snap.selectedAvatarFrame||snap.avatarFrame||it.selectedAvatarFrame||it.avatarFrame||`level-${level}`);return Object.assign({},it,{accountKey:it.accountKey||profile.accountKey||snap.accountKey||"",name:it.name||profile.name||snap.name||"",title:it.title||it.name||profile.name||snap.name||"",avatar:profile.avatar||snap.avatar||it.avatar||"",score:periodScore,count:periodScore,periodScore,totalScore,totalXp:totalScore,level,progressPct:xpSnapshot.progressPct,levelStart:xpSnapshot.levelStart,nextLevelStart:xpSnapshot.nextLevelStart,avatarFrame:selectedFrame,selectedAvatarFrame:selectedFrame,equippedCosmetics:snap.equippedCosmetics||it.equippedCosmetics||{},rankingEffect:(snap.equippedCosmetics&&snap.equippedCosmetics.ranking_effect)||it.rankingEffect||"",localXpSnapshotPatched:true});});if(!changed)return list;patched.sort((a,b)=>Number(userPeriodXp(b)||0)-Number(userPeriodXp(a)||0)||Number(userTotalXp(b)||0)-Number(userTotalXp(a)||0)||userDisplayName(a).localeCompare(userDisplayName(b)));return patched;}
function userPeriodXp(item){if(isMilestoneMetric(item&&item.metric))return userTotalXp(item);const v=firstDefinedValue(item,["periodScore","periodXp","earnedXp","earnedXP","score","count","xp"]);const n=Number(v||0);return Number.isFinite(n)?n:0;}
function userTotalXp(item){const v=firstDefinedValue(item,["totalScore","totalXp","totalXP","xpTotal","overallScore","lifetimeXp","lifetimeXP","score"]);const n=Number(v||0);return Number.isFinite(n)?n:0;}
function userLevel(item){const v=firstDefinedValue(item,["level","xpLevel","currentLevel"]);const n=Math.floor(Number(v||1));return Number.isFinite(n)&&n>0?n:1;}
const TRENDING_LEVEL_THRESHOLDS_LOCAL=[0,50,140,300,600,1100,1900,3200,5200,8000];function clampTrendingPct(value){const n=Number(value);if(!Number.isFinite(n))return 0;return Math.max(0,Math.min(100,n));}
function userLevelProgressPct(item,totalXp,level){const explicit=firstDefinedValue(item,["progressPct","levelProgressPct","levelProgress","xpProgressPct"]);if(explicit!=="")return clampTrendingPct(explicit);const startRaw=firstDefinedValue(item,["levelStart","currentLevelStart"]);const nextRaw=firstDefinedValue(item,["nextLevelStart","nextLevelXp","nextLevelXP"]);let start=startRaw!==""?Number(startRaw):NaN;let next=nextRaw!==""?Number(nextRaw):NaN;const lvl=Math.max(1,Math.floor(Number(level||1)));if(!Number.isFinite(start))start=Number(TRENDING_LEVEL_THRESHOLDS_LOCAL[lvl-1]||0);if(!Number.isFinite(next))next=lvl<TRENDING_LEVEL_THRESHOLDS_LOCAL.length?Number(TRENDING_LEVEL_THRESHOLDS_LOCAL[lvl]||0):NaN;if(!Number.isFinite(next)||next<=start)return 100;return clampTrendingPct(((Number(totalXp||0)-start)/Math.max(1,next-start))*100);}
function formatTrendingPctStyle(pct){const n=clampTrendingPct(pct);return String(Math.round(n*10)/10);}
function userDisplayName(item){return String(firstDefinedValue(item,["name","title","username","displayName"])||"Public user").replace(/[\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim()||"Public user";}
function userIntroText(item){return String(firstDefinedValue(item,["bio","intro","description","profileIntro","tagline"])||"").replace(/[\u0000-\u001f<>]/g," ").replace(/\s+/g," ").trim().slice(0,180);}
function userAvatarValue(item){return String(firstDefinedValue(item,["avatar","avatarUrl","avatarURL","photo","photoUrl","image","imageUrl"])||"").replace(/[\u0000-\u001f<>]/g,"").trim();}
function userAvatarFrameValue(item){const raw=firstDefinedValue(item,["selectedAvatarFrame","selectedFrame","selected_frame","avatarFrame","avatar_frame","profileAvatarFrame","frame"]);return String(raw||`level-${Math.max(1, Math.min(10, Math.floor(Number(userLevel(item)) || 1)))}`).replace(/[^a-z0-9.-]/gi,"").slice(0,40);}
function userInitials(name){const clean=String(name||"").replace(/[\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim();if(!clean)return"?";const parts=clean.split(/\s+/).filter(Boolean);const a=parts[0]||clean;const b=parts.length>1?parts[parts.length-1]:"";return((a[0]||"")+(b?b[0]:"")).toUpperCase();}
function isImageAvatarValue(value){return/^(https?:\/\/|data:image\/|\/|r2:)/i.test(String(value||""));}
function displayAvatarValue(value){const raw=String(value||"").trim();if(!/^r2:/i.test(raw))return raw;const key=raw.replace(/^r2:/i,"");if(!key||key.indexOf("..")>=0||key[0]==="/"||key.indexOf("comment-avatars/")!==0)return"";try{return new URL(`/avatar/${encodeURIComponent(key)}`,API_BASE).toString();}
catch(_){return"";}}
function trendingUserAvatarHtml(item,name){const raw=userAvatarValue(item);const frame=userAvatarFrameValue(item);const shared=window.MkAccountAvatarHtml;if(typeof shared==="function"){try{return shared(name,raw,frame,"trending-user-avatar");}catch(_){}}
const avatar=displayAvatarValue(raw);const core=window.MkEC||{};const frameArt=typeof core.avatarFrameArtLocal==="function"?core.avatarFrameArtLocal(frame):"";const frameLabel=frameArt?`${core.avatarFrameLabelLocal(frame)} avatar frame`:"";const data=`data-mk-avatar="${escapeTrendingHtml(raw)}" data-mk-avatar-name="${escapeTrendingHtml(name)}" data-mk-avatar-frame="${frame}"`;if(avatar&&isImageAvatarValue(avatar)){return`<span class="trending-user-avatar has-image" ${data} title="${escapeTrendingHtml(frameLabel)}" aria-hidden="true"><span class="trending-user-avatar-core"><img src="${escapeTrendingHtml(avatar)}" alt="" loading="lazy" decoding="async"></span>${frameArt}</span>`;}
const text=/^init:/.test(avatar)||!avatar?userInitials(name):avatar.replace(/^(noto|anim):/,"");return`<span class="trending-user-avatar" ${data} title="${escapeTrendingHtml(frameLabel)}" aria-hidden="true"><span class="trending-user-avatar-core">${escapeTrendingHtml(String(text).slice(0, 12))}</span>${frameArt}</span>`;}
window.addEventListener("mk-account-avatar-ready",()=>{const shared=window.MkAccountAvatarHtml;if(typeof shared!=="function")return;document.querySelectorAll(".trending-user-avatar[data-mk-avatar]").forEach((node)=>{try{node.outerHTML=shared(node.getAttribute("data-mk-avatar-name")||"",node.getAttribute("data-mk-avatar")||"",node.getAttribute("data-mk-avatar-frame")||"","trending-user-avatar");}catch(_){}});});const QUICK_ACTION_ICONS={star:'<path d="M11.53 2.3a.53.53 0 0 1 .94 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.9l5.16-.76a2.12 2.12 0 0 0 1.6-1.16z"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',swords:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="m5 14 4 4"/><path d="m7 17-3 3"/><path d="m3 19 2 2"/>',check:'<path d="M20 6 9 17l-5-5"/>',refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',stats:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M7 14h2l1.5-3 3 6 1.5-3h2"/>',};function quickActionIcon(name){return`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${QUICK_ACTION_ICONS[name] || ""}</svg>`;}
async function ensureAccountFeatureApi(get){if(get())return get();const startup=window.MkStartupPrefs;if(startup&&typeof startup.ensureFeature==="function")await startup.ensureFeature("account");return get();}
let rankingConnections=null;window.addEventListener("mk-connection-updated",event=>{const{viewer,account,status}=event.detail||{};if(!viewer||!account||!["accepted","outgoing"].includes(status))return;if(rankingConnections?.key===viewer)rankingConnections=null;document.querySelectorAll(".trending-quick-connect").forEach(button=>button.updateConnection?.(viewer,account,status));});function rankingConnectionSnapshot(meKey,refresh){if(!refresh&&rankingConnections&&rankingConnections.key===meKey&&Date.now()-rankingConnections.at<15000)return rankingConnections.promise;const promise=(async()=>{const api=window.MkLocalActivity;if(api&&typeof api.fetchConnections==="function")return api.fetchConnections();const visitorId=trendingVisitorId();if(!visitorId)throw new Error("Connections unavailable");const controller=typeof AbortController==="function"?new AbortController():null;const timer=controller?window.setTimeout(()=>controller.abort(),10000):null;try{const response=await fetch(API_BASE+"/connections?visitorId="+encodeURIComponent(visitorId),{cache:"no-store",...(controller?{signal:controller.signal}:{})});if(!response.ok)throw new Error("Connections unavailable");return await response.json();}finally{if(timer)window.clearTimeout(timer);}})().then(data=>{if(!data||!data.ok||!["connections","incoming","outgoing"].every(key=>Array.isArray(data[key])))throw new Error("Connections unavailable");return data;});rankingConnections={key:meKey,at:Date.now(),promise};promise.catch(()=>{if(rankingConnections&&rankingConnections.promise===promise)rankingConnections=null;});return promise;}
function trendingQuickActions(item){const accountKey=String(item&&(item.accountKey||item.account_key)||"").trim();if(!accountKey)return null;let meKey="";try{meKey=String(readTrendingLocalProfile().accountKey||"").trim().toLowerCase();}catch(_){meKey="";}
if(!meKey||meKey===accountKey.toLowerCase())return null;const name=userDisplayName(item);const wrap=el("span","trending-user-quick");const buttons=el("span","trending-quick-buttons");wrap.appendChild(buttons);const status=el("span","trending-quick-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");const say=(text,bad)=>{status.textContent=text||"";if(bad)status.setAttribute("data-error","true");else status.removeAttribute("data-error");};const failed=(res,words)=>say((window.MkErrorText||((_,plain)=>plain))(res&&res.error,words),true);const make=(kind,label,icon)=>{const btn=el("button",`trending-quick-btn trending-quick-${kind}`);btn.type="button";btn.title=label;btn.setAttribute("aria-label",`${label}: ${name}`);btn.setAttribute("data-icon",icon);btn.innerHTML=`${quickActionIcon(icon)}<span class="trending-quick-sr">${escapeTrendingHtml(label)}</span>`;buttons.appendChild(btn);return btn;};const connect=make("connect","Checking connection","link");connect.disabled=true;const duel=make("challenge","Challenge to a duel","swords");wrap.appendChild(status);let relationship="unknown",connectionBusy=false;const current=()=>wrap.isConnected&&String(readTrendingLocalProfile().accountKey||"").trim().toLowerCase()===meKey;function paintRelationship(state){relationship=state;const label=state==="accepted"?"Applaud":state==="outgoing"?"Request sent":state==="incoming"?"Incoming request":state==="unknown"?"Retry connection status":"Add study connection";connect.title=label;connect.setAttribute("aria-label",`${label}: ${name}`);const icon=state==="accepted"?"star":state==="outgoing"||state==="incoming"?"check":"link";connect.setAttribute("data-icon",icon);connect.innerHTML=`${quickActionIcon(icon)}<span class="trending-quick-sr">${escapeTrendingHtml(label)}</span>`;connect.disabled=state==="outgoing"||state==="incoming";}
let request=0;connect.updateConnection=(viewer,account,status)=>{if(!current()||viewer!==meKey||account.toLowerCase()!==accountKey.toLowerCase())return;request++;paintRelationship(status);say("");};async function refreshRelationship(force){const turn=++request;let data;try{data=await rankingConnectionSnapshot(meKey,force);}
catch(error){if(turn!==request)return false;throw error;}
if(!current()||turn!==request)return false;const matches=row=>String(row.otherAccountKey||"").toLowerCase()===accountKey.toLowerCase();paintRelationship(data.connections.some(matches)?"accepted":data.outgoing.some(matches)?"outgoing":data.incoming.some(matches)?"incoming":"none");return true;}
refreshRelationship(false).catch(()=>{if(current())paintRelationship("unknown");});connect.addEventListener("click",async()=>{if(connect.disabled||connectionBusy||!current())return;const intent=relationship;connectionBusy=true;connect.disabled=true;connect.setAttribute("aria-busy","true");try{if(!await refreshRelationship(true)||!current())return;if(intent==="unknown"||relationship!==intent){say("");return;}
const api=await ensureAccountFeatureApi(()=>window.MkLocalActivity);if(!current()||relationship!==intent)return;if(relationship==="accepted"){api.applaudLearner({...item,accountKey,name});say("");}else if(relationship==="none"){connect.disabled=true;say("Sending request…");const res=await api.requestConnection(name,{isCurrent:current});if(!current())return;rankingConnections=null;if(res&&res.ok){if(!await refreshRelationship(true)||!current())return;window.dispatchEvent(new CustomEvent("mk-connection-updated",{detail:{viewer:meKey,account:accountKey,status:relationship}}));say(relationship==="accepted"?"Connected":"Request sent");}
else failed(res,"Could not send the request.");}}catch(_){if(current()){paintRelationship("unknown");say("Could not load connection status. Try again.",true);}}
finally{connectionBusy=false;if(current()){connect.removeAttribute("aria-busy");paintRelationship(relationship);}}});duel.addEventListener("click",async()=>{if(duel.disabled)return;duel.disabled=true;duel.setAttribute("aria-busy","true");say("Opening the challenge…");try{const arena=await ensureAccountFeatureApi(()=>window.MkArena);const res=arena&&typeof arena.challenge==="function"?await arena.challenge({accountKey,name}):null;if(res&&res.ok)say("");else failed(res,"Challenges are unavailable.");}catch(_){say("Challenges are unavailable.",true);}
duel.removeAttribute("aria-busy");duel.disabled=false;});return wrap;}
const RIVALS_KEY="mk_ranking_rivals_v1";function readRankingRivals(){try{const me=String(readTrendingLocalProfile().accountKey||"").trim().toLowerCase();if(!me)return[];const all=JSON.parse(localStorage.getItem(RIVALS_KEY)||"{}");const list=all&&typeof all==="object"&&Array.isArray(all[me])?all[me]:[];return list.map(key=>String(key||"").trim().toLowerCase()).filter(Boolean).slice(0,5);}catch(_){return[];}}
function boardNumber(item,metric){if(!item)return null;if(metric==="eor_rating")return Number(item.periodGain!=null?item.periodGain:item.rating);if(metric==="collection_value")return Number(item.score);if(metric==="spenders")return Number(item.spent!=null?item.spent:item.score);if(metric==="active_days")return Number(item.activeDays??item.score??item.count);if(metric==="users")return Number(userPeriodXp(item));return null;}
let trendingProfileOpenEpoch=0;document.addEventListener("keydown",event=>{if(event.key==="Escape")trendingProfileOpenEpoch+=1;},true);document.addEventListener("DOMContentSwitch",()=>{trendingProfileOpenEpoch+=1;});window.addEventListener("pagehide",()=>{trendingProfileOpenEpoch+=1;});async function openTrendingPublicProfile(input,anchor){const epoch=++trendingProfileOpenEpoch;const route=String(window.location.href);try{if(!window.MkLocalActivity||typeof window.MkLocalActivity.openPublicProfile!=="function"){if(anchor)anchor.setAttribute("aria-busy","true");const startup=window.MkStartupPrefs;if(startup&&typeof startup.ensureFeature==="function")await startup.ensureFeature("account");if(epoch!==trendingProfileOpenEpoch||route!==String(window.location.href)||(anchor&&!anchor.isConnected))return;}
if(!window.MkLocalActivity||typeof window.MkLocalActivity.openPublicProfile!=="function")return;const item=input&&typeof input==="object"?input:null;const name=item?userDisplayName(item):String(input||"");const accountKey=item?String(item.accountKey||item.account_key||"").trim():"";let selfPreview=false;try{const me=readTrendingLocalProfile();const meKey=String(me&&me.accountKey||"").trim().toLowerCase();selfPreview=!!(accountKey&&meKey&&accountKey.toLowerCase()===meKey);}catch(_){}
const payload=item?{accountKey,account_key:accountKey,selfPreview,source:"rankings",rankingProfile:item?{accountKey,name,avatar:userAvatarValue(item),avatarFrame:userAvatarFrameValue(item),bio:userIntroText(item),intro:userIntroText(item),equippedCosmetics:item.equippedCosmetics||{},rankingEffect:item.rankingEffect||""}:null,rankingXp:item&&item.monthlyHonor?null:{totalXp:Math.round((Number(userTotalXp(item))||0)*10)/10,periodXp:Math.round((Number(userPeriodXp(item))||0)*10)/10,level:userLevel(item),progressPct:userLevelProgressPct(item,userTotalXp(item),userLevel(item)),accountKey,source:"rankings"}}:null;window.MkLocalActivity.openPublicProfile(name||accountKey||"",payload||undefined);}catch(_){if(anchor&&anchor.isConnected&&epoch===trendingProfileOpenEpoch){const notice=el("span","trending-profile-error","Profile could not load. Select the name to retry.");notice.setAttribute("role","status");const parent=anchor.parentElement;if(parent&&!parent.querySelector(".trending-profile-error"))parent.appendChild(notice);}}finally{if(anchor)anchor.removeAttribute("aria-busy");}}
function getSiteRootUrl(){const script=document.querySelector('script[src*="assets/javascripts/bundle"]');const link=document.querySelector('link[href*="assets/stylesheets/main"]')||document.querySelector('link[href*="assets/stylesheets"]');const attr=script?script.getAttribute("src"):(link?link.getAttribute("href"):null);const assetUrl=attr?new URL(attr,document.baseURI):new URL(document.baseURI);const p=assetUrl.pathname;const idx=p.indexOf("/assets/");if(idx>=0)return assetUrl.origin+p.slice(0,idx+1);const base=new URL(document.baseURI);if(!base.pathname.endsWith("/"))base.pathname+="/";return base.origin+base.pathname;}
function safePath(loc){const s0=String(loc||"");return(s0.split("#")[0]||s0).replace(/^\/+/,"");}
function asStringList(x){if(!x)return[];if(Array.isArray(x))return x.map(String).filter(Boolean);if(typeof x==="string")return[x];return[];}
let __indexDocsPromise=null;function loadIndexDocsOnce(){if(__indexDocsPromise)return __indexDocsPromise;__indexDocsPromise=(async()=>{const url=pageIndexUrl();const request=__mkFetchSearchIndex(url,{cache:"no-cache"});const j=await request.catch(()=>null);if(!j||!Array.isArray(j.docs)){[window.__mkSharedJsonPromiseMap,window.__mkMaterialSearchIndexPromises].forEach((cache)=>{if(cache&&cache[url]===request)delete cache[url];});throw new Error("Ranking search index is unavailable");}
return j.docs;})().catch((error)=>{__indexDocsPromise=null;throw error;});return __indexDocsPromise;}
let __validPathSetPromise=null;function loadValidPathSetOnce(){if(__validPathSetPromise)return __validPathSetPromise;__validPathSetPromise=(async()=>{const docs=await loadIndexDocsOnce();const set=new Set();for(const d of docs){const loc=safePath(d&&d.location);if(loc)set.add(loc);}
return set;})().catch((error)=>{__validPathSetPromise=null;throw error;});return __validPathSetPromise;}
let __titleMapPromise=null;function loadTitleMapOnce(){if(__titleMapPromise)return __titleMapPromise;__titleMapPromise=(async()=>{const docs=await loadIndexDocsOnce();const map=new Map();for(const d of docs){const loc=safePath(d&&d.location);if(!loc)continue;const title=cleanTitle(d&&d.title);if(!title||titleLooksLikePathForTrending(title))continue;const key=titleLookupKey(loc);if(key&&!map.has(key))map.set(key,title);if(key.endsWith(".html"))map.set(key.slice(0,-5),title);else map.set(key+".html",title);}
return map;})().catch((error)=>{__titleMapPromise=null;throw error;});return __titleMapPromise;}
let __courseMapPromise=null;function loadCourseMapOnce(){if(__courseMapPromise)return __courseMapPromise;__courseMapPromise=(async()=>{const docs=await loadIndexDocsOnce();const map={titles:new Map(),homeBySlug:new Map()};for(const d of docs){const loc=safePath(d&&d.location);const m=loc.match(/^([^/]+)\/([^/]+)\/(?:index\.html)?$/i);if(!m||/^practice$/i.test(m[1]))continue;const home=`${m[1]}/${m[2]}`;const title=cleanTitle(d&&d.title);if(title&&!titleLooksLikePathForTrending(title)&&!map.titles.has(home.toLowerCase()))map.titles.set(home.toLowerCase(),title);const slug=m[2].replace(/^\d+[a-z]-/i,"").toLowerCase();if(!map.homeBySlug.has(slug))map.homeBySlug.set(slug,home);}
return map;})().catch((error)=>{__courseMapPromise=null;throw error;});return __courseMapPromise;}
function isExistingPagePath(p,validSet){if(!validSet||!(validSet instanceof Set))return true;const key=safePath(p);if(!key)return false;if(validSet.has(key))return true;if(!key.endsWith(".html")&&validSet.has(key+".html"))return true;if(key.endsWith(".html")&&validSet.has(key.slice(0,-5)))return true;return false;}
function cacheKeyPart(value){return value==null?"":String(value);}
function hotCacheKey(metric,period,limit,offset){return"mk_trending_hot_cache_v3:"+[metric,period,limit,offset].map(cacheKeyPart).join(":");}
function userBoardCacheKey(period,limit,offset){return"mk_trending_user_board_cache_v2:"+[v2RankingPeriodParam(period),limit,offset].map(cacheKeyPart).join(":");}
function rankingCacheTimestampFresh(ts,ttlMs,nowTs){const savedAt=Number(ts||0);const now=Number(nowTs==null?Date.now():nowTs);const ttl=Math.max(0,Number(ttlMs||0));return savedAt>0&&Number.isFinite(now)&&now>=savedAt&&now-savedAt<=ttl;}
function rankingMemoryCacheUsable(metric,cached,nowTs){if(!cached)return false;const status=cached.status||{};if(status.stale||status.refreshFailed)return false;const day=ts=>Math.floor(Number(ts)/86400000);if(cached.fetchedAt&&day(cached.fetchedAt)!==day(nowTs==null?Date.now():nowTs))return false;if(!isTrendingUserMetric(metric))return true;return rankingCacheTimestampFresh(cached.fetchedAt,USER_RANKING_MEMORY_TTL_MS,nowTs);}
function userRankingDedupeKey(item){const accountKey=String(item&&(item.accountKey||item.account_key)||"").trim().toLowerCase();if(accountKey)return"account:"+accountKey;const path=String(item&&item.path||"").trim().toLowerCase();if(path)return"path:"+path;const name=cleanTrendingProfileName(item&&(item.name||item.title||item.username||item.displayName)||"").toLowerCase();return name?"name:"+name:"";}
function dedupeUserRankingItems(items){const out=[];const seen=new Set();(Array.isArray(items)?items:[]).forEach((item)=>{const key=userRankingDedupeKey(item);if(key){if(seen.has(key))return;seen.add(key);}
out.push(item);});return out;}
const RANKING_CACHE_KEY_RE=/^mk_trending_(hot_cache|user_board_cache)_v\d+:/;const RANKING_CACHE_CURRENT_RE=/^mk_trending_(hot_cache_v3|user_board_cache_v2):/;const RANKING_CACHE_MAX_KEYS=16;const RANKING_CACHE_MAX_AGE_MS=14*24*60*60*1000;function pruneRankingCaches(keepKey,dropAll){try{const rows=[];for(let i=0;i<localStorage.length;i+=1){const key=localStorage.key(i)||"";if(key===keepKey||!RANKING_CACHE_KEY_RE.test(key))continue;const ts=RANKING_CACHE_CURRENT_RE.test(key)?Number((/^\{"ts":(\d+)/.exec(localStorage.getItem(key)||"")||[])[1]||0):0;rows.push({key,ts});}
const now=Date.now();rows.sort((a,b)=>b.ts-a.ts);rows.forEach((row,i)=>{if(dropAll||i>=RANKING_CACHE_MAX_KEYS-1||!(row.ts>0)||now-row.ts>RANKING_CACHE_MAX_AGE_MS)localStorage.removeItem(row.key);});}catch(_){}}
function writeRankingCache(key,text){pruneRankingCaches(key);try{localStorage.setItem(key,text);}
catch(_){pruneRankingCaches(key,true);try{localStorage.setItem(key,text);}catch(_){}}}
function readUserBoardCache(period,limit,offset,maxAgeMs){try{const row=JSON.parse(localStorage.getItem(userBoardCacheKey(period,limit,offset))||"{}");if(!rankingCacheTimestampFresh(row&&row.ts,maxAgeMs||USER_RANKING_CACHE_TTL_MS))return null;const data=row&&row.data||{};const items=dedupeUserRankingItems(Array.isArray(data.items)?data.items:[]);if(!items.length)return null;return{items,total:Number(data.total||items.length)||items.length,aggregate:normaliseBoardAggregate(data.aggregate),cached:true,cachedAt:Number(row.ts||0)||0};}catch(_){return null;}}
function readHotCache(metric,period,limit,offset,maxAgeMs){try{const raw=localStorage.getItem(hotCacheKey(metric,period,limit,offset));if(!raw)return null;const row=JSON.parse(raw);if(!row||typeof row!=="object")return null;const ts=Number(row.ts||0);if(!ts)return null;const ttl=maxAgeMs||(isTrendingUserMetric(metric)?USER_RANKING_CACHE_TTL_MS:24*60*60*1000);if(!rankingCacheTimestampFresh(ts,ttl))return null;const data=row.data||{};const items=isTrendingUserMetric(metric)?dedupeUserRankingItems(data.items):(Array.isArray(data.items)?data.items:[]);if(isTrendingUserMetric(metric)&&!items.length)return null;return{items,historyComplete:data.historyComplete,trackedFrom:data.trackedFrom,total:typeof data.total==="number"?data.total:0,aggregate:normaliseBoardAggregate(data.aggregate),cached:true,cachedAt:ts,};}catch(_){return null;}}
function writeHotCache(metric,period,limit,offset,data){try{if(!data||!Array.isArray(data.items))return;const items=isTrendingUserMetric(metric)?dedupeUserRankingItems(data.items):data.items;writeRankingCache(hotCacheKey(metric,period,limit,offset),JSON.stringify({ts:Date.now(),data:{items,historyComplete:data.historyComplete,trackedFrom:data.trackedFrom,total:data.total||0,aggregate:data.aggregate||null}}));}catch(_){}}
function trendingVisitorId(){try{return String(localStorage.getItem("mk_hot_visitor_id_v1")||"").trim();}
catch(_){return"";}}
function v2RankingPeriodParam(period){const p=String(period||"").toLowerCase();if(p==="today"||p==="daily")return"daily";if(p==="7d"||p==="weekly")return"weekly";if(p==="30d"||p==="monthly")return"monthly";return"all";}
function normaliseUserRankingItems(data){const rawItems=Array.isArray(data&&data.entries)?data.entries:(Array.isArray(data&&data.items)?data.items:[]);return dedupeUserRankingItems(rawItems.map((it)=>{const score=Number(firstDefinedValue(it,["periodScore","score","xp","count"])||0);const total=Number(firstDefinedValue(it,["totalScore","totalXp","totalXP","xpTotal","overallScore","lifetimeXp","lifetimeXP"])||score||0);return Object.assign({},it,{kind:"user",path:it&&it.path||`user:${String(it && (it.accountKey || it.account_key || "") || "")}`,score:Number.isFinite(score)?score:0,count:Number.isFinite(score)?score:0,periodScore:Number.isFinite(score)?score:0,totalScore:Number.isFinite(total)?total:0,totalXp:Number.isFinite(total)?total:0,});}));}
async function fetchUserRankings({period,limit,offset}){const cacheKey=hotCacheKey("users",period,limit,offset);const request={};latestRankingRequests.set(cacheKey,request);const url=new URL(API_BASE+"/v2/rankings");url.searchParams.set("period",v2RankingPeriodParam(period));url.searchParams.set("limit",String(limit));url.searchParams.set("offset",String(offset));const visitorId=trendingVisitorId();if(visitorId)url.searchParams.set("visitorId",visitorId);url.searchParams.set("fresh",String(Date.now()));url.searchParams.set("r",Math.random().toString(36).slice(2));const resp=await rankingFetch(url.toString()).catch(()=>null);const data=resp&&resp.ok?await resp.json().catch(()=>null):null;if(data&&data.ok!==false&&(Array.isArray(data.entries)||Array.isArray(data.items))){const items=normaliseUserRankingItems(data);const fresh={items,total:typeof data.count==="number"?data.count:(typeof data.total==="number"?data.total:items.length),aggregate:normaliseBoardAggregate(data.aggregate),fetchedAt:Date.now(),source:"v2-rankings",refreshPending:data.refreshPending===true,ownRow:data.me&&data.me.entry?normaliseUserRankingItems({entries:[data.me.entry]})[0]||null:null,};if(latestRankingRequests.get(cacheKey)===request)writeHotCache("users",period,limit,offset,fresh);return fresh;}
const cached=readHotCache("users",period,limit,offset,RANKING_CACHE_MAX_AGE_MS)||readUserBoardCache(period,limit,offset,RANKING_CACHE_MAX_AGE_MS);if(cached)return Object.assign({},cached,{stale:true,refreshFailed:true});return{items:[],total:0,stale:true,refreshFailed:true};}
async function fetchHot({metric,period,limit,offset}){if(metric==="users")return fetchUserRankings({period,limit,offset});const cacheKey=hotCacheKey(metric,period,limit,offset);const request={};latestRankingRequests.set(cacheKey,request);const url=new URL(API_BASE+(metric==="eor_rating"?"/arena/rating/leaderboard":"/hot"));if(metric!=="eor_rating")url.searchParams.set("metric",metric);url.searchParams.set("period",period);url.searchParams.set("limit",String(limit));url.searchParams.set("offset",String(offset));url.searchParams.set("fresh",String(Date.now()));url.searchParams.set("r",Math.random().toString(36).slice(2));const resp=await rankingFetch(url.toString()).catch(()=>null);const data=resp&&resp.ok?await resp.json().catch(()=>null):null;if(metric==="eor_rating"&&data&&Object.prototype.hasOwnProperty.call(data,"prizes"))applyPrizeTeaser(data.prizes);if(data&&data.ok!==false&&Array.isArray(data.items)&&(!isMilestoneMetric(metric)||(data.metric===metric&&data.period_used===period))){const fresh={items:data.items,historyComplete:data.historyComplete,trackedFrom:data.trackedFrom,total:typeof data.total==="number"?data.total:data.items.length,aggregate:normaliseBoardAggregate(data.aggregate),fetchedAt:Date.now(),};if(latestRankingRequests.get(cacheKey)===request)writeHotCache(metric,period,limit,offset,fresh);return fresh;}
const cached=readHotCache(metric,period,limit,offset,RANKING_CACHE_MAX_AGE_MS);if(cached)return Object.assign({},cached,{stale:true,refreshFailed:true});return{items:[],total:0,stale:true,refreshFailed:true};}
async function fetchMonthlyHonors({metric,limit,offset}){const over=offset>0?1:0;offset-=over;limit+=over;const url=new URL(API_BASE+"/rewards/honors");url.searchParams.set("metric",metric);url.searchParams.set("limit",String(limit));url.searchParams.set("offset",String(offset));const response=await rankingFetch(url.toString()).catch(()=>null);const data=response&&response.ok?await response.json().catch(()=>null):null;if(!data||data.ok!==true||data.metric!==metric||!Array.isArray(data.entries)||!Number.isSafeInteger(data.total)||data.total<0||data.offset!==offset||data.limit!==limit||data.entries.length>limit||data.entries.length>data.total||data.entries.some(item=>!item||item.metric!==metric||!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(item.month||""))||typeof item.accountKey!=="string"||!item.accountKey.trim()||typeof item.name!=="string"||!item.name.trim()||!Number.isFinite(item.score)||item.score<=0)){return{items:[],total:0,refreshFailed:true,fetchedAt:0};}
return{items:data.entries.slice(over),newerBound:over&&data.entries[0]?data.entries[0].month:"",total:data.total,firstEligibleMonth:/^\d{4}-(0[1-9]|1[0-2])$/.test(String(data.firstEligibleMonth||""))?data.firstEligibleMonth:"",historyFirstMonth:/^\d{4}-(0[1-9]|1[0-2])$/.test(String(data.historyFirstMonth||""))?data.historyFirstMonth:"",graceHours:Number.isFinite(data.graceHours)&&data.graceHours>=0?data.graceHours:null,monthOutcomes:Array.isArray(data.monthOutcomes)?data.monthOutcomes.filter(o=>o&&/^\d{4}-(0[1-9]|1[0-2])$/.test(String(o.month||""))&&typeof o.champion==="boolean"):[],fetchedAt:Date.now(),};}
function monthlyHonorMonthLabel(month){const parts=String(month||"").split("-");const months=["January","February","March","April","May","June","July","August","September","October","November","December"];return months[Number(parts[1])-1]?`${months[Number(parts[1]) - 1]} ${parts[0]}`:"";}
const HONOR_TROPHY_SVG='<svg viewBox="0 0 48 48" focusable="false" aria-hidden="true"><path class="trending-honor-trophy-handle" d="M13 10H6v7c0 8 6 12 13 12M35 10h7v7c0 8-6 12-13 12"/><path class="trending-honor-trophy-cup" d="M13 7h22v11c0 9-5 14-11 14S13 27 13 18Z"/><path class="trending-honor-trophy-base" d="M21 31h6v7h7v5H14v-5h7Z"/><path class="trending-honor-trophy-star" d="m24 12 2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7Z"/></svg>';function monthlyHonorStamp(month){const stamp=el("div","trending-rank trending-honor-stamp");const trophy=el("span","trending-honor-trophy");trophy.setAttribute("aria-hidden","true");trophy.innerHTML=HONOR_TROPHY_SVG;stamp.appendChild(trophy);const time=el("time","trending-honor-month",monthlyHonorMonthLabel(month));time.setAttribute("datetime",month);stamp.appendChild(time);return stamp;}
function monthlyHonorValue(item,metric){const meta=el("span","trending-user-period-xp trending-honor-value");if(metric==="eor_rating")meta.innerHTML=trendingValueWithUnit(formatRatingGain(item.score)," gained");else if(metric==="spenders")meta.innerHTML=trendingValueWithUnit(formatTrendingInteger(item.score)," EORbits");else if(metric==="collection_value")meta.innerHTML=trendingValueWithUnit("+"+formatTrendingInteger(item.score)," EORbits");else meta.innerHTML=trendingValueWithUnit(formatTrendingXpNumber(item.score)," XP");return meta;}
function monthlyHonorRow(item,metric){const coWinners=Math.max(1,Math.floor(Number(item.coWinnerCount)||1));const row=trendingUserRow(item,metric,{leading:monthlyHonorStamp(item.month),value:monthlyHonorValue(item,metric),profileItem:Object.assign({},item,{monthlyHonor:true}),extra:coWinners>1||item.estimated===true?el("span","trending-honor-title",[coWinners>1?`Joint monthly champion · ${coWinners} winners`:"",item.estimated===true?"Estimated from purchase dates":""].filter(Boolean).join(" · ")):null,});row.classList.add("trending-honor-item");row.dataset.month=item.month;return row;}
function monthlyHonorGapReason(outcome,metric){const anyone=Number(outcome&&outcome.learners)>0;if(metric==="eor_rating")return anyone?"Nobody's rating rose this month.":"No rated results this month.";if(metric==="spenders")return anyone?"No eligible spending this month.":"Nobody spent EORbits this month.";if(metric==="collection_value")return"Nobody's collection value rose this month.";return anyone?"No eligible XP this month.":"Nobody earned XP this month.";}
function monthlyHonorGapRow(outcome,metric){const row=el("li","trending-item trending-user-item trending-honor-item trending-honor-gap");row.dataset.month=outcome.month;row.appendChild(monthlyHonorStamp(outcome.month));const profile=el("div","trending-user-profile");const placeholder=el("span","trending-honor-gap-avatar");placeholder.setAttribute("aria-hidden","true");profile.appendChild(placeholder);const main=el("div","trending-user-main");main.appendChild(el("span","trending-honor-gap-title","No champion"));main.appendChild(el("span","trending-honor-gap-reason",monthlyHonorGapReason(outcome,metric)));profile.appendChild(main);row.appendChild(profile);row.appendChild(el("span","trending-user-period-xp trending-honor-value","—"));return row;}
function mergeHonorGaps(entries,gaps,{firstPage,lastPage,newerBound}){const rows=entries.map(item=>({month:item.month,item}));if(!Array.isArray(gaps)||!gaps.length)return rows;const newest=entries.length?entries[0].month:"",oldest=entries.length?entries[entries.length-1].month:"";const upper=firstPage?"":(newerBound||newest);for(const gap of gaps){if(entries.length){if(upper&&!(gap.month<upper))continue;if(!lastPage&&gap.month<oldest)continue;}
rows.push({month:gap.month,gap});}
return rows.sort((a,b)=>(a.month<b.month?1:a.month>b.month?-1:0));}
const rowTheme=(it)=>/^public_profile_theme_([a-z0-9_]+?)(_complete)?$/.exec(String((it&&it.equippedCosmetics&&it.equippedCosmetics.public_profile_theme)||""));function markFestival(li,id){try{if(window.MkCompleteThemeCss)window.MkCompleteThemeCss.mark(li,id);}catch(_){}}
function festivalRowSheets(items){const gate=window.MkCompleteThemeCss;if(!gate||!gate.ready)return null;const waits=items.map(rowTheme).filter(Boolean).map((theme)=>gate.ready(theme[1].replace(/_/g,"-"),400)).filter(Boolean);return waits.length?Promise.all(waits):null;}
function trendingUserRow(it,metric,{leading,value,profileItem=null,extra=null,hideTotalXp=false}={}){const li=el("li","trending-item trending-user-item");const theme=rowTheme(it);if(theme){li.setAttribute("data-row-theme",theme[1].replace(/_/g,"-"));li.setAttribute("data-row-edition",theme[2]?"complete":"base");markFestival(li,theme[1].replace(/_/g,"-"));}
try{const me=readTrendingLocalProfile();const meKey=String(me.accountKey||"").trim().toLowerCase();if(meKey&&String(it&&(it.accountKey||it.account_key||"")||"").trim().toLowerCase()===meKey){li.classList.add("mk-trending-current-user");li.setAttribute("data-current-user","true");}}catch(_){}
if(it&&it.__rival)li.classList.add("is-rival");li.appendChild(leading);const name=userDisplayName(it);const level=userLevel(it);const totalXp=userTotalXp(it);const intro=[metric==="eor_rating"&&it.provisional?"Provisional":"",userIntroText(it)].filter(Boolean).join(" · ");const levelPct=formatTrendingPctStyle(userLevelProgressPct(it,totalXp,level));const profile=el("div","trending-user-profile");profile.innerHTML=trendingUserAvatarHtml(it,name);const main=el("div","trending-user-main");const nameRow=el("div","trending-user-name-row");const nameLink=el("a","trending-user-name",name);nameLink.href="#";const nameLine=it.nameMedal?el("span","trending-user-name-line"):null;if(nameLine){nameLine.appendChild(nameLink);nameRow.appendChild(nameLine);}
else nameRow.appendChild(nameLink);if(nameLine){const wear=()=>window.MkMedals.decorateName(nameLink,it.nameMedal);if(window.MkMedals)wear();else{window.addEventListener("mk-medals-ready",wear,{once:true});window.MkStartupPrefs?.ensureScript?.("medals.js");}}
const quick=trendingQuickActions(it);if(quick)nameRow.appendChild(quick);const levelChip=el("span","trending-user-level");levelChip.title=`${levelPct}% complete in this level`;levelChip.innerHTML=`<span class="trending-user-level-fill" style="width:${levelPct}%"></span><strong>Lv. ${escapeTrendingHtml(level)}</strong>`;nameRow.appendChild(levelChip);if(!hideTotalXp){const totalXpChip=el("span","trending-user-total-xp");totalXpChip.title="Total experience";totalXpChip.appendChild(el("span","trending-user-total-label","Total "));totalXpChip.appendChild(el("span","trending-user-total-value",formatTrendingXp(totalXp)));nameRow.appendChild(totalXpChip);}
main.appendChild(nameRow);if(intro)main.appendChild(el("div","trending-user-intro",intro));if(extra)main.appendChild(extra);profile.appendChild(main);const open=(ev)=>{ev.preventDefault();const oldError=profile.querySelector(".trending-profile-error");if(oldError)oldError.remove();openTrendingPublicProfile(profileItem||it,nameLink);};nameLink.addEventListener("click",open);profile.addEventListener("dblclick",open);li.appendChild(profile);li.appendChild(value);return li;}
function getTagsFromDoc(d){const out=[];out.push(...asStringList(d&&d.tags));out.push(...asStringList(d&&d.tag));out.push(...asStringList(d&&d.meta&&d.meta.tags));out.push(...asStringList(d&&d.meta&&d.meta.tag));return out.map(s=>String(s).trim()).filter(Boolean);}
let __lectureMapPromise=null;function loadLectureMapOnce(){if(__lectureMapPromise)return __lectureMapPromise;__lectureMapPromise=(async()=>{const docs=await loadIndexDocsOnce();const map=new Map();const homes=new Map();for(const d of docs){const home=safePath(d&&d.location).match(/^(Year-\d+\/[^/]+\/)(?:index\.html)?$/);if(home&&!homes.has(home[1]))homes.set(home[1],getTagsFromDoc(d).map(t=>t.toLowerCase()));}
for(const d of docs){const loc=safePath(d&&d.location);if(!loc||map.has(loc))continue;const tags=getTagsFromDoc(d),codes=homes.get(loc.slice(0,loc.lastIndexOf('/')+1));const local=tags.filter(t=>codes?.includes(t.toLowerCase().split('-')[0]));const info=unitInfoFromTags(local)||unitInfoFromTags(codes?.length?tags.filter(t=>/^(?:week|lecture)[-_]?\d+$/i.test(t)):tags);if(info&&info.unitNum)map.set(loc,info);}
return map;})().catch((error)=>{__lectureMapPromise=null;throw error;});return __lectureMapPromise;}
function isTrendingPage(){return!!document.getElementById("trending-app");}
function accountFeatureEnabled(){try{return document.documentElement.getAttribute("data-mk-startup-account")!=="off"&&!document.documentElement.classList.contains("mk-startup-account-off");}catch(_){return true;}}
const CONCEPT_TRENDING_METRICS=[{key:"views",title:"Most viewed"},{key:"hardest",title:"Hardest concepts"},{key:"mastered",title:"Most mastered"},{key:"tested",title:"Most tested"},];const CONCEPT_BOARD_PERIODS={rising:["today","7d","30d"],hardest:["30d","all"],mastered:["7d","30d","all"],active_days:["7d","30d","all"],};const CONCEPT_BOARD_PERIOD_LABELS={rising:{today:["Today versus yesterday","Today"],"7d":["Last 7 days versus the 7 before","Last 7 days"],"30d":["Last 30 days versus the 30 before","Last 30 days"]},hardest:{all:["Top 100 All time","All time"]},mastered:{all:["All-time Mastered ratings","All time"]},};const ACCOUNT_TRENDING_METRICS=[{key:"users",title:"Most active users"},{key:"active_days",title:"Active days"},{key:"eor_rating",title:"EOR Rating"},{key:"collection_value",title:"Collection value"},];const TRENDING_METRICS=CONCEPT_TRENDING_METRICS.concat(ACCOUNT_TRENDING_METRICS);function visibleTrendingMetrics(){return accountFeatureEnabled()?TRENDING_METRICS:CONCEPT_TRENDING_METRICS;}
function normaliseTrendingMetric(metric){let key=String(metric||"").toLowerCase();if(key==="spenders"||key==="biggest_spenders")key="collection_value";if(key==="comments"||key==="buzz"||key==="buzzing"||key==="liveliness")key="lively";if(key==="saved_pages"||key==="saves"||key==="most_saved")key="saved";if(key==="most_tested"||key==="ai_quiz_tested"||key==="quiz_tested"||key==="ai_quiz_sessions")key="tested";if(key==="hardest_concepts"||key==="lowest_accuracy")key="hardest";if(key==="rising_this_week"||key==="rising_concepts"||key==="trending_up")key="rising";if(key==="most_mastered"||key==="mastered_concepts")key="mastered";if(key==="popular"||key==="popularity"||key==="likes")key="views";if(["quiz_correct","ai_quiz_correct","aiquiz_correct","quiz_correct_answers","ai_quiz_correct_answers","mastery_explorers","rating","elo"].includes(key))key="eor_rating";return visibleTrendingMetrics().some((m)=>m.key===key)?key:"views";}
function emitSortFilterUsed(kind,detail){try{document.dispatchEvent(new CustomEvent("mk:sort-filter-used",{detail:Object.assign({source:"trending-page",controlKind:kind||"sort",sortFilterSignalVersion:8,},detail||{})}));}catch(_){}}
function readInitialTrendingMetric(){try{const url=new URL(window.location.href);if(url.searchParams.has("metric"))return normaliseTrendingMetric(url.searchParams.get("metric"));}catch(_){}
try{const hash=String(window.location.hash||"").replace(/^#/,"").toLowerCase();if(hash)return normaliseTrendingMetric(hash);}catch(_){}
return"views";}
function writeTrendingMetricToUrl(metric){try{const url=new URL(window.location.href);url.searchParams.set("metric",normaliseTrendingMetric(metric));url.hash="";window.history.replaceState(null,"",url.toString());}catch(_){}}
const PERIODS=[{key:"today",label:"Top 10 Today",shortLabel:"Today",limit:10},{key:"7d",label:"Top 10 Last 7 days",shortLabel:"Last 7 days",limit:10},{key:"30d",label:"Top 10 Last 30 days",shortLabel:"Last 30 days",limit:10},{key:"all",label:"Top 100 All time",shortLabel:"All time",limit:10},];const COMPACT_PERIOD_LABELS={"7d":"7 days","30d":"30 days",honors:"Honours"};const ALL_TIME_CAP=100;function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;}
const FALLBACK_ICON_CACHE={};function prizeIconSvg(name,size){const key=String(name||"star");const sizeAttr=Number(size)||18;const cached=FALLBACK_ICON_CACHE[key];const svg=(cached&&cached(sizeAttr))||"";return`<svg class="trending-prize-icon" viewBox="0 0 24 24" width="${sizeAttr}" height="${sizeAttr}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true" focusable="false">${svg}</svg>`;}
FALLBACK_ICON_CACHE.star=()=>'<path d="M11.53 2.3a.53.53 0 0 1 .94 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.9l5.16-.76a2.12 2.12 0 0 0 1.6-1.16z"/>';function prizeIconImg(prize){let src="";try{const icon=String((prize&&prize.icon)||"");if(/^assets\/[a-z0-9/_-]+\.svg$/i.test(icon))src=new URL(icon,getSiteRootUrl()).toString();}catch(_){src="";}
if(!src)return prizeIconNode("star",22);const img=el("img","trending-prize-icon");img.setAttribute("src",src);img.setAttribute("alt","");img.setAttribute("loading","lazy");img.setAttribute("decoding","async");return img;}
function prizeMonthLabel(month){const match=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(String(month||""));if(!match)return String(month||"");return new Date(Date.UTC(Number(match[1]),Number(match[2])-1,1)).toLocaleString("en-GB",{month:"long",year:"numeric",timeZone:"UTC"});}
function currentUtcMonth(){return new Date().toISOString().slice(0,7);}
function prizeIconNode(name,size){const node=el("span","trending-prize-icon is-placeholder");node.setAttribute("aria-hidden","true");node.innerHTML=prizeIconSvg(name,size||22);return node;}
function renderPrizeTeaser(host,prizes){if(!host)return;const list=prizes&&Array.isArray(prizes.prizes)?prizes.prizes.filter(prize=>prize&&prize.id&&prize.title):[];const firstMonth=prizes&&/^\d{4}-(0[1-9]|1[0-2])$/.test(String(prizes.firstMonth||""))?String(prizes.firstMonth):"";host.textContent="";if(list.length!==6||new Set(list.map(prize=>prize.id)).size!==6||!firstMonth){host.hidden=true;return;}
const month=currentUtcMonth();const monthCopy=month<firstMonth?`The first prize is awarded for ${prizeMonthLabel(firstMonth)}.`:`${prizeMonthLabel(month)}'s winner chooses one of these ${list.length} prizes.`;const section=el("section","trending-prize-teaser");section.setAttribute("aria-labelledby","trending-prize-heading");const main=el("div","trending-prize-main");const heading=el("h3","trending-prize-heading");heading.id="trending-prize-heading";heading.innerHTML=prizeIconSvg("star",18);heading.appendChild(el("span","","Monthly prize"));main.appendChild(heading);main.appendChild(el("p","trending-prize-lede",`Whoever gains the most EOR Rating in a UTC calendar month wins a physical prize. ${monthCopy}`));const grid=el("ul","trending-prize-grid");list.forEach((prize)=>{const choice=el("li","trending-prize-choice");choice.appendChild(prizeIconImg(prize));choice.appendChild(el("span","",String(prize.title)));if(prize.description)choice.appendChild(el("small","",String(prize.description)));grid.appendChild(choice);});main.appendChild(grid);const more=el("details","trending-prize-more");more.dataset.mkNote="";more.appendChild(el("summary","","How the prize is awarded"));more.appendChild(el("p","",`The champion is the frozen monthly honour for EOR Rating, taken from the rating gained inside that UTC calendar month, and every tied winner shares the title. The prize is arranged after the month closes. A winner is told in their Account notifications, where they choose one prize and leave a name and university email; only the site admin sees those details, and only to arrange delivery. Nobody can claim before their month has been settled, and no prize is awarded for a month before ${prizeMonthLabel(firstMonth)}.`));main.appendChild(more);section.appendChild(main);host.appendChild(section);host.hidden=false;}
let prizeTeaserRequest=null;let prizeTeaserCache=null;function applyPrizeTeaser(prizes){prizeTeaserCache=prizes||null;const host=Array.from(document.querySelectorAll(".trending-prize-host")).find(node=>node.closest&&node.closest(".trending-block")&&node.closest(".trending-block").dataset.metric==="eor_rating");renderPrizeTeaser(host||null,prizeTeaserCache);}
function loadPrizeTeaser(){if(prizeTeaserRequest)return prizeTeaserRequest;prizeTeaserRequest=fetch(API_BASE+"/arena/prizes",{cache:"no-store"}).then(response=>(response&&response.ok?response.json():null)).catch(()=>null).then(data=>{if(data)applyPrizeTeaser(data.prizes||null);else prizeTeaserRequest=null;return prizeTeaserCache;});return prizeTeaserRequest;}
function isUtilityPath(p){const s=String(p||"").toLowerCase();const page=s.split("?")[0].split("#")[0].replace(/^\/+/,"");const base=(page.split("/").pop()||"").trim();if(page&&!page.includes("/"))return true;return base==="find.html"||base==="find"||base==="custom-random.html"||base==="custom-random";}
function buildAllTimePages(totalPages,currentPage){const tp=Math.max(1,totalPages);const cur=Math.min(Math.max(1,currentPage),tp);const set=new Set([1,2,tp-1,tp,cur,cur-1,cur-2,cur+1,cur+2]);const nums=Array.from(set).filter(n=>n>=1&&n<=tp).sort((a,b)=>a-b);const out=[];let prev=0;for(const n of nums){if(prev&&n-prev>1)out.push("…");out.push(n);prev=n;}
return out;}
const STATS_METRICS=new Set(["views","tested","hardest","mastered","users","active_days","eor_rating","collection_value"]);async function openBoardStats(opts,current){if(!window.MkRankingStats){const prefs=window.MkStartupPrefs;if(prefs&&typeof prefs.ensureScript==="function")await Promise.resolve(prefs.ensureScript("ranking-stats.js")).catch(()=>false);}
if(current()&&window.MkRankingStats)return window.MkRankingStats.open(Object.assign({apiBase:API_BASE,fetch:rankingFetch,courseTitles:()=>loadCourseMapOnce().then((map)=>map.titles),visitorId:trendingVisitorId,},opts));return null;}
function buildBlock({title,metric,deferInitialLoad}){const block=el("section","trending-block");block.dataset.metric=metric||"views";if(isTrendingUserMetric(metric))block.classList.add("trending-user-block");const ratingBoard=metric==="eor_rating";const conceptPeriodKeys=CONCEPT_BOARD_PERIODS[metric]||null;const boardPeriods=PERIODS.filter((p)=>!conceptPeriodKeys||conceptPeriodKeys.includes(p.key)).map((p)=>{if(ratingBoard&&p.key==="all")return{...p,label:"Top 100 current EOR Ratings",shortLabel:"Current"};const custom=CONCEPT_BOARD_PERIOD_LABELS[metric]&&CONCEPT_BOARD_PERIOD_LABELS[metric][p.key];return custom?{...p,label:custom[0],shortLabel:custom[1]}:p;});const preferredPeriod=isTrendingUserMetric(metric)?"all":"7d";const initialPeriod=boardPeriods.some((p)=>p.key===preferredPeriod)?preferredPeriod:boardPeriods[0].key;if(metric==="collection_value"){const i=boardPeriods.findIndex(p=>p.key==="all");if(i>=0)boardPeriods[i]={...boardPeriods[i],label:"Current collection market value",shortLabel:"Current"};}
if(isTrendingUserMetric(metric)&&metric!=="active_days")boardPeriods.splice(3,0,{key:"honors",label:"Monthly honours: past calendar-month champions",shortLabel:"Monthly honours",limit:10});const header=el("div","trending-block-header");const titleEl=el("h2","trending-block-title",title);let cancelStats=()=>{},statsNote;if(STATS_METRICS.has(metric)){const statsBtn=el("button","trending-stats-btn");statsBtn.type="button";statsBtn.setAttribute("aria-label",`Charts for ${title}`);statsBtn.setAttribute("aria-haspopup","dialog");statsBtn.title=isTrendingUserMetric(metric)?"Charts: this period against the last, how the site has grown, and where you stand":"Charts: this period against the last, and which courses the numbers come from";statsBtn.innerHTML=quickActionIcon("stats");let requestId=0;statsNote=el("p","trending-stats-note");statsNote.setAttribute("role","status");statsNote.hidden=true;cancelStats=()=>{requestId++;statsNote.hidden=true;statsNote.textContent="";statsBtn.removeAttribute("aria-busy");};statsBtn.addEventListener("click",async()=>{cancelStats();const id=requestId,period=state.period;const current=()=>id===requestId&&block.isConnected&&!block.hidden&&state.period===period;statsBtn.setAttribute("aria-busy","true");try{const opened=await openBoardStats({metric,title,period,returnFocus:statsBtn,paletteFrom:block.closest(".wiki-rankings")||block,periods:boardPeriods.filter((p)=>p.key!=="honors").map((p)=>({key:p.key,label:COMPACT_PERIOD_LABELS[p.key]||p.shortLabel})),},current).catch(()=>null);if(!opened&&current()){statsNote.hidden=false;statsNote.textContent="Charts could not load. Select the chart button to try again.";}}finally{if(id===requestId)statsBtn.removeAttribute("aria-busy");}});block.cancelStats=cancelStats;titleEl.appendChild(statsBtn);}
header.appendChild(titleEl);const tabs=el("div","trending-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Time period");boardPeriods.forEach((p)=>{const btn=el("button","trending-tab",p.shortLabel);if(COMPACT_PERIOD_LABELS[p.key])btn.dataset.compactLabel=COMPACT_PERIOD_LABELS[p.key];btn.setAttribute("aria-label",p.label);btn.type="button";btn.dataset.period=p.key;tabs.appendChild(btn);});header.appendChild(tabs);const colHeadEl=el("div","trending-colhead");colHeadEl.appendChild(el("span","trending-colhead-spacer","#"));colHeadEl.appendChild(el("span","trending-colhead-left",isTrendingUserMetric(metric)?"Learner":"Concept"));if(!isTrendingUserMetric(metric))colHeadEl.appendChild(courseLectureNode(["Course","unit"],"trending-colhead-course"));const metaHeadEl=el("span","trending-metahead trending-colhead-right",periodMetricLabel(initialPeriod,metric));colHeadEl.appendChild(metaHeadEl);const prizeHost=ratingBoard?el("div","trending-prize-host"):null;if(prizeHost)block.appendChild(prizeHost);const list=el("ol","trending-list");const footer=el("div","trending-footer");const prev=el("button","trending-page-btn");prev.type="button";prev.setAttribute("aria-label","Previous page");prev.innerHTML='<svg class="mk-glyph" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6"/></svg>';const pages=el("div","trending-pages");const next=el("button","trending-page-btn");next.type="button";next.setAttribute("aria-label","Next page");next.innerHTML='<svg class="mk-glyph" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>';footer.appendChild(prev);footer.appendChild(pages);footer.appendChild(next);const boardMeta=el("div","trending-board-meta");const boardMetaTime=el("span","trending-board-time","");boardMetaTime.setAttribute("role","status");boardMetaTime.setAttribute("aria-live","polite");const boardRefresh=el("button","trending-board-refresh");boardRefresh.type="button";boardRefresh.setAttribute("aria-label","Refresh this ranking");boardRefresh.title="Refresh this ranking from the cloud";boardRefresh.innerHTML=`<span class="trending-board-refresh-icon" aria-hidden="true">${quickActionIcon("refresh")}</span><span class="trending-board-refresh-text">Refresh</span>`;boardMeta.appendChild(boardMetaTime);let rivalsToggle=null,rivalsNote=null,paintRivals=null;if(isTrendingUserMetric(metric)){rivalsToggle=el("button","trending-rivals-toggle");rivalsToggle.innerHTML=`${quickActionIcon("target")}<span class="trending-rivals-text">Rivals</span>`;rivalsToggle.type="button";rivalsToggle.setAttribute("aria-pressed","false");rivalsToggle.title="Show only you and the learners you pinned as rivals";boardMeta.appendChild(rivalsToggle);}
boardMeta.appendChild(boardRefresh);block.appendChild(header);if(statsNote)block.appendChild(statsNote);let metricNote=metric==="users"?"XP earned in the selected period. Includes learners with public rankings. Your first visit of a day while signed in gives 1 XP.":"";let metricNoteParagraphs=metricNote?[metricNote]:[];if(metric==="active_days"){metricNote="Distinct UTC calendar days with recorded XP: one visit while signed in is enough, and more visits on that day add nothing. Last 7 days and Last 30 days each include today; All time includes all retained activity. Includes learners who allow public rankings.";metricNoteParagraphs=[metricNote];}
if(metric==="collection_value"){metricNoteParagraphs=["Current market value of permanently owned items, including gifts, at undiscounted prices. Daily discounts, temporary trials and already-activated consumables do not count.","Today, Last 7 days and Last 30 days rank the net change in total value, including market-price rises and falls; today starts at 00:00 UTC and the longer windows include today.","When a window starts before valuation tracking began, its change is measured from the first recorded valuation and the shorter coverage is labelled; earlier market values cannot be reconstructed.","Public rankings update after cloud sync."];metricNote=metricNoteParagraphs.join(" ");}
if(metric==="spenders"){metricNote="EORbits spent, including gifts sent. Received gifts and credits are excluded; refunds leave original spending counted. Today starts at 00:00 UTC; Last 7 days and Last 30 days include today. Public rankings update after cloud sync.";metricNoteParagraphs=[metricNote];}
if(metric==="eor_rating"){metricNoteParagraphs=["EOR Rating is an Elo-style score that starts at 1200. Each rated result is a game against an opponent rating: AI quiz questions count as 1000 (basic), 1200 (standard) or 1400 (challenge), duels use the other player's rating, and weekend events use a 1500-rated opponent. Beating a stronger opponent gains more; losing to a weaker one costs more.","Duels move the rating further than practice, and a ten-question weekend Quiz Sprint weighs the same as five games, settled after the event closes. Historical puzzle results keep their original rules.","Current ranks by the standing rating; Today, Last 7 days and Last 30 days rank by how far the rating moved inside that window (UTC days, each window including today), and a losing window is listed rather than hidden. The change beside each rating on Current covers the last 7 × 24 hours, so it can differ from Last 7 days.","Opening a quiz question for the first time uses its one chance to count; answer it within 24 hours. Up to 40 questions count per UTC day, and answers on a concept you have recently shown you know count for less: if your best AI check on it in the last 30 days was 3 of 3, a correct basic, standard or challenge answer at 1200 adds only about 1, 2 or 3, and 2 of 3 counts three-quarters as much;","a session that recorded only a score counts each of its answers once at the standard tier; the same two players are rated at most three times a week; unfinished duels with no result change nothing.","One rated result is enough to be listed, and a rating under ten results is marked provisional because an Elo number means little that early. The server checks rated quiz answers, so treat the rating as a friendly learning signal, not an exam grade. Public rankings update after cloud sync."];metricNote=metricNoteParagraphs.join(" ");}
if(metric==="quiz_correct"){metricNote="Ranked by correct answers in public AI quiz practice; wrong answers are shown alongside.";metricNoteParagraphs=[metricNote];}
if(metric==="hardest"){metricNoteParagraphs=["Concepts where learners' first server-checked answers go wrong most often. It counts the recorded first result of each learner on each AI quiz question, chest guardians included; repeats do not count.","A concept needs at least 10 graded first tries in the window to be listed, and the board shows only its accuracy. Lower accuracy ranks higher; ties go to the concept with more answers. Counts only, never who answered.","The Overall line above the first row is the share right across every graded first try in the window, including concepts still under the 10-try minimum."];metricNote=metricNoteParagraphs.join(" ");}
if(metric==="tested"){metricNoteParagraphs=["Answers to the concept's multiple-choice questions anywhere on the Wiki: concept-page checks (guests included), the daily concept check, map chest guardians, duels, ghost duels and weekend Quiz Sprints.","Each question counts once per learner per UTC day (a weekend sprint counts separately), and retrying after a wrong choice is the same answer. Live duels and guest answers count from October 2026, when this board changed; earlier history comes from saved account checks, ghost duels and sprints. Counts only, never who answered."];metricNote=metricNoteParagraphs.join(" ");}
if(metric==="rising"){metricNoteParagraphs=["Concept pages whose views grew most against the window just before: today versus yesterday, the last 7 days versus the 7 before, or the last 30 versus the 30 before (UTC days).","Ranked by the ratio of current to previous views; a page needs at least 5, 10 or 20 views in the current window, and a previous window with no views counts as one."];metricNote=metricNoteParagraphs.join(" ");}
if(metric==="mastered"){metricNoteParagraphs=["Concepts the most learners currently rate Mastered in their synced mastery records. All time counts every learner's present rating; Last 7 days and Last 30 days count learners whose Mastered record was last updated in that window.","Counts only, never who. Ratings update after cloud sync."];metricNote=metricNoteParagraphs.join(" ");}
const honorMetricNote={users:"The monthly score is XP recorded during that UTC calendar month.",spenders:"The monthly score is actual EORbits charges recorded during that UTC calendar month, including gifts sent.",eor_rating:"The monthly score is the EOR Rating gained during that UTC calendar month. A month spent losing rating scores zero rather than a negative, so it has no champion claim.",collection_value:"The monthly score is the net change in Collection Value during that UTC calendar month, market-price rises and falls included. Value records began on 21 September 2026, so September counts from then; June to August 2026 are estimated from dated purchases at base prices.",}[metric]||"";let honorDetailsParagraphs=["Honours recognize completed UTC calendar months, and every tied winner shares the title. "+honorMetricNote,"Awards appear after each month closes and results are finalized. Only champions with public rankings are shown; private winners are not replaced."];let metricNoteElement=null;let metricToggleElement=null;let metricSummaryElement=null;const renderMetricParagraphs=(host,paragraphs)=>{host.textContent=paragraphs.join(" ");host.innerHTML=paragraphs.map((copy,index)=>`<p class="trending-metric-rule">${copy.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}${index < paragraphs.length - 1 ? " " : ""}</p>`).join("");};const metricSummary=(period)=>{if(metric==="eor_rating")return period==="honors"?"Monthly honours use rating gained in a completed UTC month; tied public champions share the title.":period==="all"?"Current ranks learners by their standing EOR Rating, a practice score that starts at 1200.":"This period ranks learners by EOR Rating gained or lost, rather than their current standing.";if(metric==="collection_value")return period==="all"?"Collection value estimates permanently owned items at current, undiscounted market prices.":"This period ranks the net change in collection market value, including price rises and falls.";return"";};if(metricNote){const note=el("div","trending-user-ranking-note");metricNoteElement=note;renderMetricParagraphs(note,metricNoteParagraphs);note.id=`trending-metric-note-${metric}`;note.hidden=true;const toggle=el("button","trending-metric-toggle");const glyph=el("span","trending-metric-toggle-glyph");glyph.setAttribute("aria-hidden","true");glyph.innerHTML=quickActionIcon("info");toggle.appendChild(glyph);toggle.appendChild(el("span","trending-metric-toggle-text","How it counts"));metricToggleElement=toggle;toggle.type="button";toggle.setAttribute("aria-label","How it counts");toggle.setAttribute("aria-controls",note.id);toggle.setAttribute("aria-expanded","false");const icon=el("span","trending-metric-toggle-icon","+");icon.setAttribute("aria-hidden","true");toggle.appendChild(icon);let openingNote;toggle.addEventListener("click",async()=>{if(openingNote){openingNote.abort();return;}
const sign=(expanded)=>{icon.textContent=expanded?"−":"+";};if(note.showPopover&&!window.MkFoldNote){const pending=openingNote=new AbortController();const signal=pending.signal,options={capture:true,signal};const cancel=()=>pending.abort();const outside=e=>{if(!toggle.contains(e.target))cancel();};signal.addEventListener("abort",()=>{openingNote=null;},{once:true});document.addEventListener("pointerdown",outside,options);document.addEventListener("click",outside,options);document.addEventListener("keydown",e=>{if(e.key==="Escape")cancel();},options);window.addEventListener("popstate",cancel,options);window.addEventListener("pagehide",cancel,options);try{await window.MkStartupPrefs?.ensureScript?.("fold-note.js");if(signal.aborted)return;}finally{pending.abort();}
if(!toggle.isConnected||!toggle.getClientRects().length)return;}
if(note.showPopover&&window.MkFoldNote){window.MkFoldNote.toggle(toggle,note,sign);return;}
const expanded=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(expanded));sign(expanded);note.hidden=!expanded;});boardMeta.appendChild(toggle);boardMeta.appendChild(note);if(metric==="eor_rating"||metric==="collection_value"){metricSummaryElement=el("p","trending-metric-summary",metricSummary(initialPeriod));block.appendChild(metricSummaryElement);}}
block.appendChild(boardMeta);if(rivalsToggle){rivalsNote=el("p","trending-rivals-note");rivalsNote.setAttribute("role","status");rivalsNote.hidden=true;const rivalsBar=el("div","trending-rivals-bar");rivalsBar.appendChild(rivalsNote);block.appendChild(rivalsBar);}
const honorNote=isTrendingUserMetric(metric)?el("p","trending-honors-note","UTC monthly champions. Every tie shares the honour."):null;if(honorNote){honorNote.hidden=true;block.appendChild(honorNote);}
if(prizeHost&&prizeTeaserCache)renderPrizeTeaser(prizeHost,prizeTeaserCache);const coverageNote=metric==="collection_value"?el("p","trending-honors-note trending-collection-coverage"):null;if(coverageNote){coverageNote.hidden=true;block.appendChild(coverageNote);}
const loadNote=el("div","trending-load-note");loadNote.setAttribute("role","status");loadNote.hidden=true;const loadNoteText=el("span","trending-load-note-text","");const loadRetry=el("button","trending-load-retry","Retry");loadRetry.type="button";loadRetry.hidden=true;loadRetry.addEventListener("click",()=>{load({forceFresh:true,reason:"retry"});});loadNote.appendChild(loadNoteText);loadNote.appendChild(loadRetry);block.appendChild(loadNote);block.appendChild(colHeadEl);block.appendChild(list);block.appendChild(footer);const state={metric,period:initialPeriod,offset:0,total:0,rivalsOnly:false,};function rivalItemsFrom(list,base){const rivals=readRankingRivals(),me=String(readTrendingLocalProfile().accountKey||"").trim().toLowerCase();const keep=new Set(me?rivals.concat(me):rivals);const ranked=(Array.isArray(list)?list:[]).map((it,index)=>Object.assign({},it,{__rank:base+index+1}));const mine=ranked.find(it=>String(it.accountKey||it.account_key||"").toLowerCase()===me);const mineValue=mine?boardNumber(mine,metric):null;const out=ranked.filter(it=>keep.has(String(it.accountKey||it.account_key||"").toLowerCase())).map(it=>{const key=String(it.accountKey||it.account_key||"").toLowerCase();if(key===me||mineValue==null||!Number.isFinite(mineValue))return it;const value=boardNumber(it,metric);return Number.isFinite(value)?Object.assign({},it,{__rival:true,__gap:value-mineValue}):Object.assign({},it,{__rival:true});});const missing=rivals.filter(key=>!ranked.some(it=>String(it.accountKey||it.account_key||"").toLowerCase()===key)).length;if(rivalsNote){rivalsNote.hidden=false;rivalsNote.textContent=!rivals.length?"No rivals yet. Open a learner's profile and choose Pin as rival.":missing?`${missing} ${missing === 1 ? "rival is" : "rivals are"} ${ranked.length < 60 ? "not on this board for this period" : `not among the first ${ranked.length} on this board`}.`:"";if(!rivalsNote.textContent)rivalsNote.hidden=true;}
state.total=out.length;state.rivalsCut=ranked.length>=60;return out;}
const periodCache=new Map();const honorsPageCache=new Map();let loadToken=0;const loadUi={timer:0,startedAt:0,keep:false};const renderedKey=()=>`${state.period}:${state.offset}:${state.rivalsOnly ? 1 : 0}`;function stopLoadTicker(){if(loadUi.timer)window.clearTimeout(loadUi.timer);loadUi.timer=0;}
function paintLoadNote(){const secs=Math.round((Date.now()-loadUi.startedAt)/1000);const base=loadUi.keep?"Updating rankings… the last result stays visible meanwhile":"Loading rankings… this can take a few seconds";loadNoteText.textContent=secs>=3?`${base} · ${secs} s`:base;const row=secs>=1&&loadNote.dataset.state==="loading"&&list.querySelector(".trending-skeleton");if(!row)return;if(!row.querySelector(".trending-skeleton-note")){row.innerHTML="";row.appendChild(el("span","trending-skeleton-note"));}
row.querySelector(".trending-skeleton-note").textContent=loadNoteText.textContent;}
function startLoadFeedback(keep){stopLoadTicker();loadUi.startedAt=Date.now();loadUi.keep=!!keep;loadNote.dataset.state=!loadNote.hidden&&/^(failed|again)$/.test(loadNote.dataset.state||"")?"again":"loading";loadNote.hidden=false;loadRetry.hidden=true;paintLoadNote();const tickOnce=()=>{loadUi.timer=window.setTimeout(()=>{paintLoadNote();tickOnce();},1000);if(loadUi.timer&&typeof loadUi.timer.unref==="function")loadUi.timer.unref();};tickOnce();}
function finishLoadFeedback(status,hasRows,fetchedAt){stopLoadTicker();boardMeta.classList.remove("is-failed");list.classList.remove("is-updating");if(!(status&&(status.refreshFailed||status.stale))){loadNote.hidden=true;loadNote.dataset.state="";loadRetry.hidden=true;return;}
const secs=Math.round((Date.now()-loadUi.startedAt)/1000);const why=loadUi.startedAt&&secs>=Math.floor(RANKING_FETCH_TIMEOUT_MS/1000)-1?`The server did not answer within ${Math.round(RANKING_FETCH_TIMEOUT_MS / 1000)} s.`:"The rankings could not be loaded.";loadNoteText.textContent=hasRows?`${why} Showing the last saved result${fetchedAt ? ` from ${formatBoardTime(fetchedAt)}` : ""}.`:why;loadNote.hidden=false;loadNote.dataset.state="failed";loadRetry.hidden=false;boardMeta.classList.add("is-failed");}
function skeletonRows(count){for(let i=0;i<count;i++){const row=el("li","trending-skeleton");row.setAttribute("aria-hidden","true");for(const part of["rank","name","value"])row.appendChild(el("span",`trending-skeleton-bar is-${part}`));list.appendChild(row);}}
function storedBoardPreview(period){if(!isTrendingUserMetric(metric)||period==="honors"||state.rivalsOnly)return null;const limit=(boardPeriods.find((x)=>x.key===period)||PERIODS[1]).limit;const key=period==="all"?hotCacheKey(metric,"all",ALL_TIME_CAP,0):hotCacheKey(metric,period,Math.max(limit,60),0);try{const row=JSON.parse(localStorage.getItem(key)||"null");const items=row&&row.data&&Array.isArray(row.data.items)?dedupeUserRankingItems(row.data.items):[];const ts=Number(row&&row.ts||0);if(!items.length||!(ts>0)||Date.now()-ts>14*24*60*60*1000)return null;const status={stale:true,storedPreview:true,historyComplete:row.data.historyComplete,trackedFrom:row.data.trackedFrom},aggregate=normaliseBoardAggregate(row.data.aggregate);return period==="all"?{fetchedAt:ts,allItems:items,status,aggregate}:{fetchedAt:ts,rawItems:items,status,aggregate};}catch(_){return null;}}
function formatBoardTime(ts){const d=new Date(Number(ts)||Date.now()),pad=(n)=>String(n).padStart(2,"0"),clock=`${pad(d.getHours())}:${pad(d.getMinutes())}`;return d.toDateString()===new Date().toDateString()?clock:`${d.getDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()]}, ${clock}`;}
function updateBoardMeta(fetchedAt,opts){if(!boardMetaTime)return;const o=opts||{};boardMeta.classList.toggle("is-empty",!o.loading&&!fetchedAt&&!!(o.refreshFailed||o.stale));boardMetaTime.classList.toggle("is-notice",!o.loading&&!!o.refreshPending);if(o.loading){boardMetaTime.textContent="Updating…";return;}
if(o.refreshPending){boardMetaTime.textContent="Recent activity is still being added · refresh again shortly";return;}
if(!fetchedAt){boardMetaTime.textContent="";return;}
if(o.refreshFailed||o.stale){boardMetaTime.textContent=`Saved ${formatBoardTime(fetchedAt)}`;return;}
boardMetaTime.textContent=`Updated ${formatBoardTime(fetchedAt)}${o.cached ? " (cached)" : ""}`;}
function updateMetaHead(){if(metaHeadEl)metaHeadEl.textContent=periodMetricLabel(state.period,metric);colHeadEl.querySelector(".trending-colhead-spacer").textContent=state.period==="honors"?"Month":"#";}
function setActiveTab(){const wasHonors=block.classList.contains("trending-honors-active");block.classList.toggle("trending-honors-active",state.period==="honors");paintRivals?.();if(honorNote)honorNote.hidden=state.period!=="honors";if(metricSummaryElement)metricSummaryElement.textContent=metricSummary(state.period);if(metricNoteElement){renderMetricParagraphs(metricNoteElement,state.period==="honors"?honorDetailsParagraphs:metricNoteParagraphs);if(wasHonors!==(state.period==="honors")){metricNoteElement.hidden=true;metricToggleElement.setAttribute("aria-expanded","false");metricToggleElement.querySelector(".trending-metric-toggle-icon").textContent="+";}}
tabs.querySelectorAll(".trending-tab").forEach((btn)=>{btn.classList.toggle("is-active",btn.dataset.period===state.period);btn.setAttribute("aria-pressed",btn.dataset.period===state.period?"true":"false");});updateMetaHead();}
let __allTimeValidPromise=null;async function loadAllTimeValidItems(options){if(options&&options.forceFresh)__allTimeValidPromise=null;if(__allTimeValidPromise)return __allTimeValidPromise;const pending=(async()=>{const validSet=isTrendingUserMetric(metric)?null:await loadValidPathSetOnce().catch(()=>null);const out=[];const seen=new Set();const result={items:out,fetchedAt:0,aggregate:null,status:!isTrendingUserMetric(metric)&&!validSet?{refreshFailed:true}:{}};const CHUNK=isTrendingUserMetric(metric)?ALL_TIME_CAP:50;let offset=0;let total=Infinity;let guard=0;while(offset<total&&guard<200){guard++;const r=await fetchHot({metric,period:"all",limit:CHUNK,offset}).catch(()=>({items:[],total:0,refreshFailed:true,stale:true,}));if(r.refreshFailed||r.stale||r.cached||r.refreshPending){for(const key of["refreshFailed","stale","cached","refreshPending"])if(r[key])result.status[key]=true;}
result.fetchedAt=Math.max(result.fetchedAt,Number(r.fetchedAt||r.cachedAt||0)||0);if(offset===0)result.aggregate=r.aggregate||null;const chunk=Array.isArray(r.items)?r.items:[];if(typeof r.total==="number"&&r.total>0)total=r.total;if(!chunk.length)break;for(const it of chunk){const p=isTrendingUserMetric(metric)?String((it&&(it.accountKey||it.name||it.path))||""):safePath(it&&it.path);if(!p)continue;if(!isTrendingUserMetric(metric)){if(isUtilityPath(p))continue;if(!isExistingPagePath(p,validSet))continue;}
if(seen.has(p))continue;seen.add(p);out.push(it);if(out.length>=ALL_TIME_CAP)return result;}
offset+=chunk.length;}
return result;})();__allTimeValidPromise=pending;pending.then((result)=>{if((result.status.refreshFailed||result.status.stale)&&__allTimeValidPromise===pending)__allTimeValidPromise=null;},()=>{if(__allTimeValidPromise===pending)__allTimeValidPromise=null;});return pending;}
async function load(options){const loadOptions=options&&typeof options==="object"?options:{};const preview=loadOptions.storagePreview||null;if(!preview){const shown=list.dataset.renderedKey===renderedKey()&&(list.querySelector(".trending-user-item")||list.querySelector(".trending-item"));const memory=periodCache.get(state.period);if(!shown&&!(memory&&rankingMemoryCacheUsable(metric,memory,Date.now())&&!loadOptions.forceFresh)){const stored=storedBoardPreview(state.period);if(stored)await load({storagePreview:stored});}}
const token=++loadToken;const period=state.period;if(coverageNote&&list.dataset.renderedKey!==renderedKey())coverageNote.hidden=true;const forceFresh=!preview&&!!loadOptions.forceFresh;const periodConfig=boardPeriods.find((x)=>x.key===period)||PERIODS[1];const limit=periodConfig.limit;if(period==="honors"&&forceFresh)honorsPageCache.clear();if(period==="all"&&forceFresh)periodCache.delete(period);const cachedCandidate=preview||(period==="honors"?honorsPageCache.get(state.offset):periodCache.get(period))||null;const cached=preview||(rankingMemoryCacheUsable(metric,cachedCandidate,Date.now())?cachedCandidate:null);if(cachedCandidate&&!cached){if(period==="honors")honorsPageCache.delete(state.offset);else periodCache.delete(period);if(period==="all")__allTimeValidPromise=null;}
const willFetch=!preview&&(forceFresh||!cached);list.classList.add("is-loading");list.setAttribute("aria-busy","true");if(willFetch){const keep=list.dataset.renderedKey===renderedKey()&&!!(list.querySelector(".trending-user-item")||list.querySelector(".trending-item"));if(keep)list.classList.add("is-updating");else{list.classList.remove("is-updating");list.innerHTML="";list.dataset.renderedKey="";skeletonRows(Math.min(8,Math.max(3,limit)));}
startLoadFeedback(keep);updateBoardMeta(0,{loading:true});}
let items=[];let fetchedAt=cached?cached.fetchedAt:0;const usedCache=!!cached&&!forceFresh;let fetchStatus=cached&&cached.status?cached.status:{};let aggregate=cached&&cached.aggregate||null;let honorGaps=period==="honors"&&cached&&Array.isArray(cached.monthOutcomes)?cached.monthOutcomes.filter(o=>!o.champion):[];if(period==="honors"){const requestedOffset=state.offset;const result=cached&&!forceFresh?cached:await fetchMonthlyHonors({metric,limit,offset:requestedOffset});if(token!==loadToken)return;fetchStatus={refreshFailed:!!result.refreshFailed};honorGaps=Array.isArray(result.monthOutcomes)?result.monthOutcomes.filter(o=>!o.champion):[];fetchedAt=result.fetchedAt;items=result.items;state.total=result.total;if(!result.refreshFailed){honorsPageCache.set(requestedOffset,result);if(requestedOffset>0&&!items.length){state.offset=Math.max(0,Math.floor((state.total-1)/limit)*limit);if(state.offset!==requestedOffset)return load({forceFresh:true});}}else honorsPageCache.delete(requestedOffset);const grace=result.graceHours!=null?` Awards are finalized at least ${formatTrendingNumber(result.graceHours)} hours after month end, once all synced results have been checked. Until then, the month remains open.`:" Awards appear after the month closes and all synced results have been checked.";honorDetailsParagraphs=["Honours recognize completed UTC calendar months, and every tied winner shares the title. "+honorMetricNote,grace.trim()+" Only champions with public rankings are shown; private winners are not replaced."];renderMetricParagraphs(metricNoteElement,honorDetailsParagraphs);}else if(period==="all"){let allItems;if(cached&&!forceFresh){allItems=Array.isArray(cached.allItems)?cached.allItems:[];}else{const result=await loadAllTimeValidItems({forceFresh}).catch(()=>({items:[],status:{refreshFailed:true,stale:true},fetchedAt:0}));if(token!==loadToken)return;allItems=result.items;fetchStatus=result.status;fetchedAt=result.fetchedAt;aggregate=result.aggregate||null;const cleanAllItems=Array.isArray(allItems)?allItems:[];if(!fetchedAt&&!(fetchStatus&&fetchStatus.refreshFailed&&!cleanAllItems.length))fetchedAt=Date.now();if(!fetchStatus.refreshFailed&&!fetchStatus.stale){periodCache.set(period,{fetchedAt,allItems:cleanAllItems,status:fetchStatus,aggregate});}else periodCache.delete(period);}
const patchedAllItems=dedupeUserRankingItems(metric==="users"?patchCurrentUserRankingItems(Array.isArray(allItems)?allItems:[],period,{preferLocalOwnScore:!!(fetchStatus&&(fetchStatus.refreshFailed||fetchStatus.stale))}):(Array.isArray(allItems)?allItems:[])).filter(it=>metric!=="collection_value"||(Number(it.collectionValue)>0&&Number(it.score)!==0)).slice(0,ALL_TIME_CAP);state.total=Math.min(ALL_TIME_CAP,patchedAllItems.length);if(state.offset>=state.total)state.offset=Math.max(0,Math.floor((state.total-1)/limit)*limit);items=state.rivalsOnly&&period!=="honors"?rivalItemsFrom(patchedAllItems,0):patchedAllItems.slice(state.offset,state.offset+limit).map((it,index)=>Object.assign({},it,{__rank:state.offset+index+1}));}else{const paths=isTrendingUserMetric(metric)?null:loadValidPathSetOnce().catch(()=>null);let rawItems,ownRow=cached&&cached.ownRow||null;if(cached&&!forceFresh){rawItems=Array.isArray(cached.rawItems)?cached.rawItems:[];}else{const oversample=Math.max(limit,60);let fetchOk=true;const r=await fetchHot({metric,period,limit:oversample,offset:0,}).catch(()=>{fetchOk=false;return{items:[],total:0,refreshFailed:true,stale:true};});if(token!==loadToken)return;rawItems=Array.isArray(r.items)?r.items:[];aggregate=r&&r.aggregate||null;ownRow=r&&r.ownRow||null;fetchStatus={historyComplete:r&&r.historyComplete,trackedFrom:r&&r.trackedFrom,refreshFailed:!!(r&&r.refreshFailed),stale:!!(r&&r.stale),cached:!!(r&&r.cached),refreshPending:!!(r&&r.refreshPending)};fetchedAt=Number(r&&(r.fetchedAt||r.cachedAt)||0)||0;if(!fetchedAt&&!(fetchStatus.refreshFailed&&!rawItems.length))fetchedAt=Date.now();if(fetchOk&&!fetchStatus.refreshFailed&&!fetchStatus.stale)periodCache.set(period,{fetchedAt,rawItems,status:fetchStatus,aggregate,ownRow});else periodCache.delete(period);}
const validSet=await paths;if(token!==loadToken)return;items=dedupeUserRankingItems(metric==="users"?patchCurrentUserRankingItems(rawItems,period,{preferLocalOwnScore:!!(fetchStatus&&(fetchStatus.refreshFailed||fetchStatus.stale))}):rawItems).filter((it)=>{if(metric==="collection_value"&&!(Number(it.collectionValue)>0&&Number(it.score)!==0))return false;if(isTrendingUserMetric(metric))return!!(it&&(it.name||it.title||it.username||it.displayName));const p=safePath(it&&it.path);if(!p)return false;if(isUtilityPath(p))return false;if(!isExistingPagePath(p,validSet))return false;return true;});items=state.rivalsOnly&&isTrendingUserMetric(metric)?rivalItemsFrom(items,0):items.slice(0,limit).map((it,index)=>Object.assign({},it,{__rank:index+1}));if(ownRow)items.push(Object.assign({},ownRow,{__onlyYou:true}));state.total=items.length;state.offset=0;}
const[lectureMap,titleMap,courseMap]=items.length&&!isTrendingUserMetric(metric)?await Promise.all([loadLectureMapOnce().catch(()=>null),loadTitleMapOnce().catch(()=>null),loadCourseMapOnce().catch(()=>null),]):[null,null,null];const rowSheets=isTrendingUserMetric(metric)?festivalRowSheets(items):null;if(rowSheets)await rowSheets;if(token!==loadToken)return;if(coverageNote){const since=Number(fetchStatus.trackedFrom);const partial=period!=="all"&&fetchStatus.historyComplete===false&&Number.isFinite(since)&&since>0;coverageNote.hidden=!partial;coverageNote.textContent=partial?`Change since ${new Date(since).toISOString().slice(0, 16).replace("T", " ")} UTC. Earlier market values were not recorded, so this window currently covers a shorter period.`:"";}
list.innerHTML="";const honorRows=period==="honors"&&!fetchStatus.refreshFailed?mergeHonorGaps(items,honorGaps,{firstPage:state.offset===0,lastPage:state.offset+limit>=state.total,newerBound:(honorsPageCache.get(state.offset)||{}).newerBound||"",}):null;if(honorRows&&honorRows.length){honorRows.forEach(row=>list.appendChild(row.gap?monthlyHonorGapRow(row.gap,metric):monthlyHonorRow(row.item,metric)));}else if(!items.length&&!(fetchStatus&&fetchStatus.refreshFailed)){if(metric==="hardest"&&aggregate?.count>0)list.appendChild(boardAggregateRow(metric,period,aggregate));const emptyCopy=period==="honors"?"No public monthly honours to display yet. Only champions with public rankings appear here.":state.rivalsOnly&&state.rivalsCut?"You and your rivals are not among the first places of this board.":metric==="collection_value"?(period==="all"?"No public collections yet.":"No public collections in this period."):metric==="eor_rating"?(period==="all"?"No public EOR Ratings yet. A rating appears after your first rated answer, duel or weekend quiz run.":"No rated results in this period yet."):metric==="hardest"?"No concept has 10 graded first tries in this window yet.":metric==="rising"?"No concept page has enough views in this window to compare yet.":metric==="mastered"?(period==="all"?"No synced Mastered ratings yet.":"No Mastered ratings updated in this window."):metric==="users"?"No learner has signed in during this period yet.":"No data yet";list.appendChild(el("li","trending-empty",emptyCopy));}else{if(aggregate&&!(metric==="users"&&!aggregate.count)&&period!=="honors"&&!state.rivalsOnly)list.appendChild(boardAggregateRow(metric,period,aggregate));const barValue=(it)=>Number(it&&((metric==="popular"||metric==="lively")&&it.score!=null?it.score:it.count))||0;const barMax=isTrendingUserMetric(metric)||metric==="hardest"||metric==="rising"?0:Math.max(0,...items.map(barValue));items.forEach((it,idx)=>{const place=Number(it&&it.__rank?it.__rank:state.offset+idx+1);const placed=!(it&&it.__onlyYou)&&!(metric==="users"&&period!=="all"&&!(userPeriodXp(it)>0));const rank=el("span","trending-rank",placed?String(place):"\u2013");if(placed&&place<=3)rank.dataset.top=String(place);if(isTrendingUserMetric(metric)){let extra=null;if(it&&it.__rival&&Number.isFinite(it.__gap)){const gap=Math.round(Math.abs(it.__gap)*10)/10;extra=el("div","trending-rival-gap",gap===0?"Level with you":`${formatTrendingNumber(gap)} ${it.__gap > 0 ? "ahead of" : "behind"} you`);}
if(it&&it.__onlyYou)extra=el("div","trending-rival-gap","Only you see this row");const meta=el("span",metric==="quiz_correct"?"trending-user-period-xp trending-quiz-correct-score":"trending-user-period-xp");if(metric==="quiz_correct"){meta.innerHTML=`${escapeTrendingHtml(formatQuizCorrectMetric(it))}<span class="trending-quiz-wrong">${escapeTrendingHtml(formatQuizWrongMetric(it))}</span>`;}else if(metric==="eor_rating"){meta.innerHTML=`<span class="trending-rating-value">${escapeTrendingHtml(metricValue(it, metric))}</span><span class="trending-rating-change">${ratingSecondaryHtml(it)}</span>`;}else if(metric==="collection_value"){meta.innerHTML=trendingValueWithUnit(period==="all"?formatTrendingInteger(it.collectionValue):formatRatingGain(it.score)," EORbits")+(period==="all"?"":`<span class="trending-rating-change">Current: ${escapeTrendingHtml(formatTrendingInteger(it.collectionValue))} EORbits</span>`);}else if(metric==="spenders"){meta.innerHTML=trendingValueWithUnit(formatTrendingInteger(it.spent!=null?it.spent:it.score)," EORbits");}else if(metric==="active_days"){meta.textContent=metricValue(it,metric);}else if(isMilestoneMetric(metric)){meta.textContent=metricValue(it,metric);}else{meta.innerHTML=trendingValueWithUnit(formatTrendingXpNumber(userPeriodXp(it))," XP");}
list.appendChild(trendingUserRow(it,metric,{leading:rank,value:meta,extra,hideTotalXp:metric==="users"&&period==="all"}));return;}
const li=el("li","trending-item");li.appendChild(rank);const a=el("a","trending-link");a.href=new URL(it.path,document.baseURI).toString();a.innerHTML=`<span class="trending-link-text">${titleToHtml(displayTitle(it, titleMap))}</span>`;li.appendChild(a);const courseSpan=courseLectureNode(displayCourseLecture(it,lectureMap,courseMap),"trending-course");li.appendChild(courseSpan);const meta=el("span","trending-meta",String(metricValue(it,metric)).replace(/ /g,"\u00a0").replace(/·\u00a0/g,"· "));if(barMax>0&&barValue(it)>0)meta.setAttribute("style",`--wr-share:${(barValue(it) / barMax).toFixed(3)}`);li.appendChild(meta);list.appendChild(li);});}
const totalPages=Math.max(1,Math.ceil(state.total/limit));if((totalPages>1||state.offset>0)&&((state.period==="all"&&!state.rivalsOnly&&!(fetchStatus&&fetchStatus.refreshFailed&&!items.length))||(state.period==="honors"&&!fetchStatus.refreshFailed))){footer.style.display="flex";const currentPage=Math.floor(state.offset/limit)+1;prev.disabled=currentPage<=1;next.disabled=currentPage>=totalPages;pages.innerHTML="";const btns=buildAllTimePages(totalPages,currentPage);btns.forEach((p)=>{if(p==="…"){const dot=el("span","trending-ellipsis","…");pages.appendChild(dot);return;}
const b=el("button","trending-page-num",String(p));b.type="button";b.dataset.page=String(p);if(p===currentPage){b.classList.add("is-active");b.setAttribute("aria-current","page");}
b.setAttribute("aria-label",`Page ${p}`);pages.appendChild(b);});}else{footer.style.display="none";pages.innerHTML="";}
updateBoardMeta(fetchedAt,Object.assign({cached:usedCache},fetchStatus||{}));list.dataset.renderedKey=renderedKey();if(preview){list.classList.add("is-updating");return;}
finishLoadFeedback(fetchStatus,!!(list.querySelector(".trending-user-item")||list.querySelector(".trending-item")),fetchedAt);list.classList.remove("is-loading");list.setAttribute("aria-busy","false");if(window.MathJax&&typeof window.MathJax.typesetPromise==="function"){window.MathJax.typesetPromise([list]).catch(()=>{});}}
tabs.addEventListener("click",(e)=>{const btn=e.target&&e.target.closest(".trending-tab");if(!btn)return;cancelStats();state.period=btn.dataset.period;state.offset=0;setActiveTab();emitSortFilterUsed("filter",{value:state.period,period:state.period,controlKey:`trending-period:${state.period}`,triggerText:btn.textContent||state.period});updateMetaHead();load({forceFresh:isTrendingUserMetric(metric)});});tabs.addEventListener("keydown",(event)=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;const buttons=Array.from(tabs.querySelectorAll(".trending-tab"));const current=buttons.indexOf(event.target);if(current<0)return;event.preventDefault();const nextIndex=event.key==="Home"?0:event.key==="End"?buttons.length-1:(current+(event.key==="ArrowRight"?1:-1)+buttons.length)%buttons.length;buttons[nextIndex].focus();if(typeof buttons[nextIndex].scrollIntoView==="function")buttons[nextIndex].scrollIntoView({block:"nearest",inline:"nearest"});});prev.addEventListener("click",()=>{const limit=(boardPeriods.find((x)=>x.key===state.period)||PERIODS[1]).limit;state.offset=Math.max(0,state.offset-limit);load();});next.addEventListener("click",()=>{const limit=(boardPeriods.find((x)=>x.key===state.period)||PERIODS[1]).limit;state.offset=state.offset+limit;load();});pages.addEventListener("click",(e)=>{const btn=e.target&&e.target.closest(".trending-page-num");if(!btn)return;const p=Number(btn.dataset.page||"1");const limit=(boardPeriods.find((x)=>x.key===state.period)||PERIODS[1]).limit;state.offset=(p-1)*limit;load();});boardRefresh.addEventListener("click",()=>{rankingConnections=null;boardRefresh.classList.add("is-busy");Promise.resolve(load({forceFresh:true})).finally(()=>boardRefresh.classList.remove("is-busy"));});block.__mkTrendingReload=function reloadTrendingBlock(options){return load(Object.assign({},options||{}));};if(rivalsToggle){paintRivals=()=>{const signedIn=!!String(readTrendingLocalProfile().accountKey||"").trim();rivalsToggle.hidden=!signedIn||state.period==="honors";if(rivalsToggle.hidden)state.rivalsOnly=false;rivalsToggle.setAttribute("aria-pressed",String(state.rivalsOnly));rivalsToggle.classList.toggle("is-active",state.rivalsOnly);if(!state.rivalsOnly&&rivalsNote)rivalsNote.hidden=true;};block.__mkResetReader=()=>{state.rivalsOnly=false;state.offset=0;paintRivals();};rivalsToggle.addEventListener("click",()=>{if(state.period==="honors")return;state.rivalsOnly=!state.rivalsOnly;state.offset=0;paintRivals();load();});const onRivalsChanged=()=>{paintRivals();if(state.rivalsOnly)load();};window.addEventListener("mk-ranking-rivals-changed",onRivalsChanged);window.addEventListener("storage",event=>{if(event&&(event.key===RIVALS_KEY||event.key==null))onRivalsChanged();});}
block.__mkTrendingResetCache=function resetTrendingBlockCache(){++loadToken;stopLoadTicker();list.innerHTML="";list.dataset.renderedKey="";__allTimeValidPromise=null;periodCache.clear();honorsPageCache.clear();};setActiveTab();if(!deferInitialLoad)load();return block;}
function syncRankingsPageTitle(){try{const h1=document.querySelector("article.md-content__inner h1, .md-content h1, h1");if(h1&&String(h1.textContent||"").trim().toLowerCase()==="trending")h1.textContent="Rankings";ensureRankingsQuickShopButton(h1);if(document.title)document.title=document.title.replace(/^Trending\b/i,"Rankings");}catch(_){}}
function rankingsQuickShopIconSvg(){return'<svg class="mk-exact-clothes-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/><path d="M6 14.5c2.2 0 2.8-1.5 6-1.5s3.8 1.5 6 1.5"/><path d="M6 18c2.2 0 2.8-1.5 6-1.5s3.8 1.5 6 1.5"/></svg>';}
function openRankingsQuickShop(anchor){try{if(window.MkLocalActivity&&typeof window.MkLocalActivity.openQuickShop==="function"){window.MkLocalActivity.openQuickShop(anchor,{categories:["Ranking effects"],title:"Ranking effects"});}else{window.dispatchEvent(new CustomEvent("mk-open-quick-shop",{detail:{anchor,categories:["Ranking effects"],title:"Ranking effects"}}));}}catch(_){}}
function ensureRankingsQuickShopButton(h1){if(!h1)return;let btn=h1.querySelector(":scope > .mk-rankings-quick-shop-btn");if(!btn){btn=document.createElement("button");btn.type="button";btn.className="mk-quick-shop-h1-btn mk-rankings-quick-shop-btn";btn.setAttribute("aria-label","Ranking effects");btn.setAttribute("title","Ranking effects");btn.innerHTML=rankingsQuickShopIconSvg();btn.addEventListener("click",(ev)=>{try{ev.preventDefault();ev.stopPropagation();}catch(_){}
openRankingsQuickShop(btn);});h1.appendChild(btn);}
try{h1.classList.add("mk-h1-has-quick-shop");}catch(_){}}
function refreshMountedTrendingHost(host,reason){try{if(!host||host.dataset.mounted!=="1")return;const nowTs=Date.now();const last=Number(host.dataset.lastFreshRankingsReload||0)||0;if(nowTs-last<1200)return;host.dataset.lastFreshRankingsReload=String(nowTs);const active=host.querySelector(".trending-block.is-active");const targets=active?[active]:Array.from(host.querySelectorAll(".trending-block"));targets.forEach((block)=>{if(block&&typeof block.__mkTrendingReload==="function")block.__mkTrendingReload({forceFresh:true,reason:reason||"page-open"});});}catch(_){}}
function mount(){if(!isTrendingPage())return;ensureStylesOnce();syncRankingsPageTitle();document.body.classList.add("trending-page");const host=document.getElementById("trending-app");if(!host)return;if(host.dataset.mounted==="1"){refreshMountedTrendingHost(host,"page-open");return;}
host.dataset.mounted="1";const shell=el("div","trending-unified");const metricSwitch=el("div","trending-metric-switch");metricSwitch.setAttribute("role","tablist");metricSwitch.setAttribute("aria-label","Concept and user rankings");const metricRows=new Map();for(const kind of["concept","user"]){if(kind==="user"&&!accountFeatureEnabled())continue;const group=el("div","trending-metric-group");group.dataset.kind=kind;group.setAttribute("role","presentation");group.appendChild(el("p","trending-group-label",kind==="concept"?"Concepts":"Learners"));const row=el("div","trending-metric-row");row.setAttribute("role","presentation");group.appendChild(row);metricSwitch.appendChild(group);metricRows.set(kind,row);}
const wrap=el("div","trending-grid");const blocks=new Map();const initialMetric=readInitialTrendingMetric();visibleTrendingMetrics().forEach((cfg)=>{const btn=el("button","trending-metric-btn",cfg.title);btn.type="button";btn.dataset.metric=cfg.key;btn.setAttribute("role","tab");btn.setAttribute("aria-controls",`trending-panel-${cfg.key}`);metricRows.get(isTrendingUserMetric(cfg.key)?"user":"concept").appendChild(btn);const block=buildBlock({title:cfg.title,metric:cfg.key,deferInitialLoad:cfg.key!==initialMetric});block.id=`trending-panel-${cfg.key}`;block.setAttribute("role","tabpanel");block.setAttribute("aria-label",cfg.title);blocks.set(cfg.key,block);wrap.appendChild(block);});function activateMetric(metric,options){const key=normaliseTrendingMetric(metric);host.dataset.metric=key;metricSwitch.querySelectorAll(".trending-metric-btn").forEach((btn)=>{const active=btn.dataset.metric===key;btn.classList.toggle("is-active",active);btn.setAttribute("aria-selected",active?"true":"false");btn.tabIndex=active?0:-1;if(active){const group=btn.closest(".trending-metric-group");if(group&&group.clientWidth>0){const bounds=group.getBoundingClientRect();const buttonBounds=btn.getBoundingClientRect();if(buttonBounds.left<bounds.left)group.scrollLeft-=bounds.left-buttonBounds.left;else if(buttonBounds.right>bounds.right)group.scrollLeft+=buttonBounds.right-bounds.right;}}});blocks.forEach((block,blockKey)=>{const active=blockKey===key;if(!active)block.cancelStats?.();block.hidden=!active;block.classList.toggle("is-active",active);if(active&&blockKey==="eor_rating"&&!prizeTeaserCache)loadPrizeTeaser();if(active&&!(options&&options.skipReload)&&typeof block.__mkTrendingReload==="function"){window.setTimeout(()=>block.__mkTrendingReload({reason:"metric-activated"}),0);}});if(!(options&&options.skipUrl))writeTrendingMetricToUrl(key);}
metricSwitch.addEventListener("click",(ev)=>{const btn=ev.target&&ev.target.closest?ev.target.closest(".trending-metric-btn"):null;if(!btn)return;const metric=btn.dataset.metric||"views";activateMetric(metric);emitSortFilterUsed("sort",{value:metric,metric,controlKey:`trending-metric:${metric}`,triggerText:btn.textContent||metric});});metricSwitch.addEventListener("keydown",(ev)=>{if(!ev||!["ArrowLeft","ArrowRight","Home","End"].includes(ev.key))return;const buttons=Array.from(metricSwitch.querySelectorAll(".trending-metric-btn"));if(!buttons.length)return;const cur=Math.max(0,buttons.findIndex((btn)=>btn.classList.contains("is-active")));let next=cur;if(ev.key==="ArrowLeft")next=(cur-1+buttons.length)%buttons.length;else if(ev.key==="ArrowRight")next=(cur+1)%buttons.length;else if(ev.key==="Home")next=0;else if(ev.key==="End")next=buttons.length-1;ev.preventDefault();buttons[next].focus();const metric=buttons[next].dataset.metric||"views";activateMetric(metric);emitSortFilterUsed("sort",{value:metric,metric,controlKey:`trending-metric:${metric}`,triggerText:buttons[next].textContent||metric,eventName:`keyboard-${ev.key}`});});shell.appendChild(metricSwitch);shell.appendChild(wrap);host.innerHTML="";host.appendChild(shell);activateMetric(initialMetric,{skipUrl:true,skipReload:true});}
const boardReader=()=>String(readTrendingLocalProfile().accountKey||"").toLowerCase();let shownFor=boardReader();function readerChanged(){const reader=boardReader();if(reader===shownFor)return;shownFor=reader;rankingConnections=null;document.querySelector('dialog.mk-rstats[data-reader="1"]')?.close();document.querySelectorAll("#trending-app .trending-block").forEach(block=>{if(!isTrendingUserMetric(block.dataset.metric))return;block.cancelStats?.();block.__mkResetReader?.();block.__mkTrendingResetCache?.();if(block.classList.contains("is-active"))block.__mkTrendingReload?.({forceFresh:true,reason:"account-changed"});});}
["mk-account-workspace-changed","mk-account-login-change"].forEach(name=>window.addEventListener(name,readerChanged));window.addEventListener("storage",event=>{if(!event.key||event.key===TRENDING_PROFILE_KEY)readerChanged();});if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",mount);}else{mount();}
document.addEventListener("DOMContentSwitch",mount);window.addEventListener("pageshow",event=>{if(event.persisted)mount();},{passive:true});})();