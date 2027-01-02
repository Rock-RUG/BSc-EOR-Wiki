(function(){"use strict";const KATEX_CSS_ID="mk-katex-css";const KATEX_SCRIPT_ID="mk-katex-script";const AUTO_SCRIPT_ID="mk-katex-auto-render-script";const RUNTIME_STYLE_ID="mk-katex-runtime-style";function externalFallbackAllowed(){try{return window.__mkExamMode!==true;}catch(_){return false;}}
const CDN_BASE="https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/";const KATEX_CSS_FALLBACK=CDN_BASE+"katex.min.css";const KATEX_JS_FALLBACK=CDN_BASE+"katex.min.js";const AUTO_JS_FALLBACK=CDN_BASE+"contrib/auto-render.min.js";function siteRootUrl(){try{const el=document.querySelector('link[href*="assets/stylesheets"]')||document.querySelector('script[src*="assets/javascripts"]');const href=el?el.getAttribute("href")||el.getAttribute("src")||"":"";const u=href?new URL(href,document.baseURI):new URL(document.baseURI);const idx=u.pathname.indexOf("/assets/");if(idx>=0)return new URL(u.pathname.slice(0,idx+1),u.origin).toString();return new URL("./",document.baseURI).toString();}catch(_){return"";}}
function localAsset(rel){try{const root=siteRootUrl();return root?new URL(rel,root).toString():"";}catch(_){return"";}}
const KATEX_CSS=localAsset("stylesheets/katex-vendor.css")||(externalFallbackAllowed()?KATEX_CSS_FALLBACK:"");const KATEX_JS=localAsset("javascripts/vendor/katex.min.js")||(externalFallbackAllowed()?KATEX_JS_FALLBACK:"");const AUTO_JS=localAsset("javascripts/vendor/katex-auto-render.min.js")||(externalFallbackAllowed()?AUTO_JS_FALLBACK:"");const MACROS_JS=localAsset("javascripts/vendor/katex-macros.js");const MACROS_SCRIPT_ID="mk-katex-macros";const DYNAMIC_ROOT_SELECTOR=[".md-search__output",".md-search-result",".md-search-result__list",".mk-search-suggest",".mk-search-suggest__panel",".mk-search-suggest__list",".csr-courseassist-dropdown","#course-search-results",".csr-wrap",".md-sidebar--primary",".md-sidebar--secondary","#lp-side-panel","#lp-mobile-sheet",".lp-name",".lp-h1-route-target-text","#mw-mastery","#mw-mastery-compact",".mw-ready-popover","#mw-recap-popover","#search-results","#find-results",".fb-results"].join(",");let katexReadyPromise=null,katexReady=false;const scriptLoadPromises=new WeakMap();let observerInstalled=false;let scheduled=false;const pendingRoots=new Set();function asArray(x){if(!x)return[];if(Array.isArray(x))return x.filter(Boolean);if(typeof NodeList!=="undefined"&&x instanceof NodeList)return Array.from(x).filter(Boolean);if(typeof HTMLCollection!=="undefined"&&x instanceof HTMLCollection)return Array.from(x).filter(Boolean);return[x].filter(Boolean);}
function ensureRuntimeStyle(){if(document.getElementById(RUNTIME_STYLE_ID))return;const st=document.createElement("style");st.id=RUNTIME_STYLE_ID;st.textContent=`
      .mk-math-wait{ opacity:0 !important; }
      .mk-search-suggest .katex,
      .md-search-result .katex,
      .csr-wrap .katex,
      .csr-courseassist-dropdown .katex,
      #search-results .katex,
      #course-search-results .katex,
      #lp-side-panel .katex,
      #lp-mobile-sheet .katex,
      #mw-mastery .katex,
      #mw-mastery-compact .katex{
        display:inline-block !important;
        vertical-align:baseline !important;
        max-width:none !important;
        overflow:visible !important;
        line-height:1 !important;
      }
      .mk-search-suggest .katex-display,
      .md-search-result .katex-display,
      .csr-wrap .katex-display,
      #search-results .katex-display,
      #course-search-results .katex-display,
      #lp-side-panel .katex-display{
        display:inline-block !important;
        margin:0 .12em !important;
        text-align:left !important;
      }
      .mk-search-suggest .katex-html,
      .md-search-result .katex-html,
      .csr-wrap .katex-html,
      #lp-side-panel .katex-html{
        overflow:visible !important;
      }
      [data-mk-math-scroll="1"]::after{
        content:"↔ Scroll equation · focus and use arrow keys";
        display:block; position:sticky; left:0;
        width:fit-content; max-width:100%; white-space:normal;
        padding-top:.35rem; font:600 .65rem/1.4 var(--md-text-font-family, sans-serif);
        /* Easier to notice: wide displays showed only their first half (QA-022). */
        color:var(--md-accent-fg-color, var(--md-typeset-a-color));
      }
      html.mk-phone [data-mk-math-scroll="1"]::after{ content:"↔ Swipe to see the rest"; padding-left:16px; }
      [data-mk-math-scroll="1"]:focus-visible{
        outline:2px solid var(--md-accent-fg-color, #2563eb); outline-offset:2px;
      }
      .mk-search-suggest .katex .base,
      .md-search-result .katex .base,
      .csr-wrap .katex .base,
      #lp-side-panel .katex .base{
        white-space:nowrap !important;
      }
    `;(document.head||document.documentElement).appendChild(st);}
function ensureCss(){try{if(!KATEX_CSS)return;if(document.getElementById(KATEX_CSS_ID))return;if(document.querySelector('link[rel="stylesheet"][href*="katex.min.css"],link[rel="stylesheet"][href*="katex-vendor.css"]'))return;const link=document.createElement("link");link.id=KATEX_CSS_ID;link.rel="stylesheet";link.href=KATEX_CSS;if(externalFallbackAllowed()&&KATEX_CSS!==KATEX_CSS_FALLBACK){link.addEventListener("error",()=>{link.href=KATEX_CSS_FALLBACK;},{once:true});}
(document.head||document.documentElement).appendChild(link);}catch(_){}}
function loadScriptOnce(id,src,testFn){try{if(typeof testFn==="function"&&testFn())return Promise.resolve(true);let script=document.getElementById(id);if(scriptLoadPromises.has(script))return scriptLoadPromises.get(script);const owned=!script;if(owned){script=document.createElement("script");script.id=id;script.async=true;script.defer=true;script.src=src;}
const pending=new Promise((resolve)=>{let settled=false;const finish=(ok)=>{if(settled)return;settled=true;if(!ok&&owned&&script.parentNode){try{script.parentNode.removeChild(script);}catch(_){}}
resolve(ok);};const loaded=()=>{try{finish(typeof testFn!=="function"||!!testFn());}catch(_){finish(false);}};if(owned){script.onload=loaded;script.onerror=()=>finish(false);}
else{script.addEventListener("load",loaded,{once:true});script.addEventListener("error",()=>finish(false),{once:true});}
if(owned){try{(document.head||document.documentElement).appendChild(script);}catch(_){finish(false);}}});scriptLoadPromises.set(script,pending);return pending;}catch(_){return Promise.resolve(false);}}
function ensureKatex(){if(katexReadyPromise)return katexReadyPromise;katexReadyPromise=(async()=>{ensureCss();ensureRuntimeStyle();const haveKatex=()=>!!window.katex;const haveAuto=()=>typeof window.renderMathInElement==="function";for(const[href,have]of[[AUTO_JS,haveAuto],[MACROS_JS,()=>!!window.MK_KATEX_MACROS]]){if(!href||have())continue;const link=document.createElement("link");link.rel="preload";link.as="script";link.href=href;(document.head||document.documentElement).appendChild(link);}
if(KATEX_JS&&!(await loadScriptOnce(KATEX_SCRIPT_ID,KATEX_JS,haveKatex))&&externalFallbackAllowed()&&KATEX_JS!==KATEX_JS_FALLBACK){await loadScriptOnce(KATEX_SCRIPT_ID+"-cdn",KATEX_JS_FALLBACK,haveKatex);}
if(AUTO_JS&&!(await loadScriptOnce(AUTO_SCRIPT_ID,AUTO_JS,haveAuto))&&externalFallbackAllowed()&&AUTO_JS!==AUTO_JS_FALLBACK){await loadScriptOnce(AUTO_SCRIPT_ID+"-cdn",AUTO_JS_FALLBACK,haveAuto);}
const macrosReady=!MACROS_JS||await loadScriptOnce(MACROS_SCRIPT_ID,MACROS_JS,()=>!!window.MK_KATEX_MACROS);return!!(window.katex&&haveAuto()&&macrosReady);})().then((ok)=>{if(!ok)katexReadyPromise=null;katexReady=ok;return ok;},()=>{katexReadyPromise=null;return false;});return katexReadyPromise;}
function hasMathText(root,lines){try{if(!root)return false;const math=/\\\(|\\\)|\\\[|\\\]|\$\$|(^|[^\\])\$|\\begin\{|\\end\{|\\(?:frac|sum|prod|int|lim|infty|mathbb|mathcal|mathbf|boldsymbol|mathrm|operatorname|displaystyle|to|mapsto|colon|subseteq|geq|leq|alpha|beta|gamma|delta|epsilon|lambda|mu|sigma|theta|omega)\b/;const walker=document.createTreeWalker(root,4);let node;while((node=walker.nextNode())){const parent=node.parentElement;if(parent&&parent.closest('script,style,textarea,pre,code,option,.katex,.arithmatex-prerendered,.no-katex,.mk-no-runtime-math'))continue;if(!math.test(node.nodeValue||''))continue;if(!lines)return true;if(parent)lines.push(parent);}
return false;}catch(_){return false;}}
function blankLines(root){const lines=[],show=()=>lines.forEach(el=>el.classList.remove("mk-math-wait"));if(katexReady)return show;try{ensureRuntimeStyle();hasMathText(root,lines);lines.forEach(el=>el.classList.add("mk-math-wait"));window.setTimeout(show,1500);}catch(_){lines.length=0;}
return show;}
function setNameFormulas(root){const ready=window.__mkNameFormulas;if(!ready)return;try{if(root.querySelector(".katex"))ensureRuntimeStyle();const walker=document.createTreeWalker(root,4),found=[];let node;while((node=walker.nextNode())){const parts=String(node.nodeValue||"").split(/\\\((.+?)\\\)/);if(parts.length<3||!parts.every((part,i)=>i%2?typeof ready[part]==="string":!/[\\$]/.test(part)))continue;const parent=node.parentElement;if(parent&&!parent.closest("script,style,textarea,pre,code,option,.katex,.no-katex,.mk-no-runtime-math"))found.push([node,parts]);}
if(!found.length)return;ensureCss();ensureRuntimeStyle();for(const[text,parts]of found){text.replaceWith(...parts.map((part,i)=>{if(i%2===0)return part;const box=document.createElement("span");box.innerHTML=ready[part];return box;}));}}catch(_){}}
function badRoot(root){try{return!!(!root||!root.querySelectorAll||(root.nodeType===1&&root.matches&&root.matches("script,style,textarea,pre,code,.katex,.katex *,.no-katex,.mk-no-runtime-math")));}catch(_){return true;}}
function renderRootNow(root){if(badRoot(root))return Promise.resolve(true);setNameFormulas(root);if(!hasMathText(root))return Promise.resolve(true);const show=blankLines(root);return ensureKatex().then((ok)=>{show();if(!ok||typeof window.renderMathInElement!=="function")return false;try{window.renderMathInElement(root,{delimiters:[{left:"$$",right:"$$",display:true},{left:"\\[",right:"\\]",display:true},{left:"\\(",right:"\\)",display:false},{left:"$",right:"$",display:false}],throwOnError:false,strict:"ignore",trust:false,preProcess:function(tex){tex=tex.replace(/\\angl\b/g,"\\actuarialterm").replace(/\\angln\b/g,"\\actuarialterm{n}");tex=tex.replace(/\\(?:mathbf\s*(?:\{\s*1\s*\}|1)|mathbb\s*\{\s*1\s*\})(?=\s*[_({])/g,"\\indicator");if(/\\sum(?![A-Za-z])/.test(tex)&&!/\\displaystyle\b/.test(tex))tex="\\displaystyle "+tex;return tex;},macros:Object.assign({},window.MK_KATEX_MACROS||{}),ignoredTags:["script","noscript","style","textarea","pre","code","option"],ignoredClasses:["katex","katex-display","katex-html","katex-mathml","arithmatex-prerendered","no-katex","mk-no-runtime-math","MathJax_Preview","MJX_LiveRegion","mjx-assistive-mml"]});try{root.classList&&root.classList.add("mk-katex-runtime-rendered");}catch(_){}
return true;}catch(_){return false;}}).catch(()=>false);}
function typesetPromise(elements){const roots=asArray(elements&&elements.length!==0?elements:document.body);return Promise.all(roots.map(renderRootNow)).then((results)=>{roots.forEach(updateMathScrollAccess);return results.every(result=>result!==false);}).catch(()=>false);}
function applyReflow(root){const hosts=Array.from(root.querySelectorAll('.mk-reflow'));if(!hosts.length)return;const avail=hosts.map(host=>host.clientWidth);hosts.forEach(host=>host.setAttribute('data-reflow','measure'));const need=hosts.map(host=>{const wide=host.querySelector(':scope > .mk-reflow-wide');return wide?wide.offsetWidth:0;});hosts.forEach((host,i)=>{if(!avail[i]||!need[i])host.removeAttribute('data-reflow');else host.setAttribute('data-reflow',need[i]<=avail[i]?'wide':'narrow');});}
let scrollRegionsReady=false,scrollRegionsQueued=false;function markFirstScrollRegions(){if(scrollRegionsReady)return;scrollRegionsReady=true;applyReflow(document);markScrollRegions(document);}
window.addEventListener('mk:first-paint-settle',markFirstScrollRegions);function updateMathScrollAccess(root){if(!root||!root.querySelectorAll)return;applyReflow(root);if(scrollRegionsReady){markScrollRegions(root);return;}
if(scrollRegionsQueued)return;scrollRegionsQueued=true;const idle=window.requestIdleCallback||(fn=>window.setTimeout(fn,400));idle(()=>{if(document.documentElement.classList.contains('mk-app-booting')){scrollRegionsQueued=false;return;}
markFirstScrollRegions();},{timeout:2500});}
function markScrollRegions(root){const blocks=Array.from(root.querySelectorAll('.arithmatex > .katex-display,.arithmatex-prerendered > .katex-display,.katex-display'));const spare=document.documentElement.classList.contains('mk-phone')?16:1;const measured=blocks.map((block)=>{const host=block.closest('.arithmatex')||block.closest('.arithmatex-prerendered')||block;return[host,host.scrollWidth>host.clientWidth+spare];});if(measured.some(([,wide])=>wide))ensureRuntimeStyle();for(const[host,scrollable]of measured){if(scrollable){if(!host.hasAttribute('tabindex')){host.tabIndex=0;host.setAttribute('data-mk-math-scroll','1');host.setAttribute('role','region');host.setAttribute('aria-label','Scrollable equation');host.setAttribute('aria-description','Scroll horizontally, or focus this equation and use the left and right arrow keys.');}}else if(host.getAttribute('data-mk-math-scroll')==='1'){for(const attr of['tabindex','data-mk-math-scroll','role','aria-label','aria-description'])host.removeAttribute(attr);}}}
let mathScrollFrame=0;function scheduleMathScrollAccess(){if(mathScrollFrame)return;mathScrollFrame=requestAnimationFrame(()=>{mathScrollFrame=0;updateMathScrollAccess(document);});}
let mathScrollWidth=window.innerWidth;window.addEventListener('resize',()=>{if(window.innerWidth===mathScrollWidth)return;mathScrollWidth=window.innerWidth;scheduleMathScrollAccess();},{passive:true});window.addEventListener('hashchange',scheduleMathScrollAccess);window.addEventListener('DOMContentSwitch',scheduleMathScrollAccess);window.addEventListener('mk:selftest-change',scheduleMathScrollAccess);document.addEventListener('click',event=>{if(event.target&&event.target.closest&&event.target.closest('h2.rf-h2,.rf-toggle,summary'))scheduleMathScrollAccess();});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scheduleMathScrollAccess,{once:true});else scheduleMathScrollAccess();if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',scheduleMathScrollAccess);function pickRenderRoot(node){try{if(!node||node.nodeType!==1)return null;if(node.matches&&node.matches(DYNAMIC_ROOT_SELECTOR))return node;if(node.closest){const close=node.closest(DYNAMIC_ROOT_SELECTOR);if(close)return close;}
return node;}catch(_){return node;}}
function flushScheduled(){scheduled=false;const roots=Array.from(pendingRoots).filter(Boolean);pendingRoots.clear();const seen=new Set();const unique=roots.filter((el)=>{if(!el||seen.has(el))return false;seen.add(el);return true;});if(unique.length)typesetPromise(unique).catch(()=>{});}
function scheduleRender(root){const arr=asArray(root||document.body);for(const r of arr){const target=pickRenderRoot(r&&r.querySelectorAll?r:document.body);if(target)pendingRoots.add(target);}
if(scheduled)return;scheduled=true;const cb=window.requestAnimationFrame||((fn)=>window.setTimeout(fn,16));cb(()=>window.setTimeout(flushScheduled,0));}
function installObserver(){if(observerInstalled)return;observerInstalled=true;try{const obs=new MutationObserver((mutations)=>{for(const m of mutations||[]){if(m.type==="childList"){for(const n of Array.from(m.addedNodes||[])){if(!n||n.nodeType!==1)continue;if(n.matches&&n.matches(".katex,.katex *,.katex-html,.katex-mathml"))continue;const relevant=!!((n.matches&&n.matches(DYNAMIC_ROOT_SELECTOR))||(n.querySelector&&n.querySelector(DYNAMIC_ROOT_SELECTOR))||(n.closest&&n.closest(DYNAMIC_ROOT_SELECTOR)));if(relevant){scheduleRender(n);return;}}}else if(m.type==="characterData"){const parent=m.target&&m.target.parentElement;if(parent&&parent.closest&&parent.closest(DYNAMIC_ROOT_SELECTOR)){scheduleRender(parent);return;}}}});const start=()=>{if(!document.body)return window.setTimeout(start,30);obs.observe(document.body,{subtree:true,childList:true,characterData:true});};start();}catch(_){}}
const startupPromise=Promise.resolve(true);window.__MATH_PRERENDERED__=true;window.__mkRuntimeMathTypeset=typesetPromise;window.__mkRenderDynamicMathAsync=typesetPromise;window.__mkRenderDynamicMath=function(root){return typesetPromise(asArray(root||document.body));};window.__mkRenderDynamicMathSoon=scheduleRender;window.__mkWarmMathRuntime=function(){try{return ensureKatex();}catch(_){return Promise.resolve(false);}};window.MathJax={startup:{promise:startupPromise},typesetPromise,typesetClear:function(){},tex:{inlineMath:[["$","$"],["\\(","\\)"]],displayMath:[["$$","$$"],["\\[","\\]"]],processEscapes:true}};installObserver();try{window.dispatchEvent(new CustomEvent("mk:math-runtime-ready"));}catch(_){}})();