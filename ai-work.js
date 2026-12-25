(function(root){
'use strict';
const q=(id,title,options,hint='')=>({id,title,hint,options:Object.entries(options).map(([id,label])=>({id,label}))});
const start=q('main','아래 중 무엇이 해결되면 가장 마음이 놓일까요?',{
 job:'앞으로도 일자리와 수입이 유지된다는 걸 알면요.',
 role:'AI가 일을 해도, 내가 판단하고 기여할 몫이 남는다는 걸 느끼면요.',
 pace:'나도 필요한 만큼 AI를 쓸 수 있고, 남들보다 뒤처진 게 아니라는 걸 알면요.',
 many:'둘 이상', unsure:'아직 모르겠어요',other:'다른 이유'
});
const remaining=q('left','하나가 해결돼도 남을 것 같은 걱정은 뭐예요?',{
 job:'일자리나 수입이 줄어들까 봐 걱정돼요',role:'고용이 보장돼도 내 판단이 이제 필요 없을 것 같아요',pace:'내 역할이 남아도 나만 따라가지 못할까 봐 걱정돼요',many:'여전히 여러 가지라 하나를 고르기 어려워요',unsure:'아직 모르겠어요',other:'다른 이유가 남아요'
});
const facts=q('facts','직장에서 실제로 어디까지 변화가 있었나요?',{
 personal:'내 직무·근무시간·급여·고용 변경을 직접 통보받았어요',
 team:'팀 재배치·인력 축소가 공지됐거나 진행 중이에요',
 work:'AI 도입이나 업무 변경이 확인됐어요 (예: 주간 보고서 초안 자동화 공지)',
 rumor:'소문이나 업계 뉴스만 들었어요',unknown:'직장의 구체적인 변화는 모르겠어요'
},'여러 가지라면 본인에게 가장 구체적으로 확인된 사실을 골라주세요.');
const goal=q('goal','이 상황에서 어떤 선택지를 만들고 싶나요?',{
 keep:'지금 회사에서 AI를 활용해 계속 일하고 싶어요',learn:'다른 기술을 배워 선택지를 넓히고 싶어요',move:'사내 이동도 알아보고 싶어요',open:'둘 다 열어두고 싶어요 / 아직 모르겠어요',outside:'지금은 일 밖에서 좋아하는 걸 해보고 싶어요',income:'추가 수입을 얻을 방법을 직접 알아보고 싶어요'
});
const kinds=['직무','근무시간','급여','고용 조건'];
const notice=q('notice','직접 통보받은 내용 중 무엇부터 확인할까요?',{
 scope:'내게 달라지는 조건',date:'변경이 적용되는 날짜',reply:'답변을 보내야 하는 기한',known:'통보 내용과 일정은 이미 확인했어요'
},'아는 날짜만 입력하세요. 통보문이나 회사 정보는 필요하지 않습니다.');
const interest=q('interest','체험해 보고 싶은 일에 가까운 것은 무엇인가요?',{
 data:'자료에서 이유 찾기',plan:'서비스·콘텐츠 기획',support:'사람의 문제를 듣고 돕기',own:'다른 관심 분야가 있어요',none:'아직 관심 분야가 없어요'
});
const permission=q('permission','회사에서 일을 병행할 수 있는 조건을 확인했나요?',{
 yes:'허용 범위를 확인했어요',no:'현재 허용되지 않아요',unknown:'규정을 모르거나 승인이 필요해요'
});
const contribution=q('part','결과를 만드는 것, 판단을 맡는 것, 사람을 돕는 것 중 무엇이 사라질 때 가장 허전할까요?',{
 make:'직접 만드는 재미가 그리워요',judge:'내 판단으로 방향을 정하는 일이요',help:'누군가에게 도움이 되는 순간이요',unknown:'아직 잘 모르겠어요'
});
const place=q('place','어디에서 그 느낌을 다시 찾아보고 싶나요?',{work:'지금 하는 일 안에서',outside:'일 밖에서 즐기는 활동으로',open:'아직 정하지 않고 가볍게'});
const need=q('need','뒤처졌다고 느낀 순간에 더 가까운 것은 무엇인가요?',{
 task:'업무에 필요한 AI 기술이 있는데 못 써서 배우고 싶어요',compare:'남들이 잘 쓰는 걸 보니 나만 뒤처진 느낌이에요',unknown:'실제로 필요한지부터 모르겠어요'
});
const task=q('task','어떤 작업 하나를 연습하고 싶나요?',{draft:'보고서 초안 만들기',check:'표와 숫자 검토하기',summary:'긴 글에서 핵심 뽑기'});
const focus=a=>a.main==='many'?a.left:a.main;
function questions(a){
 const list=[start];
 if(a.main==='many')list.push(remaining);
 switch(focus(a)){
 case 'job':
  list.push(facts,goal);
  if(a.facts==='personal')list.push(notice);
  if(a.goal==='learn')list.push(interest);
  if(a.goal==='income')list.push(permission);
  break;
 case 'role':list.push(contribution,place);break;
 case 'pace':list.push(need);if(a.need==='task')list.push(task);break;
 }
 return list;
}
const hobby='이번 주말에 마음에 드는 장면 세 컷을 찍어보세요. 찍는 시간이 즐거웠다면 거기서 끝내도 충분해요.';
const findSkill={
 data:'가상의 매장 두 곳에서 방문자 수는 같고 매출이 다르다고 가정하세요. 원인을 비교할 표를 한 장 만들고, 막힌 지점에서 배울 기술 하나를 고르세요.',
 plan:'자주 쓰는 앱에서 불편한 화면 하나를 골라 종이에 다시 그려보세요. 설명하기 어려웠던 부분을 다음에 배울 기술로 정하세요.',
 support:'가상의 고객이 같은 요금을 두 번 냈다고 가정하고, 필요한 확인 질문과 답변을 한 줄씩 써보세요. 부족했던 설명 기술 하나를 골라보세요.',
 own:'관심 역할의 실제 공고 한 건에서 첫 번째 업무를 골라 가상 자료로 결과물 한 조각을 만들어 보세요. 막힌 부분을 기준으로 배울 기술 하나만 정하세요.',
 none:'최근 잘 풀었던 일 하나에서 직함을 빼고 동사만 남겨보세요. 예를 들어 ‘보고서 작성’에서 ‘엇갈리는 숫자의 원인 찾기’를 다른 일에도 쓸 기술로 가져갈 수 있어요.'
};
const parts={
 make:['직접 만드는 재미','다음 보고서의 첫 도표 한 개를 초안 없이 직접 그려보세요.',hobby],
 judge:['판단하고 결정하는 몫','다음 초안을 보기 전에 내가 중요하게 보는 기준 한 줄을 정하고, 그 기준으로 한 문장만 고쳐보세요.','좋아하는 음악 중 오늘의 기분에 맞는 세 곡을 직접 골라 순서대로 들어보세요.'],
 help:['사람에게 도움이 되는 경험','다음 설명 자료에서 처음 읽는 사람이 막힐 단어 하나를 쉬운 예시로 바꿔보세요.','가까운 사람이 이야기할 때 조언 대신 가장 마음에 남은 말을 한 번 되짚어 주세요.'],
 unknown:['내 기여가 사라질 것 같은 느낌','지난주에 내 손을 거쳐 결과가 달라진 장면 하나만 떠올려 보세요.','최근 시간 가는 줄 몰랐던 활동을 10분만 다시 해보세요.']
};
const practice={
 draft:'가상의 행사 일정을 세 줄로 적고 보고서 초안을 요청한 뒤 날짜와 빠진 항목을 대조해 보세요.',
 check:'가상 비용 20·30·40과 합계 100을 제시해 오류를 찾게 하고, 직접 더한 값 90과 비교해 보세요.',
 summary:'공개 안내문 한 단락을 두 줄로 줄여 보고 원문과 비교해 빠진 조건 하나를 찾으세요.'
};
function plan(a){
 const qs=questions(a);
 const reason=qs.map(item=>({question:item.title,answer:item.options.find(o=>o.id===a[item.id])?.label||'미확인'}));
 const branch=focus(a);
 let worry,fact,direction,action,check=null;
 if(branch==='job'){
  worry='고용·소득 불안';
  const subject=kinds.includes(a.kind)?a.kind+' 변경':'개인 변경';
  fact={
   unknown:'직장에서 무엇이 바뀌었는지 미확인입니다. 개인에게 미칠 영향도 알 수 없어요.',
   rumor:'들은 이야기만 있고 회사의 공식 변경은 미확인입니다. 뉴스만으로 개인의 고용 변화를 알 수 없어요.',
   work:'업무 변경 확인 / 개인 고용 변화 미확인. 업무 일부가 줄어도 개인의 직무·시간·급여 변경이 확인된 것은 아니에요.',
   team:'팀 단위 변화는 확인됐어요. 내 역할에 적용되는 범위와 시점은 미확인입니다.',
   personal:subject+' 통보를 받았어요. '+(a.notice==='known'?'조건과 일정도 확인했다고 답했어요.':'통보에 명시된 조건 외의 변화는 미확인입니다.')
  }[a.facts];
  direction=goal.options.find(o=>o.id===a.goal)?.label;
  action={
   keep:'회사에서 허용한 도구와 가상 자료로 보고서 한 문단만 시험해 보세요. AI는 초안을 맡고, 숫자 대조와 결론 판단은 내가 맡습니다.',
   learn:findSkill[a.interest],
   move:'사내 공고에서 내가 해본 일을 하나 이상 맡는 역할 한 곳을 찾고, 현재 직급으로 지원 가능한지만 확인하세요.',
   open:'최근 업무 하나를 골라 다른 팀에서도 그대로 쓸 수 있는 경험 한 줄만 개인 메모에 남겨보세요. 지금 결정을 내릴 필요는 없어요.',
   outside:hobby,
   income:a.permission==='yes'?'허용 범위 안에서 관심 있는 부업 공고 한 건의 예상 작업 시간과 보수를 비교해 보세요.':a.permission==='no'?'가상 의뢰 하나를 정하고 혼자만 볼 연습 결과물 하나를 만들어 보세요.':'사내 규정에서 겸업 허용 범위와 사전 승인 조건만 확인하세요.'
  }[a.goal];
  if(a.facts==='team'){
   check={who:'팀 변경 공지 담당자',question:'이번 팀 변경이 제 담당 업무에도 적용된다면 어떤 업무가 언제부터 달라지나요?',note:'팀 전체 공지와 개인 적용 여부를 구분하세요.'};
   if(a.goal==='open')action='사내 이동과 외부 지원에 공통으로 쓸 수 있도록 최근 업무에서 직접 해결한 문제 한 건만 개인 메모에 적어보세요.';
   if(a.goal==='keep')action='먼저 내 역할에 적용되는 변경을 확인하세요. 범위가 정해지면 '+action;
  }else if(a.facts==='personal'){
   const prompts={scope:'이번 '+subject+' 통보에서 기존 조건과 달라지는 항목은 무엇인가요?',date:a.applies?'통보에 적힌 '+a.applies+'부터 변경 조건이 제게 적용되는 것이 맞나요?':'통보받은 변경이 제게 실제로 적용되는 날짜는 언제인가요?',reply:a.replyBy?'통보에 적힌 '+a.replyBy+'까지 어떤 방식으로 회신하면 되나요?':'이번 통보에 회신이 필요하다면 언제까지 답변해야 하나요?'};
   const dates=[['applies','적용일'],['replyBy','회신 기한']].filter(([k])=>/^\d{4}-\d\d-\d\d$/.test(a[k])).map(([k,l])=>l+' · '+a[k]);
   const priority=notice.options.find(o=>o.id===a.notice)?.label;
   reason.find(r=>r.question===notice.title).answer=[subject,priority,...dates].join(' / ');
   check={who:a.notice==='known'?'직접 받은 통보':'변경을 통보한 담당자',question:prompts[a.notice],note:[a.notice==='known'?'조건과 일정 확인 완료':'먼저 볼 항목 · '+priority,...dates].join(' / ')};
  }else{
   check=a.facts==='work'?{who:'업무 변경 공지',note:'바뀐 일과 그대로인 일을 한 가지씩 나누세요. 예: 주간 보고서 초안은 AI, 최종 수치 검토는 나.'}:{who:'사내 공식 공지',note:'들은 이야기와 공지로 확인된 사실을 나누고, 우리 팀 업무 변경이 실제 공지됐는지만 확인하세요.'};
  }
 }else if(branch==='role'){
  const [part,inside,outside]=parts[a.part]||parts.unknown;
  worry='역할이 사라질 것 같은 불안';
  fact='내게 중요한 것 · '+part+'. 실제로 어디까지 달라질지는 아직 몰라요.';
  direction=place.options.find(o=>o.id===a.place)?.label;
  action=a.place==='work'?inside:outside;
 }else if(branch==='pace'){
  worry='뒤처짐 불안';
  const required=a.need==='task';
  fact=required?'실제로 필요한 작업이 있다고 답했어요. 혼자 검토까지 할 수 있는지는 아직 몰라요.':a.need==='compare'?'다른 사람이 쓰는 모습은 봤지만 내 업무에서도 같은 수준이 필요한지는 미확인입니다.':'내 업무에서 AI가 필요한지 아직 확인되지 않았어요.';
  direction=required?task.options.find(o=>o.id===a.task)?.label+' 연습':'내 업무에서 필요한 수준 정하기';
  action=required?'15분만 연습하세요. 준비 3분, 허용된 도구로 실습 7분, 직접 검토 5분입니다. '+practice[a.task]:'이번 주 반복 업무 하나의 완료 기준을 한 줄로 정하세요. 예: ‘주간 보고의 수치와 근거를 직접 설명할 수 있다.’ 이미 충족한다면 새 도구를 배우는 일은 잠시 미뤄도 좋아요.';
 }else{
  worry=branch==='other'?'다른 이유가 있어요':a.main==='many'?'여러 걱정이 함께 남아 있어요':'아직 이름 붙이기 어려운 걱정';
  fact='불편함을 느꼈지만 원인이나 실제 영향은 아직 구분되지 않았어요.';
  direction='한 가지로 정하지 않고 살펴보기';
  action='가장 최근 마음이 걸린 순간을 떠올려 ‘실제로 본 일’과 ‘그때 떠오른 걱정’을 한 줄씩 구분해 보세요. 하나만 고르지 않아도 됩니다.';
 }
 const rows=[['무엇이 불안한지',(a.main==='many'&&['job','role','pace'].includes(branch)?'여러 걱정 중 남은 것 · ':'')+worry],['확인된 사실과 아직 모르는 것',fact],['내가 원하는 방향',direction],['지금 해볼 한 가지',action]];
 return {factor:'AI와 내 일',reason,actions:[action],step:{rows,check,question:check?.question||action,links:[]}};
}
const api={questions,plan,kinds};
if(typeof module==='object')module.exports=api;else root.AIWork=api;
})(globalThis);
