import { useNavigate, useOutletContext } from 'react-router-dom';
import { updateBook } from '../api/books.js';
import useBookForm from '../hooks/useBookForm.js';
import BookForm from '../components/BookForm.jsx';
import { useToast } from '../../../shared/contexts/ToastContext.js';
import '../styles/BookForm.css';

export default function BookEdit() {
  // AdminRoute가 이미 조회한 도서를 받아 사용 (GET /books/:id 중복 호출 방지)
  const { book } = useOutletContext();

  // key: 다른 도서로 이동하면 폼을 새로 만듦
  return <BookEditForm key={book.id} book={book} />;
}

function BookEditForm({ book }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { form, setForm, error, setError, submitting, setSubmitting, validate } = useBookForm({
    title: book.title,
    author: book.author,
    content: book.content,
    coverImageUrl: book.coverImageUrl || '',
  });

  async function handleSubmit(event) {
    event.preventDefault();
    const next = validate();
    if (!next) return;

    const patch = {};
    if (next.title !== book.title) patch.title = next.title;
    if (next.author !== book.author) patch.author = next.author;
    if (next.content !== book.content) patch.content = next.content;
    if (next.coverImageUrl !== (book.coverImageUrl || '')) {
      patch.coverImageUrl = next.coverImageUrl;
    }
    if (Object.keys(patch).length === 0) {
      toast.info('변경된 내용이 없어요');
      navigate(`/books/${book.id}`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      // 새로 생성한 표지도 바뀐 칸과 함께 한 번에 저장 (저장하지 않고 나가면 버려짐)
      await updateBook(book.id, patch);
      toast.success('수정 내용을 저장했어요');
      navigate(`/books/${book.id}`);
    } catch (err) {
      toast.error(`수정 내용 저장에 실패했어요 (${err.message})`);
      setSubmitting(false);
    }
  }

  return (
    <BookForm
      heading={'도서 수정'}
      form={form}
      setForm={setForm}
      error={error}
      submitting={submitting}
      onSubmit={handleSubmit}
    />
  );
}
