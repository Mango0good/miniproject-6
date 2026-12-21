import { useState } from "react";
import { useAuth } from "../../../shared/contexts/AuthContext";
import { useToast } from "../../../shared/contexts/ToastContext";
import { deleteApiKey, saveApiKey } from "../api/mypage";

const MAX_LENGTH = 200;

export default function ApiKey() {
  const toast = useToast();
  const { user, fetchUser } = useAuth();
  const [apiKey, setApiKey] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const hasKey = Boolean(user?.hasApiKey);

  async function handleSave(e) {
    e.preventDefault();

    if (!apiKey.trim()) {
      toast.error("API 키를 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    try {
      await saveApiKey(apiKey.trim());
      await fetchUser();
      setApiKey("");
      toast.success(hasKey ? "API 키를 변경했어요" : "API 키를 저장했어요");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("저장된 API 키를 삭제할까요?")) return;

    setSubmitting(true);
    try {
      await deleteApiKey();
      await fetchUser();
      toast.success("API 키를 삭제했어요");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="apikey">
      <p className={`apikey-status${hasKey ? " is-set" : ""}`}>
        {hasKey ? "API 키가 등록되어 있어요." : "아직 등록된 API 키가 없어요."}
      </p>

      <form className="form" onSubmit={handleSave} noValidate>
        <label>
          OpenAI API 키
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={hasKey ? "새 키를 입력하면 변경돼요." : "API 키를 입력해주세요."}
            maxLength={MAX_LENGTH}
            autoComplete="off"
          />
        </label>

        <div className="btn-group">
          {hasKey && (
            <button type="button" className="btn" onClick={handleDelete} disabled={submitting}>
              삭제
            </button>
          )}
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "저장 중…" : hasKey ? "변경" : "저장"}
          </button>
        </div>
      </form>
    </div>
  );
}
