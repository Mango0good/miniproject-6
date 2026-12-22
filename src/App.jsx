import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./shared/layout/Header.jsx";
import BookList from "./features/books/pages/BookList.jsx";
import Footer from "./shared/layout/Footer.jsx";
import ToastProvider from "./shared/components/ToastProvider.jsx";
import AuthProvider from "./shared/components/AuthProvider.jsx";
import ProtectedRoute, { AdminRoute, GuestRoute } from "./shared/components/ProtectedRoute.jsx";

const BookDetail = lazy(() => import("./features/books/pages/BookDetail.jsx"));
const BookCreate = lazy(() => import("./features/books/pages/BookCreate.jsx"));
const BookEdit = lazy(() => import("./features/books/pages/BookEdit.jsx"));
const Signup = lazy(() => import("./features/auth/pages/Signup.jsx"));
const Mypage = lazy(() => import("./features/mypage/pages/Mypage.jsx"));
const NotFound = lazy(() => import("./shared/pages/NotFound.jsx"));

// 라우터 설정 — 화면 구성은 README "화면 구성" 참고
export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Header />
        <main className="container">
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<BookList />} />
              <Route path="/books/:id" element={<BookDetail />} />

              {/* 로그인 한 사람만 */}
              <Route element={<ProtectedRoute />}>
                <Route path="/books/new" element={<BookCreate />} />
                <Route path="/mypage" element={<Mypage />} />
              </Route>

              {/* 로그인 안한 사람만 */}
              <Route element={<GuestRoute />}>
                <Route path="/signup" element={<Signup />} />
              </Route>

              {/* 관리자만 */}
              <Route element={<AdminRoute />}>
                <Route path="/books/:id/edit" element={<BookEdit />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </AuthProvider>
    </ToastProvider>
  );
}
