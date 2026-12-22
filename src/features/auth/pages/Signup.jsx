import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../../../shared/contexts/ToastContext.js";
import "../styles/Signup.css";
import useSignup from "../hooks/useSignup.js";
import { useAuth } from "../../../shared/contexts/AuthContext.js";

const MAX_LENGTH = {
  name: 20,
  email: 50,
  password: 30,
  apiKey: 200,
};

export default function Signup() {
  const navigate = useNavigate();
  const toast = useToast();
  const { loginState } = useAuth();
  const { name, email, password, passwordConfirm, error, submitting, handleChange, handleSignup } =
    useSignup();

  async function handleSubmit(event) {
    event.preventDefault();

    const result = await handleSignup();
    if (!result) return;

    await loginState();

    toast.success(`${name.trim()}님, 가입을 환영해요`);
    navigate("/");
  }

  return (
    <section className="signup">
      <h2>회원가입</h2>
      <p className="signup-desc muted">몇 가지만 입력하면 바로 시작할 수 있어요.</p>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <label>
          이름
          <input
            name="name"
            value={name}
            onChange={handleChange}
            placeholder="이름을 입력해주세요."
            maxLength={MAX_LENGTH.name}
            autoComplete="name"
          />
        </label>

        <label>
          이메일
          <input
            type="email"
            name="email"
            value={email}
            onChange={handleChange}
            placeholder="example@email.com"
            maxLength={MAX_LENGTH.email}
            autoComplete="email"
          />
        </label>

        <label>
          비밀번호
          <input
            type="password"
            name="password"
            value={password}
            onChange={handleChange}
            placeholder="8자 이상 입력해주세요."
            maxLength={MAX_LENGTH.password}
            autoComplete="new-password"
          />
        </label>

        <label>
          비밀번호 확인
          <input
            type="password"
            name="passwordConfirm"
            value={passwordConfirm}
            onChange={handleChange}
            placeholder="비밀번호를 한 번 더 입력해주세요."
            maxLength={MAX_LENGTH.password}
            autoComplete="new-password"
          />
          {passwordConfirm && (
            <span
              className={`signup-hint ${password === passwordConfirm ? "signup-hint-ok" : "signup-hint-error"}`}
            >
              {password === passwordConfirm
                ? "비밀번호가 일치해요."
                : "비밀번호가 일치하지 않아요."}
            </span>
          )}
        </label>

        <label>
          OpenAI API 키 (선택)
          <input
            type="password"
            name="apiKey"
            onChange={handleChange}
            placeholder="나중에 마이페이지에서도 등록할 수 있어요."
            maxLength={MAX_LENGTH.apiKey}
            autoComplete="off"
          />
        </label>

        {error && <p className="error">{error}</p>}

        <div className="btn-group">
          <Link to="/" className="btn">
            취소
          </Link>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "가입 중…" : "가입하기"}
          </button>
        </div>
      </form>
    </section>
  );
}
