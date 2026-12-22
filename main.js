(() => {
  "use strict";
  const p = window.profile, site = document.querySelector('#site');
  const englishTitle = document.title;
  const viewer = document.querySelector('#viewer'), detail = document.querySelector('#detail');
  let lang=0, selected=-1, expanded=false;
  try { lang = localStorage.getItem('bz-lang')==='zh' ? 1 : 0 } catch {}
  const save = (k,v) => {try { localStorage.setItem(k,v) } catch {}};
  const t = v => Array.isArray(v) ? v[lang] : v;
  const tr = (en,zh) => lang ? zh : en;

  const icon = key => `<svg class="icon" aria-hidden="true"><use href="#${key}"/></svg>`;
  const statuses = {accepted:["Accepted","已录用"], review:["Under review","在审"], submitted:["Submitted","已投稿"]};
  const nav = [
    ["updates",["News","动态"],["News","近期动态"]],
    ["publications",["Publications","论文"],["Publications","学术论文"]]
  ];
  function link(url,label,cls="",name=""){
    if (!url) return "";
    const target=/^https?:|\.pdf$/i.test(url) ? 'target="_blank" rel="noopener noreferrer"' : '';
    const aria=name ? `aria-label="${name}" title="${name}"` : "";
    return `<a href="${url}" ${target} class="${cls}" ${aria}>${label}</a>`;
  }
  const rich = text => text.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>link(url,label));
  const brand = () => `<a class="brand" href="#top">${p.name[0]}</a>`;
  const media = ({slug,title}) => {
    const still='assets/papers/'+slug+'.webp'+(slug==='bridgetac'?'?v=2':'');
    const label=title.split(':')[0]+' · '+tr('Concept animation','原理示意动画');
    return `<div class="paper-art" style="background-image:url('${still}')" role="img" aria-label="${label}">
      <img class="screen" alt="" width="384" height="216" data-gif="assets/papers/inline/${slug}.gif?v=2">
    </div>`;
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let autoplay=!reduced.matches;
  // Keep the poster behind a fresh GIF so the first frames can paint as they arrive.
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!autoplay || !isIntersecting || !target.isConnected)continue;
      observer.unobserve(target);
      target.src=target.dataset.gif;
    }
  },{rootMargin:'140px 0px'});
  function syncPreviews(){
    observer.disconnect();
    for(const image of site.querySelectorAll('img.screen')){
      if(autoplay)observer.observe(image);
      else image.removeAttribute('src');
    }
  }
  site.addEventListener('error',({target})=>{
    if(target.matches?.('img.screen') && target.getAttribute('src')===target.dataset.gif){
      target.removeAttribute('src');
    }
  },true);
  const playbackLabel=()=>autoplay?tr('Pause animations','暂停动图'):tr('Play animations','播放动图');
  function setAutoplay(enabled){
    autoplay=enabled;
    const button=document.querySelector('#playback');
    button.textContent=playbackLabel();
    button.classList.toggle('paused',!autoplay);
    syncPreviews();
  }
  reduced.addEventListener('change',()=>setAutoplay(!reduced.matches));
  viewer.addEventListener('close',()=>detail.replaceChildren());
  const tag = (s,style="") => `<span class="tag ${style}">${s}</span>`;
  const mail = "mailto:"+p.email;
  const wechatLink = (withIcon=false) => p.wechat
    ? `<a class="wechat-link" href="${p.wechat}" aria-haspopup="dialog">${withIcon?icon('wechat'):''}${tr('WeChat','微信')}</a>`
    : '';
  function header(){
    const menu = nav.map(([id,title])=>link('#'+id,t(title))).join('');
    const color = document.documentElement.dataset.theme==='dark';
    const themeLabel= color ? tr("Light mode","浅色模式") : tr("Dark mode","深色模式");
    return `<header class="mast"><div class="wrap topbar">
        ${brand()}<nav class="desktop" aria-label="${tr('Main','主导航')}">${menu}</nav>
        <div class="tools">
          <button id="language" lang="${tr('zh-CN','en')}">${tr('中文','EN')}</button>
          <button id="theme" class="square" title="${themeLabel}" aria-label="${themeLabel}">${icon(color?'sun':'moon')}</button>
          <button id="toggle" class="square" aria-label="${tr("Menu","菜单")}" aria-expanded="false" aria-controls="mobile"><i></i><i></i><i></i></button>
        </div>
      </div>
      <nav id="mobile" hidden>${menu}</nav></header>`;
  }
  function hero(){
    return `<div class="hero"><div class="wrap intro">
      <div class="about">
        <p class="eyebrow">${t(p.fields)}</p>
        <h1 lang="en">${p.name[0]}</h1>
        <p class="chinese" lang="zh-CN">${p.name[1]}</p>
        <div class="bio">
          <p>${rich(t(p.bio))}</p>
          ${p.vision ? `<p><span class="vision">${rich(t(p.vision))}</span></p>` : ''}
        </div>
        <div class="actions">
          ${link(mail,icon('mail')+tr('Email','邮件'),'email',p.email)}
          ${link(p.openReview,icon('cap')+'OpenReview')}
          ${wechatLink(true)}
        </div>
      </div>
      <figure>
        <button id="portrait" aria-label="${tr('Enlarge photo','放大照片')}">
          <img alt="${t(p.avatarAlt)}" fetchpriority="high" src="${p.photo}" width="2160" height="1620">
        </button>
        ${p.photoLocation ? `<figcaption>${icon('pin')}${t(p.photoLocation)}</figcaption>` : ''}
      </figure>
    </div></div>`;
  }
  function section(i,body){
    const [id,,title]=nav[i];
    return `<section id="${id}">${i===0?"":'<h2>'+t(title)+'</h2>'}${body}</section>`;
  }
  function updates(){
    const news=p.news.map(n=>{
      const category=n[3];
      const badge=category[0]==='Acceptance'?' class="acceptance"':'';
      return `<li><time>${n[0].replace('/','.')}</time><div><small${badge}>${t(category)}</small><p>${rich(n[1+lang])}</p></div></li>`;
    }).join('');
    return `<h2>${tr('News','近期动态')}</h2><ul id="entries" class="${expanded?'expanded':''}">${news}</ul>
      ${p.news.length>3?`<button id="show-more" aria-expanded="${expanded}" aria-controls="entries"><span>${expanded?tr('Show less','收起动态'):tr('Show all news','全部动态')}</span>${icon('down')}</button>`:''}`;
  }
  function paper(item){
    const {slug,authors,venue,status,title,cn}=item;
    const venueTag = status === 'accepted' && venue ? tag(venue,"venue") : "";
    const me=p.name[0], lead=authors.includes(me+'*'), projectLead=authors.includes(me+'*†');
    const byline = authors.split(', ').map(author => {
      const name = author.replace(/[*†]+$/, '');
      const marks = author.slice(name.length);
      const label = name === me ? `<strong>${name}</strong>` : name;
      return `<span>${label}${marks ? '<sup>'+marks+'</sup>' : ''}</span>`;
    }).join(', ');
    const buttons=[
      link(item.paper,icon("file")+tr("Paper","论文"),"chip"),
      link(item.project,icon("web")+tr("Project","项目页"),"chip"),
      link(item.code,icon("web")+tr("Code","代码"),"chip"),
      slug==="proxidex"?`<button class="chip" data-cite="${slug}">${icon('copy')}BibTeX</button>`:""
    ].join('');
    return `<article id="${slug}" class="paper ${lead?'first':''} ${status==='accepted'?'accepted':''}">
      ${media(item)}
      <div class="paper-info">
        <div class="tags">${venueTag}${tag(t(statuses[status]),status==='accepted'?'key':'')}${lead?tag(tr("Co-first","共同一作"),"key"):""}${projectLead?tag(tr("Project lead","项目负责人"),"key"):""}</div>
        <h4 lang="en">${item.paper ? link(item.paper,title) : title}</h4>
        ${lang ? `<p class="translated">${cn}</p>` : ""}
        <p class="authors" lang="en">${byline}</p>
        ${buttons ? '<div class="links">'+buttons+'</div>':''}
      </div>
    </article>`
  }
  function research(){
    const groups = p.topics.map((label,i)=>({label:t(label),papers:p.papers.filter(q=>q.topic===i)}));
    const counts = [p.papers.length, ...groups.map(g=>g.papers.length)];
    const filters=[["All","全部"],...p.topics].map((label,i)=>
      `<button aria-pressed="${selected===i-1}" aria-controls="paper-groups" data-topic="${i-1}">${t(label)}<span>${counts[i]}</span></button>`).join("");
    const rows=groups.map(({label,papers},i)=>`
      <div class="paper-group" data-group="${i}" role="group" aria-labelledby="topic-${i}" ${selected!==-1&&selected!==i?'hidden':''}>
        <h3 id="topic-${i}">${label}</h3>
        <div class="papers">${papers.map(paper).join('')}</div>
      </div>`).join('');
    return `<div class="legend"><small>${tr('* Equal contribution · † Project lead','* 共同第一作者 · † 项目负责人')}</small>
      <button id="playback" class="${autoplay?'':'paused'}" aria-controls="paper-groups">${playbackLabel()}</button></div>
      <div class="filters" role="group" aria-label="${tr("Filter by topic","按研究方向筛选")}">${filters}</div>
      <div id="paper-groups">${rows}</div>`;
  }
  function activeNav(){
    let current='#top';
    for(const [id] of nav) if(document.getElementById(id).getBoundingClientRect().top<=innerHeight*.28)current='#'+id;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current='#'+nav[nav.length-1][0];
    document.querySelectorAll('.mast nav a').forEach(a=>a.classList.toggle('current',a.hash===current));
  }
  addEventListener('scroll',activeNav,{passive:true});
  function render(){
    document.documentElement.lang=tr('en','zh-CN');
    document.title=tr(englishTitle, p.name[1]+' ('+p.name[0]+') | 中国科学院自动化研究所 · 机器人学习');
    site.innerHTML=header()+hero()+'<main class="wrap">'+[updates,research].map((body,i)=>section(i,body())).join('')+
      `</main><footer><div class="wrap">${brand()}<small>© ${new Date().getFullYear()} ${t(p.name)}</small>
      <div>${link(p.openReview,'OpenReview')}${wechatLink()}${link(mail,tr('Email','邮件'))}${link('#top',tr('Back to top','回到顶部'))}</div></div></footer>`;
    syncPreviews();
    activeNav();
    viewer.querySelector("button").setAttribute("aria-label",tr("Close","关闭"));
  }
  function openDialog(type,content,label){
    viewer.className=type;
    viewer.setAttribute("aria-label",label || (type==="full"?t(p.name):"BibTeX"));
    detail.innerHTML=content;
    viewer.showModal();
  }
  function menu(open){
    document.querySelector('#toggle').setAttribute('aria-expanded',String(open));
    document.querySelector('#mobile').hidden=!open;
  }
  function citation(slug){
    const q=p.papers.find(paper=>paper.slug===slug);
    const names=q.authors.replace(/[*†]/g,'').split(', ').join(' and ');
    const bib=`@misc{bai2026proxidex,
  title = {{${q.title}}},
  author = {${names}},
  year = {2026},
  eprint = {2609.16586},
  archivePrefix = {arXiv},
  primaryClass = {cs.RO},
  url = {${q.paper}}
}`;
    openDialog("citation",`<h3>BibTeX</h3><textarea aria-label="BibTeX" readonly>${bib}</textarea><button class="chip" id="copy-bib">${tr("Copy BibTeX","复制引用")}</button>`);
  }
  document.addEventListener("click",async e=>{
    const el=e.target.closest('button,a');
    if(e.target===viewer) viewer.close();
    if(el?.id==='toggle'){menu(document.querySelector('#mobile').hidden);return}
    if(!document.querySelector('#mobile').hidden)menu(false);
    if(!el)return;
    if(el.classList.contains('wechat-link')){
      if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !viewer.showModal)return;
      e.preventDefault();
      const label=tr('WeChat QR code','微信二维码');
      openDialog('wechat-qr',`<img src="${p.wechat}" alt="${label}" width="820" height="1214">`,label);
      return;
    }
    if(el.id==='show-more'){
      expanded=!expanded;
      document.querySelector('#entries').classList.toggle('expanded',expanded);
      el.setAttribute('aria-expanded',String(expanded));
      el.querySelector('span').textContent=expanded?tr('Show less','收起动态'):tr('Show all news','全部动态');
    }else if(el.id==="theme"){
      const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
      document.documentElement.dataset.theme=next;save('bz-color',next);
      el.innerHTML=icon(next==='dark'?'sun':'moon');
      el.title=next==='dark'?tr('Light mode','浅色模式'):tr('Dark mode','深色模式');
      el.setAttribute('aria-label',el.title);
    }else if(el.id==="language"){
      const anchor=[...document.querySelectorAll('section,.paper')].reverse().find(n=>n.offsetHeight&&n.getBoundingClientRect().top<=100);
      const dy=anchor?.getBoundingClientRect().top;
      lang=1-lang;save('bz-lang',tr('en','zh'));render();
      if(anchor) window.scrollBy({top:document.getElementById(anchor.id).getBoundingClientRect().top-dy,behavior:'instant'});
      document.querySelector('#language').focus({preventScroll:true});
    }else if(el.id==='portrait'){
      openDialog('full',`<img src="${p.photo}" alt="${t(p.avatarAlt)}">`);
    }else if(el.id==='playback'){
      setAutoplay(!autoplay);
    }else if(el.dataset.topic!==undefined){
      selected=Number(el.dataset.topic);
      document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute("aria-pressed",String(b===el)));
      document.querySelectorAll('[data-group]').forEach(g=>{g.hidden=selected!==-1&&selected!==Number(g.dataset.group)});
    }else if(el.dataset.cite){
      citation(el.dataset.cite);
    }else if(el.id==="copy-bib"){
      const box=detail.querySelector('textarea');box.select();
      let copied=false;
      try {await navigator.clipboard.writeText(box.value);copied=true} catch {copied=document.execCommand("copy")}
      el.textContent=copied?tr("Copied","已复制"):tr("Press Ctrl+C to copy","按 Ctrl+C 复制");
    }
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!document.querySelector('#mobile').hidden){menu(false);document.querySelector('#toggle').focus()}
  });
  render();
  if(location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
})();
