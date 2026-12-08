(function(){function __mkFetchSearchIndex(url,init){const shared=window.__mkFetchJsonShared;if(typeof shared==="function")return shared(url,init);return fetch(url,init).then(function(r){return r&&r.ok?r.json():null;});}
const{STYLE_ID,PANEL_ID,TOGGLE_ID,STORAGE_KEY,RECENT_WINDOW_MS,DAILY_HISTORY_KEY,DAILY_HISTORY_LIMIT,AIQ_SESSIONS_KEY,CMM_HOT_API_BASE,CMM_DIAGNOSTICS_ITEM_ID,CMM_DIAGNOSTICS_PRICE,CMM_DIAGNOSTICS_NAME,q,escapeHtml,csrSimpleHash,getSiteRootUrl,normLoc,safeNum,asStringList,cleanTitle,clamp,clamp01,cmmClamp,cmmPx,csrConsumeGuestAction,cmmConsumeGuestAction,unitNounFromType,lectureInfoFromTags,readAllMastery,cmmMasteryContext,cmmMasteryReadError,cmmComparableMasteryLocation,cmmEnsureMasteryReader,isExplicitRating,historyEntryKind,masterySourceName,isAiMasterySource,lectureRisk,GUIDE_COVERAGE_MIN,GUIDE_WEAK_BELOW,GUIDE_GAP_BELOW,GUIDE_REVIEW_MIN,GUIDE_REVIEW_AFTER_DAYS,GUIDE_LIST_LIMIT,GUIDE_READINESS_DEPTH,cmmVisitorId,publicScoreAvgLabel,todayKeyLocal,shortDateLabel,mapSvg,chevronSvg,cmmIsTouchLikeViewport,cmmPageScrollXNow,cmmPageScrollYNow,cmmIsIOSWebKitMobile,cmmReadSafeAreaBottomInsetPx,cmmCssLength,cmmSetVar,repairUnreadableMasteryStorage}=window.MkCMM||{};const BUILD="mk-course-mastery-map-v38-shared-course-title-actions";if(window.__mkCourseMasteryMapBuild===BUILD){try{if(window.MkCourseMasteryMap&&typeof window.MkCourseMasteryMap.refresh==="function"){window.MkCourseMasteryMap.refresh();}}catch(_){}
return;}
window.__mkCourseMasteryMapBuild=BUILD;const state={open:false,filters:{weak:false,unvisited:false},expandedLecture:new Set(),data:null,loadPromise:null,seq:0,refreshTimer:0,selectedConceptLoc:'',scrollToLecture:'',scrollToFocus:false,autoExpandedOnce:false,preservedScrollTop:null,prereqReadySeq:0,prereqReadyCache:new Map(),graph:null,graphStatus:'idle',};function currentRelPath(){try{const root=new URL(getSiteRootUrl());const rootPath=root.pathname.endsWith("/")?root.pathname:root.pathname+"/";let p=String(window.location.pathname||"");if(p.startsWith(rootPath))p=p.slice(rootPath.length);return p.replace(/^\/+/,"");}catch(_){return String(window.location.pathname||"").replace(/^\/+/,"");}}
function currentCourseScope(){const rel=currentRelPath();const segs=rel.split("/").filter(Boolean);if(segs.length>=3&&/^index\.html?$/i.test(segs[segs.length-1]))segs.pop();if(segs.length>=2){return{yearSeg:segs[0],courseSeg:segs[1]};}
return{yearSeg:"",courseSeg:""};}
function getTagsFromDoc(d){const out=[];out.push(...asStringList(d&&d.tags));out.push(...asStringList(d&&d.tag));out.push(...asStringList(d&&d.meta&&d.meta.tags));out.push(...asStringList(d&&d.meta&&d.meta.tag));out.push(...asStringList(d&&d.meta&&d.meta["tags"]));return out.map((s)=>String(s||"").trim()).filter(Boolean);}
function isIndexPage(loc){const path=normLoc(loc).toLowerCase();if(!path)return true;if(path.endsWith("/"))return true;const base=(path.split("/").pop()||"");return base==="index.html"||base==="index.md";}
function isUtilityPage(loc){const base=(normLoc(loc).split("/").pop()||"").toLowerCase().replace(/\.html$/i,"");return base==="find"||base==="custom-random"||base==="search"||base==="tags"||base==="trending";}
function isRandomPage(loc){const base=(normLoc(loc).split("/").pop()||"").toLowerCase().replace(/\.html$/i,"");if(base==="random")return true;if(/^random-\d/.test(base))return true;return false;}
function isConceptPageLocation(loc){const path=normLoc(loc);if(!path)return false;if(path.endsWith("/"))return false;const segs=path.split("/").filter(Boolean);if(segs.length<3)return false;if(isIndexPage(path)||isUtilityPage(path)||isRandomPage(path))return false;return true;}
function aggregateDocsToPages(docs){const map=new Map();for(const d of(Array.isArray(docs)?docs:[])){const pageLoc=normLoc(d&&d.location);if(!pageLoc||!isConceptPageLocation(pageLoc))continue;let entry=map.get(pageLoc);if(!entry){entry={location:pageLoc,title:"",tags:new Set(),text:"",};map.set(pageLoc,entry);}
const locFull=String(d&&d.location||"");if(!entry.title&&!locFull.includes("#")&&d&&d.title)entry.title=cleanTitle(d.title);if(!entry.title&&d&&d.title)entry.title=cleanTitle(d.title);const txt=String(d&&d.text||"").trim();if(txt)entry.text+=(entry.text?"\n":"")+txt;for(const tg of getTagsFromDoc(d))entry.tags.add(tg);}
return Array.from(map.values()).map((item)=>({location:item.location,title:item.title||fileTitleFallback(item.location),tags:Array.from(item.tags),text:item.text||"",}));}
function fileTitleFallback(loc){const file=(normLoc(loc).split("/").pop()||"").replace(/\.html$/i,"");return file.replace(/[-_]+/g," ").replace(/\b\w/g,(m)=>m.toUpperCase());}
function normaliseRecord(raw){const rec=raw&&typeof raw==="object"?raw:{};if(window.ConceptMastery&&typeof window.ConceptMastery._normaliseRecord==="function"){try{return window.ConceptMastery._normaliseRecord(rec);}catch(_){}}
const hasRating=rec.unrated!==true&&rec.m!=null&&(typeof rec.m==='number'||(typeof rec.m==='string'&&rec.m.trim()!==''));const m=hasRating&&[0,1,2,3].includes(Number(rec.m))?Number(rec.m):null;const history=Array.isArray(rec.history)?rec.history.slice():[];return{m,reviewCount:safeNum(rec.reviewCount),viewCount:safeNum(rec.viewCount),visitCount:safeNum(rec.visitCount),lastReviewed:safeNum(rec.lastReviewed),lastViewed:Math.max(safeNum(rec.lastViewed),safeNum(rec.lastSeen)),visited:!!(rec.visited||safeNum(rec.visitCount)>0||safeNum(rec.viewCount)>0||safeNum(rec.lastViewed)>0),history,};}
function latestTsFromHistory(history){let best=0;for(const item of(Array.isArray(history)?history:[])){const ts=safeNum(item&&(item.ts||item.time||item.at||item.date));if(ts>best)best=ts;}
return best;}
let __cmmAiQuizCountsRaw=null;let __cmmAiQuizCountsByConcept=null;function latestViewTsFromHistory(history){let best=0;for(const item of(Array.isArray(history)?history:[])){if(historyEntryKind(item)!=='view')continue;const ts=safeNum(item&&(item.ts||item.time||item.at||item.date));if(ts>best)best=ts;}
return best;}
function isDirectMasterySource(source){const s=String(source||'').toLowerCase().trim();if(!s||s==='legacy')return false;if(isAiMasterySource(s))return false;return true;}
function directMasteryUpdateCount(rec){const hist=rec&&Array.isArray(rec.history)?rec.history:[];let count=0;hist.forEach((item)=>{if(historyEntryKind(item)!=='mastery')return;if(!isDirectMasterySource(masterySourceName(item)))return;count+=1;});return count;}
function cmmQuizTimestamp(value){if(value==null||value===''||!['number','string'].includes(typeof value))return 0;const number=Number(value);if(Number.isFinite(number)&&number>0)return number;if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2}))?$/.test(value)){const parsed=Date.parse(value);if(Number.isFinite(parsed)&&parsed>0)return parsed;}
return 0;}
function cmmQuizSessionInfo(session){const invalid={ok:false};if(!session||typeof session!=='object'||Array.isArray(session))return invalid;const ids=['result_id','resultId','completionId','completion_id','session_id','sessionId','id'];if(ids.some(key=>session[key]!=null&&!['string','number'].includes(typeof session[key])))return invalid;if(session.status!=null&&typeof session.status!=='string'||session.completed!=null&&typeof session.completed!=='boolean')return invalid;if(session.questions!=null&&(!Array.isArray(session.questions)||session.questions.some(question=>!question||typeof question!=='object'||Array.isArray(question))))return invalid;const times=['completed_at','completedAt','result_at','resultAt','updatedAt','updated_at','finishedAt','finished_at','ts','started_at','startedAt'];const numeric=value=>(typeof value==='number'||typeof value==='string'&&value.trim()!=='')&&Number.isFinite(Number(value));if(times.some(key=>session[key]!=null&&session[key]!==''&&!(numeric(session[key])&&Number(session[key])===0)&&!cmmQuizTimestamp(session[key])))return invalid;if(!times.some(key=>cmmQuizTimestamp(session[key])))return{ok:false,shapeValid:true};const hasId=ids.some(key=>session[key]!=null&&String(session[key]).trim());const status=String(session.status||'').toLowerCase();const unfinished=session.completed===false||session.resultProduced===false||status&&status!=='completed'&&status!=='complete';const hasResult=hasId||session.completed===true||status==='completed'||status==='complete'||!!(Array.isArray(session.questions)&&session.questions.length&&numeric(session.correct_count));return{ok:unfinished?hasId:hasResult,shapeValid:true};}
function cmmIsCompletedQuizSession(session){if(!session||typeof session!=='object'||Array.isArray(session))return false;const status=String(session.status||'').toLowerCase();if(session.completed===false||session.resultProduced===false||status&&status!=='completed'&&status!=='complete')return false;const completionTime=['completed_at','completedAt','result_at','resultAt','finishedAt','finished_at'].some(key=>cmmQuizTimestamp(session[key]));const resultIdentity=['result_id','resultId','completionId','completion_id'].some(key=>session[key]!=null&&String(session[key]).trim());if(cmmQuizSessionInfo(session).ok&&(session.completed===true||status==='completed'||status==='complete'||completionTime||resultIdentity))return true;if(session.completed_at||session.suggested_mastery!=null)return true;return Array.isArray(session.questions)&&session.questions.length>0&&session.correct_count!=null;}
function readAiQuizCountsByConcept(){if(window.__mkExamMode)return new Map();let raw=null;try{raw=localStorage.getItem(AIQ_SESSIONS_KEY);}catch(_){throw cmmMasteryReadError();}
if(__cmmAiQuizCountsByConcept&&raw===__cmmAiQuizCountsRaw)return __cmmAiQuizCountsByConcept;const map=new Map(),seenByConcept=new Map();try{const parsed=raw==null?{}:JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw cmmMasteryReadError();{Object.entries(parsed).forEach(([conceptId,sessions])=>{const key=cmmComparableMasteryLocation(conceptId);const array=Array.isArray(sessions);const arr=array?sessions:[sessions];if(!arr.every(session=>{const info=cmmQuizSessionInfo(session);return array?info.shapeValid:info.ok;}))throw cmmMasteryReadError();if(!key)return;const seen=seenByConcept.get(key)||new Set();seenByConcept.set(key,seen);arr.forEach(session=>{if(!cmmIsCompletedQuizSession(session))return;const resultId=['result_id','resultId','completionId','completion_id'].map(field=>session[field]).find(value=>value!=null&&String(value).trim());const attemptId=['session_id','sessionId','id'].map(field=>session[field]).find(value=>value!=null&&String(value).trim());const identity=resultId!=null?`result:${resultId}`:attemptId!=null?`attempt:${attemptId}`:null;if(identity&&seen.has(identity))return;if(identity)seen.add(identity);map.set(key,(map.get(key)||0)+1);});});}}catch(_){throw cmmMasteryReadError();}
__cmmAiQuizCountsRaw=raw;__cmmAiQuizCountsByConcept=map;return map;}
function aiQuizCountForConceptLoc(loc){const key=cmmComparableMasteryLocation(loc);if(!key)return 0;const map=readAiQuizCountsByConcept();if(map.has(key))return safeNum(map.get(key));return 0;}
function recencyLabel(ts){const n=safeNum(ts);if(!n)return"No activity yet";const diff=Date.now()-n;const day=24*60*60*1000;if(diff<60*60*1000)return"Active today";if(diff<day)return"Touched today";if(diff<2*day)return"Touched yesterday";const days=Math.floor(diff/day);if(days<7)return`Touched ${days} days ago`;if(days<30)return`Touched ${Math.floor(days / 7)} weeks ago`;return`Touched ${Math.floor(days / 30)} months ago`;}
function lectureHeatTone(lecture){return lectureRisk(lecture&&lecture.coverage,lecture&&lecture.meanScore).tone;}
function courseTokenForPage(anchor){const fromAttr=String(anchor&&anchor.getAttribute&&anchor.getAttribute("data-course-mastery-map")||"").trim().toLowerCase();if(fromAttr)return fromAttr;const wrap=q('.course-search[data-course-token]');const fromWrap=String(wrap&&wrap.getAttribute&&wrap.getAttribute('data-course-token')||'').trim().toLowerCase();if(fromWrap)return fromWrap;const meta=document.querySelector('meta[name="tags"], meta[property="tags"]');const content=String(meta&&meta.getAttribute&&meta.getAttribute('content')||'').trim().toLowerCase();if(content){const first=content.split(',').map((x)=>x.trim()).filter(Boolean)[0];if(first)return first;}
return'';}
function courseOwnershipCatalogue(docs,token,scope){const courses=new Map();for(const doc of Array.isArray(docs)?docs:[]){const match=normLoc(doc&&doc.location).match(/^(Year-\d+\/[^/]+)\/index\.html$/);if(!match)continue;for(const tag of getTagsFromDoc(doc)){const value=String(tag||'').trim().toLowerCase();if(/^[a-z][a-z0-9]*$/.test(value))courses.set(match[1]+'|'+value,{id:match[1],token:value});}}
if(scope&&scope.yearSeg&&scope.courseSeg){const id=scope.yearSeg+'/'+scope.courseSeg;courses.set(id+'|'+token,{id,token});}
return Array.from(courses.values());}
function pageMatchesCourse(page,token,scope,catalogue=[]){const tags=Array.isArray(page&&page.tags)?page.tags.map((x)=>String(x||'').trim().toLowerCase()):[];const path=normLoc(page&&page.location);const home=path.split('/').slice(0,2).join('/');const target=scope&&scope.yearSeg&&scope.courseSeg?scope.yearSeg+'/'+scope.courseSeg:'';if(!target)return false;const courses=catalogue.some(course=>course.id===home)?catalogue:catalogue.concat([{id:home,token:''}]);const shared=window.MkMapTeachingUnits;if(shared&&typeof shared.primaryCourse==='function')return shared.primaryCourse(tags,courses,home).courseId===target;return home===target;}
function isCoreCurriculumPage(page){const tags=Array.isArray(page&&page.tags)?page.tags.map((value)=>String(value||'').trim().toLowerCase()):[];return!tags.includes('curriculum-enrichment')&&!tags.includes('curriculum-retired');}
function absoluteHref(loc){try{return new URL(String(loc||'').replace(/^\/+/,''),getSiteRootUrl()).toString();}catch(_){return String(loc||'');}}
function buildCourseDiagnosticHead(headline){const h=headline||null;const known=!!(h&&h.avg!=null);const help=h?h.help:'';const pct=known?clampPct(h.avg):0;return`
      <div class="cmm-head">
        <div class="cmm-head__row">
          ${h ? `
            <div class="cmm-headreadiness-wrap">
              <button type="button" class="cmm-headreadiness cmm-headreadiness--orb cmm-ring${known?'':' is-unrated'}" data-cmm-course-readiness-info="1" style="${known?escapeHtml(readinessToneStyle(h.avg)):''}--cmm-pct:${pct}" aria-label="${escapeHtml(help)}">
                <strong>${known?escapeHtml(String(h.avg)):'?'}</strong>
                <span>${known?'Avg mastery':'Not known yet'}</span>
              </button>
              <div class="cmm-readiness-help" hidden>${escapeHtml(help)}</div>
            </div>
          ` : ''}
          <div class="cmm-headcopy">
            <div class="cmm-title" id="${PANEL_ID}-title">Course diagnostics</div>
            <div class="cmm-sub">${h ? escapeHtml(h.title) : 'Mastery comes from your ratings and AI-check answers; opening a page never counts. Not a course grade.'}</div>
            ${h && h.text ? `<div class="cmm-note">${escapeHtml(h.text)}${h.startLecture!=null?` <button type="button" class="cmm-filter" data-cmm-jump-lecture="${escapeHtml(String(h.startLecture))}">Open ${escapeHtml(h.startLabel)}</button>`:''}</div>` : ''}
            ${h && h.mix ? buildMixBar(h) : ''}
            ${h && h.loginHint ? '<div class="cmm-note cmm-note--login">Log in to keep this evidence across your devices.</div>' : ''}
          </div>
        </div>
      </div>
    `;}
function daysSince(ts){const n=safeNum(ts);if(!n)return Infinity;return Math.max(0,(Date.now()-n)/(24*60*60*1000));}
function conceptLink(loc,title){return`<a class="cmm-concept__title" href="${escapeHtml(absoluteHref(loc))}">${escapeHtml(title)}</a>`;}
function plural(n,word){return`${n} ${word}${n === 1 ? '' : 's'}`;}
function buildDiagnosis(summary,graph){const concepts=summary&&Array.isArray(summary.concepts)?summary.concepts:[];const totals=summary&&summary.totals||{};const cm=window.ConceptMastery;const inCourse=new Set(concepts.map((c)=>c.location));const prereqs=(loc)=>graph&&cm&&typeof cm.directPrereqsFromGraph==='function'?cm.directPrereqsFromGraph(graph,loc):[];const dependents=new Map();concepts.forEach((c)=>prereqs(c.location).forEach((p)=>{if(inCourse.has(p)&&p!==c.location)dependents.set(p,(dependents.get(p)||0)+1);}));const maxDeps=Math.max(1,...dependents.values());const entries=concepts.map((concept)=>{const s=concept.score||{};const deps=dependents.get(concept.location)||0;return{key:concept.location,concept,lectureNum:concept.lectureNum,score:s.hasEvidence?s.score:null,summary:s,deps,imp:deps/maxDeps};});const byConcept=new Map(entries.map((item)=>[item.key,item]));const lectureLabel=new Map((summary&&summary.lectures||[]).map((l)=>[l.lectureNum,l.label]));const depsText=(e)=>e.deps?`${plural(e.deps, 'concept')} here build on it`:'';const depsTag=(e)=>e.deps?`${e.deps} build on it`:'';const join=(parts)=>parts.filter(Boolean).join(' · ');const weakAll=entries.filter((e)=>e.score!=null&&e.score<GUIDE_WEAK_BELOW);const weak=weakAll.sort((a,b)=>(1-b.score/100)*(0.5+0.5*b.imp)-(1-a.score/100)*(0.5+0.5*a.imp)).slice(0,GUIDE_LIST_LIMIT).map((e)=>{const c=e.summary.counts||{};const rec=e.concept.record;return{entry:e,html:conceptLink(e.key,e.concept.title),score:e.score,why:join([`Mastery ${e.score}`,c.quizAnswers?`AI checks: ${c.quizCorrect}/${c.quizAnswers} answers right`:'',isExplicitRating(rec)?`you rated it ${levelLabel(rec)}`:'',depsText(e)]),tags:[c.quizAnswers?`AI ${c.quizCorrect}/${c.quizAnswers} right`:'',isExplicitRating(rec)?`Rated ${levelLabel(rec)}`:'',depsTag(e)]};});const now=Date.now();const dayWord=(n)=>`${n} day${n === 1 ? '' : 's'}`;const reviewAll=entries.filter((e)=>e.score!=null&&e.score>=GUIDE_WEAK_BELOW&&e.summary.review&&e.summary.review.state==='due');const review=reviewAll.sort((a,b)=>(b.summary.review.overdueDays/Math.max(1,b.summary.review.intervalDays)-a.summary.review.overdueDays/Math.max(1,a.summary.review.intervalDays))||(b.imp-a.imp)||(a.summary.review.dueAt-b.summary.review.dueAt)).slice(0,GUIDE_LIST_LIMIT).map((e)=>{const r=e.summary.review;const days=Math.max(0,Math.floor((now-e.summary.lastEvidenceAt)/86400000));const when=r.overdueDays?`Due ${dayWord(r.overdueDays)} ago`:'Due today';const gap=r.intervalDays>=1?dayWord(Math.round(r.intervalDays)):'';return{entry:e,html:conceptLink(e.key,e.concept.title),score:e.score,why:join([when,`last evidence ${days} days ago`,gap?`review gap ${gap}`:'missed last time',`mastery ${e.score}`]),tags:[when,gap?`Gap ${gap}`:'']};});const unassessed=entries.filter((e)=>e.score==null);const start=unassessed.slice().sort((a,b)=>((a.lectureNum||1e9)-(b.lectureNum||1e9))||(b.imp-a.imp)).slice(0,GUIDE_LIST_LIMIT).map((e)=>({entry:e,html:conceptLink(e.key,e.concept.title),score:null,why:join([lectureLabel.get(e.lectureNum)||'',depsText(e),e.concept.record&&e.concept.record.visited?'opened, not assessed yet':'']),tags:[lectureLabel.get(e.lectureNum)||'',depsTag(e),e.concept.record&&e.concept.record.visited?'Opened':'']}));let gaps=null,gapCount=0;if(graph&&cm&&typeof cm.readinessFromGraph==='function'){const scoreFor=summary.scoreFor;gaps=entries.filter((e)=>(e.score!=null||(e.concept.record&&e.concept.record.visited))&&prereqs(e.key).length).map((e)=>({e,r:cm.readinessFromGraph(graph,e.key,{maxDepth:GUIDE_READINESS_DEPTH,masteryMap:summary.masteryMap,scoreFor})})).filter((x)=>x.r&&x.r.status==='ok'&&x.r.items.length&&x.r.score<GUIDE_GAP_BELOW);gapCount=gaps.length;gaps=gaps.sort((a,b)=>(b.e.imp-a.e.imp)||(a.r.score-b.r.score)).slice(0,GUIDE_LIST_LIMIT).map(({e,r})=>{const low=r.items.slice().sort((a,b)=>b.weight*(1-b.value)-a.weight*(1-a.value)).slice(0,2);return{entry:e,html:conceptLink(e.key,e.concept.title),readiness:r.pct,score:r.pct,pct:true,tags:[low.length?`${low.length === 1 ? 'Missing' : 'Low'}: ${low.map((p) => plainMathTitle(p.title)).join(', ')}`:''],why:`Prerequisite readiness ${r.pct}% · `+low.map((p)=>`${plainMathTitle(p.title)}: ${p.hasEvidence ? `mastery ${p.masteryScore}` : 'no evidence'}`).join(', '),next:low[0]?conceptLink(low[0].loc,low[0].title):''};});}
const lectureDiagnostics=(summary&&summary.lectures||[]).map((lecture)=>{const risk=lectureRisk(lecture.coverage,lecture.meanScore);return{lecture,lectureNum:lecture.lectureNum,label:lecture.label,readinessAvg:lecture.meanScore,riskLabel:risk.label,tone:risk.tone};});const total=safeNum(totals.total),evidenced=safeNum(totals.evidenced);const coverage=total?evidenced/total:0;const firstLecture=(summary&&summary.lectures||[]).find((l)=>l&&l.total&&l.evidenced<l.total)||null;const known=totals.avgScore!=null&&coverage>=GUIDE_COVERAGE_MIN;const headline=total?{mix:tierMix(entries),total,evidenced,visited:safeNum(totals.visited),band:totals.evidenceBand,avg:known?totals.avgScore:null,title:known?`Average over the ${evidenced} concepts with evidence (evidence: ${totals.evidenceBand}).`:`Not known yet: ${evidenced} of ${total} concepts have evidence.`,text:known?'':'Rate a few concepts or take an AI check to fill this in.',startLecture:known||!firstLecture?null:firstLecture.lectureNum,startLabel:firstLecture?firstLecture.label:'',help:'Each concept’s mastery (0–100) combines your self-ratings and AI-check answers, weighted by how reliable and how recent they are. The average only uses concepts with evidence. Opening a page never counts. Not a course grade.',loginHint:!window.__mkExamMode&&/^\["guest"/.test(String(cmmMasteryContext()||'')),}:null;return{entries,byConcept,lectureDiagnostics,headline,coverage,courseReadinessAvg:known?totals.avgScore:null,guide:{weak,gaps,review,start,unassessedCount:unassessed.length,counts:{weak:weakAll.length,gaps:gapCount,review:reviewAll.length,start:unassessed.length}},};}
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
function applyPrereqReadinessOrb(el,data){if(!el)return;const ok=!!(data&&data.status==='ok');const pct=ok?clampPct(data.pct):null;const valueEl=el.querySelector('[data-cmm-prereq-pct]');const label=ok?prerequisiteReadinessValueLabel(pct):'Prerequisite readiness unavailable';if(valueEl)valueEl.textContent=ok?`${pct}%`:'--';el.setAttribute('title',data&&data.explain?`${label}. ${data.explain}`:label);el.setAttribute('aria-label',data&&data.explain?`${label}. ${data.explain}`:label);if(ok){el.setAttribute('style',readinessToneStyle(pct));el.classList.remove('is-loading','is-unavailable');}else{el.setAttribute('style','');el.classList.toggle('is-loading',!!(data&&data.status==='loading'));el.classList.toggle('is-unavailable',!(data&&data.status==='loading'));}}
function cmmHotNetworkAllowed(){try{return!window.__mkExamMode;}catch(_){return false;}}
async function cmmApiGet(path){if(!cmmHotNetworkAllowed())return null;try{const res=await fetch(CMM_HOT_API_BASE+path,{cache:'no-store'});return res?await res.json().catch(()=>null):null;}catch(_){return null;}}
async function cmmApiPost(path,body){if(!cmmHotNetworkAllowed())return null;try{const res=await fetch(CMM_HOT_API_BASE+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{}),keepalive:false,});return res?await res.json().catch(()=>null):null;}catch(_){return null;}}
function applyPublicScoreAverage(panel,loc,type,data){if(!panel||!loc||!type)return;const el=Array.from(panel.querySelectorAll(`[data-cmm-public-score-avg="${type}"]`)).find((node)=>normLoc(node.getAttribute('data-cmm-public-score-for'))===normLoc(loc))||null;if(!el)return;const valueEl=el.querySelector('[data-cmm-public-score-value]');const avg=data&&data.average!=null?Number(data.average):null;const count=data&&data.count!=null?Number(data.count):0;if(Number.isFinite(avg)){const shown=type==='mastery'?String(Math.round(avg)):`${Math.round(avg * 10) / 10}%`;if(valueEl)valueEl.textContent=shown;el.classList.remove('is-loading','is-unavailable');el.setAttribute('title',publicScoreAvgLabel(type,avg,count));el.setAttribute('aria-label',publicScoreAvgLabel(type,avg,count));}else{if(valueEl)valueEl.textContent='--';el.classList.toggle('is-loading',!!(data&&data.status==='loading'));el.classList.toggle('is-unavailable',!(data&&data.status==='loading'));const label=data&&data.status==='loading'?'Public average loading':publicScoreAvgLabel(type,null,0);el.setAttribute('title',label);el.setAttribute('aria-label',label);}}
async function syncSelectedPublicScoreAverages(panel,selected,localScores){if(!panel||!selected||!selected.concept)return;const loc=normLoc(selected.concept.location);if(!loc)return;if(!cmmHotNetworkAllowed()){applyPublicScoreAverage(panel,loc,'mastery',{status:'unavailable'});applyPublicScoreAverage(panel,loc,'prereq',{status:'unavailable'});return;}
const title=selected.concept.title||'';const scores=localScores&&typeof localScores==='object'?localScores:{};const renderSeq=state.seq;applyPublicScoreAverage(panel,loc,'mastery',{status:'loading'});applyPublicScoreAverage(panel,loc,'prereq',{status:'loading'});try{const bodyScores={};if(scores.mastery!=null&&Number.isFinite(Number(scores.mastery)))bodyScores.mastery=clampPct(scores.mastery)/100;if(scores.prereq!=null&&Number.isFinite(Number(scores.prereq)))bodyScores.prereq=clampPct(scores.prereq)/100;if(Object.keys(bodyScores).length){await cmmApiPost('/concept-score',{visitorId:cmmVisitorId(),path:loc,title,scores:bodyScores});}}catch(_){}
if(renderSeq!==state.seq)return;const[masteryAvg,prereqAvg]=await Promise.all([cmmApiGet(`/concept-score/average?path=${encodeURIComponent(loc)}&type=mastery&visitorId=${encodeURIComponent(cmmVisitorId())}`),cmmApiGet(`/concept-score/average?path=${encodeURIComponent(loc)}&type=prereq&visitorId=${encodeURIComponent(cmmVisitorId())}`),]);if(renderSeq!==state.seq)return;applyPublicScoreAverage(panel,loc,'mastery',masteryAvg&&masteryAvg.ok?masteryAvg:{status:'unavailable'});applyPublicScoreAverage(panel,loc,'prereq',prereqAvg&&prereqAvg.ok?prereqAvg:{status:'unavailable'});}
async function syncSelectedPrereqReadiness(panel,selected){if(!panel||!selected||!selected.concept)return;const loc=normLoc(selected.concept.location);if(!loc)return;const findOrb=()=>Array.from(panel.querySelectorAll('[data-cmm-prereq-readiness-for]')).find((node)=>normLoc(node.getAttribute('data-cmm-prereq-readiness-for'))===loc)||null;const el=findOrb();if(!el)return;const cache=state.prereqReadyCache instanceof Map?state.prereqReadyCache:(state.prereqReadyCache=new Map());if(cache.has(loc)){const cached=cache.get(loc);applyPrereqReadinessOrb(el,cached);syncSelectedPublicScoreAverages(panel,selected,{mastery:readinessPct(selected),prereq:cached&&cached.status==='ok'?clampPct(cached.pct):null});return;}
applyPrereqReadinessOrb(el,{status:'loading'});if(!window.ConceptMastery||typeof window.ConceptMastery.readinessOf!=='function'){applyPrereqReadinessOrb(el,{status:'unavailable'});syncSelectedPublicScoreAverages(panel,selected,{mastery:readinessPct(selected),prereq:null});return;}
const seq=++state.prereqReadySeq;const summary=state.data&&state.data.summary;const data=await window.ConceptMastery.readinessOf(loc,{maxDepth:GUIDE_READINESS_DEPTH,masteryMap:summary&&summary.masteryMap}).catch(()=>({status:'unavailable'}));if(seq!==state.prereqReadySeq)return;cache.set(loc,data);const current=findOrb();if(current)applyPrereqReadinessOrb(current,data);syncSelectedPublicScoreAverages(panel,selected,{mastery:readinessPct(selected),prereq:data&&data.status==='ok'?clampPct(data.pct):null});}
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
              <div class="cmm-sidecard__sub">Click a square in the map to see its mastery, evidence, AI checks and prerequisite readiness here.</div>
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
            <div class="cmm-note">How mastery is calculated was updated on 15 Oct 2026, so public averages may shift while new results come in.</div>
          </div>
        </div>
      </section>
    `;}
function lectureStatusCounts(lecture){const concepts=Array.isArray(lecture&&lecture.concepts)?lecture.concepts:[];const counts={total:Math.max(0,safeNum(lecture&&lecture.total)||concepts.length),notVisited:0,visitedOnly:0,unknown:0,fuzzy:0,clear:0,mastered:0,visited:0,rated:0,openedNoEvidence:0,aiQuiz:0,directMastery:0,};concepts.forEach((concept)=>{const rec=concept&&concept.record?concept.record:null;counts.aiQuiz+=aiQuizCountForConceptLoc(concept&&concept.location);counts.directMastery+=directMasteryUpdateCount(rec);const key=levelBucketKey(rec);if(key==='notVisited')counts.notVisited+=1;else if(key==='visitedOnly')counts.visitedOnly+=1;else if(key==='unknown')counts.unknown+=1;else if(key==='fuzzy')counts.fuzzy+=1;else if(key==='clear')counts.clear+=1;else if(key==='mastered')counts.mastered+=1;if(rec&&rec.visited)counts.visited+=1;if(isExplicitRating(rec))counts.rated+=1;if(rec&&rec.visited&&!(concept.score&&concept.score.hasEvidence))counts.openedNoEvidence+=1;});if(!concepts.length&&counts.total>0){counts.rated=Math.max(0,safeNum(lecture&&lecture.rated));counts.visited=Math.max(0,safeNum(lecture&&lecture.visited));counts.notVisited=Math.max(0,counts.total-counts.visited);}
return counts;}
function pctOf(part,total){const denom=Math.max(0,safeNum(total));if(!denom)return 0;return Math.max(0,Math.min(100,Math.round((Math.max(0,safeNum(part))/denom)*100)));}
function lectureMetricForLecture(metric,lecture){const c=lectureStatusCounts(lecture);const label=lecture&&lecture.label?lecture.label:`${unitNounFromType(lecture && lecture.unitType)} ${lecture && lecture.lectureNum ? lecture.lectureNum : ''}`.trim();const lectureNum=safeNum(lecture&&lecture.lectureNum);const readiness=lecture&&lecture.meanScore!=null?clampPct(lecture.meanScore):0;const known=!!(lecture&&lecture.meanScore!=null&&lecture.coverage>=GUIDE_COVERAGE_MIN);let pct=0;let count=0;let denom=c.total;let meta='';let toneValue=50;let display='';if(metric.key==='readinessHigh'){pct=known?readiness:0;count=pct;denom=known?c.total:0;toneValue=readiness;display=String(pct);meta=`Highest average mastery: ${lecture.evidenced} of ${c.total} concepts with evidence`;}else if(metric.key==='mastered'){count=c.mastered;denom=c.total;pct=pctOf(count,denom);toneValue=pct;display=`${pct}%`;meta=`Highest mastered share: ${count}/${denom} concepts`;}else if(metric.key==='strong'){count=c.clear+c.mastered;denom=c.total;pct=pctOf(count,denom);toneValue=pct;display=`${pct}%`;meta=`Highest clear or mastered share: ${count}/${denom} concepts`;}else if(metric.key==='fuzzy'){count=c.fuzzy;denom=c.total;pct=pctOf(count,denom);toneValue=100-pct;display=`${pct}%`;meta=`Highest Partial share: ${count}/${denom} concepts`;}else if(metric.key==='visitedOnly'){count=c.openedNoEvidence;denom=c.visited;pct=pctOf(count,denom);toneValue=100-pct;display=`${pct}%`;meta=denom?`Highest opened-without-evidence share: ${count}/${denom} opened concepts`:'No opened concepts yet';}else if(metric.key==='notVisited'){count=c.notVisited;denom=c.total;pct=pctOf(count,denom);toneValue=100-pct;display=`${pct}%`;meta=`Highest not visited share: ${count}/${denom} concepts`;}else if(metric.key==='aiQuizCount'){count=c.aiQuiz;denom=Math.max(1,safeNum(metric.maxCount));pct=pctOf(count,denom);toneValue=count>0?86:25;display=String(count);meta=count===1?'1 completed AI mastery check in this learning unit':`${count} completed AI mastery checks in this learning unit`;}else if(metric.key==='directMasteryCount'){count=c.directMastery;denom=Math.max(1,safeNum(metric.maxCount));pct=pctOf(count,denom);toneValue=count>0?86:25;display=String(count);meta=count===1?'1 direct mastery rating submitted in this learning unit':`${count} direct mastery ratings submitted in this learning unit`;}
const unratedReadiness=false;if(metric.tone==='good')toneValue=88;else if(metric.tone==='attention')toneValue=34;return{lecture,label,lectureNum,pct,count,denom,meta,toneValue,display,unratedReadiness};}
function lectureHighlightRow(metric,allLectures){const candidates=(Array.isArray(allLectures)?allLectures:[]).map((lecture)=>lectureMetricForLecture(metric,lecture)).filter((item)=>item.lecture&&item.denom>0&&(!metric.requirePositive||item.count>0)).sort((a,b)=>{if(metric.sort==='asc'){if(a.pct!==b.pct)return a.pct-b.pct;if(b.count!==a.count)return b.count-a.count;}else{if(b.pct!==a.pct)return b.pct-a.pct;if(b.count!==a.count)return b.count-a.count;}
return safeNum(a.lectureNum)-safeNum(b.lectureNum);});const item=metric.noData?null:(candidates[0]||null);if(!item){const zeroLabel=metric.key==='aiQuizCount'||metric.key==='directMasteryCount'?'0':'0%';return`
        <div class="cmm-vizrow cmm-vizrow--static">
          <span class="cmm-vizrow__head">
            <span class="cmm-vizrow__award">${escapeHtml(metric.award)}</span>
            <span class="cmm-vizrow__score cmm-vizrow__score--neutral">${escapeHtml(zeroLabel)}</span>
          </span>
          <span class="cmm-vizrow__lecture">No learning-unit data yet</span>
          <span class="cmm-vizrow__meta">${escapeHtml(metric.empty || 'Open concepts to build this view.')}</span>
        </div>
      `;}
const width=Math.max(0,Math.min(100,safeNum(item.pct)));const toneStyle=item.unratedReadiness?'':readinessToneStyle(item.toneValue);const fillStyle=`${toneStyle}width:${escapeHtml(String(width))}%`;return`
      <button type="button" class="cmm-vizrow" data-cmm-jump-lecture="${escapeHtml(String(item.lectureNum))}">
        <span class="cmm-vizrow__head">
          <span class="cmm-vizrow__award">${escapeHtml(metric.award)}</span>
          <span class="cmm-vizrow__score${item.unratedReadiness ? ' cmm-vizrow__score--neutral' : ''}" style="${escapeHtml(toneStyle)}">${escapeHtml(item.display)}</span>
        </span>
        <span class="cmm-vizrow__lecture">${escapeHtml(item.label)}</span>
        <span class="cmm-vizbar"><span class="cmm-vizbar__fill" style="${escapeHtml(fillStyle)}"></span></span>
        <span class="cmm-vizrow__meta">${escapeHtml(item.meta)}</span>
      </button>
    `;}
function buildLectureStatusHighlightsCard(summary){const lectures=summary&&Array.isArray(summary.lectures)?summary.lectures:[];const unitNoun=summary&&summary.unitNoun?summary.unitNoun:'Lecture';const aiCounts=lectures.map((lecture)=>lectureMetricForLecture({key:'aiQuizCount'},lecture).count);const directCounts=lectures.map((lecture)=>lectureMetricForLecture({key:'directMasteryCount'},lecture).count);const maxAiQuiz=Math.max(1,...aiCounts);const maxDirectMastery=Math.max(1,...directCounts);const metrics=[{key:'readinessHigh',award:'Strongest unit',sort:'desc',requirePositive:true,empty:'No unit has enough evidence yet.',tone:'good'},{key:'fuzzy',award:'Most Partial ratings',sort:'desc',requirePositive:true,empty:'No Partial ratings yet.',tone:'attention'},{key:'visitedOnly',award:'Opened, no evidence',sort:'desc',requirePositive:true,empty:'Every opened concept has evidence.',tone:'attention'},{key:'notVisited',award:'Least opened',sort:'desc',tone:'attention'},{key:'aiQuizCount',award:'Most AI checks',sort:'desc',maxCount:maxAiQuiz,requirePositive:true,empty:'No completed AI mastery checks yet.',tone:'good'},{key:'directMasteryCount',award:'Most self-ratings',sort:'desc',maxCount:maxDirectMastery,requirePositive:true,empty:'No direct mastery ratings submitted yet.',tone:'good'},];if(!lectures.some((lecture)=>safeNum(lecture&&lecture.evidenced)>0)){metrics.forEach((metric)=>{if(metric.key==='readinessHigh'||metric.key==='fuzzy'){metric.noData=true;metric.empty='Rate a few concepts in this course to see this.';}});}
return`
      <section class="cmm-sidecard cmm-sidecard--chart">
        <div class="cmm-sidecard__kicker">${escapeHtml(unitNoun)} highlights</div>
        <div class="cmm-vizrows">
          ${lectures.length ? metrics.map((metric) => lectureHighlightRow(metric, lectures)).join('') : `<div class="cmm-sidecard__empty">No ${escapeHtml(unitNoun.toLowerCase())} data yet.</div>`}
        </div>
      </section>
    `;}
function changeToneClass(delta){const n=safeNum(delta);if(n>0)return'is-positive';if(n<0)return'is-negative';return'is-neutral';}
function changeArrowGlyph(delta){const n=safeNum(delta);if(n>0)return'⤴';if(n<0)return'⤵';return'→';}
function changeBeforeAfterHtml(item,changeDate){const before=clampPct(item&&item.before);const after=clampPct(item&&item.after);const tone=changeToneClass(item&&item.delta);const arrow=changeArrowGlyph(item&&item.delta);const date=escapeHtml(String(changeDate||'').trim());return['<span class="cmm-change-ba__was">Was</span> ',`<span class="cmm-change-ba__before">${before}%</span>`,' <span class="cmm-change-ba__dot">·</span> ',`<span class="cmm-change-ba__date">${date}</span>`,` <span class="cmm-change-ba__arrow ${tone}">${arrow}</span> `,`<span class="cmm-change-ba__after ${tone}">${after}%</span>`].join('');}
function buildRecentChangeCard(diagnosis){const hist=diagnosis&&diagnosis.dailyHistory?diagnosis.dailyHistory:null;const current=hist&&hist.current?hist.current:null;const compareBase=hist&&hist.compareBase?hist.compareBase:null;const changeDate=shortDateLabel(current&&current.date?current.date:todayKeyLocal());const changes=compareBase?(hist.lectureChanges||[]).filter((x)=>x&&safeNum(x.delta)!==0).slice().sort((a,b)=>{const absDiff=Math.abs(safeNum(b.delta))-Math.abs(safeNum(a.delta));if(absDiff!==0)return absDiff;if(safeNum(b.delta)!==safeNum(a.delta))return safeNum(b.delta)-safeNum(a.delta);return safeNum(a.lectureNum)-safeNum(b.lectureNum);}).slice(0,3):[];return`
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
              <div class="cmm-stagehead__sub">One square per concept. Click a square to see its details.</div>
            </div>
            <div class="cmm-legend">
              <span class="cmm-legend__label">Low</span>
              <span class="cmm-legend__bar"></span>
              <span class="cmm-legend__label">High mastery</span>
              <span class="cmm-legend__none" aria-hidden="true"></span>
              <span class="cmm-legend__label">No evidence</span>
            </div>
          </div>
          <details class="cmm-more">
            <summary>How to read the map</summary>
            <p>Each square is one concept, coloured by mastery (grey: no evidence yet). The letter is your own rating: U Unknown, P Partial, C Clear, M Mastered; V means opened but not rated. Concepts covered in several units are listed once, under the first unit named in their tags for this course.</p>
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
function cmmSyncTileScrollHints(panel){if(!panel)return;panel.querySelectorAll('.cmm-row').forEach(row=>{const tiles=row.querySelector('.cmm-row__tiles');const hint=row.querySelector('.cmm-row__scroll-hint');if(!tiles||!hint)return;const overflow=tiles.clientWidth>0&&tiles.scrollWidth>tiles.clientWidth+1;hint.hidden=!overflow;if(overflow)tiles.setAttribute('aria-description','Scroll horizontally to see more concepts.');else tiles.removeAttribute('aria-description');});}
function cmmRevealFocusedTile(tile){if(!tile||!tile.classList.contains('cmm-tile'))return;const group=tile.closest('.cmm-row__tiles');if(!group||!(group.clientWidth>0)||group.scrollWidth<=group.clientWidth)return;const bounds=group.getBoundingClientRect();const target=tile.getBoundingClientRect();const left=bounds.left+(group.clientLeft||0);const right=left+group.clientWidth;const delta=target.left<left?target.left-left:target.right>right?target.right-right:0;if(delta)group.scrollLeft=Math.max(0,Math.min(group.scrollWidth-group.clientWidth,group.scrollLeft+delta));}
function levelLabel(rec){if(!rec)return"Not visited";if(!rec.visited&&!isExplicitRating(rec))return"Not visited";if(!isExplicitRating(rec))return"Visited";if(rec.m===3)return"Mastered";if(rec.m===2)return"Clear";if(rec.m===1)return"Partial";if(rec.m===0)return"Unknown";return rec.visited?"Visited":"Not visited";}
function levelClass(rec){if(!rec)return"is-none";if(!rec.visited&&!isExplicitRating(rec))return"is-none";if(!isExplicitRating(rec))return"is-visit";if(rec.m===3)return"is-m3";if(rec.m===2)return"is-m2";if(rec.m===1)return"is-m1";if(rec.m===0)return"is-m0";return"is-none";}
function matchesFilters(concept){const rec=concept.record;const wantWeak=!!state.filters.weak;const wantUnvisited=!!state.filters.unvisited;if(!wantWeak&&!wantUnvisited)return true;const isWeak=!!(concept.score&&concept.score.hasEvidence&&concept.score.score<GUIDE_WEAK_BELOW);const isUnvisited=!rec||!rec.visited;if(wantWeak&&wantUnvisited)return isWeak||isUnvisited;if(wantWeak)return isWeak;if(wantUnvisited)return isUnvisited;return true;}
function summariseData(pages,courseToken){const masteryAll=readAllMastery();const comparable=new Map();Object.entries(masteryAll).forEach(([key,record])=>{const loc=cmmComparableMasteryLocation(key);if(!loc)return;const old=comparable.get(loc);const ts=Math.max(safeNum(record.updatedAt),safeNum(record.lastReviewed),safeNum(record.ratingClearedAt));if(!old||ts>old.ts)comparable.set(loc,{record,ts});});const lectures=new Map();const now=Date.now();const cm=window.ConceptMastery;const scoreFor=cm&&typeof cm.scoreReader==='function'?cm.scoreReader({masteryMap:masteryAll}):null;const noScore={score:null,hasEvidence:false,n:0,band:'none',counts:{}};const concepts=pages.map((page)=>{const match=comparable.get(cmmComparableMasteryLocation(page.location));const raw=masteryAll[normLoc(page.location)]||match&&match.record;const record=normaliseRecord(raw);const score=scoreFor?scoreFor(page.location,raw||null):noScore;const tags=Array.isArray(page.tags)?page.tags:[];const lectureInfo=lectureInfoFromTags(tags,courseToken);const unitType=lectureInfo&&lectureInfo.unitType?lectureInfo.unitType:"lecture";const lectureNum=lectureInfo&&lectureInfo.lectureNum?lectureInfo.lectureNum:0;const lastActivity=Math.max(safeNum(record.lastViewed),safeNum(record.lastReviewed),latestTsFromHistory(record.history));const recent=!!(lastActivity&&now-lastActivity<=RECENT_WINDOW_MS);const concept={location:normLoc(page.location),title:cleanTitle(page.title),tags,lectureNum,unitType,record,score,lastActivity,recent,};if(!lectures.has(lectureNum)){lectures.set(lectureNum,{lectureNum,unitType,concepts:[],total:0,visited:0,rated:0,weak:0,recent:0,evidenced:0,sumScore:0,});}
const lec=lectures.get(lectureNum);if(unitType==="week")lec.unitType="week";lec.concepts.push(concept);lec.total+=1;if(record&&record.visited)lec.visited+=1;if(isExplicitRating(record))lec.rated+=1;if(score.hasEvidence){lec.evidenced+=1;lec.sumScore+=score.score;if(score.score<GUIDE_WEAK_BELOW)lec.weak+=1;}
if(recent)lec.recent+=1;return concept;});const lectureList=Array.from(lectures.values()).sort((a,b)=>{const la=a.lectureNum>0?a.lectureNum:Number.MAX_SAFE_INTEGER;const lb=b.lectureNum>0?b.lectureNum:Number.MAX_SAFE_INTEGER;if(la!==lb)return la-lb;return a.concepts.length-b.concepts.length;}).map((lecture)=>{lecture.meanScore=lecture.evidenced?Math.round(lecture.sumScore/lecture.evidenced):null;lecture.coverage=lecture.total?lecture.evidenced/lecture.total:0;lecture.label=lecture.lectureNum>0?`${unitNounFromType(lecture.unitType)} ${lecture.lectureNum}`:'Other';lecture.concepts.sort((a,b)=>{const aw=a.score.hasEvidence&&a.score.score<GUIDE_WEAK_BELOW?1:0;const bw=b.score.hasEvidence&&b.score.score<GUIDE_WEAK_BELOW?1:0;if(bw!==aw)return bw-aw;const av=a.record&&a.record.visited?1:0;const bv=b.record&&b.record.visited?1:0;if(av!==bv)return av-bv;return String(a.title||'').localeCompare(String(b.title||''),undefined,{sensitivity:'base'});});return lecture;});const total=concepts.length;const visited=concepts.filter((x)=>x.record&&x.record.visited).length;const rated=concepts.filter((x)=>x.record&&isExplicitRating(x.record)).length;const withEvidence=concepts.filter((x)=>x.score.hasEvidence);const evidenced=withEvidence.length;const weak=withEvidence.filter((x)=>x.score.score<GUIDE_WEAK_BELOW).length;const recent=concepts.filter((x)=>x.recent).length;const avgScore=evidenced?Math.round(withEvidence.reduce((acc,x)=>acc+x.score.score,0)/evidenced):null;const ns=withEvidence.map((x)=>x.score.n).sort((p,q)=>p-q);const medianN=ns.length?ns[Math.floor((ns.length-1)/2)]:0;const evidenceBand=evidenced?(medianN>=5?'high':medianN>=2?'medium':'low'):'none';const latestConcept=concepts.filter((x)=>x.lastActivity>0).sort((a,b)=>b.lastActivity-a.lastActivity)[0]||null;const unitNoun=lectureList.some((lecture)=>lecture&&lecture.unitType==='week')?'Week':'Lecture';return{concepts,lectures:lectureList,unitNoun,totals:{total,visited,rated,evidenced,weak,recent,avgScore,evidenceBand},latestConcept,masteryMap:masteryAll,scoreFor,scoreAvailable:!!scoreFor,};}
async function loadCourseMapData(anchor){const context=cmmMasteryContext();const route=currentRelPath();if(context==null)throw cmmMasteryReadError();const ready=cmmEnsureMasteryReader();if(ready)await ready;if(context!==cmmMasteryContext()||route!==currentRelPath())throw cmmMasteryReadError();const courseToken=courseTokenForPage(anchor);const scope=currentCourseScope();const key=`${courseToken}|${scope.yearSeg}|${scope.courseSeg}`;if(state.data&&state.data.key===key){state.data.summary=summariseData(state.data.pages,courseToken);return state.data;}
if(state.loadPromise&&state.loadPromise.key===key&&state.loadPromise.context===context)return state.loadPromise;const promise=(async()=>{const root=getSiteRootUrl();const url=new URL('search/search_index.json',root).toString();const request=__mkFetchSearchIndex(url,{cache:'no-cache'});const j=await request;if(context!==cmmMasteryContext()||route!==currentRelPath())throw cmmMasteryReadError();if(!j||!Array.isArray(j.docs)){[window.__mkSharedJsonPromiseMap,window.__mkMaterialSearchIndexPromises].forEach((cache)=>{if(cache&&cache[url]===request)delete cache[url];});throw new Error('Invalid course search index');}
const catalogue=courseOwnershipCatalogue(j.docs,courseToken,scope);const pages=aggregateDocsToPages(j.docs).filter((page)=>pageMatchesCourse(page,courseToken,scope,catalogue)).filter(isCoreCurriculumPage);const data={key,courseToken,scope,pages,summary:summariseData(pages,courseToken),};if(state.loadPromise===promise)state.data=data;return data;})();promise.key=key;promise.context=context;state.loadPromise=promise;try{return await promise;}finally{if(state.loadPromise===promise)state.loadPromise=null;}}
function cmmIOSCompleteToolbarOcclusionPx(){if(!cmmIsTouchLikeViewport()||!cmmIsIOSWebKitMobile())return 0;try{const vv=window.visualViewport;const layoutH=Math.max(1,Number(window.innerHeight)||Number(document.documentElement&&document.documentElement.clientHeight)||1);const vvBottom=vv?((Number(vv.offsetTop)||0)+(Number(vv.height)||0)):layoutH;const visualGap=vv?Math.max(0,Math.round(layoutH-vvBottom)):0;let screenH=0;try{screenH=Math.max(Number(window.screen&&window.screen.height)||0,Number(window.screen&&window.screen.width)||0);}catch(_){screenH=0;}
const safe=Math.max(0,cmmReadSafeAreaBottomInsetPx());const screenGap=screenH>0?Math.max(0,Math.round(screenH-layoutH-safe)):0;const raw=Math.max(visualGap,screenGap);if(raw<56)return 0;return cmmClamp(raw,64,260);}catch(_){return 0;}}
function cmmUpdateViewportMetrics(){try{const modal=document.getElementById('mk-course-mastery-map-modal');if(!state.open||!modal||modal.hidden)return;const setModalVar=(name,value)=>{if(modal.style.getPropertyValue(name)!==value)modal.style.setProperty(name,value);};const vv=window.visualViewport;const layoutW=Math.max(1,Number(window.innerWidth)||Number(document.documentElement&&document.documentElement.clientWidth)||1);const layoutH=Math.max(1,Number(window.innerHeight)||Number(document.documentElement&&document.documentElement.clientHeight)||1);const vvLeft=vv?(Number(vv.offsetLeft)||0):0;const vvTop=vv?(Number(vv.offsetTop)||0):0;const vvW=vv&&Number(vv.width)?Number(vv.width):layoutW;const vvH=vv&&Number(vv.height)?Number(vv.height):layoutH;const vvBottom=vvTop+vvH;if(vvH>0)setModalVar('--cmm-vh',cmmPx(vvH));if(!cmmIsTouchLikeViewport()){setModalVar('--cmm-mobile-top-pad','0px');setModalVar('--cmm-mobile-bottom-pad','0px');['--cmm-doc-left','--cmm-doc-top','--cmm-doc-width','--cmm-doc-height','--cmm-visible-height','--cmm-ios-hidden-tail'].forEach((name)=>{try{modal.style.removeProperty(name);}catch(_){}});const dialog=q('.cmm-modal__dialog',modal);if(dialog)dialog.classList.remove('cmm-ios-bottom-continued');return;}
const isIOS=cmmIsIOSWebKitMobile();const toolbarOcclusion=cmmIOSCompleteToolbarOcclusionPx();const iosFallback=isIOS&&toolbarOcclusion===0&&layoutH-vvBottom<40?112:0;const safeStrip=Math.max(cmmReadSafeAreaBottomInsetPx(),vv?Math.max(0,Math.round(layoutH-vvBottom)):0,toolbarOcclusion,iosFallback);const visibleBottom=vv?Math.max(0,vvBottom):layoutH;const layoutBottom=Math.max(layoutH,visibleBottom)+Math.max(0,safeStrip)+(isIOS?56:0);const docLeft=vv&&Number.isFinite(vv.pageLeft)?vv.pageLeft:cmmPageScrollXNow()+vvLeft;const docTop=vv&&Number.isFinite(vv.pageTop)?Math.max(0,vv.pageTop):cmmPageScrollYNow()+vvTop;const docHeight=Math.max(80,Math.ceil(layoutBottom-vvTop));const visibleHeight=Math.max(80,Math.ceil(vvH||layoutH));const hiddenTail=Math.max(0,Math.ceil(docHeight-visibleHeight));const vars={'--cmm-doc-left':cmmPx(docLeft),'--cmm-doc-top':cmmPx(docTop),'--cmm-doc-width':cmmPx(vvW||layoutW),'--cmm-doc-height':cmmPx(docHeight),'--cmm-visible-height':cmmPx(visibleHeight),'--cmm-ios-hidden-tail':cmmPx(hiddenTail),'--cmm-mobile-top-pad':'0px','--cmm-mobile-bottom-pad':'0px',};Object.keys(vars).forEach((name)=>{try{setModalVar(name,vars[name]);}catch(_){}});const dialog=q('.cmm-modal__dialog',modal);if(dialog)dialog.classList.toggle('cmm-ios-bottom-continued',hiddenTail>12||safeStrip>12);}catch(_){}}
function cmmBindViewportMetricsOnce(){if(window.__cmmViewportMetricsBoundV22)return;window.__cmmViewportMetricsBoundV22=true;const update=event=>{cmmUpdateViewportMetrics();if(!event||event.type!=='scroll')cmmSyncTileScrollHints(document.getElementById(PANEL_ID));};try{window.addEventListener('resize',update,{passive:true});}catch(_){window.addEventListener('resize',update);}
try{window.addEventListener('orientationchange',()=>window.setTimeout(update,80),{passive:true});}catch(_){window.addEventListener('orientationchange',()=>window.setTimeout(update,80));}
try{window.addEventListener('scroll',update,{passive:true});}catch(_){window.addEventListener('scroll',update);}
try{if(window.visualViewport){window.visualViewport.addEventListener('resize',update,{passive:true});window.visualViewport.addEventListener('scroll',update,{passive:true});}}catch(_){}}
function ensureStyles(){cmmUpdateViewportMetrics();cmmBindViewportMetricsOnce();if(document.getElementById(STYLE_ID))return;const st=document.createElement('style');st.id=STYLE_ID;st.textContent=`
      .cmm-h1-row{
        display:flex;
        align-items:center;
        gap:12px;
        flex-wrap:wrap;
      }
      .cmm-h1-row .cmm-h1-text{
        min-width:0;
        flex:1 1 auto;
      }
      .cmm-h1-entry-wrap{
        flex:0 0 auto;
        display:flex;
        align-items:center;
      }
      .cmm-h1-entry{
        --cmm-entry-height: 58px;
        --cmm-entry-text-color: var(--md-default-fg-color);
        --cmm-entry-icon-size: 18px;
        height: var(--cmm-entry-height, 58px);
        min-height: var(--cmm-entry-height, 58px);
        box-sizing:border-box;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:var(--cmm-entry-gap, .56rem);
        padding:var(--cmm-entry-padding, 0 1.12rem 0 1.04rem);
        border-radius:var(--cmm-entry-radius, 16px);
        border:1px solid rgba(82,102,255,.34);
        background: linear-gradient(135deg, rgba(82,102,255,.14), rgba(128,92,255,.08));
        color:var(--cmm-entry-text-color, var(--md-default-fg-color)) !important;
        font-family:var(--cmm-entry-font-family, inherit);
        font-size:var(--cmm-entry-font-size, inherit);
        font-weight:var(--cmm-entry-font-weight, inherit);
        font-style:var(--cmm-entry-font-style, inherit);
        line-height:var(--cmm-entry-line-height, normal);
        letter-spacing:var(--cmm-entry-letter-spacing, normal);
        text-transform:var(--cmm-entry-text-transform, none);
        white-space:nowrap;
        box-shadow: var(--shadow-soft, 0 10px 26px rgba(0,0,0,.10));
        cursor:pointer;
        transition: transform .14s ease, background .18s ease, border-color .18s ease, box-shadow .18s ease, color .18s ease;
      }
      .cmm-h1-entry__icon{
        display:inline-flex;
        align-items:center;
        justify-content:center;
        flex:0 0 auto;
        width:var(--cmm-entry-icon-size, 18px);
        height:var(--cmm-entry-icon-size, 18px);
        padding:0;
        margin:0;
        color:inherit !important;
        background:none !important;
        border:0 !important;
        box-shadow:none !important;
      }
      .cmm-h1-entry__icon svg{
        width:var(--cmm-entry-icon-size, 18px);
        height:var(--cmm-entry-icon-size, 18px);
        display:block;
        color:inherit !important;
        background:none !important;
        border:0 !important;
        box-shadow:none !important;
        fill:none !important;
        stroke:none !important;
        filter:none !important;
      }
      .cmm-h1-entry__icon svg *,
      .cmm-h1-entry__icon svg path,
      .cmm-h1-entry__icon svg line,
      .cmm-h1-entry__icon svg polyline{
        color:inherit !important;
        stroke: currentColor !important;
        fill: none !important;
        background:none !important;
        filter:none !important;
        opacity:1 !important;
      }
      .cmm-h1-entry__icon svg [stroke]{
        stroke: currentColor !important;
      }
      .cmm-h1-entry__icon svg [fill="none"]{
        fill: none !important;
      }
      .cmm-h1-entry__icon svg [fill]:not([fill="none"]){
        fill: none !important;
      }
      .cmm-h1-entry__label{
        display:inline-block;
      }
      .cmm-h1-entry svg,
      .cmm-cta svg,
      .cmm-filter svg,
      .cmm-lecture__chev svg{
        width:var(--cmm-entry-icon-size, 18px);
        height:var(--cmm-entry-icon-size, 18px);
        display:block;
        flex:0 0 auto;
        color:currentColor;
      }
      html.cmm-modal-open,
      body.cmm-modal-open{
        overflow:hidden;
      }
      .cmm-modal{
        position:fixed;
        inset:0;
        z-index:2147483000;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:20px;
      }
      .cmm-modal[hidden]{ display:none !important; }
      .cmm-modal__backdrop{
        position:absolute;
        inset:0;
        background: rgba(12, 16, 24, .42);
        backdrop-filter: blur(10px) saturate(1.04);
        -webkit-backdrop-filter: blur(10px) saturate(1.04);
        pointer-events:auto;
        cursor:default;
      }
      .cmm-modal__dialog{
        position:relative;
        width:min(1180px, calc(100vw - 28px));
        max-height:calc(100vh - 28px);
        overflow:auto;
        border-radius:22px;
        box-shadow: 0 28px 72px rgba(0,0,0,.28);
        z-index:1;
      }
      .cmm-modal__close{
        position:absolute;
        top:14px;
        right:14px;
        width:38px;
        height:38px;
        border:1px solid rgba(0,0,0,.10);
        border-radius:999px;
        background: color-mix(in srgb, var(--md-default-bg-color) 90%, transparent);
        color:inherit;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        font-size:1.25rem;
        line-height:1;
        cursor:pointer;
        z-index:3;
        box-shadow: var(--shadow-soft, 0 10px 26px rgba(0,0,0,.10));
        outline:none !important;
        -webkit-tap-highlight-color:transparent;
        appearance:none;
        -webkit-appearance:none;
        user-select:none;
      }
      .cmm-modal__close:focus,
      .cmm-modal__close:focus-visible,
      .cmm-modal__close:active{
        outline:none !important;
        box-shadow: var(--shadow-soft, 0 10px 26px rgba(0,0,0,.10)) !important;
      }
      #${PANEL_ID}{
        --cmm-panel-bg: var(--mk-surface-material, #f2f3f5);
        margin: 0;
        border-radius: 22px;
        border: 1px solid rgba(0,0,0,.10);
        background: var(--cmm-panel-bg) !important;
        box-shadow: var(--shadow-soft, 0 10px 26px rgba(0,0,0,.10));
        overflow: hidden;
      }
      #${PANEL_ID}[hidden]{ display:none !important; }
      #${PANEL_ID} .cmm-head{
        padding: 1rem 3.8rem .85rem 1rem;
        border-bottom: 1px solid rgba(0,0,0,.08);
      }
      #${PANEL_ID} .cmm-head__row{
        display:grid;
        grid-template-columns: 92px minmax(0, 1fr);
        gap: 1rem;
        align-items:center;
      }
      #${PANEL_ID} .cmm-headreadiness{
        min-width:0;
        border:1px solid var(--cmm-readiness-border, rgba(0,0,0,.10));
        background:var(--cmm-readiness-bg, color-mix(in srgb,var(--md-default-bg-color) 90%,transparent));
        color:var(--cmm-readiness-fg, var(--md-default-fg-color));
        border-radius:18px;
        padding:.58rem .7rem .62rem;
        box-shadow:0 10px 24px rgba(0,0,0,.04);
      }
      #${PANEL_ID} .cmm-headreadiness--orb{
        width:86px;
        height:86px;
        border-radius:999px;
        padding:.42rem;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
        text-align:center;
        background:
          radial-gradient(circle at 34% 30%, rgba(255,255,255,.36), transparent 46%),
          linear-gradient(145deg,
            color-mix(in srgb, var(--cmm-readiness-bg, var(--md-default-bg-color)) 94%, white 6%),
            color-mix(in srgb, var(--cmm-readiness-bg, var(--md-default-bg-color)) 86%, var(--cmm-readiness-fg, var(--md-default-fg-color)) 14%)
          );
        box-shadow: inset 0 0 0 1px rgba(255,255,255,.24), 0 12px 28px rgba(0,0,0,.08);
      }
      #${PANEL_ID} .cmm-headreadiness span{
        display:block;
        font-size:.50rem;
        font-weight:800;
        line-height:.98;
        opacity:.82;
      }
      #${PANEL_ID} .cmm-headreadiness strong{
        display:block;
        margin:0 0 .12rem;
        font-size:1.18rem;
        line-height:.96;
        font-weight:900;
        letter-spacing:-.02em;
      }
      #${PANEL_ID} .cmm-headreadiness.is-unrated{
        --cmm-readiness-bg:color-mix(in srgb, var(--md-default-bg-color) 78%, var(--md-default-fg-color) 22%);
        --cmm-readiness-fg:var(--md-default-fg-color);
        --cmm-readiness-border:color-mix(in srgb, var(--md-default-fg-color) 28%, transparent);
      }
      #${PANEL_ID} .cmm-headreadiness.is-unrated strong{
        max-width:100%;
        font-size:.86rem !important;
        letter-spacing:-.04em;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-headcopy{
        min-width:0;
      }
      #${PANEL_ID} .cmm-kicker{
        display:flex;
        align-items:center;
        gap:10px;
        font-size:.88rem;
        font-weight:700;
        letter-spacing:0;
        opacity:.82;
        margin-bottom:.35rem;
      }
      #${PANEL_ID} .cmm-kicker svg{ width:18px; height:18px; display:block; }
      #${PANEL_ID} .cmm-title{
        font-size:1.15rem;
        font-weight:800;
        line-height:1.2;
      }
      #${PANEL_ID} .cmm-sub{
        margin-top:.35rem;
        opacity:.82;
        font-size:.95rem;
      }
      #${PANEL_ID} .cmm-body{
        padding: 1rem;
        display:grid;
        gap: 1rem;
      }
      #${PANEL_ID} .cmm-note{ margin-top:.3rem; font-size:.8rem; opacity:.78; line-height:1.35; }
      #${PANEL_ID} .cmm-note .cmm-filter{ margin-left:.35rem; }
      #${PANEL_ID} .cmm-guide{ display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:.75rem; }
      #${PANEL_ID} .cmm-guide__list{ margin:.45rem 0 0; padding:0; list-style:none; display:grid; gap:.6rem; }
      #${PANEL_ID} .cmm-guide__list li{ margin:0; min-width:0; overflow-wrap:anywhere; }
      #${PANEL_ID} .cmm-guide__why{ display:block; margin-top:.1rem; font-size:.76rem; line-height:1.3; opacity:.78; }
      #${PANEL_ID} .cmm-guide__why .cmm-concept__title{ font-size:inherit; }
      #${PANEL_ID} .cmm-toprow{
        display:grid;
        grid-template-columns: minmax(260px, .38fr) minmax(560px, 1.62fr);
        gap:1rem;
        align-items:stretch;
      }
      #${PANEL_ID} .cmm-metrics{
        display:grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap:.75rem;
        align-items:stretch;
      }
      #${PANEL_ID} .cmm-metric{
        border-radius:14px;
        border:1px solid rgba(0,0,0,.08);
        background: color-mix(in srgb, var(--md-default-bg-color) 90%, transparent);
        padding:.9rem .88rem;
        min-width:0;
        min-height:7.15rem;
        display:flex;
        flex-direction:column;
        justify-content:center;
      }
      #${PANEL_ID} .cmm-metric__label{
        font-size:.72rem;
        opacity:.72;
        letter-spacing:0;
        line-height:1.24;
        font-weight:700;
      }
      #${PANEL_ID} .cmm-metric__value{
        margin-top:.34rem;
        font-weight:800;
        font-size:.98rem;
        line-height:1.12;
      }
      #${PANEL_ID} .cmm-metric__helper{
        margin-top:.24rem;
        font-size:.74rem;
        opacity:.72;
        line-height:1.28;
      }
      #${PANEL_ID} .cmm-actions{
        display:flex;
        gap:.65rem;
        flex-wrap:wrap;
        align-items:center;
      }
      #${PANEL_ID} .cmm-cta,
      #${PANEL_ID} .cmm-filter{
        appearance:none;
        border:1px solid rgba(0,0,0,.12);
        background: color-mix(in srgb, var(--md-default-bg-color) 90%, transparent);
        color:inherit;
        border-radius:999px;
        padding:.6rem 1rem;
        display:inline-flex;
        align-items:center;
        gap:.52rem;
        cursor:pointer;
        font-weight:700;
        line-height:1;
      }
      #${PANEL_ID} .cmm-filter{
        font-size:.84rem;
        font-weight:500;
        padding:.44rem .74rem;
      }
      #${PANEL_ID} .cmm-cta[disabled]{
        opacity:.45;
        cursor:default;
      }
      #${PANEL_ID} .cmm-filters{
        display:flex;
        gap:.55rem;
        flex-wrap:wrap;
      }
      #${PANEL_ID} .cmm-filter.is-on{
        border-color: color-mix(in srgb, var(--md-accent-fg-color, var(--md-primary-fg-color)) 58%, transparent);
        background: color-mix(in srgb, var(--md-default-bg-color) 76%, var(--md-accent-fg-color, var(--md-primary-fg-color)) 24%);
      }
      #${PANEL_ID} .cmm-lectures{
        display:grid;
        gap:.8rem;
      }
      #${PANEL_ID} .cmm-lecture{
        border-radius:16px;
        border:1px solid rgba(0,0,0,.10);
        background: color-mix(in srgb, var(--md-default-bg-color) 92%, transparent);
        overflow:hidden;
      }
      #${PANEL_ID} .cmm-lecture.is-hot{
        background: linear-gradient(135deg, rgba(226, 104, 84, .16), rgba(226, 104, 84, .06));
      }
      #${PANEL_ID} .cmm-lecture.is-mid{
        background: linear-gradient(135deg, rgba(63,81,181,.14), rgba(0,150,136,.10));
      }
      #${PANEL_ID} .cmm-lecture.is-cool{
        background: linear-gradient(135deg, rgba(0,150,136,.16), rgba(0,150,136,.05));
      }
      #${PANEL_ID} .cmm-lecture.is-cold{
        background: linear-gradient(135deg, rgba(120,140,255,.10), rgba(120,140,255,.03));
      }
      #${PANEL_ID} .cmm-lecture__btn{
        width:100%;
        border:0;
        background:transparent;
        color:inherit;
        display:grid;
        grid-template-columns: minmax(0, 1fr) auto auto;
        gap:.62rem;
        padding:.82rem .92rem;
        text-align:left;
        align-items:center;
        cursor:pointer;
      }
      #${PANEL_ID} .cmm-lecture__left{ min-width:0; }
      #${PANEL_ID} .cmm-lecture__title{
        font-weight:800;
        line-height:1.2;
        font-size:1.08rem;
      }
      #${PANEL_ID} .cmm-lecture__meta{
        margin-top:.18rem;
        opacity:.78;
        font-size:.9rem;
        line-height:1.18;
      }
      #${PANEL_ID} .cmm-lecture__stats{
        display:flex;
        gap:.32rem;
        flex-wrap:wrap;
        justify-content:flex-end;
      }
      #${PANEL_ID} .cmm-chip{
        border-radius:999px;
        border:1px solid rgba(0,0,0,.10);
        background: rgba(255,255,255,.46);
        padding:.32rem .62rem;
        font-size:.84rem;
        font-weight:700;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-chip--readiness{
        border-color: hsla(var(--cmm-h, 140), var(--cmm-s, 60%), var(--cmm-border-l, 48%), .52);
        background: hsla(var(--cmm-h, 140), var(--cmm-s, 60%), var(--cmm-bg-l, 82%), .70);
        color: hsl(var(--cmm-h, 140) 72% var(--cmm-ink-l, 26%));
      }
      #${PANEL_ID} .cmm-lecture__chev{
        width:30px;
        height:30px;
        border-radius:999px;
        border:1px solid rgba(0,0,0,.08);
        display:inline-flex;
        align-items:center;
        justify-content:center;
        background: rgba(255,255,255,.38);
        transition: transform .16s ease;
      }
      #${PANEL_ID} .cmm-lecture.is-open .cmm-lecture__chev{
        transform: rotate(180deg);
      }
      #${PANEL_ID} .cmm-lecture__body{
        padding: 0 .9rem .9rem;
        display:grid;
        gap:.42rem;
      }
      #${PANEL_ID} .cmm-lecture__body[hidden]{
        display:none !important;
      }
      #${PANEL_ID} .cmm-lecture__empty{
        padding:.2rem 0 .1rem;
        opacity:.74;
        font-size:.88rem;
      }
      #${PANEL_ID} .cmm-concept{
        display:grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        gap:.58rem;
        align-items:center;
        padding:.62rem .72rem;
        border-radius:13px;
        border:1px solid rgba(0,0,0,.08);
        background: color-mix(in srgb, var(--md-default-bg-color) 92%, transparent);
      }
      #${PANEL_ID} .cmm-dot{
        width:9px;
        height:9px;
        border-radius:999px;
        background: rgba(0,0,0,.18);
      }
      #${PANEL_ID} .cmm-dot.is-m3{ background:#c79400; }
      #${PANEL_ID} .cmm-dot.is-m2{ background:#7d8da7; }
      #${PANEL_ID} .cmm-dot.is-m1{ background:#cc7e38; }
      #${PANEL_ID} .cmm-dot.is-m0{ background:#c25757; }
      #${PANEL_ID} .cmm-dot.is-visit{ background:#4d87b2; }
      #${PANEL_ID} .cmm-dot.is-none{ background: rgba(0,0,0,.16); }
      #${PANEL_ID} .cmm-concept__title{
        min-width:0;
        font-weight:700;
        font-size:1rem;
        line-height:1.18;
        text-decoration:none;
      }
      #${PANEL_ID} .cmm-concept__title:hover{ text-decoration:underline; }
      #${PANEL_ID} .cmm-concept__meta{
        font-size:.76rem;
        opacity:.66;
        margin-top:.1rem;
        line-height:1.18;
      }
      #${PANEL_ID} .cmm-state{
        font-size:.76rem;
        font-weight:700;
        padding:.24rem .5rem;
        border-radius:999px;
        border:1px solid rgba(0,0,0,.09);
        background: rgba(255,255,255,.56);
        white-space:nowrap;
        align-self:center;
      }
      #${PANEL_ID} .cmm-state.is-m3{ color:#8a6700; }
      #${PANEL_ID} .cmm-state.is-m2{ color:#5d6e87; }
      #${PANEL_ID} .cmm-state.is-m1{ color:#9c5d21; }
      #${PANEL_ID} .cmm-state.is-m0{ color:#983d3d; }
      #${PANEL_ID} .cmm-state.is-visit{ color:#2d6f9d; }
      #${PANEL_ID} .cmm-state.is-none{ color:inherit; opacity:.75; }
      #${PANEL_ID} .cmm-loading,
      #${PANEL_ID} .cmm-error{
        padding: .95rem 1rem 1.05rem;
        opacity:.82;
      }

      #${PANEL_ID} .cmm-stage{
        display:grid;
        grid-template-columns: minmax(0, 1.5fr) minmax(300px, .95fr);
        gap: 1rem;
        align-items:start;
      }
      #${PANEL_ID} .cmm-stage__main,
      #${PANEL_ID} .cmm-sidecard{
        border-radius:18px;
        border:1px solid rgba(0,0,0,.08);
        background: color-mix(in srgb, var(--md-default-bg-color) 90%, transparent);
        box-shadow: var(--shadow-soft, 0 10px 26px rgba(0,0,0,.10));
      }
      #${PANEL_ID} .cmm-stage__main{
        padding:.9rem;
      }
      #${PANEL_ID} .cmm-stagehead{
        display:flex;
        align-items:flex-end;
        justify-content:space-between;
        gap:1rem;
        margin-bottom:.8rem;
        flex-wrap:wrap;
      }
      #${PANEL_ID} .cmm-stagehead__title{
        font-size:1.02rem;
        font-weight:800;
        line-height:1.18;
      }
      #${PANEL_ID} .cmm-stagehead__sub{
        margin-top:.18rem;
        opacity:.76;
        font-size:.86rem;
        line-height:1.24;
      }
      #${PANEL_ID} .cmm-legend{
        display:grid;
        grid-template-columns:max-content minmax(130px,1fr) max-content;
        align-items:center;
        gap:.58rem;
        width:100%;
        min-width:0;
        font-size:.76rem;
        opacity:.82;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-legend__bar{
        width:100%;
        min-width:0;
        height:10px;
        display:inline-block;
        position:relative;
        overflow:hidden;
        box-sizing:border-box;
        padding:0;
        border:0;
        border-radius:999px;
        background:transparent;
        box-shadow: inset 0 0 0 1px rgba(0,0,0,.08);
        isolation:isolate;
      }
      #${PANEL_ID} .cmm-legend__bar::before{
        content:"";
        position:absolute;
        inset:0;
        border-radius:inherit;
        background: linear-gradient(90deg, hsl(7 78% 63%) 0%, hsl(42 84% 69%) 50%, hsl(150 60% 78%) 100%);
        background-repeat:no-repeat;
        background-size:100% 100%;
        z-index:-1;
      }
      #${PANEL_ID} .cmm-heatmap{
        display:grid;
        gap:.62rem;
      }
      #${PANEL_ID} .cmm-row{
        display:grid;
        grid-template-columns: minmax(96px, 116px) minmax(0, 1fr) minmax(92px, auto);
        gap:.42rem;
        align-items:center;
        padding:.7rem .72rem;
        border-radius:16px;
        border:1px solid rgba(0,0,0,.08);
        background: rgba(255,255,255,.42);
      }
      #${PANEL_ID} .cmm-row.is-hot{ background: linear-gradient(135deg, rgba(226,104,84,.14), rgba(226,104,84,.04)); }
      #${PANEL_ID} .cmm-row.is-mid{ background: linear-gradient(135deg, rgba(255,183,77,.14), rgba(255,183,77,.04)); }
      #${PANEL_ID} .cmm-row.is-cold{ background: linear-gradient(135deg, rgba(120,140,255,.10), rgba(120,140,255,.03)); }
      #${PANEL_ID} .cmm-row.is-cool{ background: linear-gradient(135deg, rgba(0,150,136,.12), rgba(0,150,136,.04)); }
      #${PANEL_ID} .cmm-row__label{
        border:0;
        background:transparent;
        color:inherit;
        text-align:left;
        padding:0;
        cursor:pointer;
      }
      #${PANEL_ID} .cmm-row__title{
        display:block;
        font-weight:800;
        font-size:.92rem;
        line-height:1.18;
      }
      #${PANEL_ID} .cmm-row__meta{
        display:grid;
        gap:.04rem;
        margin-top:.18rem;
        opacity:.72;
        font-size:.74rem;
        line-height:1.08;
      }
      #${PANEL_ID} .cmm-row__meta-line{
        display:block;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-row__scroll-hint{font-size:.62rem;line-height:1.2;margin-top:.2rem;}
      #${PANEL_ID} .cmm-row__scroll-hint[hidden]{display:none !important;}
      #${PANEL_ID} .cmm-row__tiles{
        display:flex;
        flex-wrap:wrap;
        gap:.36rem;
        align-items:center;
        justify-content:flex-start;
        min-width:0;
      }
      #${PANEL_ID} .cmm-tile{
        width:22px;
        height:22px;
        border-radius:8px;
        border:1px solid hsla(var(--cmm-h, 140), 70%, var(--cmm-bl, 56%), .52);
        background: hsla(var(--cmm-h, 140), var(--cmm-s, 64%), var(--cmm-l, 92%), .98);
        color: hsla(var(--cmm-h, 140), 72%, 24%, .98);
        display:inline-flex;
        align-items:center;
        justify-content:center;
        padding:0;
        cursor:pointer;
        box-shadow: inset 0 0 0 1px rgba(255,255,255,.28), 0 4px 10px rgba(0,0,0,.05);
        transition: transform .14s ease, box-shadow .18s ease, border-color .18s ease;
      }
      #${PANEL_ID} .cmm-tile.is-unrated{
        border-color:color-mix(in srgb, var(--md-default-fg-color) 28%, transparent);
        background:color-mix(in srgb, var(--md-default-bg-color) 88%, var(--md-default-fg-color) 12%);
        color:var(--md-default-fg-color);
      }
      #${PANEL_ID} .cmm-tile.is-unrated.is-visit{
        border-color:color-mix(in srgb, var(--md-default-fg-color) 45%, transparent);
        background:color-mix(in srgb, var(--md-default-bg-color) 76%, var(--md-default-fg-color) 24%);
      }
      #${PANEL_ID} .cmm-tile.is-active{
        transform: translateY(-1px) scale(1.06);
        box-shadow: inset 0 0 0 1px rgba(255,255,255,.36), 0 8px 18px rgba(0,0,0,.10);
      }
      #${PANEL_ID} .cmm-tile.is-active{
        border-color: var(--md-accent-fg-color, var(--md-primary-fg-color));
        outline: 2px solid color-mix(in srgb, var(--md-accent-fg-color, var(--md-primary-fg-color)) 24%, transparent);
        outline-offset: 1px;
      }
      #${PANEL_ID} .cmm-tile__txt{
        font-size:.62rem;
        font-weight:800;
        line-height:1;
        opacity:.9;
      }
      #${PANEL_ID} .cmm-row__risk{
        display:grid;
        justify-items:end;
        gap:.16rem;
        min-width:92px;
      }
      #${PANEL_ID} .cmm-riskchip{
        min-width:40px;
        text-align:center;
        border-radius:999px;
        border:1px solid hsla(var(--cmm-h, 140), var(--cmm-s, 60%), var(--cmm-border-l, 48%), .58);
        background: hsla(var(--cmm-h, 140), var(--cmm-s, 60%), var(--cmm-bg-l, 82%), .78);
        color: hsl(var(--cmm-h, 140) 72% var(--cmm-ink-l, 26%));
        padding:.24rem .48rem;
        font-size:.78rem;
        font-weight:800;
      }
      #${PANEL_ID} .cmm-riskchip.is-unrated,
      #${PANEL_ID} .cmm-lecture__score.is-unrated{
        border-color:color-mix(in srgb, var(--md-default-fg-color) 28%, transparent);
        background:color-mix(in srgb, var(--md-default-bg-color) 84%, var(--md-default-fg-color) 16%);
        color:var(--md-default-fg-color);
      }
      #${PANEL_ID} .cmm-row__risklabel{
        font-size:.66rem;
        opacity:.72;
        text-transform:none;
        letter-spacing:.005em;
      }
      #${PANEL_ID} .cmm-stage__side{
        display:grid;
        gap:.8rem;
      }
      #${PANEL_ID} .cmm-sidecard{
        padding:.76rem .82rem;
      }
      #${PANEL_ID} .cmm-sidecard__kicker{
        font-size:.72rem;
        font-weight:800;
        opacity:.72;
        text-transform:none;
        letter-spacing:.005em;
      }
      #${PANEL_ID} .cmm-sidecard__title{
        margin-top:.22rem;
        font-size:.98rem;
        font-weight:800;
        line-height:1.18;
      }
      #${PANEL_ID} .cmm-focuscard__titlelink{
        display:block;
        color:inherit;
        text-decoration:none;
        text-underline-offset:.16em;
        max-width:100%;
      }
      #${PANEL_ID} .cmm-focuscard__lecture{
        margin-top:.32rem;
        color:var(--md-default-fg-color--light);
        font-size:.82rem;
        font-weight:750;
        line-height:1.15;
      }
      #${PANEL_ID} .cmm-sidecard__sub{
        margin-top:.2rem;
        opacity:.76;
        font-size:.82rem;
        line-height:1.24;
      }
      #${PANEL_ID} .cmm-sidecard__list,
      #${PANEL_ID} .cmm-clusters,
      #${PANEL_ID} .cmm-actionsgrid{
        display:grid;
        gap:.5rem;
        margin-top:.65rem;
      }
      #${PANEL_ID} .cmm-sidecard__empty{
        opacity:.7;
        font-size:.82rem;
        line-height:1.22;
      }
      #${PANEL_ID} .cmm-focuscard{
        min-width:0;
        min-height:0;
      }
      #${PANEL_ID} .cmm-focuscard__body{
        display:grid;
        grid-template-columns:minmax(0,1fr) auto;
        gap:.9rem;
        align-items:center;
      }
      #${PANEL_ID} .cmm-focuscard__main{
        min-width:0;
      }
      #${PANEL_ID} .cmm-focuscard__meta{
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:.65rem;
        flex-wrap:wrap;
      }
      #${PANEL_ID} .cmm-focuscard__open{
        flex:0 0 auto;
        padding:.46rem .72rem;
        font-size:.78rem;
      }
      #${PANEL_ID} .cmm-focusfacts{
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(92px,1fr));
        gap:.36rem;
        align-items:center;
        margin-top:.52rem;
        width:min(100%,620px);
        max-width:100%;
      }
      #${PANEL_ID} .cmm-focusfact{
        min-width:0;
        border:1px solid color-mix(in srgb,var(--md-default-fg-color) 10%,transparent);
        background:color-mix(in srgb,var(--md-default-bg-color) 94%,var(--md-default-fg-color) 6%);
        border-radius:12px;
        padding:.30rem .38rem;
      }
      #${PANEL_ID} .cmm-focusfact span{
        display:block;
        color:var(--md-default-fg-color--light);
        font-size:.52rem;
        font-weight:650;
        line-height:1.05;
        letter-spacing:0;
        text-transform:none;
        white-space:normal;
        overflow-wrap:break-word;
      }
      #${PANEL_ID} .cmm-focusfact strong{
        display:block;
        margin-top:.08rem;
        font-size:.68rem;
        font-weight:700;
        line-height:1.12;
        white-space:normal;
        overflow-wrap:break-word;
      }
      #${PANEL_ID} .cmm-focuscard--empty{
        justify-content:center;
      }
      #${PANEL_ID} .cmm-focushead{
        margin-top:.42rem;
        display:grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap:.6rem;
        align-items:start;
      }
      #${PANEL_ID} .cmm-scoreorb{
        width:82px;
        height:82px;
        min-width:82px;
        border-radius:999px;
        display:inline-flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
        gap:.16rem;
        box-sizing:border-box;
        padding:.42rem .36rem;
        overflow:hidden;
        border:1px solid hsla(var(--cmm-h, 140), 70%, var(--cmm-bl, 56%), .52);
        background:
          radial-gradient(circle at 30% 30%, rgba(255,255,255,.34), transparent 46%),
          linear-gradient(135deg,
            hsla(var(--cmm-h, 140), var(--cmm-s, 64%), calc(var(--cmm-l, 92%) + 2%), .98),
            hsla(var(--cmm-h, 140), calc(var(--cmm-s, 64%) + 8%), calc(var(--cmm-l, 92%) - 8%), .94)
          );
        color: hsla(var(--cmm-h, 140), 72%, 24%, .98);
        box-shadow: inset 0 0 0 1px rgba(255,255,255,.24), 0 8px 18px rgba(0,0,0,.08);
      }
      #${PANEL_ID} .cmm-scoreorb span{
        display:block;
        font-size:1.18rem;
        font-weight:900;
        line-height:.95;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-scoreorb small{
        display:block;
        max-width:100%;
        font-size:.50rem;
        font-weight:850;
        line-height:.95;
        opacity:.82;
        text-transform:none;
        letter-spacing:0;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-focusorbs{
        display:inline-flex;
        align-items:center;
        justify-content:flex-end;
        gap:.48rem;
        flex-wrap:nowrap;
        min-width:0;
      }
      #${PANEL_ID} .cmm-focusorbs-stack{
        display:flex;
        flex-direction:column;
        align-items:flex-end;
        justify-content:center;
        gap:.34rem;
        min-width:0;
      }
      #${PANEL_ID} .cmm-public-score-avgs{
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:.36rem;
        width:100%;
        max-width:190px;
      }
      #${PANEL_ID} .cmm-public-score-avg{
        min-width:0;
        text-align:center;
        color:var(--md-default-fg-color--light);
        font-size:.48rem;
        line-height:1.05;
      }
      #${PANEL_ID} .cmm-public-score-avg span,
      #${PANEL_ID} .cmm-public-score-avg strong{
        display:block;
        white-space:normal;
        overflow-wrap:break-word;
      }
      #${PANEL_ID} .cmm-public-score-avg strong{
        margin-top:.06rem;
        color:var(--md-default-fg-color);
        font-size:.56rem;
        font-weight:750;
      }
      #${PANEL_ID} .cmm-scoreorb--prereq.is-loading,
      #${PANEL_ID} .cmm-scoreorb--prereq.is-unavailable{
        --cmm-h: 220;
        --cmm-s: 12%;
        --cmm-l: 92%;
        --cmm-bl: 58%;
        color: var(--md-default-fg-color--light);
      }
      #${PANEL_ID} .cmm-focuschips,
      #${PANEL_ID} .cmm-reasons{
        display:flex;
        flex-wrap:wrap;
        gap:.42rem;
        margin-top:.62rem;
      }
      #${PANEL_ID} .cmm-reason{
        border-radius:999px;
        border:1px solid rgba(0,0,0,.08);
        background: rgba(0,0,0,.03);
        padding:.28rem .56rem;
        font-size:.74rem;
        line-height:1.1;
      }
      #${PANEL_ID} .cmm-cta--link{
        display:inline-flex;
        width:fit-content;
        margin-top:.72rem;
        text-decoration:none;
      }
      #${PANEL_ID} .cmm-minirow,
      #${PANEL_ID} .cmm-cluster,
      #${PANEL_ID} .cmm-actioncard{
        appearance:none;
        width:100%;
        border:1px solid rgba(0,0,0,.08);
        background: rgba(255,255,255,.52);
        color:inherit;
        border-radius:14px;
        padding:.6rem .66rem;
        text-align:left;
        cursor:pointer;
        transition: transform .14s ease, background .18s ease, border-color .18s ease;
      }
      #${PANEL_ID} .cmm-minirow{
        display:grid;
        grid-template-columns:auto minmax(0, 1fr) auto;
        gap:.5rem;
        align-items:center;
      }
      #${PANEL_ID} .cmm-minirow__body{
        min-width:0;
        display:grid;
        gap:.16rem;
      }
      #${PANEL_ID} .cmm-minirow__title{
        font-weight:700;
        font-size:.88rem;
        line-height:1.16;
      }
      #${PANEL_ID} .cmm-minirow__sub{
        opacity:.72;
        font-size:.74rem;
        line-height:1.14;
      }
      #${PANEL_ID} .cmm-minirow__stat{
        font-size:.78rem;
        font-weight:800;
        text-align:right;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-cluster__top{
        display:flex;
        justify-content:space-between;
        gap:.5rem;
        align-items:center;
      }
      #${PANEL_ID} .cmm-cluster__label{
        font-weight:800;
        font-size:.88rem;
      }
      #${PANEL_ID} .cmm-cluster__score{
        font-size:.78rem;
        font-weight:900;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-cluster__bar{
        display:block;
        width:100%;
        height:8px;
        border-radius:999px;
        background: rgba(0,0,0,.08);
        margin-top:.42rem;
        overflow:hidden;
      }
      #${PANEL_ID} .cmm-cluster__bar > span{
        display:block;
        height:100%;
        border-radius:inherit;
        background: hsl(var(--cmm-h, 140) var(--cmm-s, 60%) var(--cmm-fill-l, 64%));
      }
      #${PANEL_ID} .cmm-cluster__meta,
      #${PANEL_ID} .cmm-actioncard__sub{
        display:block;
        margin-top:.34rem;
        opacity:.72;
        font-size:.74rem;
        line-height:1.18;
      }
      #${PANEL_ID} .cmm-actioncard__title{
        display:block;
        font-weight:800;
        font-size:.88rem;
        line-height:1.16;
      }

      #${PANEL_ID} .cmm-vizrows,
      #${PANEL_ID} .cmm-histrows{
        display:grid;
        gap:.48rem;
        margin-top:.62rem;
      }
      #${PANEL_ID} .cmm-vizrow{
        appearance:none;
        border:1px solid rgba(0,0,0,.08);
        background: rgba(255,255,255,.48);
        color:inherit;
        border-radius:13px;
        padding:.52rem .56rem;
        display:grid;
        gap:.26rem;
        text-align:left;
        cursor:pointer;
      }
      #${PANEL_ID} .cmm-vizrow--static{
        cursor:default;
      }
      #${PANEL_ID} .cmm-vizrow__head,
      #${PANEL_ID} .cmm-vizrow__top{
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:.5rem;
        min-width:0;
      }
      #${PANEL_ID} .cmm-vizrow__award,
      #${PANEL_ID} .cmm-vizrow__label{
        min-width:0;
        font-size:.72rem;
        font-weight:900;
        letter-spacing:0;
        line-height:1.08;
        color:rgba(0,0,0,.62);
        text-transform:none;
      }
      #${PANEL_ID} .cmm-vizrow__lecture{
        display:block;
        font-size:.86rem;
        font-weight:900;
        line-height:1.05;
      }
      #${PANEL_ID} .cmm-vizrow__score{
        border-radius:999px;
        border:1px solid hsla(var(--cmm-h, 140), var(--cmm-s, 60%), var(--cmm-border-l, 48%), .52);
        background: hsla(var(--cmm-h, 140), var(--cmm-s, 60%), var(--cmm-bg-l, 82%), .72);
        color: hsl(var(--cmm-h, 140) 72% var(--cmm-ink-l, 26%));
        padding:.16rem .42rem;
        font-size:.70rem;
        font-weight:900;
        line-height:1;
        white-space:nowrap;
      }
      /* Green means high readiness; empty or unrated scores stay grey (QA-065). */
      #${PANEL_ID} .cmm-vizrow__score--neutral{
        border-color:color-mix(in srgb, currentColor 22%, transparent);
        background:color-mix(in srgb, currentColor 8%, transparent);
        color:inherit;
        opacity:.78;
      }
      #${PANEL_ID} .cmm-vizrow__meta{
        font-size:.68rem;
        opacity:.72;
        line-height:1.13;
      }
      #${PANEL_ID} .cmm-vizbar,
      #${PANEL_ID} .cmm-histbar{
        display:block;
        height:8px;
        border-radius:999px;
        background: rgba(0,0,0,.08);
        overflow:hidden;
      }
      #${PANEL_ID} .cmm-vizbar__fill,
      #${PANEL_ID} .cmm-histbar__fill{
        display:block;
        height:100%;
        min-width:2px;
        border-radius:inherit;
        background: hsl(var(--cmm-h, 140) var(--cmm-s, 60%) var(--cmm-fill-l, 64%));
      }
      #${PANEL_ID} .cmm-histrow{
        display:grid;
        grid-template-columns: 92px minmax(0, 1fr) 24px 34px;
        gap:.38rem;
        align-items:center;
      }
      #${PANEL_ID} .cmm-histrow__label,
      #${PANEL_ID} .cmm-histrow__count,
      #${PANEL_ID} .cmm-histrow__share{
        font-size:.70rem;
        line-height:1;
      }
      #${PANEL_ID} .cmm-histrow__label{ font-weight:800; opacity:.82; }
      #${PANEL_ID} .cmm-histrow__count{ font-weight:900; text-align:right; }
      #${PANEL_ID} .cmm-histrow__share{ opacity:.62; text-align:right; }
      #${PANEL_ID} .cmm-trend-summary{
        margin-top:.62rem;
        display:flex;
        align-items:baseline;
        justify-content:space-between;
        gap:.5rem;
        padding:.48rem .56rem;
        border-radius:13px;
        border:1px solid rgba(0,0,0,.08);
        background: rgba(255,255,255,.48);
      }
      #${PANEL_ID} .cmm-trend-summary__value{
        font-weight:900;
        font-size:.88rem;
        line-height:1.05;
      }
      #${PANEL_ID} .cmm-trend-summary__label{
        opacity:.66;
        font-size:.68rem;
        line-height:1;
        text-align:right;
      }
      #${PANEL_ID} .cmm-timeline{
        margin-top:.58rem;
        display:grid;
        grid-template-columns: repeat(auto-fit, minmax(34px, 1fr));
        gap:.32rem;
        align-items:end;
      }
      #${PANEL_ID} .cmm-timeline__item{
        min-width:0;
        display:grid;
        gap:.22rem;
      }
      #${PANEL_ID} .cmm-timeline__bar{
        height:46px;
        border-radius:999px;
        background: rgba(0,0,0,.08);
        overflow:hidden;
        display:flex;
        align-items:flex-end;
      }
      #${PANEL_ID} .cmm-timeline__bar > span{
        display:block;
        width:100%;
        min-height:3px;
        border-radius:inherit;
        background: hsl(var(--cmm-h, 140) var(--cmm-s, 60%) var(--cmm-fill-l, 64%));
      }
      #${PANEL_ID} .cmm-timeline__date{
        text-align:center;
        font-size:.58rem;
        opacity:.62;
        line-height:1;
      }
      #${PANEL_ID} .cmm-change-list{
        display:grid;
        gap:.36rem;
        margin-top:.58rem;
      }
      #${PANEL_ID} .cmm-change-list--compact{
        margin-top:.52rem;
      }
      #${PANEL_ID} .cmm-change-row{
        appearance:none;
        border:1px solid rgba(0,0,0,.08);
        background: rgba(255,255,255,.42);
        color:inherit;
        border-radius:12px;
        padding:.46rem .54rem;
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:.5rem;
        text-align:left;
        cursor:pointer;
      }
      #${PANEL_ID} .cmm-change-row--is-positive{
        border-color: color-mix(in srgb, hsl(138 58% 42%) 22%, rgba(0,0,0,.08));
        background: color-mix(in srgb, var(--md-default-bg-color) 91%, hsl(138 58% 48%) 9%);
      }
      #${PANEL_ID} .cmm-change-row--is-negative{
        border-color: color-mix(in srgb, hsl(7 72% 48%) 24%, rgba(0,0,0,.08));
        background: color-mix(in srgb, var(--md-default-bg-color) 91%, hsl(7 72% 58%) 9%);
      }
      #${PANEL_ID} .cmm-change-row--is-neutral{
        border-color: color-mix(in srgb, hsl(220 16% 48%) 20%, rgba(0,0,0,.08));
        background: color-mix(in srgb, var(--md-default-bg-color) 91%, hsl(220 16% 60%) 9%);
      }
      #${PANEL_ID} .cmm-change-row__label{
        font-size:.74rem;
        font-weight:800;
        line-height:1.1;
        flex:0 0 auto;
        min-width:max-content;
      }
      #${PANEL_ID} .cmm-change-row__right{
        display:inline-flex;
        align-items:baseline;
        justify-content:flex-end;
        gap:.42rem;
        white-space:nowrap;
        min-width:0;
        flex:1 1 auto;
      }
      #${PANEL_ID} .cmm-change-row__date,
      #${PANEL_ID} .cmm-change-row__delta{
        display:none;
      }
      #${PANEL_ID} .cmm-change-row__beforeafter{
        min-width:0;
        max-width:100%;
        overflow-wrap:break-word;
        white-space:normal;
        font-size:.62rem;
        line-height:1.08;
        font-weight:760;
        letter-spacing:-.01em;
        color:var(--md-default-fg-color--light);
        opacity:.92;
      }
      #${PANEL_ID} .cmm-change-row__beforeafter > span{
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-change-ba__was,
      #${PANEL_ID} .cmm-change-ba__dot,
      #${PANEL_ID} .cmm-change-ba__date{
        color:var(--md-default-fg-color--light);
        opacity:.82;
      }
      #${PANEL_ID} .cmm-change-ba__before{
        color:color-mix(in srgb, var(--md-default-fg-color) 74%, transparent);
        opacity:.92;
      }
      #${PANEL_ID} .cmm-change-ba__arrow{
        display:inline-block;
        margin:0 .03rem;
        font-size:.92em;
        line-height:1;
        transform:translateY(-.02rem);
        color:color-mix(in srgb, var(--md-default-fg-color) 56%, transparent);
        opacity:.86;
      }
      #${PANEL_ID} .cmm-change-ba__arrow.is-positive,
      #${PANEL_ID} .cmm-change-ba__after.is-positive{
        color:hsl(138 58% 34%);
        opacity:1;
      }
      #${PANEL_ID} .cmm-change-ba__arrow.is-negative,
      #${PANEL_ID} .cmm-change-ba__after.is-negative{
        color:hsl(7 72% 45%);
        opacity:1;
      }
      #${PANEL_ID} .cmm-change-ba__arrow.is-neutral,
      #${PANEL_ID} .cmm-change-ba__after.is-neutral{
        color:hsl(220 16% 38%);
        opacity:1;
      }

      html[data-md-color-scheme="default"] .cmm-h1-entry,
      body[data-md-color-scheme="default"] .cmm-h1-entry{
        --cmm-entry-text-color: #111827 !important;
        color: #111827 !important;
      }
      html[data-md-color-scheme="default"] .cmm-h1-entry__icon,
      html[data-md-color-scheme="default"] .cmm-h1-entry__label,
      html[data-md-color-scheme="default"] .cmm-h1-entry__icon svg,
      body[data-md-color-scheme="default"] .cmm-h1-entry__icon,
      body[data-md-color-scheme="default"] .cmm-h1-entry__label,
      body[data-md-color-scheme="default"] .cmm-h1-entry__icon svg{
        color: #111827 !important;
      }
      html[data-md-color-scheme="default"] .cmm-h1-entry__icon svg *,
      body[data-md-color-scheme="default"] .cmm-h1-entry__icon svg *{
        color: #111827 !important;
        stroke: currentColor !important;
        opacity: 1 !important;
      }

      html[data-md-color-scheme="slate"] .cmm-h1-entry,
      body[data-md-color-scheme="slate"] .cmm-h1-entry{
        --cmm-entry-text-color: rgba(255,255,255,.96) !important;
        background: linear-gradient(135deg, rgba(99,102,241,.24), rgba(129,140,248,.14));
        color: rgba(255,255,255,.96) !important;
        border-color: rgba(129,140,248,.42);
        box-shadow: 0 12px 34px rgba(0,0,0,.28);
      }
      html[data-md-color-scheme="slate"] .cmm-h1-entry,
      html[data-md-color-scheme="slate"] .cmm-h1-entry__icon,
      html[data-md-color-scheme="slate"] .cmm-h1-entry__label,
      html[data-md-color-scheme="slate"] .cmm-h1-entry__icon svg,
      body[data-md-color-scheme="slate"] .cmm-h1-entry,
      body[data-md-color-scheme="slate"] .cmm-h1-entry__icon,
      body[data-md-color-scheme="slate"] .cmm-h1-entry__label,
      body[data-md-color-scheme="slate"] .cmm-h1-entry__icon svg{
        color: rgba(255,255,255,.96) !important;
      }
      html[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg,
      body[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg{
        color: currentColor !important;
        fill: none !important;
        stroke: none !important;
        filter: none !important;
      }
      html[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg *,
      body[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg *{
        color: #fff !important;
        filter: none !important;
        opacity: 1 !important;
      }
      html[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg [stroke],
      body[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg [stroke]{
        stroke: currentColor !important;
      }
      html[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg [fill="none"],
      body[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg [fill="none"]{
        fill: none !important;
      }
      html[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg [fill]:not([fill="none"]),
      body[data-md-color-scheme="slate"] article.md-content__inner h1.cmm-h1-row .cmm-h1-entry svg [fill]:not([fill="none"]){
        fill: none !important;
      }
      html[data-md-color-scheme="slate"] .cmm-modal__close,
      body[data-md-color-scheme="slate"] .cmm-modal__close{
        border-color: rgba(255,255,255,.10);
      }
      html[data-md-color-scheme="default"] #${PANEL_ID},
      body[data-md-color-scheme="default"] #${PANEL_ID}{
        --cmm-panel-bg: var(--mk-surface-material, #f2f3f5);
        background: var(--mk-surface-material, #f2f3f5) !important;
      }
      html[data-md-color-scheme="slate"] #${PANEL_ID},
      body[data-md-color-scheme="slate"] #${PANEL_ID}{
        --cmm-panel-bg: var(--mk-surface-material, #242832);
        background: var(--mk-surface-material, #242832) !important;
        border-color: rgba(255,255,255,.10);
      }
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-head,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-head{
        border-bottom-color: rgba(255,255,255,.10);
      }
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-metric,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-lecture,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-concept,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-chip,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-cta,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-filter,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-state,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-lecture__chev,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-metric,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-lecture,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-concept,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-chip,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-cta,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-filter,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-state,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-lecture__chev,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-stage__main,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-sidecard,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-row,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-minirow,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-cluster,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-actioncard,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-vizrow,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-reason,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-scoreorb{
        border-color: rgba(255,255,255,.10);
      }
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-stage__main,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-sidecard,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-row,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-minirow,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-cluster,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-actioncard,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-vizrow,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-stage__main,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-sidecard,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-row,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-minirow,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-cluster,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-actioncard,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-vizrow{
        background: color-mix(in srgb, var(--md-default-bg-color) 82%, var(--md-primary-fg-color) 18%);
      }
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-vizrow__award,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-vizrow__award,
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-vizrow__label,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-vizrow__label{
        color:rgba(255,255,255,.68);
      }
      @media (max-width: 1100px){
        #${PANEL_ID} .cmm-toprow{
          grid-template-columns:1fr;
        }
        #${PANEL_ID} .cmm-metrics{
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 720px){
        .cmm-h1-row{
          align-items:flex-start;
          gap:10px;
        }
        .cmm-h1-entry{
          height: var(--cmm-entry-height, 48px);
          min-height: var(--cmm-entry-height, 48px);
          padding:var(--cmm-entry-padding, 0 .92rem 0 .86rem);
          border-radius:var(--cmm-entry-radius, 14px);
          font-size:var(--cmm-entry-font-size, inherit);
          gap:var(--cmm-entry-gap, .42rem);
        }
        .cmm-modal{
          padding:10px;
        }
        .cmm-modal__dialog{
          width:min(980px, calc(100vw - 12px));
          max-height:calc(100vh - 12px);
          border-radius:18px;
        }
        .cmm-modal__close{
          top:10px;
          right:10px;
          width:34px;
          height:34px;
        }
        #${PANEL_ID}{
          border-radius:18px;
        }
        #${PANEL_ID} .cmm-body,
        #${PANEL_ID} .cmm-head{
          padding: .9rem;
        }
        #${PANEL_ID} .cmm-head{
          padding-right: 3.2rem;
        }
        #${PANEL_ID} .cmm-head__row{
          grid-template-columns:1fr;
          gap:.65rem;
        }
        #${PANEL_ID} .cmm-headreadiness--orb{
          width:80px;
          height:80px;
        }
        #${PANEL_ID} .cmm-metrics{
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        #${PANEL_ID} .cmm-focuscard__body{
          grid-template-columns:minmax(0,1fr) auto;
          align-items:start;
        }
        #${PANEL_ID} .cmm-focusfacts{
          grid-template-columns:repeat(3,minmax(0,1fr));
          width:100%;
        }
        #${PANEL_ID} .cmm-actions,
        #${PANEL_ID} .cmm-filters{
          gap:.45rem;
        }
        #${PANEL_ID} .cmm-cta,
        #${PANEL_ID} .cmm-filter{
          padding:.54rem .82rem;
        }
        #${PANEL_ID} .cmm-filter{
          font-size:.82rem;
          font-weight:500;
          padding:.42rem .68rem;
        }
        #${PANEL_ID} .cmm-lecture__btn{
          grid-template-columns: minmax(0, 1fr) auto;
        }
        #${PANEL_ID} .cmm-lecture__stats{
          grid-column: 1 / -1;
          justify-content:flex-start;
        }
        #${PANEL_ID} .cmm-concept{
          grid-template-columns: auto minmax(0, 1fr) auto;
          gap:.5rem;
          padding:.56rem .64rem;
        }
        #${PANEL_ID} .cmm-state{
          font-size:.72rem;
          padding:.22rem .46rem;
        }

        #${PANEL_ID} .cmm-stage{
          grid-template-columns: 1fr;
        }
        #${PANEL_ID} .cmm-stage__main,
        #${PANEL_ID} .cmm-sidecard{
          border-radius:16px;
        }
        #${PANEL_ID} .cmm-row{
          grid-template-columns: 1fr;
          gap:.5rem;
        }
        #${PANEL_ID} .cmm-row__risk{
          justify-items:start;
          grid-auto-flow:column;
          align-items:center;
          gap:.42rem;
        }
        #${PANEL_ID} .cmm-row__tiles{
          gap:.3rem;
        }
        #${PANEL_ID} .cmm-tile{
          width:20px;
          height:20px;
          border-radius:7px;
        }
        #${PANEL_ID} .cmm-focushead{
          grid-template-columns: 1fr auto;
        }
        #${PANEL_ID} .cmm-scoreorb{
          width:76px;
          height:76px;
          min-width:76px;
        }
        #${PANEL_ID} .cmm-scoreorb span{ font-size:1.06rem; }
        #${PANEL_ID} .cmm-scoreorb small{ font-size:.48rem; }

      }

      @media (max-width: 900px), (pointer: coarse){
        .cmm-modal{
          display:block;
          top:0 !important;
          bottom:auto !important;
          height:var(--cmm-vh, 100dvh) !important;
          padding:0 !important;
          align-items:stretch !important;
          justify-content:stretch !important;
          overflow:hidden !important;
          background:transparent !important;
        }
        .cmm-modal[hidden]{ display:none !important; }
        .cmm-modal__backdrop{
          position:absolute;
          inset:0;
          background:rgba(12,16,24,.42);
          -webkit-backdrop-filter:blur(10px) saturate(1.04);
          backdrop-filter:blur(10px) saturate(1.04);
          pointer-events:auto;
        }
        .cmm-modal__dialog{
          position:absolute !important;
          top:var(--cmm-mobile-top-pad, 96px) !important;
          left:18px !important;
          right:18px !important;
          bottom:var(--cmm-mobile-bottom-pad, env(safe-area-inset-bottom, 0px)) !important;
          width:auto !important;
          max-width:none !important;
          height:auto !important;
          max-height:none !important;
          margin:0 !important;
          overflow:auto !important;
          -webkit-overflow-scrolling:touch;
          overscroll-behavior:contain;
          border-radius:18px !important;
        }
        #${PANEL_ID}{
          min-height:100%;
          border-radius:18px !important;
          background:var(--cmm-panel-bg, #f2f3f5) !important;
        }
        [data-md-color-scheme="default"] #${PANEL_ID},
        body[data-md-color-scheme="default"] #${PANEL_ID}{
          --cmm-panel-bg:var(--mk-surface-material, #f2f3f5);
          background:var(--mk-surface-material, #f2f3f5) !important;
        }
        [data-md-color-scheme="slate"] #${PANEL_ID},
        body[data-md-color-scheme="slate"] #${PANEL_ID}{
          --cmm-panel-bg:var(--mk-surface-material, #242832);
          background:var(--mk-surface-material, #242832) !important;
        }
      }

      @media (max-width: 520px), (pointer: coarse){
        .cmm-modal__dialog{
          left:12px !important;
          right:12px !important;
        }
      }

      #${PANEL_ID} .cmm-headreadiness-wrap{
        position:relative;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        min-width:0;
      }
      #${PANEL_ID} button.cmm-headreadiness{
        appearance:none;
        -webkit-appearance:none;
        cursor:pointer;
        font:inherit;
      }
      #${PANEL_ID} .cmm-readiness-help{
        position:absolute;
        left:0;
        top:calc(100% + 8px);
        z-index:8;
        width:min(280px, calc(100vw - 48px));
        padding:.72rem .82rem;
        border-radius:14px;
        border:1px solid rgba(0,0,0,.12);
        background:var(--md-default-bg-color,#fff);
        color:var(--md-default-fg-color,#1f2328);
        box-shadow:0 16px 38px rgba(0,0,0,.18);
        font-size:.78rem;
        line-height:1.35;
      }
      #${PANEL_ID} .cmm-readiness-help[hidden]{ display:none !important; }
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-readiness-help,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-readiness-help{
        border-color:rgba(255,255,255,.14);
        background:color-mix(in srgb,var(--md-default-bg-color) 90%,var(--md-primary-fg-color) 10%);
      }

      @media (max-width: 720px){
        #${PANEL_ID},
        #${PANEL_ID} *{
          box-sizing:border-box;
        }
        #${PANEL_ID} .cmm-sub,
        #${PANEL_ID} .cmm-stagehead__sub{
          display:none !important;
        }
        #${PANEL_ID} .cmm-body{
          padding:.72rem !important;
          gap:.72rem !important;
          overflow:hidden;
        }
        #${PANEL_ID} .cmm-head{
          padding:.78rem 3rem .72rem .78rem !important;
        }
        #${PANEL_ID} .cmm-head__row{
          grid-template-columns:72px minmax(0,1fr) !important;
          gap:.6rem !important;
          align-items:center !important;
        }
        #${PANEL_ID} .cmm-headreadiness--orb{
          width:66px !important;
          height:66px !important;
          min-width:66px !important;
          padding:.35rem !important;
        }
        #${PANEL_ID} .cmm-headreadiness strong{
          font-size:1rem !important;
        }
        #${PANEL_ID} .cmm-headreadiness span{
          font-size:.43rem !important;
        }
        #${PANEL_ID} .cmm-headreadiness.is-unrated strong{
          font-size:.70rem !important;
        }
        #${PANEL_ID} .cmm-title{
          font-size:1.05rem !important;
          line-height:1.12 !important;
        }
        #${PANEL_ID} .cmm-toprow,
        #${PANEL_ID} .cmm-stage{
          grid-template-columns:minmax(0,1fr) !important;
          width:100% !important;
          max-width:100% !important;
          overflow:hidden;
        }
        #${PANEL_ID} .cmm-metrics{
          grid-template-columns:repeat(2,minmax(0,1fr)) !important;
          gap:.55rem !important;
          min-width:0 !important;
          width:100% !important;
        }
        #${PANEL_ID} .cmm-metric{
          min-width:0 !important;
          min-height:5.55rem !important;
          padding:.68rem .58rem !important;
          border-radius:13px !important;
        }
        #${PANEL_ID} .cmm-metric__label{
          font-size:.64rem !important;
          line-height:1.16 !important;
        }
        #${PANEL_ID} .cmm-metric__value{
          font-size:.88rem !important;
          line-height:1.06 !important;
        }
        #${PANEL_ID} .cmm-metric__helper{
          font-size:.64rem !important;
          line-height:1.16 !important;
        }
        #${PANEL_ID} .cmm-focuscard,
        #${PANEL_ID} .cmm-sidecard,
        #${PANEL_ID} .cmm-stage__main,
        #${PANEL_ID} .cmm-row,
        #${PANEL_ID} .cmm-minirow,
        #${PANEL_ID} .cmm-vizrow{
          min-width:0 !important;
          max-width:100% !important;
          overflow:hidden;
        }
        #${PANEL_ID} .cmm-focuscard__body{
          grid-template-columns:minmax(0,1fr) 62px !important;
          gap:.55rem !important;
          align-items:start !important;
        }
        #${PANEL_ID} .cmm-sidecard__kicker{
          font-size:.68rem !important;
          line-height:1.1 !important;
        }
        #${PANEL_ID} .cmm-sidecard__title,
        #${PANEL_ID} .cmm-focuscard__titlelink{
          font-size:.94rem !important;
          line-height:1.12 !important;
          overflow-wrap:break-word;
        }
        #${PANEL_ID} .cmm-focusfacts{
          grid-template-columns:repeat(3,minmax(0,1fr)) !important;
          gap:.34rem !important;
          width:100% !important;
          min-width:0 !important;
        }
        #${PANEL_ID} .cmm-focusfact{
          min-width:0 !important;
          border-radius:11px !important;
          padding:.34rem .38rem !important;
        }
        #${PANEL_ID} .cmm-focusfact span{
          font-size:.54rem !important;
          line-height:1.05 !important;
          white-space:normal;
          overflow-wrap:break-word;
        }
        #${PANEL_ID} .cmm-focusfact strong{
          font-size:.68rem !important;
          line-height:1.08 !important;
          white-space:normal;
          overflow-wrap:break-word;
        }
        #${PANEL_ID} .cmm-focusorbs{
          display:flex !important;
          flex-direction:column !important;
          align-items:flex-end !important;
          gap:.32rem !important;
        }
        #${PANEL_ID} .cmm-scoreorb{
          width:62px !important;
          height:62px !important;
          min-width:62px !important;
        }
        #${PANEL_ID} .cmm-scoreorb span{
          font-size:.86rem !important;
          line-height:.95 !important;
        }
        #${PANEL_ID} .cmm-scoreorb small{
          font-size:.40rem !important;
        }
        #${PANEL_ID} .cmm-lecture__btn{
          grid-template-columns:minmax(0,1fr) 30px !important;
          gap:.42rem !important;
          padding:.58rem .64rem !important;
          align-items:center !important;
        }
        #${PANEL_ID} .cmm-lecture__left{
          grid-column:1 / 2 !important;
          grid-row:1 !important;
          min-width:0 !important;
        }
        #${PANEL_ID} .cmm-lecture__chev{
          grid-column:2 / 3 !important;
          grid-row:1 !important;
          justify-self:end !important;
          align-self:center !important;
          width:28px !important;
          height:28px !important;
          min-width:28px !important;
        }
        #${PANEL_ID} .cmm-lecture__stats{
          grid-column:1 / -1 !important;
          grid-row:2 !important;
          justify-content:flex-start !important;
          gap:.24rem !important;
          flex-wrap:wrap !important;
        }
        #${PANEL_ID} .cmm-lecture__title{
          font-size:.96rem !important;
          line-height:1.12 !important;
        }
        #${PANEL_ID} .cmm-lecture__meta{
          font-size:.66rem !important;
          line-height:1.1 !important;
          white-space:normal;
          overflow-wrap:break-word;
        }
        #${PANEL_ID} .cmm-chip{
          font-size:.61rem !important;
          line-height:1 !important;
          padding:.19rem .36rem !important;
          border-radius:999px !important;
        }
        #${PANEL_ID} .cmm-row__tiles{
          min-width:0 !important;
          max-width:100% !important;
        }
      }


      /* v10 mobile diagnostics: full-screen panel, safe-area transparent, no horizontal spill. */
      @media (max-width: 900px), (pointer: coarse){
        .cmm-modal{
          position:fixed !important;
          inset:0 !important;
          width:100vw !important;
          height:var(--cmm-vh, 100dvh) !important;
          padding:0 !important;
          margin:0 !important;
          display:block !important;
          overflow:hidden !important;
          background:transparent !important;
          touch-action:none !important;
        }
        .cmm-modal__backdrop{
          position:absolute !important;
          inset:0 !important;
          background:rgba(12,16,24,.42) !important;
          -webkit-backdrop-filter:blur(10px) saturate(1.04) !important;
          backdrop-filter:blur(10px) saturate(1.04) !important;
        }
        .cmm-modal__dialog{
          position:absolute !important;
          top:var(--cmm-mobile-top-pad, env(safe-area-inset-top, 0px)) !important;
          left:0 !important;
          right:0 !important;
          bottom:var(--cmm-mobile-bottom-pad, env(safe-area-inset-bottom, 0px)) !important;
          width:100vw !important;
          max-width:none !important;
          height:auto !important;
          max-height:none !important;
          margin:0 !important;
          padding:0 !important;
          border-radius:0 !important;
          overflow:auto !important;
          -webkit-overflow-scrolling:touch !important;
          overscroll-behavior:contain !important;
          box-shadow:none !important;
          touch-action:pan-y !important;
        }
        .cmm-modal__close{
          top:10px !important;
          right:12px !important;
          width:36px !important;
          height:36px !important;
          z-index:20 !important;
        }
        #${PANEL_ID}{
          width:100% !important;
          max-width:100% !important;
          min-height:100% !important;
          border-radius:0 !important;
          border-left:0 !important;
          border-right:0 !important;
          box-shadow:none !important;
          overflow:hidden !important;
        }
        #${PANEL_ID} .cmm-head,
        #${PANEL_ID} .cmm-body{
          width:100% !important;
          max-width:100% !important;
          overflow:hidden !important;
        }
      }

      @media (max-width: 720px){
        #${PANEL_ID} .cmm-head{
          padding:.76rem 3.25rem .74rem .78rem !important;
        }
        #${PANEL_ID} .cmm-head__row{
          grid-template-columns:68px minmax(0,1fr) !important;
        }
        #${PANEL_ID} .cmm-headreadiness--orb{
          width:62px !important;
          height:62px !important;
          min-width:62px !important;
        }
        #${PANEL_ID} .cmm-title{
          font-size:1.08rem !important;
          line-height:1.1 !important;
        }
        #${PANEL_ID} .cmm-legend{
          width:100% !important;
          max-width:100% !important;
          min-width:0 !important;
          display:grid !important;
          grid-template-columns:max-content minmax(84px,1fr) max-content !important;
          gap:.36rem !important;
          justify-content:stretch !important;
          align-items:center !important;
          font-size:.62rem !important;
          line-height:1.22 !important;
          white-space:nowrap !important;
          overflow:visible !important;
          padding-bottom:2px !important;
        }
        #${PANEL_ID} .cmm-legend__label{
          display:block !important;
          line-height:1.22 !important;
          padding-bottom:1px !important;
        }
        #${PANEL_ID} .cmm-legend__bar{
          width:100% !important;
          min-width:0 !important;
          height:8px !important;
        }
        #${PANEL_ID} .cmm-stagehead{
          align-items:flex-start !important;
          gap:.48rem !important;
        }
        #${PANEL_ID} .cmm-focuscard{
          position:relative !important;
        }
        #${PANEL_ID} .cmm-focuscard__body{
          display:block !important;
          width:100% !important;
          min-width:0 !important;
        }
        #${PANEL_ID} .cmm-focuscard__main{
          width:100% !important;
          max-width:100% !important;
          min-width:0 !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-sidecard__sub{
          max-width:none !important;
          width:100% !important;
          font-size:.78rem !important;
          line-height:1.22 !important;
        }
        #${PANEL_ID} .cmm-focusfacts{
          grid-template-columns:repeat(3,minmax(0,1fr)) !important;
          gap:.36rem !important;
          width:100% !important;
          max-width:100% !important;
          margin-top:.56rem !important;
        }
        #${PANEL_ID} .cmm-focusfact{
          padding:.34rem .4rem !important;
        }
        #${PANEL_ID} .cmm-focusfact span{
          font-size:.53rem !important;
          line-height:1.05 !important;
        }
        #${PANEL_ID} .cmm-focusfact strong{
          font-size:.68rem !important;
          line-height:1.08 !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-focusorbs{
          display:flex !important;
          flex-direction:row !important;
          align-items:center !important;
          justify-content:flex-start !important;
          gap:.42rem !important;
          flex-wrap:wrap !important;
          margin-top:.54rem !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-focusorbs-stack{
          align-items:flex-start !important;
          width:100% !important;
          margin-top:.54rem !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-focusorbs-stack .cmm-focusorbs{
          margin-top:0 !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-public-score-avgs{
          max-width:none !important;
          width:100% !important;
          grid-template-columns:repeat(2,minmax(0,1fr)) !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-public-score-avg{
          text-align:left !important;
          font-size:.52rem !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-public-score-avg strong{
          font-size:.62rem !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-scoreorb{
          position:static !important;
          width:max-content !important;
          min-width:0 !important;
          height:auto !important;
          min-height:0 !important;
          display:inline-flex !important;
          flex-direction:row !important;
          align-items:center !important;
          justify-content:center !important;
          gap:.25rem !important;
          border-radius:999px !important;
          padding:.36rem .58rem !important;
          margin-top:0 !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-scoreorb span{
          font-size:.78rem !important;
          line-height:1 !important;
        }
        #${PANEL_ID} .cmm-focuscard .cmm-scoreorb small{
          font-size:.44rem !important;
          line-height:1 !important;
        }
        #${PANEL_ID} .cmm-lecture__btn{
          grid-template-columns:minmax(0,1fr) 28px !important;
          gap:.38rem !important;
          padding:.54rem .56rem !important;
        }
        #${PANEL_ID} .cmm-lecture__stats{
          display:flex !important;
          flex-wrap:nowrap !important;
          overflow:hidden !important;
          gap:.24rem !important;
        }
        #${PANEL_ID} .cmm-lecture__stats .cmm-chip{
          flex:0 1 auto !important;
          min-width:0 !important;
          max-width:33.33% !important;
          white-space:normal !important;
          overflow-wrap:break-word !important;
          font-size:.56rem !important;
          padding:.20rem .32rem !important;
        }
        #${PANEL_ID} .cmm-row__risk{
          display:flex !important;
          align-items:center !important;
          gap:.38rem !important;
          min-width:0 !important;
          max-width:100% !important;
        }
        #${PANEL_ID} .cmm-row__risk .cmm-riskchip{
          flex:0 0 auto !important;
        }
        #${PANEL_ID} .cmm-row__risklabel{
          min-width:0 !important;
          overflow-wrap:break-word !important;
        }
      }


      /* v28/v29 mobile diagnostics row/legend balance:
         Keep Lecture label, concept tiles, and readiness chip on one row.
         The tile strip is a two-row horizontal grid, so long lectures need much less dragging.
         v29 tightens the mobile label-to-tile gap slightly so the overflow strip visibly reveals more of the next tile.
         v30 also tightens the desktop label-to-tile spacing while keeping all tiles visible via wrapping.
         The legend uses the available row width: labels keep their natural width and the bar receives the remaining space. */
      @media (max-width: 720px), (pointer: coarse){
        #${PANEL_ID} .cmm-legend{
          width:100% !important;
          max-width:100% !important;
          min-width:0 !important;
          display:grid !important;
          grid-template-columns:max-content minmax(0, 1fr) max-content !important;
          justify-content:stretch !important;
          align-items:center !important;
          gap:.42rem !important;
          font-size:clamp(.52rem, 2.35vw, .64rem) !important;
          line-height:1.14 !important;
          white-space:nowrap !important;
          overflow:visible !important;
          opacity:.84 !important;
        }
        #${PANEL_ID} .cmm-legend__label{
          display:block !important;
          min-width:max-content !important;
          max-width:none !important;
          overflow:visible !important;
          text-overflow:clip !important;
          white-space:nowrap !important;
          line-height:1.14 !important;
          padding:0 !important;
        }
        #${PANEL_ID} .cmm-legend__bar{
          width:100% !important;
          min-width:0 !important;
          max-width:none !important;
          height:7px !important;
          flex:1 1 auto !important;
          justify-self:stretch !important;
        }
        #${PANEL_ID} .cmm-stagehead{
          align-items:flex-start !important;
          gap:.42rem !important;
          overflow:visible !important;
        }
        #${PANEL_ID} .cmm-stage__main{
          overflow:hidden !important;
        }
        #${PANEL_ID} .cmm-row{
          display:grid !important;
          grid-template-columns:minmax(72px, 84px) minmax(0, 1fr) auto !important;
          column-gap:.30rem !important;
          row-gap:.42rem !important;
          align-items:center !important;
          padding:.62rem .52rem !important;
          overflow:hidden !important;
        }
        #${PANEL_ID} .cmm-row__label{
          min-width:0 !important;
          align-self:center !important;
        }
        #${PANEL_ID} .cmm-row__title{
          font-size:.82rem !important;
          line-height:1.1 !important;
          white-space:normal !important;
          overflow-wrap:break-word !important;
        }
        #${PANEL_ID} .cmm-row__meta{
          display:grid !important;
          gap:.02rem !important;
          margin-top:.12rem !important;
          font-size:.66rem !important;
          line-height:1.03 !important;
        }
        #${PANEL_ID} .cmm-row__meta-line{
          display:block !important;
          white-space:normal !important;
          overflow-wrap:break-word !important;
        }
        #${PANEL_ID} .cmm-row__tiles{
          grid-column:2 !important;
          min-width:0 !important;
          max-width:100% !important;
          display:grid !important;
          grid-template-rows:repeat(2, 44px) !important;
          grid-auto-flow:column !important;
          grid-auto-columns:44px !important;
          justify-content:flex-start !important;
          align-content:center !important;
          align-items:center !important;
          gap:.20rem .22rem !important;
          overflow-x:auto !important;
          overflow-y:hidden !important;
          -webkit-overflow-scrolling:touch !important;
          overscroll-behavior-x:contain !important;
          scrollbar-width:thin !important;
          padding:2px 1px 3px !important;
        }
        #${PANEL_ID} .cmm-row__tiles::-webkit-scrollbar{
          display:block !important;
          height:6px;
        }
        #${PANEL_ID} .cmm-row__tiles::-webkit-scrollbar-thumb{background:var(--md-default-fg-color--light, #777);border-radius:4px;}
        #${PANEL_ID} .cmm-tile{
          width:44px !important;
          height:44px !important;
          min-width:44px !important;
          min-height:44px !important;
          flex:0 0 44px !important;
          border-radius:7px !important;
        }
        #${PANEL_ID} .cmm-tile__txt{
          font-size:.68rem !important;
        }
        #${PANEL_ID} .cmm-row__risk{
          grid-column:3 !important;
          min-width:0 !important;
          display:flex !important;
          align-items:center !important;
          justify-content:center !important;
          justify-items:center !important;
          gap:0 !important;
        }
        #${PANEL_ID} .cmm-row__risk .cmm-riskchip{
          min-width:42px !important;
          padding:.22rem .42rem !important;
          font-size:.74rem !important;
          line-height:1 !important;
          flex:0 0 auto !important;
        }
        #${PANEL_ID} .cmm-row__risklabel{
          display:none !important;
        }
      }


      /* v22 mobile safe-area surface for the new fullscreen diagnostics layout.
         This keeps the v20 transparent safe-area effect, then lets the actual
         diagnostics panel continue down into iOS Safari's bottom toolbar area. */
      html.cmm-modal-open #mw-mastery,
      html.cmm-modal-open #mw-mastery *,
      html.cmm-modal-open #mw-mastery-compact,
      html.cmm-modal-open #mw-mastery-compact *,
      html.cmm-modal-open .mw-fly-layer,
      html.cmm-modal-open .mw-fly-layer *,
      html.cmm-modal-open .mw-title-menu,
      html.cmm-modal-open .mw-title-menu *,
      body.cmm-modal-open #mw-mastery,
      body.cmm-modal-open #mw-mastery *,
      body.cmm-modal-open #mw-mastery-compact,
      body.cmm-modal-open #mw-mastery-compact *,
      body.cmm-modal-open .mw-fly-layer,
      body.cmm-modal-open .mw-fly-layer *,
      body.cmm-modal-open .mw-title-menu,
      body.cmm-modal-open .mw-title-menu *{
        pointer-events:none !important;
      }
      @media (max-width: 900px), (pointer: coarse){
        html.cmm-modal-open,
        body.cmm-modal-open{
          overflow:hidden !important;
          touch-action:none !important;
        }
        .cmm-modal{
          position:absolute !important;
          inset:auto !important;
          left:var(--cmm-doc-left, 0px) !important;
          top:var(--cmm-doc-top, 0px) !important;
          width:var(--cmm-doc-width, 100vw) !important;
          height:var(--cmm-doc-height, var(--cmm-vh, 100dvh)) !important;
          min-height:var(--cmm-doc-height, var(--cmm-vh, 100dvh)) !important;
          max-height:none !important;
          padding:0 !important;
          margin:0 !important;
          display:block !important;
          overflow:hidden !important;
          background:transparent !important;
          -webkit-backdrop-filter:none !important;
          backdrop-filter:none !important;
          overscroll-behavior:contain !important;
          touch-action:pan-y !important;
          -webkit-transform:translateZ(0) !important;
          transform:translateZ(0) !important;
        }
        .cmm-modal::before{
          content:"";
          position:absolute !important;
          inset:0 !important;
          height:100% !important;
          min-height:100% !important;
          z-index:0 !important;
          pointer-events:none !important;
          background:rgba(12,16,24,.38) !important;
          -webkit-backdrop-filter:blur(10px) saturate(1.04) !important;
          backdrop-filter:blur(10px) saturate(1.04) !important;
        }
        .cmm-modal__backdrop{
          display:none !important;
          background:transparent !important;
          -webkit-backdrop-filter:none !important;
          backdrop-filter:none !important;
        }
        .cmm-modal__dialog{
          position:absolute !important;
          z-index:1 !important;
          display:flex !important;
          flex-direction:column !important;
          top:env(safe-area-inset-top, 0px) !important;
          left:0 !important;
          right:0 !important;
          bottom:0 !important;
          width:100% !important;
          max-width:none !important;
          height:calc(var(--cmm-doc-height, var(--cmm-vh, 100dvh)) - env(safe-area-inset-top, 0px)) !important;
          min-height:calc(var(--cmm-doc-height, var(--cmm-vh, 100dvh)) - env(safe-area-inset-top, 0px)) !important;
          max-height:none !important;
          margin:0 !important;
          padding:0 !important;
          border-radius:0 !important;
          overflow:hidden !important;
          box-shadow:none !important;
          -webkit-overflow-scrolling:touch !important;
          overscroll-behavior:contain !important;
          touch-action:pan-y !important;
          -webkit-transform:translateZ(0) !important;
          transform:translateZ(0) !important;
          contain:layout paint style !important;
        }
        .cmm-modal__close{
          top:10px !important;
          right:12px !important;
          z-index:20 !important;
        }
        #${PANEL_ID}{
          flex:1 1 auto !important;
          width:100% !important;
          max-width:100% !important;
          height:100% !important;
          min-height:0 !important;
          border-radius:0 !important;
          border-left:0 !important;
          border-right:0 !important;
          box-shadow:none !important;
          overflow-y:auto !important;
          overflow-x:hidden !important;
          -webkit-overflow-scrolling:touch !important;
          overscroll-behavior:contain !important;
          touch-action:pan-y !important;
          padding-bottom:calc(var(--cmm-ios-hidden-tail, 0px) + env(safe-area-inset-bottom, 0px) + 24px) !important;
          background:var(--cmm-panel-bg, #f2f3f5) !important;
        }
        [data-md-color-scheme="default"] #${PANEL_ID},
        body[data-md-color-scheme="default"] #${PANEL_ID}{
          --cmm-panel-bg:var(--mk-surface-material, #f2f3f5);
          background:var(--mk-surface-material, #f2f3f5) !important;
        }
        [data-md-color-scheme="slate"] #${PANEL_ID},
        body[data-md-color-scheme="slate"] #${PANEL_ID}{
          --cmm-panel-bg:var(--mk-surface-material, #242832);
          background:var(--mk-surface-material, #242832) !important;
        }
      }

      /* v31 lecture list header polish:
         Put the lecture title, status summary, mastery readiness score, and expand arrow on one clean row. */
      #${PANEL_ID} .cmm-lecture__btn{
        grid-template-columns:auto minmax(0, 1fr) auto 30px !important;
        gap:.58rem !important;
        align-items:center !important;
        padding:.78rem .88rem !important;
      }
      #${PANEL_ID} .cmm-lecture__left{
        min-width:max-content !important;
        grid-column:auto !important;
        grid-row:auto !important;
      }
      #${PANEL_ID} .cmm-lecture__title{
        font-size:1.08rem;
        line-height:1.12;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-lecture__meta,
      #${PANEL_ID} .cmm-lecture__stats{
        display:none !important;
      }
      #${PANEL_ID} .cmm-lecture__facts{
        min-width:0;
        display:flex;
        align-items:center;
        gap:.44rem;
        flex-wrap:nowrap;
        overflow:hidden;
        white-space:nowrap;
      }
      #${PANEL_ID} .cmm-lecture__fact{
        min-width:max-content;
        flex:0 0 auto;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        padding:.34rem .72rem;
        border-radius:999px;
        border:1px solid rgba(0,0,0,.09);
        background:rgba(255,255,255,.42);
        box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);
        font-size:.78rem;
        line-height:1.05;
        font-weight:700;
        color:color-mix(in srgb, var(--md-default-fg-color) 86%, transparent);
        overflow:visible;
        text-overflow:clip;
      }
      #${PANEL_ID} .cmm-lecture__score{
        justify-self:end;
        flex:0 0 auto;
        display:inline-flex;
        align-items:center;
        gap:.34rem;
        padding:.34rem .72rem;
        border-radius:999px;
        border:1px solid hsla(var(--cmm-h, 140), var(--cmm-s, 60%), var(--cmm-border-l, 48%), .55);
        background:hsla(var(--cmm-h, 140), var(--cmm-s, 60%), var(--cmm-bg-l, 82%), .70);
        color:hsl(var(--cmm-h, 140) 72% var(--cmm-ink-l, 26%));
        line-height:1;
        white-space:nowrap;
        box-shadow:inset 0 0 0 1px rgba(255,255,255,.10);
      }
      #${PANEL_ID} .cmm-lecture__scorelabel{
        font-size:.74rem;
        font-weight:650;
        opacity:.82;
      }
      #${PANEL_ID} .cmm-lecture__score strong{
        font-size:.88rem;
        font-weight:850;
        line-height:1;
      }
      #${PANEL_ID} .cmm-lecture__chev{
        grid-column:auto !important;
        grid-row:auto !important;
        justify-self:end !important;
        align-self:center !important;
        flex:0 0 auto !important;
      }
      html[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-lecture__fact,
      body[data-md-color-scheme="slate"] #${PANEL_ID} .cmm-lecture__fact{
        border-color:rgba(255,255,255,.12);
        background:rgba(255,255,255,.05);
        color:rgba(255,255,255,.82);
      }
      @media (max-width: 980px){
        #${PANEL_ID} .cmm-lecture__btn{
          grid-template-columns:auto minmax(0, 1fr) auto 28px !important;
          gap:.42rem !important;
          padding:.68rem .70rem !important;
        }
        #${PANEL_ID} .cmm-lecture__title{
          font-size:.98rem !important;
        }
        #${PANEL_ID} .cmm-lecture__facts{
          gap:.32rem !important;
          overflow-x:auto !important;
          overflow-y:hidden !important;
          -webkit-overflow-scrolling:touch !important;
          scrollbar-width:none !important;
        }
        #${PANEL_ID} .cmm-lecture__facts::-webkit-scrollbar{
          display:none !important;
        }
        #${PANEL_ID} .cmm-lecture__fact{
          flex:0 0 auto !important;
          font-size:.66rem !important;
          padding:.26rem .50rem !important;
        }
        #${PANEL_ID} .cmm-lecture__score{
          padding:.28rem .48rem !important;
          gap:.22rem !important;
        }
        #${PANEL_ID} .cmm-lecture__scorelabel{
          display:none !important;
        }
        #${PANEL_ID} .cmm-lecture__score strong{
          font-size:.74rem !important;
        }
        #${PANEL_ID} .cmm-lecture__chev{
          width:28px !important;
          height:28px !important;
          min-width:28px !important;
        }
      }
      @media (max-width: 520px){
        #${PANEL_ID} .cmm-lecture__btn{
          grid-template-columns:minmax(68px, auto) minmax(0, 1fr) auto 28px !important;
          gap:.32rem !important;
          padding:.60rem .56rem !important;
        }
        #${PANEL_ID} .cmm-lecture__title{
          font-size:.90rem !important;
        }
        #${PANEL_ID} .cmm-lecture__fact{
          font-size:.58rem !important;
          padding:.22rem .42rem !important;
        }
        #${PANEL_ID} .cmm-lecture__score{
          min-width:40px !important;
          justify-content:center !important;
          padding:.24rem .38rem !important;
        }
      }

      /* 2026-10-16 visual pass: colour carries the state, text stays short.
         Double id so these win over the older rules above and wiki-surfaces. */
      #${PANEL_ID}#${PANEL_ID}{
        --cmm-ink: var(--md-default-fg-color);
        --cmm-muted: var(--md-default-fg-color--light);
        --cmm-card: var(--md-default-bg-color);
        --cmm-line: color-mix(in srgb, var(--md-default-fg-color) 11%, transparent);
        --cmm-track: color-mix(in srgb, var(--md-default-fg-color) 9%, transparent);
        --cmm-acc-l: 46%;
        --cmm-tone-ink-l: 30%;
        --cmm-tone-mix: 24%;
      }
      html[data-md-color-scheme="slate"] #${PANEL_ID}#${PANEL_ID},
      body[data-md-color-scheme="slate"] #${PANEL_ID}#${PANEL_ID}{
        --cmm-acc-l: 66%;
        --cmm-tone-ink-l: 76%;
        --cmm-tone-mix: 30%;
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-head{
        padding: 1.1rem 3.8rem 1.05rem 1.15rem;
        background: linear-gradient(180deg, color-mix(in srgb, var(--md-accent-fg-color, var(--md-primary-fg-color)) 7%, transparent), transparent);
        border-bottom: 1px solid var(--cmm-line);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-head__row{ grid-template-columns: 104px minmax(0, 1fr); gap: 1.15rem; align-items: center; }
      #${PANEL_ID}#${PANEL_ID} .cmm-ring{
        --cmm-ring-fill: hsl(var(--cmm-h, 210) var(--cmm-s, 60%) var(--cmm-fill-l, 60%));
        width: 104px; height: 104px; padding: 0; border: 0; border-radius: 50%;
        color: var(--cmm-ink);
        background:
          radial-gradient(closest-side, var(--cmm-card) 76%, transparent 77% 100%),
          conic-gradient(var(--cmm-ring-fill) calc(var(--cmm-pct, 0) * 1%), var(--cmm-track) 0);
        box-shadow: 0 6px 18px rgb(0 0 0 / .07);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-ring strong{ font-size: 1.85rem; font-weight: 850; margin: 0 0 .1rem; color: hsl(var(--cmm-h, 210) 70% var(--cmm-tone-ink-l)); }
      #${PANEL_ID}#${PANEL_ID} .cmm-ring span{ font-size: .56rem; font-weight: 750; opacity: 1; color: var(--cmm-muted); letter-spacing: .02em; }
      #${PANEL_ID}#${PANEL_ID} .cmm-ring.is-unrated{
        background:
          radial-gradient(closest-side, var(--cmm-card) 76%, transparent 77% 100%),
          repeating-conic-gradient(var(--cmm-track) 0 6deg, transparent 6deg 12deg);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-ring.is-unrated strong{ font-size: 1.6rem !important; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-title{ font-size: 1.28rem; font-weight: 800; letter-spacing: -.015em; }
      #${PANEL_ID}#${PANEL_ID} .cmm-sub{ margin-top: .2rem; font-size: .84rem; opacity: 1; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-note{ color: var(--cmm-muted); opacity: 1; }
      #${PANEL_ID}#${PANEL_ID} .cmm-note--login{
        display: inline-block; margin-top: .55rem; padding: .22rem .62rem; border-radius: 999px; font-size: .72rem; font-weight: 650;
        color: var(--md-accent-fg-color, var(--md-primary-fg-color));
        background: color-mix(in srgb, var(--md-accent-fg-color, var(--md-primary-fg-color)) 11%, transparent);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix{ margin-top: .7rem; max-width: 46rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__bar{ display: flex; gap: 2px; height: 14px; border-radius: 999px; overflow: hidden; background: var(--cmm-track); }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__seg{ flex: 1 1 0; min-width: 4px; background: hsl(var(--cmm-h) var(--cmm-s) var(--cmm-fill-l)); }
      #${PANEL_ID}#${PANEL_ID} :is(.cmm-mix__seg--none, .cmm-mix__key--none i, .cmm-legend__none){
        background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--md-default-fg-color) 16%, transparent) 0 3px, color-mix(in srgb, var(--md-default-fg-color) 7%, transparent) 3px 6px);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__legend{ display: flex; flex-wrap: wrap; gap: .3rem .9rem; margin: .5rem 0 0; padding: 0; list-style: none; }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__key{ display: inline-flex; align-items: center; gap: .32rem; margin: 0; font-size: .74rem; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__key i{ width: 10px; height: 10px; border-radius: 3px; background: hsl(var(--cmm-h) var(--cmm-s) var(--cmm-fill-l)); }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__key b{ color: var(--cmm-ink); font-weight: 800; }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__key.is-zero{ opacity: .55; }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__facts{ display: flex; flex-wrap: wrap; gap: .2rem 1rem; margin-top: .35rem; font-size: .72rem; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-mix__facts b{ color: var(--cmm-ink); }

      #${PANEL_ID}#${PANEL_ID} .cmm-body{ gap: 1.1rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-next{ display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: .8rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard{
        --cmm-acc: hsl(var(--cmm-acc-h) 68% var(--cmm-acc-l));
        min-width: 0; padding: .85rem .9rem .7rem; border-radius: 16px;
        border: 1px solid var(--cmm-line);
        background: linear-gradient(180deg, color-mix(in srgb, var(--cmm-acc) 9%, var(--cmm-card)), var(--cmm-card) 4.5rem);
        box-shadow: inset 0 3px 0 var(--cmm-acc), 0 4px 14px rgb(0 0 0 / .04);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard--weak{ --cmm-acc-h: 2; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard--gaps{ --cmm-acc-h: 30; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard--review{ --cmm-acc-h: 208; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard--start{ --cmm-acc-h: 262; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__head{ display: flex; align-items: center; gap: .5rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__icon{
        flex: 0 0 auto; width: 30px; height: 30px; border-radius: 10px; display: grid; place-items: center;
        background: color-mix(in srgb, var(--cmm-acc) 16%, transparent); color: var(--cmm-acc);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__icon svg,
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__empty svg{ width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard .cmm-sidecard__kicker{ font-size: .86rem; font-weight: 800; opacity: 1; color: var(--cmm-ink); }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__count{
        margin-left: auto; min-width: 1.6rem; padding: .08rem .48rem; border-radius: 999px; text-align: center;
        font-size: .74rem; font-weight: 800; color: #fff; background: var(--cmm-acc);
      }
      html[data-md-color-scheme="slate"] #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__count,
      body[data-md-color-scheme="slate"] #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__count{ color: #111; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__hint{ margin: .3rem 0 .35rem; font-size: .72rem; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-next .cmm-guide__list{ margin: 0; gap: 0; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem{
        display: grid; grid-template-columns: 2.6rem minmax(0, 1fr); gap: .55rem; align-items: start;
        padding: .5rem 0; border-top: 1px solid var(--cmm-line);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem:first-child{ border-top: 0; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__score{
        min-width: 36px; height: 36px; padding: 0 .28rem; box-sizing: border-box; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; white-space: nowrap; justify-self: start;
        font-size: .9rem; font-weight: 850; line-height: 1;
        color: hsl(var(--cmm-h) 72% var(--cmm-tone-ink-l));
        background: color-mix(in srgb, hsl(var(--cmm-h) var(--cmm-s) var(--cmm-fill-l)) var(--cmm-tone-mix), var(--cmm-card));
        border: 1px solid color-mix(in srgb, hsl(var(--cmm-h) var(--cmm-s) var(--cmm-fill-l)) 55%, transparent);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__score small{ font-size: .56rem; font-weight: 800; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__score.is-none{ color: var(--cmm-muted); background: transparent; border: 1.5px dashed var(--cmm-line); }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__main{ min-width: 0; display: block; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem .cmm-concept__title{
        display: block; color: var(--cmm-ink); font-size: .9rem; font-weight: 750; line-height: 1.25; text-decoration: none;
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem .cmm-concept__title:hover{ text-decoration: underline; text-underline-offset: .16em; }
      #${PANEL_ID}#${PANEL_ID} .cmm-next .cmm-guide__why{
        position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__tags{ display: flex; flex-wrap: wrap; gap: .22rem; margin-top: .26rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__tag{
        padding: .06rem .42rem; border-radius: 7px; font-size: .66rem; font-weight: 600; line-height: 1.45;
        color: var(--cmm-muted); background: var(--cmm-track); overflow-wrap: anywhere;
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__next{ display: block; margin-top: .3rem; font-size: .72rem; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__next::before{ content: "→ "; color: var(--cmm-acc); font-weight: 800; }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextitem__next .cmm-concept__title{ display: inline; font-size: inherit; font-weight: 750; color: var(--cmm-acc); }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__empty{ display: flex; align-items: center; gap: .45rem; padding: .55rem 0 .3rem; font-size: .78rem; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-nextcard__empty svg{ flex: 0 0 auto; color: hsl(150 55% var(--cmm-acc-l)); }

      #${PANEL_ID}#${PANEL_ID} :is(.cmm-stage__main, .cmm-sidecard){
        border: 1px solid var(--cmm-line); border-radius: 16px; background: var(--cmm-card); box-shadow: 0 4px 14px rgb(0 0 0 / .04);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-sidecard__kicker{ font-size: .86rem; font-weight: 800; opacity: 1; color: var(--cmm-ink); }
      #${PANEL_ID}#${PANEL_ID} .cmm-stagehead{ margin-bottom: .4rem; align-items: center; }
      #${PANEL_ID}#${PANEL_ID} .cmm-stagehead__sub{ margin-top: .15rem; font-size: .74rem; color: var(--cmm-muted); opacity: 1; }
      #${PANEL_ID}#${PANEL_ID} .cmm-legend{ flex-wrap: wrap; gap: .35rem; align-items: center; }
      #${PANEL_ID}#${PANEL_ID} .cmm-legend__label{ font-size: .68rem; color: var(--cmm-muted); opacity: 1; }
      #${PANEL_ID}#${PANEL_ID} .cmm-legend__none{ width: 12px; height: 12px; margin-left: .45rem; border-radius: 4px; }
      #${PANEL_ID}#${PANEL_ID} .cmm-more{ margin: 0 0 .7rem; font-size: .72rem; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-more summary{ cursor: pointer; width: max-content; max-width: 100%; color: var(--md-accent-fg-color, var(--md-primary-fg-color)); font-weight: 650; }
      #${PANEL_ID}#${PANEL_ID} .cmm-more p{ margin: .35rem 0 0; line-height: 1.4; }
      #${PANEL_ID}#${PANEL_ID} .cmm-heatmap{ gap: .45rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-row{
        --cmm-row-acc: color-mix(in srgb, var(--md-default-fg-color) 22%, transparent);
        padding: .55rem .65rem .55rem .8rem; border-radius: 12px; border: 1px solid var(--cmm-line);
        background: var(--cmm-card); box-shadow: inset 3px 0 0 var(--cmm-row-acc);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-row.is-hot{ --cmm-row-acc: hsl(4 70% 58%); background: color-mix(in srgb, hsl(4 70% 58%) 5%, var(--cmm-card)); }
      #${PANEL_ID}#${PANEL_ID} .cmm-row.is-mid{ --cmm-row-acc: hsl(40 80% 52%); background: color-mix(in srgb, hsl(40 80% 52%) 5%, var(--cmm-card)); }
      #${PANEL_ID}#${PANEL_ID} .cmm-row.is-cool{ --cmm-row-acc: hsl(150 55% 45%); background: color-mix(in srgb, hsl(150 55% 45%) 5%, var(--cmm-card)); }
      #${PANEL_ID}#${PANEL_ID} .cmm-row__meta{ gap: .22rem; margin-top: .25rem; opacity: 1; color: var(--cmm-muted); font-size: .66rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-row__cov{ display: grid; gap: .16rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-row__covbar{ display: block; width: 100%; max-width: 92px; height: 5px; border-radius: 999px; background: var(--cmm-track); overflow: hidden; }
      #${PANEL_ID}#${PANEL_ID} .cmm-row__covbar i{ display: block; height: 100%; border-radius: inherit; background: var(--md-accent-fg-color, var(--md-primary-fg-color)); opacity: .75; }
      #${PANEL_ID}#${PANEL_ID} .cmm-row__weak{ width: max-content; padding: 0 .38rem; border-radius: 999px; font-weight: 700; line-height: 1.5; color: hsl(4 65% var(--cmm-tone-ink-l)); background: color-mix(in srgb, hsl(4 70% 58%) 14%, transparent); }
      #${PANEL_ID}#${PANEL_ID} .cmm-tile.is-none .cmm-tile__txt{ visibility: hidden; }
      #${PANEL_ID}#${PANEL_ID} .cmm-tile.is-unrated:not(.is-visit){ background: var(--cmm-track); border-color: transparent; box-shadow: none; }
      #${PANEL_ID}#${PANEL_ID} .cmm-tile:not(.is-unrated){ border-color: transparent; background: hsl(var(--cmm-h) calc(var(--cmm-s) + 6%) calc(var(--cmm-l) - 14%)); color: hsl(var(--cmm-h) 80% 18%); box-shadow: none; }
      #${PANEL_ID}#${PANEL_ID} .cmm-tile.is-active{ outline: 2px solid var(--md-accent-fg-color, var(--md-primary-fg-color)); outline-offset: 2px; }
      #${PANEL_ID}#${PANEL_ID} .cmm-riskchip{ min-width: 2.3rem; font-size: .84rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-row__risklabel{ font-size: .6rem; color: var(--cmm-muted); opacity: 1; }

      #${PANEL_ID}#${PANEL_ID} .cmm-stage__side .cmm-focuscard__body{ grid-template-columns: minmax(0, 1fr); gap: .65rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-stage__side .cmm-focusorbs-stack{ display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: .45rem .8rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-stage__side .cmm-focusorbs{ justify-content: flex-start; }
      #${PANEL_ID}#${PANEL_ID} .cmm-stage__side .cmm-public-score-avgs{ max-width: none; grid-template-columns: minmax(0, 1fr); gap: .4rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-stage__side .cmm-public-score-avg{ text-align: left; font-size: .62rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-stage__side .cmm-public-score-avg strong{ font-size: .8rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-stage__side .cmm-focusorbs-stack > .cmm-note{ grid-column: 1 / -1; margin: 0; font-size: .66rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-scoreorb{ width: 70px; height: 70px; min-width: 70px; box-shadow: none; background: hsl(var(--cmm-h, 140) var(--cmm-s, 64%) var(--cmm-l, 92%)); }
      #${PANEL_ID}#${PANEL_ID} .cmm-focuscard{ box-shadow: inset 0 3px 0 var(--md-accent-fg-color, var(--md-primary-fg-color)), 0 4px 14px rgb(0 0 0 / .04); }
      #${PANEL_ID}#${PANEL_ID} .cmm-focuscard--empty{ background: color-mix(in srgb, var(--md-accent-fg-color, var(--md-primary-fg-color)) 5%, var(--cmm-card)); }
      #${PANEL_ID}#${PANEL_ID} .cmm-focuscard--empty .cmm-sidecard__title{ font-size: .9rem; color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-focusfacts{ grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; }
      #${PANEL_ID}#${PANEL_ID} .cmm-focuscard:not(.cmm-focuscard--empty) .cmm-sidecard__title{ color: var(--cmm-ink); font-size: 1.05rem; opacity: 1; }
      #${PANEL_ID}#${PANEL_ID} .cmm-focusfact span{ font-size: .6rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-focusfact strong{ font-size: .78rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-vizrows{ gap: .4rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-vizrow{ padding: .45rem .55rem; border-radius: 10px; border-color: transparent; background: color-mix(in srgb, var(--md-default-fg-color) 4%, var(--cmm-card)); box-shadow: none; }
      #${PANEL_ID}#${PANEL_ID} .cmm-vizrow__meta{
        position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
      }

      #${PANEL_ID}#${PANEL_ID} .cmm-listhead{ display: flex; align-items: center; justify-content: space-between; gap: .6rem 1rem; flex-wrap: wrap; margin-top: .3rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-listhead__title{ font-size: .98rem; font-weight: 800; }
      #${PANEL_ID}#${PANEL_ID} .cmm-lectures{ gap: .5rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-lecture{
        --cmm-lec-acc: color-mix(in srgb, var(--md-default-fg-color) 22%, transparent);
        border-radius: 12px; border: 1px solid var(--cmm-line); background: var(--cmm-card);
        box-shadow: inset 3px 0 0 var(--cmm-lec-acc);
      }
      #${PANEL_ID}#${PANEL_ID} .cmm-lecture:not(.is-unrated){ --cmm-lec-acc: hsl(var(--cmm-h) var(--cmm-s) var(--cmm-fill-l)); }
      #${PANEL_ID}#${PANEL_ID} .cmm-lecture__btn{ padding: .62rem .8rem .62rem .95rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-lecture__title{ font-size: .98rem; }
      #${PANEL_ID}#${PANEL_ID} .cmm-lecture__fact{ border-color: transparent; background: var(--cmm-track); color: var(--cmm-muted); }
      #${PANEL_ID}#${PANEL_ID} .cmm-lecture__chev{ border-color: var(--cmm-line); background: transparent; }

      @media (max-width: 720px){
        #${PANEL_ID}#${PANEL_ID} .cmm-head{ padding: .95rem 3.2rem .95rem .9rem; }
        #${PANEL_ID}#${PANEL_ID} .cmm-head__row{ grid-template-columns: 78px minmax(0, 1fr); gap: .8rem; align-items: start; }
        #${PANEL_ID}#${PANEL_ID} .cmm-ring{ width: 78px !important; height: 78px !important; }
        #${PANEL_ID}#${PANEL_ID} .cmm-ring strong{ font-size: 1.4rem !important; }
        #${PANEL_ID}#${PANEL_ID} .cmm-ring span{ font-size: .46rem !important; white-space: nowrap; }
        #${PANEL_ID}#${PANEL_ID} .cmm-row__meta-long{ display: none; }
        #${PANEL_ID}#${PANEL_ID} .cmm-title{ font-size: 1.1rem; }
        #${PANEL_ID}#${PANEL_ID} .cmm-mix{ grid-column: 1 / -1; }
        #${PANEL_ID}#${PANEL_ID} .cmm-next{ grid-template-columns: minmax(0, 1fr); }
      }
    `.trim();document.head.appendChild(st);}
function ensureModal(anchor){let modal=document.getElementById('mk-course-mastery-map-modal');if(!modal){modal=document.createElement('div');modal.id='mk-course-mastery-map-modal';modal.className='cmm-modal';modal.hidden=true;modal.innerHTML=`
        <div class="cmm-modal__backdrop" data-cmm-close="1"></div>
        <div class="cmm-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="${PANEL_ID}-title">
          <button type="button" class="cmm-modal__close" data-cmm-close="1" aria-label="Close course mastery map"><svg class="mk-glyph" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
          <section id="${PANEL_ID}"></section>
        </div>
      `;document.body.appendChild(modal);}
let panel=q(`#${PANEL_ID}`,modal);if(!panel){panel=document.createElement('section');panel.id=PANEL_ID;const dialog=q('.cmm-modal__dialog',modal)||modal;dialog.appendChild(panel);}
if(modal.dataset.cmmBound!=='1'){modal.dataset.cmmBound='1';modal.addEventListener('click',(e)=>{const dialog=q('.cmm-modal__dialog',modal);const closeTarget=e.target&&e.target.closest?e.target.closest('[data-cmm-close]'):null;const path=e&&typeof e.composedPath==='function'?e.composedPath():[];const insideDialog=!!(dialog&&((path&&path.includes&&path.includes(dialog))||(e.target&&dialog.contains(e.target))));if(closeTarget||(dialog&&!insideDialog)){e.preventDefault();setModalOpen(false);}});['touchstart','touchmove','pointerdown','click'].forEach((eventName)=>{try{modal.addEventListener(eventName,(ev)=>{if(ev&&typeof ev.stopPropagation==='function')ev.stopPropagation();},{capture:false,passive:eventName!=='click'});}catch(_){}});}
if(!window.__cmmEscBound){window.__cmmEscBound=true;document.addEventListener('keydown',(e)=>{if(!state.open||e.defaultPrevented)return;const modal=document.getElementById('mk-course-mastery-map-modal');const dialog=modal&&q('.cmm-modal__dialog',modal);if(!dialog)return;const active=document.activeElement;const otherDialog=active&&active.closest&&active.closest('[aria-modal="true"]');if(otherDialog&&otherDialog!==dialog)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setModalOpen(false);}else if(e.key==='Tab'){const controls=Array.from(dialog.querySelectorAll('button, a[href], input, select, textarea, [tabindex]')).filter(node=>!node.disabled&&node.getAttribute('tabindex')!=='-1'&&node.getClientRects().length);const first=controls[0],last=controls[controls.length-1];if(first&&(!dialog.contains(active)||(e.shiftKey?active===first:active===last))){e.preventDefault();(e.shiftKey?last:first).focus({preventScroll:true});}}});}
if(anchor)state.anchor=anchor;return{modal,panel};}
function cmmInstallClickShield(durationMs){try{const touchPrimary=!!(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches);if(!touchPrimary)return;if(document.getElementById('cmm-click-shield'))return;const shield=document.createElement('div');shield.id='cmm-click-shield';shield.setAttribute('aria-hidden','true');shield.style.cssText='position:fixed;inset:0;z-index:2147483647;background:transparent;pointer-events:auto;';const kill=(e)=>{try{if(e&&e.cancelable)e.preventDefault();if(e){e.stopPropagation();if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();}}catch(_){}
return false;};['pointerdown','pointerup','click','touchstart','touchend','mousedown','mouseup'].forEach((type)=>{shield.addEventListener(type,kill,{passive:false,capture:true});});document.body.appendChild(shield);window.setTimeout(()=>{try{shield.remove();}catch(_){}},Math.max(120,Number(durationMs)||520));}catch(_){}}
function setModalOpen(open,anchor,btn,keyboardOpen){if(open&&!state.open&&!cmmConsumeGuestAction('map',{source:'course-diagnostics-map',title:'Course diagnostics'}))return;if(anchor)state.anchor=anchor;if(btn)state.button=btn;const targetAnchor=state.anchor||anchor||q('[data-course-mastery-map]');if(!targetAnchor)return;const{modal,panel}=ensureModal(targetAnchor);const wasOpen=state.open;const focusWasInside=modal.contains(document.activeElement);state.open=!!open;if(!state.open){state.seq+=1;state.prereqReadySeq+=1;}else if(!wasOpen){state.prereqReadySeq+=1;state.prereqReadyCache=new Map();}
if(state.open)cmmUpdateViewportMetrics();else if(wasOpen){cmmInstallClickShield(520);try{document.dispatchEvent(new CustomEvent('mk-course-diagnostics-closed'));}catch(_){}}
modal.hidden=!state.open;document.documentElement.classList.toggle('cmm-modal-open',state.open);document.body.classList.toggle('cmm-modal-open',state.open);if(state.button){state.button.setAttribute('aria-expanded',state.open?'true':'false');}
state.expandedLecture.clear();state.autoExpandedOnce=false;state.preservedScrollTop=null;if(state.open){cmmUpdateViewportMetrics();try{const dialog=q('.cmm-modal__dialog',modal);if(dialog)dialog.scrollTop=0;}catch(_){}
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
if(btn.dataset.cmmOpenRequested==='1'||linked){delete btn.dataset.cmmOpenRequested;window.setTimeout(()=>{if(!state.open&&btn.isConnected)btn.click();},0);}}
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
function rememberDialogScroll(panel){const dialog=panel&&panel.closest?panel.closest('.cmm-modal__dialog'):null;state.preservedScrollTop=dialog?dialog.scrollTop:null;}
function restoreDialogScroll(panel){if(state.scrollToLecture||state.scrollToFocus)return;if(state.preservedScrollTop==null)return;const dialog=panel&&panel.closest?panel.closest('.cmm-modal__dialog'):null;const top=state.preservedScrollTop;state.preservedScrollTop=null;if(!dialog)return;window.requestAnimationFrame(()=>{try{dialog.scrollTop=top;}catch(_){}});}
const GUIDE_ICONS={weak:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',gaps:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',review:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',start:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',};const GUIDE_DONE_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg>';function guideCard(kind,label,hint,items,count,empty){const list=items&&items.length?`<ol class="cmm-guide__list">${items.map((item) => {
      const badge = item.score == null
        ? '<span class="cmm-nextitem__score is-none" aria-hidden="true">–</span>'
        : `<span class="cmm-nextitem__score" style="${escapeHtml(readinessToneStyle(item.score))}">${escapeHtml(String(item.score))}${item.pct?'<small>%</small>':''}</span>`;
      const tags = (item.tags || []).filter(Boolean).map((t) => `<span class="cmm-nextitem__tag">${escapeHtml(t)}</span>`).join('');
      return `<li class="cmm-nextitem" title="${escapeHtml(item.why)}">${badge}<span class="cmm-nextitem__main">${item.html}<span class="cmm-guide__why">${escapeHtml(item.why)}</span>${tags?`<span class="cmm-nextitem__tags">${tags}</span>`:''}${item.next?`<span class="cmm-nextitem__next">Start with ${item.next}</span>`:''}</span></li>`;
    }).join('')}</ol>`:`<div class="cmm-nextcard__empty">${GUIDE_DONE_ICON}<span>${escapeHtml(empty)}</span></div>`;return`
      <section class="cmm-nextcard cmm-nextcard--${kind}">
        <div class="cmm-nextcard__head">
          <span class="cmm-nextcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${GUIDE_ICONS[kind]}</svg></span>
          <div class="cmm-sidecard__kicker">${escapeHtml(label)}</div>
          ${count ? `<span class="cmm-nextcard__count" title="${escapeHtml(`${count} in this course`)}">${escapeHtml(String(count))}</span>` : ''}
        </div>
        <div class="cmm-nextcard__hint">${escapeHtml(hint)}</div>
        ${list}
      </section>
    `;}
function buildGuide(diagnosis){const g=diagnosis&&diagnosis.guide;if(!g)return'';const n=g.counts||{};const gapsEmpty=g.gaps?'No prerequisite gaps among the concepts you have started.':state.graphStatus==='failed'?'Prerequisite links are unavailable right now.':'Checking prerequisite links…';return`
      <div class="cmm-guide cmm-next" aria-label="What to do next">
        ${guideCard('weak', 'Weak by evidence', `Mastery below ${GUIDE_WEAK_BELOW}, most-used first`, g.weak, n.weak, `No concept with evidence scores below ${GUIDE_WEAK_BELOW}.`)}
        ${guideCard('gaps', 'Prerequisite gaps', 'Started, but the basics are shaky', g.gaps || [], n.gaps, gapsEmpty)}
        ${guideCard('review', 'Due for review', 'Spaced out: each success triples the gap', g.review, n.review, 'Nothing is due for review today.')}
        ${guideCard('start', 'No evidence yet', window.__mkExamMode ? 'Rate it after trying it' : 'Rate it or take an AI check', g.start, n.start, 'Every concept has evidence.')}
      </div>
    `;}
function ensureGraph(anchor,panel,seq){const cm=window.ConceptMastery;if(state.graphStatus!=='idle'||!cm||typeof cm.loadGraph!=='function')return;state.graphStatus='loading';Promise.resolve(cm.loadGraph()).catch(()=>null).then((graph)=>{state.graph=graph||null;state.graphStatus=graph?'ready':'failed';if(state.open&&seq===state.seq){rememberDialogScroll(panel);renderMap(anchor,panel);}});}
function renderPanelShell(panel){panel.innerHTML=`
      ${buildCourseDiagnosticHead(null)}
      <div class="cmm-body">
        <div class="cmm-loading">Loading course map…</div>
      </div>
    `;}
function cmmMountRecallCards(panel,route){const card=panel.querySelector('.cmm-nextcard--review');const prefs=window.MkStartupPrefs;if(!card||window.__mkExamMode||!prefs||typeof prefs.ensureScript!=='function')return;const slot=document.createElement('div');slot.className='cmm-recall';slot.hidden=true;card.appendChild(slot);const course=String(route||'').split('/').slice(0,2).join('/');prefs.ensureScript('recall-cards.js').then(()=>{if(slot.isConnected&&window.MkRecallCards)window.MkRecallCards.mountCourse(slot,course);},()=>{});}
async function renderMap(anchor,panel){if(!anchor||!panel)return;const seq=++state.seq;const context=cmmMasteryContext();const route=currentRelPath();const focused=document.activeElement;const focusAttr=panel.contains(focused)&&['data-cmm-filter','data-cmm-lecture-toggle','data-cmm-select-concept','data-cmm-jump-lecture','data-cmm-course-readiness-info'].find(attr=>focused.hasAttribute(attr));const focusValue=focusAttr?focused.getAttribute(focusAttr):null;ensureStyles();renderPanelShell(panel);panel.hidden=!state.open;try{const data=await loadCourseMapData(anchor);if(seq!==state.seq)return;if(context!==cmmMasteryContext()||route!==currentRelPath())throw cmmMasteryReadError();const summary=data.summary;const totals=summary.totals;readAiQuizCountsByConcept();const diagnosis=buildDiagnosis(summary,state.graph);diagnosis.dailyHistory=cmmRecordDailySnapshot(data.key,summary,diagnosis);const selected=ensureSelectedConcept(summary,diagnosis);const allLecturesHtml=(summary.lectures||[]).map(buildLectureCard).join('');const panelBody=`
        ${summary.scoreAvailable ? buildGuide(diagnosis) : '<div class="cmm-error" role="status">Mastery scores are unavailable right now. Reload the page to retry.</div>'}
        ${buildVisualStage(summary, diagnosis, selected)}
        <div class="cmm-listhead">
          <div class="cmm-listhead__title">All concepts by ${escapeHtml((summary.unitNoun || 'Lecture').toLowerCase())}</div>
          <div class="cmm-filters">
          <button type="button" class="cmm-filter ${state.filters.weak ? 'is-on' : ''}" data-cmm-filter="weak" aria-pressed="${state.filters.weak ? 'true' : 'false'}">Weak by evidence</button>
          <button type="button" class="cmm-filter ${state.filters.unvisited ? 'is-on' : ''}" data-cmm-filter="unvisited" aria-pressed="${state.filters.unvisited ? 'true' : 'false'}">Unvisited</button>
          </div>
        </div>
        <div class="cmm-lectures">${allLecturesHtml || '<div class="cmm-error">No concept pages were found for this course yet.</div>'}</div>
      `;panel.innerHTML=`
        ${buildCourseDiagnosticHead(diagnosis.headline)}
        <div class="cmm-body">${panelBody}</div>
      `;ensureGraph(anchor,panel,seq);cmmMountRecallCards(panel,route);cmmSyncTileScrollHints(panel);if(focusAttr&&state.open&&document.activeElement===document.body){const restored=Array.from(panel.querySelectorAll(`[${focusAttr}]`)).find(node=>node.getAttribute(focusAttr)===focusValue);if(restored){try{restored.focus({preventScroll:true});}catch(_){}
cmmRevealFocusedTile(restored);}}
syncSelectedPrereqReadiness(panel,selected);if(panel.dataset.cmmBound!=='1'){panel.dataset.cmmBound='1';panel.addEventListener('click',(e)=>{const readinessInfo=e.target&&e.target.closest?e.target.closest('[data-cmm-course-readiness-info]'):null;if(readinessInfo){e.preventDefault();e.stopPropagation();const wrap=readinessInfo.closest('.cmm-headreadiness-wrap');const help=wrap&&wrap.querySelector?wrap.querySelector('.cmm-readiness-help'):null;if(help){if(help.hasAttribute('hidden'))help.removeAttribute('hidden');else help.setAttribute('hidden','');}
return;}
if(e.target&&e.target.closest&&!e.target.closest('.cmm-headreadiness-wrap')){panel.querySelectorAll('.cmm-readiness-help').forEach((el)=>el.setAttribute('hidden',''));}
const toggle=e.target&&e.target.closest?e.target.closest('[data-cmm-lecture-toggle]'):null;if(toggle){e.preventDefault();e.stopPropagation();const id=String(toggle.getAttribute('data-cmm-lecture-toggle')||'');rememberDialogScroll(panel);if(state.expandedLecture.has(id))state.expandedLecture.delete(id);else state.expandedLecture.add(id);renderMap(anchor,panel);return;}
const filterBtn=e.target&&e.target.closest?e.target.closest('[data-cmm-filter]'):null;if(filterBtn){e.preventDefault();e.stopPropagation();const key=filterBtn.getAttribute('data-cmm-filter');if(key==='weak'||key==='unvisited'){rememberDialogScroll(panel);state.filters[key]=!state.filters[key];renderMap(anchor,panel);}
return;}
const conceptBtn=e.target&&e.target.closest?e.target.closest('[data-cmm-select-concept]'):null;if(conceptBtn){e.preventDefault();e.stopPropagation();if(cmmIsTouchLikeViewport()){state.preservedScrollTop=null;state.scrollToFocus=true;}else{rememberDialogScroll(panel);}
state.selectedConceptLoc=String(conceptBtn.getAttribute('data-cmm-select-concept')||'');renderMap(anchor,panel);return;}
const jumpLecture=e.target&&e.target.closest?e.target.closest('[data-cmm-jump-lecture]'):null;if(jumpLecture){e.preventDefault();e.stopPropagation();const id=String(jumpLecture.getAttribute('data-cmm-jump-lecture')||'');if(id){rememberDialogScroll(panel);state.expandedLecture.add(id);state.scrollToLecture=id;renderMap(anchor,panel);}
return;}});}
restoreDialogScroll(panel);if(state.scrollToFocus){state.scrollToFocus=false;const target=q('.cmm-focuscard',panel);if(target&&typeof target.scrollIntoView==='function'){window.setTimeout(()=>{try{target.scrollIntoView({behavior:'smooth',block:'start'});}
catch(_){try{target.scrollIntoView();}catch(__){}}},36);}}
if(state.scrollToLecture){const target=q(`.cmm-lecture[data-lecture="${state.scrollToLecture}"]`,panel);state.scrollToLecture='';if(target&&typeof target.scrollIntoView==='function'){window.setTimeout(()=>{try{target.scrollIntoView({behavior:'smooth',block:'nearest'});}catch(_){try{target.scrollIntoView();}catch(__){}}},24);}}
try{window.MathJax&&window.MathJax.typesetPromise&&window.MathJax.typesetPromise([panel]).catch(()=>{});}catch(_){}}catch(error){if(seq!==state.seq)return;let repairable=false;try{repairable=!!(error&&error.localDamaged&&typeof repairUnreadableMasteryStorage==='function'&&repairUnreadableMasteryStorage({dryRun:true}).moved>0);}catch(_){}
panel.innerHTML=`
        <div class="cmm-head">
          <div class="cmm-title" id="${PANEL_ID}-title">Course diagnostics</div>
          <div class="cmm-sub">The panel could not be built right now.</div>
        </div>
        <div class="cmm-body"><div class="cmm-error" role="status">${error && error.code === 'cmm_mastery_unavailable' ? escapeHtml(error.message) : 'Failed to load course data. Please retry.'}</div>${repairable ? '<button type="button" class="cmm-filter" data-cmm-repair="1">Repair local history</button> ' : ''}<button type="button" class="cmm-filter" data-cmm-retry="1">Retry</button></div>
      `;const retry=q('[data-cmm-retry]',panel);if(retry)retry.addEventListener('click',()=>{if(state.open&&anchor.isConnected!==false&&route===currentRelPath())renderMap(anchor,panel);});const repair=q('[data-cmm-repair]',panel);if(repair)repair.addEventListener('click',()=>{if(!state.open||anchor.isConnected===false||route!==currentRelPath())return;const result=repairUnreadableMasteryStorage();const note=q('.cmm-error',panel);if(!result.ok){if(note)note.textContent='Repair did not finish ('+(result.code||'unknown')+'). Nothing was removed. Reload the page and try again.';return;}
renderMap(anchor,panel);});}}
function mount(preserveOpen){preserveOpen=preserveOpen===true;const anchor=q('[data-course-mastery-map]');if(!anchor)return;ensureStyles();state.anchor=anchor;const btn=ensureTitleEntry(anchor);const{modal,panel}=ensureModal(anchor);if(!preserveOpen){state.open=false;state.expandedLecture.clear();}
modal.hidden=!state.open;document.documentElement.classList.toggle('cmm-modal-open',state.open);document.body.classList.toggle('cmm-modal-open',state.open);if(btn)btn.setAttribute('aria-expanded',state.open?'true':'false');if(!panel.innerHTML)renderPanelShell(panel);if(state.open)renderMap(anchor,panel);}
function scheduleRefresh(){window.clearTimeout(state.refreshTimer);state.refreshTimer=window.setTimeout(()=>{state.data=null;state.prereqReadySeq+=1;state.prereqReadyCache=new Map();if(state.graphStatus==='failed')state.graphStatus='idle';mount(true);},80);}
async function digest(){const anchor=q('[data-course-mastery-map]');if(!anchor)return null;const data=await loadCourseMapData(anchor);const summary=data.summary||{};const totals=summary.totals||{};const diagnosis=buildDiagnosis(summary,state.graph);const g=diagnosis.guide,h=diagnosis.headline;const weak=g.weak[0]||g.review[0];const start=(summary.lectures||[]).find((l)=>l&&l.total&&l.evidenced<l.total);return{total:safeNum(totals.total),visited:safeNum(totals.visited),evidenced:safeNum(totals.evidenced),weak:safeNum(totals.weak),mastery:h&&h.avg!=null?h.avg:null,unitNoun:summary.unitNoun||'Lecture',focus:weak?{label:plainMathTitle(weak.entry.concept.title),lectureNum:weak.entry.lectureNum,riskLabel:weak.why.split(' · ')[0],start:false}:start?{label:start.label,lectureNum:start.lectureNum,riskLabel:'',start:true}:null,};}
window.MkCourseMasteryMap={refresh:scheduleRefresh,mount,digest,};try{document.dispatchEvent(new CustomEvent('mk-course-diagnostics-ready'));}catch(_){}
function mountPreservingOpen(){mount(state.open===true);}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',mountPreservingOpen,{once:true});}else{mount();}
document.addEventListener('DOMContentSwitch',mountPreservingOpen);window.addEventListener('pageshow',mountPreservingOpen);function accountChanged(){state.data=null;state.loadPromise=null;state.prereqReadyCache=new Map();state.seq+=1;if(state.open)setModalOpen(false,state.anchor,state.button);}
window.addEventListener('mk-account-login-change',accountChanged);window.addEventListener('mk-account-workspace-changed',accountChanged);window.addEventListener('storage',event=>{if(event&&(event.key==null||['mk_comment_profile_v1','mk_account_workspace_active_owner_v1','mk_hot_visitor_id_v1'].includes(event.key)))accountChanged();});})();