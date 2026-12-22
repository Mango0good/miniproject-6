import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "../../../shared/contexts/ToastContext.js";
import { useAuth } from "../../../shared/contexts/AuthContext.js";
import MyBookList from "../components/MyBookList.jsx";
import LikedBookList from "../components/LikedBookList.jsx";
import "../../books/styles/BookList.css";
import "../styles/Mypage.css";
import ApiKey from "../components/ApiKey.jsx";
import useWithdraw from "../hooks/useWithdraw.js";

const TABS = [
  {
    key: "books",
    icon: "bi-bookmark-star-fill",
    label: "내 서재",
  },
  {
    key: "likes",
    icon: "bi-bookmark-heart-fill",
    label: "좋아요 목록",
  },
  {
    key: "apikey",
    icon: "bi-key-fill",
    label: "API 키",
  },
];

export default function Mypage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, loading, logoutState } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get("tab");
  const initialKey = TABS.some((tab) => tab.key === tabParam) ? tabParam : TABS[0].key;
  const [activeKey, setActiveKey] = useState(initialKey);
  const { withdrawing, handleWithdraw } = useWithdraw();

  async function handleLogout() {
    try {
      await logoutState();
      toast.success("로그아웃 되었어요");
      navigate("/");
    } catch (error) {
      toast.error(error.message);
    }
  }

  function handleTabChange(key) {
    setActiveKey(key);
    setSearchParams({});
  }

  if (loading) {
    return <section className="mypage">사용자 정보를 불러오는 중...</section>;
  }

  return (
    <section className="mypage">
      <div className="mypage-profile">
        <i className="bi-person-circle" />
        <div className="mypage-info">
          <h2 className="mypage-name">{user?.name || "이름"}</h2>
          <p className="mypage-email">{user?.email || "이메일"}</p>
        </div>
        <div className="mypage-actions">
          <button type="button" className="mypage-logout" onClick={handleLogout}>
            로그아웃
          </button>
          <button
            type="button"
            className="mypage-logout mypage-withdraw"
            onClick={handleWithdraw}
            disabled={withdrawing}
          >
            {withdrawing ? "처리 중…" : "회원 탈퇴"}
          </button>
        </div>
      </div>

      <div className="mypage-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={tab.key === activeKey}
            className={`mypage-tab${tab.key === activeKey ? " is-active" : ""}`}
            onClick={() => handleTabChange(tab.key)}
          >
            <i className={`${tab.icon} tab-icon ${tab.key === activeKey ? " is-active" : ""}`} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mypage-panel" role="tabpanel">
        {activeKey === "books" && <MyBookList />}
        {activeKey === "likes" && <LikedBookList />}
        {activeKey === "apikey" && <ApiKey />}
      </div>
    </section>
  );
}
