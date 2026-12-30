import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/common/Input';
import QuestionCard from '../../components/common/QuestionCard';
import PageHeader from '../../components/PageHeader';
import { DIFFICULTY_LEVELS } from '../../constants/exams';
import { UPSC_SUBJECTS } from '../../constants/subjects';
import { bookmarkController } from '../../controllers/bookmarkController';
import { upscController } from '../../controllers/upscController';

const UPSCPYQ = () => {
  const [params] = useSearchParams();
  const [subject, setSubject] = useState(params.get('subject') || UPSC_SUBJECTS[0]);
  const [topic, setTopic] = useState(params.get('topic') || '');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pyqs, setPyqs] = useState([]);
  const [expected, setExpected] = useState([]);
  const [savedIds, setSavedIds] = useState({});

  const handleFetch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await upscController.getUpscPyqsAndExpected({
      subject,
      topic,
      difficulty,
      expected_question_count: 5,
    });
    if (res.success) {
      setPyqs(res.data?.related_pyqs || []);
      setExpected(res.data?.expected_questions || []);
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  const handleBookmark = async (q, idx, origin) => {
    const key = `${origin}-${idx}`;
    const res = await bookmarkController.addBookmark({
      question_text: q.question_text,
      exam: 'UPSC',
      subject,
      topic,
      question_origin: origin,
      source_url: q.source_url || null,
    });
    if (res.success) {
      setSavedIds((prev) => ({ ...prev, [key]: true }));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="UPSC PYQs & Expected Questions"
        subtitle="Search any UPSC topic to get matched previous year questions and expected questions."
      />

      <form
        onSubmit={handleFetch}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/60"
      >
        <Dropdown
          label="Subject"
          value={subject}
          onChange={setSubject}
          options={UPSC_SUBJECTS}
          placeholder=""
        />
        <Input
          label="Topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Constitutional Amendments"
        />
        <Dropdown
          label="Difficulty"
          value={difficulty}
          onChange={setDifficulty}
          options={DIFFICULTY_LEVELS}
          placeholder=""
        />
        <div className="flex items-end">
          <Button type="submit" loading={loading} className="w-full">
            Get PYQs &amp; Expected
          </Button>
        </div>
      </form>

      <ErrorMessage message={error} />

      {pyqs.length === 0 && expected.length === 0 && !loading ? (
        <EmptyState
          title="No questions loaded yet"
          description="Enter a UPSC topic above to surface related PYQs and AI-predicted expected questions."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-indigo-600 dark:text-indigo-400">
              Related PYQs ({pyqs.length})
            </h2>
            {pyqs.map((q, idx) => (
              <QuestionCard
                key={`pyq-${idx}`}
                question={q}
                variant="pyq"
                badge={q.exam_year ? `UPSC ${q.exam_year}` : 'UPSC PYQ'}
                isSaved={!!savedIds[`PYQ-${idx}`]}
                onBookmark={() => handleBookmark(q, idx, 'PYQ')}
              />
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-emerald-700 dark:text-emerald-400">
              Expected Questions ({expected.length})
            </h2>
            {expected.map((q, idx) => (
              <QuestionCard
                key={`exp-${idx}`}
                question={q}
                variant="expected"
                badge={q.difficulty || difficulty}
                isSaved={!!savedIds[`AI_EXPECTED-${idx}`]}
                onBookmark={() => handleBookmark(q, idx, 'AI_EXPECTED')}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UPSCPYQ;
