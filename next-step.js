(function(root){
'use strict';
const key='MyMap.career.64';
const sample='제안받은 팀에서 특정 요일에 하교 시간에 맞춰 퇴근 시간을 조정할 수 있나요?';
function read(){
 try{
  const r=JSON.parse(localStorage.getItem(key));
  if(r?.expires>Date.now()&&Array.isArray(r.selected)&&r.answers&&r.values)return r;
  if(r)localStorage.removeItem(key);
 }catch{}
}
function care(s,gap){
 const a=s.answers.care,v=s.values;
 const rows=Array.from('월화수목금토일',day=>({day,n:gap(v[day+'B'],v[day+'C']),end:v[day+'C'],arrival:v[day+'B']})).filter(r=>r.n!==null);
 const missing=Array.from('월화수목금토일').some(day=>!!v[day+'B']!==!!v[day+'C']);
 const gaps=rows.filter(r=>r.n>0), morning=a.schedule==='0', school=a.schedule==='1';
 const target=s.stage==='offer'?'새 회사 제안 담당자':s.stage==='apply'?'채용 담당자':'근무 조건을 안내하는 담당자';
 const ask=(who,question,proof,links=[],flag='')=>({who,question,proof,links,flag,hasTimes:!!rows.length});
 const check=(question,why)=>ask('본인 · 일정표 대조',question,why,[],'미확인');
 const closed=()=>({...ask('','', '이미 해결한 일정입니다.'),closed:true});
 const conflict=a.clash==='yes', clear=a.clash==='no';
 const covered=school&&a.detail_1==='0';
 if(covered&&a.backup==='3'&&!clear)return check('필요한 요일 모두에 돌봄이 확정됐나요?','확정된 범위와 대안이 없다는 답이 달라요. 실제 확정 여부만 다시 확인하세요.');
 if(!morning&&((clear&&gaps.length)||(conflict&&rows.length&&!gaps.length&&!missing&&!covered)))
  return check('입력한 시각과 선택한 답 중 실제 일정에 맞는 것은 무엇인가요?','시간표와 답변이 달라요. 변경 후 귀가 시각을 기준으로 다시 비교하세요.');
 if(covered||clear||a.backup==='covered')return closed();
 if(a.change==='4'||(a.schedule==='3'&&a.detail_3==='2'))
  return ask(target,'해당 팀의 실제 근무 시작·종료 시각은 어떻게 되나요?','근무표를 받은 뒤 이동 시간을 반영해 보세요.',[],'미확인');
 if(!conflict||(!morning&&missing))return check(morning?'등원 후 이동하면 출근 시각보다 늦나요?':'돌봄 시작보다 늦게 도착하는 요일이 있나요?','해당 요일의 두 시각을 대조해 공백이 있는지 확인하세요.');
 const when=morning?'등원·등교':school?'하교':a.schedule==='2'?'저녁·야간 돌봄':'요일별 돌봄';
 const slot=!morning&&gaps.length?gaps.map(r=>r.day+'요일 '+r.end+'~'+r.arrival).join(', '):'필요한 요일과 시간대';
 if(a.backup==='2'){
  const question=school&&s.stage==='offer'?sample:(s.stage==='offer'?'제안받은 팀':'해당 팀')+'에서 특정 요일에 '+when+' 시간에 맞춰 '+(morning?'출근':'퇴근')+' 시간을 조정할 수 있나요?';
  return ask(target,question,'조정 가능한 요일과 실제 '+(morning?'출근':'퇴근')+' 시각을 확인하고, 이동 시간을 포함해 공백이 남는지 비교하세요.');
 }
 if(a.backup==='1')return ask('해당 돌봄기관',slot+'에 실제로 '+when+' 돌봄을 이용할 수 있나요?','신청·대기는 확정이 아닙니다. 실제 배정 가능한 요일과 시작·종료 시각을 확인하세요.',[['시간제 아이돌봄 공식 신청·이용 안내','https://www.idolbom.go.kr/front/srvcGuide/prttm']]);
 if(a.backup==='0')return ask('가족',when+' 돌봄이 필요한 날 중 어느 요일을 정기적으로 맡아줄 수 있나요?','맡을 수 있는 요일과 시간을 가족과 정한 뒤 남는 공백만 표시하세요.');
 return ask(target,'해당 팀에서 근무시간 조정을 논의할 수 있나요?','협의 가능 여부부터 확인하세요. 아직 일정이 해결된 것은 아닙니다.',[],'미확인');
}
function other(s,p){
 const k=s.topic,a=s.answers[k],pay=a.pay??a.certainty;
 const items={
 direction:['본인 · '+(s.values.browseNames==='yes'||a.activity==='4'?'직업백과':'채용공고 비교'),s.values.browseNames==='yes'||a.activity==='4'?'관심 있는 활동을 직업으로 하는 예시는 무엇인가요?':'관심 공고 세 개 중 두 곳 이상에서 요구하는 업무는 무엇인가요?'],
 application:['지원서 검토를 부탁할 선배','이 공고의 필수 요건 중 제 지원서에서 근거가 가장 부족한 항목은 무엇인가요?'],
 interview:['모의 면접 상대',['제가 이 직무를 선택한 이유가 구체적으로 들렸나요?','제 답변에서 제가 직접 한 일이 무엇으로 들렸나요?','제가 제시한 해결 과정에서 빠진 근거가 있나요?','제가 말을 멈춘 부분에서 어떤 핵심을 먼저 말하면 좋을까요?'][a.stuck]],
 salary:pay==='2'?['본인 · 공개 공고 비교','비슷한 경력의 공고에서 보장하는 급여 범위는 얼마인가요?']:['채용 담당자','제시한 보상 중 성과와 무관하게 매년 보장되는 금액은 얼마인가요?'],
 loss:pay==='2'?['본인 · 월 잔액 비교','필수 지출을 감당하려면 매월 최소 얼마를 받아야 하나요?']:['새 회사 제안 담당자','입사 첫해에 성과급을 제외하고 매달 고정으로 받는 급여는 얼마인가요?'],
 role:[(s.values.interviewRole||'관심 직무')+' 현직자',p.prompt],
 stay:['본인 · 현재 팀과 대안 비교',['팀을 옮겨도 같은 업무라면 계속하고 싶나요?','같은 일을 다른 팀과 하면 남고 싶나요?','다음 평가까지 성장할 기회가 실제로 정해졌나요?','현 직장의 고용 조건 중 문서로 확인된 내용은 무엇인가요?'][a.cause]],
 return:['관심 직무 현직자','최근 이 직무에서 새로 요구하는 역량 한 가지는 무엇인가요?'],
 unclear:['본인 · 고민 비교','지금 한 가지 조건만 바꿀 수 있다면 어떤 조건이 바뀌어야 결정할 수 있나요?']
 };
 const [who,question]=items[k];return {who,question,proof:p.proof,links:p.links||[]};
}
const api={key,read,sample,care,other};
if(typeof module==='object')module.exports=api;else root.MapStep=api;
})(globalThis);
