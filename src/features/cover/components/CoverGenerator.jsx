import { Link } from "react-router-dom";
import { useAuth } from "../../../shared/contexts/AuthContext.js";
import useCoverGenerator from "../hooks/useCoverGenerator.js";
import "../styles/CoverGenerator.css";

// AI 표지 만들기 패널 (상세 · 등록 · 수정 화면 공통)
// onGenerated(dataUrl): 생성된 표지를 받아 처리. 실패하면 throw → 패널에 안내 표시
export default function CoverGenerator({
  title,
  author,
  content,
  hasCover,
  onGenerated,
  onBusyChange,
  successMessage,
  description,
  disabled = false,
  stacked = false,
}) {
  const { quality, setQuality, isGenerating, error, generate } = useCoverGenerator({
    title,
    author,
    content,
    onGenerated,
    onBusyChange,
    successMessage,
  });

  const { user } = useAuth();
  const needsKey = !user?.hasApiKey;
  const locked = disabled || isGenerating;

  return (
    <div className={`cover-gen${stacked ? " cover-gen-stacked" : ""}`}>
      <div className="cover-gen-head">
        <h3 className="section-title">AI 표지 만들기</h3>
        <p className="cover-gen-desc">{description}</p>
      </div>

      <div className="cover-gen-fields">
        {needsKey && (
          <p className="cover-gen-hint">
            OpenAI API 키가 필요해요.
            <Link to="/mypage?tab=apikey" target="_blank" className="cover-gen-link">
              마이페이지에서 등록하기
            </Link>
          </p>
        )}

        <label className="cover-gen-field">
          <span>화질</span>
          <select
            value={quality}
            onChange={(event) => setQuality(event.target.value)}
            disabled={locked}
          >
            <option value="low">Low (빠름)</option>
            <option value="medium">Medium (보통)</option>
            <option value="high">High (느림)</option>
            <option value="auto">Auto (자동)</option>
          </select>
        </label>
      </div>

      {error && (
        <p className="cover-gen-error" role="alert">
          {error}
        </p>
      )}

      <button
        className="btn btn-primary cover-gen-submit"
        type="button"
        onClick={generate}
        disabled={locked || needsKey}
      >
        {isGenerating ? "표지 그리는 중…" : hasCover ? "AI 표지 다시 만들기" : "AI 표지 만들기"}
      </button>
      {isGenerating && <p className="cover-gen-hint">최대 1분 정도 걸려요</p>}
    </div>
  );
}
