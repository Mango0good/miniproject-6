import { useState } from "react";
import { addLike, removeLike } from "../api/likes.js";
import { useAuth } from "../../../shared/contexts/AuthContext.js";
import { useToast } from "../../../shared/contexts/ToastContext.js";

export default function useBookLike(book) {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [likeState, setLikeState] = useState(null);
  const [liking, setLiking] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  // likeState가 없거나(처음 · 로딩 중 book=null) 다른 책의 상태면 서버 값을 쓴다
  const isMine = likeState !== null && likeState.bookId === book?.id;
  const liked = isMine ? likeState.liked : (book?.liked ?? false);
  const likeCount = isMine ? likeState.likeCount : (book?.likeCount ?? 0);

  const handleLike = async () => {
    if (authLoading || liking || !book) return;

    if (!user) {
      setLoginOpen(true);
      return;
    }

    try {
      setLiking(true);

      if (liked) {
        await removeLike(book.id);

        setLikeState({
          bookId: book.id,
          liked: false,
          likeCount: Math.max(0, likeCount - 1),
        });

        toast.success("좋아요를 취소했어요.");
      } else {
        await addLike(book.id);

        setLikeState({
          bookId: book.id,
          liked: true,
          likeCount: likeCount + 1,
        });

        toast.success("좋아요를 눌렀어요.");
      }
    } catch (error) {
      toast.error(error.message || "좋아요 처리에 실패했어요.");
    } finally {
      setLiking(false);
    }
  };

  return {
    liked,
    likeCount,
    liking,
    authLoading,
    loginOpen,
    setLoginOpen,
    handleLike,
  };
}
