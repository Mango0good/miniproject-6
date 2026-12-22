import { useState } from "react";
import { requestBookChat } from "../api/bookChat.js";
import { getApiKey } from "../../mypage/api/mypage.js";

let nextMessageId = 0;
const createMessage = (message) => ({ id: nextMessageId++, ...message });

const INITIAL_MESSAGE = createMessage({
  role: "assistant",
  text: "안녕하세요! \n작가의 산책 도서 추천 챗봇이에요.\n어떤 책을 찾고 계신가요? 📚",
  recommendations: [],
});

export default function useBookChat(books = []) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const question = input.trim();
    if (!question || loading) return;

    const userMessage = createMessage({ role: "user", text: question });
    setInput("");

    if (!books.length) {
      setMessages((prev) => [
        ...prev,
        userMessage,
        createMessage({
          role: "assistant",
          text: "아직 등록된 도서가 없어요. 먼저 도서를 등록해 주세요!",
          recommendations: [],
        }),
      ]);
      return;
    }

    const conversation = [...messages.filter((m) => m.role !== "error"), userMessage].map(
      ({ role, text }) => ({ role, text })
    );

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      // 추천에 필요한 필드만 전송 (표지 Data URL 제외)
      const catalog = books.map(({ id, title, author, content }) => ({
        id,
        title,
        author,
        content,
      }));

      const apiKey = await getApiKey();

      const result = await requestBookChat({
        books: catalog,
        apiKey,
        messages: conversation,
      });

      const recommendations = books.filter((book) =>
        result.recommendations.includes(String(book.id))
      );

      setMessages((prev) => [
        ...prev,
        createMessage({
          role: "assistant",
          text: result.message,
          recommendations,
        }),
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        createMessage({
          role: "error",
          text: error.message,
          recommendations: [],
        }),
      ]);
    } finally {
      setLoading(false);
    }
  };

  return {
    isOpen,
    setIsOpen,
    input,
    setInput,
    loading,
    messages,
    toggleChat: () => setIsOpen((prev) => !prev),
    closeChat: () => setIsOpen(false),
    handleSubmit,
  };
}
