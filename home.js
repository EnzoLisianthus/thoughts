/* Home is an editorial index, not a separate content database. */
window.renderThoughtsHome = function ({pages,map,data,esc,url,indexURL,link,main}) {
  const kind=k=>pages.filter(p=>p.kind===k);
  const work=map.get("work")||pages.find(p=>p.kind==="work");
  const preface=map.get("preface");
  const parts=kind("part"), terms=kind("term");
  const count=k=>kind(k).length;
  const jump=(id,label)=>map.has(id)?link(id,label):"";
  const num= n=>String(n).padStart(2,"0");
  const topics=[
    ["chapter","철학체계 본문","장"],["proposition","핵심 명제","개"],["maxim","한문 명제","개"],
    ["term","핵심 용어","개"],["appendix","부록","편"],["motto","통합 모토","개"]
  ];
  let recent=[];try{recent=JSON.parse(localStorage.getItem("thoughts-recent")||"[]")}catch{}
  if(!Array.isArray(recent))recent=[];
  recent=recent.filter(r=>r&&map.has(r.id)).slice(0,4);
  const recentHtml=recent.length?'<section class="home-resume" aria-labelledby="recent-title"><div class="home-section-head"><h2 id="recent-title">최근 열람</h2><button type="button" class="text-button" id="clear-recent">기록 지우기</button></div><ul class="home-links">'+recent.map(r=>'<li>'+link(r.id,null,r.at)+'<small>'+esc(r.at&&/^p\d+-\d+$/.test(r.at)?"§"+r.at.slice(1).replace("-","."):"다시 읽기")+'</small></li>').join("")+'</ul></section>':"";
  const partRow=(p,i)=>'<details class="home-part"><summary><span class="part-num">'+num(i+1)+'</span><span class="part-name">'+esc(p.title.replace(/^제\d+부\.\s*/,""))+'</span><span class="part-count">'+(p.children||[]).length+'장</span></summary><div class="part-children"><a class="part-overview" href="'+esc(url(p.id))+'">제'+(i+1)+'부 전체 보기</a><ul>'+ (p.children||[]).map(id=>map.get(id)).filter(Boolean).map(c=>'<li>'+link(c.id)+'</li>').join("")+'</ul></div></details>';
  const midpoint=Math.ceil(parts.length/2);
  const partColumns=[parts.slice(0,midpoint),parts.slice(midpoint)];
  const intro=work?'<p class="home-kicker">철학 저작 · 문헌 아카이브</p><h1>'+esc(work.title)+'</h1><p class="home-subtitle">인간 존재와 옳음의 추구에 관한 통합적 개방철학</p><p class="home-abstract">실재와 허, 앎과 무지, 옳음과 자기검증, 삶과 행복, 사랑과 책임을 인간 존재의 서로 다른 영역으로 이해하면서도 이를 하나의 철학적 세계로 통합하는 개방형 철학체계를 탐구합니다.</p>':'<h1>Thoughts</h1><p class="home-subtitle">철학 문헌과 명제를 탐색하는 아카이브</p>';
  main.innerHTML='<div class="home-page"><div class="home-intro"><section class="home-title">'+intro+(work?'<div class="home-primary"><a class="read-link" href="'+esc(url(work.id))+'">저작 열기 <span aria-hidden="true">→</span></a><a href="#/index">전체 색인</a></div>':'')+'</section><section class="home-start" aria-labelledby="start-title"><h2 id="start-title">처음 읽는 분께</h2><p>결론에 동의하는 것과 그 사유를 이해하는 것은 서로 다른 문제입니다.</p><ol class="start-list">'+[["preface","독해를 위한 서문","철학의 독해 기준과 용어"],["introduction","서론","철학은 무엇을 탐구하는가"],["appendix-g","핵심 명제 색인","명제와 본문의 대응 관계"]].filter(([id])=>map.has(id)).map(([id,title,desc],i)=>'<li><span class="step-num">'+num(i+1)+'</span><div>'+link(id,title)+'<p>'+esc(desc)+'</p></div></li>').join("")+'</ol></section></div><section class="home-search-section" aria-labelledby="home-search-title"><div><h2 id="home-search-title">문헌 검색</h2><p>제목과 본문, 한문 명제, 문단 번호까지 검색할 수 있습니다.</p></div><form id="home-search" role="search" aria-label="홈 문헌 검색"><label for="home-query" class="sr">검색어</label><input id="home-query" type="search" placeholder="예: 가치의 독립성, 求眞不畏自否, §35.001"><button type="submit">검색</button></form></section>'+recentHtml+(pages.length?'<div class="home-library"><section class="home-catalog" aria-labelledby="catalog-title"><div class="home-section-head"><h2 id="catalog-title">철학체계 목차</h2><span>'+parts.length+'부 '+count("chapter")+'장</span></div><div class="catalog-controls"><button type="button" id="expand-parts" class="text-button">모두 펼치기</button><button type="button" id="collapse-parts" class="text-button">모두 접기</button></div><div class="part-columns">'+partColumns.map((col,j)=>'<div>'+col.map((p,i)=>partRow(p,j*midpoint+i)).join("")+'</div>').join("")+'</div><div class="home-end-links">'+jump("preface","서문")+' '+jump("conclusion","결론")+' <a href="'+esc(indexURL("","appendix"))+'">전체 부록</a></div></section><aside class="home-aside" aria-label="명제와 개념 색인"><section><div class="home-section-head"><h2>색인</h2><a href="#/index">전체 보기</a></div><ul class="home-links">'+topics.map(([k,t,unit])=>'<li><a href="'+esc(indexURL("",k))+'">'+esc(t)+'</a><small>'+count(k)+unit+'</small></li>').join("")+'</ul></section><section><div class="home-section-head"><h2>핵심 용어</h2></div><ul class="term-list">'+terms.map(t=>'<li>'+link(t.id)+'</li>').join("")+'</ul></section>'+(map.has("maxims")?'<section><div class="home-section-head"><h2>한문 명제집</h2></div><p class="home-aside-desc">철학적 명제와 인간적 모토를 함께 열람합니다.</p><ul class="home-links"><li>'+link("maxims","한문 명제집 전체")+'</li>'+["motto-philosophy","motto-human"].filter(id=>map.has(id)).map(id=>'<li>'+link(id)+'</li>').join("")+'</ul></section>':'')+'</aside></div>':'<p class="empty">등록된 문헌이 없습니다.</p>')+'</div>';
  const form=document.getElementById("home-search");
  form.addEventListener("submit",e=>{e.preventDefault();location.hash=indexURL(document.getElementById("home-query").value.trim()).slice(1)});
  document.getElementById("expand-parts")?.addEventListener("click",()=>main.querySelectorAll(".home-part").forEach(d=>d.open=true));
  document.getElementById("collapse-parts")?.addEventListener("click",()=>main.querySelectorAll(".home-part").forEach(d=>d.open=false));
  document.getElementById("clear-recent")?.addEventListener("click",()=>{try{localStorage.removeItem("thoughts-recent")}catch{}main.querySelector(".home-resume")?.remove();document.getElementById("home-query").focus()});
};
