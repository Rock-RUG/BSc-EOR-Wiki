(function(){function __mkFetchSearchIndex(url,init){const shared=window.__mkFetchJsonShared;if(typeof shared==="function")return shared(url,init);return fetch(url,init).then(function(r){return r&&r.ok?r.json():null;});}
const{STYLE_ID,PANEL_ID,TOGGLE_ID,STORAGE_KEY,RECENT_WINDOW_MS,DAILY_HISTORY_KEY,DAILY_HISTORY_LIMIT,AIQ_SESSIONS_KEY,CMM_HOT_API_BASE,CMM_DIAGNOSTICS_ITEM_ID,CMM_DIAGNOSTICS_PRICE,CMM_DIAGNOSTICS_NAME,q,escapeHtml,csrSimpleHash,getSiteRootUrl,normLoc,safeNum,asStringList,cleanTitle,clamp,clamp01,cmmClamp,cmmPx,csrConsumeGuestAction,cmmConsumeGuestAction,unitNounFromType,lectureInfoFromTags,readAllMastery,cmmMasteryContext,cmmMasteryReadError,cmmComparableMasteryLocation,cmmEnsureMasteryReader,isExplicitRating,historyEntryKind,masterySourceName,isAiMasterySource,lectureRisk,GUIDE_COVERAGE_MIN,GUIDE_WEAK_BELOW,GUIDE_GAP_BELOW,GUIDE_REVIEW_MIN,GUIDE_REVIEW_AFTER_DAYS,GUIDE_LIST_LIMIT,GUIDE_READINESS_DEPTH,cmmVisitorId,publicScoreAvgLabel,todayKeyLocal,shortDateLabel,mapSvg,chevronSvg,cmmIsTouchLikeViewport,cmmPageScrollXNow,cmmPageScrollYNow,cmmIsIOSWebKitMobile,cmmReadSafeAreaBottomInsetPx,cmmCssLength,cmmSetVar,repairUnreadableMasteryStorage}=window.MkCMM||{};const BUILD="mk-course-mastery-map-v38-shared-course-title-actions";if(window.__mkCourseMasteryMapBuild===BUILD){try{if(window.MkCourseMasteryMap&&typeof window.MkCourseMasteryMap.refresh==="function"){window.MkCourseMasteryMap.refresh();}}catch(_){}
return;}
window.__mkCourseMasteryMapBuild=BUILD;const state={open:false,filters:{weak:false,unvisited:false,unquizzed:false},quizPages:null,place:null,stopAlign:null,expandedLecture:new Set(),data:null,loadPromise:null,seq:0,refreshTimer:0,selectedConceptLoc:'',scrollToLecture:'',listOpen:false,scrollToFocus:false,autoExpandedOnce:false,preservedScroll:null,drawn:null,prereqReadySeq:0,prereqReadyCache:new Map(),graph:null,graphStatus:'idle',};function currentRelPath(){try{const root=new URL(getSiteRootUrl());const rootPath=root.pathname.endsWith("/")?root.pathname:root.pathname+"/";let p=String(window.location.pathname||"");if(p.startsWith(rootPath))p=p.slice(rootPath.length);return p.replace(/^\/+/,"");}catch(_){return String(window.location.pathname||"").replace(/^\/+/,"");}}
function currentCourseScope(){const rel=currentRelPath();const segs=rel.split("/").filter(Boolean);if(segs.length>=3&&/^index\.html?$/i.test(segs[segs.length-1]))segs.pop();if(segs.length>=2){return{yearSeg:segs[0],courseSeg:segs[1]};}
return{yearSeg:"",courseSeg:""};}
function getTagsFromDoc(d){const out=[];out.push(...asStringList(d&&d.tags));out.push(...asStringList(d&&d.tag));out.push(...asStringList(d&&d.meta&&d.meta.tags));out.push(...asStringList(d&&d.meta&&d.meta.tag));out.push(...asStringList(d&&d.meta&&d.meta["tags"]));return out.map((s)=>String(s||"").trim()).filter(Boolean);}
function isIndexPage(loc){const path=normLoc(loc).toLowerCase();if(!path)return true;if(path.endsWith("/"))return true;const base=(path.split("/").pop()||"");return base==="index.html"||base==="index.md";}
function isUtilityPage(loc){const base=(normLoc(loc).split("/").pop()||"").toLowerCase().replace(/\.html$/i,"");return base==="find"||base==="custom-random"||base==="search"||base==="tags"||base==="trending";}
function isRandomPage(loc){const base=(normLoc(loc).split("/").pop()||"").toLowerCase().replace(/\.html$/i,"");if(base==="random")return true;if(/^random-\d/.test(base))return true;return false;}
function isConceptPageLocation(loc){const path=normLoc(loc);if(!path)return false;if(path.endsWith("/"))return false;const segs=path.split("/").filter(Boolean);if(segs.length<3)return false;if(isIndexPage(path)||isUtilityPage(path)||isRandomPage(path))return false;return true;}
function aggregateDocsToPages(docs){const map=new Map();const conceptPage=new Map();for(const d of(Array.isArray(docs)?docs:[])){const raw=String(d&&d.location||"").split("#")[0];let pageLoc=conceptPage.get(raw);if(pageLoc===undefined){pageLoc=normLoc(raw);if(!isConceptPageLocation(pageLoc))pageLoc="";conceptPage.set(raw,pageLoc);}
if(!pageLoc)continue;let entry=map.get(pageLoc);if(!entry){entry={location:pageLoc,title:"",tags:new Set(),};map.set(pageLoc,entry);}
const locFull=String(d&&d.location||"");if(!entry.title&&!locFull.includes("#")&&d&&d.title)entry.title=cleanTitle(d.title);if(!entry.title&&d&&d.title)entry.title=cleanTitle(d.title);for(const tg of getTagsFromDoc(d))entry.tags.add(tg);}
return Array.from(map.values()).map((item)=>({location:item.location,title:item.title||fileTitleFallback(item.location),tags:Array.from(item.tags),}));}
function fileTitleFallback(loc){const file=(normLoc(loc).split("/").pop()||"").replace(/\.html$/i,"");return file.replace(/[-_]+/g," ").replace(/\b\w/g,(m)=>m.toUpperCase());}
function normaliseRecord(raw){const rec=raw&&typeof raw==="object"?raw:{};if(window.ConceptMastery&&typeof window.ConceptMastery._normaliseRecord==="function"){try{return window.ConceptMastery._normaliseRecord(rec);}catch(_){}}
const hasRating=rec.unrated!==true&&rec.m!=null&&(typeof rec.m==='number'||(typeof rec.m==='string'&&rec.m.trim()!==''));const m=hasRating&&[0,1,2,3].includes(Number(rec.m))?Number(rec.m):null;const history=Array.isArray(rec.history)?rec.history.slice():[];return{m,reviewCount:safeNum(rec.reviewCount),viewCount:safeNum(rec.viewCount),visitCount:safeNum(rec.visitCount),lastReviewed:safeNum(rec.lastReviewed),lastViewed:Math.max(safeNum(rec.lastViewed),safeNum(rec.lastSeen)),visited:!!(rec.visited||safeNum(rec.visitCount)>0||safeNum(rec.viewCount)>0||safeNum(rec.lastViewed)>0),history,};}
function latestTsFromHistory(history){let best=0;for(const item of(Array.isArray(history)?history:[])){const ts=safeNum(item&&(item.ts||item.time||item.at||item.date));if(ts>best)best=ts;}
return best;}
let __cmmAiQuizCountsRaw=null;let __cmmAiQuizCountsByConcept=null;let attemptedQuizzes=new Set();function latestViewTsFromHistory(history){let best=0;for(const item of(Array.isArray(history)?history:[])){if(historyEntryKind(item)!=='view')continue;const ts=safeNum(item&&(item.ts||item.time||item.at||item.date));if(ts>best)best=ts;}
return best;}
function isDirectMasterySource(source){const s=String(source||'').toLowerCase().trim();if(!s||s==='legacy')return false;if(isAiMasterySource(s))return false;return true;}
function directMasteryUpdateCount(rec){const hist=rec&&Array.isArray(rec.history)?rec.history:[];let count=0;hist.forEach((item)=>{if(historyEntryKind(item)!=='mastery')return;if(!isDirectMasterySource(masterySourceName(item)))return;count+=1;});return count;}
function cmmQuizTimestamp(value){if(value==null||value===''||!['number','string'].includes(typeof value))return 0;const number=Number(value);if(Number.isFinite(number)&&number>0)return number;if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2}))?$/.test(value)){const parsed=Date.parse(value);if(Number.isFinite(parsed)&&parsed>0)return parsed;}
return 0;}
function cmmQuizSessionInfo(session){const invalid={ok:false};if(!session||typeof session!=='object'||Array.isArray(session))return invalid;const ids=['result_id','resultId','completionId','completion_id','session_id','sessionId','id'];if(ids.some(key=>session[key]!=null&&!['string','number'].includes(typeof session[key])))return invalid;if(session.status!=null&&typeof session.status!=='string'||session.completed!=null&&typeof session.completed!=='boolean')return invalid;if(session.questions!=null&&(!Array.isArray(session.questions)||session.questions.some(question=>!question||typeof question!=='object'||Array.isArray(question))))return invalid;const times=['completed_at','completedAt','result_at','resultAt','updatedAt','updated_at','finishedAt','finished_at','ts','started_at','startedAt'];const numeric=value=>(typeof value==='number'||typeof value==='string'&&value.trim()!=='')&&Number.isFinite(Number(value));if(times.some(key=>session[key]!=null&&session[key]!==''&&!(numeric(session[key])&&Number(session[key])===0)&&!cmmQuizTimestamp(session[key])))return invalid;if(!times.some(key=>cmmQuizTimestamp(session[key])))return{ok:false,shapeValid:true};const hasId=ids.some(key=>session[key]!=null&&String(session[key]).trim());const status=String(session.status||'').toLowerCase();const unfinished=session.completed===false||session.resultProduced===false||status&&status!=='completed'&&status!=='complete';const hasResult=hasId||session.completed===true||status==='completed'||status==='complete'||!!(Array.isArray(session.questions)&&session.questions.length&&numeric(session.correct_count));return{ok:unfinished?hasId:hasResult,shapeValid:true};}
function cmmIsCompletedQuizSession(session){if(!session||typeof session!=='object'||Array.isArray(session))return false;const status=String(session.status||'').toLowerCase();if(session.completed===false||session.resultProduced===false||status&&status!=='completed'&&status!=='complete')return false;const completionTime=['completed_at','completedAt','result_at','resultAt','finishedAt','finished_at'].some(key=>cmmQuizTimestamp(session[key]));const resultIdentity=['result_id','resultId','completionId','completion_id'].some(key=>session[key]!=null&&String(session[key]).trim());if(cmmQuizSessionInfo(session).ok&&(session.completed===true||status==='completed'||status==='complete'||completionTime||resultIdentity))return true;if(session.completed_at||session.suggested_mastery!=null)return true;return Array.isArray(session.questions)&&session.questions.length>0&&session.correct_count!=null;}
function readAiQuizCountsByConcept(){if(window.__mkExamMode)return new Map();let raw=null;try{raw=localStorage.getItem(AIQ_SESSIONS_KEY);}catch(_){throw cmmMasteryReadError();}
if(__cmmAiQuizCountsByConcept&&raw===__cmmAiQuizCountsRaw)return __cmmAiQuizCountsByConcept;const map=new Map(),seenByConcept=new Map(),attempted=new Set();try{const parsed=raw==null?{}:JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw cmmMasteryReadError();{Object.entries(parsed).forEach(([conceptId,sessions])=>{const key=cmmComparableMasteryLocation(conceptId);const array=Array.isArray(sessions);const arr=array?sessions:[sessions];if(!arr.every(session=>{const info=cmmQuizSessionInfo(session);return array?info.shapeValid:info.ok;}))throw cmmMasteryReadError();if(!key)return;const seen=seenByConcept.get(key)||new Set();seenByConcept.set(key,seen);arr.forEach(session=>{const complete=cmmIsCompletedQuizSession(session);if(complete||session.questions?.length)attempted.add(key);if(!complete)return;const resultId=['result_id','resultId','completionId','completion_id'].map(field=>session[field]).find(value=>value!=null&&String(value).trim());const attemptId=['session_id','sessionId','id'].map(field=>session[field]).find(value=>value!=null&&String(value).trim());const identity=resultId!=null?`result:${resultId}`:attemptId!=null?`attempt:${attemptId}`:null;if(identity&&seen.has(identity))return;if(identity)seen.add(identity);map.set(key,(map.get(key)||0)+1);});});}}catch(_){throw cmmMasteryReadError();}
__cmmAiQuizCountsRaw=raw;__cmmAiQuizCountsByConcept=map;attemptedQuizzes=attempted;return map;}
function aiQuizCountForConceptLoc(loc,map){const key=cmmComparableMasteryLocation(loc);if(!key)return 0;map=map||readAiQuizCountsByConcept();if(map.has(key))return safeNum(map.get(key));return 0;}
function recencyLabel(ts){const n=safeNum(ts);if(!n)return"No activity yet";const now=Date.now(),days=daysSince(n,now);if(!days)return now-n<60*60*1000?"Active today":"Touched today";if(days===1)return"Touched yesterday";if(days<7)return`Touched ${days} days ago`;if(days<30)return`Touched ${Math.floor(days / 7)} weeks ago`;return`Touched ${Math.floor(days / 30)} months ago`;}
function lectureHeatTone(lecture){return lectureRisk(lecture&&lecture.coverage,lecture&&lecture.meanScore).tone;}
function courseTokenForPage(anchor){const fromAttr=String(anchor&&anchor.getAttribute&&anchor.getAttribute("data-course-mastery-map")||"").trim().toLowerCase();if(fromAttr)return fromAttr;const wrap=q('.course-search[data-course-token]');const fromWrap=String(wrap&&wrap.getAttribute&&wrap.getAttribute('data-course-token')||'').trim().toLowerCase();if(fromWrap)return fromWrap;const meta=document.querySelector('meta[name="tags"], meta[property="tags"]');const content=String(meta&&meta.getAttribute&&meta.getAttribute('content')||'').trim().toLowerCase();if(content){const first=content.split(',').map((x)=>x.trim()).filter(Boolean)[0];if(first)return first;}
return'';}
function courseOwnershipCatalogue(docs,token,scope){const courses=new Map();for(const doc of Array.isArray(docs)?docs:[]){if(!String(doc&&doc.location||'').includes('/index.html'))continue;const match=normLoc(doc.location).match(/^(Year-\d+\/[^/]+)\/index\.html$/);if(!match)continue;for(const tag of getTagsFromDoc(doc)){const value=String(tag||'').trim().toLowerCase();if(/^[a-z][a-z0-9]*$/.test(value))courses.set(match[1]+'|'+value,{id:match[1],token:value});}}
if(scope&&scope.yearSeg&&scope.courseSeg){const id=scope.yearSeg+'/'+scope.courseSeg;courses.set(id+'|'+token,{id,token});}
return Array.from(courses.values());}
function pageMatchesCourse(page,token,scope,catalogue=[]){const tags=Array.isArray(page&&page.tags)?page.tags.map((x)=>String(x||'').trim().toLowerCase()):[];const path=normLoc(page&&page.location);const home=path.split('/').slice(0,2).join('/');const target=scope&&scope.yearSeg&&scope.courseSeg?scope.yearSeg+'/'+scope.courseSeg:'';if(!target)return false;const courses=catalogue.some(course=>course.id===home)?catalogue:catalogue.concat([{id:home,token:''}]);const shared=window.MkMapTeachingUnits;if(shared&&typeof shared.primaryCourse==='function')return shared.primaryCourse(tags,courses,home).courseId===target;return home===target;}
function isCoreCurriculumPage(page){const tags=Array.isArray(page&&page.tags)?page.tags.map((value)=>String(value||'').trim().toLowerCase()):[];return!tags.includes('curriculum-enrichment')&&!tags.includes('curriculum-retired');}
function absoluteHref(loc){try{return new URL(String(loc||'').replace(/^\/+/,''),getSiteRootUrl()).toString();}catch(_){return String(loc||'');}}
function buildCourseDiagnosticHead(headline,lectures){const h=headline||null;const known=!!(h&&h.avg!=null);const help=h?h.help:'';const pct=known?clampPct(h.avg):0;return`
      <div class="cmm-head">
        <div class="cmm-head__row">
          <div class="cmm-headcopy">
            <div class="cmm-sub">${h ? escapeHtml(h.title) : 'Mastery comes from your ratings and AI-check answers; opening a page never counts. Not a course grade.'}</div>
            ${h && h.text ? `<div class="cmm-note">${escapeHtml(h.text)}</div>` : ''}
            ${h && h.startLecture != null ? `<button type="button" class="cmm-cta cmm-cta--start" data-cmm-jump-lecture="${escapeHtml(String(h.startLecture))}">Open ${escapeHtml(h.startLabel)}</button>` : ''}
          </div>
          ${h ? `
            <div class="cmm-headreadiness-wrap">
              <button type="button" class="cmm-headreadiness cmm-headreadiness--orb cmm-ring${known?'':' is-unrated'}" data-cmm-course-readiness-info="1" style="${known?escapeHtml(readinessToneStyle(h.avg)):''}--cmm-pct:${pct}" aria-label="${escapeHtml(help)}">
                <strong>${known?escapeHtml(String(h.avg)):'?'}</strong>
                <span>${known?'Avg mastery':'Not known yet'}</span>
              </button>
              <div class="cmm-readiness-help" hidden>${escapeHtml(help)}</div>
            </div>
          ` : ''}
        </div>
        ${buildRange(lectures, h && h.startLecture)}
        ${h && h.mix ? `<div class="cmm-head__foot">${buildMixBar(h)}${h.loginHint?'<div class="cmm-note cmm-note--login">Log in to keep this evidence across your devices.</div>':''}</div>` : ''}
      </div>
    `;}
function buildRange(lectures,startLecture){const list=(lectures||[]).filter((l)=>l&&l.total);if(list.length<2)return'';const W=1000,H=140,step=W/list.length;const most=Math.max(...list.map((l)=>l.total));const rnd=(n)=>{const v=Math.sin(n*91.7+13.1)*43758.5;return v-Math.floor(v);};const line=(pts)=>pts.map((p)=>`${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');const hills=(base,high,n,seed)=>{let d=`M0 ${H}V${base}`;for(let i=0;i<n;i+=1){const x=(i+1)*W/n,y=base-high*rnd(seed+i)*(i%2?.35:1);d+=`Q${(x - W / n * .5).toFixed(0)} ${(y - high * .4).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)}`;}
return`${d}V${H}Z`;};const peaks=list.map((lecture,i)=>{const cx=(i+.5)*step,top=H-42-72*lecture.total/most;const half=Math.max(step*(.74+rnd(i+20)*.44),52),a=rnd(i),b=rnd(i+40);const foot=H-8,rise=foot-top;const form=[[1.9,0],[.5,0],[.8,.24],[1.1,0],[1.5,.06]][Math.floor(rnd(i*3+71)*5)];const side=(dir,seed)=>{const n=4+Math.floor(rnd(seed)*3),bend=form[0]*(.8+rnd(seed+9)*.4),flat=form[1],pts=[[cx,top]];let last=top;for(let k=1;k<n;k+=1){const t=(k-.3+rnd(seed+k*3)*.6)/n,y=Math.max(last+1.5,foot-rise*Math.pow(1-t,bend)*(1-.06*rnd(seed+k)));pts.push([cx+dir*half*(flat+(1-flat)*t),Math.min(y,foot-2)]);last=pts[k][1];}
return[...pts,[cx+dir*half,foot]];};const left=side(-1,i*13+3).reverse(),right=side(1,i*17+8);const behind=[0,1].filter((k)=>rnd(i*23+k)<.55).map((k)=>{const x=cx+(k?1:-1)*half*(.35+rnd(i*29+k)*.5),h=rise*(.4+rnd(i*31+k)*.42),w=half*(.4+rnd(i*37+k)*.4),m=rnd(i*41+k);return`<polygon class="cmm-range__rock cmm-range__rock--back" points="${line([[x - w, foot], [x - w * (.4 + m * .2), foot - h * (.5 + m * .2)], [x, foot - h], [x + w * (.3 + m * .2), foot - h * (.72 - m * .2)], [x + w, foot]])}"/>`;}).join('');const crease=[[cx,top],[cx+half*.06,foot-rise*.74],[cx-half*.08,foot-rise*.5],[cx+half*.1,foot-rise*.26],[cx+half*.02,foot]];const share=lecture.evidenced/lecture.total;let climb='';if(share>0){const y=foot-rise*Math.min(1,Math.max(.16,share));const at=(pts)=>{for(let k=1;k<pts.length;k+=1){const[p,r]=[pts[k-1],pts[k]];if((p[1]-y)*(r[1]-y)<=0)return p[0]+(r[0]-p[0])*(r[1]===p[1]?0:(y-p[1])/(r[1]-p[1]));}return cx;};const x0=at(left),x1=at(right),edge=share>=1?[]:[.2,.4,.6,.8].map((f,k)=>[x0+(x1-x0)*f,y+(k%2?5:-3)]);climb=`<polygon class="cmm-range__climb" style="${escapeHtml(readinessToneStyle(lecture.meanScore))}" points="${line([...left.filter((p) => p[1] > y), [x0, y], ...edge, [x1, y], ...right.filter((p) => p[1] > y)])}"/>`;}
return{top,order:lecture.total,svg:`${behind}<polygon class="cmm-range__rock" points="${line([...left, ...right.slice(1)])}"/>${climb}<polygon class="cmm-range__shade" points="${line([...crease, ...right.slice(1).reverse()])}"/>`};});const sx=Math.max(.5,Math.min(1.4,14/list.length)),trees=Array.from({length:5+Math.floor(list.length*.7)},(_,g)=>{const mid=14+rnd(g*3+500)*(W-28),kind=Math.floor(rnd(g+540)*4),n=1+Math.floor(rnd(g+580)**2*9);return Array.from({length:n},(__,k)=>{const q=g*19+k,x=mid+(rnd(q+600)-.5)*(10+n*7),y=H-4-rnd(q+700)*9,t=(10+rnd(q+800)*11),w=t*.4*sx,p=(v)=>v.toFixed(1);const d=kind===0?`M${p(x)} ${p(y - t)}l${p(w)} ${p(t)}h${p(-2 * w)}z`:kind===1?`M${p(x)} ${p(y - t * 1.2)}l${p(w * .6)} ${p(t * .5)}h${p(-w * .25)}l${p(w * .6)} ${p(t * .6)}h${p(-1.9 * w)}l${p(w * .6)} ${p(-t * .6)}h${p(-w * .25)}z`:kind===2?`M${p(x - .8 * sx)} ${p(y)}v${p(-t * .4)}a${p(w * 1.05)} ${p(t * .36)} 0 1 1 ${p(1.6 * sx)} 0v${p(t * .4)}z`:`M${p(x)} ${p(y)}q${p(-w * .9)} ${p(-t * .5)} 0 ${p(-t * 1.35)}q${p(w * .9)} ${p(t * .85)} 0 ${p(t * 1.35)}z`;return[y,`<path class="cmm-range__pine" d="${d}"/>`];});}).flat().sort((p,r)=>p[0]-r[0]).map((p)=>p[1]).join('');const buttons=list.map((lecture,i)=>{const name=`${lecture.label}: ${lecture.evidenced} of ${lecture.total} concepts with evidence`
+(lecture.meanScore!=null&&lecture.coverage>=GUIDE_COVERAGE_MIN?`, average mastery ${lecture.meanScore}`:'')+(lecture.weak?`, ${lecture.weak} weak`:'');const next=startLecture!=null&&lecture.lectureNum===startLecture;return`<button type="button" class="cmm-peak${next ? ' is-next' : ''}" style="--cmm-top:${Math.round(peaks[i].top)}px" data-cmm-jump-lecture="${escapeHtml(String(lecture.lectureNum))}" title="${escapeHtml(name)}" aria-label="${escapeHtml(name)}">${next ? '<svg class="cmm-peak__flag" viewBox="0 0 18 26" aria-hidden="true"><path d="M3 25V2"/><path d="M3 2.5c5-2 8 2 13 0v9c-5 2-8-2-13 0z"/></svg>' : ''}<span>${lecture.lectureNum > 0 ? escapeHtml(String(lecture.lectureNum)) : '…'}</span></button>`;}).join('');const unit=list.some((l)=>l.unitType==='week')?'week':'lecture';return`
      <div class="cmm-range" role="group" aria-label="The course by ${unit}">
        <svg class="cmm-range__art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
          <path class="cmm-range__far" d="${hills(70, 46, 9, 3)}"/>
          <path class="cmm-range__far cmm-range__far--near" d="${hills(96, 40, 13, 21)}"/>
          ${peaks.slice().sort((p, r) => r.order - p.order).map((p) => p.svg).join('')}
          <path class="cmm-range__ground" d="${hills(H - 9, 7, 6, 60)}"/>
          ${trees}
        </svg>
        <div class="cmm-range__peaks" style="grid-template-columns:repeat(${list.length}, minmax(0, 1fr))">${buttons}</div>
      </div>
      <p class="cmm-range__key">One mountain per ${unit}, taller with more concepts. The colour climbs as you collect evidence.</p>
    `;}
function daysSince(ts,now=Date.now()){const n=safeNum(ts);if(!n)return Infinity;const localDay=ms=>{const d=new Date(ms);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;};return Math.max(0,localDay(now)-localDay(n));}
function conceptLink(loc,title){return`<a class="cmm-concept__title" href="${escapeHtml(absoluteHref(loc))}">${escapeHtml(title)}</a>`;}
function plural(n,word){return`${n} ${word}${n === 1 ? '' : 's'}`;}
function buildDiagnosis(summary,graph){const concepts=summary&&Array.isArray(summary.concepts)?summary.concepts:[];const totals=summary&&summary.totals||{};const cm=window.ConceptMastery;const inCourse=new Set(concepts.map((c)=>c.location));const prereqs=(loc)=>graph&&cm&&typeof cm.directPrereqsFromGraph==='function'?cm.directPrereqsFromGraph(graph,loc):[];const dependents=new Map();concepts.forEach((c)=>prereqs(c.location).forEach((p)=>{if(inCourse.has(p)&&p!==c.location)dependents.set(p,(dependents.get(p)||0)+1);}));const maxDeps=Math.max(1,...dependents.values());const entries=concepts.map((concept)=>{const s=concept.score||{};const deps=dependents.get(concept.location)||0;return{key:concept.location,concept,lectureNum:concept.lectureNum,score:s.hasEvidence?s.score:null,summary:s,deps,imp:deps/maxDeps};});const byConcept=new Map(entries.map((item)=>[item.key,item]));const lectureLabel=new Map((summary&&summary.lectures||[]).map((l)=>[l.lectureNum,l.label]));const depsText=(e)=>e.deps?`${plural(e.deps, 'concept')} here build${e.deps === 1 ? 's' : ''} on it`:'';const depsTag=(e)=>e.deps?`${e.deps} build${e.deps === 1 ? 's' : ''} on it`:'';const join=(parts)=>parts.filter(Boolean).join(' · ');const weakAll=entries.filter((e)=>e.score!=null&&e.score<GUIDE_WEAK_BELOW);const weak=weakAll.sort((a,b)=>(1-b.score/100)*(0.5+0.5*b.imp)-(1-a.score/100)*(0.5+0.5*a.imp)).slice(0,GUIDE_LIST_LIMIT).map((e)=>{const c=e.summary.counts||{};const rec=e.concept.record;return{entry:e,html:conceptLink(e.key,e.concept.title),score:e.score,why:join([`Mastery ${e.score}`,c.quizAnswers?`AI checks: ${c.quizCorrect}/${c.quizAnswers} answers right`:'',isExplicitRating(rec)?`you rated it ${levelLabel(rec)}`:'',depsText(e)]),tags:[c.quizAnswers?`AI ${c.quizCorrect}/${c.quizAnswers} right`:'',isExplicitRating(rec)?`Rated ${levelLabel(rec)}`:'',depsTag(e)]};});const now=Date.now();const dayWord=(n)=>`${n} day${n === 1 ? '' : 's'}`;const reviewAll=entries.filter((e)=>e.score!=null&&e.score>=GUIDE_WEAK_BELOW&&e.summary.review&&e.summary.review.state==='due');const review=reviewAll.sort((a,b)=>(b.summary.review.overdueDays/Math.max(1,b.summary.review.intervalDays)-a.summary.review.overdueDays/Math.max(1,a.summary.review.intervalDays))||(b.imp-a.imp)||(a.summary.review.dueAt-b.summary.review.dueAt)).slice(0,GUIDE_LIST_LIMIT).map((e)=>{const r=e.summary.review;const days=Math.max(0,Math.floor((now-e.summary.lastEvidenceAt)/86400000));const when=r.overdueDays?`Due ${dayWord(r.overdueDays)} ago`:'Due today';const gap=r.intervalDays>=1?dayWord(Math.round(r.intervalDays)):'';return{entry:e,html:conceptLink(e.key,e.concept.title),score:e.score,why:join([when,`last evidence ${days} days ago`,gap?`review gap ${gap}`:'missed last time',`mastery ${e.score}`]),tags:[when,gap?`Gap ${gap}`:'']};});const unassessed=entries.filter((e)=>e.score==null);const start=unassessed.slice().sort((a,b)=>((a.lectureNum||1e9)-(b.lectureNum||1e9))||(b.imp-a.imp)).slice(0,GUIDE_LIST_LIMIT).map((e)=>({entry:e,html:conceptLink(e.key,e.concept.title),score:null,why:join([lectureLabel.get(e.lectureNum)||'',depsText(e),e.concept.record&&e.concept.record.visited?'opened, not assessed yet':'']),tags:[lectureLabel.get(e.lectureNum)||'',depsTag(e),e.concept.record&&e.concept.record.visited?'Opened':'']}));let gaps=null,gapCount=0;if(graph&&cm&&typeof cm.readinessFromGraph==='function'){const scores=new Map();const scoreFor=summary.scoreFor&&(loc=>{if(!scores.has(loc))scores.set(loc,summary.scoreFor(loc));return scores.get(loc);});gaps=entries.filter((e)=>(e.score!=null||(e.concept.record&&e.concept.record.visited))&&prereqs(e.key).length).map((e)=>({e,r:cm.readinessFromGraph(graph,e.key,{maxDepth:GUIDE_READINESS_DEPTH,masteryMap:summary.masteryMap,scoreFor})})).filter((x)=>x.r&&x.r.status==='ok'&&x.r.items.length&&x.r.score<GUIDE_GAP_BELOW&&x.r.items.some((p)=>p.hasEvidence));gapCount=gaps.length;gaps=gaps.sort((a,b)=>(b.e.imp-a.e.imp)||(a.r.score-b.r.score)).slice(0,GUIDE_LIST_LIMIT).map(({e,r})=>{const low=r.items.filter(p=>!p.hasEvidence||p.masteryScore<GUIDE_WEAK_BELOW).sort((a,b)=>b.weight*(1-b.value)-a.weight*(1-a.value)).slice(0,2);return{entry:e,html:conceptLink(e.key,e.concept.title),readiness:r.pct,score:r.pct,pct:true,tags:low.map(p=>(p.hasEvidence?'Low: ':'Unassessed: ')+plainMathTitle(p.title)),why:`Prerequisite readiness ${r.pct}% · `+low.map((p)=>`${plainMathTitle(p.title)}: ${p.hasEvidence ? `mastery ${p.masteryScore}` : 'no evidence'}`).join(', '),next:low[0]?conceptLink(low[0].loc,low[0].title):''};});}
const lectureDiagnostics=(summary&&summary.lectures||[]).map((lecture)=>{const risk=lectureRisk(lecture.coverage,lecture.meanScore);return{lecture,lectureNum:lecture.lectureNum,label:lecture.label,readinessAvg:risk.tone?lecture.meanScore:null,riskLabel:risk.label,tone:risk.tone};});const total=safeNum(totals.total),evidenced=safeNum(totals.evidenced);const coverage=total?evidenced/total:0;const firstLecture=(summary&&summary.lectures||[]).find((l)=>l&&l.total&&l.evidenced<l.total)||null;const known=totals.avgScore!=null&&coverage>=GUIDE_COVERAGE_MIN;const headline=total?{mix:tierMix(entries),total,evidenced,visited:safeNum(totals.visited),band:totals.evidenceBand,avg:known?totals.avgScore:null,title:known?`Average over the ${evidenced} concepts with evidence (evidence: ${totals.evidenceBand}).`:'Too few concepts have evidence for an average.',text:known?'':`Rate a few concepts ${window.__mkExamMode ? '' : 'or take an AI check '}to fill this in.`,startLecture:known||!firstLecture?null:firstLecture.lectureNum,startLabel:firstLecture?firstLecture.label:'',help:window.__mkExamMode?'The average uses the concepts you rated in this browser. Older ratings count less. Opening a page never counts. Not a course grade.':'Each concept’s mastery (0–100) combines your self-ratings and AI-check answers, weighted by how reliable and how recent they are. The average only uses concepts with evidence. Opening a page never counts. Not a course grade.',loginHint:!window.__mkExamMode&&/^\["guest"/.test(String(cmmMasteryContext()||'')),}:null;return{entries,byConcept,lectureDiagnostics,headline,coverage,courseReadinessAvg:known?totals.avgScore:null,guide:{weak,gaps,review,start,unassessedCount:unassessed.length,counts:{weak:weakAll.length,gaps:gapCount,review:reviewAll.length,start:unassessed.length}},};}
function ensureSelectedConcept(summary,diagnosis){const curr=String(state.selectedConceptLoc||'');if(curr&&diagnosis.byConcept.has(curr))return diagnosis.byConcept.get(curr);state.selectedConceptLoc='';return null;}
function shortRecencyLabel(ts){const n=safeNum(ts);if(!n)return'No activity';const d=daysSince(n);if(!Number.isFinite(d))return'No activity';if(d<1)return'Today';if(d<2)return'Yesterday';if(d<7)return`${Math.round(d)}d ago`;if(d<30)return`${Math.round(d / 7)}w ago`;return`${Math.round(d / 30)}mo ago`;}
function levelShort(rec){if(!rec||(!rec.visited&&!isExplicitRating(rec)))return'•';if(!isExplicitRating(rec))return'V';if(rec.m===3)return'M';if(rec.m===2)return'C';if(rec.m===1)return'P';if(rec.m===0)return'U';return'•';}
function scoreTone(score){const weak=clamp01(1-safeNum(score)/100);return{hue:Math.round(158-weak*154),weak};}
function tileStyle(entry){if(!entry||entry.score==null)return'';const{hue,weak}=scoreTone(entry.score);const light=Math.round(95-weak*18);return`--cmm-h:${hue};--cmm-s:${Math.round(62 + weak * 18)}%;--cmm-l:${light}%;--cmm-bl:${Math.max(30, light - 34)}%;--cmm-a:${(0.22 + weak * 0.18).toFixed(3)};`;}
function scoreOrbStyle(entry){if(!entry||entry.score==null)return'';const{hue,weak}=scoreTone(entry.score);const light=Math.round(92-weak*18);return`--cmm-h:${hue};--cmm-s:${Math.round(58 + weak * 20)}%;--cmm-l:${light}%;--cmm-bl:${Math.max(30, light - 30)}%;`;}
function plainMathTitle(title){const pretty=(window.MkLP&&typeof window.MkLP.lpPrettyInlineMathText==='function')?window.MkLP.lpPrettyInlineMathText:(body)=>String(body).replace(/\\[a-zA-Z]+\s*/g,'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim();return String(title||'').replace(/\\\((.+?)\\\)/g,(_m,body)=>pretty(body)).replace(/\$([^$]+)\$/g,(_m,body)=>pretty(body));}
function readinessToneStyle(value){const pct=clampPct(value);const weak=1-(pct/100);const hue=Math.round(158-weak*154);const sat=Math.round(58+weak*20);const fillLight=Math.round(64-weak*1);const bgLight=Math.round(92-weak*17);const borderLight=Math.max(34,Math.round(fillLight-18));const inkLight=Math.max(20,Math.round(fillLight-38));return`--cmm-h:${hue};--cmm-s:${sat}%;--cmm-fill-l:${fillLight}%;--cmm-bg-l:${bgLight}%;--cmm-border-l:${borderLight}%;--cmm-ink-l:${inkLight}%;`;}
function clampPct(value){return Math.max(0,Math.min(100,safeNum(value)));}
function readinessPct(entry){return entry&&entry.score!=null?clampPct(entry.score):null;}
function readinessValueLabel(value){return value==null?'Mastery: no evidence yet':`Mastery ${clampPct(value)}`;}
function prerequisiteReadinessValueLabel(value){return`Prerequisite readiness ${clampPct(value)}%`;}
function applyPrereqReadinessOrb(el,data){if(!el)return;const unrated=!!(data&&data.status==='ok'&&data.items&&data.items.length&&data.evidencedCount===0);const ok=!!(data&&data.status==='ok')&&!unrated;const pct=ok?clampPct(data.pct):null;const valueEl=el.querySelector('[data-cmm-prereq-pct]');const label=unrated?'Prerequisite readiness: not assessed':ok?prerequisiteReadinessValueLabel(pct):'Prerequisite readiness unavailable';if(valueEl)valueEl.textContent=ok?`${pct}%`:'--';el.setAttribute('title',data&&data.explain?`${label}. ${data.explain}`:label);el.setAttribute('aria-label',data&&data.explain?`${label}. ${data.explain}`:label);if(ok){el.setAttribute('style',readinessToneStyle(pct));el.classList.remove('is-loading','is-unavailable');}else{el.setAttribute('style','');el.classList.toggle('is-loading',!!(data&&data.status==='loading'));el.classList.toggle('is-unavailable',!(data&&data.status==='loading'));}}
function cmmHotNetworkAllowed(){try{return!window.__mkExamMode;}catch(_){return false;}}
function cmmIsGuest(){try{const workspaces=window.MkAccountWorkspaces;return!!workspaces&&workspaces.activeOwner()===workspaces.guestOwner;}catch(_){return false;}}
async function cmmApiGet(path){if(!cmmHotNetworkAllowed())return null;try{const res=await fetch(CMM_HOT_API_BASE+path,{cache:'no-store'});return res?await res.json().catch(()=>null):null;}catch(_){return null;}}
async function cmmApiPost(path,body){if(!cmmHotNetworkAllowed())return null;try{const res=await fetch(CMM_HOT_API_BASE+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{}),keepalive:false,});return res?await res.json().catch(()=>null):null;}catch(_){return null;}}
function applyPublicScoreAverage(panel,loc,type,data){if(!panel||!loc||!type)return;const el=Array.from(panel.querySelectorAll(`[data-cmm-public-score-avg="${type}"]`)).find((node)=>normLoc(node.getAttribute('data-cmm-public-score-for'))===normLoc(loc))||null;if(!el)return;const valueEl=el.querySelector('[data-cmm-public-score-value]');const avg=data&&data.average!=null?Number(data.average):null;const count=data&&data.count!=null?Number(data.count):0;if(Number.isFinite(avg)){const shown=type==='mastery'?String(Math.round(avg)):`${Math.round(avg * 10) / 10}%`;if(valueEl)valueEl.textContent=shown;el.classList.remove('is-loading','is-unavailable');el.setAttribute('title',publicScoreAvgLabel(type,avg,count));el.setAttribute('aria-label',publicScoreAvgLabel(type,avg,count));}else{if(valueEl)valueEl.textContent='--';el.classList.toggle('is-loading',!!(data&&data.status==='loading'));el.classList.toggle('is-unavailable',!(data&&data.status==='loading'));const label=data&&data.status==='loading'?'Public average loading':publicScoreAvgLabel(type,NaN,0);el.setAttribute('title',label);el.setAttribute('aria-label',label);}}
async function syncSelectedPublicScoreAverages(panel,selected,localScores){if(!panel||!selected||!selected.concept)return;const loc=normLoc(selected.concept.location);if(!loc)return;if(!cmmHotNetworkAllowed()){applyPublicScoreAverage(panel,loc,'mastery',{status:'unavailable'});applyPublicScoreAverage(panel,loc,'prereq',{status:'unavailable'});return;}
const title=selected.concept.title||'';const scores=localScores&&typeof localScores==='object'?localScores:{};const renderSeq=state.seq;applyPublicScoreAverage(panel,loc,'mastery',{status:'loading'});applyPublicScoreAverage(panel,loc,'prereq',{status:'loading'});try{const bodyScores={};if(scores.mastery!=null&&Number.isFinite(Number(scores.mastery)))bodyScores.mastery=clampPct(scores.mastery)/100;if(scores.prereq!=null&&Number.isFinite(Number(scores.prereq)))bodyScores.prereq=clampPct(scores.prereq)/100;if(Object.keys(bodyScores).length&&!cmmIsGuest()){await cmmApiPost('/concept-score',{visitorId:cmmVisitorId(),path:loc,title,scores:bodyScores});}}catch(_){}
if(renderSeq!==state.seq)return;const[masteryAvg,prereqAvg]=await Promise.all([cmmApiGet(`/concept-score/average?path=${encodeURIComponent(loc)}&type=mastery&visitorId=${encodeURIComponent(cmmVisitorId())}`),cmmApiGet(`/concept-score/average?path=${encodeURIComponent(loc)}&type=prereq&visitorId=${encodeURIComponent(cmmVisitorId())}`),]);if(renderSeq!==state.seq)return;applyPublicScoreAverage(panel,loc,'mastery',masteryAvg&&masteryAvg.ok?masteryAvg:{status:'unavailable'});applyPublicScoreAverage(panel,loc,'prereq',prereqAvg&&prereqAvg.ok?prereqAvg:{status:'unavailable'});}
async function syncSelectedPrereqReadiness(panel,selected){if(!panel||!selected||!selected.concept)return;const loc=normLoc(selected.concept.location);if(!loc)return;const findOrb=()=>Array.from(panel.querySelectorAll('[data-cmm-prereq-readiness-for]')).find((node)=>normLoc(node.getAttribute('data-cmm-prereq-readiness-for'))===loc)||null;const el=findOrb();if(!el)return;const assessed=(d)=>d&&d.status==='ok'&&!(d.items&&d.items.length&&d.evidencedCount===0)?clampPct(d.pct):null;const cache=state.prereqReadyCache instanceof Map?state.prereqReadyCache:(state.prereqReadyCache=new Map());if(cache.has(loc)){const cached=cache.get(loc);applyPrereqReadinessOrb(el,cached);syncSelectedPublicScoreAverages(panel,selected,{mastery:readinessPct(selected),prereq:assessed(cached)});return;}
applyPrereqReadinessOrb(el,{status:'loading'});if(!window.ConceptMastery||typeof window.ConceptMastery.readinessOf!=='function'){applyPrereqReadinessOrb(el,{status:'unavailable'});syncSelectedPublicScoreAverages(panel,selected,{mastery:readinessPct(selected),prereq:null});return;}
const seq=++state.prereqReadySeq;const summary=state.data&&state.data.summary;const data=await window.ConceptMastery.readinessOf(loc,{maxDepth:GUIDE_READINESS_DEPTH,masteryMap:summary&&summary.masteryMap}).catch(()=>({status:'unavailable'}));if(seq!==state.prereqReadySeq)return;cache.set(loc,data);const current=findOrb();if(current)applyPrereqReadinessOrb(current,data);syncSelectedPublicScoreAverages(panel,selected,{mastery:readinessPct(selected),prereq:assessed(data)});}
function safeReadDailyHistory(){try{const raw=localStorage.getItem(DAILY_HISTORY_KEY);const obj=raw?JSON.parse(raw):{};return obj&&typeof obj==='object'?obj:{};}catch(_){return{};}}
function safeWriteDailyHistory(obj){try{localStorage.setItem(DAILY_HISTORY_KEY,JSON.stringify(obj||{}));}catch(_){}}
function normaliseDailySnapshots(arr){return(Array.isArray(arr)?arr:[]).filter((x)=>x&&typeof x==='object'&&x.date).sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(-DAILY_HISTORY_LIMIT);}
function snapshotForCourse(summary,diagnosis){const lectures=(diagnosis&&Array.isArray(diagnosis.lectureDiagnostics)?diagnosis.lectureDiagnostics:[]).slice().sort((a,b)=>safeNum(a&&a.lectureNum)-safeNum(b&&b.lectureNum)).map((item)=>({lectureNum:safeNum(item&&item.lectureNum),label:String(item&&item.label||''),readiness:item&&item.readinessAvg!=null?clampPct(item.readinessAvg):null,}));return{date:todayKeyLocal(),ts:Date.now(),courseReadiness:diagnosis&&diagnosis.courseReadinessAvg!=null?clampPct(diagnosis.courseReadinessAvg):null,totalConcepts:safeNum(summary&&summary.totals&&summary.totals.total),lectures,};}
function cmmRecordDailySnapshot(courseKey,summary,diagnosis){const key=String(courseKey||'course').replace(/[^a-z0-9|/_-]+/gi,'_').slice(0,120)||'course';const store=safeReadDailyHistory();const currentRaw=snapshotForCourse(summary,diagnosis);const arr=normaliseDailySnapshots(store[key]);const existingIdx=arr.findIndex((x)=>String(x.date)===String(currentRaw.date));let current=currentRaw;if(existingIdx>=0){const previousToday=arr[existingIdx]||{};const startCourseReadiness=previousToday.startCourseReadiness!==undefined?previousToday.startCourseReadiness:previousToday.courseReadiness;const startTs=safeNum(previousToday.startTs)||safeNum(previousToday.ts)||Date.now();const startLectureMap=new Map((Array.isArray(previousToday.lectures)?previousToday.lectures:[]).map((lec)=>[String(lec.lectureNum),lec]));current=Object.assign({},currentRaw,{startTs,startCourseReadiness,lectures:(Array.isArray(currentRaw.lectures)?currentRaw.lectures:[]).map((lec)=>{const old=startLectureMap.get(String(lec.lectureNum))||{};return Object.assign({},lec,{startReadiness:old.startReadiness!==undefined?old.startReadiness:(old.readiness!==undefined?old.readiness:lec.readiness),});}),});arr[existingIdx]=current;}else{current=Object.assign({},currentRaw,{startTs:currentRaw.ts,startCourseReadiness:currentRaw.courseReadiness,lectures:(Array.isArray(currentRaw.lectures)?currentRaw.lectures:[]).map((lec)=>Object.assign({},lec,{startReadiness:lec.readiness,})),});arr.push(current);}
const cleaned=normaliseDailySnapshots(arr);store[key]=cleaned;safeWriteDailyHistory(store);const previousDay=cleaned.slice().reverse().find((x)=>String(x.date)<String(current.date))||null;const hasPreviousDay=!!previousDay;const hasTodayBaseline=!hasPreviousDay&&safeNum(current.startTs)&&safeNum(current.startTs)!==safeNum(current.ts);const compareBase=hasPreviousDay?{type:'previous-day',label:shortDateLabel(previousDay.date),courseReadiness:previousDay.courseReadiness,lectures:previousDay.lectures||[]}:(hasTodayBaseline?{type:'today-start',label:'first snapshot today',courseReadiness:current.startCourseReadiness,lectures:(current.lectures||[]).map((lec)=>Object.assign({},lec,{readiness:lec.startReadiness}))}:null);const prevMap=new Map((compareBase&&Array.isArray(compareBase.lectures)?compareBase.lectures:[]).map((x)=>[String(x.lectureNum),x]));const lectureChanges=(Array.isArray(current.lectures)?current.lectures:[]).map((lec)=>{const prev=prevMap.get(String(lec.lectureNum));const before=prev&&prev.readiness!=null?clampPct(prev.readiness):null;const after=lec.readiness!=null?clampPct(lec.readiness):null;return{lectureNum:lec.lectureNum,label:lec.label||`${unitNounFromType(lec && lec.unitType)} ${lec.lectureNum}`,before,after,delta:before==null||after==null?null:after-before,};}).filter((x)=>x&&x.delta!=null);lectureChanges.sort((a,b)=>{if(b.delta!==a.delta)return b.delta-a.delta;return safeNum(a.lectureNum)-safeNum(b.lectureNum);});return{key,snapshots:cleaned,current,previous:previousDay,compareBase,courseDelta:compareBase&&current.courseReadiness!=null&&compareBase.courseReadiness!=null?clampPct(current.courseReadiness)-clampPct(compareBase.courseReadiness):null,lectureChanges,};}
function levelBucketKey(rec){if(!rec||(!rec.visited&&!isExplicitRating(rec)))return'notVisited';if(!isExplicitRating(rec))return'visitedOnly';if(rec.m===0)return'unknown';if(rec.m===1)return'fuzzy';if(rec.m===2)return'clear';if(rec.m===3)return'mastered';return rec.visited?'visitedOnly':'notVisited';}
function buildSelectedConceptCard(entry){if(!entry){return`
        <section class="cmm-sidecard cmm-sidecard--focus cmm-focuscard cmm-focuscard--empty">
          <div class="cmm-focuscard__body">
            <div class="cmm-focuscard__main">
              <div class="cmm-sidecard__kicker">Current focus</div>
              <div class="cmm-sidecard__title">No concept selected</div>
              <div class="cmm-sidecard__sub">Select a square in the map to see its mastery, evidence, AI checks and prerequisite readiness here.</div>
            </div>
          </div>
        </section>
      `;}
const concept=entry.concept;const rec=concept.record;const href=absoluteHref(concept.location);const level=levelLabel(rec);const visits=Math.max(safeNum(rec&&rec.viewCount),safeNum(rec&&rec.visitCount));const lastVisitTs=Math.max(safeNum(rec&&rec.lastViewed),latestViewTsFromHistory(rec&&rec.history));const lastVisit=lastVisitTs?shortRecencyLabel(lastVisitTs):'Not visited';const aiChecks=aiQuizCountForConceptLoc(concept.location);const selfRatings=directMasteryUpdateCount(rec);const evidenceTitle=aiChecks>0?`${aiChecks} completed AI mastery check${aiChecks === 1 ? '' : 's'} for this concept.`:`No completed AI mastery check yet. ${selfRatings} direct mastery rating${selfRatings === 1 ? '' : 's'} recorded.`;const s=concept.score||{};const pct=readinessPct(entry);const evidence=s.hasEvidence?`${s.band} (${s.n})`:'none yet';return`
      <section class="cmm-sidecard cmm-sidecard--focus cmm-focuscard">
        <div class="cmm-focuscard__body">
          <div class="cmm-focuscard__main">
            <div class="cmm-sidecard__kicker">Current focus</div>
            <a class="cmm-sidecard__title cmm-focuscard__titlelink" href="${escapeHtml(href)}" title="Open concept page">${escapeHtml(concept.title)}</a>
            <div class="cmm-focusfacts" aria-label="Selected concept details">
              <div class="cmm-focusfact"><span>Self-rating</span><strong>${escapeHtml(isExplicitRating(rec) ? level : 'Not rated')}</strong></div>
              <div class="cmm-focusfact" title="Evidence weight from ratings and AI-check answers, faded by age"><span>Evidence</span><strong>${escapeHtml(evidence)}</strong></div>
              <div class="cmm-focusfact"><span>Last visit</span><strong>${escapeHtml(lastVisit)}${visits ? ` (${visits}×)` : ''}</strong></div>
              <div class="cmm-focusfact" title="${escapeHtml(evidenceTitle)}"><span>AI checks</span><strong>${escapeHtml(String(aiChecks))}</strong></div>
            </div>
          </div>
          <div class="cmm-focusorbs-stack" aria-label="Selected concept scores and public averages">
            <div class="cmm-focusorbs" aria-label="Selected concept mastery and prerequisite readiness scores">
              <div class="cmm-scoreorb cmm-scoreorb--mastery${pct == null ? ' is-unavailable' : ''}" style="${escapeHtml(scoreOrbStyle(entry))}" title="${escapeHtml(readinessValueLabel(pct))}" aria-label="${escapeHtml(readinessValueLabel(pct))}"><span>${pct == null ? '–' : escapeHtml(String(pct))}</span><small>Mastery</small></div>
              <div class="cmm-scoreorb cmm-scoreorb--prereq is-loading" data-cmm-prereq-readiness-for="${escapeHtml(concept.location)}" title="Prerequisite readiness loading" aria-label="Prerequisite readiness loading"><span data-cmm-prereq-pct>--</span><small>Prereq</small></div>
            </div>
            <div class="cmm-public-score-avgs" aria-label="Public averages for this concept">
              <div class="cmm-public-score-avg" data-cmm-public-score-avg="mastery" data-cmm-public-score-for="${escapeHtml(concept.location)}"><span>Public mastery avg</span><strong data-cmm-public-score-value>--</strong></div>
              <div class="cmm-public-score-avg" data-cmm-public-score-avg="prereq" data-cmm-public-score-for="${escapeHtml(concept.location)}"><span>Public prereq avg</span><strong data-cmm-public-score-value>--</strong></div>
            </div>
            <a class="cmm-cta" href="${escapeHtml(href)}">Open page</a>
          </div>
        </div>
      </section>
    `;}
function lectureStatusCounts(lecture,quizzes){const concepts=Array.isArray(lecture&&lecture.concepts)?lecture.concepts:[];const counts={total:Math.max(0,safeNum(lecture&&lecture.total)||concepts.length),notVisited:0,visitedOnly:0,unknown:0,fuzzy:0,clear:0,mastered:0,visited:0,rated:0,openedNoEvidence:0,aiQuiz:0,directMastery:0,};concepts.forEach((concept)=>{const rec=concept&&concept.record?concept.record:null;counts.aiQuiz+=aiQuizCountForConceptLoc(concept&&concept.location,quizzes);counts.directMastery+=directMasteryUpdateCount(rec);const key=levelBucketKey(rec);if(key==='notVisited')counts.notVisited+=1;else if(key==='visitedOnly')counts.visitedOnly+=1;else if(key==='unknown')counts.unknown+=1;else if(key==='fuzzy')counts.fuzzy+=1;else if(key==='clear')counts.clear+=1;else if(key==='mastered')counts.mastered+=1;if(rec&&rec.visited)counts.visited+=1;if(isExplicitRating(rec))counts.rated+=1;if(rec&&rec.visited&&!(concept.score&&concept.score.hasEvidence))counts.openedNoEvidence+=1;});if(!concepts.length&&counts.total>0){counts.rated=Math.max(0,safeNum(lecture&&lecture.rated));counts.visited=Math.max(0,safeNum(lecture&&lecture.visited));counts.notVisited=Math.max(0,counts.total-counts.visited);}
return counts;}
function pctOf(part,total){const denom=Math.max(0,safeNum(total));if(!denom)return 0;return Math.max(0,Math.min(100,Math.round((Math.max(0,safeNum(part))/denom)*100)));}
function lectureMetricForLecture(metric,lecture){const c=lecture.counts;const label=lecture&&lecture.label?lecture.label:`${unitNounFromType(lecture && lecture.unitType)} ${lecture && lecture.lectureNum ? lecture.lectureNum : ''}`.trim();const lectureNum=safeNum(lecture&&lecture.lectureNum);const readiness=lecture&&lecture.meanScore!=null?clampPct(lecture.meanScore):0;const known=!!(lecture&&lecture.meanScore!=null&&lecture.coverage>=GUIDE_COVERAGE_MIN);let pct=0;let count=0;let denom=c.total;let meta='';let toneValue=50;let display='';if(metric.key==='readinessHigh'){pct=known?readiness:0;count=pct;denom=known?c.total:0;toneValue=readiness;display=String(pct);meta=`average ${pct}`;}else if(metric.key==='mastered'){count=c.mastered;denom=c.total;pct=pctOf(count,denom);toneValue=pct;display=`${pct}%`;meta=`Highest mastered share: ${count}/${denom} concepts`;}else if(metric.key==='strong'){count=c.clear+c.mastered;denom=c.total;pct=pctOf(count,denom);toneValue=pct;display=`${pct}%`;meta=`Highest clear or mastered share: ${count}/${denom} concepts`;}else if(metric.key==='fuzzy'){count=c.fuzzy;denom=c.total;pct=pctOf(count,denom);toneValue=100-pct;display=`${pct}%`;meta=`${count} of ${denom}`;}else if(metric.key==='visitedOnly'){count=c.openedNoEvidence;denom=c.visited;pct=pctOf(count,denom);toneValue=100-pct;display=`${pct}%`;meta=`${count} of ${denom} opened`;}else if(metric.key==='notVisited'){count=c.notVisited;denom=c.total;pct=pctOf(count,denom);toneValue=100-pct;display=`${pct}%`;meta=`${denom - count} of ${denom} opened`;}else if(metric.key==='aiQuizCount'){count=c.aiQuiz;denom=Math.max(1,safeNum(metric.maxCount));pct=pctOf(count,denom);toneValue=count>0?86:25;display=String(count);meta=count===1?'1 check':`${count} checks`;}else if(metric.key==='directMasteryCount'){count=c.directMastery;denom=Math.max(1,safeNum(metric.maxCount));pct=pctOf(count,denom);toneValue=count>0?86:25;display=String(count);meta=count===1?'1 rating':`${count} ratings`;}
const unratedReadiness=false;if(metric.tone==='good')toneValue=88;else if(metric.tone==='attention')toneValue=34;return{lecture,label,lectureNum,pct,count,denom,meta,toneValue,display,unratedReadiness};}
function lectureHighlightRow(metric,allLectures){const candidates=(Array.isArray(allLectures)?allLectures:[]).map((lecture)=>lectureMetricForLecture(metric,lecture)).filter((item)=>item.lecture&&item.denom>0&&(!metric.requirePositive||item.count>0)).sort((a,b)=>{if(metric.sort==='asc'){if(a.pct!==b.pct)return a.pct-b.pct;if(b.count!==a.count)return b.count-a.count;}else{if(metric.key==='fuzzy'&&a.count!==b.count)return b.count-a.count;if(b.pct!==a.pct)return b.pct-a.pct;if(b.count!==a.count)return b.count-a.count;}
return safeNum(a.lectureNum)-safeNum(b.lectureNum);});const item=metric.noData?null:(candidates[0]||null);if(!item)return'';return`
      <button type="button" class="cmm-vizrow" data-cmm-jump-lecture="${escapeHtml(String(item.lectureNum))}">
        <span class="cmm-vizrow__award">${escapeHtml(metric.award)}</span>
        <span class="cmm-vizrow__lecture">${escapeHtml(item.label)}</span>
        <span class="cmm-vizrow__meta">${escapeHtml(item.meta)}</span>
      </button>
    `;}
function buildLectureStatusHighlightsCard(summary){const quizzes=readAiQuizCountsByConcept();const lectures=(summary&&Array.isArray(summary.lectures)?summary.lectures:[]).map(l=>({...l,counts:lectureStatusCounts(l,quizzes)}));const unitNoun=summary&&summary.unitNoun?summary.unitNoun:'Lecture';const aiCounts=lectures.map((lecture)=>lectureMetricForLecture({key:'aiQuizCount'},lecture).count);const directCounts=lectures.map((lecture)=>lectureMetricForLecture({key:'directMasteryCount'},lecture).count);const maxAiQuiz=Math.max(1,...aiCounts);const maxDirectMastery=Math.max(1,...directCounts);const metrics=[{key:'readinessHigh',award:'Strongest',sort:'desc',requirePositive:true,tone:'good'},{key:'fuzzy',award:'Most Partial ratings',sort:'desc',requirePositive:true,tone:'attention'},{key:'visitedOnly',award:'Opened, no evidence',sort:'desc',requirePositive:true,tone:'attention'},{key:'notVisited',award:'Least opened',sort:'desc',requirePositive:true,tone:'attention'},{key:'aiQuizCount',award:'Most AI checks',sort:'desc',maxCount:maxAiQuiz,requirePositive:true,tone:'good'},{key:'directMasteryCount',award:'Most self-ratings',sort:'desc',maxCount:maxDirectMastery,requirePositive:true,tone:'good'},];if(!lectures.some((lecture)=>safeNum(lecture&&lecture.evidenced)>0)){metrics.forEach((metric)=>{if(metric.key==='readinessHigh'||metric.key==='fuzzy'){metric.noData=true;}});}
const opened=lectures.some((lecture)=>safeNum(lecture&&lecture.visited)>0||safeNum(lecture&&lecture.evidenced)>0);const rows=opened?metrics.map((metric)=>lectureHighlightRow(metric,lectures)).join(''):'';if(!rows)return'';return`
      <section class="cmm-sidecard cmm-sidecard--chart">
        <div class="cmm-sidecard__kicker">${escapeHtml(unitNoun)} highlights</div>
        <div class="cmm-vizrows">
          ${rows}
        </div>
      </section>
    `;}
function changeToneClass(delta){const n=safeNum(delta);if(n>0)return'is-positive';if(n<0)return'is-negative';return'is-neutral';}
function changeArrowGlyph(delta){const n=safeNum(delta);if(n>0)return'⤴';if(n<0)return'⤵';return'→';}
function changeBeforeAfterHtml(item,changeDate){const before=clampPct(item&&item.before);const after=clampPct(item&&item.after);const tone=changeToneClass(item&&item.delta);const arrow=changeArrowGlyph(item&&item.delta);const date=escapeHtml(String(changeDate||'').trim());return['<span class="cmm-change-ba__was">Was</span> ',`<span class="cmm-change-ba__before">${before}%</span>`,' <span class="cmm-change-ba__dot">·</span> ',`<span class="cmm-change-ba__date">${date}</span>`,` <span class="cmm-change-ba__arrow ${tone}">${arrow}</span> `,`<span class="cmm-change-ba__after ${tone}">${after}%</span>`].join('');}
function buildRecentChangeCard(diagnosis){const hist=diagnosis&&diagnosis.dailyHistory?diagnosis.dailyHistory:null;const current=hist&&hist.current?hist.current:null;const compareBase=hist&&hist.compareBase?hist.compareBase:null;const changeDate=shortDateLabel(current&&current.date?current.date:todayKeyLocal());const changes=compareBase?(hist.lectureChanges||[]).filter((x)=>x&&safeNum(x.delta)!==0).slice().sort((a,b)=>{const absDiff=Math.abs(safeNum(b.delta))-Math.abs(safeNum(a.delta));if(absDiff!==0)return absDiff;if(safeNum(b.delta)!==safeNum(a.delta))return safeNum(b.delta)-safeNum(a.delta);return safeNum(a.lectureNum)-safeNum(b.lectureNum);}).slice(0,3):[];if(!changes.length)return'';return`
      <section class="cmm-sidecard cmm-sidecard--chart">
        <div class="cmm-sidecard__kicker">Recent mastery change</div>
        <div class="cmm-change-list cmm-change-list--compact">
          ${changes.length ? changes.map((item) => `
            <button type="button" class="cmm-change-row cmm-change-row--${changeToneClass(item.delta)}" data-cmm-jump-lecture="${escapeHtml(String(item.lectureNum))}">
              <span class="cmm-change-row__label">${escapeHtml(item.label)}</span>
              <span class="cmm-change-row__right">
                <span class="cmm-change-row__beforeafter ${changeToneClass(item.delta)}">${changeBeforeAfterHtml(item,changeDate)}</span>
              </span>
            </button>
          `).join('') : '<div class="cmm-sidecard__empty">No recent lecture change yet.</div>'}
        </div>
      </section>
    `;}
const MIX_TIERS=[{key:'weak',label:'Weak',range:'below 30',tone:10},{key:'partial',label:'Partial',range:'30–54',tone:40},{key:'good',label:'Mostly there',range:'55–74',tone:65},{key:'solid',label:'Solid',range:'75+',tone:92},{key:'none',label:'No evidence',range:'',tone:null},];function tierMix(entries){const cm=window.ConceptMastery;const counts=Object.fromEntries(MIX_TIERS.map((t)=>[t.key,0]));(entries||[]).forEach((item)=>{const key=item.score==null?'none':cm&&typeof cm.scoreTier==='function'?cm.scoreTier(item.score).key:'none';counts[key in counts?key:'none']+=1;});return MIX_TIERS.map((t)=>Object.assign({count:counts[t.key]},t));}
function buildMixBar(h){const total=Math.max(1,safeNum(h.total));const segs=h.mix.filter((t)=>t.count>0).map((t)=>{const name=`${t.label}${t.range ? ` (${t.range})` : ''}: ${t.count}`;return`<span class="cmm-mix__seg cmm-mix__seg--${t.key}" style="${t.tone == null ? '' : escapeHtml(readinessToneStyle(t.tone))}flex-grow:${t.count}" title="${escapeHtml(name)}"></span>`;}).join('');const legend=h.mix.map((t)=>`<li class="cmm-mix__key cmm-mix__key--${t.key}${t.count ? '' : ' is-zero'}" title="${escapeHtml(t.range ? `Mastery ${t.range}` : 'No rating or AI-check answer yet')}"><i style="${t.tone == null ? '' : escapeHtml(readinessToneStyle(t.tone))}"></i>${escapeHtml(t.label)} <b>${t.count}</b></li>`).join('');return`
      <div class="cmm-mix">
        <div class="cmm-mix__bar" role="img" aria-label="${escapeHtml(`${h.evidenced} of ${h.total} concepts have evidence. ` + h.mix.map((t) => `${t.label} ${t.count}`).join(', '))}">${segs}</div>
        <ul class="cmm-mix__legend">${legend}</ul>
        <div class="cmm-mix__facts"><span><b>${escapeHtml(`${h.evidenced}/${h.total}`)}</b> with evidence (${Math.round(safeNum(h.evidenced) / total * 100)}%)</span><span title="Opening a page is not evidence"><b>${escapeHtml(`${h.visited}/${h.total}`)}</b> opened</span></div>
      </div>
    `;}
function buildHeatmapRow(lecture,diagnosis){const diag=(diagnosis&&diagnosis.lectureDiagnostics||[]).find((item)=>item.lectureNum===lecture.lectureNum)||null;const unrated=!(lecture&&lecture.meanScore!=null&&lecture.coverage>=GUIDE_COVERAGE_MIN);const tone=unrated?'':(diag?diag.tone:lectureHeatTone(lecture));const score=unrated?0:clampPct(lecture.meanScore);const concepts=Array.isArray(lecture.concepts)?lecture.concepts:[];return`
      <div class="cmm-row ${unrated ? 'is-unrated' : tone}">
        <button type="button" class="cmm-row__label" data-cmm-jump-lecture="${escapeHtml(String(lecture.lectureNum))}">
          <span class="cmm-row__title">${escapeHtml(lecture.label)}</span>
          <span class="cmm-row__meta">
            <span class="cmm-row__cov" title="${escapeHtml(`${lecture.evidenced} of ${lecture.total} concepts with evidence`)}"><span class="cmm-row__covbar"><i style="width:${Math.round(pctOf(lecture.evidenced, lecture.total))}%"></i></span><span class="cmm-row__meta-line">${escapeHtml(`${lecture.evidenced}/${lecture.total}`)}<span class="cmm-row__meta-long"> with evidence</span></span></span>
            ${lecture.weak ? `<span class="cmm-row__weak">${escapeHtml(`${lecture.weak} weak`)}</span>` : ''}
            <span class="cmm-row__scroll-hint" hidden>Scroll tiles ↔</span>
          </span>
        </button>
        <div class="cmm-row__tiles" role="group" aria-label="${escapeHtml(lecture.label)} concept tiles">
          ${concepts.map((concept) => {
            const entry = diagnosis.byConcept.get(concept.location);
            const rec = concept.record;
            const isActive = state.selectedConceptLoc === concept.location;
            const tileTitle = `${plainMathTitle(concept.title)} · ${levelLabel(rec)} · ${readinessValueLabel(readinessPct(entry))}`;
            return `
              <button
                type="button"
                 class="cmm-tile ${levelClass(rec)} ${!entry||entry.score==null?'is-unrated':''} ${isActive?'is-active':''}"
                data-cmm-select-concept="${escapeHtml(concept.location)}"
                title="${escapeHtml(tileTitle)}"
                aria-label="${escapeHtml(tileTitle)}"
                aria-pressed="${isActive?'true':'false'}"
                style="${tileStyle(entry)}"
              >
                <span class="cmm-tile__txt">${escapeHtml(levelShort(rec))}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="cmm-row__risk">
          <span class="cmm-riskchip${unrated ? ' is-unrated' : ''}" style="${unrated ? '' : escapeHtml(readinessToneStyle(score))}" title="${escapeHtml(unrated ? `${lecture.label} · not enough evidence yet` : `${lecture.label} · average ${readinessValueLabel(score)}`)}">${unrated ? '?' : escapeHtml(String(score))}</span><span class="cmm-row__risklabel">${unrated ? 'Not known' : 'Mastery'}</span>
        </div>
      </div>
    `;}
function buildVisualStage(summary,diagnosis){const selected=ensureSelectedConcept(summary,diagnosis);const unitNoun=summary&&summary.unitNoun?summary.unitNoun:'Lecture';return`
      <div class="cmm-stage">
        <section class="cmm-stage__main">
          <div class="cmm-stagehead">
            <div>
              <div class="cmm-sidecard__kicker">Concept map by ${escapeHtml(unitNoun.toLowerCase())}</div>
              <div class="cmm-stagehead__sub">One square per concept. Select a square to see its details.</div>
            </div>
            <div class="cmm-legendwrap"><div class="cmm-legend">
              <span class="cmm-legend__label">Low</span>
              <span class="cmm-legend__bar"></span>
              <span class="cmm-legend__label">High mastery</span>
            </div>
            <div class="cmm-keys"><span class="cmm-key"><i class="cmm-key__open" aria-hidden="true"></i>Opened, no evidence</span><span class="cmm-key"><i class="cmm-key__none" aria-hidden="true"></i>Not opened</span></div></div>
          </div>
          <details class="cmm-more" data-mk-note>
            <summary>How to read the map</summary>
            <p>Each square is one concept, coloured by mastery once you have rated it or answered an AI check. An outlined square is a page you opened without evidence yet; a grey square is a page you have not opened. Select a square to see its name and your own rating. Concepts covered in several units are listed once, under the first unit named in their tags for this course.</p>
          </details>
          <div class="cmm-heatmap">
            ${(summary && summary.lectures ? summary.lectures : []).map((lecture) => buildHeatmapRow(lecture, diagnosis)).join('') || `<div class="cmm-error">No ${escapeHtml(unitNoun.toLowerCase())} data yet.</div>`}
          </div>
        </section>
        <aside class="cmm-stage__side">
          ${buildSelectedConceptCard(selected)}
          ${buildLectureStatusHighlightsCard(summary)}
          ${buildRecentChangeCard(diagnosis)}
        </aside>
      </div>
    `;}
function cmmSyncTileScrollHints(panel){if(!panel)return;Array.from(panel.querySelectorAll('.cmm-row'),row=>{const tiles=row.querySelector('.cmm-row__tiles');const hint=row.querySelector('.cmm-row__scroll-hint');return tiles&&hint?{tiles,hint,overflow:tiles.clientWidth>0&&tiles.scrollWidth>tiles.clientWidth+1}:null;}).forEach(measured=>{if(!measured)return;const{tiles,hint,overflow}=measured;hint.hidden=!overflow;if(overflow)tiles.setAttribute('aria-description','Scroll horizontally to see more concepts.');else tiles.removeAttribute('aria-description');});}
function cmmRevealFocusedTile(tile){if(!tile||!tile.classList.contains('cmm-tile'))return;const group=tile.closest('.cmm-row__tiles');if(!group||!(group.clientWidth>0)||group.scrollWidth<=group.clientWidth)return;const bounds=group.getBoundingClientRect();const target=tile.getBoundingClientRect();const left=bounds.left+(group.clientLeft||0);const right=left+group.clientWidth;const delta=target.left<left?target.left-left:target.right>right?target.right-right:0;if(delta)group.scrollLeft=Math.max(0,Math.min(group.scrollWidth-group.clientWidth,group.scrollLeft+delta));}
function levelLabel(rec){if(!rec)return"Not visited";if(!rec.visited&&!isExplicitRating(rec))return"Not visited";if(!isExplicitRating(rec))return"Visited";if(rec.m===3)return"Mastered";if(rec.m===2)return"Clear";if(rec.m===1)return"Partial";if(rec.m===0)return"Unknown";return rec.visited?"Visited":"Not visited";}
function levelClass(rec){if(!rec)return"is-none";if(!rec.visited&&!isExplicitRating(rec))return"is-none";if(!isExplicitRating(rec))return"is-visit";if(rec.m===3)return"is-m3";if(rec.m===2)return"is-m2";if(rec.m===1)return"is-m1";if(rec.m===0)return"is-m0";return"is-none";}
function quizFilterAvailable(){return!window.__mkExamMode&&window.MkStartupPrefs?.isEnabled?.('aiQuiz')!==false;}
async function quizPages(){if(state.quizPages)return;const url=new URL('assets/ai-mcq-index.json',getSiteRootUrl()).href;const index=window.__AIMCQIndexData||await __mkFetchSearchIndex(url,{cache:'no-cache'});if(!Array.isArray(index?.concepts)||!index.concepts.every(id=>typeof id==='string'&&id.trim())){if(window.__mkSharedJsonPromiseMap)delete window.__mkSharedJsonPromiseMap[url];throw new Error('Quiz list unavailable');}
state.quizPages=new Set(index.concepts.map(cmmComparableMasteryLocation));}
async function toggleQuizFilter(anchor,panel,button){if(button.disabled||!quizFilterAvailable())return;const note=q('.cmm-quiz-note',panel);note.hidden=true;if(!state.quizPages){button.disabled=true;button.setAttribute('aria-busy','true');try{await quizPages();}
catch(_){note.hidden=false;return;}
finally{button.disabled=false;button.removeAttribute('aria-busy');}
if(!button.isConnected||!state.open)return;}
state.filters.unquizzed=!state.filters.unquizzed;redrawPart(anchor,panel,showFilteredLectures);}
function matchesFilters(concept){if(state.filters.unquizzed){const key=cmmComparableMasteryLocation(concept.location);if(!state.quizPages?.has(key)||attemptedQuizzes.has(key)||concept.score?.counts?.quizAnswers)return false;}
const rec=concept.record;const wantWeak=!!state.filters.weak;const wantUnvisited=!!state.filters.unvisited;if(!wantWeak&&!wantUnvisited)return true;const isWeak=!!(concept.score&&concept.score.hasEvidence&&concept.score.score<GUIDE_WEAK_BELOW);const isUnvisited=!rec||!rec.visited;if(wantWeak&&wantUnvisited)return isWeak||isUnvisited;if(wantWeak)return isWeak;if(wantUnvisited)return isUnvisited;return true;}
function summariseData(pages,courseToken){const masteryAll=readAllMastery();const comparable=new Map();Object.entries(masteryAll).forEach(([key,record])=>{const loc=cmmComparableMasteryLocation(key);if(!loc)return;const old=comparable.get(loc);const ts=Math.max(safeNum(record.updatedAt),safeNum(record.lastReviewed),safeNum(record.ratingClearedAt));if(!old||ts>old.ts)comparable.set(loc,{record,ts});});const lectures=new Map();const now=Date.now();const cm=window.ConceptMastery;const scoreFor=cm&&typeof cm.scoreReader==='function'?cm.scoreReader({masteryMap:masteryAll}):null;const noScore={score:null,hasEvidence:false,n:0,band:'none',counts:{}};const concepts=pages.map((page)=>{const match=comparable.get(cmmComparableMasteryLocation(page.location));const raw=masteryAll[normLoc(page.location)]||match&&match.record;const record=normaliseRecord(raw);const score=scoreFor?scoreFor(page.location,raw||null):noScore;const tags=Array.isArray(page.tags)?page.tags:[];const lectureInfo=lectureInfoFromTags(tags,courseToken);const unitType=lectureInfo&&lectureInfo.unitType?lectureInfo.unitType:"lecture";const lectureNum=lectureInfo&&lectureInfo.lectureNum?lectureInfo.lectureNum:0;const lastActivity=Math.max(safeNum(score.lastEvidenceAt),safeNum(record.lastViewed),safeNum(record.lastReviewed),latestTsFromHistory(record.history));const recent=!!(lastActivity&&now-lastActivity<=RECENT_WINDOW_MS);const concept={location:normLoc(page.location),title:cleanTitle(page.title),tags,lectureNum,unitType,record,score,lastActivity,recent,};if(!lectures.has(lectureNum)){lectures.set(lectureNum,{lectureNum,unitType,concepts:[],total:0,visited:0,rated:0,weak:0,recent:0,evidenced:0,sumScore:0,});}
const lec=lectures.get(lectureNum);if(unitType==="week")lec.unitType="week";lec.concepts.push(concept);lec.total+=1;if(record&&record.visited)lec.visited+=1;if(isExplicitRating(record))lec.rated+=1;if(score.hasEvidence){lec.evidenced+=1;lec.sumScore+=score.score;if(score.score<GUIDE_WEAK_BELOW)lec.weak+=1;}
if(recent)lec.recent+=1;return concept;});const lectureList=Array.from(lectures.values()).sort((a,b)=>{const la=a.lectureNum>0?a.lectureNum:Number.MAX_SAFE_INTEGER;const lb=b.lectureNum>0?b.lectureNum:Number.MAX_SAFE_INTEGER;if(la!==lb)return la-lb;return a.concepts.length-b.concepts.length;}).map((lecture)=>{lecture.meanScore=lecture.evidenced?Math.round(lecture.sumScore/lecture.evidenced):null;lecture.coverage=lecture.total?lecture.evidenced/lecture.total:0;lecture.label=lecture.lectureNum>0?`${unitNounFromType(lecture.unitType)} ${lecture.lectureNum}`:'Other';lecture.concepts.sort((a,b)=>{const aw=a.score.hasEvidence&&a.score.score<GUIDE_WEAK_BELOW?1:0;const bw=b.score.hasEvidence&&b.score.score<GUIDE_WEAK_BELOW?1:0;if(bw!==aw)return bw-aw;const av=a.record&&a.record.visited?1:0;const bv=b.record&&b.record.visited?1:0;if(av!==bv)return av-bv;return String(a.title||'').localeCompare(String(b.title||''),undefined,{sensitivity:'base'});});return lecture;});const total=concepts.length;const visited=concepts.filter((x)=>x.record&&x.record.visited).length;const rated=concepts.filter((x)=>x.record&&isExplicitRating(x.record)).length;const withEvidence=concepts.filter((x)=>x.score.hasEvidence);const evidenced=withEvidence.length;const weak=withEvidence.filter((x)=>x.score.score<GUIDE_WEAK_BELOW).length;const recent=concepts.filter((x)=>x.recent).length;const avgScore=evidenced?Math.round(withEvidence.reduce((acc,x)=>acc+x.score.score,0)/evidenced):null;const ns=withEvidence.map((x)=>x.score.n).sort((p,q)=>p-q);const medianN=ns.length?ns[Math.floor((ns.length-1)/2)]:0;const evidenceBand=evidenced?(medianN>=5?'high':medianN>=2?'medium':'low'):'none';const latestConcept=concepts.filter((x)=>x.lastActivity>0).sort((a,b)=>b.lastActivity-a.lastActivity)[0]||null;const unitNoun=lectureList.some((lecture)=>lecture&&lecture.unitType==='week')?'Week':'Lecture';return{concepts,lectures:lectureList,unitNoun,totals:{total,visited,rated,evidenced,weak,recent,avgScore,evidenceBand},latestConcept,masteryMap:masteryAll,scoreFor,scoreAvailable:!!scoreFor,};}
async function loadCourseMapData(anchor){const context=cmmMasteryContext();const route=currentRelPath();if(context==null)throw cmmMasteryReadError();const ready=cmmEnsureMasteryReader();if(ready)await ready;if(context!==cmmMasteryContext()||route!==currentRelPath())throw cmmMasteryReadError();const courseToken=courseTokenForPage(anchor);const scope=currentCourseScope();const key=`${courseToken}|${scope.yearSeg}|${scope.courseSeg}`;if(state.data&&state.data.key===key){state.data.summary=summariseData(state.data.pages,courseToken);return state.data;}
if(state.loadPromise&&state.loadPromise.key===key&&state.loadPromise.context===context)return state.loadPromise;const promise=(async()=>{const root=getSiteRootUrl();const held=typeof window.__mkSearchIndexDemand==='function'&&!window.__mkSearchIndexRelease;const url=new URL(held?'assets/search-pages.json':'search/search_index.json',root).toString();const request=__mkFetchSearchIndex(url,{cache:'no-cache'});const j=await request;if(context!==cmmMasteryContext()||route!==currentRelPath())throw cmmMasteryReadError();if(!j||!Array.isArray(j.docs)){[window.__mkSharedJsonPromiseMap,window.__mkMaterialSearchIndexPromises].forEach((cache)=>{if(cache&&cache[url]===request)delete cache[url];});throw new Error('Invalid course search index');}
const catalogue=courseOwnershipCatalogue(j.docs,courseToken,scope);const pages=aggregateDocsToPages(j.docs).filter((page)=>pageMatchesCourse(page,courseToken,scope,catalogue)).filter(isCoreCurriculumPage);const data={key,courseToken,scope,pages,summary:summariseData(pages,courseToken),};if(state.loadPromise===promise)state.data=data;return data;})();promise.key=key;promise.context=context;state.loadPromise=promise;try{return await promise;}finally{if(state.loadPromise===promise)state.loadPromise=null;}}
function cmmIOSCompleteToolbarOcclusionPx(){if(!cmmIsTouchLikeViewport()||!cmmIsIOSWebKitMobile())return 0;try{const vv=window.visualViewport;const layoutH=Math.max(1,Number(window.innerHeight)||Number(document.documentElement&&document.documentElement.clientHeight)||1);const vvBottom=vv?((Number(vv.offsetTop)||0)+(Number(vv.height)||0)):layoutH;const visualGap=vv?Math.max(0,Math.round(layoutH-vvBottom)):0;let screenH=0;try{screenH=Math.max(Number(window.screen&&window.screen.height)||0,Number(window.screen&&window.screen.width)||0);}catch(_){screenH=0;}
const safe=Math.max(0,cmmReadSafeAreaBottomInsetPx());const screenGap=screenH>0?Math.max(0,Math.round(screenH-layoutH-safe)):0;const raw=Math.max(visualGap,screenGap);if(raw<56)return 0;return cmmClamp(raw,64,260);}catch(_){return 0;}}
function cmmUpdateViewportMetrics(){try{const modal=document.getElementById('mk-course-mastery-map-modal');if(!state.open||!modal||modal.hidden)return;const setModalVar=(name,value)=>{if(modal.style.getPropertyValue(name)!==value)modal.style.setProperty(name,value);};const vv=window.visualViewport;const layoutW=Math.max(1,Number(window.innerWidth)||Number(document.documentElement&&document.documentElement.clientWidth)||1);const layoutH=Math.max(1,Number(window.innerHeight)||Number(document.documentElement&&document.documentElement.clientHeight)||1);const vvLeft=vv?(Number(vv.offsetLeft)||0):0;const vvTop=vv?(Number(vv.offsetTop)||0):0;const vvW=vv&&Number(vv.width)?Number(vv.width):layoutW;const vvH=vv&&Number(vv.height)?Number(vv.height):layoutH;const vvBottom=vvTop+vvH;if(vvH>0)setModalVar('--cmm-vh',cmmPx(vvH));if(!cmmIsTouchLikeViewport()){setModalVar('--cmm-mobile-top-pad','0px');setModalVar('--cmm-mobile-bottom-pad','0px');['--cmm-doc-left','--cmm-doc-top','--cmm-doc-width','--cmm-doc-height','--cmm-visible-height','--cmm-ios-hidden-tail'].forEach((name)=>{try{modal.style.removeProperty(name);}catch(_){}});const dialog=q('.cmm-modal__dialog',modal);if(dialog)dialog.classList.remove('cmm-ios-bottom-continued');return;}
const isIOS=cmmIsIOSWebKitMobile();const toolbarOcclusion=cmmIOSCompleteToolbarOcclusionPx();const iosFallback=isIOS&&toolbarOcclusion===0&&layoutH-vvBottom<40?112:0;const safeStrip=Math.max(cmmReadSafeAreaBottomInsetPx(),vv?Math.max(0,Math.round(layoutH-vvBottom)):0,toolbarOcclusion,iosFallback);const visibleBottom=vv?Math.max(0,vvBottom):layoutH;const layoutBottom=Math.max(layoutH,visibleBottom)+Math.max(0,safeStrip)+(isIOS?56:0);const docLeft=vv&&Number.isFinite(vv.pageLeft)?vv.pageLeft:cmmPageScrollXNow()+vvLeft;const docTop=window.MkDocSheet?window.MkDocSheet.pageTop():vv&&Number.isFinite(vv.pageTop)?Math.max(0,vv.pageTop):cmmPageScrollYNow()+vvTop;const docHeight=Math.max(80,Math.ceil(layoutBottom-vvTop));const visibleHeight=Math.max(80,Math.ceil(vvH||layoutH));const hiddenTail=Math.max(0,Math.ceil(docHeight-visibleHeight));const vars={'--cmm-doc-left':cmmPx(docLeft),'--cmm-doc-top':cmmPx(docTop),'--cmm-doc-width':cmmPx(vvW||layoutW),'--cmm-doc-height':cmmPx(docHeight),'--cmm-visible-height':cmmPx(visibleHeight),'--cmm-ios-hidden-tail':cmmPx(hiddenTail),'--cmm-mobile-top-pad':'0px','--cmm-mobile-bottom-pad':'0px',};Object.keys(vars).forEach((name)=>{try{setModalVar(name,vars[name]);}catch(_){}});const dialog=q('.cmm-modal__dialog',modal);if(dialog)dialog.classList.toggle('cmm-ios-bottom-continued',hiddenTail>12||safeStrip>12);}catch(_){}}
function cmmBindViewportMetricsOnce(){if(window.__cmmViewportMetricsBoundV22)return;window.__cmmViewportMetricsBoundV22=true;const update=event=>{cmmUpdateViewportMetrics();if(!event||event.type!=='scroll')cmmSyncTileScrollHints(document.getElementById(PANEL_ID));};try{window.addEventListener('resize',update,{passive:true});}catch(_){window.addEventListener('resize',update);}
try{window.addEventListener('orientationchange',()=>window.setTimeout(update,80),{passive:true});}catch(_){window.addEventListener('orientationchange',()=>window.setTimeout(update,80));}
try{window.addEventListener('scroll',update,{passive:true});}catch(_){window.addEventListener('scroll',update);}
try{if(window.visualViewport){window.visualViewport.addEventListener('resize',update,{passive:true});window.visualViewport.addEventListener('scroll',update,{passive:true});}}catch(_){}}
function ensureStyles(){cmmUpdateViewportMetrics();cmmBindViewportMetricsOnce();if(document.getElementById(STYLE_ID))return;const st=document.createElement('style');st.id=STYLE_ID;st.textContent=`
      /* The button in the course title (its look: course-atlas.css). */
      .cmm-h1-row{ display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
      .cmm-h1-row .cmm-h1-text{ min-width:0; flex:1 1 auto; }
      .cmm-h1-entry-wrap{ flex:0 0 auto; display:flex; align-items:center; }
      .cmm-h1-entry{ box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; white-space:nowrap; cursor:pointer; }
      .cmm-h1-entry__icon{ display:inline-flex; flex:0 0 auto; }

      /* ---- The window ----
         The theme's picture (title row, page between the cards) comes from
         window-scene.css; without it the window is plain. On a phone the window
         lies in the document at the page's own offset (--cmm-doc-*), so that it
         reaches the bottom of the screen on the iPhone too. */
      html.cmm-modal-open, body.cmm-modal-open{ overflow:hidden !important; }
      .cmm-modal{
        --cmm-paper:var(--md-default-bg-color); --cmm-fg:var(--md-default-fg-color); --cmm-muted:var(--md-default-fg-color--light);
        --cmm-line:color-mix(in srgb, var(--cmm-fg) 16%, var(--cmm-paper)); --cmm-inset:color-mix(in srgb, var(--cmm-fg) 5%, var(--cmm-paper));
        --cmm-page:var(--mk-surface-material, #f2f3f5); --cmm-link:var(--md-typeset-a-color);
        position:fixed; inset:0; z-index:2147483000; box-sizing:border-box; padding:22px; overflow:hidden;
        color:var(--cmm-fg); font:400 14px/1.5 var(--mk-body-font-family, var(--md-text-font-family, system-ui));
      }
      body[data-md-color-scheme="slate"] .cmm-modal{ --cmm-page:var(--mk-surface-material, #242832); }
      .cmm-modal[hidden], .cmm-modal [hidden]{ display:none !important; }
      .cmm-modal *, .cmm-modal *::before, .cmm-modal *::after{ box-sizing:border-box; }
      .cmm-modal__backdrop{ position:absolute; inset:0; background:rgb(12 16 32 / .44); }
      .cmm-modal__dialog{ position:relative; display:flex; flex-direction:column; width:min(1120px, 100%); height:min(900px, 100%); margin:0 auto; overflow:hidden; border-radius:20px; background:var(--cmm-page); box-shadow:0 24px 80px rgb(0 0 0 / .3); }
      .cmm-bar{ flex:none; display:flex; align-items:center; gap:10px; min-height:66px; padding:10px 14px 10px 20px; border-bottom:1px solid var(--cmm-line); background:var(--cmm-paper); }
      .cmm-bar__text{ flex:1 1 auto; min-width:0; }
      .cmm-title{ font:750 21px/1.25 var(--mk-header-font-family, var(--md-text-font-family, system-ui)); }
      .cmm-bar__course{ font-size:13px; line-height:1.35; overflow-wrap:anywhere; }
      .cmm-modal__close{ flex:none; display:grid; place-items:center; width:44px; height:44px; padding:0; border:1px solid var(--cmm-line); border-radius:12px; color:var(--cmm-fg); background:var(--cmm-paper); cursor:pointer; }
      #${PANEL_ID}{ flex:1 1 auto; min-height:0; margin:0; padding:14px 16px 104px; overflow:hidden auto; overscroll-behavior:contain; }

      #${PANEL_ID} :is(.cmm-head, .cmm-nextcard, .cmm-stage__main, .cmm-sidecard, .cmm-listwrap, .cmm-error, .cmm-loading){ margin:0; border:1px solid var(--cmm-line); border-radius:14px; color:var(--cmm-fg); background:var(--cmm-paper); }
      #${PANEL_ID} :is(.cmm-error, .cmm-loading){ padding:16px; }
      #${PANEL_ID} .cmm-body{ display:grid; gap:14px; margin-top:14px; }
      #${PANEL_ID} .cmm-sidecard__kicker{ color:var(--cmm-fg); font-size:15px; font-weight:700; line-height:1.35; }
      #${PANEL_ID} :is(.cmm-note, .cmm-sidecard__sub, .cmm-stagehead__sub, .cmm-nextcard__hint, .cmm-sidecard__empty){ color:var(--cmm-muted); font-size:13px; line-height:1.45; text-wrap:balance; }
      #${PANEL_ID} :is(.cmm-concept__title, .cmm-focuscard__titlelink, .cmm-nextitem__main a){ color:var(--cmm-link); font-weight:700; overflow-wrap:anywhere; }
      #${PANEL_ID} :is(.cmm-filter, .cmm-cta){ display:inline-flex; align-items:center; justify-content:center; min-height:38px; margin:0; padding:6px 13px; border:1px solid var(--cmm-line); border-radius:10px; color:var(--cmm-fg); background:var(--cmm-inset); font:600 13px/1.35 var(--mk-body-font-family, var(--md-text-font-family, system-ui)); text-decoration:none; cursor:pointer; }
      #${PANEL_ID} .cmm-filter.is-on{ border-color:var(--cmm-fg); color:var(--cmm-paper); background:var(--cmm-fg); }

      /* A score: the colour runs from low to high, the number keeps the text colour. */
      #${PANEL_ID} :is(.cmm-nextitem__score, .cmm-riskchip, .cmm-lecture__score strong, .cmm-scoreorb){ --cmm-hue:hsl(var(--cmm-h, 210) 48% 47%); border:1.5px solid var(--cmm-hue); color:var(--cmm-fg); background:color-mix(in srgb, var(--cmm-hue) 20%, var(--cmm-paper)); font-weight:700; font-variant-numeric:tabular-nums; }
      #${PANEL_ID} .cmm-riskchip.is-unrated,
      #${PANEL_ID} .cmm-lecture__score.is-unrated strong,
      #${PANEL_ID} :is(.cmm-nextitem__score.is-none, .cmm-scoreorb.is-unavailable){ border:1.5px dashed var(--cmm-line); color:var(--cmm-muted); background:none; }

      /* Summary: the course as a mountain range, the average as the sun over it */
      #${PANEL_ID} .cmm-head{ position:relative; overflow:hidden; background:linear-gradient(color-mix(in srgb, var(--cmm-link) 11%, var(--cmm-paper)), var(--cmm-paper) 240px); }
      #${PANEL_ID} .cmm-head__row{ position:relative; z-index:1; display:flex; justify-content:space-between; gap:18px; padding:18px 22px 0; }
      /* While the numbers load, and when they cannot be shown, nothing follows this line. */
      #${PANEL_ID} .cmm-head__row:last-child{ padding-bottom:18px; }
      #${PANEL_ID} .cmm-headreadiness-wrap{ flex:none; align-self:flex-start; margin-bottom:-46px; }
      #${PANEL_ID} .cmm-ring{ display:grid; place-content:center; justify-items:center; gap:1px; width:112px; height:112px; margin:0; padding:14px; border:0; border-radius:50%; color:var(--cmm-fg); background:radial-gradient(closest-side, var(--cmm-paper) 82%, transparent 83%), conic-gradient(hsl(var(--cmm-h, 210) 48% 47%) calc(var(--cmm-pct) * 1%), var(--cmm-line) 0); box-shadow:0 0 0 12px color-mix(in srgb, var(--cmm-link) 9%, transparent), 0 0 0 26px color-mix(in srgb, var(--cmm-link) 5%, transparent); font:inherit; cursor:pointer; }
      #${PANEL_ID} .cmm-ring strong{ font-size:30px; line-height:1.05; font-variant-numeric:tabular-nums; }
      #${PANEL_ID} .cmm-ring span{ max-width:76px; color:var(--cmm-muted); font-size:12px; line-height:1.2; text-align:center; }
      #${PANEL_ID} .cmm-range{ position:relative; height:172px; margin-top:6px; }
      #${PANEL_ID} .cmm-range__art{ position:absolute; inset:0 0 auto; display:block; width:100%; height:140px; }
      #${PANEL_ID} .cmm-range__far{ fill:color-mix(in srgb, var(--cmm-link) 13%, var(--cmm-paper)); }
      #${PANEL_ID} .cmm-range__far--near{ fill:color-mix(in srgb, var(--cmm-link) 20%, var(--cmm-paper)); }
      #${PANEL_ID} .cmm-range__rock{ fill:color-mix(in srgb, var(--cmm-link) 34%, var(--cmm-paper)); stroke:color-mix(in srgb, var(--cmm-link) 62%, var(--cmm-paper)); stroke-width:1.4; stroke-linejoin:round; vector-effect:non-scaling-stroke; }
      #${PANEL_ID} .cmm-range__rock--back{ fill:color-mix(in srgb, var(--cmm-link) 25%, var(--cmm-paper)); }
      #${PANEL_ID} .cmm-range__climb{ fill:color-mix(in srgb, hsl(var(--cmm-h, 210) 48% 47%) 82%, var(--cmm-paper)); }
      #${PANEL_ID} .cmm-range__shade{ fill:color-mix(in srgb, var(--cmm-link) 46%, #14182c); opacity:.26; }
      #${PANEL_ID} .cmm-range__ground{ fill:color-mix(in srgb, var(--cmm-link) 26%, var(--cmm-paper)); }
      #${PANEL_ID} .cmm-range__pine{ fill:color-mix(in srgb, var(--cmm-link) 58%, var(--cmm-paper)); }
      #${PANEL_ID} .cmm-range__peaks{ position:absolute; inset:0; display:grid; }
      #${PANEL_ID} .cmm-peak{ position:relative; display:grid; align-items:end; justify-items:center; min-width:0; margin:0; padding:0 0 4px; border:0; color:var(--cmm-fg); background:none; font:inherit; cursor:pointer; }
      #${PANEL_ID} .cmm-peak span{ display:grid; place-items:center; min-width:24px; height:24px; padding:0 4px; border-radius:999px; font-size:13px; font-weight:700; font-variant-numeric:tabular-nums; }
      #${PANEL_ID} .cmm-peak:hover span{ background:var(--cmm-line); }
      #${PANEL_ID} .cmm-peak.is-next span{ color:var(--cmm-paper); background:var(--cmm-fg); }
      #${PANEL_ID} .cmm-peak__flag{ position:absolute; left:calc(50% - 3px); top:calc(var(--cmm-top) - 24px); width:18px; height:26px; fill:var(--cmm-link); stroke:var(--cmm-fg); stroke-width:1.5; stroke-linejoin:round; stroke-linecap:round; }
      #${PANEL_ID} .cmm-range__key{ margin:2px 22px 0; color:var(--cmm-muted); font-size:13px; line-height:1.45; }
      #${PANEL_ID} .cmm-head__foot{ display:grid; gap:8px; padding:12px 22px 16px; }
      #${PANEL_ID} .cmm-mix{ grid-template-columns:minmax(0, 1fr) auto; }
      #${PANEL_ID} .cmm-mix__bar{ grid-column:1 / -1; }
      #${PANEL_ID} .cmm-readiness-help{ position:absolute; z-index:4; top:14px; right:146px; width:min(340px, 62vw); padding:12px 14px; border:1px solid var(--cmm-line); border-radius:12px; background:var(--cmm-paper); box-shadow:0 12px 34px rgb(0 0 0 / .22); font-size:13px; }
      #${PANEL_ID} .cmm-headcopy{ display:grid; align-content:start; justify-items:start; gap:6px; min-width:0; }
      #${PANEL_ID} .cmm-sub{ font-size:18px; font-weight:700; line-height:1.35; text-wrap:balance; }
      #${PANEL_ID} .cmm-cta--start{ margin-top:4px; border-color:var(--cmm-link); font-weight:650; }
      #${PANEL_ID} .cmm-headcopy .cmm-note{ display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px; }
      #${PANEL_ID} .cmm-mix{ display:grid; gap:9px; }
      #${PANEL_ID} .cmm-mix__bar{ display:flex; gap:2px; height:12px; overflow:hidden; border-radius:999px; }
      #${PANEL_ID} .cmm-mix__seg{ min-width:4px; background:hsl(var(--cmm-h) 48% 47%); }
      #${PANEL_ID} .cmm-mix__seg--none{ background:var(--cmm-line); }
      #${PANEL_ID} .cmm-mix__legend{ display:flex; flex-wrap:wrap; gap:4px 16px; margin:0; padding:0; list-style:none; font-size:13px; }
      #${PANEL_ID} .cmm-mix__key{ display:inline-flex; align-items:center; gap:6px; margin:0; }
      #${PANEL_ID} .cmm-mix__key.is-zero{ color:var(--cmm-muted); }
      #${PANEL_ID} .cmm-mix__key i{ width:10px; height:10px; border-radius:3px; background:hsl(var(--cmm-h) 48% 47%); }
      #${PANEL_ID} .cmm-mix__key--none i{ background:var(--cmm-line); }
      #${PANEL_ID} .cmm-mix__facts{ display:flex; flex-wrap:wrap; gap:2px 16px; color:var(--cmm-muted); font-size:13px; }
      #${PANEL_ID} .cmm-mix__facts b{ color:var(--cmm-fg); }

      /* What to do next. A list with nothing on it is one line under the others. */
      #${PANEL_ID} .cmm-guide{ display:flex; flex-wrap:wrap; gap:14px; }
      #${PANEL_ID} .cmm-nextcard{ flex:1 1 230px; display:flex; flex-direction:column; gap:4px; min-width:0; padding:13px 15px; }
      #${PANEL_ID} .cmm-nextcard__head{ display:flex; align-items:center; gap:9px; }
      #${PANEL_ID} .cmm-nextcard__head .cmm-sidecard__kicker{ flex:1 1 auto; min-width:0; }
      #${PANEL_ID} .cmm-nextcard svg{ width:19px; height:19px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
      #${PANEL_ID} .cmm-nextcard__icon{ flex:none; display:grid; color:var(--cmm-link); }
      #${PANEL_ID} .cmm-nextcard__count{ flex:none; min-width:26px; padding:2px 8px; border-radius:999px; background:var(--cmm-inset); font-size:13px; font-weight:700; text-align:center; font-variant-numeric:tabular-nums; }
      #${PANEL_ID} .cmm-guide__list{ margin:4px 0 0; padding:0; list-style:none; }
      #${PANEL_ID} .cmm-nextitem{ display:grid; grid-template-columns:42px minmax(0, 1fr); gap:11px; margin:0; padding:9px 0; }
      #${PANEL_ID} .cmm-nextitem:not(:first-child){ border-top:1px solid var(--cmm-line); }
      #${PANEL_ID} .cmm-nextitem__score{ display:grid; grid-auto-flow:column; place-content:center; align-items:baseline; width:42px; height:34px; border-radius:10px; font-size:14px; }
      #${PANEL_ID} .cmm-nextitem__score small{ opacity:1; font-size:11px; }
      #${PANEL_ID} .cmm-nextitem__main{ display:grid; gap:1px; min-width:0; }
      #${PANEL_ID} .cmm-guide__why{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
      #${PANEL_ID} .cmm-nextitem__tags{ color:var(--cmm-muted); font-size:12.5px; line-height:1.45; }
      #${PANEL_ID} .cmm-nextitem__tag{ display:inline-block; }
      #${PANEL_ID} .cmm-nextitem__tag:not(:last-child)::after{ content:"·"; margin:0 .4em; }
      #${PANEL_ID} .cmm-nextitem__next{ font-size:13px; }
      #${PANEL_ID} .cmm-nextcard__more{ margin-top:auto; padding-top:4px; color:var(--cmm-muted); font-size:12.5px; }
      #${PANEL_ID} .cmm-nextcard__empty{ display:flex; align-items:flex-start; gap:8px; color:var(--cmm-muted); font-size:13px; }
      #${PANEL_ID} .cmm-nextcard__empty svg{ flex:none; width:17px; height:17px; margin-top:1px; }
      #${PANEL_ID} .cmm-recall{ margin-top:8px; padding-top:10px; border-top:1px solid var(--cmm-line); font-size:13px; }
      #${PANEL_ID} .cmm-nextcard.is-empty:not(:has(> .cmm-recall:not([hidden]))){ order:1; flex:1 1 100%; flex-flow:row wrap; align-items:center; align-content:flex-start; gap:2px 12px; padding-block:10px; }
      #${PANEL_ID} .cmm-nextcard.is-empty:not(:has(> .cmm-recall:not([hidden]))) .cmm-nextcard__hint{ display:none; }

      /* Map by lecture */
      #${PANEL_ID} .cmm-stage{ display:grid; grid-template-columns:minmax(0, 1.7fr) minmax(280px, 1fr); align-items:start; gap:14px; }
      #${PANEL_ID} .cmm-stage__main{ min-width:0; padding:14px 16px; }
      #${PANEL_ID} .cmm-stage__side{ position:sticky; top:0; display:grid; gap:14px; min-width:0; }
      #${PANEL_ID} .cmm-stagehead{ display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px 20px; }
      #${PANEL_ID} .cmm-legendwrap{ display:grid; gap:4px; color:var(--cmm-muted); font-size:12.5px; }
      #${PANEL_ID} :is(.cmm-legend, .cmm-keys, .cmm-key){ display:flex; align-items:center; gap:7px; }
      #${PANEL_ID} .cmm-keys{ flex-wrap:wrap; gap:2px 14px; }
      #${PANEL_ID} .cmm-legend__bar{ flex:1 1 90px; height:9px; border-radius:999px; background:linear-gradient(90deg, hsl(4 48% 52%), hsl(42 48% 52%), hsl(81 48% 50%), hsl(158 48% 46%)); }
      #${PANEL_ID} .cmm-key i{ width:12px; height:12px; border-radius:4px; background:var(--cmm-line); }
      #${PANEL_ID} .cmm-key .cmm-key__open{ border:2px solid var(--cmm-muted); background:none; }
      #${PANEL_ID} .cmm-more{ margin:8px 0 0; padding:0; border:0; background:none; box-shadow:none; font-size:13px; }
      #${PANEL_ID} .cmm-more > summary{ width:fit-content; padding-block:4px; color:var(--cmm-link); font-weight:600; cursor:pointer; }
      #${PANEL_ID} .cmm-more p{ margin:4px 0 0; }
      #${PANEL_ID} .cmm-row{ display:grid; grid-template-columns:128px minmax(0, 1fr) 46px; align-items:center; gap:8px 14px; padding:9px 0; }
      #${PANEL_ID} .cmm-row:not(:first-child){ border-top:1px solid var(--cmm-line); }
      #${PANEL_ID} .cmm-heatmap{ margin-top:8px; }
      #${PANEL_ID} .cmm-row__label{ display:grid; gap:2px; min-width:0; margin:0; padding:0; border:0; color:var(--cmm-fg); background:none; font:inherit; text-align:start; cursor:pointer; }
      #${PANEL_ID} .cmm-row__title{ font-weight:700; }
      #${PANEL_ID} .cmm-row__meta{ display:flex; flex-wrap:wrap; gap:0 8px; color:var(--cmm-muted); font-size:12.5px; line-height:1.4; }
      #${PANEL_ID} .cmm-row__covbar{ display:none; }
      #${PANEL_ID} .cmm-row__weak{ color:var(--cmm-fg); font-weight:650; }
      #${PANEL_ID} .cmm-row__tiles{ display:flex; flex-wrap:wrap; gap:5px; }
      #${PANEL_ID} .cmm-tile{ flex:none; width:24px; height:24px; min-width:0; min-height:0; margin:0; padding:0; border:1px solid hsl(var(--cmm-h) 46% 38%); border-radius:7px; background:hsl(var(--cmm-h) 48% 52%); cursor:pointer; }
      #${PANEL_ID} .cmm-tile__txt{ display:none; }
      #${PANEL_ID} .cmm-tile.is-unrated{ border:1px solid var(--cmm-line); background:color-mix(in srgb, var(--md-default-bg-color) 88%, var(--md-default-fg-color) 12%); }
      #${PANEL_ID} .cmm-tile.is-unrated.is-visit{ border:2px solid var(--cmm-muted); background:none; }
      #${PANEL_ID} .cmm-tile.is-active{ outline:3px solid var(--cmm-link); outline-offset:2px; }
      #${PANEL_ID} .cmm-row__risk{ display:grid; justify-items:center; }
      #${PANEL_ID} .cmm-riskchip{ display:grid; place-items:center; width:42px; height:30px; border-radius:999px; font-size:14px; }
      #${PANEL_ID} .cmm-row__risklabel{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }

      /* Beside the map: the chosen concept, facts per lecture, changes */
      #${PANEL_ID} .cmm-sidecard{ min-width:0; padding:14px 16px; }
      #${PANEL_ID} .cmm-focuscard__body{ display:grid; gap:12px; }
      #${PANEL_ID} .cmm-sidecard__title{ display:block; margin:2px 0; font-size:17px; font-weight:700; line-height:1.35; }
      #${PANEL_ID} .cmm-focusfacts{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px 14px; margin-top:10px; }
      #${PANEL_ID} .cmm-focusfact{ display:grid; font-size:14px; }
      #${PANEL_ID} .cmm-focusfact span{ color:var(--cmm-muted); font-size:12.5px; }
      #${PANEL_ID} .cmm-focusorbs{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px; }
      #${PANEL_ID} .cmm-scoreorb{ display:grid; justify-items:center; padding:8px 10px; border-radius:12px; font-size:22px; line-height:1.25; }
      #${PANEL_ID} .cmm-scoreorb small{ opacity:1; color:var(--cmm-fg); font-size:12.5px; font-weight:600; }
      #${PANEL_ID} .cmm-public-score-avgs{ display:grid; gap:2px; margin-top:10px; font-size:13px; }
      #${PANEL_ID} .cmm-public-score-avg{ display:flex; justify-content:space-between; gap:12px; color:var(--cmm-muted); }
      #${PANEL_ID} .cmm-public-score-avg strong{ color:var(--cmm-fg); font-variant-numeric:tabular-nums; }
      #${PANEL_ID} .cmm-focuscard .cmm-cta{ margin-top:12px; width:100%; }
      #${PANEL_ID} :is(.cmm-vizrow, .cmm-change-row){ display:grid; grid-template-columns:minmax(0, 1fr) auto; gap:0 12px; width:calc(100% + 16px); margin:0 -8px; padding:9px 8px; border:0; border-radius:9px; color:var(--cmm-fg); background:none; font:inherit; font-size:14px; text-align:start; cursor:pointer; }
      #${PANEL_ID} .cmm-vizrow__award{ color:var(--cmm-muted); font-size:12.5px; }
      #${PANEL_ID} :is(.cmm-vizrow__lecture, .cmm-change-row__label){ font-weight:700; }
      #${PANEL_ID} .cmm-vizrow__award{ grid-column:1; }
      #${PANEL_ID} .cmm-vizrow__lecture{ grid-column:1; }
      #${PANEL_ID} .cmm-vizrow__meta{ grid-column:2; grid-row:1 / 3; align-self:center; font-size:13px; text-align:end; font-variant-numeric:tabular-nums; }
      #${PANEL_ID} .cmm-change-ba__was, #${PANEL_ID} .cmm-change-ba__dot, #${PANEL_ID} .cmm-change-ba__date{ color:var(--cmm-muted); }
      #${PANEL_ID} .cmm-change-ba__after{ font-weight:700; }

      /* All concepts as a list */
      #${PANEL_ID} .cmm-listwrap{ padding:0; box-shadow:none; }
      #${PANEL_ID} .cmm-listwrap__sum{ display:flex; flex-wrap:wrap; align-items:center; gap:0 12px; padding:13px 16px; list-style:none; cursor:pointer; }
      #${PANEL_ID} .cmm-listwrap__sum::-webkit-details-marker{ display:none; }
      #${PANEL_ID} .cmm-listwrap__sum::before, #${PANEL_ID} .cmm-listwrap__sum::after{ content:none; }
      #${PANEL_ID} :is(.cmm-listwrap__title, .cmm-listhead__title){ font-size:15px; font-weight:700; }
      #${PANEL_ID} .cmm-listwrap__meta{ color:var(--cmm-muted); font-size:13px; }
      #${PANEL_ID} :is(.cmm-listwrap__chev, .cmm-lecture__chev){ flex:none; display:grid; margin-left:auto; transition:rotate .2s ease; }
      #${PANEL_ID} :is(.cmm-listwrap__chev, .cmm-lecture__chev) svg{ width:18px; height:18px; }
      #${PANEL_ID} :is(.cmm-listwrap[open] > .cmm-listwrap__sum .cmm-listwrap__chev, .cmm-lecture.is-open .cmm-lecture__chev){ rotate:180deg; }
      #${PANEL_ID} .cmm-listhead{ display:flex; padding:0 16px 10px; }
      #${PANEL_ID} .cmm-listhead__title{ display:none; }
      #${PANEL_ID} .cmm-filters{ display:flex; flex-wrap:wrap; gap:8px; }
      #${PANEL_ID} .cmm-lecture{ border-top:1px solid var(--cmm-line); }
      #${PANEL_ID} .cmm-lecture__btn{ display:grid; grid-template-columns:minmax(90px, auto) minmax(0, 1fr) auto 18px; align-items:center; gap:4px 14px; width:100%; margin:0; padding:11px 16px; border:0; color:var(--cmm-fg); background:none; font:inherit; text-align:start; cursor:pointer; }
      #${PANEL_ID} .cmm-lecture__title{ font-weight:700; }
      #${PANEL_ID} .cmm-lecture__facts{ display:flex; flex-wrap:wrap; gap:0 14px; color:var(--cmm-muted); font-size:13px; }
      #${PANEL_ID} .cmm-lecture__score{ display:flex; align-items:center; gap:9px; font-size:13px; }
      #${PANEL_ID} .cmm-lecture__score strong{ display:grid; place-items:center; width:42px; height:28px; border-radius:999px; }
      #${PANEL_ID} .cmm-lecture__body{ padding:0 16px 10px; }
      #${PANEL_ID} .cmm-concept{ display:grid; grid-template-columns:10px minmax(0, 1fr) auto; align-items:center; gap:11px; padding:8px 0; border-top:1px solid var(--cmm-line); }
      #${PANEL_ID} .cmm-dot{ width:10px; height:10px; border:1.5px solid var(--cmm-muted); border-radius:50%; }
      #${PANEL_ID} .cmm-dot:is(.is-m0, .is-m1, .is-m2, .is-m3){ border-color:transparent; background:hsl(var(--cmm-dot-h) 48% 47%); }
      #${PANEL_ID} .is-m0{ --cmm-dot-h:6; }
      #${PANEL_ID} .is-m1{ --cmm-dot-h:42; }
      #${PANEL_ID} .is-m2{ --cmm-dot-h:95; }
      #${PANEL_ID} .is-m3{ --cmm-dot-h:156; }
      #${PANEL_ID} .cmm-concept__meta{ color:var(--cmm-muted); font-size:12.5px; }
      #${PANEL_ID} .cmm-state{ font-size:13px; font-weight:600; }
      #${PANEL_ID} .cmm-lecture__empty{ color:var(--cmm-muted); font-size:13px; }

      @media (max-width: 960px){
        #${PANEL_ID} .cmm-stage{ grid-template-columns:minmax(0, 1fr); }
        #${PANEL_ID} .cmm-stage__side{ position:static; }
      }
      @media (max-width: 900px), (pointer: coarse){
        .cmm-modal{ position:absolute; inset:auto; left:var(--cmm-doc-left, 0px); top:var(--cmm-doc-top, 0px); width:var(--cmm-doc-width, 100vw); height:var(--cmm-doc-height, 100dvh); padding:0; background:var(--cmm-page); touch-action:none; }
        .cmm-modal__backdrop{ display:none; }
        .cmm-modal__dialog{ width:100%; height:100%; border-radius:0; box-shadow:none; }
        .cmm-bar{ min-height:calc(56px + env(safe-area-inset-top, 0px)); padding:calc(6px + env(safe-area-inset-top, 0px)) 8px 6px 14px; }
        .cmm-title{ font-size:19px; }
        #${PANEL_ID}{ padding:12px 12px max(130px, calc(var(--cmm-ios-hidden-tail, 0px) + env(safe-area-inset-bottom, 0px) + 96px)); touch-action:pan-y; }
        #${PANEL_ID} :is(.cmm-filter, .cmm-cta){ min-height:44px; }
        #${PANEL_ID} .cmm-tile{ width:32px; height:32px; border-radius:9px; }
        #${PANEL_ID} .cmm-row__tiles{ gap:7px; }
      }
      @media (max-width: 640px){
        #${PANEL_ID} .cmm-head__row{ padding:14px 16px 0; gap:12px; }
        #${PANEL_ID} .cmm-headreadiness-wrap{ margin-bottom:-30px; }
        #${PANEL_ID} .cmm-head__foot{ padding:10px 16px 14px; }
        #${PANEL_ID} .cmm-range__key{ display:none; }
        #${PANEL_ID} .cmm-mix{ grid-template-columns:minmax(0, 1fr); }
        #${PANEL_ID} .cmm-readiness-help{ right:112px; }
        #${PANEL_ID} .cmm-ring{ width:84px; height:84px; padding:8px; }
        #${PANEL_ID} .cmm-ring strong{ font-size:23px; }
        #${PANEL_ID} .cmm-ring span{ max-width:64px; font-size:11px; }
        #${PANEL_ID} .cmm-headcopy, #${PANEL_ID} .cmm-headcopy > .cmm-note{ min-width:0; }
        #${PANEL_ID} .cmm-headcopy:has(> .cmm-cta--start){ flex:1; grid-template-columns:minmax(0, 1fr) auto; column-gap:12px; margin-right:-96px; }
        #${PANEL_ID} .cmm-headcopy:has(> .cmm-cta--start) .cmm-sub{ grid-column:1 / -1; min-height:80px; padding-right:96px; }
        #${PANEL_ID} .cmm-nextcard{ flex-basis:100%; }
        #${PANEL_ID} .cmm-row{ grid-template-columns:minmax(0, 1fr) auto; }
        #${PANEL_ID} .cmm-row__label{ display:flex; flex-wrap:wrap; align-items:baseline; gap:0 10px; min-height:32px; align-content:center; }
        #${PANEL_ID} .cmm-row__risk{ grid-column:2; grid-row:1; }
        #${PANEL_ID} .cmm-row__tiles{ grid-column:1 / -1; }
        #${PANEL_ID} .cmm-lecture__btn{ grid-template-columns:minmax(0, 1fr) auto 18px; }
        #${PANEL_ID} .cmm-filters{ flex:1; gap:5px; }
        #${PANEL_ID} .cmm-filters .cmm-filter{ flex:1 1 0; min-width:0; padding-inline:6px; overflow-wrap:break-word; }
        #${PANEL_ID} .cmm-quiz-note{ flex-basis:100%; }
        #${PANEL_ID} .cmm-lecture__facts{ grid-column:1; grid-row:2; }
        #${PANEL_ID} .cmm-lecture__score{ grid-row:1 / 3; }
        #${PANEL_ID} .cmm-lecture__scorelabel{ display:none; }
      }
      @media (prefers-reduced-motion: reduce){ #${PANEL_ID} :is(.cmm-listwrap__chev, .cmm-lecture__chev){ transition:none; } }
      @media (forced-colors: active){ #${PANEL_ID} :is(.cmm-tile, .cmm-mix__seg, .cmm-mix__key i, .cmm-legend__bar, .cmm-dot, .cmm-ring){ forced-color-adjust:none; } }
    `.trim();document.head.appendChild(st);}
function ensureModal(anchor){let modal=document.getElementById('mk-course-mastery-map-modal');if(!modal){modal=document.createElement('div');modal.id='mk-course-mastery-map-modal';modal.className='cmm-modal';modal.hidden=true;modal.innerHTML=`
        <div class="cmm-modal__backdrop" data-cmm-close="1"></div>
        <div class="cmm-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="${PANEL_ID}-title">
          <div class="cmm-bar"><div class="cmm-bar__text"><div class="cmm-title" id="${PANEL_ID}-title" role="heading" aria-level="2">Course diagnostics</div><div class="cmm-bar__course"></div></div><button type="button" class="cmm-modal__close" data-cmm-close="1" aria-label="Close course diagnostics"><svg class="mk-glyph" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>
          <section id="${PANEL_ID}"></section>
        </div>
      `;document.body.appendChild(modal);}
let panel=q(`#${PANEL_ID}`,modal);if(!panel){panel=document.createElement('section');panel.id=PANEL_ID;const dialog=q('.cmm-modal__dialog',modal)||modal;dialog.appendChild(panel);}
if(modal.dataset.cmmBound!=='1'){modal.dataset.cmmBound='1';modal.addEventListener('click',(e)=>{const dialog=q('.cmm-modal__dialog',modal);const closeTarget=e.target&&e.target.closest?e.target.closest('[data-cmm-close]'):null;const path=e&&typeof e.composedPath==='function'?e.composedPath():[];const insideDialog=!!(dialog&&((path&&path.includes&&path.includes(dialog))||(e.target&&dialog.contains(e.target))));if(closeTarget||(dialog&&!insideDialog)){e.preventDefault();setModalOpen(false);}});['touchstart','touchmove','pointerdown','click'].forEach((eventName)=>{try{modal.addEventListener(eventName,(ev)=>{if(ev&&typeof ev.stopPropagation==='function')ev.stopPropagation();},{capture:false,passive:eventName!=='click'});}catch(_){}});}
if(!window.__cmmEscBound){window.__cmmEscBound=true;document.addEventListener('keydown',(e)=>{if(!state.open||e.defaultPrevented)return;const modal=document.getElementById('mk-course-mastery-map-modal');const dialog=modal&&q('.cmm-modal__dialog',modal);if(!dialog)return;const active=document.activeElement;const otherDialog=active&&active.closest&&active.closest('[aria-modal="true"]');if(otherDialog&&otherDialog!==dialog)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setModalOpen(false);}else if(e.key==='Tab'){const controls=Array.from(dialog.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex]')).filter(node=>!node.disabled&&node.getAttribute('tabindex')!=='-1'&&node.getClientRects().length);const first=controls[0],last=controls[controls.length-1];if(first&&(!dialog.contains(active)||(e.shiftKey?active===first:active===last))){e.preventDefault();(e.shiftKey?last:first).focus({preventScroll:true});}}});}
if(anchor)state.anchor=anchor;return{modal,panel};}
function cmmInstallClickShield(durationMs){try{const touchPrimary=!!(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches);if(!touchPrimary)return;if(document.getElementById('cmm-click-shield'))return;const shield=document.createElement('div');shield.id='cmm-click-shield';shield.setAttribute('aria-hidden','true');shield.style.cssText='position:fixed;inset:0;z-index:2147483647;background:transparent;pointer-events:auto;';const kill=(e)=>{try{if(e&&e.cancelable)e.preventDefault();if(e){e.stopPropagation();if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();}}catch(_){}
return false;};['pointerdown','pointerup','click','touchstart','touchend','mousedown','mouseup'].forEach((type)=>{shield.addEventListener(type,kill,{passive:false,capture:true});});document.body.appendChild(shield);window.setTimeout(()=>{try{shield.remove();}catch(_){}},Math.max(120,Number(durationMs)||520));}catch(_){}}
function cmmHoldMasteryBehind(open){document.querySelectorAll(open?'#mw-mastery, #mw-mastery-compact, .mw-fly-layer, .mw-title-menu':'[data-cmm-inert]').forEach((node)=>{if(!open){node.removeAttribute('inert');node.removeAttribute('data-cmm-inert');}
else if(!node.hasAttribute('inert')){node.setAttribute('inert','');node.setAttribute('data-cmm-inert','');}});}
function setModalOpen(open,anchor,btn,keyboardOpen,saved){if(open&&!state.open&&!cmmConsumeGuestAction('map',{source:'course-diagnostics-map',title:'Course diagnostics'}))return;if(anchor)state.anchor=anchor;if(btn)state.button=btn;const targetAnchor=state.anchor||anchor||q('[data-course-mastery-map]');if(!targetAnchor)return;const{modal,panel}=ensureModal(targetAnchor);const wasOpen=state.open;const focusWasInside=modal.contains(document.activeElement);state.open=!!open;if(!state.open){state.seq+=1;state.prereqReadySeq+=1;}else if(!wasOpen){if(state.graphStatus==='failed')state.graphStatus='idle';state.prereqReadySeq+=1;state.prereqReadyCache=new Map();}
if(state.open)cmmUpdateViewportMetrics();else if(wasOpen){cmmInstallClickShield(520);try{document.dispatchEvent(new CustomEvent('mk-course-diagnostics-closed'));}catch(_){}}
if(state.open){const course=q('.cmm-bar__course',modal),heading=q('h1 .cmm-h1-text')||q('h1');if(course&&heading)course.textContent=String(heading.textContent||'').replace('¶','').trim();try{const css=window.MkCompleteThemeCss;if(css&&css.windows)css.windows();}catch(_){}}
modal.hidden=!state.open;document.documentElement.classList.toggle('cmm-modal-open',state.open);document.body.classList.toggle('cmm-modal-open',state.open);cmmHoldMasteryBehind(state.open);if(state.button){state.button.setAttribute('aria-expanded',state.open?'true':'false');}
state.stopAlign?.();state.place=saved||null;state.expandedLecture=new Set(saved?.expanded);if(saved){state.listOpen=!!saved.list;for(const key of Object.keys(state.filters))state.filters[key]=!!saved.filters?.[key];state.selectedConceptLoc=saved.selected||'';if(!wasOpen&&(history.state?.mkWindow||history.state?.mkPhone))modal.__mkAdoptBack=()=>{};}
state.autoExpandedOnce=false;state.preservedScroll=null;state.drawn=null;if(!state.open&&wasOpen)panel.innerHTML='';if(state.open){cmmUpdateViewportMetrics();try{const dialog=q('.cmm-modal__dialog',modal);if(dialog)dialog.scrollTop=0;}catch(_){}
renderMap(targetAnchor,panel);window.setTimeout(cmmUpdateViewportMetrics,60);const closeBtn=q('.cmm-modal__close',modal);if(keyboardOpen&&closeBtn){try{closeBtn.focus({preventScroll:true});}catch(_){}}else if(closeBtn&&typeof closeBtn.blur==='function'){try{closeBtn.blur();}catch(_){}}}else if(wasOpen&&focusWasInside&&state.button&&state.button.isConnected){try{state.button.focus({preventScroll:true});}catch(_){}}}
function cmmPrimaryCourseSearchButton(){const form=q('#course-search-form');const root=form||document;return(q('#course-search-btn',root)||q('.search-hero__button',root)||q('button.fb-cta-btn--search',root)||q('button[type="submit"]',root)||null);}
function cmmMeasureCourseSearchHeight(){const form=q('#course-search-form');const root=form||document;const candidates=[cmmPrimaryCourseSearchButton(),q('#course-search-input',root),q('.search-hero__input',root),].filter(Boolean);let best=0;for(const el of candidates){try{const cs=window.getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;const rect=el.getBoundingClientRect();const h=rect&&Number.isFinite(rect.height)?rect.height:0;if(h>best)best=h;}catch(_){}}
const rounded=Math.round(best);if(rounded>=40&&rounded<=96)return rounded;return 0;}
function cmmSyncEntryButtonStyle(btn){const targetBtn=btn||document.getElementById(TOGGLE_ID);if(!targetBtn||!targetBtn.style)return;if(targetBtn.closest('.course-title-actions'))return;const sourceBtn=cmmPrimaryCourseSearchButton();const h=cmmMeasureCourseSearchHeight();if(h){cmmSetVar(targetBtn,'--cmm-entry-height',`${h}px`);targetBtn.style.height=`${h}px`;targetBtn.style.minHeight=`${h}px`;}
if(!sourceBtn||sourceBtn===targetBtn)return;try{const cs=window.getComputedStyle(sourceBtn);const rect=sourceBtn.getBoundingClientRect();const sh=rect&&Number.isFinite(rect.height)?Math.round(rect.height):h;if(sh>=40&&sh<=96){cmmSetVar(targetBtn,'--cmm-entry-height',`${sh}px`);targetBtn.style.height=`${sh}px`;targetBtn.style.minHeight=`${sh}px`;}
cmmSetVar(targetBtn,'--cmm-entry-font-family',cs.fontFamily||'inherit');cmmSetVar(targetBtn,'--cmm-entry-font-size',cs.fontSize||'inherit');cmmSetVar(targetBtn,'--cmm-entry-font-weight',cs.fontWeight||'inherit');cmmSetVar(targetBtn,'--cmm-entry-font-style',cs.fontStyle||'normal');cmmSetVar(targetBtn,'--cmm-entry-line-height',cmmCssLength(cs.lineHeight,'normal'));cmmSetVar(targetBtn,'--cmm-entry-letter-spacing',cmmCssLength(cs.letterSpacing,'normal'));cmmSetVar(targetBtn,'--cmm-entry-text-transform',cs.textTransform||'none');const isSlate=!!(document.documentElement.matches('[data-md-color-scheme="slate"]')||document.body.matches('[data-md-color-scheme="slate"]'));const entryTextColor=isSlate?'rgba(255,255,255,.96)':'#111827';cmmSetVar(targetBtn,'--cmm-entry-text-color',entryTextColor);targetBtn.style.color=entryTextColor;const pt=cmmCssLength(cs.paddingTop,'0px');const pr=cmmCssLength(cs.paddingRight,'0px');const pb=cmmCssLength(cs.paddingBottom,'0px');const pl=cmmCssLength(cs.paddingLeft,'0px');if(pt&&pr&&pb&&pl)cmmSetVar(targetBtn,'--cmm-entry-padding',`${pt} ${pr} ${pb} ${pl}`);const rtl=cmmCssLength(cs.borderTopLeftRadius,'16px');const rtr=cmmCssLength(cs.borderTopRightRadius,rtl);const rbr=cmmCssLength(cs.borderBottomRightRadius,rtr);const rbl=cmmCssLength(cs.borderBottomLeftRadius,rtl);if(rtl&&rtr&&rbr&&rbl)cmmSetVar(targetBtn,'--cmm-entry-radius',`${rtl} ${rtr} ${rbr} ${rbl}`);cmmSetVar(targetBtn,'--cmm-entry-gap',cmmCssLength(cs.columnGap||cs.gap,'.56rem'));const srcIcon=q('.fb-cta__ico, svg',sourceBtn);if(srcIcon){const ir=srcIcon.getBoundingClientRect();const iw=ir&&Number.isFinite(ir.width)?Math.round(ir.width):0;const ih=ir&&Number.isFinite(ir.height)?Math.round(ir.height):0;const size=Math.max(iw,ih);if(size>=14&&size<=34)cmmSetVar(targetBtn,'--cmm-entry-icon-size',`${size}px`);}}catch(_){}}
function cmmBindEntryHeightSyncOnce(){if(window.__cmmEntryHeightSyncBound)return;window.__cmmEntryHeightSyncBound=true;const sync=()=>{cmmSyncEntryButtonStyle(document.getElementById(TOGGLE_ID));};try{window.addEventListener('resize',sync,{passive:true});}catch(_){window.addEventListener('resize',sync);}
window.addEventListener('pageshow',sync);document.addEventListener('DOMContentSwitch',sync);window.setTimeout(sync,80);window.setTimeout(sync,360);window.setTimeout(sync,900);}
function ensureTitleEntry(anchor){const inner=q('article.md-content__inner');const h1=inner?q(':scope > h1',inner)||q('h1',inner):null;if(!h1)return null;let wrap=document.getElementById(`${TOGGLE_ID}-wrap`);if(wrap&&wrap.parentNode&&wrap.parentNode!==h1)wrap.remove();if(!h1.classList.contains('cmm-h1-row')){const textHtml=h1.innerHTML;h1.classList.add('cmm-h1-row');h1.innerHTML=`<span class="cmm-h1-text">${textHtml}</span>`;}
const titleText=h1.querySelector('.cmm-h1-text');if(titleText){const clone=titleText.cloneNode(true);clone.querySelectorAll('.headerlink').forEach(a=>a.remove());const name=clone.textContent.replace(/\s+/g,' ').trim();if(name){h1.removeAttribute('aria-labelledby');h1.setAttribute('aria-label',name);}}
if(!wrap){wrap=document.createElement('div');wrap.id=`${TOGGLE_ID}-wrap`;wrap.className='cmm-h1-entry-wrap';h1.appendChild(wrap);}
wrap.classList.add('course-title-actions');let btn=document.getElementById(TOGGLE_ID);if(!btn){btn=document.createElement('button');btn.id=TOGGLE_ID;btn.type='button';btn.className='cmm-h1-entry';btn.setAttribute('aria-label','Open course diagnostics');btn.setAttribute('title','Open course diagnostics');btn.innerHTML=`<span class="cmm-h1-entry__icon" aria-hidden="true">${mapSvg()}</span><span class="cmm-h1-entry__label">Course diagnostics</span>`;wrap.insertBefore(btn,wrap.firstChild);}else if(btn.parentNode!==wrap){wrap.insertBefore(btn,wrap.firstChild);}
btn.setAttribute('aria-expanded',state.open?'true':'false');cmmBindEntryHeightSyncOnce();cmmSyncEntryButtonStyle(btn);window.setTimeout(()=>cmmSyncEntryButtonStyle(btn),60);window.setTimeout(()=>cmmSyncEntryButtonStyle(btn),360);if(btn.dataset.cmmBound!=='1'){btn.dataset.cmmBound='1';btn.addEventListener('click',(event)=>{if(state.open)setModalOpen(false,anchor,btn);else setModalOpen(true,anchor,btn,!!(event&&event.detail===0));});const linked=window.location.hash==='#course-diagnostics';if(linked){try{history.replaceState(history.state,'',window.location.pathname+window.location.search);}catch(_){}}
if(linked){window.setTimeout(()=>{if(!state.open&&btn.isConnected)btn.click();},0);}}
state.button=btn;return btn;}
function buildConceptRow(concept){const rec=concept.record;const cls=levelClass(rec);const href=absoluteHref(concept.location);const metaBits=[];metaBits.push(recencyLabel(concept.lastActivity));metaBits.push(readinessValueLabel(concept.score&&concept.score.hasEvidence?concept.score.score:null));if(!rec||!rec.visited)metaBits.push('Not opened yet');return`
      <div class="cmm-concept">
        <span class="cmm-dot ${cls}" aria-hidden="true"></span>
        <div class="cmm-concept__main">
          <a class="cmm-concept__title" href="${escapeHtml(href)}">${escapeHtml(concept.title)}</a>
          <div class="cmm-concept__meta">${escapeHtml(metaBits.join(' · '))}</div>
        </div>
        <span class="cmm-state ${cls}">${escapeHtml(levelLabel(rec))}</span>
      </div>
    `;}
function buildLectureCard(lecture){const filtered=lecture.concepts.filter(matchesFilters);const lectureKey=String(lecture.lectureNum);const isOpen=state.expandedLecture.has(lectureKey);const risk=lectureRisk(lecture.coverage,lecture.meanScore);const unrated=!risk.tone;const tone=risk.tone;const readinessAvg=unrated?0:clampPct(lecture.meanScore);const facts=[`Evidence ${lecture.evidenced}/${lecture.total}`,`${lecture.weak} weak`,`Opened ${lecture.visited}/${lecture.total}`,];return`
      <section class="cmm-lecture ${unrated ? 'is-unrated' : tone} ${isOpen ? 'is-open' : ''}" data-lecture="${lectureKey}" style="${unrated ? '' : escapeHtml(readinessToneStyle(readinessAvg))}">
        <button type="button" class="cmm-lecture__btn" data-cmm-lecture-toggle="${lectureKey}" aria-expanded="${isOpen ? 'true' : 'false'}">
          <div class="cmm-lecture__left">
            <div class="cmm-lecture__title">${escapeHtml(lecture.label)}</div>
          </div>
          <div class="cmm-lecture__facts" aria-label="${escapeHtml(`${lecture.label} status summary`)}">
            ${facts.map((text) => `<span class="cmm-lecture__fact">${escapeHtml(text)}</span>`).join('')}
          </div>
          <span class="cmm-lecture__score${unrated ? ' is-unrated' : ''}" style="${unrated ? '' : escapeHtml(readinessToneStyle(readinessAvg))}" title="${escapeHtml(`${lecture.label} · ${risk.label}`)}"><span class="cmm-lecture__scorelabel">${escapeHtml(risk.label)}</span><strong>${unrated ? '?' : escapeHtml(String(readinessAvg))}</strong></span>
          <span class="cmm-lecture__chev" aria-hidden="true">${chevronSvg()}</span>
        </button>
        <div class="cmm-lecture__body" ${isOpen ? '' : 'hidden'}>
          ${filtered.length ? filtered.map(buildConceptRow).join('') : '<div class="cmm-lecture__empty">Nothing matches the current filters in this learning unit.</div>'}
        </div>
      </section>
    `;}
function buildLectureCards(summary){return(summary.lectures||[]).map(buildLectureCard).join('')||'<div class="cmm-error">No concept pages were found for this course yet.</div>';}
function rememberConcept(event,panel,link){if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target&&link.target!=='_self'||link.origin!==location.origin)return;const context=cmmMasteryContext();if(!context)return;const group=link.closest('.cmm-lecture, .cmm-nextcard, .cmm-focuscard');if(!group)return;const box=scrollBoxes(panel).find(el=>el.scrollTop>0)||panel;const links=Array.from(group.querySelectorAll('a[href]'));const index=links.indexOf(link);const saved={course:currentRelPath(),owner:csrSimpleHash(context),to:link.pathname,filters:{...state.filters},expanded:[...state.expandedLecture],list:q('.cmm-listwrap',panel).open,selected:state.selectedConceptLoc,tiles:Array.from(panel.querySelectorAll('.cmm-row__tiles'),row=>row.scrollLeft),lecture:group.getAttribute('data-lecture'),guide:group.getAttribute('data-guide'),index,next:links[index+1]?.pathname,y:link.getBoundingClientRect().top-box.getBoundingClientRect().top,top:box.scrollTop,};try{history.replaceState({...history.state,mkDiagnostics:saved},'');}catch(_){}
if(window.MkPhone){try{sessionStorage.setItem('mk_diag_from',JSON.stringify([location.pathname,link.pathname]));}catch(_){}}}
function returnPlace(){const saved=window.history?.state?.mkDiagnostics;if(!saved||saved.course!==currentRelPath()||!Array.isArray(saved.expanded))return null;const context=cmmMasteryContext();return context&&saved.owner===csrSimpleHash(context)?saved:null;}
function resumeList(panel,saved){panel.querySelectorAll('.cmm-row__tiles').forEach((row,i)=>{if(saved.tiles?.[i])row.scrollLeft=saved.tiles[i];});const box=scrollBoxes(panel).find(el=>el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(window.getComputedStyle(el).overflowY))||panel;const align=()=>{if(!state.open||!panel.isConnected)return;const group=saved.lecture!=null?Array.from(panel.querySelectorAll('.cmm-lecture')).find(el=>el.getAttribute('data-lecture')===saved.lecture):saved.guide?Array.from(panel.querySelectorAll('.cmm-nextcard')).find(el=>el.getAttribute('data-guide')===saved.guide):q('.cmm-focuscard',panel);const links=Array.from(group?.querySelectorAll('a[href]')||[]);const here=links[saved.index];const target=(here?.pathname===saved.to?here:links.find(el=>el.pathname===saved.next))||here||links.at(-1)||group;if(!target||!target.getClientRects().length){box.scrollTop=saved.top;return;}
const y=Math.max(0,Math.min(saved.y,box.clientHeight-target.offsetHeight));const delta=target.getBoundingClientRect().top-box.getBoundingClientRect().top-y;if(Math.abs(delta)>=1)box.scrollTop+=delta;};if(!window.ResizeObserver){align();state.place=null;return;}
const watch=new ResizeObserver(align);watch.observe(q('.cmm-body',panel));watch.observe(q('.cmm-head',panel));const events=new AbortController();state.stopAlign?.();state.place=saved;state.stopAlign=()=>{events.abort();watch.disconnect();state.stopAlign=null;state.place=null;};for(const type of['pointerdown','touchstart','wheel','keydown','pagehide']){window.addEventListener(type,state.stopAlign,{capture:true,passive:true,signal:events.signal});}
align();}
function scrollBoxes(panel){return[panel,panel&&panel.closest?panel.closest('.cmm-modal__dialog'):null].filter(Boolean);}
function rememberDialogScroll(panel){state.preservedScroll=scrollBoxes(panel).map((box)=>[box,box.scrollTop]);}
function restoreDialogScroll(){const kept=state.preservedScroll;state.preservedScroll=null;if(!kept)return;window.requestAnimationFrame(()=>{kept.forEach(([box,top])=>{try{if(box.scrollTop!==top)box.scrollTop=top;}catch(_){}});});}
function scrollInWindow(panel,target,block){const box=scrollBoxes(panel).find((node)=>node.scrollHeight>node.clientHeight+1&&/auto|scroll/.test(window.getComputedStyle(node).overflowY));if(!box||!target.isConnected)return;const frame=box.getBoundingClientRect(),item=target.getBoundingClientRect();const top=Math.max(0,frame.top+box.clientTop);const bottom=Math.min(frame.top+box.clientTop+box.clientHeight,window.innerHeight);const above=item.top-top,below=item.bottom-bottom;const move=block==='start'?above:above<0&&below>0||above>=0&&below<=0?0:(above<0)===(item.height<=bottom-top)?above:below;const still=document.documentElement.classList.contains('mk-motion-off')||window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(Math.abs(move)>=1)box.scrollTo({top:box.scrollTop+move,behavior:still?'instant':'smooth'});}
function scrollToChosen(panel){const lecture=state.scrollToLecture;const block=state.scrollToFocus?'start':'nearest';const target=state.scrollToFocus?q('.cmm-focuscard',panel):lecture?q(`.cmm-lecture[data-lecture="${lecture}"]`,panel):null;state.scrollToFocus=false;state.scrollToLecture='';if(target)window.requestAnimationFrame(()=>{try{scrollInWindow(panel,target,block);}catch(_){}});}
const GUIDE_ICONS={weak:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',gaps:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',review:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',start:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',};const GUIDE_DONE_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg>';function guideCard(kind,label,hint,items,count,empty){const list=items&&items.length?`<ol class="cmm-guide__list">${items.map((item) => {
      const badge = item.score == null
        ? '<span class="cmm-nextitem__score is-none" aria-hidden="true">–</span>'
        : `<span class="cmm-nextitem__score" style="${escapeHtml(readinessToneStyle(item.score))}">${escapeHtml(String(item.score))}${item.pct?'<small>%</small>':''}</span>`;
      const tags = (item.tags || []).filter(Boolean).map((t) => `<span class="cmm-nextitem__tag">${escapeHtml(t)}</span>`).join('');
      return `<li class="cmm-nextitem" title="${escapeHtml(item.why)}">${badge}<span class="cmm-nextitem__main">${item.html}<span class="cmm-guide__why">${escapeHtml(item.why)}</span>${tags?`<span class="cmm-nextitem__tags">${tags}</span>`:''}${item.next?`<span class="cmm-nextitem__next">Start with ${item.next}</span>`:''}</span></li>`;
    }).join('')}</ol>`:`<div class="cmm-nextcard__empty">${GUIDE_DONE_ICON}<span>${escapeHtml(empty)}</span></div>`;return`
      <section data-guide="${kind}" class="cmm-nextcard cmm-nextcard--${kind}${items && items.length ? '' : ' is-empty'}">
        <div class="cmm-nextcard__head">
          <span class="cmm-nextcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${GUIDE_ICONS[kind]}</svg></span>
          <div class="cmm-sidecard__kicker">${escapeHtml(label)}</div>
          ${count ? `<span class="cmm-nextcard__count" title="${escapeHtml(`${count} in this course`)}">${escapeHtml(String(count))}</span>` : ''}
        </div>
        <div class="cmm-nextcard__hint">${escapeHtml(hint)}</div>
        ${list}
        ${items && items.length && count > items.length ? `<div class="cmm-nextcard__more">${escapeHtml(`Top ${items.length} of ${count}`)}</div>` : ''}
      </section>
    `;}
function buildGuide(diagnosis){const g=diagnosis&&diagnosis.guide;if(!g)return'';const n=g.counts||{};const gapsEmpty=g.gaps?'No prerequisite gaps among the concepts you have started.':state.graphStatus==='failed'?'Prerequisite links are unavailable right now.':'Checking prerequisite links…';return`
      <div class="cmm-guide cmm-next" aria-label="What to do next">
        ${guideCard('weak', 'Weak by evidence', `Mastery below ${GUIDE_WEAK_BELOW}, most-used first`, g.weak, n.weak, `No concept with evidence scores below ${GUIDE_WEAK_BELOW}.`)}
        ${guideCard('gaps', 'Prerequisite gaps', 'Check low scores and unassessed prerequisites', g.gaps || [], n.gaps, gapsEmpty)}
        ${guideCard('review', 'Due for review', 'Each successful review can increase the gap up to threefold', g.review, n.review, 'Nothing is due for review today.')}
        ${guideCard('start', 'No evidence yet', window.__mkExamMode ? 'Rate it after trying it' : 'Rate it or take an AI check', g.start, n.start, 'Every concept has evidence.')}
      </div>
    `;}
function ensureGraph(anchor,panel){const cm=window.ConceptMastery;if(state.graphStatus!=='idle'||!cm||typeof cm.loadGraph!=='function')return;state.graphStatus='loading';Promise.resolve(cm.loadGraph()).catch(()=>null).then((graph)=>{state.graph=graph||null;state.graphStatus=graph?'ready':'failed';if(state.open&&state.drawn)redrawPart(anchor,panel,showGuide);});}
function typesetIn(node){try{window.MathJax&&window.MathJax.typesetPromise&&window.MathJax.typesetPromise([node]).catch(()=>{});}catch(_){}}
function storedAnswers(){const keys=['concept_mastery_v1'].concat(window.__mkExamMode?[]:[AIQ_SESSIONS_KEY,'mk_recall_v1','mk_account_data_file_v1']);return[cmmMasteryContext(),currentRelPath(),...keys.map((key)=>localStorage.getItem(key))];}
function redrawPart(anchor,panel,show){const drawn=state.drawn;let shown=false;try{if(drawn&&drawn.panel===panel){const now=storedAnswers();shown=now.every((value,i)=>value===drawn.answers[i])&&show(panel,drawn);}}catch(_){}
if(shown){scrollToChosen(panel);return;}
rememberDialogScroll(panel);renderMap(anchor,panel);}
function replacePart(node,html){const box=document.createElement('template');box.innerHTML=html.trim();const next=box.content.firstElementChild;node.replaceWith(next);typesetIn(next);return next;}
function showGuide(panel,drawn){if(!drawn.summary.scoreAvailable)return true;const guide=q('.cmm-guide',panel);if(!guide)return false;const diagnosis=buildDiagnosis(drawn.summary,state.graph);diagnosis.dailyHistory=drawn.diagnosis.dailyHistory;drawn.diagnosis=diagnosis;const recall=q('.cmm-recall',guide);const review=q('.cmm-nextcard--review',replacePart(guide,buildGuide(diagnosis)));if(recall&&review)review.appendChild(recall);return true;}
function showSelectedConcept(panel,drawn){const card=q('.cmm-focuscard',panel);if(!card)return false;const selected=ensureSelectedConcept(drawn.summary,drawn.diagnosis);panel.querySelectorAll('.cmm-tile').forEach((tile)=>{const active=tile.getAttribute('data-cmm-select-concept')===state.selectedConceptLoc;if(tile.classList.contains('is-active')===active)return;tile.classList.toggle('is-active',active);tile.setAttribute('aria-pressed',active?'true':'false');});replacePart(card,buildSelectedConceptCard(selected));state.seq+=1;syncSelectedPrereqReadiness(panel,selected);return true;}
function showFilteredLectures(panel,drawn){const list=q('.cmm-lectures',panel);if(!list)return false;panel.querySelectorAll('[data-cmm-filter]').forEach((button)=>{const on=!!state.filters[button.getAttribute('data-cmm-filter')];button.classList.toggle('is-on',on);button.setAttribute('aria-pressed',on?'true':'false');});list.innerHTML=buildLectureCards(drawn.summary);typesetIn(list);return true;}
function showOpenLectures(panel){const lectures=Array.from(panel.querySelectorAll('.cmm-lecture')),wrap=q('.cmm-listwrap',panel);if(!lectures.length||!wrap)return false;if(state.listOpen&&!wrap.open)wrap.open=true;lectures.forEach((lecture)=>{const open=state.expandedLecture.has(lecture.getAttribute('data-lecture'));if(lecture.classList.contains('is-open')===open)return;lecture.classList.toggle('is-open',open);q('.cmm-lecture__btn',lecture).setAttribute('aria-expanded',open?'true':'false');q('.cmm-lecture__body',lecture).hidden=!open;});return true;}
function renderPanelShell(panel){state.drawn=null;panel.innerHTML=`
      ${buildCourseDiagnosticHead(null)}
      <div class="cmm-body">
        <div class="cmm-loading">Loading course map…</div>
      </div>
    `;}
function cmmMountRecallCards(panel,route){const card=panel.querySelector('.cmm-nextcard--review');const prefs=window.MkStartupPrefs;if(!card||window.__mkExamMode||!prefs||typeof prefs.ensureScript!=='function')return;const slot=document.createElement('div');slot.className='cmm-recall';slot.hidden=true;card.appendChild(slot);const course=String(route||'').split('/').slice(0,2).join('/');prefs.ensureScript('recall-cards.js').then(()=>{if(slot.isConnected&&window.MkRecallCards)window.MkRecallCards.mountCourse(slot,course);},()=>{});}
async function renderMap(anchor,panel,retryStartup=true){if(!anchor||!panel)return;const seq=++state.seq;state.prereqReadySeq+=1;state.prereqReadyCache=new Map();const context=cmmMasteryContext();const route=currentRelPath();const focused=document.activeElement;const focusAttr=panel.contains(focused)&&['data-cmm-filter','data-cmm-lecture-toggle','data-cmm-select-concept','data-cmm-jump-lecture','data-cmm-course-readiness-info'].find(attr=>focused.hasAttribute(attr));const focusValue=focusAttr?focused.getAttribute(focusAttr):null;ensureStyles();renderPanelShell(panel);panel.hidden=!state.open;try{const loading=loadCourseMapData(anchor);ensureGraph(anchor,panel);const data=await loading;if(seq!==state.seq)return;if(!quizFilterAvailable())state.filters.unquizzed=false;let indexFailed=false;if(state.filters.unquizzed&&!state.quizPages){try{await quizPages();}catch(_){indexFailed=true;}
if(seq!==state.seq)return;if(indexFailed)state.filters.unquizzed=false;}
if(context!==cmmMasteryContext()||route!==currentRelPath())throw cmmMasteryReadError();const summary=data.summary;const totals=summary.totals;readAiQuizCountsByConcept();const diagnosis=buildDiagnosis(summary,state.graph);diagnosis.dailyHistory=cmmRecordDailySnapshot(data.key,summary,diagnosis);const selected=ensureSelectedConcept(summary,diagnosis);const panelBody=`
        ${summary.scoreAvailable ? buildGuide(diagnosis) : '<div class="cmm-error" role="status">Mastery scores are unavailable right now. Reload the page to retry.</div>'}
        ${buildVisualStage(summary, diagnosis, selected)}
        <details class="cmm-listwrap"${state.listOpen ? ' open' : ''}>
        <summary class="cmm-listwrap__sum"><span class="cmm-listwrap__title">All concepts as a list</span><span class="cmm-listwrap__meta">${escapeHtml(`${(summary.lectures||[]).reduce((n,l)=>n+(l.total||0),0)} concepts by ${(summary.unitNoun||'Lecture').toLowerCase()}`)}</span><span class="cmm-listwrap__chev" aria-hidden="true">${chevronSvg()}</span></summary>
        <div class="cmm-listhead">
          <div class="cmm-listhead__title">All concepts by ${escapeHtml((summary.unitNoun || 'Lecture').toLowerCase())}</div>
          <div class="cmm-filters">
          <button type="button" class="cmm-filter ${state.filters.weak ? 'is-on' : ''}" data-cmm-filter="weak" aria-pressed="${state.filters.weak ? 'true' : 'false'}">Weak by evidence</button>
          <button type="button" class="cmm-filter ${state.filters.unvisited ? 'is-on' : ''}" data-cmm-filter="unvisited" aria-pressed="${state.filters.unvisited ? 'true' : 'false'}">Unvisited</button>
          ${quizFilterAvailable() ? `<button type="button" class="cmm-filter ${state.filters.unquizzed?'is-on':''}" data-cmm-filter="unquizzed" aria-pressed="${state.filters.unquizzed}">Not quizzed</button>
          <span class="cmm-quiz-note" role="status"${indexFailed?'':' hidden'}>Quiz list unavailable. Choose Not quizzed to retry.</span>` : ''}
          </div>
        </div>
        <div class="cmm-lectures">${buildLectureCards(summary)}</div>
        </details>
      `;panel.innerHTML=`
        ${buildCourseDiagnosticHead(diagnosis.headline, summary.lectures)}
        <div class="cmm-body">${panelBody}</div>
      `;state.drawn={panel,summary,diagnosis,answers:storedAnswers()};cmmMountRecallCards(panel,route);cmmSyncTileScrollHints(panel);if(focusAttr&&state.open&&document.activeElement===document.body){const restored=Array.from(panel.querySelectorAll(`[${focusAttr}]`)).find(node=>node.getAttribute(focusAttr)===focusValue);if(restored){try{restored.focus({preventScroll:true});}catch(_){}
cmmRevealFocusedTile(restored);}}
syncSelectedPrereqReadiness(panel,selected);if(panel.dataset.cmmBound!=='1'){panel.dataset.cmmBound='1';panel.addEventListener('toggle',(e)=>{if(e.target&&e.target.classList&&e.target.classList.contains('cmm-listwrap'))state.listOpen=e.target.open;},true);panel.addEventListener('click',(e)=>{const link=e.target?.closest?.('a[href]');if(link){rememberConcept(e,panel,link);return;}
const readinessInfo=e.target&&e.target.closest?e.target.closest('[data-cmm-course-readiness-info]'):null;if(readinessInfo){e.preventDefault();e.stopPropagation();const wrap=readinessInfo.closest('.cmm-headreadiness-wrap');const help=wrap&&wrap.querySelector?wrap.querySelector('.cmm-readiness-help'):null;if(help){if(help.hasAttribute('hidden'))help.removeAttribute('hidden');else help.setAttribute('hidden','');}
return;}
if(e.target&&e.target.closest&&!e.target.closest('.cmm-headreadiness-wrap')){panel.querySelectorAll('.cmm-readiness-help').forEach((el)=>el.setAttribute('hidden',''));}
const toggle=e.target&&e.target.closest?e.target.closest('[data-cmm-lecture-toggle]'):null;if(toggle){e.preventDefault();e.stopPropagation();const id=String(toggle.getAttribute('data-cmm-lecture-toggle')||'');if(state.expandedLecture.has(id))state.expandedLecture.delete(id);else state.expandedLecture.add(id);redrawPart(anchor,panel,showOpenLectures);return;}
const filterBtn=e.target&&e.target.closest?e.target.closest('[data-cmm-filter]'):null;if(filterBtn){e.preventDefault();e.stopPropagation();const key=filterBtn.getAttribute('data-cmm-filter');if(key==='unquizzed')toggleQuizFilter(anchor,panel,filterBtn);else if(key==='weak'||key==='unvisited'){state.filters[key]=!state.filters[key];redrawPart(anchor,panel,showFilteredLectures);}
return;}
const conceptBtn=e.target&&e.target.closest?e.target.closest('[data-cmm-select-concept]'):null;if(conceptBtn){e.preventDefault();e.stopPropagation();state.scrollToFocus=cmmIsTouchLikeViewport();state.selectedConceptLoc=String(conceptBtn.getAttribute('data-cmm-select-concept')||'');redrawPart(anchor,panel,showSelectedConcept);return;}
const jumpLecture=e.target&&e.target.closest?e.target.closest('[data-cmm-jump-lecture]'):null;if(jumpLecture){e.preventDefault();e.stopPropagation();const id=String(jumpLecture.getAttribute('data-cmm-jump-lecture')||'');if(id){state.expandedLecture.add(id);state.listOpen=true;state.scrollToLecture=id;redrawPart(anchor,panel,showOpenLectures);}
return;}});}
restoreDialogScroll();scrollToChosen(panel);typesetIn(panel);if(state.place)resumeList(panel,state.place);}catch(error){if(seq!==state.seq)return;if(retryStartup&&state.open&&!window.__mkExamMode&&context&&route===currentRelPath()){const[owner,visitor]=JSON.parse(context);const current=cmmMasteryContext();if(!visitor&&current&&current!==context&&JSON.parse(current)[0]===owner){return renderMap(anchor,panel,false);}}
let repairable=false;try{repairable=!!(error&&error.localDamaged&&typeof repairUnreadableMasteryStorage==='function'&&repairUnreadableMasteryStorage({dryRun:true}).moved>0);}catch(_){}
panel.innerHTML=`
        <div class="cmm-head"><div class="cmm-head__row">
          <div class="cmm-sub">The panel could not be built right now.</div>
        </div></div>
        <div class="cmm-body"><div class="cmm-error" role="status">${error && error.code === 'cmm_mastery_unavailable' ? escapeHtml(error.message) : 'Failed to load course data. Please retry.'}</div>${repairable ? '<button type="button" class="cmm-filter" data-cmm-repair="1">Repair local history</button> ' : ''}<button type="button" class="cmm-filter" data-cmm-retry="1">Retry</button></div>
      `;const retry=q('[data-cmm-retry]',panel);if(retry)retry.addEventListener('click',()=>{if(state.open&&anchor.isConnected!==false&&route===currentRelPath())renderMap(anchor,panel);});const repair=q('[data-cmm-repair]',panel);if(repair)repair.addEventListener('click',()=>{if(!state.open||anchor.isConnected===false||route!==currentRelPath())return;const result=repairUnreadableMasteryStorage();const note=q('.cmm-error',panel);if(!result.ok){if(note)note.textContent='Repair did not finish ('+(result.code||'unknown')+'). Nothing was removed. Reload the page and try again.';return;}
renderMap(anchor,panel);});}}
function mount(preserveOpen){preserveOpen=preserveOpen===true;const anchor=q('[data-course-mastery-map]');if(!anchor)return;ensureStyles();state.anchor=anchor;const btn=ensureTitleEntry(anchor);const{modal,panel}=ensureModal(anchor);const saved=returnPlace();if(saved){const{mkDiagnostics,...entry}=history.state;history.replaceState(entry,'');setModalOpen(true,anchor,btn,false,saved);return;}
if(!preserveOpen){state.open=false;state.expandedLecture.clear();}
modal.hidden=!state.open;document.documentElement.classList.toggle('cmm-modal-open',state.open);document.body.classList.toggle('cmm-modal-open',state.open);if(btn)btn.setAttribute('aria-expanded',state.open?'true':'false');if(!panel.innerHTML)renderPanelShell(panel);if(state.open){if(state.drawn&&!state.place)rememberDialogScroll(panel);renderMap(anchor,panel);}}
function scheduleRefresh(){window.clearTimeout(state.refreshTimer);state.refreshTimer=window.setTimeout(()=>{state.data=null;state.prereqReadySeq+=1;state.prereqReadyCache=new Map();if(state.graphStatus==='failed')state.graphStatus='idle';mount(true);},80);}
async function digest(){const anchor=q('[data-course-mastery-map]');if(!anchor)return null;const reader=cmmMasteryContext();const data=await loadCourseMapData(anchor).catch((error)=>{if(cmmMasteryContext()===reader)throw error;return loadCourseMapData(anchor);});const summary=data.summary||{};const totals=summary.totals||{};const diagnosis=buildDiagnosis(summary,state.graph);const g=diagnosis.guide,h=diagnosis.headline;const weak=g.weak[0]||g.review[0];const start=(summary.lectures||[]).find((l)=>l&&l.total&&l.evidenced<l.total);return{total:safeNum(totals.total),visited:safeNum(totals.visited),evidenced:safeNum(totals.evidenced),weak:safeNum(totals.weak),mastery:h&&h.avg!=null?h.avg:null,unitNoun:summary.unitNoun||'Lecture',focus:weak?{href:absoluteHref(weak.entry.key),label:plainMathTitle(weak.entry.concept.title),lectureNum:weak.entry.lectureNum,riskLabel:weak.why.split(' · ')[0],start:false}:start?{label:start.label,lectureNum:start.lectureNum,riskLabel:'',start:true}:null,};}
window.MkCourseMasteryMap={refresh:scheduleRefresh,mount,digest,};try{document.dispatchEvent(new CustomEvent('mk-course-diagnostics-ready'));}catch(_){}
function mountPreservingOpen(){mount(state.open===true);}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',mountPreservingOpen,{once:true});}else{mount();}
document.addEventListener('DOMContentSwitch',mountPreservingOpen);window.addEventListener('pageshow',mountPreservingOpen);function accountChanged(){state.data=null;state.loadPromise=null;state.prereqReadyCache=new Map();state.seq+=1;if(state.open)setModalOpen(false,state.anchor,state.button);}
window.addEventListener('mk-account-login-change',accountChanged);window.addEventListener('mk-account-workspace-changed',accountChanged);let recallDialog;window.addEventListener('mk-recall-change',()=>{const dialog=document.querySelector('dialog.rc-dialog[open]');if(!state.open||!dialog||recallDialog===dialog)return;recallDialog=dialog;dialog.addEventListener('close',()=>{recallDialog=null;const d=state.drawn;if(!state.open||!d||!d.panel.isConnected)return;try{if(storedAnswers().every((v,i)=>v===d.answers[i]))return;}catch(_){}
rememberDialogScroll(d.panel);renderMap(state.anchor,d.panel);},{once:true});});window.addEventListener('storage',event=>{if(event&&(event.key==null||['mk_comment_profile_v1','mk_account_workspace_active_owner_v1','mk_hot_visitor_id_v1'].includes(event.key)))accountChanged();});})();