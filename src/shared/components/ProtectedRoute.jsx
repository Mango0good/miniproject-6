import { Outlet, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.js';
import Forbidden from '../pages/Forbidden.jsx';
import useBook from '../../features/books/hooks/useBook.js';

// 로그인X 오류
export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>로그인 상태를 확인하고 있어요...</div>;
  }

  if (!user) {
    return <Forbidden reason="unauthenticated" />;
  }

  return <Outlet />;
}

// 로그인O 오류
export function GuestRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>로그인 상태를 확인하고 있어요...</div>;
  }

  if (user) {
    return <Forbidden reason="alreadyAuthenticated" />;
  }

  return <Outlet />;
}

// 수정 권한(작성자 또는 관리자) 여부 — 조회한 도서는 하위 페이지에 context로 전달해 중복 조회를 막음
export function AdminRoute() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const { book, loading: bookLoading } = useBook(id);

  if (authLoading || bookLoading) {
    return <div>접근 권한을 확인하고 있어요...</div>;
  }

  if (!user) {
    return <Forbidden reason="unauthenticated" />;
  }

  if (!book?.editable) {
    return <Forbidden reason="forbidden" />;
  }

  return <Outlet context={{ book }} />;
}
