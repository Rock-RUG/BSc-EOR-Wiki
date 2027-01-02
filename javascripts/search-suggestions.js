(function(){"use strict";function __mkFetchSearchIndex(url,init){const shared=window.__mkFetchJsonShared;if(typeof shared==="function")return shared(url,init);return fetch(url,init).then(function(r){return r&&r.ok?r.json():null;});}
if(window.__mkCustomSearchSuggestV11)return;window.__mkCustomSearchSuggestV11=true;window.__mkCustomSearchSuggestV10=true;window.__mkCustomSearchSuggestV9=true;window.__mkCustomSearchSuggestV8=true;window.__mkCustomSearchSuggestV7=true;window.__mkCustomSearchSuggestV6=true;window.__mkCustomSearchSuggestV5=true;window.__mkCustomSearchSuggestV4=true;const INPUT_SELECTOR='input[data-md-component="search-query"]';const MAX_RENDERED_ROWS=20;const ROW_CACHE_LIMIT=400;const FUZZY_SCOPE_KEY="mk-search-suggest-pages-v1";const EXCLUDED_BASES=new Set(["about","about-this-wiki","contributors","custom-random","find","home","index","random","search","tags","trending"]);const COURSE_MAP={i2da:"Introduction to Data Analytics",m1c:"Math I: Calculus",orm:"OR Modelling",m2la:"Math II: Linear Algebra",pt:"Probability Theory for EOR",prog:"Programming for EOR",fin:"Finance for EOR",m3a:"Math III: Analysis",micro:"Microeconomics for EOR",m4mc:"Math IV: Multivariate Calculus",pd:"Probability Distributions",sm1:"Statistical Modelling for EOR",macro:"Macroeconomics for EOR",m5ala:"Math V: Advanced Linear Algebra",si:"Statistical Inference",lms:"Linear Models in Statistics",m6co:"Math VI: Convexity and Optimization",sor:"Stochastic Operations Research",dor:"Discrete Operations Research",i2e:"Introduction to Econometrics",li:"Life Insurance",gt:"Game Theory",ri:"Risk Insurance",sm:"Stochastic Models"};const STATE={bound:false,docs:null,docsPromise:null,docsAwaited:false,renderTimer:0,renderSeq:0,typesetSeq:0,styleReady:false,searchIndexUrl:"",siteBasePath:"",activeInput:null,activeIndex:-1,activeQuery:"",rowCache:new Map(),lastRanked:null};function isHeaderSearchRoot(root){return!!(root&&root.closest&&root.closest('.md-header'));}
function isHeaderSearchInput(input){return!!(input&&input.matches&&input.matches(INPUT_SELECTOR)&&isHeaderSearchRoot(input.closest('.md-search')));}
function getHeaderSearchRoot(input){const i=input&&isHeaderSearchInput(input)?input:null;return(i&&i.closest('.md-search'))||document.querySelector('.md-header .md-search.md-search--active')||document.querySelector('.md-header .md-search')||null;}
function isMobileSearchLayout(){try{return!!(window.matchMedia&&window.matchMedia("(max-width: 900px), (pointer: coarse), (hover: none)").matches);}catch(_){return false;}}
function escapeHtml(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;").replace(/'/g,"&#039;");}
function escapeRegex(s){return String(s||"").replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
const HTML_ENTITIES={amp:"&",lt:"<",gt:">",quot:"\"",apos:"'",nbsp:String.fromCharCode(0xa0)};const htmlEntityCache=new Map();function decodeHtmlEntity(match,body){const key=String(body||"");const lower=key.toLowerCase();if(Object.prototype.hasOwnProperty.call(HTML_ENTITIES,key))return HTML_ENTITIES[key];if(lower.charAt(0)==="#"){const code=lower.charAt(1)==="x"?parseInt(lower.slice(2),16):parseInt(lower.slice(1),10);try{return Number.isFinite(code)&&code>0?String.fromCodePoint(code):match;}catch(_){return match;}}
if(htmlEntityCache.has(match))return htmlEntityCache.get(match);let out=match;try{const ta=document.createElement("textarea");ta.innerHTML=match;if(typeof ta.value==="string"&&ta.value)out=ta.value;}catch(_){}
htmlEntityCache.set(match,out);return out;}
function stripHtml(s){if(!s)return"";const text=String(s);if(!/[<&]/.test(text))return text;const plain=(text.includes("<!--")?text.replace(/<!--[\s\S]*?-->/g,""):text).replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|<\/?[A-Za-z][\w:-]*(?:\s[^<>]*?)?\s*\/?>/g,chunk=>chunk.charAt(0)==='<'?'':chunk);return plain.includes("&")?plain.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]*);/gi,decodeHtmlEntity):plain;}
function stripMarkdownLinkTargets(s){let out=String(s||"");if(!/\]\(|\.(?:md|html)/i.test(out))return out;out=out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g,"$1").replace(/\[([^\]]+)\]\(([^)\s]+(?:\.md|\.html)(?:#[^)]+)?)\)/gi,"$1").replace(/\((?:[^()\s]+\/)?[^()\s]+(?:\.md|\.html)(?:#[^)]+)?\)/gi," ");return out;}
function normaliseText(s){return String(s||"").replace(/\s{2,}|[^\S ]/g," ").trim();}
function normaliseForSearch(s){let text=String(s==null?"":s);if(/[^\x00-\x7f]/.test(text)){if(typeof window.__mkSymbolsToWords==="function")text=window.__mkSymbolsToWords(text);text=text.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
return text.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
function tokeniseQuery(q){return normaliseForSearch(q).split(" ").filter(Boolean);}
function isIgnoredSearchAnchor(anchorRaw){const anchor=String(anchorRaw||"").toLowerCase();if(!anchor)return false;return(anchor==="prerequisite"||anchor==="prerequisites"||anchor.startsWith("prerequisite-")||anchor.startsWith("prerequisites-")||anchor==="related"||anchor.startsWith("related-")||anchor==="related-content"||anchor.startsWith("related-content-")||anchor==="related-concept"||anchor==="related-concepts"||anchor.startsWith("related-concept-")||anchor.startsWith("related-concepts-"));}
function cleanSearchBodyText(raw){const s=normaliseText(stripMarkdownLinkTargets(stripHtml(raw)));if(!/last\s+(?:updated|modified)|alias|keywords:|symbols:|math\s+[ivx]+\s*:|course\s*·/i.test(s))return s;return s.replace(/(?:^|\s)(?:Aliases|Keywords|Symbols): .*$/," ").replace(/\bLast\s+(?:updated|modified)\s*:\s*\d{1,2}\s+[A-Za-z]+\s+\d{4}(?:\s+\d{1,2}:\d{2})?/gi," ").replace(/\bLast\s+(?:updated|modified)\s*:\s*[^\n|]+/gi," ").replace(/\bMath\s+[IVX]+\s*:\s*[^·|]+·\s*(?:Lecture|Week)\s*\d+\b/gi," ").replace(/\bCourse\s*·\s*(?:Lecture|Week)\b/gi," ").replace(/\s+/g," ").trim();}
function safePath(loc){return String(loc||"").split("#")[0].replace(/^\/+/,"");}
function siteBasePathFromIndexUrl(urlLike){try{const u=new URL(String(urlLike||""),window.location.href);const p=String(u.pathname||"");return p.replace(/(?:^|\/)search\/search_index\.json$/i,"/").replace(/(?:^|\/)search_index\.json$/i,"/").replace(/\/+/g,"/")||"/";}catch(_){return"/";}}
function getSiteBasePath(){if(STATE.siteBasePath)return STATE.siteBasePath;try{if(window.__md_scope&&window.__md_scope.pathname){const p=String(window.__md_scope.pathname||"").replace(/\/+/g,"/");if(p){STATE.siteBasePath=p.endsWith("/")?p:(p+"/");return STATE.siteBasePath;}}}catch(_){}
try{const baseHref=document.querySelector("base[href]")?.getAttribute("href")||"";if(baseHref){const u=new URL(baseHref,window.location.href);const p=String(u.pathname||"/").replace(/\/+/g,"/");STATE.siteBasePath=p.endsWith("/")?p:(p+"/");return STATE.siteBasePath;}}catch(_){}
STATE.siteBasePath="/";return STATE.siteBasePath;}
function toAbsoluteUrl(loc){const raw=String(loc||"").trim();if(!raw)return"";try{if(/^[a-z]+:\/\//i.test(raw))return new URL(raw).toString();}catch(_){}
try{const siteBase=getSiteBasePath();let path=raw.replace(/^\.\//,"");if(path.startsWith("/")){return new URL(path,window.location.origin).toString();}
const siteBaseTrim=siteBase.replace(/^\/|\/$/g,"");if(siteBaseTrim&&path.startsWith(siteBaseTrim+"/")){path=path.slice(siteBaseTrim.length+1);}
return new URL(path,window.location.origin+siteBase).toString();}catch(_){try{return new URL(raw,document.baseURI).toString();}catch(_){return raw;}}}
function fileBaseFromLocation(location){const loc=safePath(location);const file=(loc.split("/").pop()||"").replace(/\.html$/i,"");return file;}
function asStringList(x){if(!x)return[];if(Array.isArray(x))return x.map(String).filter(Boolean);if(typeof x==="string")return[x];return[];}
function getTagsFromDoc(d){const out=[];out.push(...asStringList(d&&d.tags));out.push(...asStringList(d&&d.tag));out.push(...asStringList(d&&d.meta&&d.meta.tags));out.push(...asStringList(d&&d.meta&&d.meta.tag));out.push(...asStringList(d&&d.meta&&d.meta["tags"]));return out.map((s)=>String(s).trim()).filter(Boolean);}
function splitAliasPieces(raw){const src=normaliseText(stripMarkdownLinkTargets(stripHtml(String(raw||"")))).replace(/\u00a0/g," ");if(!src)return[];const pieces=[];let depth=0;let piece="";for(const ch of src){if(/[([{]/.test(ch))depth+=1;else if(/[)\]}]/.test(ch))depth=Math.max(0,depth-1);if(!depth&&ch===","){pieces.push(piece);piece="";}else piece+=ch;}
pieces.push(piece);return pieces.map((s)=>s.trim()).filter(Boolean);}
const NAMES_END=/\b(?:aliases?|keywords?|symbols?|last\s+(?:updated|modified))\s*:/i;function extractAliasesFromText(raw){const htmlish=String(raw||"");if(!/alias/i.test(htmlish))return[];const withBreaks=htmlish.replace(/<br\s*\/?>/gi,"\n").replace(/<\/(?:p|div|li|tr|td|th|h[1-6])>/gi,"\n");const plain=stripMarkdownLinkTargets(stripHtml(withBreaks)).replace(/\u00a0/g," ");if(!plain)return[];const out=[];const re=/(?:^|\n|\|)\s*aliases?\s*:\s*([^\n]+)/ig;let m;while((m=re.exec(plain))){out.push(...splitAliasPieces(m[1].split(NAMES_END)[0]));}
return out;}
function getKeywordsFromDoc(d,label="keyword"){const raw=String((d&&d.text)||"");if(!raw.toLowerCase().includes(label))return[];const plain=stripHtml(raw).replace(/\u00a0/g," ");const out=[];const re=label==="symbol"?/\bsymbols\s*:\s*([^\n]+)/ig:/\bkeywords?\s*:\s*([^\n]+)/ig;let m;while((m=re.exec(plain)))out.push(...splitAliasPieces(m[1].split(NAMES_END)[0]));return out;}
function getAliasesFromDoc(d){const raw=[];raw.push(...asStringList(d&&d.aliases));raw.push(...asStringList(d&&d.alias));raw.push(...asStringList(d&&d.meta&&d.meta.aliases));raw.push(...asStringList(d&&d.meta&&d.meta.alias));raw.push(...asStringList(d&&d.meta&&d.meta["aliases"]));const out=[];for(const item of raw)out.push(...splitAliasPieces(item));out.push(...extractAliasesFromText(d&&d.text));const seen=new Set();const deduped=[];for(const item of out){const s=String(item||"").trim();if(!s)continue;const key=s.toLowerCase();if(seen.has(key))continue;seen.add(key);deduped.push(s);}
return deduped;}
function isIndexPage(loc){const path=safePath(loc);if(!path)return true;if(path.endsWith("/"))return true;const base=(path.split("/").pop()||"").toLowerCase();return base==="index.html"||base==="index.md";}
function isPracticePage(loc){return/^practice\//i.test(safePath(loc));}
function practicePagesLast(hits){const list=Array.isArray(hits)?hits:[];const practice=list.filter((hit)=>isPracticePage(hit&&hit.doc&&hit.doc.location));if(!practice.length)return list;return list.filter((hit)=>!isPracticePage(hit&&hit.doc&&hit.doc.location)).concat(practice);}
function isRandomPage(loc){const path=safePath(loc);if(!path)return false;const base=(path.split("/").pop()||"").toLowerCase().replace(/\.html$/i,"");return base==="random"||/^random-\d/.test(base);}
function isUtilityPage(loc){const base=fileBaseFromLocation(loc).toLowerCase();return EXCLUDED_BASES.has(base);}
function isConceptPageLocation(loc){const path=safePath(loc);if(!path||path.endsWith("/"))return false;const segs=path.split("/").filter(Boolean);if(segs.length<3)return false;if(isIndexPage(path))return false;if(isRandomPage(path))return false;if(isUtilityPage(path))return false;return true;}
const IRREGULAR=new Map(("matrices matrix, vertices vertex, indices index, axes axis, bases basis, hypotheses hypothesis, analyses analysis, "+"parentheses parenthesis, formulae formula, criteria criterion, equilibria equilibrium, maxima maximum, minima minimum, optima optimum, "+"extrema extremum, suprema supremum, infima infimum, tableaus tableau, tableaux tableau").split(", ").map((pair)=>pair.split(" ")));const IRREGULAR_PLURAL=new Map(Array.from(IRREGULAR,([many,one])=>[one,many]));function stripPluralS(tok){tok=String(tok||"");if(tok.length<=3)return tok;if(IRREGULAR.has(tok))return IRREGULAR.get(tok);if(!tok.endsWith("s"))return tok;if(/[^aeiou]ies$/.test(tok)&&tok.length>4&&tok!=="series")return tok.slice(0,-3)+"y";if(/(?:ss|x|ch|sh)es$/.test(tok))return tok.slice(0,-2);if(tok.endsWith("ss")||tok.endsWith("us")||tok.endsWith("is")||tok.endsWith("as"))return tok;return tok.slice(0,-1);}
function pluralS(tok){tok=String(tok||"");if(tok.length<=2)return"";if(IRREGULAR_PLURAL.has(tok))return IRREGULAR_PLURAL.get(tok);if(tok.endsWith("s"))return"";if(/[^aeiou]y$/.test(tok))return tok.slice(0,-1)+"ies";return tok+"s";}
const wordForms=(word)=>Array.from(new Set([String(word||""),stripPluralS(word),pluralS(word)])).filter(Boolean);function titleHitRatio(qToks,titleChars){const t=String(titleChars||"");if(!t)return 0;const toks=Array.isArray(qToks)?qToks:[];if(!toks.length)return 0;let marks=null;for(const raw of toks){const vars=Array.isArray(raw)?raw:wordForms(raw);for(const v of vars){let idx=t.indexOf(v);if(idx!==-1&&!marks)marks=new Uint8Array(t.length);while(idx!==-1){const end=Math.min(t.length,idx+v.length);for(let i=idx;i<end;i+=1)marks[i]=1;idx=t.indexOf(v,idx+1);}}}
if(!marks)return 0;let matched=0;for(let i=0;i<marks.length;i+=1)matched+=marks[i];return matched/Math.max(1,t.length);}
function latexMathToPlain(raw){let s=String(raw||"");if(!/[\\$&{}_^]/.test(s))return normaliseText(s.replace(/[-–—]+/g," - "));s=s.replace(/\\\\(?:\s*\[[^\]]*\])?/g," ").replace(/\\[,;:!> ]/g," ").replace(/\\([{}|])/g," $1 ").replace(/&/g," ").replace(/\\begin\{[^}]+\}/g," ").replace(/\\end\{[^}]+\}/g," ").replace(/\\text\{([^}]*)\}/g," $1 ").replace(/\\mathrm\{([^}]*)\}/g," $1 ").replace(/\\(?:mathbb|mathcal|mathbf|boldsymbol|mathit|mathsf)\{([^}]*)\}/g,"$1").replace(/\\operatorname\{([^}]*)\}/g," $1 ").replace(/\\left|\\right/g," ").replace(/\\[()\[\]]/g," ").replace(/\$\$([\s\S]*?)\$\$/g," $1 ").replace(/\$([^$]+)\$/g," $1 ").replace(/\\(?:displaystyle|textstyle|scriptstyle|scriptscriptstyle)\b/g," ").replace(/\\(?:qquad|quad|enspace|thinspace|medspace|thickspace)\b/g," ").replace(/\\([a-zA-Z]+)/g," $1 ").replace(/[{}_^]/g," ").replace(/[-–—]+/g," - ").replace(/\s+/g," ").trim();return s;}
function buildAliasVariants(raw){const out=new Set();const addNorm=(s)=>{const n=normaliseForSearch(s);if(!n)return;out.add(n);out.add(n.replace(/ /g,""));out.add(n.replace(/ /g,"-"));};const src=String(raw||"");if(!src)return[];addNorm(src);for(const other of[stripHtml(src),latexMathToPlain(src)])if(other!==src)addNorm(other);const re=/\\\((.*?)\\\)|\\\[(.*?)\\\]|\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g;let m;while((m=re.exec(src))){const piece=m[1]||m[2]||m[3]||m[4]||"";if(piece)addNorm(latexMathToPlain(piece));}
return Array.from(out);}
function normalisePeriodType(raw){const t=String(raw||"").trim().toLowerCase();if(t==="week"||t==="weeks"||t==="wk"||t==="w")return"week";if(t==="lecture"||t==="lectures"||t==="lect"||t==="lec"||t==="l")return"lecture";return"";}
function courseCodeFromLocation(loc){const yc=yearCourseFromLocation(loc);const folder=String((yc&&yc.course)||"").toLowerCase();if(!folder)return"";const codes=Object.keys(COURSE_MAP).sort((a,b)=>b.length-a.length);for(const code of codes){const re=new RegExp(`(^|[-_\\s])${escapeRegex(code)}($|[-_\\s])`,"i");if(re.test(folder))return code;}
return"";}
function courseCodeFromTagsOrLocation(tags,loc){const list=Array.isArray(tags)?tags:(tags&&typeof tags.forEach==="function")?Array.from(tags):[];for(const raw of list){const t=String(raw||"").trim().toLowerCase();if(COURSE_MAP[t])return t;}
const codes=Object.keys(COURSE_MAP).sort((a,b)=>b.length-a.length);for(const raw of list){const t=String(raw||"").trim().toLowerCase();for(const code of codes){const re=new RegExp(`(^|[-_\\s])${escapeRegex(code)}($|[-_\\s])`,"i");if(re.test(t))return code;}}
return courseCodeFromLocation(loc);}
function teachingPeriodInfoFromTags(tagSetOrArr,loc){const tags=Array.isArray(tagSetOrArr)?tagSetOrArr:(tagSetOrArr&&typeof tagSetOrArr.forEach==="function")?Array.from(tagSetOrArr):[];const fullRe=/^([a-z0-9]+)[-_\s]?(lecture|lectures|lect|lec|l|week|weeks|wk|w)[-_\s]?0*(\d+)$/i;for(const raw of tags){const t=String(raw||"").trim().toLowerCase();const m=t.match(fullRe);if(!m)continue;const courseCode=m[1];const periodType=normalisePeriodType(m[2]);const periodNum=parseInt(m[3],10);const courseName=COURSE_MAP[courseCode];if(!courseName||!periodType||!(periodNum>0))continue;const label=periodType==="week"?"Week":"Lecture";return{courseCode,courseName,periodType,periodNum,periodLabel:label};}
const shortRe=/^(lecture|lectures|lect|lec|l|week|weeks|wk|w)[-_\s]?0*(\d+)$/i;const courseCode=courseCodeFromTagsOrLocation(tags,loc);const courseName=COURSE_MAP[courseCode]||"";if(!courseName)return null;for(const raw of tags){const t=String(raw||"").trim().toLowerCase();const m=t.match(shortRe);if(!m)continue;const periodType=normalisePeriodType(m[1]);const periodNum=parseInt(m[2],10);if(!periodType||!(periodNum>0))continue;const label=periodType==="week"?"Week":"Lecture";return{courseCode,courseName,periodType,periodNum,periodLabel:label};}
return null;}
function yearCourseFromLocation(loc){const s=String(loc||"").replace(/^\/+/,"");const segs=s.split("/").filter(Boolean);return{year:segs[0]||"",course:segs[1]||""};}
function yearOrderFromFolder(yearFolder){const m=String(yearFolder||"").match(/year-(\d+)/i);return m?parseInt(m[1],10):Number.MAX_SAFE_INTEGER;}
function yearPriorFromLocation(loc){const y=yearOrderFromFolder(yearCourseFromLocation(loc).year);return y===1?400:y===2?150:0;}
function courseOrderFromFolder(folder){const m=String(folder||"").match(/^(\d+)([a-z])-/i);if(!m)return Number.MAX_SAFE_INTEGER;const num=parseInt(m[1],10);const letter=(m[2]||"z").toLowerCase();const letterIndex=Math.max(0,letter.charCodeAt(0)-97);return num*100+letterIndex;}
const COURSES=new Map();const UNWRITTEN=new Set();function noteCourseHome(loc,d){const title=!String(d.location).includes("#")&&d.title;if(title)COURSES.set(loc,title);if(title&&/Not written yet\./.test(d.text))UNWRITTEN.add(loc);for(const name of getAliasesFromDoc(d).concat(title||[]))COURSES.set(normaliseForSearch(name),loc);}
let placesReady=null,retryPlaces=null;const loadPlaces=()=>placesReady||(placesReady=Promise.resolve(window.MkStartupPrefs&&window.MkStartupPrefs.ensureScript?window.MkStartupPrefs.ensureScript("site-places.js"):false).then(()=>{if(!window.MkSitePlaces)placesReady=null;},()=>{placesReady=null;}));async function withPlaces(rawQuery,ranked,refresh){let timer=0;await Promise.race([loadPlaces(),new Promise((resolve)=>{timer=window.setTimeout(resolve,1500);})]);window.clearTimeout(timer);if(!window.MkSitePlaces&&placesReady&&refresh){if(!retryPlaces)placesReady.then(()=>{const retry=retryPlaces;retryPlaces=null;if(window.MkSitePlaces)retry?.();});retryPlaces=()=>{if(window.MkSitePlaces.find(rawQuery,!ranked.hits.length).length)refresh();};}
const found=window.MkSitePlaces?window.MkSitePlaces.find(rawQuery,!ranked.hits.length):[];if(!found.length)return{...ranked,places:[]};const word=normaliseForSearch(rawQuery);const named=ranked.hits.some(hit=>normaliseForSearch([hit.doc.title].concat(getAliasesFromDoc(hit.doc)).join(" | ")).includes(word));const only=found[0].exact&&(ranked.guess||!named);return only?{...ranked,hits:[],noticeHtml:"",uncovered:null,places:found,only}:{...ranked,places:found};}
function placeRowHtml(place){return`<a class="mk-search-suggest__item mk-search-suggest__item--place" href="${escapeHtml(place.href)}" role="option" aria-selected="false">
          <div class="mk-search-suggest__head">
            <div class="mk-search-suggest__title">${window.MkSitePlaces.icon(place.icon)}<span>${escapeHtml(place.title)}</span></div>
          </div>
          <div class="mk-search-suggest__detail">${escapeHtml(place.note)}</div>
        </a>`;}
function followSuggestion(input,href){if(!href.startsWith("#mk-place=")){window.location.assign(href);return;}
if(input)input.value="";closeSearchUi(input);window.setTimeout(()=>window.MkSitePlaces.open(href),0);}
const COURSE_FILLER=/^(?:\d|an?|and|bsc|courses?|eor|exams?|for|in|notes|of|the|to)$/;const COURSE_COMMON=/^(?:advanced|discrete|dynamic|introduction|linear|methods?|models?|multivariate|study|theory)$/;function coursesNamed(rawQuery,loose){const words=tokeniseQuery(rawQuery).filter((word)=>!COURSE_FILLER.test(word)).map((word)=>/^math(?:s|ematics)$/.test(word)?"math":word.replace(/isation$/,"ization"));if(!words.length||(!loose&&words.every((word)=>COURSE_COMMON.test(word))))return[];const same=(word,name)=>{const stem=word.length>4?word.replace(/s$/,""):word;return(name.startsWith(stem)&&((loose&&stem.length>2)||/^(?:s|al|ity)?$/.test(name.slice(stem.length))))||(word.length>6&&name.endsWith(word));};return Array.from(COURSES.keys()).filter((loc)=>{if(!/^Year-/.test(loc))return false;const names=tokeniseQuery(COURSES.get(loc).replace(/\bOR\b/,"OR Operations Research"));return words.every((word)=>names.some((name)=>same(word,name)));});}
function coursesFor(rawQuery,part,loose){const exact=COURSES.get(normaliseForSearch(rawQuery));return(exact?[exact]:part?coursesNamed(rawQuery,loose):[]).map((loc)=>({title:COURSES.get(loc),href:toAbsoluteUrl(loc),year:loc.slice(5,6),written:!UNWRITTEN.has(loc)}));}
function courseNoticeHtml(found){const link=(c)=>`<a class="mk-search-suggest__notice-query mk-search-suggest__notice-query--accent" href="${escapeHtml(c.href)}">${escapeHtml(found.length > 3 ? c.title.split(":")[0] : c.title)}</a>`;const line=(label,some)=>some.length?`<div class="mk-search-suggest__notice">${label}: ${some.map(link).join(" · ")}</div>`:"";const written=(found||[]).filter((c)=>c.written);return line(written.length>1?"Courses":"Course",written)+line("Notes still being written",(found||[]).filter((c)=>!c.written));}
function*aggregateDocsToPagesSteps(docs){const pageMap=new Map();const tagVariants=new Map();let seen=0;for(const d of docs||[]){if((++seen&63)===0)yield;const locFull=String((d&&d.location)||"");if(!locFull)continue;const pageLoc=safePath(locFull);if(!pageLoc)continue;if(/^Year-\d+\/[^/]+\/(?:index\.html)?$/i.test(pageLoc))noteCourseHome(pageLoc,d);let entry=pageMap.get(pageLoc);if(!entry){if(!isConceptPageLocation(pageLoc))continue;entry={location:pageLoc,title:"",text:"",tags:new Set(),aliases:new Set(),rawAliases:new Set(),keywords:new Set(),symbols:new Set()};pageMap.set(pageLoc,entry);}
const isPageLevel=!String(locFull).includes("#");if(isPageLevel&&d.title)entry.title=String(d.title);else if(!entry.title&&d.title)entry.title=String(d.title);for(const tg of getTagsFromDoc(d)){if(entry.tags.has(tg))continue;entry.tags.add(tg);if(!tagVariants.has(tg))tagVariants.set(tg,buildAliasVariants(tg));for(const v of tagVariants.get(tg))entry.aliases.add(v);}
for(const al of getAliasesFromDoc(d)){const rawAlias=String(al||"").trim();if(entry.rawAliases.has(rawAlias))continue;if(rawAlias)entry.rawAliases.add(rawAlias);entry.aliases.add(al);for(const v of buildAliasVariants(al))entry.aliases.add(v);}
for(const kw of getKeywordsFromDoc(d))if(kw)entry.keywords.add(kw);for(const words of getKeywordsFromDoc(d,"symbol"))if(words)entry.symbols.add(words);const anchor=locFull.includes("#")?(locFull.split("#")[1]||"").toLowerCase():"";if(!isIgnoredSearchAnchor(anchor)&&d.text){const cleaned=cleanSearchBodyText(d.text);if(cleaned)entry.text+=" "+cleaned;}}
const out=[];for(const e of pageMap.values()){if(!e.title){const file=e.location.split("/").pop()||"Untitled";e.title=file.replace(/\.html$/i,"").replace(/-/g," ");}
for(const v of buildAliasVariants(e.title))e.aliases.add(v);out.push({location:e.location,title:e.title,text:e.text,tags:Array.from(e.tags),aliases:Array.from(e.aliases),rawAliases:Array.from(e.rawAliases||[]),keywords:Array.from(e.keywords||[]),symbols:Array.from(e.symbols||[])});if((out.length&63)===0)yield;}
return out;}
function runAtOnce(steps){for(;;){const step=steps.next();if(step.done)return step.value;}}
function aggregateDocsToPages(docs){return runAtOnce(aggregateDocsToPagesSteps(docs));}
function*preparePagesSteps(docs){let pages=yield*aggregateDocsToPagesSteps(docs);if(!pages.length)pages=fallbackDocsFromMaterialDom();if(typeof scoreDocKeyword.prepare==="function"){for(const page of pages){scoreDocKeyword.prepare(page);placeOf(page);yield;}}
const nl=getNlCore();if(nl&&nl.nameSteps)yield*nl.nameSteps(pages);return pages;}
function inSlices(steps){const core=window.__mkFuzzyCore;const runSliced=core&&core._internals&&core._internals.runSliced;return typeof runSliced==="function"?runSliced(steps,8,()=>!STATE.docsAwaited):runAtOnce(steps);}
async function lookupReadyFor(pages){const lookup=await getMultilingualLookup();if(lookup&&typeof lookup.prepareSteps==="function")await inSlices(lookup.prepareSteps(pages));return lookup;}
function createScoreFn(){const SCORE_FN_VERSION="alias-max-v8-keyword";if(window.__mkScoreDocKeyword&&typeof window.__mkScoreDocKeyword==="function"&&window.__mkScoreDocKeyword.__version===SCORE_FN_VERSION){return window.__mkScoreDocKeyword;}
const cache=new WeakMap();const ALIAS_ONLY_COVERAGE=0.6,CODE_COVERAGE=0.4;function tokenVariants(t){const base=String(t||"");const vars=new Set();if(base)vars.add(base);const sing=stripPluralS(base);if(sing)vars.add(sing);const p=pluralS(sing||base);if(p)vars.add(p);return Array.from(vars).filter(Boolean);}
const atWordStart=(v,vars)=>/^[a-z]+$/.test(v)&&(v.length<=3||(v.length===4&&v.endsWith("s")&&vars.includes(v.slice(0,3))));function includesAny(src,vars){if(!src)return false;for(const v of vars){if(v&&(atWordStart(v,vars)?src.startsWith(v)||src.includes(" "+v):src.includes(v)))return true;}
return false;}
function pageHolds(n,vars){for(const v of vars){const start=atWordStart(v,vars),piece=start?" "+v:v;if(!v||n.lacks.some((part)=>piece.includes(part)))continue;if(n.hay.includes(piece)||(start&&n.hay.startsWith(v)))return true;if(n.lacks.unshift(piece)>6)n.lacks.pop();}
return false;}
const fieldWords=new Map();function wordsOf(f){let hit=fieldWords.get(f);if(!hit){const toks=f.split(" ").filter(Boolean);hit={toks,sing:toks.map(stripPluralS),chars:toks.join("")};hit.one=hit.sing.join(" ");fieldWords.set(f,hit);}
return hit;}
let asked={query:null};function readQuery(query){if(asked.query!==query){const norm=normaliseForSearch(query);const toks=norm?norm.split(" ").filter(Boolean):[];asked={id:(asked.id||0)+1,query,norm,toks,forms:toks.map(wordForms),vars:toks.map(tokenVariants),sing:toks.map(stripPluralS),stats:new Map()};asked.one=asked.sing.join(" ");const nl=window.__mkNlQuery;asked.nl=nl;asked.form=nl&&typeof nl.formScore==="function"&&toks.length>1?nl.nameForm(query):null;}
return asked;}
function fieldStats(q,fieldNorm){let hit=q.stats.get(fieldNorm);if(!hit){hit=readFieldStats(q,fieldNorm);q.stats.set(fieldNorm,hit);}
return hit;}
function readFieldStats(q,fieldNorm){const out={ratio:0,cov:0,exact:false,prefix:false,strong:0,weak:0,mid:0,lenTokens:0,};const f=String(fieldNorm||"");if(!q.norm||!f)return out;const field=wordsOf(f),fToks=field.toks;out.lenTokens=fToks.length;for(let i=0;i<q.toks.length;i+=1){const t=q.toks[i],ts=q.sing[i];if(fToks.includes(t)||field.sing.includes(ts)){out.strong+=1;continue;}
if(ts.length>=2){for(const ft of fToks){if(ft.startsWith(t)||ft.startsWith(ts)){out.weak+=1;break;}
if(ft.includes(t)||ft.includes(ts)){out.mid+=1;break;}}}}
out.ratio=titleHitRatio(q.forms,field.chars)||0;out.cov=out.ratio;out.exact=f===q.norm||field.one===q.one;if(`${f} `.startsWith(q.norm+" ")||`${field.one} `.startsWith(q.one+" "))out.prefix=true;else if(f.startsWith(q.norm))out.begun=true;return out;}
function normDoc(doc){if(!doc||typeof doc!=="object"){return{hay:"",lacks:[],title:"",tags:"",aliases:"",loc:"",file:"",text:"",titleFieldNorm:"",tagItemsNorm:[],aliasItemsNorm:[],keywordItemsNorm:[],};}
const cached=cache.get(doc);if(cached)return cached;const loc=String(doc.location||"");const fileBase=fileBaseFromLocation(loc);const title=String(doc.title||"");const text=String(doc.text||"");const rawTags=Array.isArray(doc.tags)?doc.tags:asStringList(doc.tags);const rawAliases=Array.isArray(doc.rawAliases)?doc.rawAliases:(Array.isArray(doc.aliases)?doc.aliases:asStringList(doc.aliases));const aliasHayList=Array.isArray(doc.aliases)?doc.aliases:rawAliases;const titleNorm=normaliseForSearch(title);const tagsNorm=rawTags.map((x)=>normaliseForSearch(x)).filter(Boolean);const aliasNorm=rawAliases.map((x)=>normaliseForSearch(x)).filter(Boolean);const isCode=(x)=>/\(\)\s*$|[[\]$%&|<>=!~]/.test(x);const out={title:titleNorm,tags:normaliseForSearch(rawTags.join(" ")),aliases:normaliseForSearch(aliasHayList.join(" ")),loc:normaliseForSearch(loc),file:normaliseForSearch(fileBase),text:normaliseForSearch([text].concat(doc.keywords||[],doc.symbols||[]).join(" ")),hay:"",lacks:[],titleFieldNorm:titleNorm,tagItemsNorm:tagsNorm,aliasItemsNorm:aliasNorm,code:new Set(rawAliases.filter(isCode).map((x)=>normaliseForSearch(x))),plain:new Set(rawAliases.filter((x)=>!isCode(x)).map((x)=>normaliseForSearch(x))),keywordItemsNorm:(Array.isArray(doc.keywords)?doc.keywords:[]).map((x)=>normaliseForSearch(x)).filter(Boolean),yearPrior:yearPriorFromLocation(loc),};out.hay=[out.file,out.title,out.tags,out.aliases,out.text,out.loc].filter(Boolean).join(" ");cache.set(doc,out);return out;}
function fieldScore(st,kind,qCount,titleHasAll){let cov=Number(st.ratio||st.cov||0);if(!(cov>0))return 0;const matched=(Number(st.strong)||0)+(Number(st.weak)||0)+0.5*(Number(st.mid)||0);cov*=Math.min(1,matched/Math.max(1,qCount));if(kind==="code"||kind==="command")cov*=CODE_COVERAGE;else if(kind!=="title"&&!titleHasAll)cov*=ALIAS_ONLY_COVERAGE;let score=Math.round(cov*10000);if(st.exact&&kind!=="code")score+=2500;if(st.prefix||st.begun)score+=kind==="title"?1600:(kind==="alias"?1000:700);if(st.prefix)score+=kind==="title"?600:200;score+=(Number(st.strong)||0)*120;score+=(Number(st.weak)||0)*40;score+=(Number(st.mid)||0)*20;score+=Math.max(0,12-Math.min(12,Number(st.lenTokens)||0));return score;}
function bestFieldScore(q,n,qCount){const titleStats=fieldStats(q,n.titleFieldNorm||"");const titleHasAll=(Number(titleStats.strong)||0)+(Number(titleStats.weak)||0)>=qCount;let best=fieldScore(titleStats,"title",qCount,true),share=titleStats.ratio;const rate=(item,kind)=>{const st=fieldStats(q,item);if(st.ratio>share)share=st.ratio;best=Math.max(best,fieldScore(st,kind,qCount,titleHasAll));};for(const item of(n.tagItemsNorm||[]))rate(item,"tag");for(const item of(n.aliasItemsNorm||[]))rate(item,n.code&&n.code.has(item)?(n.plain.has(item)?"command":"code"):"alias");n.share=share;n.shareOf=q.id;return best;}
function scoreDocKeyword(query,doc){const q=readQuery(query);if(!q.toks.length)return 0;const n=normDoc(doc);const form=q.form?q.nl.formScore(doc,q.form):0;const formScore=form&&form+(Number(n.yearPrior)||0);for(const vars of q.vars)if(!pageHolds(n,vars))return formScore;let score=bestFieldScore(q,n,q.toks.length);const words=n.keywordItemsNorm||[];const typed=words.some((k)=>k===q.norm||wordsOf(k).one===q.one);n.listedFor=typed?q.id:0;const listed=typed?4500:words.some((k)=>k.startsWith(q.norm)&&k.split(" ").length===q.toks.length)?2500:0;if(listed)score=Math.max(score,0)+listed;if(score>0)score+=Number(n.yearPrior)||0;for(const vars of q.vars){if(includesAny(n.loc,vars)||includesAny(n.file,vars))score+=120;if(includesAny(n.text,vars))score+=80;}
return formScore>score?formScore+Math.round(score/10):score;}
scoreDocKeyword.coverage=(query,doc)=>{try{const n=normDoc(doc),q=readQuery(query);if(n.shareOf!==q.id)bestFieldScore(q,n,q.toks.length);return n.share;}catch(_){return 0;}};scoreDocKeyword.keywordPage=(query,hits)=>{const q=readQuery(query),first=hits[0]&&normDoc(hits[0].doc);if(q.toks.length<2||!first)return null;const own=hits.filter((hit)=>normDoc(hit.doc).listedFor===q.id);const starts=(name)=>{const st=fieldStats(q,name);return st.exact||st.prefix||`${q.norm} `.startsWith(name+" ");};const inR=(hit)=>/Programming/.test(String(hit.doc.location||""));return own.length===1&&own[0]!==hits[0]&&(!inR(own[0])||inR(hits[0]))&&![first.titleFieldNorm,...first.aliasItemsNorm].some((name)=>name&&starts(name))?own[0]:null;};scoreDocKeyword.prepare=(doc)=>{const n=normDoc(doc);for(const names of[[n.titleFieldNorm],n.tagItemsNorm,n.aliasItemsNorm,n.keywordItemsNorm])names.forEach(wordsOf);};scoreDocKeyword.placeOfLetter=(letter,doc)=>{const n=normDoc(doc),holds=(text)=>text===letter||text.includes(" "+letter+" ")||text.startsWith(letter+" ")||text.endsWith(" "+letter);return holds(n.title)?"title":holds(n.aliases)||holds(n.tags)||n.aliasItemsNorm.some(holds)?"name":holds(n.text)?"text":"";};scoreDocKeyword.__version=SCORE_FN_VERSION;window.__mkScoreDocKeyword=scoreDocKeyword;return scoreDocKeyword;}
const scoreDocKeyword=createScoreFn();function createSingleCharacterScorer(query){const raw=String(query||"").trim().normalize("NFC");const variants={"ϵ":"ε","ϑ":"θ","µ":"μ","ς":"σ","ϕ":"φ"};const q=variants[raw]||raw;if(Array.from(q).length!==1||!/[\p{L}\p{N}\p{Sm}]/u.test(q))return null;const literal=/^[a-z0-9]$/i.test(q)?new RegExp("(^|[^\\p{L}\\p{N}])"+escapeRegex(q)+"(?=$|[^\\p{L}\\p{N}])","iu"):new RegExp([q].concat(Object.keys(variants).filter(key=>variants[key]===q)).map(escapeRegex).join("|"),"u");const commands={"α":"alpha","β":"beta","γ":"gamma","δ":"delta","ε":"epsilon|varepsilon","ζ":"zeta","η":"eta","θ":"theta|vartheta","ι":"iota","κ":"kappa","λ":"lambda","μ":"mu","ν":"nu","ξ":"xi","π":"pi|varpi","ρ":"rho|varrho","σ":"sigma|varsigma","τ":"tau","υ":"upsilon","φ":"phi|varphi","χ":"chi","ψ":"psi","ω":"omega","Γ":"Gamma","Δ":"Delta","Θ":"Theta","Λ":"Lambda","Ξ":"Xi","Π":"Pi","Σ":"Sigma","Υ":"Upsilon","Φ":"Phi","Ψ":"Psi","Ω":"Omega","√":"sqrt","∀":"forall","∃":"exists","∞":"infty","∑":"sum","∏":"prod","∫":"int|iint|iiint|oint","∂":"partial","∇":"nabla","∈":"in","∉":"notin","∅":"emptyset|varnothing","≤":"le|leq","≥":"ge|geq","≠":"ne|neq","≈":"approx","±":"pm","×":"times","·":"cdot","∪":"cup","∩":"cap","⊂":"subset","⊆":"subseteq","√":"sqrt","∀":"forall","∃":"exists","→":"to|rightarrow","⇒":"Rightarrow|implies","⇔":"Leftrightarrow|iff"};const command=commands[q]?new RegExp("\\\\(?:"+commands[q]+")(?![A-Za-z])"):null;const blackboard={"ℝ":"R","ℕ":"N","ℤ":"Z","ℚ":"Q","ℂ":"C"};const blackboardCommand=blackboard[q]?new RegExp("\\\\mathbb\\s*(?:\\{\\s*"+blackboard[q]+"\\s*\\}|"+blackboard[q]+"(?![A-Za-z]))"):null;const matches=value=>{const text=String(value||"").normalize("NFC");return literal.test(text)||!!(command&&command.test(text))||!!(blackboardCommand&&blackboardCommand.test(text));};const letter=/^[a-z0-9]$/i.test(q)&&q.toLowerCase();return doc=>{if(!doc)return 0;const place=letter?scoreDocKeyword.placeOfLetter(letter,doc):"";if(letter?place==="title":matches(doc.title))return 1000;if((doc.rawAliases||[]).some(name=>String(name).trim().toLowerCase()===q.toLowerCase()))return 900;if(letter?place==="name":[].concat(doc.rawAliases||[],doc.aliases||[],doc.tags||[]).some(matches))return 700;return(letter?place:matches(doc.text))?80:0;};}
const placeCache=new WeakMap();function placeOf(doc){let place=doc&&placeCache.get(doc);if(place)return place;const loc=doc&&doc.location;const folders=yearCourseFromLocation(loc);const period=teachingPeriodInfoFromTags(doc&&doc.tags,loc);place={practice:isPracticePage(loc)?1:0,year:yearOrderFromFolder(folders.year),course:courseOrderFromFolder(folders.course),period:period?period.periodNum:0,periodType:period?period.periodType:"",title:String(doc&&doc.title||""),location:String(loc||"")};if(doc)placeCache.set(doc,place);return place;}
const byName=new Intl.Collator(undefined,{sensitivity:"base"});class Hit{constructor(doc,score,query,i){this.doc=doc;this.score=score;this.query=query;this.__i=i;this.share=-1;this.place=placeOf(doc);}
get cov(){if(this.share<0)this.share=scoreDocKeyword.coverage?scoreDocKeyword.coverage(this.query,this.doc):0;return this.share;}}
function getSortedHits(query,docs){const out=[];let i=0;const singleCharacterScore=createSingleCharacterScorer(query);for(const doc of docs||[]){const score=singleCharacterScore?singleCharacterScore(doc):scoreDocKeyword(query,doc);if(!(score>0))continue;const hit=new Hit(doc,score,query,i+=1);if(score===80&&singleCharacterScore)hit.share=0;out.push(hit);}
out.sort((a,b)=>{const pa=a.place;const pb=b.place;return(pa.practice-pb.practice)||(b.score-a.score)||(b.cov-a.cov)||(pa.year-pb.year)||(pa.course-pb.course)||(pa.period-pb.period)||byName.compare(pa.periodType,pb.periodType)||byName.compare(pa.title,pb.title)||byName.compare(pa.location,pb.location)||(a.__i||0)-(b.__i||0);});const own=singleCharacterScore||!scoreDocKeyword.keywordPage?null:scoreDocKeyword.keywordPage(query,out);if(own){out.splice(out.indexOf(own),1);own.score=Math.max(own.score,out[0].score);out.unshift(own);}
return out;}
function getSearchIndexCandidates(){try{const asset=document.querySelector('script[src*="/javascripts/search-suggestions.js"], script[src*="javascripts/search-suggestions.js"]')||document.querySelector('link[href*="/stylesheets/main."], link[href*="stylesheets/main."]');const raw=asset&&(asset.getAttribute("src")||asset.getAttribute("href"));if(raw){const url=new URL(raw,document.baseURI);const marker=url.pathname.includes("/javascripts/")?"/javascripts/":"/stylesheets/";const index=url.pathname.lastIndexOf(marker);if(index>=0){url.pathname=url.pathname.slice(0,index+1);url.search="";url.hash="";return[new URL("search/search_index.json",url).toString()];}}}catch(_){}
try{const root=window.__md_scope&&window.__md_scope.pathname?new URL(String(window.__md_scope.pathname),window.location.origin):new URL("/",window.location.origin);return[new URL("search/search_index.json",root).toString()];}catch(_){return[new URL("/search/search_index.json",window.location.origin).toString()];}}
let multilingualLookupPromise=null;async function getMultilingualLookup(){const core=window.MkMultilingualSearch;if(!core||typeof core.compile!=='function')return null;if(!multilingualLookupPromise){multilingualLookupPromise=(async()=>{const indexUrl=getSearchIndexCandidates()[0];try{const data=await __mkFetchSearchIndex(new URL('../assets/concept-search-translations.json',indexUrl).toString(),{cache:'no-cache'});if(!data||!Array.isArray(data.concepts))throw new Error('Concept name dictionary unavailable');return core.compile(data||{});}catch(_){multilingualLookupPromise=null;return core.compile({});}})();}
return multilingualLookupPromise;}
async function loadIndex(){const candidates=getSearchIndexCandidates();for(const u of candidates){try{const request=__mkFetchSearchIndex(u,{cache:"no-cache"});const j=await request;if(j&&Array.isArray(j.docs)&&j.docs.length){STATE.searchIndexUrl=String(u||"");STATE.siteBasePath=siteBasePathFromIndexUrl(u);return j;}
for(const map of[window.__mkSharedJsonPromiseMap,window.__mkMaterialSearchIndexPromises]){if(map&&map[u]===request)delete map[u];}}catch(_){}}
return{docs:[]};}
function fallbackDocsFromMaterialDom(){const items=Array.from(document.querySelectorAll(".md-search-result__item"));if(!items.length)return[];const pageMap=new Map();for(const item of items){const link=item.querySelector("a.md-search-result__link")||item.querySelector("a[href]");const href=link?String(link.getAttribute("href")||""):"";if(!href)continue;const pageLoc=safePath(href);if(!pageLoc||!isConceptPageLocation(pageLoc))continue;const titleEl=item.querySelector(".md-search-result__title")||link;const title=normaliseText(stripHtml(titleEl?titleEl.innerHTML:link.textContent||""));const text=normaliseText(item.textContent||"");if(!pageMap.has(pageLoc)){pageMap.set(pageLoc,{location:pageLoc,title:title||fileBaseFromLocation(pageLoc).replace(/-/g," "),text,tags:[],aliases:buildAliasVariants(title||fileBaseFromLocation(pageLoc)),rawAliases:[]});}else{const e=pageMap.get(pageLoc);if(!e.title&&title)e.title=title;e.text+=" "+text;}}
return Array.from(pageMap.values());}
function prepareSearch(){const load=window.MkStartupPrefs?.ensureScript;if(!load||window.__mkFuzzyCore&&window.__mkNlQuery&&window.MkMultilingualSearch)return null;return Promise.all([window.__mkFuzzyCore||load("fuzzy-core.js"),window.__mkNlQuery||load("nl-query-core.js"),window.MkMultilingualSearch||load("multilingual-search-core.js")]).catch(()=>null);}
async function ensureDocs(ahead){if(!ahead)STATE.docsAwaited=true;if(STATE.docs){const retry=prepareSearch();if(retry)await retry;return STATE.docs;}
if(STATE.docsPromise)return STATE.docsPromise;STATE.docsPromise=(async()=>{const kernels=prepareSearch();const index=loadIndex();loadPlaces();if(kernels)await kernels;getMultilingualLookup();const indexJson=await index;const pages=await inSlices(preparePagesSteps(indexJson&&Array.isArray(indexJson.docs)?indexJson.docs:[]));if(!pages.length){STATE.docsPromise=null;return pages;}
STATE.docs=pages;lookupReadyFor(pages);scheduleNaturalIndex(pages);return pages;})();return STATE.docsPromise;}
function scheduleNaturalIndex(pages){const nl=window.__mkNlQuery;if(!nl||!Array.isArray(pages)||!pages.length)return;const run=()=>{try{if(typeof nl.prepare==="function")Promise.resolve(nl.prepare(pages,{ahead:true})).catch(()=>{});else if(typeof nl.buildIndex==="function")nl.buildIndex(pages);}catch(_){}};if(typeof window.setTimeout==="function")window.setTimeout(run,250);else run();}
function hasExplicitMathDelimiters(s){const t=String(s||"");return/\\\(|\\\[|\$\$|\$[^$]|\\begin\{[^}]+\}|\\end\{[^}]+\}/.test(t);}
function looksLikeBareLatexMath(s){const t=String(s||"");if(!t)return false;return/\\(?:displaystyle|textstyle|scriptstyle|scriptscriptstyle|frac|lim|limits|sum|prod|int|sqrt|left|right|to|infty|color|text|mathrm|operatorname|mathbb|mathcal|cdot|times|leq|geq|neq|approx|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|sigma|phi|pi)\b|[_^]\{|\\[,;:!%]/.test(t);}
function containsMathMarkup(s){return hasExplicitMathDelimiters(s)||looksLikeBareLatexMath(s);}
function queryHighlightTokens(query){const seen=new Set();const out=[];for(const raw of tokeniseQuery(query)){const base=String(raw||"").trim();if(!base)continue;const sing=stripPluralS(base);const plural=pluralS(sing||base);for(const v of[base,sing,plural]){const tok=String(v||"").trim();if(!tok||seen.has(tok))continue;seen.add(tok);out.push(tok);}}
return out.sort((a,b)=>b.length-a.length);}
function queryHighlightPieces(query){const src=String(query||"");if(!src)return[];const seen=new Set();const out=[];const re=/[A-Za-z0-9]+|[-–—]+/g;let m;while((m=re.exec(src))){const piece=String(m[0]||"").trim();if(!piece)continue;if(/^[-–—]+$/.test(piece)){if(!seen.has("-")){seen.add("-");out.push("-");}
continue;}
for(const v of tokenVariants(piece.toLowerCase())){const tok=String(v||"").trim();if(!tok||seen.has(tok))continue;seen.add(tok);out.push(tok);}}
return out.sort((a,b)=>b.length-a.length);}
function buildLooseHighlightRegex(query,flags){const pieces=queryHighlightPieces(query);if(!pieces.length)return null;const pats=pieces.map((p)=>{if(p==="-")return"[-–—]";return p.length<2?`\\b${escapeRegex(p)}\\b`:escapeRegex(p);});return new RegExp(`(${pats.join("|")})`,flags||"ig");}
function markMatches(raw,re){const src=String(raw||"");if(!src||!re)return escapeHtml(src);return src.split(re).map((part,i)=>(i%2?`<mark class="mk-search-suggest__hl">${escapeHtml(part)}</mark>`:escapeHtml(part))).join("");}
function highlightPlainTextLoose(raw,query){return markMatches(raw,buildLooseHighlightRegex(query,"ig"));}
function fieldHasAnyQueryPiece(raw,query){const plain=normaliseText(stripMarkdownLinkTargets(latexMathToPlain(stripHtml(raw))));const pieces=queryHighlightPieces(query);if(!plain||!pieces.length)return false;const low=plain.toLowerCase();for(const p of pieces){if(p==="-"){if(/[-–—]/.test(String(raw||""))||/[-–—]/.test(plain))return true;continue;}
if(low.includes(String(p).toLowerCase()))return true;}
return false;}
function buildWholeWordRegex(query,flags){const toks=queryHighlightTokens(query);if(!toks.length)return null;return new RegExp(`(^|[^a-z0-9])(${toks.map(escapeRegex).join("|")})(?=[^a-z0-9]|$)`,flags||"ig");}
function highlightPlainTextWholeWord(raw,query){const src=String(raw||"");const re=buildWholeWordRegex(query,"ig");if(!src||!re)return escapeHtml(src);let out="";let last=0;let m;while((m=re.exec(src))){const prefix=String(m[1]||"");const token=String(m[2]||"");const start=m.index;const tokenStart=start+prefix.length;const tokenEnd=tokenStart+token.length;out+=escapeHtml(src.slice(last,start));out+=escapeHtml(prefix);out+=`<mark class="mk-search-suggest__hl">${escapeHtml(src.slice(tokenStart, tokenEnd))}</mark>`;last=tokenEnd;if(re.lastIndex<=start)re.lastIndex=tokenEnd;}
out+=escapeHtml(src.slice(last));return out;}
function firstPlace(src,re,skip){const formulas=[];for(const m of src.matchAll(getMathSegmentRegex()))formulas.push(m.index,m.index+m[0].length);let inside=-1,i=0;for(const m of src.matchAll(re)){const place=m.index+skip(m);while(i<formulas.length&&formulas[i+1]<=place)i+=2;if(i>=formulas.length||place<formulas[i])return place;if(inside<0&&src[place-1]!=="\\")inside=place;}
return inside;}
function firstWholeWordMatchIndex(raw,query){const src=String(raw||"");const re=buildWholeWordRegex(query,"ig");return src&&re?firstPlace(src,re,(m)=>String(m[1]||"").length):-1;}
function fieldHasAnyQueryTokenWholeWord(raw,query){const src=normaliseText(stripMarkdownLinkTargets(latexMathToPlain(stripHtml(raw))));const re=buildWholeWordRegex(src&&query?query:"","i");if(!src||!re)return false;return re.test(src);}
function highlightPlainText(raw,query){const toks=queryHighlightTokens(query);if(!toks.length)return escapeHtml(String(raw||""));return markMatches(raw,new RegExp(`(${toks.map((t) => (t.length < 2 ? `\\b${escapeRegex(t)}\\b` : escapeRegex(t))).join("|")})`,"ig"));}
function getMathSegmentRegex(){return/(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\$[^$]+\$|\\begin\{[a-zA-Z*]+\}[\s\S]*?\\end\{[a-zA-Z*]+\})/g;}
const MATH_HIGHLIGHT_COLOR="#00bda4";const SAFE_MATH_OPERATOR_COMMANDS=new Set(["lim","max","min","sup","inf","sin","cos","tan","cot","sec","csc","sinh","cosh","tanh","arcsin","arccos","arctan","log","ln","exp","det","dim","gcd","lcm","ker","arg","deg","hom","Pr","mod","pmod"].map((x)=>String(x).toLowerCase()));function hasDashHighlightPiece(query){return queryHighlightPieces(query).includes("-");}
function buildMathPieceRegex(query,flags){const pieces=queryHighlightPieces(query).filter((p)=>p&&p!=="-");if(!pieces.length)return null;return new RegExp(`(${pieces.map(escapeRegex).join("|")})`,flags||"ig");}
const MATH_LIMIT_INNER_COLOR="black";function mathCommandName(commandToken){return String(commandToken||"").replace(/^\\+/,"").replace(/\*+$/,"").toLowerCase();}
function mathCommandMatchesQuery(name,query){const n=String(name||"").toLowerCase();if(!n)return false;const re=buildMathPieceRegex(query,"i");return!!(re&&re.test(n));}
function skipTexSpaces(src,pos){let i=Math.max(0,Number(pos)||0);const s=String(src||"");while(i<s.length&&/\s/.test(s[i]))i+=1;return i;}
function readTexGroup(src,pos){const s=String(src||"");const start=Number(pos)||0;if(s[start]!=="{")return null;let depth=0;for(let i=start;i<s.length;i+=1){const ch=s[i];if(ch==="\\"){i+=1;continue;}
if(ch==="{")depth+=1;else if(ch==="}"){depth-=1;if(depth===0){return{raw:s.slice(start,i+1),body:s.slice(start+1,i),end:i+1};}}}
return null;}
function readTexArgument(src,pos){const s=String(src||"");let i=skipTexSpaces(s,pos);if(i>=s.length)return null;if(s[i]==="{"){const g=readTexGroup(s,i);if(!g)return null;return{body:g.body,end:g.end};}
if(s[i]==="\\"){let j=i+1;if(/[A-Za-z]/.test(s[j]||"")){while(j<s.length&&/[A-Za-z*]/.test(s[j]))j+=1;}else{j=Math.min(s.length,i+2);}
return{body:s.slice(i,j),end:j};}
return{body:s[i],end:i+1};}
function readLimAdornments(src,pos){const s=String(src||"");let i=skipTexSpaces(s,pos);let latex="";let found=false;if(s.slice(i,i+7)==="\\limits"){latex+="\\limits";i+=7;found=true;}
for(let guard=0;guard<2;guard+=1){i=skipTexSpaces(s,i);const marker=s[i];if(marker!=="_"&&marker!=="^")break;const arg=readTexArgument(s,i+1);if(!arg)break;latex+=`${marker}{\\color{${MATH_LIMIT_INNER_COLOR}}{${arg.body}}}`;i=arg.end;found=true;}
return found?{latex,end:i}:null;}
function maybeHighlightLimWithAdornments(src,cmd,cmdEnd,query){if(mathCommandName(cmd)!=="lim")return null;if(!mathCommandMatchesQuery("lim",query))return null;const adorn=readLimAdornments(src,cmdEnd);if(!adorn)return null;return{end:adorn.end,latex:`{\\color{${MATH_HIGHLIGHT_COLOR}}{${cmd}${adorn.latex}}}`};}
function highlightMathIdentifierRun(run,query){const src=String(run||"");const re=buildMathPieceRegex(query,"ig");if(!src||!re)return src;return src.replace(re,(m)=>`{\\color{${MATH_HIGHLIGHT_COLOR}}{${m}}}`);}
function maybeHighlightMathCommand(commandToken,query){const raw=String(commandToken||"");if(!raw)return raw;const name=mathCommandName(raw);if(!SAFE_MATH_OPERATOR_COMMANDS.has(name))return raw;const re=buildMathPieceRegex(query,"i");if(!re||!re.test(name))return raw;return`{\\color{${MATH_HIGHLIGHT_COLOR}}{${raw}}}`;}
function highlightMathSource(raw,query){const src=String(raw||"");if(!src)return src;const pieceRe=buildMathPieceRegex(query,"ig");const wantDash=hasDashHighlightPiece(query);if(!pieceRe&&!wantDash)return src;let out="";let i=0;while(i<src.length){const ch=src[i];if(ch==="\\"){const next=src[i+1]||"";if(/[A-Za-z]/.test(next)){let j=i+1;while(j<src.length&&/[A-Za-z*]/.test(src[j]))j+=1;const cmd=src.slice(i,j);const cmdName=mathCommandName(cmd);if((cmdName==="begin"||cmdName==="end")&&src[j]==="{"){let k=j+1;while(k<src.length&&src[k]!=="}")k+=1;out+=src.slice(i,Math.min(src.length,k+1));i=Math.min(src.length,k+1);continue;}
const limBlock=maybeHighlightLimWithAdornments(src,cmd,j,query);if(limBlock){out+=limBlock.latex;i=limBlock.end;continue;}
const words=/^(?:text\w*|operatorname|mbox)$/.test(cmdName)&&readTexGroup(src,j);if(words){out+=cmd+words.raw.replace(/[A-Za-z0-9]+/g,(run)=>run.length>1&&!queryHighlightPieces(query).some((piece)=>piece.length>1)?run:highlightMathIdentifierRun(run,query));i=words.end;continue;}
out+=maybeHighlightMathCommand(cmd,query);i=j;continue;}
out+=src.slice(i,Math.min(src.length,i+2));i+=Math.min(2,src.length-i);continue;}
if(/[A-Za-z0-9]/.test(ch)){let j=i+1;while(j<src.length&&/[A-Za-z0-9]/.test(src[j]))j+=1;out+=highlightMathIdentifierRun(src.slice(i,j),query);i=j;continue;}
if(wantDash&&/[-–—]/.test(ch)){out+=`{\\color{${MATH_HIGHLIGHT_COLOR}}{${ch}}}`;i+=1;continue;}
out+=ch;i+=1;}
return out;}
function hasBalancedInlineMathDelimiters(s){const src=String(s||"").replace(/\\\\/g,"  ");if(!src)return true;const count=(re)=>{const m=src.match(re);return m?m.length:0;};if(count(/\\\(/g)!==count(/\\\)/g))return false;if(count(/\\\[/g)!==count(/\\\]/g))return false;if(count(/\$\$/g)%2!==0)return false;const singleDollarCount=count(/(^|[^\\$])\$(?!\$)/g);if(singleDollarCount%2!==0)return false;const beginNames=Array.from(src.matchAll(/\\begin\{([^}]+)\}/g)).map((x)=>x[1]);const endNames=Array.from(src.matchAll(/\\end\{([^}]+)\}/g)).map((x)=>x[1]);if(beginNames.length!==endNames.length)return false;for(let i=0;i<beginNames.length;i+=1){if(beginNames[i]!==endNames[i])return false;}
return true;}
function snippetSafeForMathRender(snippet){const src=String(snippet||"");if(!src)return true;if(!containsMathMarkup(src))return true;const begins=(src.match(/\\begin\{/g)||[]).length,ends=(src.match(/\\end\{/g)||[]).length;if(begins!==ends)return false;return hasBalancedInlineMathDelimiters(src);}
function normaliseMathSegmentForRender(raw){const src=String(raw||"").trim();if(!src)return"";if(/^\\begin\{[a-zA-Z*]+\}[\s\S]*\\end\{[a-zA-Z*]+\}$/.test(src)){return`\\[${src}\\]`;}
return src;}
function renderBareLatexMathSegment(segment,query){let math=String(segment||"").trim();if(!math)return"";math=normaliseMathSegmentForRender(math);if(!hasExplicitMathDelimiters(math)){math=`\\(${math}\\)`;}
const plain=normaliseText(stripMarkdownLinkTargets(latexMathToPlain(math)));if(!fieldHasAnyQueryPiece(plain,query)&&!fieldHasAnyQueryPiece(math,query)){return escapeHtml(math);}
return escapeHtml(highlightMathSource(math,query));}
function renderBareLatexSnippetHtml(snippet,query){const src=String(snippet||"");if(!src||hasExplicitMathDelimiters(src)||!looksLikeBareLatexMath(src))return"";const startRe=/\\(?:displaystyle|frac|lim|sum|prod|int|sqrt|left|right|color|mathbb|mathcal|mathrm|operatorname)\b/g;const boundaryRe=/\s+(?=(?:Then|Hence|Thus|Therefore|So|If|Since|This|It|We|A|An|The)\b)/g;let out="";let last=0;let found=false;let m;while((m=startRe.exec(src))){const start=m.index;if(start<last)continue;let end=src.length;const tail=src.slice(start);boundaryRe.lastIndex=0;const b=boundaryRe.exec(tail);if(b&&b.index>8)end=start+b.index;while(end>start&&/\s/.test(src[end-1]))end-=1;if(src.slice(Math.max(start,end-1),end)==="…")end-=1;out+=highlightPlainTextLoose(src.slice(last,start),query);out+=renderBareLatexMathSegment(src.slice(start,end),query);last=end;startRe.lastIndex=end;found=true;}
if(!found)return"";out+=highlightPlainTextLoose(src.slice(last),query);return out;}
function renderSnippetHtml(snippet,query){const src=String(snippet||"").trim();if(!src)return"";if(!hasExplicitMathDelimiters(src)&&looksLikeBareLatexMath(src)){const bare=renderBareLatexSnippetHtml(src,query);if(bare)return bare;}
if(snippetSafeForMathRender(src)){return highlightPreservingMath(src,query);}
const fallback=normaliseText(stripMarkdownLinkTargets(latexMathToPlain(src)));return fallback?highlightPlainTextWholeWord(fallback,query):"";}
function finishedFormulaHtml(part,query){const html=(window.__mkNameFormulas||{})[part.slice(2,-2)],re=html&&buildLooseHighlightRegex(query,"ig");if(!re)return html;const drawn=html.indexOf('<span class="katex-html"');return html.slice(0,drawn)+html.slice(drawn).replace(/>([^<&]+)</g,(_,text)=>`>${text.replace(re, '<span style="color:var(--md-accent-fg-color)">$&</span>')}<`);}
function highlightPreservingMath(raw,query){const src=String(raw||"");if(!src)return"";if(!containsMathMarkup(src))return highlightPlainText(src,query);const parts=src.split(getMathSegmentRegex());return parts.map((part)=>{if(!part)return"";const isMath=/^(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\$[^$]+\$|\\begin\{[a-zA-Z*]+\}[\s\S]*?\\end\{[a-zA-Z*]+\})$/.test(part);if(!isMath)return highlightPlainTextLoose(part,query);const finished=finishedFormulaHtml(part,query);if(finished)return finished;const mathRaw=String(part||"");const mathPlain=normaliseText(stripMarkdownLinkTargets(latexMathToPlain(mathRaw)));const mathRenderRaw=normaliseMathSegmentForRender(mathRaw);if(!mathPlain)return escapeHtml(mathRenderRaw);if(!fieldHasAnyQueryPiece(mathPlain,query)&&!fieldHasAnyQueryPiece(mathRaw,query)){return escapeHtml(mathRenderRaw);}
return escapeHtml(highlightMathSource(mathRenderRaw,query));}).join("");}
function formatCoursePeriodMeta(doc){const info=teachingPeriodInfoFromTags(doc&&doc.tags,doc&&doc.location);if(!info)return practiceMetaFromLocation(doc&&doc.location)||courseFromFolder(doc&&doc.location);return`${info.courseName} · ${info.periodLabel} ${info.periodNum}`;}
function courseFromFolder(loc){const m=/^\/?Year-\d+\/\d+[a-z]-([^/]+)\/(?!index\.html)/i.exec(String(loc||""));return m?m[1].replace(/-/g," ").replace(/^(Math [IVX]+) /i,"$1: "):"";}
function practiceMetaFromLocation(loc){const m=/^\/?practice\/([^/#?]+)\/([^/#?]*)/i.exec(String(loc||""));if(!m)return"";const slug=m[1].toLowerCase();const courseName=Object.values(COURSE_MAP).find(name=>String(name).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")===slug);if(!courseName)return"";return`${courseName} · ${/^(index\.html)?$/i.test(m[2]) ? "Exam practice" : "Worked problem"}`;}
function tokenVariants(tok){const base=String(tok||"").trim();if(!base)return[];const out=new Set();out.add(base);const sing=stripPluralS(base);if(sing)out.add(sing);const plural=pluralS(sing||base);if(plural)out.add(plural);return Array.from(out).filter(Boolean);}
function firstMatchIndex(raw,query){const src=String(raw||"");const toks=queryHighlightTokens(query);if(!src||!toks.length)return-1;return firstPlace(src,new RegExp(toks.map(escapeRegex).join("|"),"ig"),()=>0);}
function expandRangeToAvoidMathCutting(src,start,end){const text=String(src||"");let s=Math.max(0,Math.min(text.length,Number(start)||0));let e=Math.max(s,Math.min(text.length,Number(end)||0));const re=getMathSegmentRegex();let changed=true;while(changed){changed=false;re.lastIndex=0;let m;while((m=re.exec(text))){const ms=m.index;const me=ms+m[0].length;if(s>ms&&s<me){s=ms;changed=true;}
if(e>ms&&e<me){e=me;changed=true;}}}
return{start:s,end:e};}
function buildSnippetWindow(src,query,maxLen,opts){const text=normaliseText(src);if(!text)return null;const idx=opts&&opts.wholeWord?firstWholeWordMatchIndex(text,query):firstMatchIndex(text,query);if(idx<0)return null;const limit=Math.max(64,Number(maxLen)||96);const beforeRatio=Math.max(0.08,Math.min(0.35,Number(opts&&opts.beforeRatio)||0.18));let start=Math.max(0,idx-Math.floor(limit*beforeRatio));let end=Math.min(text.length,start+limit);if(end-start<limit)start=Math.max(0,end-limit);if(start>0){const nextSpace=text.indexOf(" ",start);if(nextSpace!==-1&&nextSpace-start<=14)start=nextSpace+1;}
if(end<text.length){const prevSpace=text.lastIndexOf(" ",end);if(prevSpace>start+Math.floor(limit*0.45))end=prevSpace;}
if(opts&&opts.avoidMathCutting){({start,end}=expandRangeToAvoidMathCutting(text,start,end));}
let snippet=text.slice(start,end).trim();if(!snippet)return null;if(start>0)snippet="… "+snippet;if(end<text.length)snippet=snippet+" …";return{snippet,start,end,limit};}
function readableMathSnippet(raw){const signs=readableMathSnippet.signs||=(()=>{const words=("mid \u00a0| lvert | rvert | vert | lVert ‖ rVert ‖ le ≤ leq ≤ ge ≥ geq ≥ ne ≠ neq ≠ approx ≈ equiv ≡ sim ∼ propto ∝ ll ≪ gg ≫ succ ≻ succsim ≿ "+"in ∈ notin ∉ subset ⊂ subseteq ⊆ subsetneq ⊊ supseteq ⊇ cap ∩ cup ∪ bigcap ⋂ bigcup ⋃ setminus ∖ varnothing ∅ emptyset ∅ complement ᶜ aleph ℵ "+"to → rightarrow → longrightarrow → xrightarrow → rightrightarrows ⇉ gets ← leftarrow ← mapsto ↦ uparrow ↑ downarrow ↓ implies ⇒ Rightarrow ⇒ Leftarrow ⇐ iff ⇔ Leftrightarrow ⇔ Longleftrightarrow ⇔ "+"forall ∀ exists ∃ land ∧ lor ∨ not ¬ infty ∞ sum ∑ prod ∏ int ∫ iint ∬ partial ∂ nabla ∇ cdot · times × div ÷ pm ± circ ∘ ast * star ⋆ otimes ⊗ oplus ⊕ odot ⊙ perp ⊥ top ᵀ "+"colon : ldots … dots … cdots … vdots ⋮ ddots ⋱ lfloor ⌊ rfloor ⌋ lceil ⌈ rceil ⌉ langle ⟨ rangle ⟩ ell ℓ square □ indicator 1 "+"alpha α beta β gamma γ delta δ epsilon ε varepsilon ε eta η theta θ lambda λ mu μ pi π rho ρ sigma σ tau τ phi φ varphi φ psi ψ omega ω "+"Gamma Γ Delta Δ Theta Θ Lambda Λ Pi Π Sigma Σ Phi Φ Psi Ψ Omega Ω").split(" ");const table={limsup:" lim sup ",liminf:" lim inf ",bmod:" mod "};for(let i=0;i<words.length;i+=2)table[words[i]]=words[i+1];for(const name of"sin cos tan arcsin arccos arctan sinh cosh tanh log ln exp max min sup inf lim det dim ker arg deg gcd Pr".split(" "))table[name]=` ${name} `;return table;})();const part=(inside)=>/^(?:.|\d+)$/u.test(inside)?inside:`(${inside})`;let text=String(raw||"").replace(/\\(?:begin|end)\{[^}]+\}/g," ").replace(/\\\\(?:\s*\[[^\]]*\])?/g,"; ").replace(/&/g," ").replace(/\\([A-Za-z]+)/g,(whole,name)=>signs[name]||whole);for(let i=0;i<20;i++){const next=text.replace(/\\(?:text|mathrm|mathbb|mathbf|mathcal|mathit|mathfrak|boldsymbol|operatorname)\s*\{([^{}]*)\}/g,"$1").replace(/\\(bar|overline|hat|widehat|tilde|widetilde)\s*\{?([A-Za-z])(?![A-Za-z])\}?/g,(_,mark,letter)=>letter+(/bar|line/.test(mark)?"\u0304":/hat/.test(mark)?"\u0302":"\u0303")).replace(/([_^])\{([^{}]*)\}/g,(_,place,inside)=>place+part(inside)).replace(/\\sqrt\s*\{([^{}]*)\}/g,(_,inside)=>"√"+part(inside)).replace(/\\binom\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,"($1 choose $2)").replace(/\\(?:dfrac|tfrac|frac)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,(_,over,under)=>`${part(over)}/${part(under)}`);if(next===text)break;text=next;}
return text.replace(/\\sqrt/g,"√").replace(/\\[A-Za-z]+/g,"").replace(/\\[,;:!> ]/g," ").replace(/\\[()[\]]/g," ").replace(/[{}]/g,"").replace(/\^([ᵀᶜ*])/g,"$1").replace(/\s+/g," ").replace(/([(\[]) | (?=[)_^\],.;])/g,"$1").trim();}
function flattenDisplayMathForSnippet(text){const src=String(text||"");if(!/\\\[|\$\$|\\begin\{/.test(src))return src;return src.replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$|\\begin\{([a-zA-Z*]+)\}[\s\S]*?\\end\{\3\}/g,(whole,a,b)=>{const inner=a!=null?a:b!=null?b:whole;const lines=/^\s*\\begin\{(?:aligned|gathered|align\*?|split)\}([\s\S]*)\\end\{[a-z]+\*?\}\s*$/.exec(inner);if(lines&&!/\\begin\{/.test(lines[1]))return" "+lines[1].split(/\\\\(?:\s*\[[^\]]*\])?/).map((line)=>line.replace(/&/g," ").trim()).filter(Boolean).map((line)=>`\\(${line}\\)`).join(" ")+" ";if(/\\begin\{|\\\\/.test(inner))return" "+readableMathSnippet(inner)+" ";const trimmed=String(inner).trim();return trimmed?`\\(${trimmed}\\)`:" ";});}
function buildSnippetHtml(raw,query,maxLen){const src=normaliseText(flattenDisplayMathForSnippet(stripMarkdownLinkTargets(stripHtml(raw))).replace(/Last updated: \d+ \w+ \d{4}(?: \d\d:\d\d)?/g," "));if(!src)return"";const rawWholeWindow=buildSnippetWindow(src,query,maxLen,{beforeRatio:0.16,avoidMathCutting:true,wholeWord:true});if(rawWholeWindow&&snippetSafeForMathRender(rawWholeWindow.snippet)){return renderSnippetHtml(rawWholeWindow.snippet,query);}
const rawLooseWindow=buildSnippetWindow(src,query,maxLen,{beforeRatio:0.16,avoidMathCutting:true,wholeWord:false});if(rawLooseWindow&&snippetSafeForMathRender(rawLooseWindow.snippet)){return renderSnippetHtml(rawLooseWindow.snippet,query);}
const plainSrc=normaliseText(stripMarkdownLinkTargets(readableMathSnippet(src)));if(!plainSrc)return"";const plainLimit=Math.min(108,Math.max(76,Number(maxLen)||96));const plainWholeWindow=buildSnippetWindow(plainSrc,query,plainLimit,{beforeRatio:0.14,avoidMathCutting:false,wholeWord:true});if(plainWholeWindow)return highlightPlainTextWholeWord(plainWholeWindow.snippet,query);const plainLooseWindow=buildSnippetWindow(plainSrc,query,plainLimit,{beforeRatio:0.14,avoidMathCutting:false,wholeWord:false});if(!plainLooseWindow)return"";return highlightPlainTextLoose(plainLooseWindow.snippet,query);}
function getMatchingAliasHtml(doc,query){const rawAliases=Array.isArray(doc&&doc.rawAliases)?doc.rawAliases:[];if(!rawAliases.length)return"";let bestAlias="";let bestScore=-1;for(const rawAlias of rawAliases){const src=String(rawAlias||"").trim();if(!src)continue;const variants=buildAliasVariants(src);const toks=tokeniseQuery(query);if(!toks.length)continue;let matched=0;for(const tok of toks){const tVars=tokenVariants(tok);let tokMatched=false;for(const av of variants){for(const v of tVars){if(v&&String(av||"").includes(v)){tokMatched=true;break;}}
if(tokMatched)break;}
if(tokMatched)matched+=1;}
if(!matched)continue;const score=matched*100-src.length;if(score>bestScore){bestScore=score;bestAlias=src;}}
if(!bestAlias)return"";const highlighted=highlightPreservingMath(bestAlias,query);if(highlighted.includes("mk-search-suggest__hl"))return highlighted;return`<span class="mk-search-suggest__hl">${highlighted}</span>`;}
function renderDetailHtml(doc,query){const parts=[];const aliasHtml=getMatchingAliasHtml(doc,query);if(aliasHtml){parts.push(`
        <div class="mk-search-suggest__detail mk-search-suggest__detail--alias">
          <span class="mk-search-suggest__detail-label">alias:</span>
          <span class="mk-search-suggest__alias-value">${aliasHtml}</span>
        </div>
      `);}
const bodyText=cleanSearchBodyText(String((doc&&doc.text)||""));if(fieldHasAnyQueryPiece(bodyText,query)||fieldHasAnyQueryTokenWholeWord(bodyText,query)){const snippetHtml=buildSnippetHtml(bodyText,query,104);if(snippetHtml){const detailClass=containsMathMarkup(snippetHtml)?"mk-search-suggest__detail mk-search-suggest__detail--math":"mk-search-suggest__detail";parts.push(`<div class="${detailClass}">${snippetHtml}</div>`);}}
return parts.join("");}
function addQueryToHistory(query){const q=String(query||"").trim();if(!q)return;const STORAGE_KEY="mk_search_history_v1";const MAX_ITEMS=12;try{const raw=localStorage.getItem(STORAGE_KEY);const arr=raw?JSON.parse(raw):[];const list=Array.isArray(arr)?arr.filter(Boolean).map(String):[];const next=[q,...list.filter((x)=>String(x||"").trim().toLowerCase()!==q.toLowerCase())].slice(0,MAX_ITEMS);localStorage.setItem(STORAGE_KEY,JSON.stringify(next));}catch(_){}}
function getVisibleSuggestionItems(input){const box=ensureCustomContainer(input);if(!box||box.hidden||box.dataset.mkQuery!==String(input?.value||"").trim())return[];return Array.from(box.querySelectorAll(".mk-search-suggest__item"));}
function clearActiveSuggestion(input){const items=getVisibleSuggestionItems(input);items.forEach((el)=>{el.classList.remove("is-active");try{el.setAttribute("aria-selected","false");}catch(_){}});STATE.activeInput=input||null;STATE.activeIndex=-1;STATE.activeQuery=input?String(input.value||"").trim():"";STATE.activeViaKeyboard=false;try{if(input)input.removeAttribute("aria-activedescendant");}catch(_){}
return null;}
window.__mkSearchSuggestions=Object.assign(window.__mkSearchSuggestions||{},{keyboardActiveHref(input){if(!STATE.activeViaKeyboard)return"";const active=getActiveSuggestionItem(input);return active?String(active.getAttribute("href")||"").trim():"";},placeOf:formatCoursePeriodMeta,placeHref(query){return window.MkSitePlaces?window.MkSitePlaces.exactHref(query):"";},async exactPlace(query){if(!window.MkSitePlaces&&window.MkStartupPrefs?.ensureScript){let timer;try{await Promise.race([loadPlaces(),new Promise(resolve=>{timer=setTimeout(resolve,1500);})]);}
finally{clearTimeout(timer);}}
const first=window.MkSitePlaces?.find(query)[0];return first?.exact?first:null;},follow:followSuggestion,rememberQuery(query){addQueryToHistory(query);}});function setActiveSuggestionIndex(input,idx,opts){const items=getVisibleSuggestionItems(input);if(!items.length)return clearActiveSuggestion(input);let nextIdx=Number(idx);if(!Number.isFinite(nextIdx))nextIdx=-1;nextIdx=Math.max(-1,Math.min(items.length-1,nextIdx));const allowScroll=!(opts&&opts.scroll===false);items.forEach((el,i)=>{const active=i===nextIdx;el.classList.toggle("is-active",active);try{el.setAttribute("aria-selected",active?"true":"false");}catch(_){}
if(active&&allowScroll){try{el.scrollIntoView({block:"nearest",inline:"nearest"});}catch(_){}}});STATE.activeInput=input||null;STATE.activeIndex=nextIdx;STATE.activeViaKeyboard=allowScroll&&nextIdx>=0;try{if(input){input.setAttribute("role","combobox");input.setAttribute("aria-autocomplete","list");input.setAttribute("aria-expanded",items.length?"true":"false");const active=nextIdx>=0?items[nextIdx]:null;if(active){if(!active.id)active.id="mk-search-suggest-opt-"+nextIdx;input.setAttribute("aria-activedescendant",active.id);}else input.removeAttribute("aria-activedescendant");}}catch(_){}
STATE.activeQuery=input?String(input.value||"").trim():"";return nextIdx>=0?items[nextIdx]:null;}
function getActiveSuggestionItem(input){const items=getVisibleSuggestionItems(input);if(!items.length)return null;const q=input?String(input.value||"").trim():"";if(STATE.activeInput!==input||STATE.activeQuery!==q){return null;}
const idx=Number(STATE.activeIndex);if(Number.isFinite(idx)&&idx>=0&&idx<items.length)return items[idx];return items.find((el)=>el.classList.contains("is-active"))||null;}
function moveActiveSuggestion(input,delta){const items=getVisibleSuggestionItems(input);if(!items.length)return null;const q=input?String(input.value||"").trim():"";let idx=-1;if(STATE.activeInput===input&&STATE.activeQuery===q&&Number.isFinite(STATE.activeIndex)){idx=Number(STATE.activeIndex);}
if(delta>0)idx=idx<0?0:Math.min(items.length-1,idx+1);else if(delta<0)idx=idx<0?items.length-1:Math.max(0,idx-1);return setActiveSuggestionIndex(input,idx);}
async function typesetMath(rootEl){try{if(!rootEl)return;if(window.MathJax&&typeof window.MathJax.typesetPromise==="function"){if(typeof window.MathJax.typesetClear==="function"){try{window.MathJax.typesetClear([rootEl]);}catch(_){}}
await window.MathJax.typesetPromise([rootEl]).catch(()=>{});return;}
if(window.renderMathInElement){window.renderMathInElement(rootEl,{delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false},{left:"\\(",right:"\\)",display:false},{left:"\\[",right:"\\]",display:true}],throwOnError:false});}}catch(_){}}
function ensureStyles(){if(STATE.styleReady&&document.getElementById("mk-custom-search-suggest-style"))return;const style=document.createElement("style");style.id="mk-custom-search-suggest-style";style.textContent=`
      /* Keep custom search suggestions above shadow tabs / tab overlays. */
      .md-header {
        z-index: 2147482500 !important;
      }

      .md-header .md-search,
      .md-header .md-search.md-search--active {
        position: relative;
        z-index: 2147482600 !important;
      }

      .md-header .md-search__output,
      .md-header .md-search__output.mk-custom-search-ready {
        position: absolute;
        z-index: 2147482700 !important;
      }

      .md-header .md-search__output.mk-custom-search-ready .md-search-result,
      .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest,
      .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__panel,
      .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__scroll,
      .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__list {
        position: relative;
        z-index: 2147482701 !important;
      }

      .md-search__output.mk-custom-search-ready .md-search-result__meta,
      .md-search__output.mk-custom-search-ready .md-search-result__list,
      .md-search__output.mk-custom-search-ready .md-search-result__more {
        display: none !important;
      }

      .md-search__output.mk-custom-search-ready .md-search-result {
        max-height: none !important;
        overflow: visible !important;
        padding: 0 !important;
        background: transparent !important;
      }

      .md-search__output.mk-custom-search-ready {
        overflow: visible !important;
      }

      .md-header .md-search__output.mk-custom-search-ready {
        background: #121418 !important;
        color: rgba(255,255,255,.92) !important;
        background-clip: padding-box !important;
      }

      html[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready,
      body[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready {
        background: var(--mk-search-effect-surface, var(--mk-theme-search-bg, #f4f5f7)) !important;
        color: var(--mk-theme-search-ink, #1f2937) !important;
      }

      html[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready,
      body[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready {
        background: var(--mk-search-effect-surface, var(--mk-theme-search-bg, #121418)) !important;
        color: var(--mk-theme-search-ink, rgba(255,255,255,.92)) !important;
      }

      .mk-search-suggest {
        display: block;
        pointer-events: auto;
        touch-action: pan-y;
      }

      .md-search__suggest { white-space: pre; }
      .mk-search-completion__typed {
        color: transparent !important;
        -webkit-text-fill-color: transparent !important;
      }

      .mk-search-suggest[hidden] {
        display: none !important;
      }

      .mk-search-suggest__panel {
        margin: 0;
        touch-action: pan-y;
        border-radius: 0 0 1rem 1rem;
        background: #121418;
        background: color-mix(in srgb, var(--md-default-bg-color) 96%, black);
        box-shadow: 0 .65rem 1.8rem rgba(0, 0, 0, .18);
        overflow: hidden;
        border: .05rem solid rgba(255,255,255,.08);
        border: .05rem solid color-mix(in srgb, var(--md-default-fg-color--lightest) 82%, transparent);
        border-top: 0;
        background-clip: padding-box;
      }

      html[data-md-color-scheme="default"] .md-header .md-search__output .mk-search-suggest__panel,
      body[data-md-color-scheme="default"] .md-header .md-search__output .mk-search-suggest__panel {
        background: var(--mk-search-effect-surface, var(--mk-theme-search-bg, #f4f5f7)) !important;
        color: var(--mk-theme-search-ink, #1f2937) !important;
      }

      html[data-md-color-scheme="slate"] .md-header .md-search__output .mk-search-suggest__panel,
      body[data-md-color-scheme="slate"] .md-header .md-search__output .mk-search-suggest__panel {
        background: var(--mk-search-effect-surface, var(--mk-theme-search-bg, #121418)) !important;
        color: var(--mk-theme-search-ink, rgba(255,255,255,.92)) !important;
      }

      .mk-search-suggest__notice {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: .18rem .36rem;
        padding: .72rem 1rem .68rem;
        color: var(--md-default-fg-color--light);
        font-size: .76rem;
        line-height: 1.45;
        border-bottom: .05rem solid rgba(255,255,255,.08);
        border-bottom: .05rem solid color-mix(in srgb, var(--md-default-fg-color--lightest) 88%, transparent);
        background: rgba(34, 197, 94, .06);
        background: color-mix(in srgb, var(--md-accent-fg-color, #00c853) 5%, var(--md-default-bg-color));
      }


      .mk-search-suggest__notice-sep {
        color: var(--md-default-fg-color--light);
      }

      .mk-search-suggest__notice-query {
        font-weight: 700;
        color: var(--md-default-fg-color);
      }

      .mk-search-suggest__notice-query--accent {
        color: var(--md-accent-fg-color, #00c853);
      }

      .mk-search-suggest__suggest {
        appearance: none;
        margin: 0;
        padding: 0;
        border: 0;
        background: none;
        font: inherit;
        font-weight: 700;
        color: var(--md-typeset-a-color, var(--md-accent-fg-color));
        text-decoration: underline;
        text-underline-offset: .16em;
        cursor: pointer;
      }
      .mk-search-suggest__suggest:focus-visible {
        outline: 2px solid var(--md-typeset-a-color, var(--md-accent-fg-color));
        outline-offset: 2px;
        border-radius: .15rem;
      }

      .mk-search-suggest__empty,
      .mk-search-suggest__loading {
        padding: 1rem 1.1rem 1.05rem;
        color: var(--md-default-fg-color--light);
        font-size: .92rem;
        line-height: 1.45;
      }
      .mk-search-suggest__empty strong { color: var(--md-default-fg-color); }
      .mk-search-suggest__empty-help { display: block; margin-top: .35rem; font-size: .82rem; }
      .mk-search-suggest__empty-help a { color: var(--md-typeset-a-color, var(--md-accent-fg-color)); text-decoration: underline; }

      /* QA-028: a topic that has no page yet. */
      .mk-search-suggest__notice--uncovered {
        background: rgba(245, 158, 11, .08);
        background: color-mix(in srgb, #f59e0b 9%, var(--md-default-bg-color));
      }

      /* QA-016 / QA-027: the dropdown shows 20 rows; the rest are one tap away. */
      .mk-search-suggest__all {
        display: block;
        padding: .62rem 1rem .66rem;
        border-top: .05rem solid color-mix(in srgb, var(--md-default-fg-color--lightest) 88%, transparent);
        color: var(--md-typeset-a-color, var(--md-accent-fg-color)) !important;
        font-size: .8rem;
        font-weight: 650;
        line-height: 1.3;
        text-decoration: none !important;
      }
      .mk-search-suggest__all:hover,
      .mk-search-suggest__all:focus-visible { text-decoration: underline !important; }
      .mk-search-suggest__panel--more .mk-search-suggest__scroll {
        max-height: min(66vh, calc(100dvh - 8.4rem));
      }

      .mk-search-suggest__scroll {
        max-height: min(72vh, calc(100dvh - 5.75rem));
        overflow-y: auto;
        touch-action: pan-y;
        overflow-x: hidden;
        overscroll-behavior: contain;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: thin;
        scrollbar-color: color-mix(in srgb, var(--md-accent-fg-color, #00c853) 78%, transparent) transparent;
        scrollbar-gutter: auto;
      }

      .mk-search-suggest__scroll::-webkit-scrollbar {
        width: 11px;
      }

      .mk-search-suggest__scroll::-webkit-scrollbar-track {
        background: transparent;
      }

      .mk-search-suggest__scroll::-webkit-scrollbar-thumb {
        background: color-mix(in srgb, var(--md-accent-fg-color, #00c853) 78%, transparent);
        border-radius: 999px;
        border: 2px solid transparent;
        background-clip: padding-box;
      }

      .mk-search-suggest__list {
        margin: 0;
        padding: 0;
      }

      .mk-search-suggest__item {
        display: block;
        width: 100%;
        box-sizing: border-box;
        margin: 0;
        padding: .72rem 1rem .74rem;
        border-top: .05rem solid color-mix(in srgb, var(--md-default-fg-color--lightest) 88%, transparent);
        color: inherit;
        text-decoration: none !important;
        background: transparent;
        cursor: pointer;
        transition: background-color 130ms ease, box-shadow 130ms ease, color 130ms ease;
        -webkit-tap-highlight-color: transparent;
      }

      .mk-search-suggest__item,
      .mk-search-suggest__item:hover,
      .mk-search-suggest__item:focus-visible,
      .mk-search-suggest__item:visited {
        text-decoration: none !important;
      }

      .mk-search-suggest__item:first-child {
        border-top: 0;
      }

      .mk-search-suggest__item:hover,
      .mk-search-suggest__item:focus-visible,
      .mk-search-suggest__item.is-active {
        background: color-mix(in srgb, var(--md-accent-fg-color, #00c853) 18%, transparent);
        outline: 0;
        box-shadow: none;
      }

      .mk-search-suggest__head {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
        align-items: baseline;
        gap: .35rem .9rem;
      }

      .mk-search-suggest__title {
        min-width: 0;
        margin: 0;
        color: var(--md-default-fg-color);
        font-size: .88rem;
        font-weight: 700;
        line-height: 1.35;
        letter-spacing: -.005em;
        word-break: break-word;
      }

      .mk-search-suggest__item--place .mk-search-suggest__title { display: flex; align-items: center; gap: .5rem; }
      .mk-search-suggest__places + * { border-top: .05rem solid color-mix(in srgb, var(--md-default-fg-color--lightest) 88%, transparent); }
      .mk-search-suggest__item--place svg { flex: none; width: 1.1rem; height: 1.1rem; color: var(--md-default-fg-color--light); }

      .mk-search-suggest__title .MathJax,
      .mk-search-suggest__title mjx-container,
      .mk-search-suggest__detail .MathJax,
      .mk-search-suggest__detail mjx-container {
        font-size: 1em !important;
      }

      .mk-search-suggest__meta {
        justify-self: end;
        min-width: 0;
        max-width: 100%;
        margin: 0;
        color: var(--md-default-fg-color--light);
        font-size: .78rem;
        line-height: 1.35;
        font-weight: 500;
        text-align: right;
        white-space: normal;
        overflow-wrap: anywhere;
        clip-path: inset(-2px -2px -2px 0);
      }
      .mk-search-suggest__course { padding-right: .56em; }
      .mk-search-suggest__period { position: relative; display: inline-block; margin-left: -.56em; padding-left: .56em; }
      .mk-search-suggest__period::before { content: "·"; position: absolute; left: 0; }

      .mk-search-suggest__detail {
        margin-top: .22rem;
        color: var(--md-default-fg-color--light);
        font-size: .77rem;
        line-height: 1.45;
        word-break: break-word;
        overflow-wrap: break-word;
        display: block;
      }

      /* Snippets carry inline math only; cap them at about three lines and
         never show the page's "Scroll equation" hint inside a link (QA-117). */
      .mk-search-suggest__detail--math {
        display: block;
        overflow: hidden;
        -webkit-line-clamp: unset;
        line-clamp: unset;
        max-height: calc(1em * 1.6 * 3);
      }

      .mk-search-suggest [data-mk-math-scroll]::after {
        content: none !important;
        display: none !important;
      }

      /* A formula wider than a phone row scrolls instead of being cut (QA-054). */
      @media (max-width: 760px) {
        .mk-search-suggest .mk-search-suggest__detail--math .katex {
          max-width: 100% !important;
          overflow-x: auto !important;
          overflow-y: hidden !important;
          vertical-align: middle !important;
          scrollbar-width: none;
        }
      }

      .mk-search-suggest__detail--math .MathJax,
      .mk-search-suggest__detail--math mjx-container {
        max-width: 100%;
      }

      .mk-search-suggest__detail--math mjx-container[display="true"],
      .mk-search-suggest__detail--math mjx-container[display="block"] {
        display: block;
        max-width: 100%;
        overflow-x: auto;
        overflow-y: hidden;
        padding-bottom: .06rem;
      }

      .mk-search-suggest__detail--alias {
        font-size: .72rem;
      }

      .mk-search-suggest__detail-label {
        margin-right: .28rem;
        color: var(--md-default-fg-color--lighter, var(--md-default-fg-color--light));
        font-weight: 500;
      }

      .mk-search-suggest__alias-value {
        color: inherit;
      }

      .mk-search-suggest [style*="#00bda4"],
      .mk-search-suggest [style*="0, 189, 164"] { color: var(--md-accent-fg-color) !important; }
      .mk-search-suggest .katex [style*="black"] { color: var(--md-default-fg-color) !important; }

      .mk-search-suggest__hl {
        padding: 0;
        background: transparent;
        color: var(--md-accent-fg-color, #00c853);
        font-weight: 800;
        text-decoration: none !important;
        border-bottom: 0 !important;
        box-shadow: none !important;
      }

      .mk-search-suggest__hl--math,
      .mk-search-suggest__hl--math .MathJax,
      .mk-search-suggest__hl--math mjx-container,
      .mk-search-suggest__hl--math mjx-container *,
      .mk-search-suggest__hl--math .katex,
      .mk-search-suggest__hl--math .katex *,
      .mk-search-suggest__hl--math svg,
      .mk-search-suggest__hl--math svg *,
      .mk-search-suggest__hl--math path {
        color: var(--md-accent-fg-color, #00c853) !important;
        fill: currentColor !important;
        stroke: currentColor !important;
      }

      @supports not (color: color-mix(in srgb, white 50%, black)) {
        .mk-search-suggest__item:hover,
        .mk-search-suggest__item:focus-visible,
        .mk-search-suggest__item.is-active {
          background: rgba(34, 197, 94, .14);
          box-shadow: none;
        }

        .mk-search-suggest__scroll::-webkit-scrollbar-thumb {
          background: rgba(34, 197, 94, .82);
        }
      }

      @media screen and (max-width: 76.234375em), (pointer: coarse) {
        .md-header .md-search__output.mk-custom-search-ready,
        .md-header .md-search__output.mk-custom-search-ready .md-search-result,
        .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest,
        .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__panel,
        .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__scroll,
        .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__list {
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          background-clip: padding-box !important;
        }

        html[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready,
        html[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .md-search-result,
        html[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest,
        html[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__panel,
        html[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__scroll,
        html[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__list,
        body[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready,
        body[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .md-search-result,
        body[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest,
        body[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__panel,
        body[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__scroll,
        body[data-md-color-scheme="default"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__list {
          background: var(--mk-search-effect-surface, var(--mk-theme-search-bg, #f4f5f7)) !important;
          color: var(--mk-theme-search-ink, #1f2937) !important;
        }

        html[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready,
        html[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .md-search-result,
        html[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest,
        html[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__panel,
        html[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__scroll,
        html[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__list,
        body[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready,
        body[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .md-search-result,
        body[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest,
        body[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__panel,
        body[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__scroll,
        body[data-md-color-scheme="slate"] .md-header .md-search__output.mk-custom-search-ready .mk-search-suggest__list {
          background: var(--mk-search-effect-surface, var(--mk-theme-search-bg, #121418)) !important;
          color: var(--mk-theme-search-ink, rgba(255,255,255,.92)) !important;
        }

        .mk-search-suggest__scroll {
          max-height: calc(100dvh - 6.85rem);
        }

        .mk-search-suggest__item {
          padding: .7rem .92rem .72rem;
        }

        .mk-search-suggest__head {
          grid-template-columns: minmax(0, 1fr);
          align-items: start;
          gap: .28rem .65rem;
        }

        .mk-search-suggest__title {
          font-size: .86rem;
        }

        .mk-search-suggest__meta {
          justify-self: start;
          margin-top: .14rem;
          font-size: .75rem;
          text-align: left;
          max-width: none;
          white-space: normal;
        }

        .mk-search-suggest__detail {
          font-size: .73rem;
        }

        .mk-search-suggest__notice {
          font-size: .72rem;
          padding: .68rem .92rem .64rem;
        }

        .mk-search-suggest__panel--more .mk-search-suggest__scroll {
          max-height: calc(100dvh - 9.5rem);
        }

        /* QA-054: a long formula in a snippet scrolls inside its row instead of
           being cut off at the right edge of a phone screen. */
        .mk-search-suggest__detail .katex {
          display: inline-block;
          max-width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          vertical-align: bottom;
        }
      }

      @media screen and (max-width: 34em), (pointer: coarse) {
        .mk-search-suggest__head {
          grid-template-columns: minmax(0, 1fr);
        }

        .mk-search-suggest__meta {
          justify-self: start;
          text-align: left;
          max-width: none;
        }
      }

      /* The title and course share a row only when both 13rem columns fit;
         Material's root font grows with the screen (20-24px), so a wide
         screen can still give one column. The course line then starts at
         the left like the title instead of hanging right. */
      .mk-search-suggest__head { container-type: inline-size; }
      @container (width < 26.9rem) {
        .mk-search-suggest__meta {
          justify-self: start;
          text-align: left;
          max-width: none;
        }
      }

      /* Desktop: Material caps the results at 75vh. A tall notice (a
         multilingual match) plus the list and "See all" ran past that cap and
         hid the "See all" row, so the list shrinks to leave room for both. */
      @media screen and (min-width: 60em) and (hover: hover) and (pointer: fine) {
        .mk-search-suggest__panel {
          display: flex;
          flex-direction: column;
          max-height: 75vh;
        }
        .mk-search-suggest__panel > .mk-search-suggest__notice,
        .mk-search-suggest__panel > .mk-search-suggest__all {
          flex: none;
        }
        .mk-search-suggest__panel > .mk-search-suggest__scroll {
          flex: 0 1 auto;
          min-height: 0;
        }
      }
    `;document.head.appendChild(style);STATE.styleReady=true;}
function getActiveInput(){const active=document.activeElement;if(isHeaderSearchInput(active))return active;const inputs=Array.from(document.querySelectorAll('.md-header '+INPUT_SELECTOR)).filter(isHeaderSearchInput);if(!inputs.length)return null;const activeSearch=document.querySelector('.md-header .md-search.md-search--active')||document.querySelector('.md-header .md-search');if(activeSearch){const inActive=inputs.find((i)=>activeSearch.contains(i)&&i.offsetParent!==null);if(inActive)return inActive;}
return inputs.find((i)=>i.offsetParent!==null)||inputs[0];}
function getSearchRoot(input){const i=input||getActiveInput();return getHeaderSearchRoot(i)||null;}
function getOutputRoot(input){const root=getSearchRoot(input);return root?root.querySelector(".md-search__output"):null;}
function getMaterialResultRoot(input){const out=getOutputRoot(input);if(!out)return null;return out.querySelector(".md-search-result")||out;}
function forceRevealSearchOutput(input){const root=getSearchRoot(input);const q=input?String(input.value||"").trim():"";let searchOpen=!!q;try{const ae=document.activeElement;if(input&&ae===input)searchOpen=true;else if(root&&ae&&root.contains&&root.contains(ae))searchOpen=true;const toggle=document.querySelector('input.md-toggle[data-md-toggle="search"]')||document.querySelector("#__search");if(toggle&&toggle.checked)searchOpen=true;}catch(_){}
try{if(root&&root.classList&&searchOpen){root.classList.add("md-search--active");}
if(q&&isMobileSearchLayout()&&root&&root.classList){root.classList.add("mk-search-result-open");root.classList.remove("mk-search-history-open");}
const inner=input&&input.closest?input.closest(".md-search__inner"):null;if(q&&isMobileSearchLayout()&&inner&&inner.classList){inner.classList.add("mk-search-result-open");inner.classList.remove("mk-search-history-open");}}catch(_){}
const out=root?root.querySelector(".md-search__output"):null;if(!out)return;try{if(q&&isMobileSearchLayout())out.classList.remove("mk-hsf-history-open");}catch(_){}
const nodes=[out];try{nodes.push(...Array.from(out.querySelectorAll(".md-search-result, .md-search-result__list, .mk-search-suggest, .mk-search-suggest__panel, .mk-search-suggest__scroll, .mk-search-suggest__list")));}catch(_){}
for(const el of nodes){if(!el||!el.style)continue;try{el.style.removeProperty("display");}catch(_){}
try{el.style.removeProperty("pointer-events");}catch(_){}
try{el.style.removeProperty("visibility");}catch(_){}
try{el.style.removeProperty("opacity");}catch(_){}
try{el.removeAttribute("aria-hidden");}catch(_){}
try{delete el.dataset.mkHistorySuppressed;}catch(_){}
try{delete el.dataset.mkFindResidueHidden;}catch(_){}}
try{out.classList.add("mk-custom-search-ready");}catch(_){}}
function ensureCustomContainer(input){const out=getOutputRoot(input);const host=getMaterialResultRoot(input);if(!out||!host)return null;forceRevealSearchOutput(input);out.classList.add("mk-custom-search-ready");let box=host.querySelector(".mk-search-suggest");if(!box){box=document.createElement("div");box.className="mk-search-suggest";host.appendChild(box);}
return box;}
const COMPLETION_ROWS=8;function completionBox(input){const root=getSearchRoot(input);return root?root.querySelector('[data-md-component="search-suggest"]'):null;}
function foldLetters(text){return String(text||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
function completionFor(value,hits){const typed=String(value||"");const words=typed.split(/[\s-]+/);const last=words.pop()||"";const start=foldLetters(last);if(typed.trim().length<2||!start)return"";const before=foldLetters(words.pop());let rest=null;for(const hit of(hits||[]).slice(0,COMPLETION_ROWS)){const name=String((hit&&hit.doc&&hit.doc.title)||"").replace(/\\\([\s\S]*?\\\)|\$[^$]*\$|<[^>]*>/g," ");const parts=name.match(/[A-Za-z\u00c0-\u024f]+/g)||[];if(rest===null&&parts.some((part)=>foldLetters(part)===start))return"";for(let i=0;i<parts.length;i+=1){if(parts[i].length<=Math.max(2,last.length)||!foldLetters(parts[i]).startsWith(start))continue;const letters=parts[i].slice(last.length).toLowerCase();if(!before||(i>0&&foldLetters(parts[i-1]).startsWith(before)))return letters;rest=rest||letters;}}
return rest;}
function setCompletion(input,value,rest){const box=completionBox(input);if(!box)return;box.textContent="";if(!rest)return;const line=document.createElement("span"),typed=document.createElement("span");typed.className="mk-search-completion__typed";typed.textContent=value;line.appendChild(typed);line.appendChild(document.createTextNode(rest));box.appendChild(line);}
function keepCompletion(input){const box=completionBox(input);const whole=String((box&&box.textContent)||"");if(!whole)return;const value=String(input.value||"");const fits=value&&whole.length>value.length&&foldLetters(whole).startsWith(foldLetters(value));setCompletion(input,value,fits?whole.slice(value.length):"");}
function clearCustomResults(input){window.clearTimeout(STATE.renderTimer);++STATE.renderSeq;setCompletion(input,"","");const box=ensureCustomContainer(input);if(!box)return;clearActiveSuggestion(input);try{delete box.dataset.mkQuery;}catch(_){}
box.hidden=true;box.innerHTML="";}
function hideSearchHistoryDropdowns(input,activateResults){try{document.querySelectorAll(".mk-search-history").forEach((root)=>{try{root.style.display="none";}catch(_){}
try{root.querySelectorAll(".mk-search-history__item.is-active").forEach((el)=>el.classList.remove("is-active"));}catch(_){}});}catch(_){}
if(activateResults&&isMobileSearchLayout()){try{const activeInput=input||getActiveInput();const root=getSearchRoot(activeInput);const inner=activeInput&&activeInput.closest?activeInput.closest(".md-search__inner"):null;if(root&&root.classList){root.classList.remove("mk-search-history-open");root.classList.add("mk-search-result-open","md-search--active");}
if(inner&&inner.classList){inner.classList.remove("mk-search-history-open");inner.classList.add("mk-search-result-open");}
if(root&&root.querySelectorAll){root.querySelectorAll(".md-search__output.mk-hsf-history-open").forEach((out)=>{try{out.classList.remove("mk-hsf-history-open");}catch(_){}});}}catch(_){}}
try{document.querySelectorAll(".md-search__output").forEach((out)=>{if(!out||!out.style)return;if(out.dataset&&out.dataset.mkHistorySuppressed==="1"){try{out.style.removeProperty("display");}catch(_){}
try{out.style.removeProperty("pointer-events");}catch(_){}
try{out.style.removeProperty("visibility");}catch(_){}
try{out.style.removeProperty("opacity");}catch(_){}
try{out.removeAttribute("aria-hidden");}catch(_){}
try{delete out.dataset.mkHistorySuppressed;}catch(_){}}});}catch(_){}}
function closeSearchUi(input){const activeInput=input||getActiveInput();const root=getSearchRoot(activeInput);const toggle=document.querySelector('input.md-toggle[data-md-toggle="search"]')||document.querySelector("input#__search")||document.querySelector("#__search");clearCustomResults(activeInput);hideSearchHistoryDropdowns();try{if(activeInput&&typeof activeInput.blur==="function")activeInput.blur();}catch(_){}
try{const ae=document.activeElement;if(ae&&root&&root.contains(ae)&&typeof ae.blur==="function")ae.blur();}catch(_){}
try{if(toggle){toggle.checked=false;try{toggle.dispatchEvent(new Event("change",{bubbles:true}));}catch(_){}}}catch(_){}
try{if(root)root.classList.remove("md-search--active");}catch(_){}
try{document.documentElement.classList.remove("md-search--active");}catch(_){}
try{if(document.body)document.body.classList.remove("md-search--active");}catch(_){}}
function renderTitleHtml(doc,query){return highlightPreservingMath(String((doc&&doc.title)||"Untitled"),query);}
function renderMetaHtml(doc,query){const[course,period]=formatCoursePeriodMeta(doc).split(" · ").map((part)=>highlightPlainText(part,query));return period?`<span class="mk-search-suggest__course">${course}</span> <span class="mk-search-suggest__period">${period}</span>`:course;}
function getFuzzyCore(){const core=window.__mkFuzzyCore;return core&&typeof core.suggestPhrase==="function"?core:null;}
function getNlCore(){const core=window.__mkNlQuery;return core&&typeof core.search==="function"&&typeof core.prefersNatural==="function"?core:null;}
function renderNaturalNoticeHtml(result){const labels=(result&&Array.isArray(result.labels)?result.labels:[]).map((s)=>String(s||"").trim()).filter(Boolean);if(!labels.length)return"";const strong=(s)=>`<strong class="mk-search-suggest__notice-query mk-search-suggest__notice-query--accent">${escapeHtml(s)}</strong>`;const say=(words)=>`<span class="mk-search-suggest__notice-label">${words}</span>`;const typed=(list)=>list.map((s,i)=>`<span class="mk-search-suggest__notice-term"><strong class="mk-search-suggest__notice-query">${escapeHtml(s)}</strong>${i === list.length - 1 ? "." : ""}</span>`).join(` ${say("or")} `);const missing=Array.isArray(result.missing)?result.missing:[];const body=result.comparison&&labels.length>1?`${say("Comparing")} ${labels.map(strong).join(` ${say("and")} `)}`:result.apart?`${say("No page has the exact words")} ${typed([labels.join(" ")])} ${say("The closest pages:")}`:`${missing.length ? `${say("No page mentions")} ${typed(missing)} ` : ""}${say("Best matches for")} ${strong(labels.join(" "))}`;return`
      <div class="mk-search-suggest__notice mk-search-suggest__notice--natural" role="status" aria-live="polite">
        ${body}
      </div>
    `;}
async function getCorrectedQuery(rawQuery,docs){const q=String(rawQuery||"").trim();if(!q)return null;const core=getFuzzyCore();if(!core)return null;try{const res=await core.suggestPhrase(FUZZY_SCOPE_KEY,q,{pageDocs:Array.isArray(docs)?docs:[],includeBody:false,minFreq:1,maxVocab:16000});const suggested=String(res&&res.suggested||"").trim();if(!suggested)return null;if(normaliseForSearch(suggested)===normaliseForSearch(q))return null;return{raw:q,suggested,changes:Array.isArray(res&&res.changes)?res.changes:[]};}catch(_){return null;}}
function renderCorrectionNoticeHtml(rawQuery,suggestedQuery){const raw=String(rawQuery||"").trim();const suggested=String(suggestedQuery||"").trim();if(!raw||!suggested)return"";return`
      <div class="mk-search-suggest__notice" role="status" aria-live="polite">
        <span class="mk-search-suggest__notice-label">No exact matches for</span>
        <span class="mk-search-suggest__notice-term"><strong class="mk-search-suggest__notice-query">${escapeHtml(raw)}</strong>.</span>
        <span class="mk-search-suggest__notice-label">Showing suggestions for</span>
        <strong class="mk-search-suggest__notice-query mk-search-suggest__notice-query--accent">${escapeHtml(suggested)}</strong>
      </div>
    `;}
function finderUrlFor(rawQuery){const q=String(rawQuery||"").trim();try{const u=new URL(toAbsoluteUrl("find.html")||"find.html",window.location.href);if(q){u.searchParams.set("src","header_search");u.searchParams.set("fq",q);}
return u.toString();}catch(_){return"";}}
function courseLinksHtml(courses){return(Array.isArray(courses)?courses:[]).map((c)=>{const href=toAbsoluteUrl(c.path);return href?`<a href="${escapeHtml(href)}">${escapeHtml(c.title)}</a>`:"";}).filter(Boolean).join(" · ");}
function yearLinksHtml(){return["Year-1","Year-2","Year-3"].map((y)=>{const href=toAbsoluteUrl(y+"/index.html");return href?`<a href="${escapeHtml(href)}">${y.replace("-", " ")}</a>`:"";}).filter(Boolean).join(" · ");}
function emptyResultsHtml(rawQuery,courses){const q=String(rawQuery||"").trim();if(courses&&courses.length)return`<div class="mk-search-suggest__empty">No concept page matches <strong>${escapeHtml(q)}</strong>.</div>`;const years=yearLinksHtml();return`<div class="mk-search-suggest__empty">No matching pages for <strong>${escapeHtml(q)}</strong>.
      <span class="mk-search-suggest__empty-help">Try a shorter or different word${years ? `, or browse the courses: ${years}` : ""}.</span></div>`;}
function renderUncoveredNoticeHtml(topic,count){if(!topic)return"";const courses=courseLinksHtml(topic.courses);return`
      <div class="mk-search-suggest__notice mk-search-suggest__notice--uncovered" role="status" aria-live="polite">
        <span class="mk-search-suggest__notice-label">Not covered yet:</span>
        <span class="mk-search-suggest__notice-term"><strong class="mk-search-suggest__notice-query">${escapeHtml(topic.name)}</strong>.</span>
        <span class="mk-search-suggest__notice-label">${courses ? `Notes still being written: ${courses}.` : "There is no page about it yet."}${count ? " Pages that mention it:" : ""}</span>
      </div>
    `;}
function uncoveredEmptyHtml(topic){const years=topic&&courseLinksHtml(topic.courses)?"":yearLinksHtml();return`<div class="mk-search-suggest__empty">No page mentions it yet.
      <span class="mk-search-suggest__empty-help">${years ? `Browse the courses: ${years}` : ""}</span></div>`;}
function suggestButtonHtml(text){const t=escapeHtml(String(text||"").trim());return`<button type="button" class="mk-search-suggest__notice-query mk-search-suggest__suggest" data-mk-suggest="${t}">${t}</button>`;}
function renderSeeAllHtml(rawQuery,total){const href=finderUrlFor(rawQuery);if(!href)return"";return`<a class="mk-search-suggest__all" href="${escapeHtml(href)}" data-mk-search-all="1">See all ${total} results in Concept Finder</a>`;}
function renderRowHtml(hit,q){const d=hit.doc||{};const href=toAbsoluteUrl(d.location);const nameMatch=hit.multilingualName||hit.signName;const displayQuery=nameMatch?"":q;const titleHtml=renderTitleHtml(d,displayQuery);const metaHtml=renderMetaHtml(d,displayQuery);const detailHtml=nameMatch?`<div class="mk-search-suggest__detail"><span class="mk-search-suggest__detail-label">Name match:</span> ${escapeHtml(nameMatch)}</div>`:renderDetailHtml(d,q);return`<a class="mk-search-suggest__item" href="${escapeHtml(href)}" role="option" aria-selected="false" data-index="${hit.__i || 0}">
          <div class="mk-search-suggest__head">
            <div class="mk-search-suggest__title">${titleHtml}</div>
            ${metaHtml ? `<div class="mk-search-suggest__meta">${metaHtml}</div>` : ""}
          </div>
          ${detailHtml}
        </a>`;}
function rememberRow(key,html){if(STATE.rowCache.size>=ROW_CACHE_LIMIT)STATE.rowCache.clear();STATE.rowCache.set(key,html);}
async function readyRowsHtml(hits,q,isCurrent){const rows=hits.map((hit)=>{const key=q+"\u0001"+String((hit.doc&&hit.doc.location)||"");const cached=STATE.rowCache.get(key);return cached?{key,html:cached,fresh:false}:{key,html:renderRowHtml(hit,q),fresh:true};});const fresh=rows.filter((row)=>row.fresh);const freshHtml=fresh.map((row)=>row.html).join("");if(fresh.length&&containsMathMarkup(freshHtml)&&typeof document.createElement==="function"){const staging=document.createElement("div");staging.innerHTML=freshHtml;await typesetMath(staging);if(!isCurrent())return null;const typeset=Array.from(staging.children||[]);if(typeset.length===fresh.length)fresh.forEach((row,i)=>{row.html=typeset[i].outerHTML;});}
fresh.forEach((row)=>rememberRow(row.key,row.html));return rows.map((row)=>row.html).join("");}
async function renderCustomResults(input,hits,query,seq,opts){const box=ensureCustomContainer(input);if(!box)return;const o=opts||{};const q=String(query||"").trim();const rawQuery=String(o.rawQuery||q).trim();const noticeHtml=String(o.noticeHtml||"");if(!q){clearCustomResults(input);return;}
const all=Array.isArray(hits)?hits:[];const list=all.slice(0,MAX_RENDERED_ROWS);const places=(o.places||[]).map(placeRowHtml).join("");const keepChoice=()=>places&&STATE.activeViaKeyboard&&getActiveSuggestionItem(input);if(keepChoice())return;const placesHtml=places&&`<div class="mk-search-suggest__list mk-search-suggest__places" role="listbox" aria-label="Parts of the site">${places}</div>`;box.hidden=false;if(!list.length){try{box.dataset.mkQuery=rawQuery;}catch(_){}
box.innerHTML=`
        <div class="mk-search-suggest__panel">
          ${placesHtml}
          ${noticeHtml}
          ${o.placesOnly ? "" : o.nameOnly ? '<div class="mk-search-suggest__empty">Try a translated concept title or alias, or search in English to include the notes text.</div>' : o.uncovered ? uncoveredEmptyHtml(o.uncovered) : emptyResultsHtml(rawQuery, o.courses)}
        </div>
      `;return;}
const thisTypesetSeq=++STATE.typesetSeq;const isCurrent=()=>seq===STATE.renderSeq&&thisTypesetSeq===STATE.typesetSeq;const firstRows=Math.ceil((window.innerHeight||Infinity)/88);const firstHtml=await readyRowsHtml(list.slice(0,firstRows),q,isCurrent);if(firstHtml===null||keepChoice())return;const inFinder=all.filter((hit)=>!isPracticePage(hit&&hit.doc&&hit.doc.location)).length;const more=inFinder>list.length;const panelHtml=`
      <div class="mk-search-suggest__panel${more ? " mk-search-suggest__panel--more" : ""}">
        ${placesHtml}
        ${noticeHtml}
        <div class="mk-search-suggest__scroll">
          <div class="mk-search-suggest__list" role="listbox">${firstHtml}</div>
        </div>
        ${more ? renderSeeAllHtml(rawQuery, inFinder) : ""}
      </div>
    `;try{box.dataset.mkQuery=rawQuery;}catch(_){}
try{box.dataset.mkEffectiveQuery=q;}catch(_){}
box.innerHTML=panelHtml;clearActiveSuggestion(input);if(list.length>firstRows){const tail=box.querySelector(".mk-search-suggest__scroll .mk-search-suggest__list");addRowsBelow(tail,list.slice(firstRows),q,()=>tail.isConnected&&!box.hidden&&input.value.trim()===rawQuery).catch(()=>{});}}
async function addRowsBelow(listEl,hits,q,isCurrent){for(let i=0;listEl&&i<hits.length;i+=4){await new Promise((resolve)=>window.requestAnimationFrame(()=>window.setTimeout(resolve,0)));const html=isCurrent()?await readyRowsHtml(hits.slice(i,i+4),q,isCurrent):null;if(html===null)return;listEl.insertAdjacentHTML("beforeend",html);}}
const NOTATION_QUERIES=[{re:/^\s*(?:A\s+inverse|inverse\s+of\s+A)\s*$/,query:"inverse matrix"},{re:/^\s*A\s*([xvpu])\s*=\s*(?:λ|\\lambda|lambda)\s*\1\s*$/i,query:"Eigenvalue and Eigenvector"},{re:/^\s*(?:σ|sigma)\s*(?:²|\^\s*\{?\s*2\s*\}?|\s+squared)\s*$/i,query:"variance"},{re:/^\s*(?:x̄|x\s*bar|\\bar\s*\{?\s*x\s*\}?)\s*$/i,query:"sample mean"},];function notationQueryFor(rawQuery,pages){const raw=String(rawQuery||"").normalize("NFC");const hit=NOTATION_QUERIES.find((n)=>n.re.test(raw));if(hit)return hit.query;const sign=raw.replace(/\s+/g,"");if(!sign||sign.length>6||/[^\x21-\x7e]|[a-z0-9]/i.test(sign))return"";const page=(pages||[]).find((d)=>Array.from(d.rawAliases||[]).some((a)=>a.replace(/\s+/g,"")===sign));return page?page.title:"";}
function renderNotationNoticeHtml(rawQuery,query){return`<div class="mk-search-suggest__notice" role="status" aria-live="polite">
        <span class="mk-search-suggest__notice-label">Reading</span>
        <strong class="mk-search-suggest__notice-query">${escapeHtml(String(rawQuery || "").trim())}</strong>
        <span class="mk-search-suggest__notice-label">as</span>
        <strong class="mk-search-suggest__notice-query mk-search-suggest__notice-query--accent">${escapeHtml(query)}</strong>
      </div>`;}
const PARTIAL_STOP=new Set(("a an and are as at be by can do does for from how i in into is it of on or "+"the to vs what when where which why with without between difference does mean meaning").split(" "));function partialWordHits(rawQuery,pages){const words=Array.from(new Set(normaliseForSearch(rawQuery).split(" ").filter((w)=>w.length>=3&&!PARTIAL_STOP.has(w))));if(words.length<2||words.length>8)return[];const merged=new Map();for(const w of words){if(!inNotes(w,pages))continue;for(const hit of getSortedHits(w,pages).slice(0,30)){const loc=String((hit.doc&&hit.doc.location)||"");const row=merged.get(loc)||{doc:hit.doc,score:0,cov:0,words:0};row.words+=1;row.score+=Number(hit.score)||0;row.cov=Math.max(row.cov,Number(hit.cov)||0);merged.set(loc,row);}}
return Array.from(merged.values()).sort((a,b)=>(b.words-a.words)||(b.score-a.score)).slice(0,30).map((row,i)=>({doc:row.doc,score:row.score,cov:row.cov,__i:i+1}));}
function renderPartialNoticeHtml(rawQuery){return`<div class="mk-search-suggest__notice" role="status" aria-live="polite">
        <span class="mk-search-suggest__notice-label">No page matches all of</span>
        <span class="mk-search-suggest__notice-term"><strong class="mk-search-suggest__notice-query">${escapeHtml(String(rawQuery || "").trim())}</strong>.</span>
        <span class="mk-search-suggest__notice-label">Pages that match some of the words:</span>
      </div>`;}
const noteWords={docs:null,known:new Map()};function inNotes(word,docs){if(noteWords.docs!==docs){noteWords.docs=docs;noteWords.known=new Map();}
if(noteWords.known.has(word))return noteWords.known.get(word);let pages=0;for(const doc of docs||[]){const text=String(doc.text||"");let at=text.indexOf(word);while(at>=0&&(/[\\\p{L}\p{N}]/u.test(text[at-1]||" ")||/[\p{L}\p{N}]/u.test(text[at+word.length]||" ")))at=text.indexOf(word,at+1);if(at>=0&&(pages+=1)===2)break;}
noteWords.known.set(word,pages===2);return pages===2;}
function inEnglishOrder(found,docs){const word=found&&(found.label||found.term);if(!word||found.hits.length<2)return found;const place=new Map(getSortedHits(word,docs).map((hit,i)=>[hit.doc,i]));const at=(hit)=>(hit.score>=1200?0:1e5)+(place.has(hit.doc)?place.get(hit.doc):1e4);return{...found,hits:found.hits.slice().sort((a,b)=>at(a)-at(b))};}
function namesInOtherLanguages(lookup,rawQuery,docs){const found=inEnglishOrder(lookup&&lookup.search(rawQuery,docs),docs);if(!found)return null;const nl=getNlCore(),[sign]=nl&&typeof nl.signHits==="function"?nl.signHits(rawQuery,docs):[];if(sign&&sign.exact)return null;const words=String(rawQuery).match(/[\p{L}\p{M}\p{N}]{2,}/gu)||[];if(!words.length||words.some((word)=>/[^\x00-\x7f]/.test(word)))return found;if(!found.hits.length)return found.question?found:null;if(found.hits[0].score>=1200)return found;const own=nl&&typeof nl.isPageName==="function"&&nl.isPageName(rawQuery,docs);return own||words.every((word)=>inNotes(word.toLowerCase(),docs))?null:found;}
async function rankForQuery(asked,docs,isCurrent){const rawQuery=(window.MkPlain||String)(asked);const current=()=>typeof isCurrent!=="function"||isCurrent();const pages=docs||[];const typed=String(rawQuery||"").trim().toLowerCase();const code=/^m[1-6]$/.test(typed)?["m1c","m2la","m3a","m4mc","m5ala","m6co"][typed[1]-1]:typed;if(/\d/.test(code)&&Object.prototype.hasOwnProperty.call(COURSE_MAP,code)){const inCourse=getSortedHits(code,pages.filter((d)=>Array.from(d.tags||[]).some((t)=>{const tag=String(t).trim().toLowerCase();return tag===code||tag.startsWith(`${code}-`);})));if(inCourse.length)return{effectiveQuery:code,hits:inCourse,noticeHtml:"",courses:coursesFor(typed),uncovered:null,label:""};}
const unit=/^([a-z][a-z0-9]*)[-_]?(week|lecture)[-_]?0*(\d{1,3})$/.exec(typed);const course=unit&&(/^m[1-6]$/.test(unit[1])?["m1c","m2la","m3a","m4mc","m5ala","m6co"][unit[1][1]-1]:unit[1]);if(unit&&Object.prototype.hasOwnProperty.call(COURSE_MAP,course)){const tag=`${course}-${unit[2]}${unit[3].padStart(2, "0")}`;const inUnit=getSortedHits(tag,pages.filter((d)=>Array.from(d.tags||[]).some((t)=>String(t).toLowerCase()===tag)));return{effectiveQuery:tag,hits:inUnit,noticeHtml:"",uncovered:null,label:""};}
const multilingualLookup=await lookupReadyFor(pages);if(!current())return null;const multilingual=namesInOtherLanguages(multilingualLookup,rawQuery,pages);if(multilingual){const nameHits=Array.isArray(multilingual.hits)?multilingual.hits.length:0;const nameCount=`<span class="mk-search-suggest__notice-label">${nameHits === 1 ? "1 concept name matches" : `${nameHits} concept names match`}</span>`;const noticeHtml=`<div class="mk-search-suggest__notice" role="status" aria-live="polite">${multilingual.label
        ? `<span class="mk-search-suggest__notice-label">Did you mean?</span> ${suggestButtonHtml(multilingual.label)}`
        : multilingual.term && nameHits
          ? `<span class="mk-search-suggest__notice-label">Did you mean?</span> ${suggestButtonHtml(multilingual.term)} <span class="mk-search-suggest__notice-sep">·</span> ${nameCount}`
        : nameHits
          ? `${nameCount} <strong class="mk-search-suggest__notice-query">${escapeHtml(String(rawQuery||"").trim())}</strong>`
          : '<span class="mk-search-suggest__notice-label">No matching concept name.</span>'}
        <span class="mk-search-suggest__notice-label">Multilingual search matches titles and aliases only.</span></div>`;return{...multilingual,effectiveQuery:rawQuery,noticeHtml,uncovered:null};}
const nl=getNlCore();const notation=notationQueryFor(rawQuery,pages);if(notation){const notationHits=getSortedHits(notation,pages);if(notationHits.length){return{effectiveQuery:notation,hits:notationHits,noticeHtml:renderNotationNoticeHtml(rawQuery,notation),uncovered:null,label:notation};}}
let signed=nl&&typeof nl.signHits==="function"?nl.signHits(rawQuery,pages):[];if(!signed.length&&nl&&typeof nl.signsAskedFor==="function")signed=nl.signsAskedFor(rawQuery,pages);if(signed.length&&!signed[0].exact&&/^\s*\p{Sm}\s*$/u.test(rawQuery))signed=[];signed=signed.map((hit)=>({...hit,signName:hit.name}));const uncovered=nl&&typeof nl.uncoveredTopic==="function"?nl.uncoveredTopic(rawQuery,pages):null;if(uncovered){let hits=[];try{hits=signed.length?signed:nl.uncoveredClosest(uncovered,pages,{limit:5})||[];}catch(_){hits=[];}
return{effectiveQuery:uncovered.phrases[0]||rawQuery,hits,noticeHtml:renderUncoveredNoticeHtml(uncovered,hits.length),uncovered,label:""};}
let effectiveQuery=rawQuery;let effectiveHits=getSortedHits(rawQuery,pages);if(signed.length){const hits=signed.concat(nl.besideSigns(rawQuery,signed,effectiveHits)).map((hit,i)=>({...hit,__i:i+1}));return{effectiveQuery:rawQuery,hits,noticeHtml:"",courses:coursesFor(rawQuery),uncovered:null,label:"",guess:false};}
let noticeHtml="";let label="";let guess=false;const reading=nl?nl.analyze(rawQuery,pages):null;if(reading&&nl.prefersNatural(reading,effectiveHits.length?effectiveHits[0].doc:null)){if(typeof nl.prepare==="function"&&typeof nl.isReady==="function"&&!nl.isReady(pages)){try{await nl.prepare(docs||[]);}catch(_){}
if(!current())return null;}
let natural=null;try{natural=nl.search(reading,pages,{rank:(name)=>getSortedHits(name,pages)});}catch(_){natural=null;}
const keywordTop=effectiveHits.length?effectiveHits[0].doc:null;if(natural&&natural.hits.length&&!(nl.losesNamedPage&&nl.losesNamedPage(rawQuery,keywordTop,natural))){effectiveHits=practicePagesLast(natural.hits);effectiveQuery=natural.highlight||rawQuery;noticeHtml=renderNaturalNoticeHtml(natural);label=(natural.labels||[]).map((s)=>String(s||"").trim()).filter(Boolean).join(natural.comparison?" and ":" ");}}
if(!effectiveHits.length){const correction=await getCorrectedQuery(rawQuery,pages);if(!current())return null;if(correction&&correction.suggested){const correctedHits=getSortedHits(correction.suggested,pages);if(correctedHits.length){effectiveQuery=correction.suggested;effectiveHits=correctedHits;noticeHtml=renderCorrectionNoticeHtml(rawQuery,correction.suggested);guess=true;label=correction.suggested;}}}
if(!effectiveHits.length){const partial=partialWordHits(rawQuery,pages);if(partial.length){effectiveHits=partial;noticeHtml=renderPartialNoticeHtml(rawQuery);guess=true;}}
return{effectiveQuery,hits:effectiveHits,noticeHtml,courses:coursesFor(rawQuery,true,guess||!effectiveHits.length),uncovered:null,label,guess};}
function rankedHandoff(rawQuery,ranked){const hits=ranked&&Array.isArray(ranked.hits)?ranked.hits:[];return{query:String(rawQuery||"").trim(),locations:hits.map((hit)=>String((hit&&hit.doc&&hit.doc.location)||"")).filter(Boolean),label:ranked&&(ranked.label||ranked.term)?String(ranked.label||ranked.term):"",nameOnly:!!(ranked&&ranked.nameOnly),uncovered:ranked&&ranked.uncovered?{key:ranked.uncovered.key,name:ranked.uncovered.name,courses:Array.isArray(ranked.uncovered.courses)?ranked.uncovered.courses:[]}:null};}
async function updateResultsNow(input){const i=input||getActiveInput();if(!i||i.__mkSearchComposing||i.isConnected===false)return;const rawQuery=String(i.value||"").trim();const seq=++STATE.renderSeq;if(rawQuery){hideSearchHistoryDropdowns(i,true);forceRevealSearchOutput(i);}
const box=ensureCustomContainer(i);if(!box)return;if(!rawQuery){clearCustomResults(i);return;}
box.hidden=false;if(!box.querySelector(".mk-search-suggest__panel")){box.innerHTML='<div class="mk-search-suggest__panel"><div class="mk-search-suggest__loading">Loading…</div></div>';}
const docs=await ensureDocs().catch(()=>[]);if(seq!==STATE.renderSeq)return;const concepts=await rankForQuery(rawQuery,docs||[],()=>seq===STATE.renderSeq);if(!concepts||seq!==STATE.renderSeq)return;STATE.lastRanked=docs&&docs.length?rankedHandoff(rawQuery,concepts):null;const ranked=await withPlaces(rawQuery,concepts,()=>{if(seq===STATE.renderSeq&&i.isConnected&&!box.hidden&&i.value.trim()===rawQuery&&document.activeElement===i)scheduleUpdate(i);});if(seq!==STATE.renderSeq)return;const rest=completionFor(i.value,ranked.hits);if(rest!==null)setCompletion(i,String(i.value||""),rest);await renderCustomResults(i,ranked.hits,ranked.effectiveQuery,seq,{rawQuery,noticeHtml:courseNoticeHtml(ranked.courses)+ranked.noticeHtml,uncovered:ranked.uncovered,nameOnly:ranked.nameOnly,courses:ranked.courses,places:ranked.places,placesOnly:ranked.only}).catch(()=>{if(seq!==STATE.renderSeq)return;box.innerHTML='<div class="mk-search-suggest__panel"><div class="mk-search-suggest__empty">No matching pages</div></div>';});}
window.__mkSearchSuggestions=Object.assign(window.__mkSearchSuggestions||{},{notationQueryFor,getAliasesFromDoc,handoffResults(input){const q=String((input&&input.value)||"").trim();const last=STATE.lastRanked;return q&&last&&last.query===q?last:null;},async matchMultilingualNames(rawQuery){const q=String(rawQuery||"").trim();if(!q)return null;const docs=await ensureDocs().catch(()=>[]);const lookup=await getMultilingualLookup();const result=namesInOtherLanguages(lookup,q,docs||[]);return result?{query:q,nameOnly:true,label:result.label||result.term||"",locations:result.hits.map(hit=>hit.doc.location)}:null;},async rankQuery(rawQuery){const q=String(rawQuery||"").trim();if(!q)return null;if(STATE.lastRanked&&STATE.lastRanked.query===q)return STATE.lastRanked;const docs=await ensureDocs().catch(()=>[]);const ranked=await rankForQuery(q,docs||[]);return ranked?rankedHandoff(q,ranked):null;},async phoneResults(rawQuery,isCurrent,refresh){const q=String(rawQuery||"").trim();const docs=await ensureDocs().catch(()=>[]);if(!isCurrent())return null;if(!docs||!docs.length)return{failed:true};const concepts=await rankForQuery(q,docs,isCurrent);const ranked=concepts&&await withPlaces(q,concepts,refresh);if(!ranked||!isCurrent())return null;const hits=ranked.hits||[];const empty=hits.length||ranked.only?"":ranked.uncovered?uncoveredEmptyHtml(ranked.uncovered):ranked.nameOnly?"":emptyResultsHtml(q,ranked.courses);return{places:ranked.places,courses:(ranked.courses||[]).map((c)=>({href:c.href,title:c.title,note:`Course · Year ${c.year}${c.written ? "" : " · not written yet"}`})),notice:ranked.noticeHtml+empty,total:hits.length,rows:hits.slice(0,30).map((hit)=>({href:toAbsoluteUrl(hit.doc.location),title:renderTitleHtml(hit.doc,hit.multilingualName||hit.signName?"":ranked.effectiveQuery),note:hit.multilingualName?escapeHtml(hit.multilingualName):renderMetaHtml(hit.doc,"")}))};},warm:()=>ensureDocs(true).catch(()=>[]),typeset:typesetMath,remember:addQueryToHistory,finderUrlFor});function scheduleUpdate(input){const i=input||getActiveInput();if(i&&i.__mkSearchComposing)return;if(i&&!String(i.value||"").trim()){clearCustomResults(i);return;}
++STATE.renderSeq;if(i&&String(i.value||"").trim()){hideSearchHistoryDropdowns(i,true);forceRevealSearchOutput(i);}
window.clearTimeout(STATE.renderTimer);const typed=i?String(i.value||"").trim().length:0;const delay=typed<=2?110:typed<=4?70:45;STATE.renderTimer=window.setTimeout(()=>{updateResultsNow(i||input).catch(()=>{});},delay);}
function suggestionTabStops(input){const box=ensureCustomContainer(input);if(!box||box.hidden)return[];return Array.from(box.querySelectorAll("a[href], button:not([disabled])")).filter((el)=>{try{const r=el.getBoundingClientRect();return r.width>0&&r.height>0;}catch(_){return false;}});}
function isSearchOpenControl(el){try{return!!(el&&el.closest&&el.closest('label[for="__search"]'));}catch(_){return false;}}
function focusAfterSearch(input){const root=getSearchRoot(input);if(!root)return false;const all=Array.from(document.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select, textarea, [tabindex]'));for(const el of all){if(root.contains(el)||isSearchOpenControl(el))continue;if(!(root.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING))continue;if(el.tabIndex<0||el.closest("[inert], [aria-hidden='true']"))continue;try{const r=el.getBoundingClientRect();if(!(r.width>0&&r.height>0))continue;const cs=getComputedStyle(el);if(cs.visibility==="hidden"||cs.display==="none")continue;}catch(_){continue;}
try{el.focus({preventScroll:true});}catch(_){el.focus();}
if(document.activeElement===el)return true;}
return false;}
function focusSearchOpener(input){try{const header=(input&&input.closest&&input.closest(".md-header"))||document.querySelector(".md-header");const controls=header?Array.from(header.querySelectorAll('label[for="__search"] .mk-label-control, label[for="__search"][tabindex]')):[];for(const el of controls){const r=el.getBoundingClientRect();if(!(r.width>0&&r.height>0))continue;el.focus({preventScroll:true});if(document.activeElement===el)return true;}}catch(_){}
return false;}
function stopKey(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();}
function bindEventsOnce(){if(STATE.bound)return;STATE.bound=true;let historyPointerPickAt=0;let historyPointerApplied=false;document.addEventListener("pointerdown",(e)=>{const target=e&&e.target;const row=target&&target.closest?target.closest(".mk-search-history__item"):null;const remove=target&&target.closest?target.closest(".mk-search-history__del"):null;historyPointerPickAt=row&&!remove&&(e.button==null||e.button===0)?Date.now():0;historyPointerApplied=false;if(target?.closest?.(".mk-search-suggest")&&(e.button==null||e.button===0))window.__mkSearchSuggestClickBlockUntil=0;},true);document.addEventListener("pointercancel",()=>{historyPointerPickAt=0;historyPointerApplied=false;},true);document.addEventListener("compositionstart",(e)=>{const t=e&&e.target;if(!isHeaderSearchInput(t))return;t.__mkSearchComposing=true;clearCustomResults(t);},true);document.addEventListener("compositionend",(e)=>{const t=e&&e.target;if(!isHeaderSearchInput(t))return;t.__mkSearchComposing=false;scheduleUpdate(t);},true);document.addEventListener("input",(e)=>{const t=e&&e.target;if(isHeaderSearchInput(t)){if(historyPointerPickAt&&Date.now()<Number(window.__mkSearchHistoryApplyingUntil||0)){historyPointerApplied=true;}
if(e.isComposing||t.__mkSearchComposing)return;keepCompletion(t);if(String(t.value||"").trim()){hideSearchHistoryDropdowns(t,true);forceRevealSearchOutput(t);}
scheduleUpdate(t);}},true);document.addEventListener("focusin",(e)=>{const t=e&&e.target;if(isHeaderSearchInput(t)){if(String(t.value||"").trim())forceRevealSearchOutput(t);scheduleUpdate(t);ensureDocs(true).catch(()=>{});}},true);document.addEventListener("keydown",(e)=>{const t=e&&e.target;if(!isHeaderSearchInput(t))return;if(e.isComposing||e.keyCode===229||t.__mkSearchComposing)return;const key=String(e.key||"");const q=String(t.value||"").trim();if(key==="Escape"){e.preventDefault();closeSearchUi(t);focusSearchOpener(t);return;}
if((key==="ArrowDown"||key==="ArrowUp")&&q){const moved=moveActiveSuggestion(t,key==="ArrowDown"?1:-1);if(moved){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return;}}
if(key==="Enter"&&q){if(Date.now()<Number(window.__mkSearchSuggestClickBlockUntil||0)){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return;}
const active=getActiveSuggestionItem(t);const href=active?String(active.getAttribute("href")||"").trim():"";if(href){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();addQueryToHistory(q);followSuggestion(t,href);return;}
return;}
if(key==="Tab"){clearActiveSuggestion(t);if(!e.shiftKey&&q){const stops=suggestionTabStops(t);if(stops.length){stopKey(e);stops[0].focus({preventScroll:false});}}
return;}
scheduleUpdate(t);},true);document.addEventListener("keydown",(e)=>{const target=e&&e.target;const box=target&&target.closest?target.closest(".mk-search-suggest"):null;if(!box)return;if(/^(Shift|Control|Alt|Meta)$/.test(String(e.key||""))){e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return;}
if(!(e.key==="Tab"||e.key==="Escape"))return;const root=box.closest(".md-search");const input=root?root.querySelector('input[data-md-component="search-query"], input.md-search__input'):getActiveInput();if(!input||!isHeaderSearchInput(input))return;if(e.key==="Escape"){stopKey(e);closeSearchUi(input);focusSearchOpener(input);return;}
const stops=suggestionTabStops(input);const idx=stops.indexOf(target);if(idx<0)return;stopKey(e);if(e.shiftKey){if(idx>0)stops[idx-1].focus();else input.focus();return;}
if(idx<stops.length-1){stops[idx+1].focus();return;}
closeSearchUi(input);if(!focusAfterSearch(input))focusSearchOpener(input);},true);document.addEventListener("click",(e)=>{if(Date.now()<Number(window.__mkSearchSuggestClickBlockUntil||0))return;const suggest=e.target&&e.target.closest?e.target.closest(".mk-search-suggest__suggest"):null;if(suggest){if(suggest.closest("#ph-ask"))return;e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();const input=getActiveInput();const next=String(suggest.getAttribute("data-mk-suggest")||"").trim();if(!input||!next)return;input.value=next;try{input.focus({preventScroll:true});}catch(_){}
input.dispatchEvent(new Event("input",{bubbles:true}));return;}
if((e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)&&e.target?.closest?.('a[href]:not([href^="#mk-place="])'))return;const finderLink=e.target&&e.target.closest?e.target.closest(".mk-search-suggest__all, .mk-search-suggest__finder-link"):null;if(finderLink){const input=getActiveInput();const enter=window.__mkSearchEnter;let handled=false;try{handled=!!(enter&&typeof enter.openFinder==="function"&&input&&enter.openFinder(input));}catch(_){handled=false;}
if(handled){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();}
return;}
const link=e.target&&e.target.closest?e.target.closest(".mk-search-suggest__item"):null;if(!link)return;if(Date.now()<Number(window.__mkSearchSuggestClickBlockUntil||0)){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return;}
const href=String(link.getAttribute("href")||"").trim();if(!href)return;const box=link.closest(".mk-search-suggest");const q=(box&&box.dataset&&box.dataset.mkQuery)?String(box.dataset.mkQuery||""):"";if(q)addQueryToHistory(q);e.preventDefault();e.stopPropagation();followSuggestion(getActiveInput(),href);},true);document.addEventListener("mouseover",(e)=>{if(Date.now()<Number(window.__mkSearchSuggestHoverBlockUntil||0))return;if(Date.now()<Number(window.__mkSearchHistoryApplyUntil||0))return;const link=e.target&&e.target.closest?e.target.closest(".mk-search-suggest__item"):null;if(!link)return;const input=getActiveInput();if(!isHeaderSearchInput(input))return;const items=getVisibleSuggestionItems(input);const idx=items.indexOf(link);if(idx>=0)setActiveSuggestionIndex(input,idx,{scroll:false});},true);document.addEventListener("click",(e)=>{const historyPickAt=historyPointerPickAt;const historyApplied=historyPointerApplied;historyPointerPickAt=0;historyPointerApplied=false;if(historyPickAt&&historyApplied&&Date.now()-historyPickAt<1200){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return;}
const target=e.target;if(!target||!target.closest)return;const overlay=target.closest(".md-search__overlay");const opener=!overlay&&target.closest('label[for="__search"], [for="__search"], input#__search, input.md-toggle[data-md-toggle="search"]');if(opener)return;const active=document.querySelector('.md-header .md-search.md-search--active');const toggle=document.querySelector('input.md-toggle[data-md-toggle="search"]')||document.querySelector("input#__search")||document.querySelector("#__search");if(!active&&!(toggle&&toggle.checked))return;const input=getActiveInput();const root=active||getSearchRoot(input);const isOpen=!!((root&&root.classList&&root.classList.contains("md-search--active"))||(toggle&&toggle.checked));if(!root||!isOpen)return;if(overlay&&root.contains(overlay)){window.setTimeout(()=>closeSearchUi(input),0);return;}
if(root.contains(target))return;window.setTimeout(()=>closeSearchUi(input),0);},true);}
function init(){ensureStyles();bindEventsOnce();ensureCustomContainer(getActiveInput());scheduleUpdate(getActiveInput());}
function prepareOnIntent(event){if(!event.target?.closest?.('.md-search, label[for="__search"], #ph-seek'))return;if(!prepareSearch()){document.removeEventListener("pointerover",prepareOnIntent,true);document.removeEventListener("pointerdown",prepareOnIntent,true);}}
document.addEventListener("pointerover",prepareOnIntent,{capture:true,passive:true});document.addEventListener("pointerdown",prepareOnIntent,{capture:true,passive:true});if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init,{once:true});}else{init();}
document.addEventListener("DOMContentSwitch",init);window.addEventListener("pageshow",init);if(window.document$&&typeof window.document$.subscribe==="function"){try{window.document$.subscribe(init);}catch(_){}}
function __mkFindResidueCleanupV8(){try{var path=String(location.pathname||'').toLowerCase().replace(/\/index\.html$/,'/');var isFind=path.endsWith('/find/')||path.endsWith('/find.html')||path.endsWith('/find');if(!isFind)return;var ae=document.activeElement;var toggle=document.querySelector('input.md-toggle[data-md-toggle="search"], input#__search, #__search');var shell=document.querySelector('.md-header .md-search');var html=document.documentElement;var body=document.body;var active=!!((toggle&&toggle.checked)||(ae&&ae.closest&&ae.closest('.md-header .md-search'))||(shell&&shell.classList&&shell.classList.contains('md-search--active'))||(shell&&shell.getAttribute&&shell.getAttribute('data-mk-search-force-active')==='1')||(html&&html.classList&&(html.classList.contains('md-search--active')||html.classList.contains('mk-hsf-open')))||(body&&body.classList&&body.classList.contains('md-search--active')));if(active)return;if(toggle)toggle.checked=false;document.querySelectorAll('.md-header .md-search.md-search--active').forEach(function(el){el.classList.remove('md-search--active');});document.documentElement.classList.remove('md-search--active');if(document.body)document.body.classList.remove('md-search--active');document.querySelectorAll('.md-header .md-search__output,.md-header .md-search__overlay,.md-header .mk-search-history,.md-header .mk-search-suggest').forEach(function(el){try{el.dataset.mkFindResidueHidden='1';el.style.display='none';el.style.opacity='0';el.style.pointerEvents='none';el.setAttribute('aria-hidden','true');}catch(_){}});var bd=document.getElementById('mk-mobile-search-backdrop');if(bd){bd.style.display='none';bd.style.opacity='0';bd.style.backdropFilter='none';bd.style.webkitBackdropFilter='none';}
try{if(window.__mkFindNoBlurCleanupV8)window.__mkFindNoBlurCleanupV8();}catch(_){}}catch(_){}}
if(/\/find(?:\.html|\/(?:index\.html)?)?$/i.test(window.location.pathname))try{[0,40,120,280,700,1200,1800].forEach(function(ms){setTimeout(__mkFindResidueCleanupV8,ms);});document.addEventListener('DOMContentSwitch',function(){[0,40,120,280,700,1200].forEach(function(ms){setTimeout(__mkFindResidueCleanupV8,ms);});});window.addEventListener('pageshow',function(){[0,40,120,280,700,1200].forEach(function(ms){setTimeout(__mkFindResidueCleanupV8,ms);});},{passive:true});}catch(_){}})();