(async function(){'use strict';
const main=document.getElementById('career'),E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;},P=s=>E('p',s),B=(s,fn,cls='option')=>{const n=E('button',s,cls);n.type='button';n.onclick=fn;return n;};
const fieldLabels={};
let d,s={selected:[],answers:{},notes:[],values:{},constraints:'',consent:false},view='start',qi=0,outputText='';
const cacheKey=MapStep.key;let remember=false;
const saveStatus=P(''),saveBox=E('details');
function forget(){
 remember=false;
 try{localStorage.removeItem(cacheKey);localStorage.removeItem('MyMap.career.63');saveStatus.textContent='저장 기록을 삭제했습니다.';return true;}
 catch{saveStatus.textContent='삭제하지 못했습니다. 브라우저 설정을 확인하세요.';return false;}
}
function saveProgress(){
 if(!remember||view==='start')return;
 const {selected,answers,persona,stage,topic,checks,primary,outcomes,execution,ready}=s;
 const values=Object.fromEntries(Object.entries(s.values).filter(([k])=>saveExtras.checked||/^(interviewRole|browseNames)$/.test(k)));
 try{localStorage.setItem(cacheKey,JSON.stringify({selected,answers,values,persona,stage,topic,checks,primary,outcomes,execution,ready,extras:saveExtras.checked,view,qi,labels:fieldLabels,expires:Date.now()+7*86400000}));}
 catch{remember=false;saveStatus.textContent='저장할 수 없습니다. 실행 지도를 내려받아 주세요.';}
}
const saveBtn=B('이 브라우저에 저장하기',()=>{remember=true;saveProgress();if(remember)saveStatus.textContent='저장했습니다. 이후 변경도 이 브라우저에 반영됩니다.';},'quiet');
const saveExtras=E('input'),extraLabel=E('label','비교표·시간·금액·메모도 저장 (선택)');saveExtras.type='checkbox';extraLabel.prepend(saveExtras);
saveBox.append(E('summary','실행 지도 저장 · 선택'),P('이 브라우저에 한 건만 저장합니다. 기존 기록을 대체하며 선택한 답변과 입력한 통보 일정, 우선순위, 확인 결과와 실행 상태를 함께 보관합니다. 마음 정리 응답은 제외합니다. 공용 기기에서는 저장하지 마세요. 마지막 저장 후 7일이 지나면 다음 접속 때 삭제합니다. 내려받은 파일은 별도로 지워주세요.'),extraLabel,saveBtn,B('저장한 실행 지도 삭제',forget,'quiet'),saveStatus);
function resume(){
 const r=MapStep.read();if(!r||!Object.hasOwn(d.personas,r.persona))return;
 const open=()=>{const {selected,answers,values,persona,stage,topic,checks}=r;s={selected,answers,values,persona,stage,topic,primary:r.primary||topic,outcomes:r.outcomes||{},execution:r.execution||{},ready:r.ready||{},checks:checks||{},solutions:{},careStates:{}};saveExtras.checked=!!r.extras;Object.assign(fieldLabels,r.labels);qi=r.qi;view=r.view;remember=true;saveStatus.textContent='이 브라우저에 저장 중입니다.';render();};
 if(location.hash==='#resume'){history.replaceState(null,'',location.pathname+location.search);open();return true;}
 const wrap=E('section',undefined,'panel');
 wrap.append(B(r.view==='result'?'지난 실행 지도 열기':'지난 고민 이어보기',open,'primary'),B('저장한 실행 지도 삭제',()=>{if(forget())wrap.remove();else wrap.append(saveStatus)},'quiet'));main.append(wrap);
}
window.addEventListener('storage',e=>{if(e.key===cacheKey||!e.key){remember=false;saveStatus.textContent='다른 탭에서 기록이 변경되어 자동 저장이 중지됐습니다.';if(view==='start')render();}});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('pagehide',saveProgress);
main.addEventListener('input',()=>queueMicrotask(saveProgress));
main.addEventListener('change',()=>queueMicrotask(saveProgress));
const oldFooter=document.querySelector('footer');oldFooter.replaceChildren(E('strong','MyMap · 내 고민의 다음 방향'));MyMapBeta.privacy(oldFooter,()=>{forget();WCResearch.reset();s={selected:[],answers:{},notes:[],values:{},constraints:'',consent:false};view='start';render();});
try{const r=await fetch('decision-flow.json');if(!r.ok)throw Error('질문 파일 응답 오류');d=await r.json();render();}catch(e){main.replaceChildren(E('h1','질문을 불러오지 못했습니다'),P('decision-flow.json 파일이 함께 업로드되었는지 확인해 주세요.'),B('다시 시도',()=>location.reload()));}
function header(title,sub){main.append(P('MYMAP · 고민을 찾는 과정'),E('h1',title));if(sub)main.append(P(sub));}
function field(parent,label,key,type='text',placeholder=''){fieldLabels[key]=label;const l=E('label',label),i=E(type==='textarea'?'textarea':'input');if(type!=='textarea')i.type=type;i.value=s.values[key]||'';i.placeholder=placeholder;if(type==='number'){i.min='0';i.step='any';}i.maxLength=1000;i.oninput=()=>s.values[key]=i.value;l.append(i);parent.append(l);return i;}
function back(to){main.append(B('이전으로',()=>{view=to;render();},'quiet'));}
function table(headers,rows){const wrap=E('div',undefined,'table-wrap'),t=E('table'),head=E('tr');headers.forEach(x=>head.append(E('th',x)));const thead=E('thead');thead.append(head);t.append(thead);const body=E('tbody');rows.forEach(row=>{const tr=E('tr');row.forEach(x=>tr.append(E('td',x)));body.append(tr);});t.append(body);wrap.append(t);return wrap;}
function render(){if(view==='start'){remember=false;saveExtras.checked=false;saveStatus.textContent='';}saveProgress();main.replaceChildren();if(!['start','result'].includes(view))main.append(saveBox);if(MyMapBeta.safeLink(WC_CONFIG.feedbackFormUrl)&&view!=='result'){const fb=E('a','사용 중 불편한 점 남기기');fb.href=WC_CONFIG.feedbackFormUrl;fb.target='_blank';fb.rel='noopener noreferrer';main.append(fb);}window.scrollTo(0,0);
if(view==='start'){header('어떤 선택 앞에서 멈추셨나요?','지금 상황에서 출발해 고민을 나누고, 가장 중요한 문제부터 구체적으로 확인합니다.');if(resume())return;for(const [k,p] of Object.entries(d.personas))main.append(B(p.label,()=>{WCResearch.reset();WCResearch.allow(MyMapBeta.optedIn());WCResearch.setExperiment('pilot_02_'+k+'_'+MyMapBeta.source());WCResearch.record('journey_started');s.persona=k;s.topic=null;s.stage=null;s.careStates={};s.solutions={};s.selected=[];s.answers={};s.values={};view='stage';render();}));MyMapBeta.consent(main);main.append(P('성인 대상 체험 · 회원가입 없이 무료로 시작합니다.'));return;}
if(view==='stage'){back('start');header(d.personas[s.persona].label,'현재 어느 단계인지에 따라 질문과 해결 방법이 달라집니다.');for(const [id,p] of Object.entries(d.personas[s.persona].stages))main.append(B(p.label,()=>{s.stage=id;s.primary=null;s.outcomes={};s.ready={};s.execution={};s.values={};s.checks={};s.solutions={};s.careStates={};s.topic=null;s.selected=[];s.answers={};if(id==='ai'){s.selected=['ai'];s.topic=s.primary='ai';s.answers.ai={};qi=0;view='question';}else view='concerns';render();}));return;}
if(view==='concerns'){back('stage');header('지금 걸리는 것을 모두 골라주세요.','한 가지만 고르지 않아도 됩니다. 여러 개를 고르면 가장 중요한 것부터 살펴봅니다.');const topics=d.personas[s.persona].stages[s.stage].topics;for(const k of topics){const l=E('label',undefined,'check'),i=E('input');i.type='checkbox';i.checked=s.selected.includes(k);i.onchange=()=>{s.selected=i.checked?[...s.selected,k]:s.selected.filter(x=>x!==k);};l.append(i,E('span',label(k)));main.append(l);}const err=P('');main.append(B('고민 정리하기',()=>{if(!s.selected.length){err.textContent='현재 걸리는 고민을 한 가지 이상 골라주세요.';return;}for(const k of Object.keys(s.answers))if(!s.selected.includes(k)){reset(k);delete s.answers[k];delete s.ready[k];clearTools(k);}
if(s.selected.length===1){s.primary=s.selected[0];go(s.primary);}else{view='priority';render();}},'primary'),err);return;}
if(view==='priority'){
 back('concerns');
 const single=s.selected.length===1;
 header('어떤 고민이 풀리면 결정이 쉬워질까요?',single?'선택한 고민을 확인하고 다음 질문으로 넘어가세요.':'먼저 살펴볼 고민 하나를 선택하세요. 나머지는 결과에서 이어서 확인할 수 있습니다.');
 const form=E('form'),err=P('');
 err.setAttribute('role','alert');
 let chosen=single?s.selected[0]:s.selected.includes(s.primary)?s.primary:null;
 if(single)form.append(E('strong',d.topics[chosen].factor+' · '+label(chosen)));
 else {
  const group=E('fieldset');group.append(E('legend','먼저 확인할 고민 (필수)'));
  for(const k of s.selected){
   const l=E('label',undefined,'check'),r=E('input');r.type='radio';r.name='priority';r.value=k;r.checked=k===chosen;
   r.onchange=()=>{chosen=k;err.textContent='';};
   l.append(r,E('span',d.topics[k].factor+' · '+label(k)));group.append(l);
  }
  form.append(group);
 }
 const note=field(form,'꼭 지켜야 하는 조건 (선택)','boundary','textarea','예: 화·목에는 오후 6시까지 아이를 데리러 가야 해요.');
 note.rows=3;
 const next=E('button','다음 질문으로 →','primary');next.type='submit';next.style.width='100%';
 form.append(P('비워 두셔도 됩니다. 입력한 내용은 요약과 실행 지도에 표시됩니다.'),err,next);
 form.onsubmit=e=>{
  e.preventDefault();
  if(!chosen){err.textContent='먼저 확인할 고민을 하나 선택해 주세요.';form.querySelector('input').focus();return;}
  s.values.boundary=note.value.trim();s.primary=chosen;go(chosen);
 };
 main.append(form);return;
}
if(view==='question'){const t=d.topics[s.topic],questions=MyMapDecision.questions(d,s),q=questions[qi];main.append(B('이전 질문',()=>{if(qi>0)qi--;else view=s.selected.length===1?(s.stage==='ai'?'stage':'concerns'):'priority';render();},'quiet'));header(q.title,s.topic==='ai'?(q.hint||''):`${d.personas[s.persona].stages[s.stage].label} · ${t.factor} · 추가 확인 ${qi+1}`);if(q.id==='notice'){
 const dates=E('fieldset');dates.append(E('legend','통보받은 항목과 알고 있는 일정만 · 선택'));
 const kind=E('label','변경 항목'),select=E('select');
 const empty=E('option','선택하지 않음');empty.value='';select.append(empty);
 AIWork.kinds.forEach(k=>select.append(E('option',k)));
 select.value=s.answers.ai.kind||'';
 select.onchange=()=>{s.answers.ai.kind=select.value;reset('ai');};
 kind.append(select);dates.append(kind);
 for(const [id,title] of [['applies','적용일'],['replyBy','회신 기한']]){
  const l=E('label',title),input=E('input');input.type='date';input.value=s.answers.ai[id]||'';
  input.oninput=()=>{s.answers.ai[id]=input.value;reset('ai');};
  l.append(input);dates.append(l);
 }
 main.append(dates);
}
for(const o of q.options)main.append(B((s.answers[s.topic][q.id]===o.id?'선택됨 · ':'')+o.label,()=>{if(s.answers[s.topic][q.id]!==o.id){
 reset(s.topic);delete s.ready[s.topic];clearTools(s.topic);
 if(s.topic==='care'&&['schedule','change','clash'].includes(q.id))for(const key in s.values)if(/^[월화수목금토일][ABC]$/.test(key))delete s.values[key];
 if(['salary','loss'].includes(s.topic)&&['pay','certainty'].includes(q.id))for(const key in s.values)if(/^(income|fixed|extra)[AB]$/.test(key))delete s.values[key];
 
 for(const next of questions.slice(qi+1)){
  if(s.topic==='ai'&&q.id==='goal'&&next.id==='notice')continue;
  delete s.answers[s.topic][next.id];
 }
 if(s.topic==='ai'&&['main','left','facts'].includes(q.id)){delete s.answers.ai.kind;delete s.answers.ai.applies;delete s.answers.ai.replyBy;}
 }s.answers[s.topic][q.id]=o.id;const path=MyMapDecision.questions(d,s);
 if(s.topic==='ai'&&q.id==='goal'&&path[qi+1]?.id==='notice'&&s.answers.ai.notice)qi++;
 const a=s.answers[s.topic];
 const enough=s.ready[s.topic]||(s.topic==='stay'&&a.cause==='2'&&a.detail_2!==undefined)||
 (s.topic==='care'&&(a.detail_1==='0'||['no','unknown'].includes(a.clash)||a.change==='4'))||
 (s.topic==='interview'&&q.id.startsWith('detail_'))||
 (s.topic==='direction'&&q.id==='activity')||(s.topic==='return'&&q.id==='changed')||
 (s.topic==='unclear'&&q.id==='relief')||(s.topic==='role'&&q.id.startsWith('detail_')&&a.gap==='0');
 if(!enough&&qi<path.length-1){
  do{qi++;}while(qi<path.length&&s.answers[s.topic][path[qi].id]!==undefined);
  if(qi<path.length)render();else finish();
 }else finish();}));
 if(s.ready[s.topic])main.append(B('수정하지 않고 카드로 돌아가기',()=>{view='result';render();},'quiet'));
 else if(qi>0&&s.topic!=='ai')main.append(B('지금 답으로 해결책 보기',finish,'quiet'));
 return;}
if(view==='summary'){back('question');header('고민을 이렇게 이해했습니다.','틀리거나 빠진 부분은 돌아가 수정하세요. 모르는 조건은 확정하지 않습니다.');main.append(table(['고민','요인','확인 순서'],s.selected.map(k=>[label(k),d.topics[k].factor,k===s.topic?'지금 먼저':'이어서 확인'])));const p=MyMapDecision.plan(d,s);main.append(table(['확인한 질문','내 답변'],p.reason.map(r=>[r.question,r.answer])),P('양보할 수 없는 조건: '+(s.values.boundary||'아직 정하지 않음')));main.append(B('맞아요, 해결 방법 보기',()=>{view='result';render();},'primary'),B('고민과 우선순위 수정',()=>{view='priority';render();},'quiet'));return;}
if(view==='result')result();
}
function label(k){if(s.persona==='first'&&k==='role')return '첫 업무를 잘 해낼 수 있을지 걱정돼요';if(s.persona==='first'&&k==='loss')return '제안받은 급여로 생활할 수 있을지 걱정돼요';if(s.persona==='restart'&&k==='loss')return '다시 일할 때 소득과 추가 비용이 걱정돼요';return d.topics[k].label;}
function advice(d,s){
 const p=MyMapDecision.plan(d,s),k=s.topic,a=s.answers[k]||{},v=s.values||{};
 if(k==='ai')return p;
 const jobs='https://www.saramin.co.kr/zf_user/jobs/public/list',book='https://info.career.go.kr/cloud/w/job/list',interview='https://www.saramin.co.kr/zf_user/career-information/senior-list';
 if(k==='direction'){
  const words=['시장조사 · 데이터 분석 · 리서치','고객 상담 · 제안 영업 · 교육','콘텐츠 기획 · 서비스 기획 · 디자인','운영 관리 · 정산 · 일정 관리'][a.activity];
  const explore=!words||v.browseNames==='yes';
  p.actions=[explore?'커리어넷 직업백과에서 관심 있는 활동을 찾아 직업명 두 개를 골라보세요.':('사람인에서 ‘'+words.split(' · ')[0]+'’로 공고 세 개를 열고, 담당 업무에서 두 번 이상 나오는 일을 찾아보세요.'),explore?'고른 직업명으로 신입·인턴 공고 세 개를 비교해 보세요.':'공고마다 반복되는 업무와 내키지 않는 일을 한 가지씩 대조하세요.',a.avoid!=='4'?'“'+p.reason.at(-1).answer+'”에 해당하는 업무가 얼마나 자주 나오는지 확인하세요.':'반복 업무 중 이번 주에 한 번 직접 해볼 일을 고르세요.'];
  p.links=explore?[['커리어넷 직업백과 열기',book],['사람인 신입·인턴 공고 보기',jobs]]:[['사람인 신입·인턴 공고 3개 비교하기',jobs],['커리어넷 직업백과 열기',book]];
  p.message=words?'검색어 예시: '+words:'직업백과에서 찾은 직업명을 검색어로 사용하세요.';
  p.proof='직함이 달라도 같은 업무가 반복되는지, 피하고 싶은 일이 핵심 업무인지 비교하세요.';
 }
 if(k==='role'){
  const role=v.interviewRole||'',id={'서비스 기획':16,'프로덕트 매니저':16,'마케팅':14,'영업':8,'인사':5,'회계·재무':3,'데이터 분석':2,'소프트웨어 개발':2,'디자인':15,'연구개발':9,'생산·품질관리':11,'고객지원':21,'교육':19}[role];
  const focus=['가장 자주 하는 일과 실제 결과물','처음부터 필요한 기술과 일하면서 배우는 기술','좋은 평가를 받는 결과물의 기준','처음 한 달에 혼자 익혀야 했던 일'][a.gap]||'실제 업무';
  p.actions=[(id?role+' 관련 ':'')+'현직자 인터뷰 두 편에서 '+focus+'에 주목해 보세요.',a.support==='2'?'혼자 맡아야 한다면 익숙하지 않은 일을 하나 골라 공개 자료로 작은 결과물을 만들어 보세요.':'공고에 나온 업무를 직접 해본 일과 처음 해볼 일로 나눠보세요.','글로 확인되지 않는 부분만 현직자에게 짧게 물어보세요.'];
  p.links=[[(id?role+' 관련 ':'')+'사람인 현직자 인터뷰 읽기',interview+(id?'?cat_mcls='+id:'')]];
  if(id)p.links.push([role+' 현직자 찾기 · LinkedIn','https://www.linkedin.com/search/results/people/?keywords='+encodeURIComponent(role)]);
  p.prompt=focus+'에 대해 경험을 한 가지만 나눠주실 수 있을까요?';
  p.message='안녕하세요. '+(id?role+' 직무로의 전환':'이 분야')+'에 관심이 있습니다. 혹시 괜찮으시다면 '+focus+'에 대해 경험을 한 가지만 나눠주실 수 있을까요? 회사 내부 정보는 말씀하지 않으셔도 됩니다.';
  p.proof='여러 인터뷰에 공통으로 등장한 업무와 내 경험이 얼마나 겹치는지 비교하세요. 다른 회사의 사례를 지원한 팀의 실제 조건으로 단정하지 마세요.';
 }
 if(k==='care'){
  const step=MapStep.care(s,MyMapDecision.gap);
  Object.assign(p,step,{step,actions:step.closed?['해결된 일정입니다.']:[step.who+' · '+step.question,step.proof,'조건이 달라지면 이전 답변에서 가능한 방법을 다시 선택하세요.']});
 }else p.step=MapStep.other(s,p);
 if(k==='direction'&&!a.activity)p.step={...p.step,who:'본인 · 직업백과',question:'관심 있는 활동을 직업으로 하는 예시는 무엇인가요?'};
 if(k==='direction'&&s.persona!=='first'){p.actions[0]='커리어넷 직업백과에서 이전 업무와 겹치는 활동이 있는 직업 두 가지를 찾으세요.';p.links=p.step.links=[['커리어넷 직업백과 열기',book]];p.step.question='두 직업에서 지금까지 해본 일과 겹치는 과업은 무엇인가요?';}
 
 return p;
}
function tailored(host,refresh,tools){
 const k=s.topic,v=s.values,box=E('section',undefined,'panel');host.replaceChildren(box);
 function draw(){
 const p=advice(d,s);refresh(p);box.replaceChildren();if(p.step.closed)return;
 function link([title,url],primary){const l=E('a',title,primary?'primary link-button':'quiet');l.href=url;l.target='_blank';l.rel='noopener noreferrer';l.onclick=()=>WCResearch.record('offer_opened');box.append(l);}
 if(k==='role'){
 const l=E('label','관심 직무'),sel=E('select');for(const role of MyMapSolutions.roles)sel.append(E('option',role));sel.value=v.interviewRole||MyMapSolutions.roles[0];sel.onchange=()=>{reset('role');v.interviewRole=sel.value;draw();};l.append(sel);box.append(l);box.append(P('사람인에서 관련 직군의 글을 엽니다. 직무를 선택하면 해당 분야로 바로 연결됩니다.'));
 if(p.links[1]){box.append(P('선택한 직무명만 검색합니다. 로그인이나 메시지 이용 제한이 있을 수 있습니다.'));}
 }else if(k==='direction'){
 box.append(P(p.message));if(s.persona==='first'&&s.answers.direction.activity&&s.answers.direction.activity!=='4')box.append(B(v.browseNames==='yes'?'공고부터 비교하기':'직업 이름부터 모르겠어요',()=>{reset('direction');v.browseNames=v.browseNames==='yes'?'no':'yes';draw();saveProgress();},'quiet'));
 
 box.append(B('공고 3개 나란히 정리하기',()=>{tools.open=true;tools.scrollIntoView();},'quiet'));
 }else{
 box.append(B(p.hasTimes?'요일별 시간 수정하기':'요일별 돌봄 공백 계산하기',()=>{tools.open=true;tools.querySelector('input[type=time]').scrollIntoView({block:'center'});},'quiet'));
 }
 }
 draw();return draw;
}

function checked(k,state=s){return state.checks?.[k]||'미확인';}
function reset(k){
 for(const field of ['checks','execution','outcomes','solutions'])if(s[field])delete s[field][k];
}
function clearTools(k){
 for(const key of Object.keys(s.values))if(key.startsWith(k+'_row')||(k==='role'&&key==='interviewRole')||(k==='direction'&&key==='browseNames')||(k==='unclear'&&/^(factor|concern)_/.test(key)))delete s.values[key];
}
function finish(){s.ready[s.topic]=true;view='result';render();}
function go(k){
 s.topic=k;s.answers[k]||={};
 const qs=MyMapDecision.questions(d,s),idx=qs.findIndex(q=>s.answers[k][q.id]===undefined);
 qi=idx<0?qs.length-1:idx;view=s.ready[k]||idx<0?'result':'question';render();
}
function showStep(panel,p){
 const k=s.topic,m=Resolution.build(d,s,p);
 panel.innerHTML=Resolution.html(m);
 panel.prepend(P((s.primary===k?'최우선 고민 · ':'먼저 정한 고민 · ')+d.topics[s.primary||k].factor));
 const notice=P('');notice.setAttribute('role','status');
 panel.append(B(m.check?.question?'질문 복사':'행동 복사',async()=>{
  try{await navigator.clipboard.writeText(m.question);notice.textContent='복사했습니다.';}
  catch{const sel=getSelection();sel.selectAllChildren(panel.querySelector(m.check?.question?'blockquote':'.ai-action p'));notice.textContent='선택한 문장을 직접 복사하세요.';}
 },'primary'),notice);
 const extras=main.querySelector('.alternatives');if(extras)extras.hidden=!!m.id||!!m.known;
 const controls=E('div',undefined,'progress-fields');panel.append(controls);
 function choose(title,values,value,onchange){
  const l=E('label',title),sel=E('select');sel.setAttribute('aria-label',title);
  for(const [id,text] of values){const opt=E('option',text);opt.value=id;sel.append(opt);}
  sel.value=value;sel.onchange=()=>{onchange(sel.value);saveProgress();showStep(panel,advice(d,s));
   const target=panel.querySelector('[aria-label="'+title+'"]');target?.focus({preventScroll:true});
   if(title==='실제 확인 결과')panel.querySelector('.ai-action').scrollIntoView({block:'center'});
   else target?.scrollIntoView({block:'center'});};
  l.append(sel);controls.append(l);
 }
 const pairs=list=>list.map(v=>[v,v]);
 choose('확인 상태',pairs(['미확인','확인 중','확인함']),m.status,v=>{s.checks[k]=v;delete s.outcomes[k];});
 if(m.status==='확인함'&&m.options.length&&(!m.known||!!m.id)){
  choose('실제 확인 결과',[['','받은 답을 선택하세요'],...m.options.map((o,i)=>[String(i),o[0]])],m.id??'',v=>{s.outcomes[k]=v;delete s.execution[k];delete s.solutions[k];});
 }
 choose('행동 진행',pairs(['시작 전','실행 중','실행함']),m.run,v=>s.execution[k]=v);
 controls.append(P('확인함은 답을 알아봤다는 뜻입니다. 결정은 열어 두셔도 됩니다.'));
}
function result(){
 const p=advice(d,s);WCResearch.record('journey_completed');
 const panel=E('section',undefined,'first-step');showStep(panel,p);main.append(panel);
 const recap=E('details',undefined,'panel');recap.append(E('summary','이전 답변 확인·수정'));
 const qs=MyMapDecision.questions(d,s);
 qs.forEach((q,i)=>{const o=q.options.find(o=>o.id===s.answers[s.topic][q.id]);if(o)recap.append(B(q.title+' · '+o.label,()=>{qi=i;view='question';render();},'quiet'));});
 if(s.topic!=='ai')field(recap,'꼭 지켜야 하는 조건 (선택)','boundary','textarea');
 const limit=P('');const updateLimit=()=>{limit.textContent=s.values.boundary?'지킬 조건 · '+s.values.boundary:'';};recap.addEventListener('input',updateLimit);updateLimit();main.append(limit);
 main.append(recap,saveBox);saveBox.open=s.topic!=='ai';
 if(s.topic!=='ai'){
 const solutions=E('div');main.append(solutions);s.solutions||={};s.solutions[s.topic]||={};
 if(!p.links&&s.topic!=='unclear'){const alt=E('details',undefined,'panel');alt.className='panel alternatives';alt.hidden=!!s.outcomes[s.topic]||!!Resolution.build(d,s,p).known;alt.append(E('summary','다른 방법과 무료 서비스 보기'));solutions.append(alt);MyMapSolutionUI.mount(alt,{topic:s.topic,persona:s.persona,first:s.answers[s.topic]?.[d.topics[s.topic].questions[0].id]},s.solutions[s.topic]);}
 const tools=E('details',undefined,'panel');tools.append(E('summary','필요하면 숫자·시간·경험 비교하기'));tools.addEventListener('toggle',()=>{if(tools.open)WCResearch.record('tool_opened');});const before=main.children.length;if(['salary','loss'].includes(s.topic))cashTool();else if(s.topic==='care')timeTool();else if(s.topic==='unclear')concernTool();else comparisonTool();while(main.children.length>before)tools.append(main.children[before]);main.append(tools);
if(p.links){
 const update=tailored(solutions,fresh=>showStep(panel,fresh),tools);
 if(s.topic==='care')tools.addEventListener('input',e=>{if(e.target.type==='time'){reset('care');update();}});
}
if(['salary','loss'].includes(s.topic))tools.addEventListener('input',()=>{reset('salary');reset('loss');showStep(panel,advice(d,s));});
}
main.append(B('실행 지도 내려받기 · HTML',download,'primary'),B('인쇄 / PDF로 저장',()=>{const w=window.open('','_blank');if(!w){alert('실행 지도를 내려받아 파일 안의 인쇄 버튼을 사용하세요.');return;}w.document.write(mapReport(d,s,label,fieldLabels));w.document.close();w.focus();w.print();},'quiet'));
if(s.topic!=='ai'){s.careStates||={};s.careStates[s.topic]||={};const care=E('details',undefined,'panel');care.append(E('summary','마음이 걸려 행동하기 어렵다면 · 선택'));let mounted=false;care.addEventListener('toggle',()=>{if(care.open&&!mounted){mounted=true;const state=s.careStates[s.topic];if(!state.phase){state.module=MyMapCare.recommended({topic:s.topic});state.phase='concern';}care.append(P('성인 대상 자기관리 체험이며 진단·치료를 대신하지 않습니다. 전문가 검토 전이며 응답은 전송하지 않습니다.'));MyMapCareUI.mount(care,{topic:s.topic,persona:s.persona},state);}});main.append(care);}
const other=E('details',undefined,'panel');other.append(E('summary','다른 고민도 이어서 확인하기'));for(const k of s.selected.filter(k=>k!==s.topic))other.append(B((k===s.primary?'최우선 · ':s.ready[k]?'다시 보기 · ':'보류 · ')+label(k),()=>{go(k);}));other.append(B('고민 추가·우선순위 바꾸기',()=>{view='concerns';render();},'quiet'));main.append(other);MyMapBeta.feedback(main);
}
function cashTool(){const box=E('section',undefined,'panel');box.append(E('h2','월 잔액 비교'),P('단위: 만원/월. 세후 소득 추정액을 직접 입력하세요. 통근·돌봄 비용은 필수 지출에 중복 입력하지 마세요. 없는 비용도 직접 0을 입력해야 합니다. 제안이 없으면 B는 목표 시나리오입니다.'));for(const [k,l] of [['incomeA','현재 월 실수령액'],['incomeB','변경 후 월 실수령액 또는 목표'],['fixedA','현재 월 필수 지출 (통근·돌봄 제외)'],['fixedB','변경 후 월 필수 지출 (통근·돌봄 제외)'],['extraA','현재 월 통근·돌봄 비용'],['extraB','변경 후 월 통근·돌봄 비용']])field(box,l,k,'number');field(box,'B 금액의 근거','pay_source','text','확정 제안 / 담당자 안내 / 내 목표 가정');const out=P('');box.append(B('월 잔액 비교하기',()=>{const r=MyMapDecision.cash(s.values);out.textContent=r?`현재 잔액 ${r.a.toFixed(1)}만원 / 변경 후 ${r.b.toFixed(1)}만원 / 차이 ${r.change.toFixed(1)}만원. ${r.b<0?'입력한 지출이 소득보다 큽니다. 부족액을 메울 확정 조건을 먼저 확인하세요.':'미포함 지출과 소득의 확정 여부를 확인한 뒤 판단하세요.'}`:'모든 금액에 0 이상의 숫자를 입력해 주세요. 빈칸을 0으로 계산하지 않습니다.';s.values.cash_result=out.textContent;},'primary'),out);main.append(box);}
function timeTool(){const box=E('section',undefined,'panel');box.append(E('h2','시간·돌봄 공백 비교'),P('단위: 시간/주. 근무시간·초과근무·통근을 중복 없이 입력하세요. 주간 총시간과 특정 요일의 공백은 별도로 확인합니다.'));for(const [k,l] of [['workA','현재 주간 기본 근무시간'],['workB','변경 후 주간 기본 근무시간'],['commuteA','현재 주간 왕복 통근시간 합계'],['commuteB','변경 후 주간 왕복 통근시간 합계'],['extraHoursA','현재 주간 초과근무시간'],['extraHoursB','변경 후 주간 초과근무시간']])field(box,l,k,'number');const out=P('');box.append(B('주간 시간 비교하기',()=>{const r=MyMapDecision.hours(s.values);out.textContent=r?`현재 ${r.a}시간 / 변경 후 ${r.b}시간 / 주간 차이 ${r.change}시간. 이것만으로 돌봄 가능 여부를 판단하지 마세요.`:'모든 시간을 입력하고 합계가 주 168시간 이내인지 확인해 주세요.';s.values.hours_result=out.textContent;},'primary'),out,E('h3','요일별 돌봄 공백'),P('같은 날 기준입니다. 야간을 넘어가는 일정은 아래 메모에 별도 기록하세요.'));for(const day of ['월','화','수','목','금','토','일']){const row=E('section');row.append(E('h3',day+'요일'));field(row,'현재 귀가 가능 시각',day+'A','time');field(row,'변경 후 귀가 가능 시각',day+'B','time');field(row,'돌봄이 시작되어야 하는 시각',day+'C','time');box.append(row);}const daily=P('');box.append(B('요일별 공백 확인',()=>{daily.textContent=['월','화','수','목','금','토','일'].map(day=>{const a=MyMapDecision.gap(s.values[day+'A'],s.values[day+'C']),b=MyMapDecision.gap(s.values[day+'B'],s.values[day+'C']);return `${day}: 현재 ${a===null?'미확인':a+'분'}, 변경 후 ${b===null?'미확인':b+'분'}`;}).join(' / ');s.values.care_result=daily.textContent;},'primary'),daily);field(box,'공백을 맡을 사람·서비스와 확인된 시간 또는 야간 일정','care_cover','textarea');main.append(box);}
function comparisonTool(){const box=E('section',undefined,'panel');const role=s.topic==='role',apply=s.topic==='application',interview=s.topic==='interview';box.append(E('h2',role?'새 업무와 내 경험 대조표':apply?'공고 조건과 경험 증거표':interview?'면접 답변 작성 도구':'선택 조건 비교표'));const prompts=s.topic==='stay'&&s.answers.stay.cause==='2'?['역할 · 시작일 · 성과 기준','현재 팀에서 정해진 내용','사내 이동 또는 이직 대안']:s.topic==='direction'?['공고·직무명','실제 담당 업무','반복되는 업무·피하고 싶은 일']:role?['새 직무의 실제 업무','내가 해본 유사 업무와 증거','부족한 역량·교육 지원·확인할 질문']:apply?['공고의 필수 조건','본인 역할·행동·결과·증빙','부족한 증거와 보완 작업']:interview?['막힌 면접 질문','상황·내 역할·행동·결과','직무 연결·예상 추가 질문']:['비교 기준 또는 업무','선택지 A의 확인한 내용','선택지 B의 확인한 내용'];for(let row=1;row<=3;row++){box.append(E('h3',s.topic==='stay'&&s.answers.stay.cause==='2'?['맡을 역할','시작 시점','평가할 성과'][row-1]:'항목 '+row));prompts.forEach((x,i)=>field(box,x,s.topic+'_row'+row+'_'+i,'textarea'));}box.append(P('확인하지 않은 내용은 미확인으로 남기세요. 아래 다운로드에 작성한 내용이 함께 담깁니다.'));main.append(box);}
function concernTool(){const box=E('section',undefined,'panel');box.append(E('h2','내 고민을 하나씩 나누기'));for(let row=1;row<=3;row++){field(box,'고민 '+row,'concern_'+row,'textarea','예: 새 직무가 낯설어 잘할 자신이 없어요');field(box,'이 고민의 핵심 단어','factor_'+row,'text','예: 직무 적응 / 소득 / 돌봄 시간');}box.append(P('정리한 단어에 맞는 고민을 아래에서 추가하면 구체적인 질문으로 이동합니다. 글을 자동으로 분석하거나 원인을 진단하지 않습니다.'));main.append(box);}
function mapReport(d,s,label,fieldLabels){
 const v=s.values,D=MyMapDecision,who=d.personas[s.persona],keys=[s.topic,...s.selected.filter(k=>k!==s.topic)];
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const show=x=>String(x??'').trim()?esc(x):'미확인';
 const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+show(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const num=x=>x==null?'미확인':x.toLocaleString('ko-KR',{maximumFractionDigits:2});
 const pair=(name,a,b)=>[name,num(a),num(b),a==null||b==null?'미확인':(b>a?'+':'')+num(b-a)];
 const plan=k=>advice(d,{...s,topic:k});
 const done=k=>s.ready?.[k]||k===s.topic;
 const heading=k=>esc(d.topics[k].factor);
 const route=keys.map(k=>'<article><small>'+(k===(s.primary||s.topic)?'최우선 고민':done(k)?'함께 살펴본 고민':'보류')+'</small><h3>'+heading(k)+'</h3>'+esc(label(k))+
 (s.answers[k]?'<ol>'+D.questions(d,{...s,topic:k}).flatMap(q=>{const o=q.options.find(o=>o.id===s.answers[k][q.id]);return o?['<li><span>'+esc(q.title)+'</span><b>'+esc(o.label)+'</b></li>']:[];}).join('')+'</ol>':'')+'</article>').join('');
 const model=k=>Resolution.build(d,{...s,topic:k},plan(k));
 let compare=table(['고민','확인 상태','실행'],keys.map(k=>[d.topics[k].factor,done(k)?model(k).status:'보류',done(k)?model(k).run:'보류']));
  for(const [id,title,fields,fn,total] of [
 ['salary','월 소득과 지출 · 만원',[['income','실수령액'],['fixed','필수 지출'],['extra','통근·돌봄비']],D.cash,'월 잔액'],
 ['care','주간 시간 · 시간',[['work','근무'],['commute','통근'],['extraHours','초과근무']],D.hours,'총 소요 시간']]){
 if(!keys.includes(id)&&!(id==='salary'&&keys.includes('loss')))continue;
 if(fields.some(([key])=>v[key+'A']||v[key+'B'])){
 const r=fn(v),rows=fields.map(([k,n])=>pair(n,D.number(v[k+'A']),D.number(v[k+'B'])));
 rows.push(pair(total,r?.a,r?.b));compare+='<h3>'+title+'</h3>'+table(['항목','현재','변경 후','차이'],rows);
 if(!r)compare+='<p>총계 미확인 · 빈칸은 0으로 계산하지 않습니다. 입력값과 단위를 확인하세요.</p>';
 if(id==='salary')compare+='<p>변경 후 금액의 근거: '+show(v.pay_source)+'</p>';
 }
 if(id==='care'){
 const days=Array.from('월화수목금토일').filter(t=>['A','B','C'].some(x=>v[t+x]));
 if(days.length)compare+='<h3>요일별 돌봄 공백 · 분</h3>'+table(['요일','시작','현재 귀가','변경 귀가','현재 공백','변경 공백'],days.map(t=>[t,v[t+'C'],v[t+'A'],v[t+'B'],num(D.gap(v[t+'A'],v[t+'C'])),num(D.gap(v[t+'B'],v[t+'C']))]));
 if(v.care_cover)compare+='<p>'+esc(v.care_cover)+'</p>';
 }}
 for(const k of keys){
 if(['salary','loss','care'].includes(k))continue;
 const unclear=k==='unclear',heads=unclear?['내 고민','핵심 단어']:[0,1,2].map(i=>fieldLabels[k+'_row1_'+i]);
 const rows=[1,2,3].map(j=>unclear?[v['concern_'+j],v['factor_'+j]]:heads.map((_,i)=>v[k+'_row'+j+'_'+i])).filter(row=>row.some(Boolean));
 if(rows.length)compare+='<h3>'+heading(k)+' · 내 비교표</h3>'+table(heads,rows);
 }
 const active=s.topic,lead=Resolution.html(model(active));
 const steps=keys.filter(done).map(k=>{
  const m=model(k),extra=m.id||m.known||!s.solutions?.[k]?.explicit?'':s.solutions[k].solutionSummary||'';
  const [name,url,...msg]=extra.split('\n');
  return (k===active?'':Resolution.html(m))+(extra?'<h3>'+esc(name)+'</h3>'+(/^https:\/\//.test(url)?'<a rel="noreferrer" href="'+esc(url)+'">선택한 방법 열기</a>':'')+'<div class="memo">'+esc(msg.join('\n'))+'</div>':'');
 }).join('');
  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>MyMap · 나의 실행 지도</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#edf3f2;color:#183748;font:16px/1.65 system-ui,"Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere}main{max-width:920px;margin:28px auto;background:white;padding:5%;border-radius:24px}header{background:#123348;color:white;padding:28px;border-radius:18px}header b,small,em,a{color:#00776e;font-weight:750}header b{color:#92e7d7}time{float:right;font-size:13px}h1{font-size:clamp(25px,4vw,38px);margin:16px 0 6px}h2{font-size:23px;margin:36px 0 16px;border-bottom:2px solid #183748;padding-bottom:9px}h3{margin:16px 0 6px}aside,.memo{padding:16px;background:#e6f6f1;border-radius:10px;margin:12px 0;white-space:pre-wrap}.root{background:#1a5560;color:white;padding:14px;border-radius:10px}.tree{margin-left:12px;padding:12px 0 0 22px;border-left:2px solid #84b8b2}article{position:relative;border:1px solid #d4e4e2;padding:18px;border-radius:12px;margin:0 0 16px}article:before{content:"";position:absolute;left:-24px;top:30px;width:23px;border-top:2px solid #84b8b2}article h3{margin:0}ol{list-style:none;padding:0 0 0 10px}li{position:relative;border-left:2px solid #b4dcd5;padding:0 0 14px 20px}li:before{content:"";position:absolute;left:-6px;top:7px;background:#07877b;width:10px;height:10px;border-radius:50%}span{display:block;color:#536b79;font-size:14px}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:14px}td,th{padding:10px;border:1px solid #d4e4e2;text-align:left;vertical-align:top;white-space:pre-wrap}th{background:#20475b;color:white}tr:nth-child(even){background:#f2f8f8}td:first-child{font-weight:700}.step{display:flex;gap:14px;padding:12px 0;border-bottom:1px solid #d4e4e2}em{font-style:normal;white-space:nowrap;flex:0 0 2.4em;word-break:normal}footer,nav{color:#536b79;font-size:13px;margin:20px 0}button{background:#006e63;color:white;padding:12px 18px;border:0;border-radius:9px;cursor:pointer}
@media(max-width:560px){main{margin:0;border-radius:0}td,th{padding:5px;font-size:12px;word-break:normal}header{padding:18px}article{padding:12px}}
@page{size:A4;margin:14mm}@media print{body,main{background:white;margin:0;padding:0;font-size:10pt;print-color-adjust:exact;-webkit-print-color-adjust:exact}nav{display:none}tr,li,.step,aside,header{break-inside:avoid}h2,h3,h4,.root{break-after:avoid}td,th{font-size:9pt;padding:6px}h2{margin-top:18px}article{break-inside:avoid}a{color:#145c57}}
blockquote{margin:12px 0;font-size:1.15em;font-weight:bold} .first-step{white-space:normal} .step>div{min-width:0} @media print{thead{display:table-header-group}article{padding:10px}li{padding-bottom:7px}h2{font-size:15pt;margin:14px 0 8px}h3{margin-top:8px}table{break-inside:avoid}blockquote{break-inside:avoid}} 
.ai-card{word-break:keep-all;overflow-wrap:anywhere}
.ai-card h2{margin:6px 0 14px;font-size:1.45em}
.ai-card section{margin:0 0 13px;break-inside:avoid}
.ai-card strong{color:#176258;font-size:.92em}
.ai-card p{margin:3px 0 0;color:#133948;line-height:1.52}
.ai-card .ai-action,.ai-card .ai-note{padding:14px;background:white;border-radius:12px;border:1px solid #b7dcd4}
.ai-card .ai-note{background:#fff9ea;border-color:#e4d8b6}
.ai-card blockquote{font-size:1em;margin:10px 0 0}
.ai-card small:last-child{display:block;margin:10px 0}
@media print{.ai-card{break-inside:avoid}} </style><main><header><time>${new Date().toLocaleDateString('ko-KR')}</time><b>MyMap / CAREER</b><h1>나의 실행 지도</h1>${esc(who.label)} · ${esc(who.stages[s.stage].label)}</header>
<nav><button onclick="window.print()">인쇄 / PDF로 저장</button>　인쇄 창에서 ‘PDF로 저장’을 선택하세요.</nav>
<p>최우선 고민 · ${heading(s.primary||active)}</p>${lead}
${v.boundary?'<p class="memo">꼭 지킬 조건 · '+esc(v.boundary)+'</p>':''}
<h2>01　내가 선택한 경로</h2><div class="root">${esc(who.stages[s.stage].label)}</div><div class="tree">${route}</div>
<h2>02　선택지 비교</h2>${compare}${steps?'<h2>03　실행 순서와 판단 기준</h2>'+steps:''}
<footer>MyMap　/　개인용 실행 지도 · 공유하기 전에 메모와 소득 등 개인 정보를 확인하세요.</footer></main></html>`;
}
function download(){
 const html=mapReport(d,s,label,fieldLabels),a=E('a');
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 a.download='MyMap-실행지도-'+new Date().toISOString().slice(0,10)+'.html';
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);WCResearch.record('plan_downloaded');
}
})();