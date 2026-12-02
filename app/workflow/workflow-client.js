"use client";
import Link from "next/link";
import {useMemo,useState} from "react";
import {catalogMap} from "../lib/catalog";

// 현재 서비스 카탈로그에 등재된 도구만 조합 후보에 포함합니다.
// 무료 플랜과 가격 구분은 카탈로그의 참고 정보이며, 실제 요금은 공급자에서 확인해야 합니다.
const plans=[
  {
    "id": "shorts",
    "title": "쇼츠·짧은 영상 만들기",
    "summary": "대본부터 이미지·영상·음성까지 연결합니다.",
    "stages": [
      {
        "title": "대본과 장면 구성",
        "desc": "영상 주제와 길이, 화면별 대사·장면 목록을 정리합니다.",
        "goal": "대본·장면표",
        "options": [
          "gemini",
          "claude",
          "openai"
        ]
      },
      {
        "title": "이미지·소재 준비",
        "desc": "장면에 쓸 이미지와 일관된 시각 요소를 만듭니다.",
        "goal": "장면 이미지",
        "options": [
          "leonardo",
          "ideogram",
          "firefly"
        ]
      },
      {
        "title": "영상 제작",
        "desc": "이미지와 대본을 바탕으로 짧은 영상 장면을 제작합니다.",
        "goal": "영상 클립",
        "options": [
          "pika",
          "runway",
          "kling"
        ]
      },
      {
        "title": "음성·더빙",
        "desc": "영상에 사용할 나레이션과 더빙을 제작합니다.",
        "goal": "오디오 파일",
        "options": [
          "elevenlabs",
          "playht",
          "cartesia"
        ]
      }
    ]
  },
  {
    "id": "product",
    "title": "상품 이미지·상세페이지",
    "summary": "상품 정보에서 판매용 이미지·디자인으로 이어집니다.",
    "stages": [
      {
        "title": "상품 소개 문구",
        "desc": "사실에 근거해 주요 특징과 설명 문구를 정리합니다.",
        "goal": "문구 초안",
        "options": [
          "gemini",
          "claude",
          "openai"
        ]
      },
      {
        "title": "배경과 이미지",
        "desc": "상업적 이용조건을 확인한 뒤 상품 연출용 이미지를 제작합니다.",
        "goal": "이미지 소재",
        "options": [
          "leonardo",
          "firefly",
          "ideogram"
        ]
      },
      {
        "title": "레이아웃과 편집",
        "desc": "이미지, 텍스트, 구성 요소를 조합해 상세페이지를 편집합니다.",
        "goal": "완성 디자인",
        "options": [
          "canva",
          "firefly",
          "leonardo"
        ]
      }
    ]
  },
  {
    "id": "research",
    "title": "자료 조사·보고서",
    "summary": "자료 찾기, 핵심 정리, 문서 제작 순서입니다.",
    "stages": [
      {
        "title": "출처와 자료 탐색",
        "desc": "검증 가능한 공식 자료와 원문 링크를 모읍니다.",
        "goal": "출처 목록",
        "options": [
          "perplexity",
          "tavily",
          "serper"
        ]
      },
      {
        "title": "내용 요약·초안",
        "desc": "근거와 의견을 구분해 핵심 내용을 정리합니다.",
        "goal": "보고서 초안",
        "options": [
          "gemini",
          "claude",
          "openai"
        ]
      },
      {
        "title": "시각 자료와 편집",
        "desc": "표·그림과 문서 레이아웃을 정리합니다.",
        "goal": "발표·문서 자료",
        "options": [
          "canva",
          "firefly",
          "google-ai-studio"
        ]
      }
    ]
  },
  {
    "id": "chatbot",
    "title": "AI 챗봇·웹 서비스",
    "summary": "모델을 정하고 자료 검색·연결·검증 흐름을 설계합니다.",
    "stages": [
      {
        "title": "LLM API 선택",
        "desc": "응답 언어, 처리량, 모델별 사용 조건을 비교합니다.",
        "goal": "모델/API 후보",
        "options": [
          "gemini",
          "openai",
          "groq"
        ]
      },
      {
        "title": "검색·정보 연결",
        "desc": "필요한 자료를 검색하고 답변의 근거를 연결합니다.",
        "goal": "검색 연동",
        "options": [
          "tavily",
          "perplexity",
          "firecrawl"
        ]
      },
      {
        "title": "호스팅·실행 환경",
        "desc": "API 연결 및 추론 실행 환경의 제약을 점검합니다.",
        "goal": "배포 설계",
        "options": [
          "runpod",
          "together",
          "replicate"
        ]
      },
      {
        "title": "운영 검증",
        "desc": "테스트 질문·비용·정확도·권한을 검증합니다.",
        "goal": "검증 체크리스트",
        "options": [
          "google-ai-studio",
          "gemini",
          "openai"
        ]
      }
    ]
  }
];
const modes=[
 {id:"free",label:"무료 시작 우선",help:"무료 옵션이 있다고 등록된 도구를 먼저 보여줍니다."},
 {id:"easy",label:"쉬운 사용 우선",help:"사용 난이도가 낮게 분류된 도구를 먼저 보여줍니다."},
 {id:"budget",label:"비용 부담 적게",help:"카탈로그의 상대적 가격 구분을 기준으로 정렬합니다."}
];
const priceRank={저렴:0,중간:1,높음:2};
function sortedOptions(ids,mode){
 return ids.map((id,index)=>({item:catalogMap[id],index})).filter(x=>Boolean(x.item)).sort((a,b)=>{
  const score=x=>mode==="free"?(x.item.free?0:1):mode==="easy"?(x.item.difficulty==="쉬움"?0:x.item.difficulty==="보통"?1:2):(priceRank[x.item.price]??3);
  return score(a)-score(b)||a.index-b.index;
 }).map(x=>x.item);
}
export default function WorkflowClient(){
 const [selected,setSelected]=useState(plans[0].id);
 const [mode,setMode]=useState("free");
 const [message,setMessage]=useState("");
 const plan=plans.find(p=>p.id===selected)||plans[0];
 const stages=useMemo(()=>plan.stages.map(stage=>({...stage,tools:sortedOptions(stage.options,mode)})),[plan,mode]);
 async function copyPlan(){
  const lines=[plan.title,plan.summary,...stages.flatMap((stage,i)=>[
    `${i+1}. ${stage.title}: ${stage.desc}`,
    `   추천: ${stage.tools[0]?.name||"도구 확인 필요"} / 대안: ${stage.tools.slice(1).map(x=>x.name).join(", ")||"없음"}`,
    `   결과물: ${stage.goal}`
  ]),"","참고: 각 서비스의 요금·이용 조건·출력물 권리는 공식 사이트에서 확인하세요."];
  try{await navigator.clipboard.writeText(lines.join("\n"));setMessage("작업 순서가 복사됐습니다.");}
  catch{setMessage("복사 권한을 사용할 수 없습니다. 단계별 내용을 직접 선택해 복사하세요.");}
 }
 return (
 <main className="workflow-page">
  <header className="workflow-top"><Link href="/" className="workflow-brand">NERDING <span>· 너딩</span></Link><nav aria-label="페이지 이동"><Link href="/recommend">도구 추천</Link><Link href="/tools">무료 도구</Link><Link href="/catalog">전체 서비스</Link></nav></header>
  <section className="workflow-hero">
    <span className="workflow-kicker">NERDING WORKFLOW PLANNER</span>
    <h1>하나의 도구를 넘어,<br/><em>작업 전체를 설계하세요.</em></h1>
    <p>목표를 고르면 여러 AI 서비스를 어떤 순서로 연결해야 하는지 안내합니다. 공급자 사이트 링크와 대안까지 한 번에 확인하세요.</p>
  </section>
  <section className="workflow-controls" aria-label="작업 조합 설정">
    <h2>1. 어떤 작업을 하시나요?</h2>
    <div className="workflow-task-grid">{plans.map(p=><button type="button" key={p.id} onClick={()=>{setSelected(p.id);setMessage("");}} aria-pressed={selected===p.id} className={selected===p.id?"selected":""}><strong>{p.title}</strong><small>{p.summary}</small></button>)}</div>
    <h2>2. 도구 선택 기준</h2>
    <div className="workflow-mode-group" role="group" aria-label="도구 추천 기준">{modes.map(m=><button type="button" key={m.id} aria-pressed={mode===m.id} onClick={()=>setMode(m.id)} className={mode===m.id?"selected":""}>{m.label}</button>)}</div>
    <p className="workflow-control-help">{modes.find(m=>m.id===mode)?.help}</p>
  </section>
  <section className="workflow-results" aria-labelledby="workflow-result-title">
   <div className="workflow-results-head"><div><span className="workflow-kicker">YOUR PROCESS</span><h2 id="workflow-result-title">{plan.title}</h2><p>{stages.length}단계로 이어지는 작업 흐름</p></div><button type="button" onClick={copyPlan} className="workflow-copy">작업 순서 복사</button></div>
   <p role="status" aria-live="polite" className="workflow-copy-message">{message}</p>
   <ol className="workflow-steps">{stages.map((stage,i)=>{
    const primary=stage.tools[0],alternatives=stage.tools.slice(1);
    return <li key={stage.title} className="workflow-step"><span className="workflow-step-number">{String(i+1).padStart(2,"0")}</span><div className="workflow-step-body"><div className="workflow-step-title"><h3>{stage.title}</h3><span>결과물: {stage.goal}</span></div><p>{stage.desc}</p>
      {primary?<article className="workflow-tool">
       <div className="workflow-tool-top"><strong>{primary.name}</strong><span>{primary.free?"무료 옵션 가능 · 조건 확인":"이용 요금 확인 필요"}</span></div>
       <p>{primary.bestFor||primary.category}</p>
       {primary.caveat&&<small>{primary.caveat}</small>}
       <div className="workflow-tool-links"><Link href={`/services/${primary.id}`}>NERDING 서비스 정보</Link><a href={primary.url} target="_blank" rel="noopener noreferrer">공식 사이트 방문 ↗</a></div>
      </article>:<p className="workflow-warning">카탈로그에서 적합한 도구를 찾지 못했습니다.</p>}
      {alternatives.length>0&&<div className="workflow-alternatives"><strong>대안 도구</strong>{alternatives.map(tool=><Link href={`/services/${tool.id}`} key={tool.id}>{tool.name}</Link>)}</div>}
    </div></li>})}</ol>
   <div className="workflow-note">표시된 ‘무료 옵션’은 무료 사용 범위가 항상 제공된다는 보장이 아닙니다. 추천 조합은 작업 순서를 안내하기 위한 예시이며, API 연동·도구 간 데이터 전달은 자동 수행하지 않습니다. 라이선스, 가격, 개인정보 처리, 실제 기능은 각 공급자의 공식 안내에서 확인하세요.</div>
  </section>
 </main>
 );
}
