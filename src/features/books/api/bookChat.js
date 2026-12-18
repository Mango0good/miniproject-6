const OPENAI_URL = 'https://api.openai.com/v1/responses';
const MODEL = 'gpt-5.4-mini';
const MAX_BOOKS = 50;
const MAX_CONTENT_LENGTH = 500;
const MAX_RECOMMENDATIONS = 3;

function buildPrompt(bookCatalog, messages) {
  return `
너는 '작가의 산책' 도서 추천 챗봇이야.

[도서 목록]
${JSON.stringify(bookCatalog)}

[대화 내용]
${messages.map((m) => `${m.role}: ${m.text}`).join('\n')}

[규칙]
1. 등록된 도서만 추천해.
2. 최대 3권까지 추천해.
3. 친절한 한국어로 답변해.
4. 이전 대화를 참고해.
5. 추천 도서가 없으면 빈 배열을 반환해.

JSON 형식으로 답변해.
{
  "message": "답변",
  "recommendations": ["도서 ID"]
}
`;
}

function getErrorMessage(status, data) {
  if (status === 401) return 'OpenAI API 키가 올바르지 않아요.';
  if (status === 429) return 'API 사용 한도를 초과했어요. 결제 설정을 확인해 주세요.';
  return data?.error?.message || 'OpenAI API 요청에 실패했어요.';
}

export async function requestBookChat({ books, apiKey, messages }) {
  if (!apiKey?.trim()) throw new Error('OpenAI API 키를 입력해 주세요.');

  const bookCatalog = books.slice(0, MAX_BOOKS).map((book) => ({
    id: String(book.id),
    title: book.title,
    author: book.author,
    content: String(book.content || '').slice(0, MAX_CONTENT_LENGTH),
  }));

  const response = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: MODEL,
      store: false,
      input: buildPrompt(bookCatalog, messages),
      text: { format: { type: 'json_object' } },
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) throw new Error(getErrorMessage(response.status, data));

  const outputText = data?.output
    ?.filter((item) => item.type === 'message')
    .flatMap((item) => item.content || [])
    .find((item) => item.type === 'output_text')?.text;

  if (!outputText) {
    throw new Error(
      data?.incomplete_details?.reason ||
        data?.error?.message ||
        'OpenAI 응답에 텍스트가 없어요.',
    );
  }

  const result = JSON.parse(outputText);
  const validIds = new Set(bookCatalog.map((book) => book.id));

  return {
    message: result.message,
    recommendations: (result.recommendations || [])
      .map(String)
      .filter((id) => validIds.has(id))
      .slice(0, MAX_RECOMMENDATIONS),
  };
}
