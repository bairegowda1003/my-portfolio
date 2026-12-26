(() => {
 const root=document.documentElement;
 const toggle=document.querySelector('#theme-toggle');
 let theme;try{theme=localStorage.getItem('portfolio-theme')}catch{}
 if(theme==='light')root.dataset.theme=theme;
 function updateTheme(){const light=root.dataset.theme==='light';toggle.textContent=light?'☾':'☼';toggle.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');}
 updateTheme();
 toggle.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('portfolio-theme',root.dataset.theme)}catch{};updateTheme()});
 const menu=document.querySelector('#menu-btn'),links=document.querySelector('#navlinks');
 menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));links.classList.toggle('open',!open);menu.textContent=open?'☰':'×'});
 links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');links.classList.remove('open');menu.textContent='☰'}));
 const resume=document.querySelector('.resume-pop');
 document.addEventListener('click',(ev)=>{if(!resume.contains(ev.target))resume.removeAttribute('open')});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&resume.open){resume.open=false;resume.querySelector('summary').focus({preventScroll:true})}});
 resume.querySelectorAll('a[download]').forEach(a=>a.addEventListener('click',()=>{window.setTimeout(()=>{resume.open=false},120)}));
 const filters=[...document.querySelectorAll('.filter')],cards=[...document.querySelectorAll('.other-card')],count=document.querySelector('#filter-count');
 filters.forEach(f=>f.addEventListener('click',()=>{filters.forEach(x=>x.setAttribute('aria-pressed',String(x===f)));const c=f.dataset.filter;let n=0;cards.forEach(card=>{const visible=c==='all'||card.dataset.categories.split(' ').includes(c);card.hidden=!visible;if(visible)n++});count.textContent=n+' projects shown'}));
 const dialog=document.querySelector('#case-dialog'), title=document.querySelector('#dialog-title'),body=document.querySelector('#dialog-body'),close=document.querySelector('#dialog-close');let previous;
 document.querySelectorAll('[data-case]').forEach(button=>button.addEventListener('click',()=>{const template=document.querySelector('#case-'+button.dataset.case);if(!template)return;previous=button;title.textContent=button.dataset.title;body.replaceChildren(template.content.cloneNode(true));dialog.showModal();document.body.classList.add('dialog-open');dialog.scrollTop=0;close.focus()}));
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');if(previous)previous.focus()});
 if('IntersectionObserver' in window){const nav=[...links.querySelectorAll('a')];const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){nav.forEach(a=>a.removeAttribute('aria-current'));const a=nav.find(a=>a.getAttribute('href')==='#'+(e.target.id==='other-projects'?'projects':e.target.id));if(a)a.setAttribute('aria-current','true')}})},{rootMargin:'-22% 0px -65% 0px'});document.querySelectorAll('main section[id]').forEach(s=>obs.observe(s))}
})();

// Motion, constellation and interactive focus areas.
(() => {
  const root = document.documentElement, motion = document.getElementById('motion-toggle');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  try{ if(localStorage.getItem('bg-motion')==='paused')paused=true }catch{}
  const revealItems = [...document.querySelectorAll('.reveal-item')];
  let revealObserver;
  function show(element){ element.classList.add('is-visible'); if(revealObserver)revealObserver.unobserve(element); }
  function setMotion(){
    root.classList.toggle('motion-paused',paused);
    motion.setAttribute('aria-pressed',String(paused));
    motion.setAttribute('aria-label',paused?'Resume animation':'Pause animation');
    motion.title=paused?'Resume animation':'Pause animation';
    motion.textContent=paused?'▶':'Ⅱ';
    if(paused){root.classList.remove('motion-enabled');revealItems.forEach(show)}
    else if('IntersectionObserver' in window){root.classList.add('motion-enabled')}
    try{localStorage.setItem('bg-motion',paused?'paused':'active')}catch{}
  }
  if('IntersectionObserver' in window && !paused){
    root.classList.add('motion-enabled');
    // Only modest stagger per visual row; every item becomes readable in under a second.
    revealItems.forEach((item,i)=>item.style.setProperty('--stagger',(i%3)*65+'ms'));
    revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)show(e.target)}),{threshold:0.10,rootMargin:'0px 0px 25px 0px'});
    revealItems.forEach(item=>revealObserver.observe(item));
    // On late hash navigation, ensure any visited section is readable even when fast-scrolling.
    document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',()=>{
      const target=document.getElementById(link.getAttribute('href').slice(1));
      if(target)target.querySelectorAll('.reveal-item').forEach(show);
    }));
  }else revealItems.forEach(show);
  setMotion();
  motion.addEventListener('click',()=>{paused=!paused;setMotion(); if(!paused)startNetwork();else stopNetwork()});
  reduced.addEventListener?.('change',e=>{if(e.matches){paused=true;setMotion();stopNetwork()}});

  // Correct statistic values are deliberately static; only their containers animate.
  const progress=document.getElementById('page-progress');
  let scrollPending=false;
  function progressUpdate(){const total=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);progress.style.width=Math.min(100,window.scrollY/total*100)+'%';scrollPending=false}
  window.addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(progressUpdate)}},{passive:true});
  window.addEventListener('resize',progressUpdate);progressUpdate();

  const focusData={
    software:{label:'SOFTWARE DEVELOPMENT',description:'Full-stack applications, REST APIs and database-driven workflows.',href:'#other-projects'},
    ai:{label:'AI & MACHINE LEARNING',description:'Document-grounded RAG systems, NLP and computer vision experiments.',href:'#projects'},
    security:{label:'CYBERSECURITY & CLOUD',description:'Cloud posture management, zero-trust prototypes and authorized security assessment.',href:'#projects'}
  };
  const focusStage=document.querySelector('.identity-stage');
  const nodeButtons=[...document.querySelectorAll('.orbit-node')];
  const box=document.querySelector('.focus-console');
  nodeButtons.forEach(node=>node.addEventListener('click',()=>{
    const key=node.dataset.focus, data=focusData[key];
    if(!data)return;
    nodeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===node)));
    focusStage.dataset.focus=key;
    document.getElementById('focus-label').textContent=data.label;
    document.getElementById('focus-description').textContent=data.description;
    document.getElementById('focus-link').setAttribute('href',data.href);
    if(!paused){box.classList.remove('flash');void box.offsetWidth;box.classList.add('flash')}
  }));
  // Gentle pointer-reactive highlights, never required for navigation or content.
  if(window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.querySelectorAll('.interactive-card').forEach(card=>{
      card.addEventListener('pointermove',e=>{
        if(paused||reduced.matches)return;
        const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
        card.style.setProperty('--mx',(x*100)+'%');card.style.setProperty('--my',(y*100)+'%');
        card.style.setProperty('--rx',((.5-y)*2.6)+'deg');card.style.setProperty('--ry',((x-.5)*2.6)+'deg');
        if(!card.classList.contains('lead-project'))card.classList.add('tilting');
      });
      card.addEventListener('pointerleave',()=>card.classList.remove('tilting'));
    });
  }
  // Lightweight canvas constellation; animated only when the hero is visible.
  const canvas=document.getElementById('hero-network'), hero=document.querySelector('#home'),ctx=canvas.getContext('2d');
  let width=0,height=0,points=[],frame=0,heroVisible=true,last=0;
  let pointer={x:-9999,y:-9999};
  function resizeNetwork(){
    if(!ctx)return;
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);
    width=rect.width;height=rect.height;canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=width<620?17:34;
    // Stable spatial distribution; positions remain softly animated.
    points=Array.from({length:count},(_,i)=>({x:(Math.sin((i+1)*73.21)*.5+.5)*width,y:(Math.sin((i+1)*131.52)*.5+.5)*height,vx:Math.sin(i*1.7)*.11,vy:Math.cos(i*2.5)*.09,r:i%6===0?2.1:1.2}));
    drawNetwork(0,true);
  }
  function drawNetwork(time,still=false){
    if(!ctx||!width||!height)return;
    const dt=still?0:Math.min(2,(time-last)/16.67||1);last=time;
    ctx.clearRect(0,0,width,height);
    const light=root.dataset.theme==='light';
    const c1=light?'35,126,154':'78,210,223',c2=light?'89,82,171':'160,142,255';
    for(const p of points){if(!still){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<0||p.x>width)p.vx*=-1;if(p.y<0||p.y>height)p.vy*=-1}}
    for(let i=0;i<points.length;i++){
      const p=points[i];
      for(let j=i+1;j<points.length;j++){
        const q=points[j],d=Math.hypot(p.x-q.x,p.y-q.y);
        if(d<150){ctx.strokeStyle='rgba('+c1+','+((1-d/150)*.19)+')';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
      }
      const pd=Math.hypot(p.x-pointer.x,p.y-pointer.y);
      if(pd<130){ctx.strokeStyle='rgba('+c2+','+((1-pd/130)*.28)+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke()}
      ctx.fillStyle='rgba('+(i%5===0?c2:c1)+','+(i%5===0?.68:.43)+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
    }
  }
  function animateNetwork(t){frame=0;if(paused||!heroVisible||document.hidden)return;drawNetwork(t);frame=requestAnimationFrame(animateNetwork)}
  function startNetwork(){if(!paused&&heroVisible&&!document.hidden&&!frame&&ctx){last=performance.now();frame=requestAnimationFrame(animateNetwork)}}
  function stopNetwork(){if(frame)cancelAnimationFrame(frame);frame=0;drawNetwork(0,true)}
  if(ctx){
    resizeNetwork();window.addEventListener('resize',resizeNetwork,{passive:true});
    if('ResizeObserver' in window)new ResizeObserver(resizeNetwork).observe(hero);
    hero.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top},{passive:true});hero.addEventListener('pointerleave',()=>pointer={x:-9999,y:-9999});
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;if(heroVisible)startNetwork();else stopNetwork()},{threshold:0}).observe(hero);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopNetwork();else startNetwork()});
    startNetwork();
  }
})();

// Expand the project archive only when requested, with deep links preserved.
(() => {
  const archive = document.getElementById('other-projects');
  const more = document.getElementById('more-projects-toggle');
  const less = document.getElementById('less-projects-toggle');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function openArchive(scroll=false) {
    archive.hidden = false;
    more.setAttribute('aria-expanded','true');
    more.innerHTML = 'Show fewer projects <span class="more-arrow" aria-hidden="true">↓</span>';
    archive.querySelectorAll('.reveal-item').forEach(item => item.classList.add('is-visible'));
    if(scroll) requestAnimationFrame(()=>archive.scrollIntoView({behavior:(reduced.matches||document.documentElement.classList.contains('motion-paused'))?'auto':'smooth',block:'start'}));
  }
  function closeArchive(scroll=false) {
    archive.hidden = true;
    more.setAttribute('aria-expanded','false');
    more.innerHTML = 'More projects <span class="more-count">10</span><span class="more-arrow" aria-hidden="true">↓</span>';
    if(location.hash==='#other-projects')history.replaceState(null,'','#projects');
    if(scroll){more.focus({preventScroll:true});document.getElementById('projects').scrollIntoView({behavior:(reduced.matches||document.documentElement.classList.contains('motion-paused'))?'auto':'smooth',block:'start'});}
  }
  more.hidden = less.hidden = false;
  if(location.hash==='#other-projects')openArchive();else closeArchive();
  more.addEventListener('click',()=>archive.hidden?openArchive(true):closeArchive(true));
  less.addEventListener('click',()=>closeArchive(true));
  document.addEventListener('click',e => {
    const link=e.target.closest('a[href="#other-projects"]');
    if(link && archive.hidden) openArchive();
  });
  window.addEventListener('hashchange',()=>{if(location.hash==='#other-projects')openArchive();});

  // Downloaded or local preview: prepare a mail draft, never claim delivery.
  const form=document.getElementById('contact-form');
  const draftLink=document.getElementById('email-draft-link');
  const feedback=document.getElementById('form-feedback');
  if(location.protocol==='file:' || ['localhost','127.0.0.1','0.0.0.0'].includes(location.hostname) || document.querySelector('meta[name="portfolio-preview"]')){
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const data=new FormData(form);
      if(String(data.get('bot-field')||'').trim())return;
      const subject='Portfolio enquiry from '+data.get('name');
      const body='Name: '+data.get('name')+'\nEmail: '+data.get('email')+'\n\n'+data.get('message');
      draftLink.href='mailto:bairegowda1003@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      feedback.textContent='Preview mode: your message has not been sent. Open the email draft to send it yourself.';
      feedback.hidden=false;draftLink.hidden=false;draftLink.focus();
    });
  }
})();

// V4 enhancements: optional utilities, truthful GitHub activity, and accessible project diagrams.
(() => {
  const root=document.documentElement;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionAllowed=()=>!reduced.matches&&!root.classList.contains('motion-paused');
  const hero=document.getElementById('home');
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    hero.addEventListener('pointermove',e=>{
      if(!motionAllowed())return;
      const rect=hero.getBoundingClientRect();
      hero.style.setProperty('--spot-x',Math.max(0,e.clientX-rect.left)+'px');
      hero.style.setProperty('--spot-y',Math.max(0,e.clientY-rect.top)+'px');
    },{passive:true});
  }
  const statNodes=[...document.querySelectorAll('.stat [data-count]')];
  function finalStat(el){el.textContent=Number(el.dataset.count).toFixed(Number(el.dataset.decimals||0));}
  function animateStat(el){
    if(el.dataset.counted)return;
    el.dataset.counted='yes';el.setAttribute('aria-label',el.dataset.count);
    if(!motionAllowed()){finalStat(el);return}
    const value=Number(el.dataset.count),decimals=Number(el.dataset.decimals||0),begin=performance.now();
    const from=Math.max(decimals?value*.7:1,value*.66);
    function frame(now){
      if(!motionAllowed()){finalStat(el);return}
      const t=Math.min(1,(now-begin)/850),ease=1-Math.pow(1-t,3);
      el.textContent=(from+(value-from)*ease).toFixed(decimals);
      if(t<1)requestAnimationFrame(frame);else finalStat(el);
    }
    requestAnimationFrame(frame);
  }
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){animateStat(e.target);io.unobserve(e.target)}
    }),{threshold:.65});
    statNodes.forEach(e=>io.observe(e));
  }else statNodes.forEach(finalStat);
  document.getElementById('motion-toggle').addEventListener('click',()=>{if(!motionAllowed())statNodes.forEach(finalStat)});

  document.getElementById('dialog-body').addEventListener('click',event=>{
    const selected=event.target.closest('.arch-node');
    if(!selected)return;
    const diagram=selected.closest('.interactive-architecture');
    diagram.querySelectorAll('.arch-node').forEach(node=>node.setAttribute('aria-pressed',String(node===selected)));
    diagram.querySelector('.architecture-detail').textContent=selected.dataset.description;
  });

  const commandDialog=document.getElementById('command-dialog');
  const quickDialog=document.getElementById('quick-dialog');
  const terminalDialog=document.getElementById('terminal-dialog');
  const dialogs=[commandDialog,quickDialog,terminalDialog];
  const previously=new WeakMap(), nextAction=new WeakMap();
  function openUtility(dialog,focus){
    if(dialog.open)return;
    if(document.querySelector('dialog[open]'))return; // never stack modal dialogs
    previously.set(dialog,document.activeElement);
    dialog.showModal();
    document.body.classList.add('dialog-open');
    if(focus)requestAnimationFrame(()=>{if(dialog.open)focus.focus()});
  }
  function closeUtility(dialog,action){
    if(!dialog.open){if(action)action();return}
    if(action)nextAction.set(dialog,action);
    dialog.close();
  }
  dialogs.forEach(dialog=>{
    dialog.querySelector('.utility-close').addEventListener('click',()=>closeUtility(dialog));
    dialog.addEventListener('click',e=>{if(e.target===dialog)closeUtility(dialog)});
    dialog.addEventListener('close',()=>{
      const next=nextAction.get(dialog);nextAction.delete(dialog);
      if(!document.querySelector('dialog[open]'))document.body.classList.remove('dialog-open');
      if(next)next();else previously.get(dialog)?.focus({preventScroll:true});
    });
  });
  function navigate(id){
    // Reuse the site's actual section links; hidden archive is expanded by its click handler.
    const link=document.querySelector('a[href="#'+id+'"]');
    if(link){link.click();return}
    location.hash=id;
  }
  function resumeMenu(){
    navigate('home');
    const d=document.querySelector('.resume-pop');
    d.open=true;d.querySelector('summary').focus({preventScroll:true});
  }
  function caseStudy(key){
    const button=document.querySelector('[data-case="'+key+'"]');
    if(button)button.click();
  }
  const commands=[
    ['Home','Section',()=>navigate('home'),'intro profile'],
    ['About Me','Section',()=>navigate('about'),'education bio'],
    ['Technical Skills','Section',()=>navigate('skills'),'programming full stack cloud'],
    ['Featured Projects','Section',()=>navigate('projects'),'software security ai'],
    ['More Projects','Section',()=>navigate('other-projects'),'archive other all lifeline era safewalk'],
    ['TrustMesh','Case study',()=>caseStudy('trustmesh'),'zero trust cloud kubernetes'],
    ['CloudGuard','Case study',()=>caseStudy('cloudguard'),'cspm cloud'],
    ['DocuMind AI','Case study',()=>caseStudy('documind'),'rag llm'],
    ['Research & Publications','Section',()=>navigate('research'),'paper doi articles'],
    ['Experience','Section',()=>navigate('experience'),'internships simulation'],
    ['Education','Section',()=>navigate('education'),'mca bca'],
    ['Certifications & Achievements','Section',()=>navigate('certifications'),'hackathons credentials'],
    ['Contact','Section',()=>navigate('contact'),'email linkedin'],
    ['Recruiter quick view','Action',()=>openUtility(quickDialog,quickDialog.querySelector('.utility-close')),'summary hiring'],
    ['Portfolio terminal','Action',()=>openUtility(terminalDialog,document.getElementById('terminal-input')),'console cli'],
    ['Resume options','Action',resumeMenu,'cv download pdf'],
    ['GitHub activity','Action',()=>{navigate('skills');document.getElementById('github-load').focus({preventScroll:true})},'contributions code'],
    ['Switch theme','Action',()=>document.getElementById('theme-toggle').click(),'dark light'],
    ['Pause / resume animations','Action',()=>document.getElementById('motion-toggle').click(),'motion accessibility']
  ];
  const search=document.getElementById('command-search'),results=document.getElementById('command-results'),empty=document.getElementById('command-empty');
  search.setAttribute('role','combobox');search.setAttribute('aria-autocomplete','list');search.setAttribute('aria-expanded','true');
  let filtered=[],active=0;
  function highlight(index,scroll=false){
    if(!filtered.length){search.removeAttribute('aria-activedescendant');return}
    active=(index+filtered.length)%filtered.length;
    [...results.children].forEach((row,i)=>row.setAttribute('aria-selected',String(i===active)));
    const row=results.children[active];
    search.setAttribute('aria-activedescendant',row.id);
    if(scroll)row.scrollIntoView({block:'nearest'});
  }
  function choose(index){const selected=filtered[index];if(selected)closeUtility(commandDialog,selected[2]);}
  function displayCommands(){
    const q=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    filtered=commands.filter(x=>q.every(term=>(x[0]+' '+x[1]+' '+x[3]).toLowerCase().includes(term)));
    results.replaceChildren();empty.hidden=filtered.length!==0;
    filtered.forEach((entry,i)=>{
      const row=document.createElement('button');row.type='button';row.id='command-option-'+i;row.className='command-result';row.setAttribute('role','option');row.setAttribute('aria-selected','false');row.tabIndex=-1;
      const title=document.createElement('span');title.textContent=entry[0];const meta=document.createElement('small');meta.textContent=entry[1];row.append(title,meta);
      row.addEventListener('pointermove',()=>highlight(i));row.addEventListener('click',()=>choose(i));results.append(row);
    });
    highlight(0);
  }
  function openCommand(){
    if(commandDialog.open){closeUtility(commandDialog);return}
    search.value='';displayCommands();openUtility(commandDialog,search);
  }
  document.getElementById('command-open').addEventListener('click',openCommand);
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      if(document.querySelector('dialog[open]:not(#command-dialog)'))return;
      e.preventDefault();openCommand();
    }
  });
  search.addEventListener('input',displayCommands);
  search.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();highlight(active+(e.key==='ArrowDown'?1:-1),true)}
    else if(e.key==='Enter'){e.preventDefault();choose(active)}
  });
  document.getElementById('quick-open').addEventListener('click',()=>openUtility(quickDialog,quickDialog.querySelector('.utility-close')));
  document.getElementById('terminal-open').addEventListener('click',()=>openUtility(terminalDialog,document.getElementById('terminal-input')));
  quickDialog.querySelector('[data-quick-resume]').addEventListener('click',()=>closeUtility(quickDialog,resumeMenu));
  quickDialog.querySelectorAll('[data-go-case]').forEach(b=>b.addEventListener('click',()=>closeUtility(quickDialog,()=>caseStudy(b.dataset.goCase))));
  quickDialog.querySelectorAll('[data-go-section]').forEach(b=>b.addEventListener('click',()=>closeUtility(quickDialog,()=>navigate(b.dataset.goSection))));

  // Whitelisted portfolio-only commands. All user input is rendered as text, never evaluated.
  const output=document.getElementById('terminal-output'),input=document.getElementById('terminal-input');
  const terminalInfo={
    about:['Baire Gowda — MCA student at Chanakya University specializing in Cybersecurity & Machine Learning.','about','About me'],
    skills:['Software: Python, Java, React, Django, FastAPI, REST APIs.\nSecurity: Zero Trust, OWASP, vulnerability assessment.\nAI: RAG, LangChain, machine learning.\nCloud: Kubernetes, Docker, AWS, CI/CD.','skills','Explore technical skills'],
    projects:['13 projects. Featured: TrustMesh (Zero Trust), CloudGuard (CSPM), DocuMind AI (RAG). Two live demos: DocuMind AI and SafeWalk.','projects','View featured projects'],
    contact:['Email: bairegowda1003@gmail.com\nLinkedIn: linkedin.com/in/bairegowda\nGitHub: github.com/bairegowda1003','contact','Open contact form'],
    education:['MCA · Chanakya University, 8.56 CGPA (expected 2027).\nBCA · East Point College of Higher Education, 7.8 CGPA.','education','View education'],
    experience:['2 internships: Codec Technologies (AI) and Hope Foundation (Software Development).\n1 separate virtual simulation: Deloitte Australia / Forage.','experience','View experience'],
    research:['HLKNN research publication and technical articles on web security and AI security.','research','View publications'],
    github:['GitHub public profile: github.com/bairegowda1003. Open Technical Skills for the public activity viewer.','skills','View GitHub activity']
  };
  function terminalLine(text,kind=''){
    const line=document.createElement('div');line.className='terminal-line '+kind;line.textContent=text;output.append(line);return line;
  }
  function runTerminal(raw){
    const cmd=raw.trim().toLowerCase().replace(/\s+/g,' ');if(!cmd)return;
    input.value='';
    if(cmd==='clear'){output.replaceChildren();input.focus();return}
    terminalLine('baire@portfolio:~$ '+raw,'command');
    if(cmd==='help')terminalLine('Available: help, about, skills, projects, experience, education, research, contact, github, resume, clear.\nType “go projects” (or go + a section) to navigate.');
    else if(cmd==='resume'){terminalLine('Choose either the Software Development or Cybersecurity resume on the homepage.');const row=terminalLine('');const a=document.createElement('a');a.href='#home';a.textContent='Open resume options ↗';a.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();closeUtility(terminalDialog,resumeMenu)});row.append(a);}
    else if(cmd.startsWith('go ')&&terminalInfo[cmd.slice(3)]){closeUtility(terminalDialog,()=>navigate(terminalInfo[cmd.slice(3)][1]));return}
    else if(terminalInfo[cmd]){
      const [message,id,label]=terminalInfo[cmd];terminalLine(message);const row=terminalLine('');const link=document.createElement('a');link.href='#'+id;link.textContent=label+' ↗';link.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();closeUtility(terminalDialog,()=>navigate(id))});row.append(link);
    }else terminalLine('Unknown portfolio command. Type help for available commands.','muted');
    output.scrollTop=output.scrollHeight;input.focus();
  }
  document.getElementById('terminal-form').addEventListener('submit',e=>{e.preventDefault();runTerminal(input.value)});
  terminalDialog.querySelectorAll('[data-terminal]').forEach(b=>b.addEventListener('click',()=>runTerminal(b.dataset.terminal)));

  // Fetch real public activity on demand; no fabricated contribution totals or credentials.
  const loadBtn=document.getElementById('github-load'),status=document.getElementById('github-status'),graph=document.getElementById('github-graph'),eventList=document.getElementById('github-events');
  const githubDate=new Intl.DateTimeFormat('en',{month:'short',day:'numeric',year:'numeric'});
  const eventNames={PushEvent:'Pushed changes',CreateEvent:'Created',PullRequestEvent:'Pull request',IssuesEvent:'Issue activity',IssueCommentEvent:'Commented on issue',WatchEvent:'Starred',ForkEvent:'Forked',ReleaseEvent:'Released'};
  loadBtn.addEventListener('click',async()=>{
    loadBtn.disabled=true;loadBtn.textContent='Loading…';status.textContent='Fetching public events from GitHub…';graph.hidden=true;graph.replaceChildren();eventList.replaceChildren();
    const timer=new AbortController(),timeout=setTimeout(()=>timer.abort(),9000);
    try{
      const response=await fetch('https://api.github.com/users/bairegowda1003/events/public?per_page=100',{headers:{Accept:'application/vnd.github+json'},credentials:'omit',signal:timer.signal});
      if(!response.ok)throw Error('GitHub returned '+response.status);
      const data=await response.json();if(!Array.isArray(data))throw Error('Unexpected GitHub response');
      const now=new Date(),base=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));
      const days=Array.from({length:30},(_,i)=>{let day=new Date(base);day.setUTCDate(day.getUTCDate()-29+i);return day.toISOString().slice(0,10)});
      const counts=Object.fromEntries(days.map(day=>[day,0]));
      const portfolioRepos=new Set([...document.querySelectorAll('#projects article a[href^="https://github.com/"],#other-projects article a[href^="https://github.com/"]')].map(link=>new URL(link.href).pathname.replace(/^\//,'').toLowerCase()));
      const valid=data.filter(event=>portfolioRepos.has(event.repo?.name?.toLowerCase())&&typeof event.created_at==='string'&&typeof event.repo?.name==='string'&&typeof event.type==='string'&&!Number.isNaN(Date.parse(event.created_at)));
      valid.forEach(event=>{const date=event.created_at.slice(0,10);if(Object.hasOwn(counts,date))counts[date]++});
      const total=Object.values(counts).reduce((a,b)=>a+b,0),max=Math.max(1,...Object.values(counts));
      days.forEach(day=>{
        const n=counts[day],bar=document.createElement('div');
        bar.className='github-bar';bar.style.setProperty('--height',(n?(8+24*n/max):5)+'px');bar.style.setProperty('--intensity',(n?(28+72*n/max):0)+'%');bar.title=day+' · '+n+' public event'+(n===1?'':'s');graph.append(bar);
      });
      graph.setAttribute('role','img');graph.setAttribute('aria-label',total+' events for listed portfolio repositories in the latest public feed over the past 30 days');graph.hidden=false;
      status.textContent=total+' public events for listed projects in the past 30 days (recent feed, not a total contribution count).';
      valid.slice(0,3).forEach(event=>{
        const repo=event.repo.name.split('/');if(repo.length!==2||!repo.every(part=>/^[A-Za-z0-9_.-]+$/.test(part)))return;
        const row=document.createElement('div');row.className='github-event';const a=document.createElement('a');a.href='https://github.com/'+repo.map(encodeURIComponent).join('/');a.target='_blank';a.rel='noopener noreferrer';a.textContent=(eventNames[event.type]||event.type.replace(/Event$/,''))+' · '+repo[1];
        const time=document.createElement('time');time.dateTime=event.created_at;time.textContent=githubDate.format(new Date(event.created_at));row.append(a,time);eventList.append(row);
      });
      if(!valid.length){status.textContent='No recent public events for the listed portfolio repositories in the available feed. Visit the profile for all activity.'}
    }catch{
      status.textContent='Live activity is unavailable right now. Open the GitHub profile to see the latest public activity.';
    }finally{clearTimeout(timeout);loadBtn.disabled=false;loadBtn.textContent='Refresh activity'}
  });
})();
