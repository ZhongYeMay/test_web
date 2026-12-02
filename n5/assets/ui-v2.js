(()=>{'use strict';
const data=window.N5_CONTENT;if(!data){document.body.textContent="课程数据加载失败，请刷新页面。";return}
const {lessons,words,bank}=data,$=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const keys={p:"kotoba-niwa-n5-v1",s:"kotoba-niwa-v2-settings"};
let store={mastered:[],attempts:0,correct:0},prefs={theme:"light",hideReading:false};
try{const p=JSON.parse(localStorage.getItem(keys.p)||"null");if(p&&Array.isArray(p.mastered))store={mastered:p.mastered.filter(x=>Number.isInteger(x)&&lessons.some(l=>l.id===x)),attempts:Number(p.attempts)||0,correct:Number(p.correct)||0}}catch(e){}
try{const p=JSON.parse(localStorage.getItem(keys.s)||"null");if(p&&typeof p==="object")prefs={...prefs,...p}}catch(e){}
function save(){try{localStorage.setItem(keys.p,JSON.stringify(store));localStorage.setItem(keys.s,JSON.stringify(prefs))}catch(e){}}
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cats=["全部","基础","助词","位置与指示","形容词","动词","语气与邀请","愿望"];
let cat="全部",query="",onlyNew=false,wordQuery="",wordIndex=0,revealed=false;
let quiz=[],step=0,picked=-1,checked=false,score=0;
function applyPrefs(){document.documentElement.dataset.theme=prefs.theme==="dark"?"dark":"light";document.body.classList.toggle("hidden-reading",!!prefs.hideReading);$("#readingBtn").textContent=prefs.hideReading?"あA · 显示读音":"あA · 隐藏读音";$("#readingBtn").setAttribute("aria-pressed",String(!!prefs.hideReading));$("#themeBtn").textContent=prefs.theme==="dark"?"☼":"☾";$("#themeBtn").setAttribute("aria-label",prefs.theme==="dark"?"切换浅色":"切换深色")}
function stats(){$("#totalLessons").innerHTML=lessons.length+'<span class="unit"> topics</span>';$("#mastered").innerHTML=store.mastered.length+'<span class="unit"> topics</span>';$("#masterBar").style.width=100*store.mastered.length/lessons.length+"%";$("#accuracy").innerHTML=store.attempts?Math.round(100*store.correct/store.attempts)+'%<span class="unit"> / '+store.attempts+'题</span>':'—<span class="unit"> / 未测验</span>';$("#accuracyBar").style.width=(store.attempts?100*store.correct/store.attempts:0)+"%"}
function go(name,hash=true){if(!["home","library","vocab","quiz"].includes(name))name="home";$$(".view").forEach(e=>e.classList.toggle("active",e.id===name));$$("[data-nav]").forEach(e=>{const active=e.dataset.nav===name;e.classList.toggle("active",active);if(active)e.setAttribute("aria-current","page");else e.removeAttribute("aria-current")});$("#crumb").textContent=({home:"OVERVIEW",library:"GRAMMAR ATLAS",vocab:"VOCABULARY",quiz:"PRACTICE"})[name];if(hash)history.replaceState(null,"","#"+name);if(name==="library")renderLessons();if(name==="vocab")renderWords();if(name==="quiz"&&!quiz.length)startQuiz();window.scrollTo(0,0)}
function renderFilters(){$("#filters").innerHTML=cats.map(c=>'<button class="filter'+(cat===c?" active":"")+'" data-filter="'+esc(c)+'">'+esc(c)+'</button>').join("");$$("[data-filter]").forEach(b=>b.addEventListener("click",()=>{cat=b.dataset.filter;renderFilters();renderLessons()}))}
function renderLessons(){const arr=lessons.filter(l=>(cat==="全部"||l.c===cat)&&(!onlyNew||!store.mastered.includes(l.id))&&(!query||[l.title,l.jp,l.kana,l.rom,l.cn,l.note].join(" ").toLowerCase().includes(query)));
$("#lessonGrid").innerHTML=arr.length?arr.map(l=>{const done=store.mastered.includes(l.id);return '<article class="lesson"><div class="top"><span class="idx">N5 / '+String(l.id).padStart(2,"0")+'</span><span class="category">'+esc(l.c)+'</span></div><h3>'+esc(l.title)+'</h3><div class="example">'+esc(l.jp)+'</div><div class="kana">'+esc(l.kana)+'</div><div class="romaji">'+esc(l.rom)+'</div><div class="cn">'+esc(l.cn)+'</div><div class="end"><button class="mini-action" data-open="'+l.id+'">查看解析 ↗</button><button class="mini-action'+(done?" learned":"")+'" data-master="'+l.id+'">'+(done?"✓ 已掌握":"+ 标记掌握")+'</button></div></article>'}).join(""):'<div class="no-results">没有找到匹配的语法。</div>';
$$("[data-master]").forEach(b=>b.addEventListener("click",()=>toggleMaster(Number(b.dataset.master))));
$$("[data-open]").forEach(b=>b.addEventListener("click",()=>openLesson(Number(b.dataset.open))))}
function toggleMaster(id){store.mastered=store.mastered.includes(id)?store.mastered.filter(x=>x!==id):store.mastered.concat(id);save();stats();renderLessons();if($("#detailModal").open)openLesson(id)}
function openLesson(id){const l=lessons.find(x=>x.id===id);if(!l)return;const done=store.mastered.includes(id);$("#modalCat").textContent="N5 / "+String(id).padStart(2,"0")+" · "+l.c;$("#modalBody").innerHTML='<h2>'+esc(l.title)+'</h2><div class="jp">'+esc(l.jp)+'</div><div class="kana">'+esc(l.kana)+'</div><div class="romaji">'+esc(l.rom)+'</div><div class="cn">'+esc(l.cn)+'</div><div class="explain">'+esc(l.note)+'</div><button class="action dark" id="modalMaster">'+(done?"✓ 取消已掌握":"＋ 标记为已掌握")+'</button>';$("#modalMaster").addEventListener("click",()=>toggleMaster(id));if(!$("#detailModal").open)$("#detailModal").showModal()}
function shownWords(){return words.filter(w=>!wordQuery||w.join(" ").toLowerCase().includes(wordQuery))}
function renderFlash(){const list=shownWords();if(!list.length){$("#flashIndex").textContent="NO RESULTS";$("#flashWord").textContent="—";$("#flashAnswer").hidden=true;return}wordIndex=(wordIndex%list.length+list.length)%list.length;const w=list[wordIndex];$("#flashIndex").textContent="CARD "+String(wordIndex+1).padStart(2,"0")+" / "+String(list.length).padStart(2,"0");$("#flashWord").textContent=w[0];$("#flashKana").textContent=w[1];$("#flashRoma").textContent=w[2];$("#flashCn").textContent=w[3];$("#flashAnswer").hidden=!revealed;$("#flashHelp").textContent=revealed?"TAP TO HIDE · 再点隐藏答案":"TAP TO REVEAL · 点击查看答案"}
function renderWords(){const list=shownWords();$("#wordRows").innerHTML=list.map(w=>'<div class="vocab-row"><b>'+esc(w[0])+'</b><span class="kana">'+esc(w[1])+'</span><span class="cn">'+esc(w[3])+'</span></div>').join("")||'<div class="no-results">没有搜索结果。</div>';renderFlash()}
function flip(){revealed=!revealed;renderFlash()}
function moveWord(n){wordIndex+=n;revealed=false;renderFlash()}
function startQuiz(){quiz=[...bank];for(let i=quiz.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[quiz[i],quiz[j]]=[quiz[j],quiz[i]]}quiz=quiz.slice(0,10);step=0;score=0;picked=-1;checked=false;renderQuiz()}
function renderQuiz(){
if(step>=quiz.length){$("#quizMain").innerHTML='<div class="quiz-result"><span class="eyebrow">SESSION COMPLETE</span><div><strong>'+score+'</strong> / '+quiz.length+'</div><h3>お疲れさまでした。</h3><p class="muted">这一轮完成了。错题可返回语法图鉴复习。</p><button class="action dark" id="again">再练一轮 ↗</button></div>';$("#again").addEventListener("click",startQuiz);return}
const q=quiz[step];$("#quizMain").innerHTML='<div class="qtop"><span>QUESTION '+String(step+1).padStart(2,"0")+' / '+quiz.length+'</span><span>已答对 '+score+' 题</span></div><div class="qprogress"><span style="width:'+100*step/quiz.length+'%"></span></div><h2 class="quiz-title">'+esc(q.q)+'</h2><div class="quiz-hint">'+esc(q.hint)+'</div><div class="options">'+q.a.map((a,i)=>'<button class="option" data-choice="'+i+'"><b style="margin-right:8px;color:var(--accent)">'+String.fromCharCode(65+i)+'.</b> '+esc(a)+'</button>').join("")+'</div><div id="feedback"></div><div class="quiz-ctrl"><button class="action dark" id="check" disabled>检查答案</button><button class="action light" id="next" hidden>下一题 →</button></div>';
$$("[data-choice]").forEach(b=>b.addEventListener("click",()=>{if(checked)return;picked=Number(b.dataset.choice);$$("[data-choice]").forEach(e=>e.classList.toggle("selected",Number(e.dataset.choice)===picked));$("#check").disabled=false}));
$("#check").addEventListener("click",()=>{if(checked||picked<0)return;checked=true;const good=picked===q.ok;if(good){score++;store.correct++}store.attempts++;save();stats();$$("[data-choice]").forEach(b=>{const i=Number(b.dataset.choice);b.disabled=true;b.classList.remove("selected");if(i===q.ok)b.classList.add("good");else if(i===picked)b.classList.add("bad")});$("#feedback").innerHTML='<div class="feedback"><b>'+(good?"✓ 正确":"这题再巩固一下")+'</b><br>'+esc(q.why)+'</div>';$("#check").hidden=true;$("#next").hidden=false});
$("#next").addEventListener("click",()=>{step++;picked=-1;checked=false;renderQuiz()})}
$("#themeBtn").addEventListener("click",()=>{prefs.theme=prefs.theme==="dark"?"light":"dark";save();applyPrefs()});
$("#readingBtn").addEventListener("click",()=>{prefs.hideReading=!prefs.hideReading;save();applyPrefs()});
$$("[data-nav],[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.nav||b.dataset.go)));
window.addEventListener("hashchange",()=>go(location.hash.slice(1),false));
$("#lessonSearch").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();renderLessons()});
$("#onlyNew").addEventListener("change",e=>{onlyNew=e.target.checked;renderLessons()});
$("#closeModal").addEventListener("click",()=>$("#detailModal").close());
$("#detailModal").addEventListener("click",e=>{if(e.target===$("#detailModal"))$("#detailModal").close()});
$("#wordSearch").addEventListener("input",e=>{wordQuery=e.target.value.trim().toLowerCase();wordIndex=0;revealed=false;renderWords()});
$("#flash").addEventListener("click",flip);
$("#flash").addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();flip()}});
$("#prevWord").addEventListener("click",()=>moveWord(-1));
$("#nextWord").addEventListener("click",()=>moveWord(1));
document.addEventListener("keydown",e=>{if(!$("#vocab").classList.contains("active")||e.target.closest("input,textarea,button")||$("#detailModal").open)return;if(e.key==="ArrowLeft")moveWord(-1);if(e.key==="ArrowRight")moveWord(1)});
$("#restart").addEventListener("click",startQuiz);
applyPrefs();renderFilters();renderLessons();renderWords();stats();go(location.hash.slice(1),false);
})();