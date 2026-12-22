import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../shared/contexts/AuthContext.js";
import { useToast } from "../../../shared/contexts/ToastContext.js";

export default function useWithdraw() {
  const navigate = useNavigate();
  const toast = useToast();
  const { withdrawState } = useAuth();
  const [withdrawing, setWithdrawing] = useState(false);

  async function handleWithdraw() {
    if (
      !window.confirm("정말 탈퇴할까요?\n등록한 도서와 좋아요가 모두 삭제되며 되돌릴 수 없어요.")
    ) {
      return;
    }

    setWithdrawing(true);
    try {
      await withdrawState();
      toast.success("탈퇴가 완료되었어요");
      navigate("/");
    } catch (e) {
      toast.error(`회원 탈퇴에 실패했어요 (${e.message})`);
      setWithdrawing(false);
    }
  }

  return { withdrawing, handleWithdraw };
}
