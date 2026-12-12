(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MyMapSolutions=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const roles=['아직 정하지 않았어요','서비스 기획','프로덕트 매니저','마케팅','영업','인사','회계·재무','데이터 분석','소프트웨어 개발','디자인','연구개발','생산·품질관리','고객지원','교육'];
const questions={
direction:['실제 하루 업무와 가장 많은 시간을 쓰는 일은 무엇인가요?','입문자가 해볼 수 있는 작은 과제는 무엇인가요?','이 직무가 기대와 달랐던 점은 무엇인가요?'],
application:['공고의 필수 요건 중 제 경험에서 증거가 부족한 부분은 무엇인가요?','이력서에서 삭제하거나 구체화할 항목을 짚어주실 수 있나요?','보완 우선순위와 수정 전후 예시를 받을 수 있나요?'],
interview:['이 직무에서 자주 검증하는 역량은 무엇인가요?','제 답변을 역할·행동·결과 기준으로 피드백해 주실 수 있나요?','모의면접 후 개선할 두 항목을 정해주실 수 있나요?'],
salary:['제 경력 수준의 기본급과 변동 보상 범위는 어떻게 구분되나요?','제안 금액에 성과급·수당·퇴직금이 포함되어 있나요?','입사 후 보상 재검토 시점과 기준을 서면으로 확인할 수 있나요?'],
loss:['제안된 월 급여 중 확정된 금액과 변동 금액을 구분해 주실 수 있나요?','통근·돌봄 비용을 줄일 수 있는 지원이 있나요?','급여 또는 근무조건의 조정 가능 범위를 확인하고 싶습니다.'],
role:['입사 첫 3개월에 맡는 실제 업무와 기대 결과물은 무엇인가요?','교육·인수인계·검토를 도와줄 담당자가 있나요?','비슷한 경력으로 전환한 사람이 가장 어려워한 부분은 무엇인가요?'],
care:['필요 요일과 시간대에 이용 가능한 돌봄이 있나요?','대기 기간·본인부담·갑작스러운 취소 시 대안은 무엇인가요?','근무시간 조정이 실제로 가능한 범위와 신청 절차를 확인하고 싶습니다.'],
stay:['현재 업무량·권한·보상 중 조정 가능한 조건은 무엇인가요?','언제까지 어떤 변화를 확인할 수 있을까요?','조정이 어려운 경우 내부 이동이나 역할 변경이 가능한가요?'],
return:['경력 공백 후 활용할 수 있는 기존 경험은 무엇인가요?','재취업에 꼭 필요한 최신 역량과 불필요한 준비를 구분해 주실 수 있나요?','가능한 근무시간에 맞는 일자리와 지원 과정이 있나요?'],
unclear:['지금 결정이 막힌 이유를 업무·소득·생활시간으로 나눠 보고 싶습니다.','바꿀 수 있는 조건과 지켜야 할 조건을 구분하는 데 도움을 받을 수 있나요?','결정 전에 꼭 확인할 사실 두 가지는 무엇인가요?']};
function url(provider,role){const u=new URL(provider.url);if(u.protocol!=='https:')throw Error('안전하지 않은 외부 주소');if(provider.mode==='people'){if(!roles.includes(role)||role===roles[0])return null;u.searchParams.set('keywords',role);}return u.href;}
function choose(c,ctx){if(ctx.urgent)return [];let ids=ctx.legacy?c.legacy[ctx.category+':'+ctx.result]||[]:c.topics[ctx.topic]||[];ids=[...ids];if(!ctx.legacy){if(ctx.persona==='first')ids=ids.filter(x=>!['recruiter','jobs','return'].includes(x));if(ctx.persona==='working'&&['direction','application'].includes(ctx.topic))ids=ids.map(x=>x==='junior'?'jobs':x);if(ctx.topic==='role'&&ctx.first==='1')ids=['mentor','linkedin'];if(ctx.topic==='stay'&&ctx.first==='0')ids=['linkedin','jobs','recruiter'];}return [...new Set(ids)].map(id=>c.providers[id]).filter(x=>x&&(ctx.cost!=='free'||(x.actionCost||x.cost)==='free')&&(!ctx.legacy||!ctx.format||x.format===ctx.format)&&(!ctx.legacy||!ctx.access||ctx.access==='any'||(ctx.access==='online'&&x.access_flags?.online)||(ctx.access==='time'&&x.access_flags?.flexible)||(ctx.access==='privacy'&&x.access_flags?.privacy_verified)));}
function message(topic,role,persona){return `안녕하세요. ${role&&role!==roles[0]?role+' 직무를':'일의 방향을'} ${persona==='first'?'처음 준비하고':persona==='restart'?'다시 준비하고':'검토하고'} 있습니다. 가능하시다면 아래 항목에 대해 조언을 부탁드립니다.\n\n`+(questions[topic]||questions.unclear).map((x,i)=>`${i+1}. ${x}`).join('\n')+'\n\n가능한 상담 방식과 비용이 있다면 먼저 알려주시면 감사하겠습니다.';}
return {roles,questions,url,choose,message};});
