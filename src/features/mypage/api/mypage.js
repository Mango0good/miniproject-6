import { API_BASE } from "../../../config.js";

export async function getUser() {
  const response = await fetch(`${API_BASE}/users/me`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("내 정보를 불러오지 못했어요.");
  }

  return await response.json();
}

export async function myBooks() {
  const response = await fetch(`${API_BASE}/users/me/books`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("내 정보를 불러오지 못했어요.");
  }

  return await response.json();
}

export async function likedBooks() {
  const response = await fetch(`${API_BASE}/users/me/liked-books`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("내 정보를 불러오지 못했어요.");
  }

  return await response.json();
}

export async function logout() {
  const response = await fetch(`${API_BASE}/auth/signout`, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("로그아웃에 실패했어요.");
  }
}

export async function withdraw() {
  const response = await fetch(`${API_BASE}/users/me`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("회원 탈퇴에 실패했어요.");
  }
}
