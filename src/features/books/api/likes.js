import { API_BASE } from "../../../config.js";

export async function addLike(bookId) {
  const response = await fetch(`${API_BASE}/books/${bookId}/likes`, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("좋아요 등록에 실패했습니다.");
  }

  return response;
}

export async function removeLike(bookId) {
  const response = await fetch(`${API_BASE}/books/${bookId}/likes`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("좋아요 취소에 실패했습니다.");
  }

  return response;
}
