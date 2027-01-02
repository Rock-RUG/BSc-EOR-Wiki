(function installMaterialClipboardGuard(){if(window.__mkMaterialClipboardGuardV1)return;window.__mkMaterialClipboardGuardV1=true;let requestId=0,feedbackTimer=0;const selector='[data-md-component="search-share"], .md-code__button[data-md-type="copy"]';function selectionState(){const s=window.getSelection&&window.getSelection();const active=document.activeElement;const selection=s?[s.anchorNode,s.anchorOffset,s.focusNode,s.focusOffset]:[];return selection.concat(active&&typeof active.selectionStart==='number'?[active.selectionStart,active.selectionEnd,active.selectionDirection]:[]);}
function current(request){if(request.id!==requestId||request.url!==window.location.href||!request.trigger.isConnected||!request.trigger.getClientRects().length||document.activeElement!==request.focus)return false;const selection=selectionState();return selection.length===request.selection.length&&selection.every((value,index)=>value===request.selection[index]);}
function feedback(message){let node=document.getElementById('mk-clipboard-feedback');if(!node){node=document.createElement('div');node.id='mk-clipboard-feedback';node.className='md-dialog';node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.setAttribute('aria-atomic','true');node.style.zIndex='2147483647';node.style.pointerEvents='none';node.style.maxWidth='calc(100vw - 1.6rem)';node.style.bottom='calc(.8rem + env(safe-area-inset-bottom, 0px))';const inner=document.createElement('div');inner.className='md-dialog__inner';node.appendChild(inner);document.body.appendChild(node);}
window.clearTimeout(feedbackTimer);node.querySelector('.md-dialog__inner').textContent=message;node.setAttribute('data-md-state','open');node.classList.add('md-dialog--active');feedbackTimer=window.setTimeout(()=>{node.removeAttribute('data-md-state');node.classList.remove('md-dialog--active');},4000);}
function fallbackCopy(text){const focused=document.activeElement,selection=window.getSelection&&window.getSelection(),ranges=[];if(selection)for(let i=0;i<selection.rangeCount;i++)ranges.push(selection.getRangeAt(i).cloneRange());const inputSelection=focused&&typeof focused.selectionStart==='number'?[focused.selectionStart,focused.selectionEnd,focused.selectionDirection]:null;const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.setAttribute('aria-hidden','true');field.tabIndex=-1;field.style.cssText='position:fixed;left:-9999px;top:0;font-size:16px';try{document.body.appendChild(field);field.focus({preventScroll:true});field.select();return typeof document.execCommand==='function'&&document.execCommand('copy')===true;}catch(_){return false;}
finally{if(document.activeElement===field){if(focused&&focused.isConnected&&focused.focus){try{focused.focus({preventScroll:true});}catch(_){}
try{if(inputSelection&&focused.setSelectionRange)focused.setSelectionRange(...inputSelection);}catch(_){}}
try{if(selection){selection.removeAllRanges();ranges.forEach(range=>selection.addRange(range));}}catch(_){}}
field.remove();}}
document.addEventListener('click',async event=>{const trigger=event.target&&event.target.closest&&event.target.closest(selector);if(!trigger||!trigger.isConnected)return;event.preventDefault();event.stopImmediatePropagation();cancel();const request={id:requestId,url:window.location.href,trigger,focus:document.activeElement,selection:selectionState()};const share=trigger.getAttribute('data-md-component')==='search-share';let text;try{if(share){const input=trigger.closest('.md-search')?.querySelector('input[data-md-component="search-query"]');const url=new URL(request.url);const query=input?input.value:new URL(trigger.href,request.url).searchParams.get('q');if(query==null)throw new Error('Search query unavailable');url.search='';url.hash='';url.searchParams.set('q',query);text=url.href;trigger.href=text;trigger.setAttribute('data-clipboard-text',text);}else{const target=document.querySelector(trigger.getAttribute('data-clipboard-target'));if(!target)throw new Error('Copy source unavailable');const authored=target.closest('[data-copy]');target.setAttribute('data-md-copying','');try{text=String(authored?authored.getAttribute('data-copy'):target.innerText).trimEnd();}
finally{target.removeAttribute('data-md-copying');}}
let copied=false;if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){try{await navigator.clipboard.writeText(text);copied=true;}catch(_){}}
if(!current(request))return;if(!copied)copied=fallbackCopy(text);if(current(request))feedback(copied?'Copied to clipboard':share?'Copy failed. Use your browser’s Copy link address command on Share.':'Copy failed. Select the code and copy it manually.');}catch(_){if(current(request))feedback('Copy failed. Select the text or use your browser’s Copy link address command.');}},true);function cancel(){requestId++;const node=document.getElementById('mk-clipboard-feedback');if(node){node.removeAttribute('data-md-state');node.classList.remove('md-dialog--active');}}
window.addEventListener('pagehide',cancel);document.addEventListener('DOMContentSwitch',cancel);})();(function installNextPageFetch(){if(window.__mkNextPageFetchV1||window.__mkExamMode)return;window.__mkNextPageFetchV1=true;const REST_MS=65,MOST=12;const asked=new Set();let timer=0,pressed=null;function pageBehind(target){const link=target?.closest?.('a[href]');if(link?.matches?.('#lp-map-modal a.cm-p, #course-map a.cu-home'))return'';if(!link||link.origin!==location.origin||link.pathname===location.pathname||link.hasAttribute('download')||!/(?:\/|\.html)$/.test(link.pathname))return'';const url=link.href.split('#')[0],net=navigator.connection;if(asked.has(url)||asked.size>=MOST||net&&(net.saveData||/2g/.test(net.effectiveType)))return'';return url;}
function ask(url,signal){asked.add(url);fetch(url,{signal}).then(answer=>answer.arrayBuffer()).catch(()=>asked.delete(url));}
document.addEventListener('pointerover',event=>{window.clearTimeout(timer);const url=event.pointerType==='mouse'&&pageBehind(event.target);if(url)timer=window.setTimeout(()=>ask(url),REST_MS);},{passive:true});document.addEventListener('pointerdown',event=>{window.clearTimeout(timer);const url=!event.button&&pageBehind(event.target);if(!url)return;pressed=new AbortController();ask(url,pressed.signal);},{capture:true,passive:true});document.addEventListener('pointercancel',()=>{pressed?.abort();},{capture:true,passive:true});})();(function installHeaderSearchClose(){if(window.__mkHeaderSearchCloseBound)return;window.__mkHeaderSearchCloseBound=true;const style=document.createElement('style');style.textContent='.md-header .md-search__form > label.md-search__icon[for="__search"]{pointer-events:auto!important;z-index:2;cursor:pointer}';document.head.appendChild(style);document.addEventListener('change',event=>{if(event.target?.id!=='__search'||!event.target.checked)return;document.querySelector('.md-header input[data-md-component="search-query"]')?.focus({preventScroll:true});});window.addEventListener('click',event=>{const label=event.target?.closest?.('.md-header .md-search__form .md-search__icon[for="__search"]');const toggle=document.querySelector('input.md-toggle[data-md-toggle="search"], input#__search');if(!label||!toggle)return;const shell=label.closest('.md-search');const input=shell?.querySelector('input[data-md-component="search-query"]');const open=toggle.checked||shell?.classList?.contains('md-search--active')||document.documentElement?.classList?.contains('mk-hsf-open')||document.activeElement===input;if(!open){requestAnimationFrame(()=>{if(toggle.checked)label.closest('.md-search')?.querySelector('input[data-md-component="search-query"]')?.focus({preventScroll:true});});return;}
event.preventDefault();event.stopImmediatePropagation();window.__mkHeaderSearchCloseToken=(window.__mkHeaderSearchCloseToken||0)+1;toggle.checked=false;const active=document.activeElement;try{if(shell?.contains(active))active.blur();}catch(_){}
try{input?.blur();}catch(_){}
window.__mkFindHeaderSearchGraceUntil=0;window.__mkSearchHistoryExplicitCloseUntil=Date.now()+640;for(const el of[shell,document.documentElement,document.body]){el?.classList?.remove('md-search--active','mk-hsf-open');}
toggle.dispatchEvent(new Event('change',{bubbles:true}));},true);})();(function installSameHeaderTitleGuard(){if(window.__mkSameHeaderTitleGuardV1)return;window.__mkSameHeaderTitleGuardV1=true;const clean=text=>String(text||'').replace(/\s+/g,' ').trim().toLowerCase();let observed=null;function sync(){const root=document.querySelector('.md-header [data-md-component="header-title"]');if(!root)return;const topics=root.querySelectorAll('.md-header__topic');const same=topics.length>1&&clean(topics[0].textContent)===clean(topics[topics.length-1].textContent);if(same){if(root.getAttribute('data-mk-same-title')!=='1')root.setAttribute('data-mk-same-title','1');}
else if(root.hasAttribute('data-mk-same-title'))root.removeAttribute('data-mk-same-title');if(observed!==root){observed=root;try{new MutationObserver(sync).observe(root,{childList:true,characterData:true,subtree:true});}catch(_){}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync,{once:true});else sync();})();(function(){const isMobile=(()=>{try{if(!window.matchMedia)return false;const coarse=window.matchMedia('(pointer: coarse)').matches;if(!coarse)return false;const isTablet=window.matchMedia('(min-width: 768px)').matches&&window.matchMedia('(min-height: 700px)').matches;return!isTablet;}catch(_){return false;}})();if(!isMobile)return;const FORCE_TOP_DELAYS=[0,50,140,320];function setHistoryScrollAuto(){try{if('scrollRestoration'in history)history.scrollRestoration='auto';}catch(_){}}
function isFreshDocumentNavigation(){try{const perf=window.performance;const entry=perf&&perf.getEntriesByType&&perf.getEntriesByType('navigation')[0];if(entry&&entry.type)return entry.type==='navigate';if(perf&&perf.navigation)return perf.navigation.type===0;}catch(_){}
return false;}
function clearSavedScrollState(){try{sessionStorage.removeItem('__md_scroll_y__');}catch(_){}
try{sessionStorage.removeItem('__material_scroll_top');}catch(_){}
try{sessionStorage.removeItem('mk_last_scroll_y');}catch(_){}}
function setScrollTopNow(){try{window.scrollTo({top:0,left:0,behavior:'auto'});return;}catch(_){}
try{window.scrollTo(0,0);}catch(_){}}
let __mkForceTopSeq=0;let __mkForceTopPath=String(window.location.pathname||'');let __mkForceTopInteracted=false;let __mkPreserveReadingPosition=!!window.location.hash||!isFreshDocumentNavigation();let __mkScrollPageAway=false;function preserveReadingPosition(){__mkForceTopPath=String(window.location.pathname||'');__mkPreserveReadingPosition=true;++__mkForceTopSeq;setHistoryScrollAuto();}
function canForceTop(){return!__mkScrollPageAway&&!__mkPreserveReadingPosition&&!__mkForceTopInteracted&&!window.location.hash&&__mkForceTopPath===String(window.location.pathname||'');}
function cancelForceTopForInteraction(event){if(event&&event.isTrusted===false)return;__mkForceTopPath=String(window.location.pathname||'');__mkForceTopInteracted=true;++__mkForceTopSeq;}
['wheel','touchstart','pointerdown'].forEach((type)=>{window.addEventListener(type,cancelForceTopForInteraction,{passive:true,capture:true});});window.addEventListener('keydown',(event)=>{if(event&&/^(ArrowDown|ArrowUp|PageDown|PageUp|Home|End| )$/.test(String(event.key||''))){cancelForceTopForInteraction(event);}},true);window.addEventListener('pagehide',()=>{__mkScrollPageAway=true;preserveReadingPosition();},{passive:true});window.addEventListener('popstate',preserveReadingPosition,{passive:true});window.addEventListener('hashchange',preserveReadingPosition,{passive:true});setHistoryScrollAuto();function scheduleForceTop(delay,seq){if(!canForceTop())return;window.setTimeout(()=>{try{if(seq!==__mkForceTopSeq||!canForceTop())return;clearSavedScrollState();setScrollTopNow();requestAnimationFrame(()=>{try{if(seq!==__mkForceTopSeq||!canForceTop())return;setScrollTopNow();}catch(_){}});}catch(_){}},Math.max(0,Number(delay)||0));}
function forceTopBurst(delays){const path=String(window.location.pathname||'');if(path!==__mkForceTopPath){__mkForceTopPath=path;__mkForceTopInteracted=false;__mkPreserveReadingPosition=false;}
if(!canForceTop())return;const list=Array.isArray(delays)&&delays.length?delays:FORCE_TOP_DELAYS;clearSavedScrollState();const seq=++__mkForceTopSeq;list.forEach((ms)=>scheduleForceTop(ms,seq));}
function q(sel,root){return(root||document).querySelector(sel);}
function qa(sel,root){return Array.from((root||document).querySelectorAll(sel));}
let __mkThemeColorBurstSeq=0;let __mkThemeColorObserver=null;let __mkThemeColorInstalled=false;function firstThemeColourToken(value){const raw=String(value||"").trim();if(!raw)return"";const match=raw.match(/#[0-9a-f]{8}\b|#[0-9a-f]{6}\b|#[0-9a-f]{4}\b|#[0-9a-f]{3}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/i);return match?match[0]:raw;}
function opaqueThemeColour(value){let colour=firstThemeColourToken(value);if(!colour||/^transparent$/i.test(colour))return"";let match=colour.match(/^#([0-9a-f]{8})$/i);if(match){if(match[1].slice(6).toLowerCase()==="00")return"";return`#${match[1].slice(0, 6)}`;}
match=colour.match(/^#([0-9a-f]{4})$/i);if(match){if(match[1].slice(3).toLowerCase()==="0")return"";return`#${match[1].slice(0, 3)}`;}
match=colour.match(/^rgba?\(\s*([0-9.]+)(?:\s*,\s*|\s+)([0-9.]+)(?:\s*,\s*|\s+)([0-9.]+)(?:\s*(?:,|\/)\s*([0-9.]+%?))?\s*\)$/i);if(match){const alphaRaw=match[4]||"1";const alpha=alphaRaw.endsWith("%")?parseFloat(alphaRaw)/100:parseFloat(alphaRaw);if(!Number.isFinite(alpha)||alpha<=0.01)return"";const rgb=[match[1],match[2],match[3]].map((part)=>Math.max(0,Math.min(255,Math.round(Number(part)||0))));return`rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;}
if(/^hsla?\(/i.test(colour)&&/(?:,|\/)\s*0(?:\.0+)?%?\s*\)$/i.test(colour))return"";try{if(window.CSS&&typeof window.CSS.supports==="function"&&!window.CSS.supports("color",colour))return"";}catch(_){}
return colour;}
function mobileThemeColour(){const root=document.documentElement;const body=document.body;let rootStyle=null;let headerStyle=null;try{rootStyle=window.getComputedStyle(root);}catch(_){}
try{const header=q(".md-header");if(header)headerStyle=window.getComputedStyle(header);}catch(_){}
const interfaceTheme=String(root.getAttribute("data-mk-interface-theme")||"");const headerSkin=String(root.getAttribute("data-mk-header-skin")||"");const imageTheme=root.hasAttribute("data-mk-image-interface-theme");const knownThemeColours={ui_theme_sunlit_gold:"#9f720e",ui_theme_lantern_gold:"#7a5600"};const knownHeaderSkinColours={header_skin_aurora:"#155e75",header_skin_sunset:"#be123c",header_skin_midnight:"#111827"};const candidates=[];if(rootStyle){candidates.push(rootStyle.getPropertyValue("--mk-mobile-theme-color"));if(imageTheme)candidates.push(rootStyle.getPropertyValue("--mk-image-theme-menu-bg"));if(knownThemeColours[interfaceTheme])candidates.push(knownThemeColours[interfaceTheme]);if(interfaceTheme)candidates.push(rootStyle.getPropertyValue("--md-primary-fg-color"));candidates.push(rootStyle.getPropertyValue("--mk-theme-header-bg"));candidates.push(rootStyle.getPropertyValue("--mk-gold-theme-header-bg"));if(!interfaceTheme&&knownHeaderSkinColours[headerSkin])candidates.push(knownHeaderSkinColours[headerSkin]);candidates.push(rootStyle.getPropertyValue("--md-primary-fg-color"));}
if(headerStyle)candidates.push(headerStyle.backgroundColor);for(const candidate of candidates){const colour=opaqueThemeColour(candidate);if(colour)return colour;}
const scheme=String(root.getAttribute("data-mk-color-scheme")||root.getAttribute("data-md-color-scheme")||(body&&body.getAttribute("data-md-color-scheme"))||"").toLowerCase();return scheme==="slate"||scheme==="dark"?"#1f2129":"#3f51b5";}
function syncMobileThemeColor(){try{let meta=q('meta[name="theme-color"]');if(!meta){meta=document.createElement("meta");meta.setAttribute("name","theme-color");(document.head||document.documentElement).appendChild(meta);}
const colour=mobileThemeColour();if(colour&&meta.getAttribute("content")!==colour)meta.setAttribute("content",colour);}catch(_){}}
function burstSyncMobileThemeColor(){const seq=++__mkThemeColorBurstSeq;const run=()=>{if(seq!==__mkThemeColorBurstSeq)return;syncMobileThemeColor();};const inFrame=()=>{try{requestAnimationFrame(run);}catch(_){run();}};inFrame();[50,150,300,600].forEach((ms)=>window.setTimeout(inFrame,ms));}
function installMobileThemeColorSync(){if(__mkThemeColorInstalled){burstSyncMobileThemeColor();return;}
__mkThemeColorInstalled=true;try{__mkThemeColorObserver=new MutationObserver(()=>burstSyncMobileThemeColor());__mkThemeColorObserver.observe(document.documentElement,{attributes:true,attributeFilter:["data-md-color-scheme","data-mk-color-scheme","data-mk-interface-theme","data-mk-image-interface-theme","data-mk-header-skin"]});if(document.body){__mkThemeColorObserver.observe(document.body,{attributes:true,attributeFilter:["data-md-color-scheme"]});}}catch(_){}
window.addEventListener("storage",burstSyncMobileThemeColor,{passive:true});document.addEventListener("visibilitychange",()=>{if(!document.hidden)burstSyncMobileThemeColor();});document.addEventListener("mk-shop-inventory-change",burstSyncMobileThemeColor);window.addEventListener("mk-shop-inventory-change",burstSyncMobileThemeColor);document.addEventListener("DOMContentSwitch",burstSyncMobileThemeColor);burstSyncMobileThemeColor();}
let __mkChinInstalled=false;let __mkChinTimers=[];let __mkChinEl=null;function isIphoneWebKit(){try{return/iPhone|iPod/.test(String(navigator.userAgent||""))&&!window.navigator.standalone;}catch(_){return false;}}
function removeModalChin(){try{if(__mkChinEl&&__mkChinEl.parentNode)__mkChinEl.parentNode.removeChild(__mkChinEl);}catch(_){}}
function fixedSheetAt(el,viewW,viewH){for(let node=el;node&&node.nodeType===1&&node!==document.documentElement&&node!==document.body;node=node.parentElement){let position="";try{position=window.getComputedStyle(node).position;}catch(_){}
if(position!=="fixed")continue;const rect=node.getBoundingClientRect();const fullScreen=rect.width>=viewW*0.85&&rect.height>=viewH*0.5&&rect.bottom>=viewH-4;return fullScreen?node:null;}
return null;}
function syncModalChin(){try{const viewW=window.innerWidth||0;const viewH=window.innerHeight||0;if(!viewW||!viewH||viewW>820){removeModalChin();return;}
const stack=(document.elementsFromPoint(viewW/2,viewH-2)||[]).filter((el)=>el!==__mkChinEl);const sheet=stack.length?fixedSheetAt(stack[0],viewW,viewH):null;if(!sheet){removeModalChin();return;}
let colour="";for(const el of stack){if(el!==sheet&&!sheet.contains(el))break;const background=String(window.getComputedStyle(el).backgroundColor||"");const parts=background.match(/[\d.]+/g)||[];const alpha=parts.length>=4?Number(parts[3]):1;if(parts.length<3||alpha<=0.05)continue;if(alpha>=0.92)colour=`rgb(${Math.round(parts[0])}, ${Math.round(parts[1])}, ${Math.round(parts[2])})`;break;}
if(!colour){removeModalChin();return;}
if(!__mkChinEl){__mkChinEl=document.createElement("div");__mkChinEl.className="mk-ios-sheet-chin";__mkChinEl.setAttribute("aria-hidden","true");__mkChinEl.style.cssText="position:fixed;left:0;right:0;bottom:0;height:3px;margin:0;padding:0;border:0;z-index:2147483647;";}
if(__mkChinEl.style.backgroundColor!==colour)__mkChinEl.style.backgroundColor=colour;if(__mkChinEl.parentNode!==sheet)sheet.appendChild(__mkChinEl);}catch(_){}}
function scheduleModalChinSync(){__mkChinTimers.forEach((id)=>window.clearTimeout(id));__mkChinTimers=[90,420,900].map((ms)=>window.setTimeout(()=>{try{requestAnimationFrame(syncModalChin);}catch(_){syncModalChin();}},ms));}
function installModalChin(){if(__mkChinInstalled||!isIphoneWebKit())return;__mkChinInstalled=true;["click","keyup","focusin"].forEach((type)=>document.addEventListener(type,scheduleModalChinSync,{capture:true,passive:true}));window.addEventListener("pageshow",scheduleModalChinSync,{passive:true});window.addEventListener("orientationchange",scheduleModalChinSync,{passive:true});document.addEventListener("DOMContentSwitch",scheduleModalChinSync);scheduleModalChinSync();}
function isHeaderSearchShell(el){return!!(el&&el.closest&&el.closest('.md-header .md-search'));}
function getHeaderSearchShell(){try{const active=document.activeElement;if(active&&active.matches&&active.matches('input[data-md-component="search-query"]')){const shell=active.closest('.md-search');if(isHeaderSearchShell(shell))return shell;}}catch(_){}
return(q('.md-header .md-search.md-search--active')||q('.md-header .md-search')||null);}
function getHeaderSearchInner(){const shell=getHeaderSearchShell();return(shell&&q('.md-search__inner',shell))||q('.md-header .md-search__inner')||null;}
function getHeaderSearchForm(){const shell=getHeaderSearchShell();return(shell&&q('.md-search__form',shell))||q('.md-header .md-search__form')||null;}
function getHeaderSearchOutput(){const shell=getHeaderSearchShell();return(shell&&q('.md-search__output',shell))||q('.md-header .md-search__output')||null;}
function getHeaderSearchInput(){try{const active=document.activeElement;if(active&&active.matches&&active.matches('input[data-md-component="search-query"]')&&isHeaderSearchShell(active.closest('.md-search'))){return active;}}catch(_){}
const shell=getHeaderSearchShell();return(shell&&q('input[data-md-component="search-query"]',shell))||q('.md-header input[data-md-component="search-query"]')||null;}
function getSearchToggle(){return(q('input.md-toggle[data-md-toggle="search"]')||q('input#__search')||q('#__search'));}
function isSearchUiVisibleEl(el){try{if(!el||!el.getBoundingClientRect)return false;const cs=window.getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity||1)===0)return false;const r=el.getBoundingClientRect();return!!(r&&Number.isFinite(r.width)&&Number.isFinite(r.height)&&r.width>24&&r.height>18);}catch(_){return false;}}
function hasCheapSearchOpenSignal(){try{const toggle=getSearchToggle();if(toggle&&toggle.checked)return true;const html=document.documentElement;const body=document.body;if(html&&html.classList&&html.classList.contains('md-search--active'))return true;if(body&&body.classList&&body.classList.contains('md-search--active'))return true;const active=document.activeElement;if(active&&active.matches&&active.matches('input[data-md-component="search-query"]')&&isHeaderSearchShell(active.closest('.md-search')))return true;const shell=getHeaderSearchShell();if(shell&&shell.classList&&shell.classList.contains('md-search--active'))return true;if(shell&&shell.getAttribute&&shell.getAttribute(FORCE_ACTIVE_ATTR)==='1')return true;return false;}catch(_){return false;}}
function isSearchActive(){const html=document.documentElement;const body=document.body;const toggle=getSearchToggle();if(toggle&&toggle.checked)return true;if(html&&html.classList&&html.classList.contains('md-search--active'))return true;if(body&&body.classList&&body.classList.contains('md-search--active'))return true;try{const active=document.activeElement;if(active&&active.matches&&active.matches('input[data-md-component="search-query"]')&&isHeaderSearchShell(active.closest('.md-search')))return true;}catch(_){}
const explicitClose=hasExplicitSearchClose();const graceActive=!explicitClose&&hasSearchActiveGrace();if(graceActive){const shell=getHeaderSearchShell();const liveInput=getHeaderSearchInput();if(liveInput)return true;if(shell&&shell.getAttribute&&shell.getAttribute(FORCE_ACTIVE_ATTR)==='1')return true;}
if(!explicitClose&&(__mkSearchBackdropLatch||graceActive)){const shell=getHeaderSearchShell();const inner=getHeaderSearchInner();const form=getHeaderSearchForm();const out=getHeaderSearchOutput();if(isSearchUiVisibleEl(shell)&&(isSearchUiVisibleEl(form)||isSearchUiVisibleEl(inner)||isSearchUiVisibleEl(out))){return true;}}
return false;}
function isPageLocalSearchFocused(){try{const active=document.activeElement;if(!active||!active.matches||!active.matches('input, textarea'))return false;if(active.closest('.md-header, .md-search'))return false;return active.matches('#course-search-input, #fb-simple-input, [type="search"], [role="searchbox"], [role="combobox"]');}catch(_){return false;}}
function isInExemptUi(el){if(!el||!el.closest)return false;return!!el.closest('#lp-side-panel, #lp-map-modal, #mm-modal, #custom-random-banner, #find-builder, .mk-search-history, .mk-search-suggest');}
function isSearchDropdownUi(el){if(!el||!el.closest)return false;return!!el.closest('.mk-search-history, .mk-search-suggest, .md-search__output');}
function isSameOriginUrl(href){try{const u=new URL(href,document.baseURI);return u.origin===window.location.origin;}catch(_){return false;}}
function toAbs(href){try{return new URL(href,document.baseURI).toString();}catch(_){return String(href||'');}}
function stripHash(u){try{const x=new URL(u,document.baseURI);x.hash='';return x.toString();}catch(_){return String(u||'').split('#')[0];}}
function isHashOnly(href){const h=String(href||'');return h.startsWith('#')&&h.length>1;}
function canNavigate(a){if(!a)return false;const href=a.getAttribute('href')||'';if(!href)return false;if(a.getAttribute('target')==='_blank')return false;if(a.hasAttribute('download'))return false;if(/^(mailto|tel):/i.test(href))return false;if(!isSameOriginUrl(href)&&!isHashOnly(href))return false;return true;}
function cssZ(el){try{if(!el)return null;const z=window.getComputedStyle(el).zIndex;const n=parseInt(z,10);return Number.isFinite(n)?n:null;}catch(_){return null;}}
const VEIL_FLOOR=10040;const VEIL_BOXES=['#lp-mobile-sheet','#lp-mobile-backdrop','#lp-map-modal','#mm-modal','.md-tabs'];let __mkVeilKey=null;let __mkVeilBase=VEIL_FLOOR;function phoneVeilBase(){const drawerOpen=[document.documentElement,document.body].some((el)=>!!(el&&el.classList&&el.classList.contains('lp-drawer-open')));const boxes=VEIL_BOXES.map((sel)=>q(sel));const key=[drawerOpen].concat(boxes.map((el)=>(el?`${el.className}/${(el.style && el.style.zIndex) || ''}`:'-'))).join('|');if(key!==__mkVeilKey){__mkVeilKey=key;__mkVeilBase=boxes.reduce((z,el)=>Math.max(z,cssZ(el)||0),VEIL_FLOOR);}
return __mkVeilBase;}
const BACKDROP_ID='mk-mobile-search-backdrop';const STYLE_ID='mk-mobile-search-guard-style';const FORCE_ACTIVE_ATTR='data-mk-search-force-active';let __mkSearchActiveGraceUntil=0;let __mkSearchDismissSuppressUntil=0;let __mkMathRepairTimer=0;const __mkHeaderTitleSwapState={siteTitle:'',pageTitle:''};const FIXED_CHROME_STYLE_ID='mk-mobile-fixed-chrome-style';const MOBILE_CHROME_CLASS='mk-mobile-fixed-chrome';let __mkChromeSyncRaf=0;let __mkLastHeaderH=-1;let __mkLastTabsH=-1;let __mkLastTotalH=-1;let __mkSearchBackdropLatch=false;let __mkLastSyncSig='';let __mkLastSyncActive=false;let __mkReassertUntil=0;let __mkReassertRaf=0;let __mkLastChromeOffset=-1;function markSearchActiveGrace(ms){const extra=Math.max(420,Number(ms)||0);const until=Date.now()+extra;if(until>__mkSearchActiveGraceUntil)__mkSearchActiveGraceUntil=until;try{const prev=Number(window.__mkFindHeaderSearchGraceUntil||0);if(until>prev)window.__mkFindHeaderSearchGraceUntil=until;}catch(_){}
try{window.__mkHeaderSearchUserTouchTs=Date.now();}catch(_){}}
function clearSearchActiveGrace(){__mkSearchActiveGraceUntil=0;try{window.__mkFindHeaderSearchGraceUntil=0;}catch(_){}}
function hasSearchActiveGrace(){try{const shared=Number(window.__mkFindHeaderSearchGraceUntil||0);return Date.now()<Math.max(__mkSearchActiveGraceUntil,shared);}catch(_){return Date.now()<__mkSearchActiveGraceUntil;}}
function hasExplicitSearchClose(){try{const shared=Number(window.__mkSearchHistoryExplicitCloseUntil||0);return Date.now()<shared;}catch(_){return false;}}
function ensureStyle(){if(document.getElementById(STYLE_ID))return;const st=document.createElement('style');st.id=STYLE_ID;st.textContent=`@media (max-width: 900px), (pointer: coarse){
  /* Caret visibility on iOS: inherit the already contrast-tested input text
     colour instead of using a theme accent that may disappear into the fill. */
  .md-header .md-search__form input[data-md-component="search-query"]{ caret-color: currentColor !important; }

  /* Overlay must never capture taps; we use our own backdrop for blur/dim */
  .md-header .md-search__overlay{ pointer-events:none !important; background: transparent !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important; }
  .md-header .md-search__inner{ z-index:1 !important; position: relative !important; overflow: visible !important; }
  .md-header .md-search__form{ z-index:2 !important; }

  /* Never blur the search panel itself */
  .md-header .md-search__inner, .md-header .md-search__form{ filter:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important; opacity: 1 !important; }

  /* --------------------------------------------
     Search UI visibility gating (mobile)
     Default: keep search UI fully hidden to avoid stray borders/boxes
     Active: show search UI when Material search toggle is active
     -------------------------------------------- */
  .md-header .md-search__inner,
  .md-header .md-search__output{
    display:none !important;
    visibility:hidden !important;
    opacity:0 !important;
    pointer-events:none !important;
  }

  /* Active (theme class / shell class / focus / temporary force-active latch) */
  html.md-search--active .md-header .md-search__inner,
  body.md-search--active .md-header .md-search__inner,
  html.md-search--active .md-header .md-search__output,
  body.md-search--active .md-header .md-search__output,
  .md-header .md-search.md-search--active .md-search__inner,
  .md-header .md-search.md-search--active .md-search__output,
  .md-header .md-search:focus-within .md-search__inner,
  .md-header .md-search:focus-within .md-search__output,
  .md-header .md-search[data-mk-search-force-active="1"] .md-search__inner,
  .md-header .md-search[data-mk-search-force-active="1"] .md-search__output{
    display:block !important;
    visibility:visible !important;
    opacity:1 !important;
    pointer-events:auto !important;
  }

  /* Active (checkbox toggle) – __search is a sibling of .md-header in Material */
  input.md-toggle[data-md-toggle="search"]:checked ~ .md-header .md-search__inner,
  input.md-toggle[data-md-toggle="search"]:checked ~ .md-header .md-search__output,
  #__search:checked ~ .md-header .md-search__inner,
  #__search:checked ~ .md-header .md-search__output{
    display:block !important;
    visibility:visible !important;
    opacity:1 !important;
    pointer-events:auto !important;
  }

  /* Ensure output/list can show above keyboard (only matters when visible) */
  .md-header .md-search__output{ z-index:3 !important; }
  .md-header .md-search-result__list{
    display:block !important;
    max-height: calc(100dvh - 140px - env(safe-area-inset-bottom, 0px));
    overflow:auto;
    -webkit-overflow-scrolling: touch;
  }

  /* Keep stacking context, but DO NOT force position: fixed (iOS transforms would make it scroll) */
  .md-header .md-search{ isolation:isolate; }

  /* ---------------------------------------------------------------
     Defeat Material's mobile search scroll-lock.
     On open, Material sets the body to position:fixed; top:-<scrollY>px to
     "freeze" the background. With our custom fixed header that lock drags the
     whole page — and the header — out of view when the user is scrolled down,
     and fighting it from JS produced a visible flicker. Keeping the body in
     normal flow (via !important, which beats Material's inline styles) means
     opening search adds only the blur + keyboard, with zero scroll movement.
     The blur backdrop is fixed:inset:0, so the frozen-look still holds.
     --------------------------------------------------------------- */
  html[data-md-scrollfix],
  body[data-md-scrollfix],
  html.md-search--active,
  body.md-search--active,
  html.md-search--active body,
  input.md-toggle[data-md-toggle="search"]:checked ~ * body,
  #__search:checked ~ * body{
    position: static !important;
    top: auto !important;
    left: auto !important;
    right: auto !important;
    bottom: auto !important;
    width: auto !important;
    height: auto !important;
    overflow: visible !important;
  }

  /* Remove search overlay animations on mobile (reduce flicker/jank) */
  .md-header .md-search__overlay,
  .md-header .md-search__inner,
  .md-header .md-search__output,
  .md-header .md-search__form{ transition:none !important; animation:none !important; }

  /* Kill the iOS touch-callout / tiny "Clear" bubble under the right-side X */
  .md-header [data-mk-clear-tooltip-killed="1"],
  .md-header [data-mk-clear-tooltip-killed="1"] *,
  .md-header .md-search__form [title],
  .md-header .md-search__form [aria-label]{
    -webkit-touch-callout:none !important;
    -webkit-user-select:none !important;
    user-select:none !important;
    -webkit-tap-highlight-color:transparent !important;
  }

  .md-header [data-mk-clear-tooltip-killed="1"]::before,
  .md-header [data-mk-clear-tooltip-killed="1"]::after,
  .md-header [data-mk-clear-tooltip-killed="1"] *::before,
  .md-header [data-mk-clear-tooltip-killed="1"] *::after{
    content:none !important;
    display:none !important;
  }

  /* Prevent mysterious horizontal slide/black gap when opening search (iOS Safari) */
  html.mk-no-search-slide,
	  html.mk-no-search-slide body{ overflow-x:hidden !important; background: var(--md-default-bg-color) !important; }

  html.mk-no-search-slide .md-container,
  html.mk-no-search-slide .md-main,
  html.mk-no-search-slide .md-content,
  html.mk-no-search-slide .md-grid,
  html.mk-no-search-slide .md-header,
	  html.mk-no-search-slide .md-tabs,
	  html.mk-no-search-slide .md-header .md-search,
	  html.mk-no-search-slide .md-header .md-search__inner,
	  html.mk-no-search-slide .md-header .md-search__overlay{ transition:none !important; animation:none !important; transform:none !important; }

}`;document.head.appendChild(st);}
function ensureBackdrop(){let el=document.getElementById(BACKDROP_ID);if(el)return el;el=document.createElement('div');el.id=BACKDROP_ID;el.style.cssText=['position:fixed','top:0','left:0','right:0','bottom:0','display:none','pointer-events:none','background:rgba(0,0,0,.18)','backdrop-filter:blur(7px) saturate(1.05)','-webkit-backdrop-filter:blur(7px) saturate(1.05)','contain:layout style paint','will-change:opacity'].join(';');try{el.style.webkitMaskRepeat='no-repeat';el.style.maskRepeat='no-repeat';el.style.webkitMaskSize='100% 100%';el.style.maskSize='100% 100%';el.style.webkitMaskPosition='0 0';el.style.maskPosition='0 0';}catch(_){}
document.body.appendChild(el);return el;}
const DOC_BACKDROP_CLASS='mk-msb-document';const DOC_BACKDROP_TAIL=160;const isIOSWebKitTouch=(()=>{try{const ua=String(navigator.userAgent||'');const platform=String(navigator.platform||'');return/iP(?:hone|ad|od)/i.test(ua)||(/Mac/i.test(platform)&&Number(navigator.maxTouchPoints||0)>1);}catch(_){return false;}})();let __mkDocBackdropOn=false;let __mkDocBackdropTop=-1;let __mkDocBackdropHeight=-1;let __mkDocBackdropRaf=0;let __mkDocBackdropBound=false;function pageContentBottom(){let bottom=0;try{bottom=Math.max(bottom,document.body.offsetHeight||0);}catch(_){}
try{const container=q('.md-container');if(container)bottom=Math.max(bottom,container.getBoundingClientRect().bottom+(window.pageYOffset||0));}catch(_){}
return Math.ceil(bottom);}
function placeDocumentBackdrop(force){const bd=document.getElementById(BACKDROP_ID);if(!bd||!__mkDocBackdropOn)return;const vv=window.visualViewport;const layoutH=Math.max(1,Number(window.innerHeight)||1);const scrollY=Math.max(0,window.pageYOffset||0);const visTop=window.MkDocSheet?window.MkDocSheet.pageTop():vv?Math.max(0,vv.pageTop):scrollY;const visH=vv&&Number(vv.height)?Number(vv.height):layoutH;const visBottom=Math.max(visTop-(vv?vv.offsetTop:0)+layoutH,visTop+visH);const bleed=Math.max(480,Math.ceil(layoutH));const top=__mkDocBackdropTop;const bottom=top+__mkDocBackdropHeight;const margin=Math.round(bleed/3);if(!force&&top>=0&&visTop-top>=margin&&bottom-visBottom>=Math.min(margin,DOC_BACKDROP_TAIL))return;const nextTop=Math.max(0,Math.floor(visTop-bleed));const limit=Math.max(Math.ceil(visBottom),pageContentBottom()+DOC_BACKDROP_TAIL);const nextBottom=Math.min(Math.ceil(visBottom+bleed),limit);const nextHeight=Math.max(1,nextBottom-nextTop);if(nextTop===__mkDocBackdropTop&&nextHeight===__mkDocBackdropHeight)return;__mkDocBackdropTop=nextTop;__mkDocBackdropHeight=nextHeight;try{bd.style.setProperty('--mk-msb-top',`${nextTop}px`);bd.style.setProperty('--mk-msb-height',`${nextHeight}px`);}catch(_){}}
function scheduleDocumentBackdrop(){if(!__mkDocBackdropOn||__mkDocBackdropRaf)return;__mkDocBackdropRaf=requestAnimationFrame(()=>{__mkDocBackdropRaf=0;placeDocumentBackdrop(false);});}
function syncDocumentBackdrop(bd,active){if(!isIOSWebKitTouch||!bd)return;const on=!!active;if(on===__mkDocBackdropOn)return;__mkDocBackdropOn=on;__mkDocBackdropTop=-1;__mkDocBackdropHeight=-1;if(on){requestAnimationFrame(()=>{if(!__mkDocBackdropOn)return;placeDocumentBackdrop(true);if(bd.classList)bd.classList.add(DOC_BACKDROP_CLASS);});if(!__mkDocBackdropBound){__mkDocBackdropBound=true;window.addEventListener('scroll',scheduleDocumentBackdrop,{passive:true});window.addEventListener('resize',scheduleDocumentBackdrop,{passive:true});if(window.visualViewport){try{window.visualViewport.addEventListener('resize',scheduleDocumentBackdrop,{passive:true});}catch(_){}
try{window.visualViewport.addEventListener('scroll',scheduleDocumentBackdrop,{passive:true});}catch(_){}}}}else if(bd.classList){bd.classList.remove(DOC_BACKDROP_CLASS);}}
let __mkMaskRaf=0;let __mkLastMaskKey='';function scheduleBackdropMask(){return;}
function syncMobileHeaderSearchActions(){try{const input=getHeaderSearchInput();if(input&&!input.value&&!hasCheapSearchOpenSignal())return;const form=getHeaderSearchForm();if(!form)return;const formRect=form.getBoundingClientRect();if(!Number.isFinite(formRect.width)||formRect.width<120)return;const visible=qa('button, label, a, [role="button"]',form).filter((el)=>{try{if(!el||!el.getBoundingClientRect)return false;if(el.dataset&&el.dataset.mkMobileSearchActionHidden==='1')return false;if(el.closest('.md-search__output, .mk-search-history, .mk-search-suggest'))return false;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity||1)===0)return false;const r=el.getBoundingClientRect();return Number.isFinite(r.width)&&Number.isFinite(r.height)&&r.width>14&&r.height>14;}catch(_){return false;}});const rightControls=visible.map((el)=>({el,rect:el.getBoundingClientRect()})).filter((x)=>((x.rect.left+x.rect.right)/2)>(formRect.left+formRect.width*0.62)).sort((a,b)=>a.rect.left-b.rect.left);if(rightControls.length<=1)return;const keep=rightControls[rightControls.length-1].el;rightControls.forEach(({el})=>{if(el===keep)return;if(el.dataset&&el.dataset.mkMobileSearchActionHidden==='1')return;try{el.style.setProperty('display','none','important');}catch(_){}
try{el.style.setProperty('pointer-events','none','important');}catch(_){}
try{el.dataset.mkMobileSearchActionHidden='1';}catch(_){}});try{keep.removeAttribute('title');}catch(_){}
try{keep.removeAttribute('aria-label');}catch(_){}
try{keep.setAttribute('data-mk-clear-tooltip-killed','1');}catch(_){}
try{keep.style.setProperty('-webkit-touch-callout','none','important');}catch(_){}
try{keep.style.setProperty('-webkit-user-select','none','important');}catch(_){}
try{keep.style.setProperty('user-select','none','important');}catch(_){}}catch(_){}}
function suppressHeaderSearchClearTooltip(){try{qa('.md-header [title="Clear"], .md-header [aria-label="Clear"], .md-header [title="clear"], .md-header [aria-label="clear"]').forEach((el)=>{try{el.removeAttribute('title');}catch(_){}
try{el.removeAttribute('aria-label');}catch(_){}
try{el.setAttribute('data-mk-clear-tooltip-killed','1');}catch(_){}
try{el.style.setProperty('-webkit-touch-callout','none','important');}catch(_){}
try{el.style.setProperty('-webkit-user-select','none','important');}catch(_){}
try{el.style.setProperty('user-select','none','important');}catch(_){}});}catch(_){}
try{const shell=getHeaderSearchShell()||q('.md-header .md-search')||document;qa('button, [role="button"], label, a',shell).forEach((el)=>{try{const title=String(el.getAttribute&&(el.getAttribute('title')||'')||'').trim().toLowerCase();const aria=String(el.getAttribute&&(el.getAttribute('aria-label')||'')||'').trim().toLowerCase();if(title==='clear'||aria==='clear'){try{el.removeAttribute('title');}catch(_){}
try{el.removeAttribute('aria-label');}catch(_){}
try{el.setAttribute('data-mk-clear-tooltip-killed','1');}catch(_){}
try{el.style.setProperty('-webkit-touch-callout','none','important');}catch(_){}
try{el.style.setProperty('-webkit-user-select','none','important');}catch(_){}
try{el.style.setProperty('user-select','none','important');}catch(_){}}}catch(_){}});}catch(_){}}
function cleanHeaderTitleText(s){return String(s||'').replace(/\s+-\s+BSc EOR Wiki\s*$/i,'').replace(/\u00B6/g,'').replace(/¶/g,'').replace(/\s+/g,' ').trim();}
function readCurrentPageTitle(){if(q('[data-wiki-home]'))return'BSc EOR Wiki';const h1=q('article.md-content__inner h1')||q('.md-content__inner h1')||q('main h1');if(h1&&h1.querySelector('.katex, .arithmatex, mjx-container'))return cleanHeaderTitleText(document.title)||'BSc EOR Wiki';let raw=(h1&&h1.textContent)?h1.textContent:document.title;if(h1&&h1.querySelector('br, button, a')){const name=h1.cloneNode(true);name.querySelectorAll('br, button, .headerlink, .course-title-actions').forEach(el=>el.replaceWith(' '));raw=name.textContent.trim()||raw;}
return cleanHeaderTitleText(raw)||'BSc EOR Wiki';}
function headerTitleNodes(){const titleRoot=q('.md-header [data-md-component="header-title"]');if(!titleRoot)return null;const topics=qa('.md-header__topic',titleRoot);const siteTopic=topics[0]||titleRoot;const pageTopic=q('[data-md-component="header-topic"]',titleRoot)||topics[1]||null;const siteEllipsis=q('.md-ellipsis',siteTopic)||siteTopic;const pageEllipsis=pageTopic?(q('.md-ellipsis',pageTopic)||pageTopic):null;return{titleRoot,siteTopic,pageTopic,siteEllipsis,pageEllipsis,topics};}
let __mkHeaderScrollY=null;try{window.addEventListener('scroll',()=>{__mkHeaderScrollY=window.scrollY||window.pageYOffset||0;},{passive:true,capture:true});}catch(_){}
function headerKnownScrollY(){return __mkHeaderScrollY==null?0:__mkHeaderScrollY;}
function syncMobileHeaderTitleSwap(){const nodes=headerTitleNodes();if(!nodes)return;const{titleRoot,siteEllipsis,pageEllipsis,topics}=nodes;const rememberedSiteTitle=cleanHeaderTitleText(titleRoot.getAttribute('data-mk-site-title')||__mkHeaderTitleSwapState.siteTitle||(siteEllipsis&&siteEllipsis.textContent)||titleRoot.textContent||'BSc EOR Wiki')||'BSc EOR Wiki';if(!__mkHeaderTitleSwapState.siteTitle){__mkHeaderTitleSwapState.siteTitle=rememberedSiteTitle;}
const pageTitle=readCurrentPageTitle();if(pageTitle){__mkHeaderTitleSwapState.pageTitle=pageTitle;__mkHeaderTitleSwapState.lastPageTitle=pageTitle;}
const safePageTitle=__mkHeaderTitleSwapState.pageTitle||__mkHeaderTitleSwapState.lastPageTitle||rememberedSiteTitle;const scrolled=headerKnownScrollY()>24;const activeText=scrolled?safePageTitle:rememberedSiteTitle;try{titleRoot.setAttribute('data-mk-site-title',rememberedSiteTitle);}catch(_){}
try{titleRoot.setAttribute('data-mk-page-title',safePageTitle);}catch(_){}
try{titleRoot.setAttribute('title',activeText);}catch(_){}
try{if(siteEllipsis&&cleanHeaderTitleText(siteEllipsis.textContent)!==rememberedSiteTitle){siteEllipsis.textContent=rememberedSiteTitle;}
if(siteEllipsis)siteEllipsis.setAttribute('title',rememberedSiteTitle);}catch(_){}
try{if(pageEllipsis&&cleanHeaderTitleText(pageEllipsis.textContent)!==safePageTitle){pageEllipsis.textContent=safePageTitle;}
if(pageEllipsis)pageEllipsis.setAttribute('title',safePageTitle);}catch(_){}
if(!pageEllipsis&&topics&&topics.length){const fallback=topics[topics.length-1];const fallbackTextNode=q('.md-ellipsis',fallback)||fallback;try{if(fallbackTextNode&&cleanHeaderTitleText(fallbackTextNode.textContent)!==activeText){fallbackTextNode.textContent=activeText;}
if(fallbackTextNode)fallbackTextNode.setAttribute('title',activeText);}catch(_){}}}
function installHeaderTitleSwapOnly(){if(window.__mkHeaderTitleSwapOnlyInstalledV1){syncMobileHeaderTitleSwap();return;}
window.__mkHeaderTitleSwapOnlyInstalledV1=true;let raf=0;let lastScrolledState=null;const runNow=(force)=>{if(!force){const scrolled=headerKnownScrollY()>24;if(lastScrolledState===scrolled)return;lastScrolledState=scrolled;}
if(raf)return;raf=requestAnimationFrame(()=>{raf=0;try{syncMobileHeaderTitleSwap();}catch(_){}});};const run=()=>runNow(false);const runForce=()=>{lastScrolledState=null;runNow(true);};window.addEventListener('scroll',run,{passive:true});let swapWidth=-1;window.addEventListener('resize',()=>{const width=window.innerWidth;if(width===swapWidth)return;const first=swapWidth<0;swapWidth=width;if(!first)runForce();},{passive:true});window.addEventListener('orientationchange',runForce,{passive:true});try{let moTimer=0;const mo=new MutationObserver(()=>{if(moTimer)return;moTimer=window.setTimeout(()=>{moTimer=0;runForce();},120);});const watchRoots=[q('.md-header [data-md-component="header-title"]'),q('main.md-main')].filter(Boolean);watchRoots.forEach((node)=>mo.observe(node,{childList:true,subtree:true,characterData:true}));}catch(_){}
[0,120,420,1200].forEach((ms)=>setTimeout(runForce,ms));}
function repairInlineMathPaint(){try{const root=q('article.md-content__inner');if(!root)return;const nodes=qa('mjx-container:not([display="true"]), .MathJax:not(.MathJax_Display)',root);if(!nodes.length)return;nodes.forEach((el)=>{try{el.style.opacity='0.999';el.style.transform='translateZ(0)';el.style.webkitTransform='translateZ(0)';void el.offsetHeight;requestAnimationFrame(()=>{try{el.style.opacity='';}catch(_){}});}catch(_){}});}catch(_){}}
function installInlineMathRepair(){if(window.__mkInlineMathRepairInstalledV1){repairInlineMathPaint();return;}
window.__mkInlineMathRepairInstalledV1=true;const schedule=()=>{try{clearTimeout(__mkMathRepairTimer);}catch(_){}
__mkMathRepairTimer=window.setTimeout(()=>{repairInlineMathPaint();},120);};try{window.addEventListener('scrollend',schedule,{passive:true});}catch(_){}
window.addEventListener('touchend',schedule,{passive:true});window.addEventListener('orientationchange',schedule,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)window.setTimeout(repairInlineMathPaint,80);});[80,220,480,900].forEach((ms)=>setTimeout(repairInlineMathPaint,ms));}
function ensureFixedChromeStyle(){if(document.getElementById(FIXED_CHROME_STYLE_ID))return;const st=document.createElement('style');st.id=FIXED_CHROME_STYLE_ID;st.textContent=`@media (max-width: 900px), (pointer: coarse){
  html.${MOBILE_CHROME_CLASS}{
    /* Same defaults as the first-paint copy in overrides/main.html, so injecting
       this style before the first measurement does not move the page (QA Q-004). */
    --mk-mobile-header-h: 54px;
    --mk-mobile-tabs-h: 48px;
    --mk-mobile-chrome-h: 102px;
    scroll-padding-top: calc(var(--mk-mobile-chrome-h) + 12px);
  }
  html.${MOBILE_CHROME_CLASS} body{
    scroll-padding-top: calc(var(--mk-mobile-chrome-h) + 12px);
  }
  html.${MOBILE_CHROME_CLASS} .md-header{
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    z-index: 10040 !important;
    transform: none !important;
    -webkit-transform: none !important;
    will-change: auto !important;
  }
  html.${MOBILE_CHROME_CLASS} .md-header__inner,
  html.${MOBILE_CHROME_CLASS} .md-header [data-md-component="header-title"]{
    min-width: 0 !important;
  }
  html.${MOBILE_CHROME_CLASS} .md-header [data-md-component="header-title"] .md-ellipsis{
    display: block !important;
    min-width: 0 !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    white-space: nowrap !important;
  }
  html.${MOBILE_CHROME_CLASS} .md-tabs{
    position: fixed !important;
    top: var(--mk-mobile-header-h, 56px) !important;
    left: 0 !important;
    right: 0 !important;
    z-index: 10039 !important;
  }
  html.${MOBILE_CHROME_CLASS} .md-container{
    padding-top: var(--mk-mobile-chrome-h, 56px) !important;
  }
  html.${MOBILE_CHROME_CLASS} .md-main{
    margin-top: 0 !important;
  }
  html.${MOBILE_CHROME_CLASS} #current-course-bar{
    top: var(--mk-mobile-chrome-h, 56px) !important;
    z-index: 10020 !important;
  }
  html.${MOBILE_CHROME_CLASS} article :is(h1,h2,h3,h4,h5,h6,[id]){
    scroll-margin-top: calc(var(--mk-mobile-chrome-h, 56px) + 12px) !important;
  }
}`;document.head.appendChild(st);}
function syncMobileChromeMetrics(){if(!isMobile)return;ensureFixedChromeStyle();const html=document.documentElement;if(html&&html.classList&&!html.classList.contains(MOBILE_CHROME_CLASS))html.classList.add(MOBILE_CHROME_CLASS);if(__mkSearchBackdropLatch)return;const layoutHeight=(el)=>{try{if(!el||window.getComputedStyle(el).display==='none')return 0;return Math.max(0,Math.round(el.getBoundingClientRect().height)||0);}catch(_){return 0;}};const headerH=Math.min(Math.max(48,layoutHeight(q('.md-header'))),88);const tabsH=Math.min(layoutHeight(q('.md-tabs')),80);const total=headerH+tabsH;if(headerH===__mkLastHeaderH&&tabsH===__mkLastTabsH&&total===__mkLastTotalH)return;__mkLastHeaderH=headerH;__mkLastTabsH=tabsH;__mkLastTotalH=total;try{html.style.setProperty('--mk-mobile-header-h',`${headerH}px`);}catch(_){}
try{html.style.setProperty('--mk-mobile-chrome-h',`${total}px`);}catch(_){}}
function scheduleMobileChromeSync(){if(__mkChromeSyncRaf)return;__mkChromeSyncRaf=requestAnimationFrame(()=>{__mkChromeSyncRaf=0;syncMobileChromeMetrics();});}
function installFixedChromeSafe(){ensureFixedChromeStyle();if(window.__mkFixedChromeSafeInstalledV2){scheduleMobileChromeSync();return;}
window.__mkFixedChromeSafeInstalledV2=true;let chromeSyncWidth=-1;const widthChanged=()=>{const width=window.innerWidth;if(width===chromeSyncWidth)return;chromeSyncWidth=width;scheduleMobileChromeSync();};window.addEventListener('resize',widthChanged,{passive:true});window.addEventListener('orientationchange',scheduleMobileChromeSync,{passive:true});let observed=false;try{const chromeNodes=[q('.md-header'),q('.md-tabs')].filter(Boolean);if(window.ResizeObserver&&chromeNodes.length){const ro=new ResizeObserver(()=>{chromeSyncWidth=window.innerWidth;syncMobileChromeMetrics();});chromeNodes.forEach((node)=>ro.observe(node));observed=true;}else{const mo=new MutationObserver(()=>scheduleMobileChromeSync());chromeNodes.forEach((node)=>mo.observe(node,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']}));}}catch(_){}
if(observed)window.addEventListener('load',scheduleMobileChromeSync,{once:true});else[0,60,180,420,900,1400,2200].forEach((ms)=>setTimeout(scheduleMobileChromeSync,ms));}
function focusSearchInputNow(){const input=getHeaderSearchInput();if(!input)return false;try{if(document.activeElement===input)return true;input.focus({preventScroll:true});try{const v=input.value||'';input.setSelectionRange(v.length,v.length);}catch(_){}
return true;}catch(_){try{input.focus();return true;}catch(_){return false;}}}
function focusSearchInputIfOpen(toggle){if(!toggle||!toggle.checked)return false;return focusSearchInputNow();}
function isHeaderSearchCloseTarget(target){try{const label=target&&target.closest&&target.closest('.md-search__form .md-search__icon[for="__search"]');return!!(label&&label.closest('.md-header .md-search'));}catch(_){return false;}}
function syncBackdrop(){ensureStyle();const bd=ensureBackdrop();const pageSearchFocused=isPageLocalSearchFocused();const reallyActive=!pageSearchFocused&&isSearchActive();const toggleEl=getSearchToggle();const toggleOpen=!pageSearchFocused&&!!(toggleEl&&toggleEl.checked);if(pageSearchFocused)__mkSearchBackdropLatch=false;else if(reallyActive||toggleOpen)__mkSearchBackdropLatch=true;else if(hasExplicitSearchClose()||!hasSearchActiveGrace())__mkSearchBackdropLatch=false;const active=reallyActive||toggleOpen||__mkSearchBackdropLatch;const shell=getHeaderSearchShell();const header=q('.md-header');const fixedChromeOn=!!(document.documentElement&&document.documentElement.classList&&document.documentElement.classList.contains(MOBILE_CHROME_CLASS));let zBd;let zShell=0;if(active&&shell){const zBase=fixedChromeOn?phoneVeilBase():Math.max(cssZ(q('#lp-mobile-sheet'))||0,cssZ(q('#lp-mobile-backdrop'))||0,cssZ(q('#lp-map-modal'))||0,cssZ(q('#mm-modal'))||0,cssZ(header)||0,10000);zBd=zBase+10;zShell=zBd+1;}else{zBd=10030;}
const sig=[active?1:0,fixedChromeOn?1:0,shell?1:0,zBd,zShell].join('|');if(sig===__mkLastSyncSig)return;__mkLastSyncSig=sig;const becameActive=active&&!__mkLastSyncActive;__mkLastSyncActive=active;bd.style.zIndex=String(zBd);bd.style.display=active?'block':'none';syncDocumentBackdrop(bd,active);if(active){try{bd.style.opacity='1';}catch(_){}
try{bd.style.pointerEvents='none';}catch(_){}
if(shell&&shell.style){try{shell.style.pointerEvents='';}catch(_){}
try{shell.style.opacity='';}catch(_){}}
if(shell&&shell.setAttribute){try{shell.setAttribute(FORCE_ACTIVE_ATTR,'1');}catch(_){}}
suppressHeaderSearchClearTooltip();}else{try{bd.style.opacity='';}catch(_){}
try{bd.style.pointerEvents='none';}catch(_){}
if(shell&&shell.removeAttribute){try{shell.removeAttribute(FORCE_ACTIVE_ATTR);}catch(_){}}}
const ov=(shell&&q('.md-search__overlay',shell))||q('.md-header .md-search__overlay')||q('.md-search__overlay');if(ov&&ov.style){if(ov.style.display==='none')ov.style.display='';ov.style.pointerEvents='none';ov.style.background='transparent';ov.style.backdropFilter='none';ov.style.webkitBackdropFilter='none';}
if(active&&shell){if(fixedChromeOn&&header&&header.style){try{header.style.setProperty('z-index',String(zShell),'important');}catch(_){}
try{shell.style.setProperty('z-index',String(zShell+1),'important');}catch(_){}}else{try{shell.style.zIndex=String(zShell);}catch(_){}}}else{if(fixedChromeOn&&header&&header.style){try{header.style.removeProperty('z-index');}catch(_){}}
if(shell&&shell.style){try{shell.style.removeProperty('z-index');}catch(_){}}}
if(becameActive){const html=document.documentElement;if(!fixedChromeOn||toggleOpen||html.classList.contains('md-search--active'))focusSearchInputNow();startSearchOpenReassertLoop();}
if(!active)pinFixedChromeToVisualViewport();else if(!__mkReassertRaf)requestAnimationFrame(pinFixedChromeToVisualViewport);scheduleBackdropMask();}
function reassertSearchOpenClassIfLatched(){if(!__mkSearchBackdropLatch)return;const toggle=getSearchToggle();if(!toggle||!toggle.checked)return;try{const shell=getHeaderSearchShell();if(shell&&shell.classList&&!shell.classList.contains('md-search--active'))shell.classList.add('md-search--active');const html=document.documentElement;const body=document.body;if(html&&html.classList&&!html.classList.contains('md-search--active'))html.classList.add('md-search--active');if(body&&body.classList&&!body.classList.contains('md-search--active'))body.classList.add('md-search--active');}catch(_){}}
function pinFixedChromeToVisualViewport(){if(!isMobile)return;if(!__mkSearchBackdropLatch&&__mkLastChromeOffset===0)return;let want=0;if(__mkSearchBackdropLatch){const vp=window.visualViewport;want=vp&&Number.isFinite(vp.offsetTop)?Math.max(0,Math.round(vp.offsetTop)):0;}
if(want===__mkLastChromeOffset)return;__mkLastChromeOffset=want;const header=q('.md-header');const tabs=q('.md-tabs');if(header&&header.style){if(want>0){try{header.style.setProperty('transform',`translateY(${want}px) translateZ(0)`,'important');}catch(_){}}
else{try{header.style.removeProperty('transform');}catch(_){}}}
if(tabs&&tabs.style){if(want>0){try{tabs.style.setProperty('transform',`translateY(${want}px)`,'important');}catch(_){}}
else{try{tabs.style.removeProperty('transform');}catch(_){}}}}
function startSearchOpenReassertLoop(){__mkReassertUntil=Date.now()+1500;if(__mkReassertRaf)return;const tick=()=>{__mkReassertRaf=0;if(!__mkSearchBackdropLatch||Date.now()>__mkReassertUntil)return;reassertSearchOpenClassIfLatched();pinFixedChromeToVisualViewport();__mkReassertRaf=requestAnimationFrame(tick);};__mkReassertRaf=requestAnimationFrame(tick);}
function isCourseSearchUiTarget(t){try{return!!(t&&t.closest&&t.closest('#course-search-form, #course-search-input, #course-search-results, #csr-courseassist-dropdown, .csr-courseassist, .csr-courseassist-dropdown, .csr-courseassist-item, .csr-courseassist-note, .csr-courseassist-footer'));}catch(_){return false;}}
function hardClearSearchActiveState(){try{__mkSearchBackdropLatch=false;clearSearchActiveGrace();const shell=getHeaderSearchShell();if(shell&&shell.classList)shell.classList.remove('md-search--active');if(shell&&shell.classList)shell.classList.remove('mk-hsf-open');if(shell&&shell.removeAttribute){try{shell.removeAttribute(FORCE_ACTIVE_ATTR);}catch(_){}}
const html=document.documentElement;const body=document.body;if(html&&html.classList)html.classList.remove('md-search--active');if(html&&html.classList)html.classList.remove('mk-hsf-open');if(body&&body.classList)body.classList.remove('md-search--active');}catch(_){}}
function closeSearchIfTapOutside(e){try{if(!__mkSearchBackdropLatch&&!hasCheapSearchOpenSignal())return;if(!isSearchActive())return;const t=e&&e.target;if(t&&t.closest&&t.closest('.md-search'))return;if(t&&t.closest&&t.closest('label[for="__search"], label[for="__search"] *'))return;if(isCourseSearchUiTarget(t)){const toggle=getSearchToggle();if(toggle){try{toggle.checked=false;}catch(_){}
hardClearSearchActiveState();try{toggle.dispatchEvent(new Event('change',{bubbles:true}));}catch(_){}}
syncBackdrop();return;}
try{e&&e.preventDefault&&e.preventDefault();}catch(_){}
try{e&&e.stopImmediatePropagation&&e.stopImmediatePropagation();}catch(_){}
try{e&&e.stopPropagation&&e.stopPropagation();}catch(_){}
__mkSearchDismissSuppressUntil=Date.now()+420;const toggle=getSearchToggle();if(!toggle)return;toggle.checked=false;hardClearSearchActiveState();toggle.dispatchEvent(new Event('change',{bubbles:true}));try{document.activeElement&&document.activeElement.blur&&document.activeElement.blur();}catch(_){}
syncBackdrop();}catch(_){}}
function installBackdropSync(){const bindToggle=()=>{const toggle=getSearchToggle();if(!toggle||toggle.dataset.mkBackdropSyncBoundV4==='1')return;toggle.dataset.mkBackdropSyncBoundV4='1';toggle.addEventListener('change',()=>{if(toggle.checked){markSearchActiveGrace(1600);__mkSearchBackdropLatch=true;}
else{hardClearSearchActiveState();}
syncBackdrop();if(toggle.checked){focusSearchInputIfOpen(toggle);requestAnimationFrame(()=>{if(!toggle.checked)return;markSearchActiveGrace(1600);focusSearchInputIfOpen(toggle);scheduleBackdropMask();});[40,120,260,520].forEach((ms)=>setTimeout(()=>{if(!toggle.checked)return;markSearchActiveGrace(1200);syncBackdrop();focusSearchInputIfOpen(toggle);scheduleBackdropMask();},ms));}},{passive:true});};bindToggle();if(window.__mkBackdropSyncDocV4)return;window.__mkBackdropSyncDocV4=true;try{window.__mkUiGuardOwnsSearchScroll=true;}catch(_){}
document.addEventListener('pointerdown',(e)=>{try{if(!__mkSearchBackdropLatch&&!hasCheapSearchOpenSignal())return;const t=e&&e.target;if(!t||!t.closest)return;if(isHeaderSearchCloseTarget(t)&&getSearchToggle()?.checked)return;const inner=getHeaderSearchInner();if(!inner||!t.closest('.md-search__inner')||!inner.contains(t))return;if(isSearchDropdownUi(t))return;markSearchActiveGrace(960);focusSearchInputNow();scheduleBackdropMask();}catch(_){}},true);document.addEventListener('focusin',(e)=>{try{const t=e&&e.target;if(!t||!t.closest)return;if(!t.closest('.md-header .md-search')){if(__mkSearchBackdropLatch&&isPageLocalSearchFocused())syncBackdrop();return;}
markSearchActiveGrace(1400);suppressHeaderSearchClearTooltip();syncMobileHeaderSearchActions();syncBackdrop();scheduleBackdropMask();}catch(_){}},true);document.addEventListener('input',(e)=>{try{const t=e&&e.target;if(!t||!t.matches||!t.matches('input[data-md-component="search-query"]'))return;if(!isHeaderSearchShell(t.closest('.md-search')))return;if(!e.isTrusted&&!String(t.value||'').trim())return;markSearchActiveGrace(1600);suppressHeaderSearchClearTooltip();syncMobileHeaderSearchActions();syncBackdrop();scheduleBackdropMask();}catch(_){}},true);const mo=new MutationObserver(()=>{reassertSearchOpenClassIfLatched();syncBackdrop();});try{mo.observe(document.documentElement,{attributes:true,attributeFilter:['class']});}catch(_){}
try{mo.observe(document.body,{attributes:true,attributeFilter:['class']});}catch(_){}
try{const sh=getHeaderSearchShell();if(sh)mo.observe(sh,{attributes:true,attributeFilter:['class']});}catch(_){}
window.addEventListener('resize',()=>{pinFixedChromeToVisualViewport();scheduleBackdropMask();},{passive:true});window.addEventListener('orientationchange',()=>{pinFixedChromeToVisualViewport();scheduleBackdropMask();},{passive:true});window.addEventListener('scroll',pinFixedChromeToVisualViewport,{passive:true});if(window.visualViewport){try{window.visualViewport.addEventListener('resize',()=>{pinFixedChromeToVisualViewport();if(__mkSearchBackdropLatch||hasCheapSearchOpenSignal())scheduleBackdropMask();},{passive:true});window.visualViewport.addEventListener('scroll',()=>{pinFixedChromeToVisualViewport();},{passive:true});}catch(_){}}
try{const searchRoot=getHeaderSearchShell();if(searchRoot){const mo2=new MutationObserver(()=>{});mo2.observe(searchRoot,{childList:true,subtree:true,attributes:true});}}catch(_){}
try{const mo3=new MutationObserver(()=>{if(__mkSearchBackdropLatch||hasCheapSearchOpenSignal()){syncBackdrop();scheduleBackdropMask();}});mo3.observe(document.body||document.documentElement,{childList:true,subtree:true});}catch(_){}
document.addEventListener('click',(e)=>{if(Date.now()>=__mkSearchDismissSuppressUntil)return;try{e.preventDefault();}catch(_){}
try{e.stopImmediatePropagation();}catch(_){}
try{e.stopPropagation();}catch(_){}},true);requestAnimationFrame(syncBackdrop);[80,220,480,900,1400].forEach((ms)=>setTimeout(()=>{syncBackdrop();scheduleBackdropMask();},ms));syncBackdrop();document.addEventListener('pointerdown',closeSearchIfTapOutside,true);}
function repairScrollLockIfInactiveSearch(){try{const html=document.documentElement;const body=document.body;const stale=!!document.querySelector('[data-md-scrollfix]')||(html&&html.classList&&html.classList.contains('md-search--active'))||(body&&body.classList&&body.classList.contains('md-search--active'))||(body&&body.style&&body.style.position==='fixed');if(!stale)return;const toggle=getSearchToggle();const shell=getHeaderSearchInner()||getHeaderSearchShell();const uiVisible=()=>{try{if(!shell)return false;const cs=window.getComputedStyle(shell);if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity||1)===0)return false;const r=shell.getBoundingClientRect();return!!(r&&r.width>30&&r.height>30);}catch(_){return false;}};if(toggle&&toggle.checked&&uiVisible())return;forceCloseSearchUI();hardUnlockScroll();setNoSearchSlide(false);}catch(_){}}
function hardUnlockScroll(){try{const html=document.documentElement;const body=document.body;const top=body&&body.style?body.style.top:"";const lockedY=top&&/-?\d+px/.test(top)?Math.abs(parseInt(top,10)):0;qa('[data-md-scrollfix]').forEach((el)=>{try{el.removeAttribute('data-md-scrollfix');}catch(_){}});try{html&&html.removeAttribute&&html.removeAttribute('data-md-scrollfix');}catch(_){}
try{body&&body.removeAttribute&&body.removeAttribute('data-md-scrollfix');}catch(_){}
const cls=['md-search--active','md-dialog--active','md-overlay--active','md-sidebar--active','md-nav--active'];cls.forEach((c)=>{try{html&&html.classList&&html.classList.remove(c);}catch(_){}});cls.forEach((c)=>{try{body&&body.classList&&body.classList.remove(c);}catch(_){}});const clear=(el)=>{if(!el||!el.style)return;['overflow','overflow-x','overflow-y','position','top','left','right','bottom','height','width','touch-action','padding-right','margin-right','transform','transition','animation','-webkit-overflow-scrolling'].forEach((p)=>{try{el.style.removeProperty(p);}catch(_){}});};clear(html);clear(body);qa('.md-container, .md-main, .md-content, .md-grid, .md-page').forEach(clear);if(lockedY>0){try{window.scrollTo(0,lockedY);}catch(_){}}
const list=(getHeaderSearchOutput()&&q('.md-search-result__list',getHeaderSearchOutput()))||q('.md-header .md-search-result__list');if(list&&list.style){try{list.style.removeProperty('display');}catch(_){}}
const overlay=(getHeaderSearchShell()&&q('.md-search__overlay',getHeaderSearchShell()))||q('.md-header .md-search__overlay');if(overlay&&overlay.style){try{overlay.style.removeProperty('display');}catch(_){}}
clearSearchActiveGrace();__mkSearchBackdropLatch=false;try{const active=document.activeElement;if(!isCourseSearchUiTarget(active))active&&active.blur&&active.blur();}catch(_){}}catch(_){}}
function forceCloseSearchUI(){try{const t=getSearchToggle();if(t){try{t.checked=false;}catch(_){}
try{t.dispatchEvent(new Event('change',{bubbles:true}));}catch(_){}}
hardClearSearchActiveState();}catch(_){}}
function forceCloseDrawerUI(){try{const t=q('input.md-toggle[data-md-toggle="drawer"]')||q('input#__drawer')||q('#__drawer');if(t){try{t.checked=false;}catch(_){}
clearSearchActiveGrace();try{t.dispatchEvent(new Event('change',{bubbles:true}));}catch(_){}}}catch(_){}}
function setNoSearchSlide(on){try{const html=document.documentElement;if(!html||!html.classList)return;if(on)html.classList.add('mk-no-search-slide');else html.classList.remove('mk-no-search-slide');}catch(_){}}
function bfcacheHardReset(){try{setNoSearchSlide(false);forceCloseSearchUI();forceCloseDrawerUI();hardUnlockScroll();syncMobileHeaderTitleSwap();repairInlineMathPaint();syncBackdrop();}catch(_){}}
function installSearchSlideGuard(){if(window.__mkSearchSlideGuardInstalled)return;window.__mkSearchSlideGuardInstalled=true;document.addEventListener('pointerdown',(e)=>{try{if(!isMobile)return;const t=e&&e.target;if(!t||!t.closest)return;const isSearchTrigger=!!t.closest('.md-search__form, .md-search__input, label[for="__search"], label[for="__search"] *,'+'button[aria-label*="Search"], a[aria-label*="Search"], .md-header__button[for="__search"]');if(isSearchTrigger){if(document.documentElement.classList.contains(MOBILE_CHROME_CLASS))phoneVeilBase();setNoSearchSlide(true);setTimeout(()=>{try{if(!isSearchActive())setNoSearchSlide(false);}catch(_){}},700);}}catch(_){}},true);}
function cleanupArticleNoise(){try{const inner=q('article.md-content__inner');if(!inner)return;const cls=qa('.lp-course-lecture',inner);if(cls.length>1){for(let i=1;i<cls.length;i++)cls[i].remove();}
const h1=q('h1',inner);if(h1){let prev=h1.previousSibling;while(prev&&prev.nodeType===3&&!(prev.textContent||'').trim())prev=prev.previousSibling;const isNoiseText=(t)=>{const s=String(t||'').trim();if(!s)return false;if(!s.startsWith('..'))return false;if(!/Year-\d+/i.test(s))return false;if(s.length>90)return false;return true;};if(prev&&prev.nodeType===3&&isNoiseText(prev.textContent))prev.remove();if(prev&&prev.nodeType===1){const txt=(prev.textContent||'').trim();if(isNoiseText(txt)&&prev.tagName!=='A')prev.remove();}}}catch(_){}}
function toggleInputById(id){if(!id)return false;const input=document.getElementById(id);if(!input)return false;const type=String(input.type||'').toLowerCase();if(type==='checkbox'){input.checked=!input.checked;input.dispatchEvent(new Event('change',{bubbles:true}));return true;}
if(type==='radio'){input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));return true;}
return false;}
function isPaletteToggleUi(el){try{if(!el||!el.closest)return false;if(el.closest('label[for="__palette"], .md-header__button[for="__palette"], [data-md-component="palette"]'))return true;const opt=el.closest('.md-header__option');return!!(opt&&opt.querySelector&&opt.querySelector('label[for="__palette"], .md-header__button[for="__palette"], [data-md-component="palette"]'));}catch(_){return false;}}
function getActionCandidate(target){if(!target||!target.closest)return null;if(isPaletteToggleUi(target))return null;const a=target.closest('a[href]');if(a&&canNavigate(a))return{kind:'a',el:a};const label=target.closest('label[for]');if(label){const fid=label.getAttribute('for')||'';if(fid)return{kind:'label',el:label,forId:fid};}
const btn=target.closest('button');if(btn)return{kind:'button',el:btn};const rb=target.closest('[role="button"]');if(rb)return{kind:'role',el:rb};return null;}
function installTapFallback(){if(window.__mkTapFallbackV3)return;window.__mkTapFallbackV3=true;const TAP_MAX_MOVE=12;const TAP_MAX_TIME=650;const CLICK_WAIT=90;const ROUTER_WAIT=320;let down=null;let lastClickToken=0;let suppressUntil=0;let suppressRoot=null;let suppressForId="";window.addEventListener('click',(e)=>{const now=Date.now();const tgt=e&&e.isTrusted&&e.target;const inRoot=!!(suppressRoot&&tgt&&suppressRoot.contains(tgt));const isToggledInput=!!(suppressForId&&tgt&&(tgt.id===suppressForId));if(now<suppressUntil&&(inRoot||isToggledInput)){try{e.preventDefault();}catch(_){}
try{e.stopImmediatePropagation();}catch(_){}
try{e.stopPropagation();}catch(_){}
return;}
lastClickToken=Date.now();},true);window.addEventListener('pointerdown',(e)=>{try{if(!e||e.button!==0)return;if(e.isPrimary===false){down=null;return;}
const cand=getActionCandidate(e.target);if(!cand){down=null;return;}
if(isInExemptUi(cand.el)){down=null;return;}
const searchLabel=cand.kind==='label'&&cand.forId==='__search';down={cand,id:e.pointerId,x:e.clientX,y:e.clientY,ts:Date.now(),clickToken:lastClickToken,dropdownDismissToken:Number(window.__mkDropdownDismissToken||0),searchChecked:searchLabel?!!getSearchToggle()?.checked:null,searchCloseToken:searchLabel?Number(window.__mkHeaderSearchCloseToken||0):null};}catch(_){down=null;}},true);window.addEventListener('pointermove',e=>{if(down&&e.pointerId===down.id&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>TAP_MAX_MOVE)down=null;},{capture:true,passive:true});window.addEventListener('pointercancel',()=>{down=null;},true);window.addEventListener('pointerup',(e)=>{try{if(!down||e.pointerId!==down.id)return;const now=Date.now();const dt=now-down.ts;const dx=Math.abs((e.clientX||0)-down.x);const dy=Math.abs((e.clientY||0)-down.y);const cand=down.cand;const dropdownDismissToken=down.dropdownDismissToken;const clickTokenAtDown=down.clickToken;const searchCheckedAtDown=down.searchChecked;const searchCloseTokenAtDown=down.searchCloseToken;down=null;if(!cand||!cand.el)return;if(dt>TAP_MAX_TIME)return;if(dx>TAP_MAX_MOVE||dy>TAP_MAX_MOVE)return;setTimeout(()=>{try{if(lastClickToken!==clickTokenAtDown)return;if(dropdownDismissToken!==Number(window.__mkDropdownDismissToken||0))return;if(searchCloseTokenAtDown!==null&&Number(window.__mkHeaderSearchCloseToken||0)!==searchCloseTokenAtDown)return;if(searchCheckedAtDown!==null){const toggle=getSearchToggle();if(toggle&&!!toggle.checked!==searchCheckedAtDown)return;}
if(cand.kind==='a'){const a=cand.el;const href=a.getAttribute('href')||'';const abs=toAbs(href);if(isHashOnly(href)){const id=href.replace(/^#/,'');if(!id)return;try{window.location.hash='#'+id;}catch(_){}
const el=document.getElementById(id);if(el&&el.scrollIntoView){try{el.scrollIntoView({block:'start'});}catch(_){try{el.scrollIntoView();}catch(_){}}}
return;}
try{a.click();}catch(_){}
const before=stripHash(window.location.href);const target=stripHash(abs);setTimeout(()=>{try{const after=stripHash(window.location.href);if(after===before&&target&&target!==before){window.location.assign(abs);}}catch(_){}},ROUTER_WAIT);return;}
if(cand.kind==='label'){const forId=cand.forId||(cand.el.getAttribute&&cand.el.getAttribute('for'))||'';if(toggleInputById(forId)){if(String(forId)==='__search'){const toggle=getSearchToggle();if(toggle&&toggle.checked){focusSearchInputIfOpen(toggle);requestAnimationFrame(()=>{focusSearchInputIfOpen(toggle);scheduleBackdropMask();});}else{try{getHeaderSearchInput()?.blur();}catch(_){}
hardClearSearchActiveState();syncBackdrop();}}
suppressUntil=Date.now()+480;suppressRoot=cand.el;suppressForId=forId||"";lastClickToken=Date.now();return;}
try{cand.el.click();}catch(_){}
suppressUntil=Date.now()+480;suppressRoot=cand.el;suppressForId="";lastClickToken=Date.now();return;}
try{cand.el.click();}catch(_){}
suppressUntil=Date.now()+480;suppressRoot=cand.el;suppressForId="";lastClickToken=Date.now();}catch(_){}},CLICK_WAIT);}catch(_){down=null;}},true);}
function init(){setHistoryScrollAuto();installMobileThemeColorSync();installModalChin();installFixedChromeSafe();installHeaderTitleSwapOnly();installInlineMathRepair();installBackdropSync();installSearchSlideGuard();installTapFallback();repairScrollLockIfInactiveSearch();cleanupArticleNoise();suppressHeaderSearchClearTooltip();syncMobileHeaderSearchActions();syncMobileHeaderTitleSwap();repairInlineMathPaint();syncBackdrop();forceTopBurst(FORCE_TOP_DELAYS);[30,60,120,180,420,900].forEach((ms)=>setTimeout(()=>{suppressHeaderSearchClearTooltip();syncMobileHeaderSearchActions();syncMobileHeaderTitleSwap();repairInlineMathPaint();syncBackdrop();scheduleBackdropMask();},ms));}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',()=>{init();forceTopBurst([0,70,180,360]);});}else{init();forceTopBurst([0,70,180,360]);}
document.addEventListener('DOMContentSwitch',()=>{init();forceTopBurst([0,70,180,360]);});document.addEventListener('navigation:load',()=>{init();forceTopBurst([0,70,180,360]);});window.addEventListener('load',()=>{forceTopBurst([0,90,220,420]);},{passive:true});window.addEventListener('pageshow',(e)=>{__mkScrollPageAway=false;if(e&&e.persisted){preserveReadingPosition();bfcacheHardReset();}
init();forceTopBurst([0,70,180,360]);},{passive:true});})();(function installDocSheets(){if(window.MkDocSheet)return;const ios=(()=>{try{return matchMedia("(pointer: coarse)").matches&&(/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1));}catch(_){return false;}})();const sheets=[];let frame=0,watch=null;const imp=(el,prop,value)=>el.style.setProperty(prop,value,"important");const nested=el=>{for(let n=el.parentElement;n&&n!==document.body;n=n.parentElement)if(getComputedStyle(n).position!=="static")return true;return false;};const SCROLLS=/^(auto|scroll)$/;function bottomChain(win,visibleBottom){const chain=[];for(let el=win;el&&chain.length<8;){const cs=getComputedStyle(el),box=el.getBoundingClientRect();chain.push({el,scrolls:SCROLLS.test(cs.overflowY)});const edge=box.bottom-parseFloat(cs.borderBottomWidth)-parseFloat(cs.paddingBottom)-2;let next=null;for(let c=el.lastElementChild;c;c=c.previousElementSibling){const ccs=getComputedStyle(c);if(ccs.display==="none"||ccs.display==="contents"||ccs.position==="absolute"||ccs.position==="fixed"||/^(STYLE|SCRIPT|TEMPLATE)$/.test(c.tagName))continue;const end=c.getBoundingClientRect().bottom+Math.max(0,parseFloat(ccs.marginBottom)||0);if(end>=edge||(el===win&&Math.abs(end-visibleBottom)<3))next=c;break;}
el=next;}
return chain;}
function fit(entry,tail,visibleBottom){const chain=bottomChain(entry.dialog||entry.layer,visibleBottom);const scroller=chain.filter(x=>x.scrolls).pop();const target=scroller?scroller.el:(entry.dialog||entry.layer);const frameEl=entry.dialog||(chain[1]&&chain[1].el!==target?chain[1].el:null);if(entry.target===target&&entry.tail===tail){reach(entry,target,visibleBottom);return;}
const kept=target.scrollTop;unfit(entry);entry.target=target;entry.tail=tail;const before=frameEl?frameEl.getBoundingClientRect():null;set(entry,target,"padding-bottom",`calc(${getComputedStyle(target).paddingBottom} + ${tail}px)`);reach(entry,target,visibleBottom);slack(entry,target);target.scrollTop=kept;if(!frameEl||frameEl===target)return;const after=frameEl.getBoundingClientRect(),layerTop=entry.layer.getBoundingClientRect().top;if(after.height-before.height<tail-1&&after.top>layerTop+14){set(entry,frameEl,"height",`${Math.min(before.height + tail, entry.layer.getBoundingClientRect().height - 12)}px`);if(!entry.dialog)set(entry,frameEl,"max-height","none");}}
function reach(entry,target,visibleBottom){if(!entry.dialog||SCROLLS.test(getComputedStyle(target).overflowY)||![...target.children].some(el=>el.getBoundingClientRect().bottom>visibleBottom+1))return;set(entry,target,"overflow-y","auto");}
function slack(entry,el){const cs=getComputedStyle(el);if(!SCROLLS.test(cs.overflowY)||getComputedStyle(el,"::after").content!=="none"||(/flex/.test(cs.display)&&!/column/.test(cs.flexDirection)))return;el.style.setProperty("--mk-slack",`${Math.round(parseFloat(cs.paddingBottom) + 96)}px`);el.classList.add("mk-sheet-slack");entry.undo.push(()=>{el.classList.remove("mk-sheet-slack");el.style.removeProperty("--mk-slack");});}
function set(entry,el,prop,value){const was=[el.style.getPropertyValue(prop),el.style.getPropertyPriority(prop)];(entry.undo=entry.undo||[]).push(()=>el.style.setProperty(prop,was[0],was[1]));imp(el,prop,value);}
function unfit(entry){(entry.undo||[]).reverse().forEach(back=>back());entry.undo=[];entry.target=null;}
const marks=[];const landscape=()=>innerWidth>innerHeight;const tall=()=>landscape()?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height);const keyboard=()=>{const vv=window.visualViewport;return!!vv&&vv.height<tall()*.62;};let seenTop=null;function pageTop(){const vv=window.visualViewport,said=vv?Math.max(0,vv.pageTop):scrollY;if(!ios||!vv||Math.abs(vv.scale-1)>.01||keyboard())return seenTop=said;if(!marks.length)for(const position of["absolute","fixed"]){const mark=document.createElement("i");mark.className="mk-top-mark";mark.setAttribute("aria-hidden","true");mark.style.cssText=`position:${position};top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none`;marks.push(document.documentElement.appendChild(mark));}
const[page,screenTop]=marks.map(mark=>mark.getBoundingClientRect().top),top=Math.round(screenTop-page);return seenTop=top>=0&&Math.abs(top-said)<200?top:said;}
const isOpen=()=>[...document.querySelectorAll('[aria-modal="true"],.mk-doc-sheet')].some(el=>el.getClientRects().length);const recheck=()=>{const was=seenTop;if(was!==null&&isOpen()&&pageTop()!==was)window.visualViewport?.dispatchEvent(new Event("scroll"));};let nudgeTimer=0;const nudge=()=>{clearTimeout(nudgeTimer);nudgeTimer=setTimeout(()=>{if(!isOpen()||keyboard())return;const x=scrollX,y=scrollY;scrollTo({left:x,top:y?y-1:1,behavior:"instant"});requestAnimationFrame(()=>{scrollTo({left:x,top:y,behavior:"instant"});recheck();});},600);};if(ios){document.documentElement.classList.add("mk-ios");document.addEventListener("touchstart",recheck,{passive:true,capture:true});window.visualViewport?.addEventListener("resize",nudge,{passive:true});}
function place(){frame=0;const vv=window.visualViewport,h=vv?vv.height:innerHeight,y=pageTop(),typing=keyboard();const top=typing||!marks.length?(vv?vv.offsetTop:0):marks[1].getBoundingClientRect().top;const tail=Math.min(320,Math.max(112,innerHeight-top-h,tall()-(typing?innerHeight:Math.min(innerHeight,h))));let nextLayer=2147483300;sheets.forEach((entry)=>{const{layer}=entry;if(layer.classList.contains("mk-doc-sheet"))imp(layer,"z-index",String(nextLayer++));else nextLayer=Math.max(nextLayer,(parseInt(getComputedStyle(layer).zIndex,10)||0)+1);if(layer.dataset.mkNested){const hidden=Math.min(400,Math.max(0,Math.round(layer.getBoundingClientRect().bottom-top-h)));layer.style.setProperty("--mk-sheet-tail",`${hidden}px`);fit(entry,hidden,top+h);return;}
imp(layer,"left",`${vv ? vv.pageLeft : scrollX}px`);imp(layer,"top",`${y}px`);imp(layer,"width",`${vv ? vv.width : innerWidth}px`);imp(layer,"height",`${h + tail}px`);layer.style.setProperty("--mk-sheet-tail",`${tail}px`);fit(entry,tail,top+h);});}
const later=()=>{if(!frame)frame=requestAnimationFrame(place);};let settleTimer=0;const settle=()=>{later();clearTimeout(settleTimer);settleTimer=setTimeout(later,450);};let home={x:0,y:0},holdUntil=0;const goHome=()=>{if(sheets.length&&performance.now()<holdUntil&&(scrollX!==home.x||scrollY!==home.y))scrollTo({left:home.x,top:home.y,behavior:"instant"});};const release=()=>{holdUntil=0;};const hold=ev=>{settle();if(ev.target instanceof Element&&ev.target.matches("input,textarea,select,[contenteditable=true]")){release();return;}
holdUntil=performance.now()+1200;requestAnimationFrame(goHome);};const EVENTS=[[window,"resize"],[window,"scroll"],[window.visualViewport,"resize"],[window.visualViewport,"scroll"]].filter(([t])=>t);const FOCUS=[[document,"focusin",hold],[document,"focusout",settle],[window,"scroll",goHome],[document,"touchstart",release]];let lastTrigger;if(ios)document.addEventListener("click",ev=>{const trigger=ev.target?.closest?.("button,a[href],summary,[tabindex]");if(trigger){lastTrigger=trigger;setTimeout(()=>{if(lastTrigger===trigger)lastTrigger=null;},0);}},true);function cycleTab(ev,dialog){const active=document.activeElement;if(!dialog.contains(active)&&active?.closest?.('[aria-modal="true"],dialog[open]'))return;const items=Array.from(dialog.querySelectorAll("a[href],button,input,textarea,select,summary,[contenteditable=true],[tabindex]")).filter(el=>el.tabIndex>=0&&!el.matches(":disabled")&&!el.closest("[inert]")&&el.getClientRects().length&&getComputedStyle(el).visibility==="visible");const index=items.indexOf(active);const next=ev.shiftKey?(index<=0?items.length-1:index-1):index+1;ev.preventDefault();(items[next]||items[0]||dialog).focus();}
function onKey(ev){const top=sheets[sheets.length-1];if(ev.key==="Tab"&&!ev.defaultPrevented&&top?.dialog?.open){cycleTab(ev,top.dialog);return;}
if(ev.key!=="Escape"||!top||!top.dialog)return;const cancel=new Event("cancel",{cancelable:true});top.dialog.dispatchEvent(cancel);if(!cancel.defaultPrevented)top.dialog.close();}
function add(entry){if(!sheets.length){home={x:scrollX,y:scrollY};EVENTS.forEach(([t,e])=>t.addEventListener(e,later,{passive:true}));FOCUS.forEach(([t,e,f])=>t.addEventListener(e,f,true));document.addEventListener("keydown",onKey,true);watch=new MutationObserver(records=>{sheets.slice().forEach(x=>{if(!x.layer.isConnected||(x.dialog&&(!x.dialog.open||x.dialog.parentNode!==x.layer)))x.end();});if(records.some(r=>sheets.some(x=>x.layer.contains(r.target))))later();});watch.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});window.MkGuides?.suspend?.("doc-sheet");document.documentElement.classList.add("mk-doc-sheet-open");}
sheets.push(entry);place();}
function remove(entry){const i=sheets.indexOf(entry);if(i<0)return;sheets.splice(i,1);unfit(entry);if(sheets.length){place();return;}
EVENTS.forEach(([t,e])=>t.removeEventListener(e,later,{passive:true}));FOCUS.forEach(([t,e,f])=>t.removeEventListener(e,f,true));clearTimeout(settleTimer);document.removeEventListener("keydown",onKey,true);if(watch){watch.disconnect();watch=null;}
document.documentElement.classList.remove("mk-doc-sheet-open");window.MkGuides?.resume?.("doc-sheet",{quiet:true});}
const SLACK='.mk-sheet-slack::after{content:"";display:block;flex:none;grid-column:1/-1;width:1px;height:var(--mk-slack);margin:0 0 calc(-1*var(--mk-slack));visibility:hidden;pointer-events:none}';function css(){if(document.getElementById("mk-doc-sheet-css"))return;const style=document.createElement("style");style.id="mk-doc-sheet-css";style.textContent=SLACK+".mk-doc-sheet{position:absolute;background:rgba(8,14,30,.55);overscroll-behavior:none}.mk-doc-sheet[data-mk-nested]{inset:0}"
+".mk-doc-sheet>dialog[open]{position:absolute!important;inset:auto 0 0 0!important;margin:0 auto!important;max-width:100%!important;max-height:calc(100% - 12px)!important;border-bottom:0!important;border-bottom-left-radius:0!important;border-bottom-right-radius:0!important;touch-action:pan-y;overscroll-behavior:contain}"
+"@media (max-width:600px){.mk-doc-sheet>dialog[open]{width:100%!important}}html.mk-doc-sheet-open{overflow:hidden}html.mk-doc-sheet-open #wiki-guide-root :is(.wg-launcher,.wg-nudge),html.mk-doc-sheet-open #wiki-explain-root:not([data-wx-active=\"true\"]) :is(.wx-toggle,.wx-hint){visibility:hidden!important;pointer-events:none!important}";document.head.appendChild(style);}
function newLayer(){const layer=document.createElement("div");layer.className="mk-doc-sheet";layer.addEventListener("click",ev=>{if(ev.target===layer)layer.firstElementChild?.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,clientX:ev.clientX,clientY:ev.clientY}));});layer.addEventListener("touchmove",ev=>{if(ev.target===layer)ev.preventDefault();},{passive:false});return layer;}
const kept=[];function showModal(dialog){if(!ios||!dialog||dialog.open)return dialog&&!dialog.open?dialog.showModal():undefined;css();const opener=lastTrigger||document.activeElement;const wasModal=dialog.getAttribute("aria-modal");dialog.setAttribute("aria-modal","true");const home=document.createComment("mk-doc-sheet"),from=dialog.parentNode;let layer=kept.find(x=>x===from);if(!layer){if(from&&from!==document.body){layer=newLayer();if(nested(dialog)){layer.dataset.mkNested="1";dialog.replaceWith(layer);}
else dialog.replaceWith(home);}else{layer=kept.find(x=>!x.firstChild&&!sheets.some(entry=>entry.layer===x));if(!layer)kept.push(layer=newLayer());}
layer.appendChild(dialog);if(!layer.dataset.mkNested&&!layer.isConnected)document.body.appendChild(layer);}
layer.hidden=false;const entry={layer,dialog,end(){if(!sheets.includes(entry))return;const wasTop=sheets[sheets.length-1]===entry;remove(entry);if(wasModal===null)dialog.removeAttribute("aria-modal");else dialog.setAttribute("aria-modal",wasModal);if(kept.includes(layer))layer.hidden=true;else{if(dialog.parentNode===layer)(home.isConnected?home:layer).replaceWith(dialog);home.remove();layer.remove();}
const parent=sheets[sheets.length-1];if(wasTop&&opener?.isConnected&&(!parent||parent.layer.contains(opener))&&(document.activeElement===document.body||dialog.contains(document.activeElement))){try{opener.focus({preventScroll:true});}catch(_){}}}};dialog.addEventListener("close",()=>entry.end(),{once:true});add(entry);const x=scrollX,y=scrollY;dialog.show();if(scrollX!==x||scrollY!==y)scrollTo(x,y);}
function overlayTag(){return!ios&&document.querySelector('#ph-look[open]')?'dialog':'div';}
function cover(el,cancel){if(!ios&&el?.localName==='dialog'&&cancel){Object.assign(el.style,{margin:'0',border:'0',width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',boxSizing:'border-box'});el.addEventListener('cancel',e=>{e.preventDefault();cancel();});window.MkDocSheet.showModal(el);return()=>el.close();}
if(!ios||!el||nested(el))return()=>{};const open=sheets.find(x=>x.layer===el);if(open)return open.end;css();["position:absolute","right:auto","bottom:auto","box-sizing:border-box"].forEach(rule=>{const i=rule.indexOf(":");imp(el,rule.slice(0,i),rule.slice(i+1));});const entry={layer:el,end(){remove(entry);}};add(entry);return entry.end;}
function backEntry(state){let id="";try{id=decodeURIComponent(location.hash.slice(1));}catch(_){}
if(id&&document.getElementById(id)?.matches('h1,h2,h3,h4,h5,h6'))history.replaceState(history.state,"",location.pathname+location.search);history.pushState(state,"");}
let press=null,stray=false;const under=ev=>{const target=ev.target,part=target?.closest?.('a,button,input,select,textarea,summary,label,[role="button"],[role="menuitem"],[role="tab"],[role="option"]')||null;return{target,part,kind:part&&part.localName+part.className,name:part&&(part.getAttribute("aria-label")||part.textContent),open:part&&(part.localName==="summary"?part.parentNode.open:part.getAttribute("aria-expanded")),layer:target?.closest?.('dialog,[role="dialog"],[role="alertdialog"],[role="menu"]')||null};};const still=a=>{const now=document.elementFromPoint(a.x,a.y);return a.part?a.part.contains(now):a.target===now;};const other=(a,b)=>a.layer!==b.layer||(a.part===b.part?a.open!==b.open:!(a.part&&b.part&&(a.kind===b.kind||a.name===b.name))&&!still(a));const drop=ev=>{ev.preventDefault();ev.stopImmediatePropagation();window.__mkDropdownDismissToken=Number(window.__mkDropdownDismissToken||0)+1;};window.addEventListener("mousedown",ev=>{if(!ev.isTrusted)return;stray=!!press&&ev.timeStamp-press.at<500&&Math.hypot(ev.clientX-press.x,ev.clientY-press.y)<24&&(press.turned||other(press,under(ev)));if(stray)drop(ev);},true);window.addEventListener("click",ev=>{if(!ev.isTrusted||!ev.detail)return;if(stray){stray=false;drop(ev);}
else press={at:ev.timeStamp,x:ev.clientX,y:ev.clientY,turned:false,...under(ev)};},true);const turned=()=>{if(press)press.turned=true;};window.MkDocSheet={showModal,cover,overlayTag,ios,backEntry,pageTop,turned};window.MkPlain=(text)=>spelled(String(text==null?"":text)).replace(/[\uff01-\uff5e]/g,(c)=>String.fromCharCode(c.charCodeAt(0)-0xfee0)).replace(/[\u2018\u2019\u02bc]/g,"'").replace(/[\u201c-\u201e\u300c-\u300f]/g,'"').replace(/[\u2010-\u2015]/g,"-").replace(/\u2026/g,"...").replace(/\u3001/g,",").replace(/\u3002/g,".").replace(/\u3000/g," ").replace(/\b([A-Z]{2,})s\b/g,"$1");const own=/wise$|^(?:advert|adv|comprom|compr|conc|dev|disgu|enterpr|exerc|expert|franch|improv|merchand|parad|pract|prec|prem|prom|rev|sunr|superv|surpr|treat|turquo)is/i;const spelled=(text)=>text.replace(/\b([a-z]{3,})(is)(e[ds]?|ers?|ing|ations?|able)\b/gi,(word,a,is,z)=>own.test(word)?word:a+(is==="IS"?"IZ":"iz")+z).replace(/\b(neighb|behavi|fav|lab)o(?=r(?:s|ed|ing|al|able|hoods?)?\b)/gi,"$1ou").replace(/\b(model|label|signal|travel)(?=(?:ed|ing|ers?)\b)/gi,"$1l");window.MkName=(text)=>String(text==null?"":text).replace(/\\\((.*?)\\\)/g,(_,tex)=>tex.replace(/\\mathbb\{R\}/g,"ℝ").replace(/\^n/g,"ⁿ").replace(/\\[a-z]+|[\\{}]/gi,""));window.MkFold=(text)=>spelled(String(text==null?"":text)).normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f'\u2018\u2019\u02bc\u2032]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();window.MkErrorText=(error,fallback="Could not reach the server. Check your connection and try again.")=>{const text=String(error&&error.message||error||"").trim();if(/\bquota\b/i.test(text))return"This browser's storage is full. Free some space for this site, then try again.";return!/\s/.test(text)||/^(?:Type|Syntax|Range|Reference|Abort)Error$/.test(error&&error.name)||/failed to fetch|load failed|networkerror|network (?:request|connection)|\bjson\b|expected pattern|\babort|\bHTTP \d|\bD1|sqlite|cannot read|^</i.test(text)?fallback:text;};if(ios)css();})();(function installSiteDialogs(){if(window.MkDialog)return;let sequence=0;function dialog(options){const o=options||{};return new Promise((resolve)=>{const previous=document.activeElement;let settled=false;const overlay=document.createElement(window.MkDocSheet?.overlayTag?.()||'div');overlay.className="mk-account-dialog-overlay";overlay.setAttribute("role",o.alert?"alertdialog":"dialog");overlay.setAttribute("aria-modal","true");const card=document.createElement("form");card.className="mk-account-dialog";card.noValidate=true;const titleId="mk-dialog-title-"+(++sequence);const title=String(o.title||"").trim();const message=String(o.message||"");if(title){const h=document.createElement("h2");h.id=titleId;h.textContent=title;card.appendChild(h);overlay.setAttribute("aria-labelledby",titleId);}
if(message){const p=document.createElement("p");p.className="mk-account-dialog__message";p.textContent=message;card.appendChild(p);if(!title){p.id=titleId;overlay.setAttribute("aria-labelledby",titleId);}}
const fields=(Array.isArray(o.fields)?o.fields:[]).map((f,i)=>{const label=document.createElement("label");label.className="mk-account-dialog__field";const span=document.createElement("span");span.textContent=String(f.label||"");label.appendChild(span);const input=document.createElement(f.multiline?"textarea":"input");if(f.multiline)input.rows=5;else input.type=f.masked?"password":"text";input.autocomplete=f.masked?"off":"on";input.spellcheck=false;input.value=f.value==null?"":String(f.value);if(f.placeholder)input.placeholder=String(f.placeholder);if(f.maxLength)input.maxLength=Number(f.maxLength);input.name="f"+i;label.appendChild(input);if(f.masked){const show=document.createElement("button");show.type="button";show.className="mk-account-dialog__show";show.textContent="Show";show.setAttribute("aria-pressed","false");show.addEventListener("click",()=>{const on=input.type==="password";input.type=on?"text":"password";show.textContent=on?"Hide":"Show";show.setAttribute("aria-pressed",on?"true":"false");});label.appendChild(show);}
card.appendChild(label);return input;});const actions=document.createElement("div");actions.className="mk-account-dialog__actions";const choices=Array.isArray(o.choices)&&o.choices.length?o.choices:[{label:"OK",value:true,primary:true}];let primaryBtn=null;choices.forEach((c)=>{const b=document.createElement("button");b.type=c.primary?"submit":"button";b.className="mk-account-dialog__btn"+(c.primary?" is-primary":"")+(c.danger?" is-danger":"");b.textContent=String(c.label||"OK");if(!c.primary)b.addEventListener("click",()=>finish(c.value));else primaryBtn=b;actions.appendChild(b);});card.appendChild(actions);overlay.appendChild(card);function finish(value){if(settled)return;settled=true;document.removeEventListener("keydown",onKey,true);try{if(overlay.open)overlay.close();overlay.remove();}catch(_){}
try{if(previous&&previous.isConnected&&typeof previous.focus==="function")previous.focus({preventScroll:true});}catch(_){}
resolve(value);}
const primaryChoice=choices.find((c)=>c.primary)||choices[0];card.addEventListener("submit",(e)=>{e.preventDefault();if(fields.length)finish(fields.length===1?fields[0].value:fields.map((f)=>f.value));else finish(primaryChoice.value);});function onKey(e){if(Array.from(document.querySelectorAll('.mk-account-dialog-overlay')).pop()!==overlay)return;if(e.key==="Enter"&&e.repeat&&e.target===primaryBtn&&primaryChoice.danger){e.preventDefault();return;}
if(e.key==="Escape"){e.preventDefault();e.stopPropagation();finish(o.cancelValue===undefined?null:o.cancelValue);return;}
if(e.key!=="Tab")return;const items=Array.from(card.querySelectorAll("input,textarea,button")).filter((n)=>!n.disabled);if(!items.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
document.addEventListener("keydown",onKey,true);overlay.addEventListener("click",(e)=>{if(e.target===overlay&&!o.alert)finish(o.cancelValue===undefined?null:o.cancelValue);});ensureStyles();(document.body||document.documentElement).appendChild(overlay);window.MkDocSheet?.cover(overlay,()=>finish(o.cancelValue??null));try{(fields[0]||primaryBtn||actions.querySelector("button")).focus({preventScroll:true});if(fields[0])fields[0].select();}catch(_){}});}
function ensureStyles(){if(document.getElementById("mk-account-dialog-style"))return;const st=document.createElement("style");st.id="mk-account-dialog-style";st.textContent=`
        .mk-account-dialog-overlay{position:fixed;inset:0;z-index:2147483640;display:grid;place-items:center;padding:18px;background:rgba(15,23,42,.55);}
        .mk-account-dialog{box-sizing:border-box;width:min(28rem,100%);max-height:88vh;overflow:auto;margin:0;padding:1.15rem 1.25rem;border-radius:16px;color:var(--md-default-fg-color,#1a1a1a);background:var(--md-default-bg-color,#fff);box-shadow:0 18px 50px rgba(15,23,42,.4);font:inherit;font-size:.78rem;line-height:1.5;}
        .mk-account-dialog h2{margin:.05rem 0 .5rem;font-size:1.02rem;font-weight:800;line-height:1.3;}
        .mk-account-dialog__message{margin:0 0 .8rem;white-space:pre-line;}
        .mk-account-dialog__field{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem .5rem;margin:0 0 .8rem;}
        .mk-account-dialog__field > span{flex:1 0 100%;font-weight:650;}
        .mk-account-dialog__field input,.mk-account-dialog__field textarea{flex:1 1 8rem;min-width:0;box-sizing:border-box;min-height:44px;padding:.45rem .65rem;font:inherit;font-size:.82rem;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 30%,transparent);background:var(--md-default-bg-color,#fff);color:inherit;}
        .mk-account-dialog__field input::-ms-reveal,.mk-account-dialog__field input::-ms-clear{display:none}
        .mk-account-dialog__show{min-height:44px;padding:0 .7rem;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);background:transparent;color:inherit;font:inherit;cursor:pointer;}
        .mk-account-dialog__actions{display:flex;gap:.55rem;justify-content:flex-end;flex-wrap:wrap;}
        .mk-account-dialog__btn{min-height:44px;padding:.4rem .95rem;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 28%,transparent);background:transparent;color:inherit;font:inherit;font-weight:650;cursor:pointer;}
        .mk-account-dialog__btn.is-primary{border-color:transparent;background:var(--md-primary-fg-color,#3f51b5);color:var(--md-primary-bg-color,#fff);}
        .mk-account-dialog__btn.is-danger.is-primary{background:#b91c1c;color:#fff;}
        .mk-phone .mk-account-dialog__btn{flex:1 1 auto;}
        .mk-account-dialog__btn:focus-visible,.mk-account-dialog__show:focus-visible,.mk-account-dialog__field input:focus-visible,.mk-account-dialog__field textarea:focus-visible{outline:2px solid var(--md-accent-fg-color,#00897b);outline-offset:2px;}
      `;(document.head||document.documentElement).appendChild(st);}
function alert(message,opts){return dialog(Object.assign({message,alert:true,cancelValue:undefined},opts||{})).then(()=>undefined);}
function confirm(message,opts){const o=opts||{};return dialog({title:o.title,message,cancelValue:false,choices:[{label:o.cancelLabel||"Cancel",value:false},{label:o.okLabel||"OK",value:true,primary:true,danger:!!o.danger}]}).then((v)=>v===true);}
function prompt(message,defaultValue,opts){const o=opts||{};return dialog({title:o.title,message:o.label?message:"",cancelValue:null,fields:[{label:o.label||message,value:defaultValue==null?"":defaultValue,masked:!!o.masked,placeholder:o.placeholder,maxLength:o.maxLength}],choices:[{label:o.cancelLabel||"Cancel",value:null},{label:o.okLabel||"OK",value:true,primary:true,danger:!!o.danger}]}).then((v)=>(typeof v==="string"?v:null));}
function form(message,fields,opts){const o=opts||{};return dialog({title:o.title,message,cancelValue:null,fields,choices:[{label:o.cancelLabel||"Cancel",value:null},{label:o.okLabel||"OK",value:true,primary:true}]}).then((v)=>(Array.isArray(v)?v:(typeof v==="string"?[v]:null)));}
function choose(message,choices,opts){const o=opts||{};return dialog({title:o.title,message,cancelValue:null,choices:[{label:o.cancelLabel||"Cancel",value:null}].concat(choices)});}
window.MkDialog={dialog,alert,confirm,prompt,form,choose};})();(function keepPlace(){const KEY="mk_place_v1";const entry=()=>window.navigation?.currentEntry?.key||location.href;const read=()=>{try{return JSON.parse(sessionStorage.getItem(KEY))||[];}catch(_){return[];}};let at=0,wide=0,rest=0;const look=()=>{rest=0;at=Math.round(scrollY);wide=innerWidth;};window.addEventListener("scroll",()=>{clearTimeout(rest);rest=setTimeout(look,80);},{passive:true});window.addEventListener("pagehide",()=>{if(rest){clearTimeout(rest);look();}
try{const id=entry(),all=read(),rows=all.filter(x=>x[0]!==id);if(wide)rows.unshift([id,wide,at,twice]);if(wide||rows.length<all.length)sessionStorage.setItem(KEY,JSON.stringify(rows.slice(0,30)));}catch(_){}});let place,type="",twice=0,moved=false;try{type=performance.getEntriesByType("navigation")[0].type;place=read().find(x=>x[0]===entry());}catch(_){}
if(place&&!window.navigation&&(place[3]||type==="navigate"))twice=1;if(type!=="back_forward"||twice||!place||place[1]!==innerWidth||!(place[2]>8)||!window.ResizeObserver)return;[,wide,at]=place;const put=()=>{if(!moved&&Math.abs(scrollY-place[2])>2&&document.documentElement.scrollHeight-innerHeight>=place[2]-2)scrollTo({top:place[2],behavior:"instant"});};const grown=new ResizeObserver(put),moves=["pointerdown","touchstart","wheel","keydown","hashchange","popstate"];const stop=()=>{moved=true;grown.disconnect();for(const type of moves)window.removeEventListener(type,stop,true);};for(const type of moves)window.addEventListener(type,stop,{capture:true,passive:true});grown.observe(document.body);window.addEventListener("pageshow",()=>{requestAnimationFrame(()=>requestAnimationFrame(put));setTimeout(stop,4000);},{once:true});})();(function installStudyWrites(){if(window.MkStudyWrite)return;const name="mk-study-write-v1";function owner(){if(window.__mkAccountWorkspaceSwitching)throw new Error("Workspace is changing");return[localStorage.getItem("mk_account_workspace_active_owner_v1"),localStorage.getItem("mk_hot_visitor_id_v1"),localStorage.getItem("mk_comment_profile_v1")].join("\n");}
window.MkStudyWrite=async function(write){const expected=owner();const commit=()=>{if(expected!==owner())throw new Error("Workspace changed");return write();};if(navigator.locks?.request)return navigator.locks.request(name,commit);return new Promise((resolve,reject)=>{const open=indexedDB.open(name,1);open.onupgradeneeded=()=>open.result.createObjectStore("mutex");open.onerror=()=>reject(open.error);open.onsuccess=()=>{const db=open.result;try{const tx=db.transaction("mutex","readwrite");tx.onabort=()=>reject(tx.error);tx.objectStore("mutex").get(0).onsuccess=()=>{try{resolve(commit());}catch(error){reject(error);}};}catch(error){reject(error);}
finally{db.close();}};});};})();