(async function(){'use strict';
const main=document.getElementById('career'),E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;},P=s=>E('p',s),B=(s,fn,cls='option')=>{const n=E('button',s,cls);n.type='button';n.onclick=fn;return n;};
const fieldLabels={};
let d,s={selected:[],answers:{},notes:[],values:{},constraints:'',consent:false},view='start',qi=0,outputText='';
const oldFooter=document.querySelector('footer');oldFooter.replaceChildren(E('strong','MyMap · 내 고민의 다음 방향'));MyMapBeta.privacy(oldFooter,()=>{WCResearch.reset();s={selected:[],answers:{},notes:[],values:{},constraints:'',consent:false};view='start';render();});
try{const r=await fetch('decision-flow.json');if(!r.ok)throw Error('질문 파일 응답 오류');d=await r.json();render();}catch(e){main.replaceChildren(E('h1','질문을 불러오지 못했습니다'),P('decision-flow.json 파일이 함께 업로드되었는지 확인해 주세요.'),B('다시 시도',()=>location.reload()));}
function header(title,sub){main.append(P('MYMAP · 고민을 찾는 과정'),E('h1',title));if(sub)main.append(P(sub));}
function field(parent,label,key,type='text',placeholder=''){fieldLabels[key]=label;const l=E('label',label),i=E(type==='textarea'?'textarea':'input');if(type!=='textarea')i.type=type;i.value=s.values[key]||'';i.placeholder=placeholder;if(type==='number'){i.min='0';i.step='any';}i.maxLength=1000;i.oninput=()=>s.values[key]=i.value;l.append(i);parent.append(l);return i;}
function back(to){main.append(B('이전으로',()=>{view=to;render();},'quiet'));}
function table(headers,rows){const wrap=E('div',undefined,'table-wrap'),t=E('table'),head=E('tr');headers.forEach(x=>head.append(E('th',x)));const thead=E('thead');thead.append(head);t.append(thead);const body=E('tbody');rows.forEach(row=>{const tr=E('tr');row.forEach(x=>tr.append(E('td',x)));body.append(tr);});t.append(body);wrap.append(t);return wrap;}
function render(){main.replaceChildren();window.scrollTo(0,0);
if(view==='start'){header('어떤 선택 앞에서 멈추셨나요?','지금 상황에서 출발해 고민을 나누고, 가장 중요한 문제부터 구체적으로 확인합니다.');for(const [k,p] of Object.entries(d.personas))main.append(B(p.label,()=>{WCResearch.reset();WCResearch.allow(MyMapBeta.optedIn());WCResearch.setExperiment('pilot_02_'+k+'_'+MyMapBeta.source());WCResearch.record('journey_started');s.persona=k;s.topic=null;s.stage=null;s.careStates={};s.solutions={};s.selected=[];s.answers={};s.values={};view='stage';render();}));MyMapBeta.consent(main);main.append(P('성인 대상 체험 · 회원가입 없이 무료로 시작합니다.'));return;}
if(view==='stage'){back('start');header(d.personas[s.persona].label,'현재 어느 단계인지에 따라 질문과 해결 방법이 달라집니다.');for(const [id,p] of Object.entries(d.personas[s.persona].stages))main.append(B(p.label,()=>{s.stage=id;s.topic=null;s.selected=[];s.answers={};view='concerns';render();}));return;}
if(view==='concerns'){back('stage');header('지금 걸리는 것을 모두 골라주세요.','한 가지만 고르지 않아도 됩니다. 다음 화면에서 우선순위를 정합니다.');const topics=d.personas[s.persona].stages[s.stage].topics;for(const k of topics){const l=E('label',undefined,'check'),i=E('input');i.type='checkbox';i.checked=s.selected.includes(k);i.onchange=()=>{s.selected=i.checked?[...s.selected,k]:s.selected.filter(x=>x!==k);};l.append(i,E('span',label(k)));main.append(l);}const err=P('');main.append(B('고민 정리하기',()=>{if(!s.selected.length){err.textContent='현재 걸리는 고민을 한 가지 이상 골라주세요.';return;}view='priority';render();},'primary'),err);return;}
if(view==='priority'){
 back('concerns');
 const single=s.selected.length===1;
 header('어떤 고민이 풀리면 결정이 쉬워질까요?',single?'선택한 고민을 확인하고 다음 질문으로 넘어가세요.':'먼저 살펴볼 고민 하나를 선택하세요. 나머지는 결과에서 이어서 확인할 수 있습니다.');
 const form=E('form'),err=P('');
 err.setAttribute('role','alert');
 let chosen=single?s.selected[0]:s.selected.includes(s.topic)?s.topic:null;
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
  s.values.boundary=note.value.trim();s.topic=chosen;s.answers[chosen]||={};qi=0;view='question';render();
 };
 main.append(form);return;
}
if(view==='question'){const t=d.topics[s.topic],questions=MyMapDecision.questions(d,s),q=questions[qi];main.append(B('이전 질문',()=>{if(qi>0)qi--;else view='priority';render();},'quiet'));header(q.title,`${d.personas[s.persona].stages[s.stage].label} · ${t.factor} · 추가 확인 ${qi+1}`);for(const o of q.options)main.append(B((s.answers[s.topic][q.id]===o.id?'선택됨 · ':'')+o.label,()=>{s.answers[s.topic][q.id]=o.id;if(qi<MyMapDecision.questions(d,s).length-1)qi++;else view='summary';render();}));return;}
if(view==='summary'){back('question');header('고민을 이렇게 이해했습니다.','틀리거나 빠진 부분은 돌아가 수정하세요. 모르는 조건은 확정하지 않습니다.');main.append(table(['고민','요인','확인 순서'],s.selected.map(k=>[label(k),d.topics[k].factor,k===s.topic?'지금 먼저':'이어서 확인'])));const p=MyMapDecision.plan(d,s);main.append(table(['확인한 질문','내 답변'],p.reason.map(r=>[r.question,r.answer])),P('양보할 수 없는 조건: '+(s.values.boundary||'아직 정하지 않음')));main.append(B('맞아요, 해결 방법 보기',()=>{view='result';render();},'primary'),B('고민과 우선순위 수정',()=>{view='priority';render();},'quiet'));return;}
if(view==='result')result();
}
function label(k){if(s.persona==='first'&&k==='role')return '첫 업무를 잘 해낼 수 있을지 걱정돼요';if(s.persona==='first'&&k==='loss')return '제안받은 급여로 생활할 수 있을지 걱정돼요';if(s.persona==='restart'&&k==='loss')return '다시 일할 때 소득과 추가 비용이 걱정돼요';return d.topics[k].label;}
function result(){back('summary');const p=MyMapDecision.plan(d,s);WCResearch.record('journey_completed');header(p.factor+' · 나의 다음 행동',label(s.topic));main.append(P(p.reason[0].answer+'라고 답하셨습니다.'));
const panel=E('section',undefined,'panel highlight');panel.append(E('h2','지금은 이 한 가지부터'),P(p.actions[0]));main.append(panel);
const solutions=E('div');main.append(solutions);s.solutions||={};s.solutions[s.topic]||={};MyMapSolutionUI.mount(solutions,{topic:s.topic,persona:s.persona,first:s.answers[s.topic]?.[d.topics[s.topic].questions[0].id]},s.solutions[s.topic]);
const remaining=E('details',undefined,'panel');remaining.append(E('summary','다음 순서와 판단 기준 보기'));const ol=E('ol');p.actions.slice(1).forEach(a=>ol.append(E('li',a)));remaining.append(ol,P(p.proof),P('지켜야 할 조건: '+(s.values.boundary||'아직 정하지 않음')));main.append(remaining);
const tools=E('details',undefined,'panel');tools.append(E('summary','필요하면 숫자·시간·경험 비교하기'));tools.addEventListener('toggle',()=>{if(tools.open)WCResearch.record('tool_opened');});const before=main.children.length;if(['salary','loss'].includes(s.topic))cashTool();else if(s.topic==='care')timeTool();else if(s.topic==='unclear')concernTool();else comparisonTool();while(main.children.length>before)tools.append(main.children[before]);main.append(tools);
main.append(B('실행 지도 내려받기 · HTML',download,'primary'),B('인쇄 / PDF로 저장',()=>{const w=window.open('','_blank');if(!w){alert('실행 지도를 내려받아 파일 안의 인쇄 버튼을 사용하세요.');return;}w.document.write(mapReport(d,s,label,fieldLabels));w.document.close();w.focus();w.print();},'quiet'));
s.careStates||={};s.careStates[s.topic]||={};const care=E('details',undefined,'panel');care.append(E('summary','마음이 걸려 행동하기 어렵다면 · 선택'));let mounted=false;care.addEventListener('toggle',()=>{if(care.open&&!mounted){mounted=true;const state=s.careStates[s.topic];if(!state.phase){state.module=MyMapCare.recommended({topic:s.topic});state.phase='concern';}care.append(P('성인 대상 자기관리 체험이며 진단·치료를 대신하지 않습니다. 전문가 검토 전이며 응답은 전송하지 않습니다.'));MyMapCareUI.mount(care,{topic:s.topic,persona:s.persona},state);}});main.append(care);
const other=E('details',undefined,'panel');other.append(E('summary','다른 고민도 이어서 확인하기'));for(const k of s.selected.filter(k=>k!==s.topic))other.append(B(label(k),()=>{s.topic=k;s.answers[k]||={};qi=0;view='question';render();}));other.append(B('고민 추가·우선순위 바꾸기',()=>{view='concerns';render();},'quiet'));main.append(other);MyMapBeta.feedback(main);
}
function cashTool(){const box=E('section',undefined,'panel');box.append(E('h2','월 잔액 비교'),P('단위: 만원/월. 세후 소득 추정액을 직접 입력하세요. 통근·돌봄 비용은 필수 지출에 중복 입력하지 마세요. 없는 비용도 직접 0을 입력해야 합니다. 제안이 없으면 B는 목표 시나리오입니다.'));for(const [k,l] of [['incomeA','현재 월 실수령액'],['incomeB','변경 후 월 실수령액 또는 목표'],['fixedA','현재 월 필수 지출 (통근·돌봄 제외)'],['fixedB','변경 후 월 필수 지출 (통근·돌봄 제외)'],['extraA','현재 월 통근·돌봄 비용'],['extraB','변경 후 월 통근·돌봄 비용']])field(box,l,k,'number');field(box,'B 금액의 근거','pay_source','text','확정 제안 / 담당자 안내 / 내 목표 가정');const out=P('');box.append(B('월 잔액 비교하기',()=>{const r=MyMapDecision.cash(s.values);out.textContent=r?`현재 잔액 ${r.a.toFixed(1)}만원 / 변경 후 ${r.b.toFixed(1)}만원 / 차이 ${r.change.toFixed(1)}만원. ${r.b<0?'입력한 지출이 소득보다 큽니다. 부족액을 메울 확정 조건을 먼저 확인하세요.':'미포함 지출과 소득의 확정 여부를 확인한 뒤 판단하세요.'}`:'모든 금액에 0 이상의 숫자를 입력해 주세요. 빈칸을 0으로 계산하지 않습니다.';s.values.cash_result=out.textContent;},'primary'),out);main.append(box);}
function timeTool(){const box=E('section',undefined,'panel');box.append(E('h2','시간·돌봄 공백 비교'),P('단위: 시간/주. 근무시간·초과근무·통근을 중복 없이 입력하세요. 주간 총시간과 특정 요일의 공백은 별도로 확인합니다.'));for(const [k,l] of [['workA','현재 주간 기본 근무시간'],['workB','변경 후 주간 기본 근무시간'],['commuteA','현재 주간 왕복 통근시간 합계'],['commuteB','변경 후 주간 왕복 통근시간 합계'],['extraHoursA','현재 주간 초과근무시간'],['extraHoursB','변경 후 주간 초과근무시간']])field(box,l,k,'number');const out=P('');box.append(B('주간 시간 비교하기',()=>{const r=MyMapDecision.hours(s.values);out.textContent=r?`현재 ${r.a}시간 / 변경 후 ${r.b}시간 / 주간 차이 ${r.change}시간. 이것만으로 돌봄 가능 여부를 판단하지 마세요.`:'모든 시간을 입력하고 합계가 주 168시간 이내인지 확인해 주세요.';s.values.hours_result=out.textContent;},'primary'),out,E('h3','요일별 돌봄 공백'),P('같은 날 기준입니다. 야간을 넘어가는 일정은 아래 메모에 별도 기록하세요.'));for(const day of ['월','화','수','목','금','토','일']){const row=E('section');row.append(E('h3',day+'요일'));field(row,'현재 귀가 가능 시각',day+'A','time');field(row,'변경 후 귀가 가능 시각',day+'B','time');field(row,'돌봄이 시작되어야 하는 시각',day+'C','time');box.append(row);}const daily=P('');box.append(B('요일별 공백 확인',()=>{daily.textContent=['월','화','수','목','금','토','일'].map(day=>{const a=MyMapDecision.gap(s.values[day+'A'],s.values[day+'C']),b=MyMapDecision.gap(s.values[day+'B'],s.values[day+'C']);return `${day}: 현재 ${a===null?'미확인':a+'분'}, 변경 후 ${b===null?'미확인':b+'분'}`;}).join(' / ');s.values.care_result=daily.textContent;},'primary'),daily);field(box,'공백을 맡을 사람·서비스와 확인된 시간 또는 야간 일정','care_cover','textarea');main.append(box);}
function comparisonTool(){const box=E('section',undefined,'panel');const role=s.topic==='role',apply=s.topic==='application',interview=s.topic==='interview';box.append(E('h2',role?'새 업무와 내 경험 대조표':apply?'공고 조건과 경험 증거표':interview?'면접 답변 작성 도구':'선택 조건 비교표'));const prompts=role?['새 직무의 실제 업무','내가 해본 유사 업무와 증거','부족한 역량·교육 지원·확인할 질문']:apply?['공고의 필수 조건','본인 역할·행동·결과·증빙','부족한 증거와 보완 작업']:interview?['막힌 면접 질문','상황·내 역할·행동·결과','직무 연결·예상 추가 질문']:['비교 기준 또는 업무','선택지 A의 확인한 내용','선택지 B의 확인한 내용'];for(let row=1;row<=3;row++){box.append(E('h3','항목 '+row));prompts.forEach((x,i)=>field(box,x,s.topic+'_row'+row+'_'+i,'textarea'));}box.append(P('확인하지 않은 내용은 미확인으로 남기세요. 아래 다운로드에 작성한 내용이 함께 담깁니다.'));main.append(box);}
function concernTool(){const box=E('section',undefined,'panel');box.append(E('h2','내 고민을 하나씩 나누기'));for(let row=1;row<=3;row++){field(box,'고민 '+row,'concern_'+row,'textarea','예: 새 직무가 낯설어 잘할 자신이 없어요');field(box,'이 고민의 핵심 단어','factor_'+row,'text','예: 직무 적응 / 소득 / 돌봄 시간');}box.append(P('정리한 단어에 맞는 고민을 아래에서 추가하면 구체적인 질문으로 이동합니다. 글을 자동으로 분석하거나 원인을 진단하지 않습니다.'));main.append(box);}
function mapReport(d,s,label,fieldLabels){
 const v=s.values,D=MyMapDecision,who=d.personas[s.persona],keys=[s.topic,...s.selected.filter(k=>k!==s.topic)];
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const show=x=>String(x??'').trim()?esc(x):'미확인';
 const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+show(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const num=x=>x==null?'미확인':x.toLocaleString('ko-KR',{maximumFractionDigits:2});
 const pair=(name,a,b)=>[name,num(a),num(b),a==null||b==null?'미확인':(b>a?'+':'')+num(b-a)];
 const plan=k=>{const p=D.plan(d,{...s,topic:k});return {...p,actions:p.actions.map(a=>a.replace('아래 월 잔액 계산기에','MyMap 월 잔액 계산기에').replace('아래 시간 비교에','MyMap 시간 비교 도구에').replace('아래 비교표에','MyMap 비교 도구에').replace('인가요?에 “','인가요?”에 “').replace('추가 확인 항목: ','추가 확인 항목: “').replace('인가요?”에 “','인가요?에 “').replace('?에 “','?”에 “'))};};
 const done=k=>D.questions(d,{...s,topic:k}).every(q=>q.options.some(o=>o.id===s.answers[k]?.[q.id]));
 const heading=k=>esc(d.topics[k].factor);
 const route=keys.map((k,i)=>'<article><small>'+(i?done(k)?'함께 확인한 고민':'이어서 볼 고민':'우선 고민')+'</small><h3>'+heading(k)+'</h3>'+esc(label(k))+
 (s.answers[k]?'<ol>'+D.questions(d,{...s,topic:k}).map(q=>'<li><span>'+esc(q.title)+'</span><b>'+show(q.options.find(o=>o.id===s.answers[k][q.id])?.label)+'</b></li>').join('')+'</ol>':'')+'</article>').join('');
 let compare=table(['고민','확인한 내용','다음 행동'],keys.map(k=>[d.topics[k].factor,done(k)?plan(k).reason[0].answer:'아직 확인 전',done(k)?plan(k).actions[0]:'해당 고민의 질문 이어가기']));
 for(const [id,title,fields,fn,total] of [
 ['salary','월 소득과 지출 · 만원',[['income','실수령액'],['fixed','필수 지출'],['extra','통근·돌봄비']],D.cash,'월 잔액'],
 ['care','주간 시간 · 시간',[['work','근무'],['commute','통근'],['extraHours','초과근무']],D.hours,'총 소요 시간']]){
 if(!keys.includes(id)&&!(id==='salary'&&keys.includes('loss')))continue;
 const r=fn(v),rows=fields.map(([k,n])=>pair(n,D.number(v[k+'A']),D.number(v[k+'B'])));
 rows.push(pair(total,r?.a,r?.b));compare+='<h3>'+title+'</h3>'+table(['항목','현재','변경 후','차이'],rows);
 if(!r)compare+='<p>총계 미확인 · 빈칸은 0으로 계산하지 않습니다. 입력값과 단위를 확인하세요.</p>';
 if(id==='salary')compare+='<p>변경 후 금액의 근거: '+show(v.pay_source)+'</p>';
 else{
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
 const steps=keys.filter(done).map(k=>{
 const [title,url,...msg]=(s.solutions?.[k]?.solutionSummary||'').split('\n');
 return '<section><h3>'+heading(k)+'</h3>'+plan(k).actions.map((a,i)=>'<div class="step"><em>'+String(i+1).padStart(2,'0')+'</em>'+esc(a)+'</div>').join('')+'<aside>판단 기준 · '+esc(plan(k).proof)+'</aside>'+
 (title?'<h4>'+esc(title)+' · '+esc(s.solutions[k].solutionWhen)+'</h4>'+(/^https:\/\//i.test(url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">관련 서비스 열기 ↗</a>':'')+'<p class="memo">'+esc(msg.join('\n'))+'</p>':'')+'</section>';
 }).join('');
 return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>MyMap · 나의 실행 지도</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#edf3f2;color:#183748;font:16px/1.65 system-ui,"Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere}main{max-width:920px;margin:28px auto;background:white;padding:5%;border-radius:24px}header{background:#123348;color:white;padding:28px;border-radius:18px}header b,small,em,a{color:#00776e;font-weight:750}header b{color:#92e7d7}time{float:right;font-size:13px}h1{font-size:clamp(25px,4vw,38px);margin:16px 0 6px}h2{font-size:23px;margin:36px 0 16px;border-bottom:2px solid #183748;padding-bottom:9px}h3{margin:16px 0 6px}aside,.memo{padding:16px;background:#e6f6f1;border-radius:10px;margin:12px 0;white-space:pre-wrap}.root{background:#1a5560;color:white;padding:14px;border-radius:10px}.tree{margin-left:12px;padding:12px 0 0 22px;border-left:2px solid #84b8b2}article{position:relative;border:1px solid #d4e4e2;padding:18px;border-radius:12px;margin:0 0 16px}article:before{content:"";position:absolute;left:-24px;top:30px;width:23px;border-top:2px solid #84b8b2}article h3{margin:0}ol{list-style:none;padding:0 0 0 10px}li{position:relative;border-left:2px solid #b4dcd5;padding:0 0 14px 20px}li:before{content:"";position:absolute;left:-6px;top:7px;background:#07877b;width:10px;height:10px;border-radius:50%}span{display:block;color:#536b79;font-size:14px}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:14px}td,th{padding:10px;border:1px solid #d4e4e2;text-align:left;vertical-align:top;white-space:pre-wrap}th{background:#20475b;color:white}tr:nth-child(even){background:#f2f8f8}td:first-child{font-weight:700}.step{display:flex;gap:14px;padding:12px 0;border-bottom:1px solid #d4e4e2}em{font-style:normal}footer,nav{color:#536b79;font-size:13px;margin:20px 0}button{background:#006e63;color:white;padding:12px 18px;border:0;border-radius:9px;cursor:pointer}
@media(max-width:560px){main{margin:0;border-radius:0}td,th{padding:5px;font-size:12px;word-break:normal}header{padding:18px}article{padding:12px}}
@page{size:A4;margin:14mm}@media print{body,main{background:white;margin:0;padding:0;font-size:10pt;print-color-adjust:exact;-webkit-print-color-adjust:exact}nav{display:none}tr,li,.step,aside,header{break-inside:avoid}h2,h3,h4,.root{break-after:avoid}td,th{font-size:9pt;padding:6px}h2{margin-top:18px}article{break-inside:avoid}a{color:#145c57}}
</style><main><header><time>${new Date().toLocaleDateString('ko-KR')}</time><b>MyMap / CAREER</b><h1>나의 실행 지도</h1>${esc(who.label)} · ${esc(who.stages[s.stage].label)}</header>
<nav><button onclick="window.print()">인쇄 / PDF로 저장</button>　인쇄 창에서 ‘PDF로 저장’을 선택하세요.</nav>
<aside><small>지금 먼저 할 일 · ${heading(s.topic)}</small><br><strong>${esc(plan(s.topic).actions[0])}</strong></aside>
${v.boundary?'<p class="memo">꼭 지킬 조건 · '+esc(v.boundary)+'</p>':''}
<h2>01　내가 선택한 경로</h2><div class="root">${esc(who.stages[s.stage].label)}</div><div class="tree">${route}</div>
<h2>02　선택지 비교</h2>${compare}<h2>03　실행 순서와 판단 기준</h2>${steps}
<footer>MyMap　/　개인용 실행 지도 · 공유하기 전에 메모와 소득 등 개인 정보를 확인하세요.</footer></main></html>`;
}
function download(){
 const html=mapReport(d,s,label,fieldLabels),a=E('a');
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 a.download='MyMap-실행지도-'+new Date().toISOString().slice(0,10)+'.html';
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);WCResearch.record('plan_downloaded');
}
})();