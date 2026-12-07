(() => {
"use strict";
const archive=window.THOUGHTS_ARCHIVE, categories=archive.categories, entries=archive.entries;
const $=id=>document.getElementById(id), main=$("main");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cat=id=>categories.find(c=>c.id===id), recordURL=e=>"#/record/"+encodeURIComponent(e.id);
const norm=v=>String(v??"").normalize("NFKC").toLocaleLowerCase();
const searchText=e=>norm([e.title,e.summary,e.date,e.version,cat(e.category)?.title,cat(e.category)?.english,...(e.tags||[]),...(e.body||[]).flatMap(b=>[b.text,...(b.items||[])])].join(" "));
const matches=(e,q)=>norm(q).trim().split(/\s+/).every(t=>searchText(e).includes(t));
const byDate=(a,b)=>String(b.date||"").localeCompare(String(a.date||""))||String(a.title).localeCompare(String(b.title),"ko");
const tagsFor=pool=>[...new Set(pool.flatMap(e=>e.tags||[]))].sort((a,b)=>a.localeCompare(b,"ko"));
const routeURL=(path,params={})=>{const q=new URLSearchParams();Object.entries(params).forEach(([k,v])=>{if(v&&!(k==="sort"&&v==="new"))q.set(k,v)});return "#"+path+(q.size?"?"+q.toString():"")};
const tagURL=t=>routeURL("/all",{tag:t});
function empty(title,desc){return '<div class="empty"><strong>'+esc(title)+'</strong><p>'+esc(desc)+'</p></div>'}
function nav(path,tag){
 const all=path==="/"||path==="/all";
 return '<aside class="archive-nav"><h2>분류</h2><nav class="category-list" aria-label="기록 분류">'+[{id:"all",title:"전체 기록"},...categories].map(c=>{const active=c.id==="all"?all:path==="/"+c.id;const count=c.id==="all"?entries.length:entries.filter(e=>e.category===c.id).length;return '<a class="category-link'+(active?' active':'')+'" '+(active?'aria-current="page" ':'')+'href="'+(c.id==="all"?"#/all":"#/"+encodeURIComponent(c.id))+'"><span class="category-name">'+esc(c.title)+'</span><span class="category-count">'+count+'</span></a>'}).join("")+'</nav>'+ (tagsFor(entries).length?'<nav class="nav-tags" aria-label="주제"><h2>주제</h2>'+tagsFor(entries).map(t=>'<a '+(tag===t?'class="active" aria-current="true" ':'')+'href="'+esc(tagURL(t))+'">'+esc(t)+'</a>').join("")+'</nav>':'')+'</aside>';
}
function record(e){
 const c=cat(e.category);
 return '<article class="record"><div><h2 class="record-title"><a href="'+recordURL(e)+'">'+esc(e.title)+'</a></h2>'+(e.summary?'<p class="record-summary">'+esc(e.summary)+'</p>':'')+'<div class="record-meta">'+(c?'<a href="#/'+encodeURIComponent(c.id)+'">'+esc(c.title)+'</a>':'')+(e.version?'<span>'+esc(e.version)+'</span>':'')+(e.tags||[]).map(t=>'<a href="'+esc(tagURL(t))+'">#'+esc(t)+'</a>').join("")+'</div></div><time class="record-date" datetime="'+esc(e.date||"")+'">'+esc(e.date||"")+'</time></article>';
}
function listing(path,params){
 const c=cat(path.slice(1)), pool=entries.filter(e=>!c||e.category===c.id), tags=tagsFor(pool);
 const title=c?c.title:"아카이브", desc=c?c.description:"철학 저작과 명제, 사유의 과정과 아직 답하지 않은 의문을 기록합니다.";
 main.innerHTML='<div class="archive-layout">'+nav(path,params.get("tag"))+'<section class="archive-content" aria-labelledby="page-title"><h1 id="page-title" class="page-title">'+esc(title)+'</h1><p class="page-description">'+esc(desc)+'</p><form class="search-form" id="search-form" role="search"><label class="sr-only" for="filter-query">기록 검색</label><input id="filter-query" class="search-field" type="search" placeholder="제목, 본문, 주제 검색" autocomplete="off"><button class="search-submit" type="submit">검색</button></form><div class="filterbar"><div class="result-info"><span id="record-count" class="result-count" aria-live="polite"></span><span id="result-query" class="result-query"></span><button id="reset" class="reset" type="button" hidden>초기화</button></div><div class="filters"><label class="sr-only" for="filter-tag">주제</label><select id="filter-tag" '+(tags.length?'':'hidden')+'><option value="">모든 주제</option>'+tags.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join("")+'</select><label class="sr-only" for="filter-sort">정렬</label><select id="filter-sort"><option value="new">최신순</option><option value="old">오래된순</option><option value="title">제목순</option></select></div></div><div id="records" class="records"></div></section></div>';
 const input=$("filter-query"), tag=$("filter-tag"), sort=$("filter-sort");
 input.value=params.get("q")||"";tag.value=tags.includes(params.get("tag"))?params.get("tag"):"";sort.value=["new","old","title"].includes(params.get("sort"))?params.get("sort"):"new";
 function update(sync){
  const q=input.value.trim(), t=tag.value, s=sort.value;
  const found=pool.filter(e=>(!t||(e.tags||[]).includes(t))&&matches(e,q));
  found.sort(s==="title"?(a,b)=>String(a.title).localeCompare(String(b.title),"ko"):s==="old"?(a,b)=>byDate(b,a):byDate);
  $("record-count").textContent=found.length+"개의 기록";$("result-query").textContent=[q?'“'+q+'”':"",t?'#'+t:""].filter(Boolean).join(" · ");
  $("reset").hidden=!(q||t||s!=="new");
  $("records").innerHTML=found.length?found.map(record).join(""):empty(pool.length?"일치하는 기록이 없습니다.":"등록된 기록이 없습니다.",pool.length?"검색어 또는 주제 조건을 변경해 보세요.":"");
  document.querySelectorAll(".nav-tags a").forEach(a=>{const active=a.getAttribute("href")===tagURL(t)&&!!t;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")});
  if(sync)history.replaceState(null,"",routeURL(path,{q,tag:t,sort:s}));
 }
 $("search-form").addEventListener("submit",e=>{e.preventDefault();update(true)});
 input.addEventListener("input",()=>update(true));tag.addEventListener("change",()=>update(true));sort.addEventListener("change",()=>update(true));
 $("reset").addEventListener("click",()=>{input.value="";tag.value="";sort.value="new";update(true);input.focus()});
 update(false);
}
function block(b,i){
 const t=esc(b.text);
 switch(b.type){case "heading":return '<h2 id="section-'+i+'">'+t+'</h2>';case "quote":return "<blockquote>"+t+"</blockquote>";case "list":return "<ul>"+(b.items||[]).map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>";default:return "<p>"+t+"</p>"}
}
let toastTimer;
function toast(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2500)}
function reader(id,params){
 const e=entries.find(x=>x.id===id);
 if(!e){notFound("기록을 찾을 수 없습니다.");return}
 const c=cat(e.category), body=e.body||[], headings=body.map((b,i)=>({...b,i})).filter(b=>b.type==="heading");
 const siblings=entries.filter(x=>x.category===e.category).sort(byDate), idx=siblings.findIndex(x=>x.id===e.id), prev=siblings[idx+1], next=siblings[idx-1];
 main.innerHTML='<div class="reader-layout"><article class="reader"><header class="reader-header"><a class="back" href="#/'+(c?encodeURIComponent(c.id):"all")+'">← '+esc(c?.title||"전체 기록")+'</a><div class="reader-category">'+esc(c?.title||"기록")+'</div><h1>'+esc(e.title)+'</h1>'+(e.summary?'<p class="reader-summary">'+esc(e.summary)+'</p>':'')+'<div class="reader-meta"><time datetime="'+esc(e.date||"")+'">'+esc(e.date||"")+'</time>'+(e.version?'<span>'+esc(e.version)+'</span>':'')+(e.tags||[]).map(t=>'<a href="'+esc(tagURL(t))+'">#'+esc(t)+'</a>').join("")+'<button class="copy-link" id="copy-link" type="button">링크 복사</button></div></header><div id="article-body" class="article-body">'+(body.length?body.map(block).join(""):empty("본문이 없습니다.",""))+'</div><nav class="reader-end" aria-label="이전 및 다음 기록">'+(prev?'<a href="'+recordURL(prev)+'">← '+esc(prev.title)+'</a>':'<span></span>')+(next?'<a href="'+recordURL(next)+'">'+esc(next.title)+' →</a>':'')+'</nav></article><aside class="reader-aside"><div class="reader-tools"><span>글자 크기</span><button class="text-button" id="font-down" type="button" aria-label="글자 크기 줄이기">−</button><button class="text-button" id="font-up" type="button" aria-label="글자 크기 늘리기">+</button><button class="text-button" id="print" type="button">인쇄</button></div>'+(headings.length?'<nav aria-label="본문 목차"><h2>목차</h2><ol class="toc-list">'+headings.map(b=>'<li><a data-section="section-'+b.i+'" href="'+esc(routeURL("/record/"+encodeURIComponent(e.id),{section:"section-"+b.i}))+'">'+esc(b.text)+'</a></li>').join("")+'</ol></nav>':'')+'</aside></div>';
 let font=18;try{font=Number(localStorage.getItem("thoughts-reader-size"))||18}catch{}font=Math.min(24,Math.max(15,font));
 function setFont(n){font=Math.max(15,Math.min(24,n));$("article-body").style.setProperty("--reader-size",font+"px");$("font-down").disabled=font<=15;$("font-up").disabled=font>=24;try{localStorage.setItem("thoughts-reader-size",String(font))}catch{}}
 setFont(font);$("font-down").addEventListener("click",()=>setFont(font-1));$("font-up").addEventListener("click",()=>setFont(font+1));$("print").addEventListener("click",()=>window.print());
 $("copy-link").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);toast("링크를 복사했습니다.")}catch{window.prompt("링크를 복사해 주세요.",location.href)}});
 document.querySelectorAll("[data-section]").forEach(a=>a.addEventListener("click",ev=>{ev.preventDefault();history.replaceState(null,"",a.getAttribute("href"));$(a.dataset.section)?.scrollIntoView({block:"start"})}));
 const section=params.get("section");if(/^section-\d+$/.test(section||""))requestAnimationFrame(()=>$(section)?.scrollIntoView({block:"start"}));
}
function about(){main.innerHTML='<article class="about"><h1>Thoughts</h1><p>철학 저작과 명제, 사유의 과정, 미답의 의문을 보존하는 개인 아카이브입니다.</p><h2>기록의 구성</h2><ul>'+categories.map(c=>'<li><a href="#/'+encodeURIComponent(c.id)+'">'+esc(c.title)+'</a> — '+esc(c.description)+'</li>').join("")+'</ul><h2>열람</h2><p>전체 색인에서 제목과 본문을 검색하거나 분류 및 주제로 기록을 탐색할 수 있습니다. 개별 기록의 링크를 복사하여 다시 열람하거나 인용할 수 있습니다.</p></article>'}
function notFound(msg){main.innerHTML='<article class="about"><h1>'+esc(msg)+'</h1><p><a href="#/all">전체 기록으로 돌아가기</a></p></article>'}
function route(){
 const [raw,query=""]=(location.hash.slice(1)||"/").split("?",2), path=raw||"/", params=new URLSearchParams(query);
 let title="아카이브", active="/";
 if(path==="/"||path==="/all"||cat(path.slice(1))){listing(path,params);title=cat(path.slice(1))?.title||title}
 else if(path.startsWith("/record/")){let id="";try{id=decodeURIComponent(path.slice(8))}catch{}title=entries.find(e=>e.id===id)?.title||"기록";reader(id,params)}
 else if(path==="/about"){active="/about";title="소개";about()}
 else {title="페이지를 찾을 수 없습니다.";active="";notFound(title)}
 document.querySelectorAll("[data-route]").forEach(a=>{const yes=a.dataset.route===active;a.classList.toggle("active",yes);if(yes)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 document.title=title+" — Thoughts";window.scrollTo(0,0);
}
function openSearch(){if($("filter-query")){$("filter-query").focus();return}location.hash="/all";requestAnimationFrame(()=>{$("filter-query")?.focus()})}
$("search-launch").addEventListener("click",openSearch);
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openSearch()}});
document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();main.focus()});
function setTheme(theme){theme=theme==="dark"?"dark":"light";document.documentElement.dataset.theme=theme;const dark=theme==="dark";$("theme").innerHTML=dark?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 15.3A8.8 8.8 0 0 1 8.7 4a8.7 8.7 0 1 0 11.3 11.3Z"/></svg>';$("theme").setAttribute("aria-label",dark?"라이트 모드로 전환":"다크 모드로 전환");try{localStorage.setItem("thoughts-theme",theme)}catch{}}
$("theme").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
window.addEventListener("hashchange",route);setTheme(document.documentElement.dataset.theme);route();
})();