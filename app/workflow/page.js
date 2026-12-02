import WorkflowClient from "./workflow-client";
import "./workflow.css";

export const metadata = {
  title: "AI 작업 조합 추천 | 단계별 워크플로 | NERDING",
  description: "쇼츠, 상품 이미지, 자료 조사, 챗봇 개발을 위한 여러 AI 도구의 조합과 작업 순서를 확인하세요.",
  alternates: { canonical: "/workflow" }
};

export default function WorkflowPage() {
  return <WorkflowClient />;
}
