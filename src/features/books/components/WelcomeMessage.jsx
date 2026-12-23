import { useState } from "react";
import { useAuth } from "../../../shared/contexts/AuthContext.js";
import "../styles/WelcomeMessage.css";

const GREETINGS = [
  "님, 오늘은 어떤 책과 산책해볼까요?",
  "님, 좋은 이야기가 기다리고 있어요.",
  "님, 오늘도 한 페이지 넘겨볼까요?",
  "님, 서가를 천천히 거닐어 보세요.",
  "님, 다시 오셨네요. 반가워요!",
  "님, 오늘의 한 권을 골라볼까요?",
  "님, 책장 사이를 걸어볼 시간이에요.",
  "님, 오늘 하루도 수고했어요. 잠깐 쉬어가요.",
  "님, 새로 들어온 책이 있을지도 몰라요.",
  "님, 마음에 닿는 문장을 만나길 바라요.",
  "님, 오늘의 독서가 즐거우면 좋겠어요.",
  "님, 어서 오세요. 편하게 둘러보세요.",
  "님, 읽고 싶은 책이 눈에 띄면 펼쳐보세요.",
];

const GUEST_GREETINGS = [
  "Writer's Walk에 오신 걸 환영해요.",
  "천천히 둘러보세요. 마음에 드는 책이 있을 거예요.",
  "책장 사이를 거닐며 마음 가는 책을 찾아보세요.",
  "처음이어도 괜찮아요. 편하게 걸어보세요.",
  "로그인하면 좋아요한 책을 모아볼 수 있어요.",
  "이야기가 시작되는 곳, Writer's Walk예요.",
  "한 권쯤은 오늘 꼭 만나게 될 거예요.",
];

const QUOTES = [
  { text: "책을 읽지 않는 하루는 가시가 돋는다.", author: "안중근" },
  { text: "읽는 사람만이 다른 삶을 살아볼 수 있다.", author: "조지 R. R. 마틴" },
  { text: "책은 가장 조용하고 변함없는 친구다.", author: "찰스 W. 엘리엇" },
  { text: "한 권의 책을 읽는 것은 한 번의 여행과 같다.", author: "작자 미상" },
  {
    text: "좋은 책을 읽는 것은 과거의 가장 훌륭한 사람들과 대화하는 것이다.",
    author: "르네 데카르트",
  },
  { text: "독서는 정신을 위한 운동이다.", author: "조지프 애디슨" },
  { text: "책이 없는 방은 영혼이 없는 몸과 같다.", author: "키케로" },
  { text: "한 시간의 독서로 누그러지지 않는 슬픔은 없다.", author: "몽테스키외" },
  { text: "책은 우리 안의 얼어붙은 바다를 깨뜨리는 도끼여야 한다.", author: "프란츠 카프카" },
  { text: "독서는 완성된 사람을 만든다.", author: "프랜시스 베이컨" },
  {
    text: "나는 천국이 도서관의 모습일 것이라고 늘 상상해 왔다.",
    author: "호르헤 루이스 보르헤스",
  },
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export default function WelcomeMessage() {
  const { user, isLoggedIn } = useAuth();
  // 마운트 시 한 번만 뽑아 리렌더링에도 문구가 바뀌지 않게 한다
  const [greeting] = useState(() => ({
    greet: pick(GREETINGS),
    guest: pick(GUEST_GREETINGS),
    quote: pick(QUOTES),
  }));

  return (
    <div className="welcome-message">
      <p className="welcome-message-greeting">
        {isLoggedIn && user?.name ? (
          <>
            <strong>{user.name}</strong>
            {greeting.greet}
          </>
        ) : (
          greeting.guest
        )}
      </p>
      <blockquote className="welcome-message-quote">
        “{greeting.quote.text}”<cite>— {greeting.quote.author}</cite>
      </blockquote>
    </div>
  );
}
