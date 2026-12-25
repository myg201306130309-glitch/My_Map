(async function(){
 'use strict';const archiveKey='MyMap.review.66';const app=document.getElementById('app');let registry=[],journey,offers=[],view={page:'home'},counter=0;const snapshots=new Map();let eligible=false;
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const b=(text,fn,cls='option')=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n;};
 const p=(t,c)=>el('p',t,c),clone=x=>JSON.parse(JSON.stringify(x));
 function remember(replace=false){snapshots.set(++counter,{view:clone(view),state:journey.state?clone(journey.state):null,history:clone(journey.history),eligible,session:WCResearch.id()});window.history[replace?'replaceState':'pushState']({wc:counter},'',location.href);}
 function go(page,extra={}){view={page,...extra};remember();render();}
 function erase(){journey.state=null;journey.history=[];snapshots.clear();WCTools.clear();WCResearch.reset();eligible=false;view={page:'home'};remember(true);render();if(new URLSearchParams(location.search).get('review')==='all')go('all');}
 window.onpopstate=e=>{const s=snapshots.get(e.state?.wc);if(s){view=clone(s.view);journey.state=clone(s.state);journey.history=clone(s.history);eligible=s.eligible&&s.session===WCResearch.id()&&WCResearch.status().enabled;render();}else{view={page:'home'};render();}};
 function back(){window.history.back();}
 function change(fn){try{fn();remember();render();}catch(e){app.append(p(e.message,'error'));}}
 function start(cid,node,pilot=false,consent=false){journey.start(cid,node);eligible=pilot;WCResearch.reset();WCResearch.allow(consent);if(eligible)WCResearch.record('journey_started');go('journey');}
 function choose(i){change(()=>{journey.choose(i);if(journey.state.mode==='common'&&journey.state.node==='M1'){journey.state.mode='result';journey.state.prefs.cost='free';}if(journey.state.mode==='result'){if(journey.result().urgent)telemetryOff();else if(eligible)WCResearch.record('journey_completed');}});}
 function telemetryOff(){eligible=false;WCResearch.suspend();}
 document.getElementById('brand').onclick=e=>{e.preventDefault();go('home');};
 document.getElementById('nav-tools').onclick=()=>go('tools');document.getElementById('nav-all').onclick=()=>location.href='career.html'+(['c01','c02'].includes(new URLSearchParams(location.search).get('source'))?'?source='+new URLSearchParams(location.search).get('source'):'');document.getElementById('nav-feedback').onclick=()=>location.href='review.html';
 document.getElementById('erase').onclick=erase;
 document.getElementById('withdraw').onclick=()=>{WCResearch.allow(false);document.getElementById('privacy-msg').textContent='앞으로 이용 통계를 보내지 않습니다. 이미 제공한 기록의 삭제가 필요하면 보관한 참여 코드와 함께 운영자에게 문의해 주세요.';};
 document.getElementById('export-research').onclick=()=>WCTools.download('MyMap-research.json',JSON.stringify(WCResearch.export(),null,2),'application/json');
 const configured=WCResearch.status().configured;
 document.getElementById('collection-state').textContent=configured?'수집 서버가 연결되어 있습니다. 선택적으로 동의하신 기록만 전송하며 서버에서는 30일 보관 후 삭제합니다. 운영 문의: '+(WC_CONFIG.privacyContact||'운영자 연락처 미설정 — 정식 모집 전에 설정 필요'):'현재는 체험 모드입니다. 이용 통계와 피드백은 운영자에게 전송되지 않습니다. 원하시면 이 탭의 기록을 내려받아 직접 전달할 수 있습니다.';
 try{const read=async path=>{const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error(path+' 파일을 불러올 수 없습니다.');return r.json();};registry=await read('categories.json');const [common,catalog,...ds]=await Promise.all([read('common-flow.json'),read('offers.json'),...registry.map(x=>read(x.file))]);offers=catalog.offers;ds.forEach((d,i)=>{if(d.category_id!==registry[i].id||d.schema_version!=='3.0')throw Error('질문 파일 버전이 맞지 않습니다.');});journey=new MNEngine.Journey(Object.fromEntries(ds.map(d=>[d.category_id,d])),common,{});remember(true);render();if(new URLSearchParams(location.search).get('review')==='all')go('all');}catch(e){app.replaceChildren(el('h1','파일을 불러오지 못했습니다'),p(e.message,'error'),p('site 폴더 안의 파일 전체를 함께 업로드하고 웹 주소로 열어주세요.'),b('다시 불러오기',()=>location.reload(),'primary'));}
 function heading(eyebrow,title,subtitle){app.append(p(eyebrow,'eyebrow'),el('h1',title));if(subtitle)app.append(p(subtitle,'muted'));}
 function render(){app.className=['home','all','tools'].includes(view.page)?'':'narrow';app.replaceChildren();if(view.page==='home')home();else if(view.page==='intro')intro();else if(view.page==='all')all();else if(view.page==='journey')tree();else if(view.page==='tools')toolList();else if(view.page==='tool'){app.append(b('이전 화면',back,'quiet'));WCTools.render(view.tool,app,{track:eligible});}else if(view.page==='feedback')feedback();window.scrollTo({top:0,behavior:'instant'});}
 // Previous 18 trees: only save selected option identifiers, never notes or care exercises.

 function archiveHome(parent){
  try{
   const saved=JSON.parse(localStorage.getItem(archiveKey));if(!saved)return;
   if(!(saved.until>Date.now())){localStorage.removeItem(archiveKey);return;}
   const row=el('div');
   row.append(b('지난 고민 카드 열기',()=>{
    try{
     const answers=saved.path.map(([category,node,option])=>{
      const q=journey.data[category].questions[node];return {category,node,option,question:q.text,answer:q.options.find(o=>o.id===option).label};
     });
     const {category,pending,status,run,outcome,prefs}=saved;
     if(!answers.length||journey.data[category].solutions[pending].urgent)throw Error();
     journey.start(category);Object.assign(journey.state,{answers,mode:'result',pending,status,run,outcome,prefs,archive:true});
     telemetryOff();go('journey');
    }catch{row.append(p('기록을 열 수 없습니다. 새로 시작해 주세요.'));}
   }),b('지난 고민 카드 삭제',()=>{localStorage.removeItem(archiveKey);row.remove();},'quiet'));
   parent.append(row);
  }catch{}
 }
 function previousCard(s,r,personal){
  const wrap=el('section',undefined,'first-step'),note=p('');app.append(wrap);
  const routes={
   C01:'가장 준비하기 쉬운 한 끼의 시간과 준비 여건을 대조하세요.',C02:'가장 부담스러운 일을 하나만 골라 줄일 범위와 마감을 나눠 보세요.',
   C03:'당장 대답하지 않고 답할 시간을 먼저 요청해 보세요.',C04:'확인된 사실과 추측을 나누고 법률 판단은 변호사와 확인하세요.',
   C05:'확정된 금액과 가정한 금액을 나눠 보세요. 계약 판단은 금융 전문가와 확인하세요.',C06:'불편했던 장면 하나에서 바꾸고 싶은 조건을 찾아보세요.',
   C07:'지금 부담이 가장 적은 도움 한 가지를 고르세요. 생활이 어렵다면 정신건강 전문가와 상의하세요.',
   C08:'이번 작업의 최소 완료 기준만 한 줄 정하세요.',C09:'혼자 바꾸기 어려운 장면 하나를 중독 상담 전문가와 상의하세요.',
   C10:'궁금한 점 한 가지만 정리해 진료 때 의료진과 확인하세요.',C11:'결과물 하나에서 개선할 점 한 가지만 요청하세요.',
   C12:'다시 시작할 수 있는 가장 작은 행동을 한 번만 해보세요.',C13:'합의되지 않은 업무 기준 한 가지를 구분하세요.',
   C14:'혼자 대면하지 말고 신뢰할 수 있는 보호자나 담당 창구와 안전한 방법을 확인하세요.',
   C15:'아이에게 필요한 변화 한 가지만 합의할 수 있는지 살펴보세요.',C16:'관계에서 지키고 싶은 경계 한 가지를 정하세요.',
   C17:'상대의 의도와 실제로 들은 말을 나눠 보세요.',C18:'관심 활동을 학교에서 체험할 수 있는지 진로 선생님과 확인하세요.'
  };
  const opts=['아직 선택하지 않음','실제로 가능했어요','실행하기 어려웠어요','아직 판단하기 어려워요'];
  s.status||='미확인';s.run||='시작 전';s.outcome||=opts[0];
  function save(){
   if(!s.archive)return;
   try{const {category,pending,status,run,outcome,prefs}=s;localStorage.setItem(archiveKey,JSON.stringify({category,pending,status,run,outcome,prefs,path:s.answers.map(a=>[a.category,a.node,a.option]),until:Date.now()+7*86400000}));note.textContent='이 브라우저에 저장했습니다.';}
   catch{s.archive=false;note.textContent='저장할 수 없습니다.';}
  }
  function draw(){
   const i=opts.indexOf(s.outcome),fallback=routes[s.category];
   const task=[personal.today,r.review,fallback,'“'+s.answers.at(-1).answer+'” 상황이 다시 생길 때, 달라져야 할 조건 한 가지만 표시하세요.'][i];
   const proof=[r.review,'이 방법이 필요했던 상황에서 부담이 줄었는지 살펴보세요.','기존 방법보다 부담이 작고 안전한지 먼저 보세요.',r.review][i];
   const rows=[['내 고민의 핵심',journey.data[s.category].title],['선택한 상황',s.answers.at(-1).answer],['가능한 방향',i===2?'같은 방법을 반복하지 않고 조건부터 조정합니다.':personal.why],['지금 해볼 한 가지',task],['판단 기준',proof]];
   const model={rows,links:[],status:s.status,run:s.run,known:i>0?s.outcome:''};
   wrap.innerHTML=Resolution.html(model);
   s.cardText=wrap.innerText;
   const copyNotice=p('');
   wrap.append(b('행동 복사',async()=>{try{await navigator.clipboard.writeText(task);copyNotice.textContent='복사했습니다.';}catch{copyNotice.textContent='행동 문장을 길게 눌러 복사하세요.';}},'primary'),copyNotice);
   function select(key,title,values){
    const l=el('label',title),sel=el('select');sel.setAttribute('aria-label',title);values.forEach(t=>sel.append(el('option',t)));sel.value=s[key];
    sel.onchange=()=>{s[key]=sel.value;if(key==='status')s.outcome=opts[0];if(key==='outcome')s.run='시작 전';delete s.solutionChoice;save();remember(true);render();};l.append(sel);wrap.append(l);
   }
   select('status','확인 상태',['미확인','확인 중','확인함']);if(s.status==='확인함')select('outcome','실제 확인 결과',opts);
   select('run','행동 진행',['시작 전','실행 중','실행함']);
   wrap.append(p('선택 시 고민을 유추할 수 있는 선택 기록과 상태를 이 브라우저에 한 건, 최대 7일간 보관합니다. 공용 기기에서는 저장하지 마세요.','fine'),
   b('고민 카드 저장 · 선택',()=>{s.archive=true;save();remember(true);},'quiet'),b('지난 고민 카드 삭제',()=>{s.archive=false;localStorage.removeItem(archiveKey);note.textContent='삭제했습니다.';remember(true);},'quiet'),note);
   const report=()=>'<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MyMap</title><style>body{max-width:42em;margin:auto;padding:5%;line-height:1.6;word-break:keep-all;overflow-wrap:anywhere}section,li{break-inside:avoid}strong{color:#126658}p{margin:0 0 1em}</style><h1>MyMap</h1>'+Resolution.html(model)+ '<h2>선택한 경로</h2>'+s.answers.map(a=>{const t=el('li',a.question+' · '+a.answer);return t.outerHTML;}).join('')+'</html>';
   wrap.append(b('실행 지도 내려받기 · HTML',()=>WCTools.download('MyMap.html',report(),'text/html;charset=utf-8'),'quiet'),b('인쇄 / PDF로 저장',()=>{const w=window.open('','_blank');if(w){w.document.write(report());w.document.close();w.print();}},'quiet'));
  }
  draw();
 }

 function home(){
 const hero=el('section',undefined,'hero'),copy=el('div',undefined,'hero-copy');copy.append(p('MYMAP · 내 고민의 다음 방향','eyebrow'),el('h1','알아본 건 많은데,\n왜 결정은 어려울까요?'),p('어떤 일을 할지, 지금 하는 일을 계속할지. 이미 아는 것과 아직 막힌 지점을 나누고 나만의 다음 행동을 정리해 보세요.','muted'),b('내 고민 정리하기',()=>location.href='career.html'+(['c01','c02'].includes(new URLSearchParams(location.search).get('source'))?'?source='+new URLSearchParams(location.search).get('source'):''),'primary'),p('회원가입 없이 · 무료 실행 지도 · 이 브라우저에 저장은 선택','fine'));
 const art=el('section',undefined,'first-step example');
 art.append(el('small','실행 지도 예시'),el('h2','이직 후 하교 시간에 맞출 수 있을까?'),el('strong','새 회사 제안 담당자에게'),el('blockquote',MapStep.sample),p('조정 가능한 요일과 퇴근 시각을 확인한 뒤 이동 시간을 더해 보세요.'));
 archiveHome(copy);const saved=MapStep.read();
 if(saved){
 const row=el('div');row.append(b(saved.view==='result'?'지난 실행 지도 열기':'지난 고민 이어보기',()=>location.href='career.html#resume','primary'),b('저장한 실행 지도 삭제',()=>{try{localStorage.removeItem(MapStep.key);row.remove()}catch{alert('삭제하지 못했습니다. 브라우저 설정을 확인하세요.')}},'quiet'));copy.append(row);
 }
 hero.append(copy,art);app.append(hero,el('h2','지금 어떤 상황이신가요?'));const grid=el('div',undefined,'grid');for(const title of ['첫 일을 준비하고 있어요','지금 하는 일이 고민이에요','다시 시작할 방향을 찾고 있어요'])grid.append(b(title,()=>location.href='career.html'+(['c01','c02'].includes(new URLSearchParams(location.search).get('source'))?'?source='+new URLSearchParams(location.search).get('source'):''),'card'));app.append(grid);const note=el('section',undefined,'panel');note.append(el('h2','결론을 내리기 전에, 고민부터 확인합니다.'),p('선택한 내용을 중간에 함께 확인하고 수정할 수 있습니다. 복수 고민 중 우선 확인할 문제를 고르고, 확인하지 못한 정보는 미확인으로 남깁니다.'),p('현재 내부 검토는 성인의 일·진로·커리어 고민에 집중합니다. MyMap은 삶의 다른 고민으로도 이어질 수 있도록 설계하고 있습니다.'),b('마음 정리 연습',()=>location.href='care.html','quiet'),b('실행 후 의견 남기기',()=>location.href='review.html','quiet'));app.append(note);
 }
 function intro(){heading('먼저 안내드릴게요','내 상황에 맞게, 한 가지씩.','성인 직장인의 업무·관계·직무 고민을 중심으로 살펴봅니다. 질문 수는 선택한 상황에 따라 달라집니다.');app.append(p('이용 통계 참여는 선택입니다. 동의하지 않아도 같은 질문과 무료 도구를 이용할 수 있습니다.','notice'));
  const l=el('label',undefined,'check'),consent=el('input');consent.type='checkbox';l.append(consent,el('span',configured?'시작·완료·도구 사용 단계와 임의 참여 코드를 연구용으로 전송하는 데 동의합니다. 응답 내용은 포함하지 않고 30일 보관합니다.':'체험을 위해 이 탭 안에 이용 단계 기록을 남기겠습니다. 서버로 전송되지 않으며 새로고침하면 지워집니다.'));app.append(l);
  const list=el('div',undefined,'options');const choices=view.category?[[view.category,registry.find(r=>r.id===view.category).title]]:[['C02','지치고 할 일이 많아요'],['C03','거절하기 어려워요'],['C13','상사와 갈등이 있어요'],['C11','이 일을 계속할지 고민이에요'],['C05','퇴사 후 생활비가 걱정돼요']];
  for(const [id,title] of choices)list.append(b(title,()=>start(id,id==='C05'?'CASH':undefined,id!=='C05',consent.checked)));app.append(list,p('생활비·건강·보호 경로에서는 세부 탐색을 연구 통계로 기록하지 않습니다. 입력 내용은 언제든 아래에서 지울 수 있습니다.','fine'));
 }
 function all(){heading('고민 둘러보기','다른 고민도 연결되어 있습니다.','기존 18개 질문 트리를 유지했습니다. 첫 실험은 직장생활 고민에 집중합니다.');const search=el('input');search.placeholder='고민 검색';search.setAttribute('aria-label','고민 검색');app.append(search);const grid=el('div',undefined,'grid');app.append(grid);const show=()=>{grid.replaceChildren();const norm=x=>x.replace(/[\s_,.·()]/g,'');const list=registry.filter(r=>norm(r.title+r.file).includes(norm(search.value)));list.forEach(r=>grid.append(b(r.title,()=>start(r.id,undefined,false,false),'card match-card')));if(!list.length)grid.append(p('일치하는 고민이 없습니다. 다른 단어로 찾아보세요.'));};search.oninput=show;show();}
 function toolList(embedded=false){if(!embedded)heading('FREE ACTION KIT','읽는 것에서, 해보는 것으로.','작성 내용은 외부로 전송하지 않습니다. 필요한 도구만 선택해 주세요.');else app.append(el('h2','정리한 마음을 행동으로 옮기는 도구'));
  const grid=el('div',undefined,'grid');for(const [key,title,desc] of [['workload','업무량·마감 협의표','가능한 시간과 업무를 함께 정리하고 협의 문장을 만듭니다.'],['boundary','거절·보류 문장','즉답을 미루거나 이미 수락한 부탁을 조정하는 말을 만듭니다.'],['decision','직무·환경 비교표','유지·조정·탐색의 조건을 나란히 놓고 비교합니다.']]){const c=b('',()=>{go('tool',{tool:key});if(eligible)WCResearch.record('tool_opened');},'card');c.append(el('small','무료 실행 도구'),el('strong',title),p(desc));grid.append(c);}app.append(grid);
 }
 function tree(){const s=journey.state;if(!s){home();return;}const bar=el('div',undefined,'toolbar');bar.append(b('이전',back,'quiet'),el('span',journey.data[s.category].title,'badge'));app.append(bar);
  if(s.mode==='cross'){heading('연결되는 고민','이 고민도 이어서 살펴볼까요?',journey.data[s.cross.category].title);app.append(p('앞서 고른 상황을 유지합니다. 원하지 않으면 이전 질문으로 돌아갈 수 있습니다.'),b('네, 이어서 살펴볼게요',()=>change(()=>{journey.confirmCross();if(!['C02','C03','C11','C13'].includes(journey.state.category))telemetryOff();}),'primary'),b('현재 고민으로 돌아가기',back,'quiet'));return;}
  if(s.mode==='result'){result();return;}
  const q=journey.question();heading(s.mode==='common'?'도움의 방식 맞추기':'내 상황 살펴보기',q.text);app.append(p('지금까지 '+s.answers.length+'개 상황을 선택하셨습니다.','fine'));const opts=el('div',undefined,'options');q.options.forEach((o,i)=>opts.append(b(s.mode==='common'?o[1]:o.label,()=>choose(i))));app.append(opts);
  if(s.mode==='common'&&s.node==='M5'&&s.prefs.cost==='paid'){const l=el('label','선택 사항: 총예산(원)'),n=el('input');n.type='number';n.min=0;n.value=s.budget??'';n.oninput=()=>{s.budget=n.value===''?null:Math.max(0,Number(n.value));const saved=snapshots.get(window.history.state?.wc);if(saved)saved.state=clone(s);};l.append(n);app.append(l,p('가격이 확인된 실제 상품만 예산에 맞춰 비교합니다.','fine'));}
  const safety=el('details');safety.append(el('summary','안전·건강 도움이 먼저 필요해요'));['protect','medical'].forEach((key,i)=>safety.append(b(i?'신체 증상·큰 생활 어려움이 있어요':'위협·강압으로 안전이 걱정돼요',()=>change(()=>{telemetryOff();journey.safety(key);})))) ;app.append(safety);history();
 }
 function history(){if(!journey.state?.answers.length)return;const d=el('details');d.append(el('summary','지금까지 선택한 상황'));const list=el('ol',undefined,'summary-list');journey.summary().forEach(a=>list.append(el('li',a.question+' / '+a.answer)));d.append(list);app.append(d);}
 function result(){const s=journey.state,r=journey.result(),personal=journey.personalized();if(r.urgent)telemetryOff();heading(r.urgent?'안전과 도움이 먼저입니다':'당신의 다음 한 걸음',r.title);app.querySelector('h1').classList.add('result-title');if(!r.urgent)previousCard(s,r,personal);else{const why=el('div',undefined,'panel');why.append(el('h2','이 안내를 제안하는 이유'),p(personal.why));app.append(why);
  const action=el('div',undefined,'panel '+(r.urgent?'urgent':'highlight'));action.append(el('span','무료 · 지금 할 수 있는 일','badge'),el('h2','오늘 한 가지'),p(personal.today),el('h3','다음에 확인할 것'),p(r.review));app.append(action);}
  if(!r.urgent){if(r.id==='salary')calculator();const tool=WCPilot.toolFor(r.id);if(tool){app.append(b('내 상황을 실행표로 정리하기',()=>{go('tool',{tool});if(eligible)WCResearch.record('tool_opened');},'primary'));}
   const download=b('안내와 참여 코드 내려받기',()=>{WCTools.download('MyMap-plan.txt',[r.title,s.cardText,s.solutionChoice?.solutionSummary||'',s.solutionChoice?.solutionWhen||'','선택적 후속 의견 참여 코드: '+WCResearch.id(),'일주일 뒤 원하시면 이용 후 의견에서 실제 실행 여부를 남겨주세요.'].join('\n\n'));if(eligible)WCResearch.record('plan_downloaded');},'quiet');app.append(download);
   if(!s.outcome||s.outcome==='아직 선택하지 않음')showOffers();if(MyMapCare.recommended({legacy:true,category:s.category,result:r.id,urgent:r.urgent})){s.careState||={};MyMapCareUI.mount(app,{legacy:true,category:s.category,result:r.id,urgent:r.urgent},s.careState);}app.append(b('선택 · 이용 조건 세부 설정',()=>change(()=>{journey.changeFormat();s.node='M1';}),'quiet'),b('다른 도움 방식으로 보기',()=>change(()=>journey.changeFormat()),'quiet'),b('이 안내에 의견 남기기',()=>go('feedback',{stage:'immediate'}),'quiet'));
  }
  history();app.append(p('선택한 응답에 따른 정보 안내이며, 고민의 원인이나 관계의 정답을 판정하지 않습니다.','fine'));
 }
 function calculator(){const box=el('section',undefined,'panel');box.append(el('h2','연봉 가정 비교'));const fields=el('div',undefined,'fields');const a=el('input'),y=el('input');a.type=y.type='number';a.value='5000';y.value='10';a.min='1';a.max='100000000';y.min='1';y.max='50';y.step='1';const al=el('label','현재 세전 연봉(만원)'),yl=el('label','기간(년, 1~50)');al.append(a);yl.append(y);fields.append(al,yl);box.append(fields);const out=el('p');out.id='salary-output';const calc=()=>{try{out.textContent=[0,.03,.05].map(rate=>(rate*100)+'% 가정: '+Math.round(MNEngine.salary(Number(a.value),Number(y.value),rate)).toLocaleString('ko-KR')+'만원').join('\n');}catch(e){out.textContent=e.message;}};box.append(b('가정 비교하기',calc,'primary'),out,p('연봉 × (1 + 상승률)^기간. 명목 세전 금액이며 소득 예측·투자 수익률이 아닙니다. 입력은 외부로 전송하지 않습니다.','empty'));app.append(box);calc();}
 function showOffers(){const s=journey.state,r=journey.result();s.solutionChoice||={};MyMapSolutionUI.mount(app,{legacy:true,category:s.category,result:r.id,solution:r,urgent:r.urgent,cost:s.prefs.cost,format:s.prefs.format,access:s.prefs.access},s.solutionChoice);}
 function feedback(){heading('YOUR NEXT STEP','실제로 도움이 되었나요?','결과에 대한 느낌과 실제 행동은 다를 수 있습니다. 선택하신 항목만 남기며 사연·연락처는 묻지 않습니다.');const form=el('form');const fields={};
  function select(label,key,rows){const l=el('label',label),s=el('select');s.name=key;for(const [v,t] of rows){const o=el('option',t);o.value=v;s.append(o);}l.append(s);form.append(l);fields[key]=s;}
  select('언제의 의견인가요?','stage',[['immediate','결과를 막 확인했어요'],['followup','실제로 해본 뒤 남기는 의견이에요']]);if(view.stage)fields.stage.value=view.stage;
  const codeLabel=el('label','이전 참여 코드(선택: 내려받은 안내문에 있습니다)'),code=el('input');code.name='participation_code';code.placeholder='없으면 비워두셔도 됩니다';codeLabel.append(code);form.append(codeLabel);
  select('다음 행동을 정하는 데 도움이 되었나요?','helpful',[['','선택해 주세요'],['yes','도움이 되었어요'],['partly','일부 도움이 되었어요'],['no','도움이 되지 않았어요']]);
  select('추천된 행동을 실제로 해보셨나요?','acted',[['not_yet','아직 해보지 않았어요'],['yes','해봤어요'],['no','해보지 않기로 했어요']]);
  select('실행을 막은 가장 큰 이유는 무엇인가요?','barrier',[['none','특별히 없어요'],['unclear','무엇을 할지 여전히 모호해요'],['time','시간이 부족해요'],['cost','비용이 부담돼요'],['fit','제 상황과 맞지 않아요'],['other','다른 이유가 있어요']]);
  const l=el('label',undefined,'check'),yes=el('input');yes.type='checkbox';l.append(yes,el('span',configured?'선택한 피드백과 참여 코드의 연구 목적 제공 및 30일 보관에 동의합니다.':'이 피드백을 이 탭 안에 기록하는 데 동의합니다. 현재 서버로 전송되지 않습니다.'));form.append(l);const submit=el('button',configured?'피드백 보내기':'체험 피드백 기록','primary');submit.type='submit';const msg=p('');msg.setAttribute('role','status');form.append(submit,msg);form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;try{const status=await WCResearch.submitFeedback({...Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])),session_id:code.value.trim()||undefined},yes.checked);msg.className=status.saved||status.local?'success':'error';msg.textContent=status.saved?'피드백이 접수되었습니다. 감사합니다.':status.local?'이 탭에 기록했습니다. 운영자에게는 전송되지 않았습니다. 아래에서 기록을 내려받아 직접 전달할 수 있습니다.':'전송에 실패했습니다. 접수된 것으로 확인되지 않았습니다. 기록을 내려받거나 다시 시도해 주세요.';}catch(err){msg.className='error';msg.textContent=err.message;}finally{submit.disabled=false;}};app.append(form,b('피드백 기록 내려받기',()=>WCTools.download('MyMap-feedback.json',JSON.stringify(WCResearch.export(),null,2),'application/json'),'quiet'));
 }
})();

window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
