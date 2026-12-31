import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/common/Input';
import QuestionCard from '../../components/common/QuestionCard';
import PageHeader from '../../components/PageHeader';
import { DIFFICULTY_LEVELS, EXAMS } from '../../constants/exams';
import { GATE_BRANCH_CODES } from '../../constants/gateBranches';
import { ROUTES } from '../../constants/routes';
import { getSubjectsForExam } from '../../constants/subjects';
import { bookmarkController } from '../../controllers/bookmarkController';
import { pyqController } from '../../controllers/pyqController';
import { searchController } from '../../controllers/searchController';

const Search = () => {
  const [searchParams] = useSearchParams();
  const initialExamParam = (searchParams.get('exam') || '').toUpperCase();
  const initialExam = Object.values(EXAMS).includes(initialExamParam)
    ? initialExamParam
    : EXAMS.UPSC;
  const initialSubjectParam = searchParams.get('subject');
  const defaultSubjects = getSubjectsForExam(initialExam, 'CSE');

  const [exam, setExam] = useState(initialExam);
  const [branch, setBranch] = useState('CSE');
  const [subject, setSubject] = useState(
    initialSubjectParam && defaultSubjects.includes(initialSubjectParam)
      ? initialSubjectParam
      : defaultSubjects[0]
  );
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pyqs, setPyqs] = useState([]);
  const [expected, setExpected] = useState([]);
  const [savedIds, setSavedIds] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [detectedInfo, setDetectedInfo] = useState(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0] || null;
    setPhotoFile(file);
    setDetectedInfo(null);
    if (file) {
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      setPhotoPreview('');
    }
  };

  const compressImageIfNeeded = (file) =>
    new Promise((resolve) => {
      if (!file || file.size <= 700 * 1024) {
        resolve(file);
        return;
      }
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(new File([blob], 'question.jpg', { type: 'image/jpeg' }));
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          0.82
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });

  const handlePhotoSearch = async () => {
    if (!photoFile) return;
    setLoading(true);
    setError(null);
    const preparedFile = await compressImageIfNeeded(photoFile);
    const res = await searchController.runImageSearch({
      file: preparedFile,
      exam,
      branch: exam === 'GATE' ? branch : null,
      subject,
    });
    if (res.success) {
      const detectedTopic = res.data?.topic;
      const detectedSubject = res.data?.subject || subject;
      setDetectedInfo({
        topic: detectedTopic,
        subject: detectedSubject,
        extracted_text: res.data?.extracted_text,
        answer: res.data?.uploaded_answer,
        explanation: res.data?.uploaded_explanation,
      });
      if (detectedTopic) setTopic(detectedTopic);

      let nextPyqs = res.data?.related_pyqs || [];
      let nextExpected = res.data?.expected_questions || [];

      // If the serverless budget returned before PYQs/expected finished, fetch them in a second fast call.
      if (nextPyqs.length === 0 && nextExpected.length === 0 && detectedTopic) {
        const followUp = await pyqController.getPyqsWithExpected({
          exam,
          branch: exam === 'GATE' ? branch : null,
          subject: detectedSubject,
          topic: detectedTopic,
          difficulty,
          expected_question_count: 5,
        });
        if (followUp.success) {
          nextPyqs = followUp.data?.related_pyqs || [];
          nextExpected = followUp.data?.expected_questions || [];
        }
      }

      setPyqs(nextPyqs);
      setExpected(nextExpected);
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Record search history in parallel (best-effort) and fetch PYQs + expected questions
    searchController.runSearch({
      exam,
      branch: exam === 'GATE' ? branch : null,
      subject,
      topic,
      search_type: 'PYQ',
    });

    const res = await pyqController.getPyqsWithExpected({
      exam,
      branch: exam === 'GATE' ? branch : null,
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
      exam,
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
        title="Search Topic or PYQ"
        subtitle="Enter any UPSC or GATE topic to get related PYQs and expected questions."
        actions={
          <Link to={ROUTES.SEARCH_HISTORY}>
            <Button variant="secondary" size="sm">
              Search History
            </Button>
          </Link>
        }
      />

      <form
        onSubmit={handleSearch}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800 dark:bg-slate-800/60"
      >
        <Dropdown
          label="Exam"
          value={exam}
          onChange={(val) => {
            setExam(val);
            setSubject(getSubjectsForExam(val, branch)[0] || '');
          }}
          options={[EXAMS.UPSC, EXAMS.GATE, EXAMS.JEE, EXAMS.NEET]}
          placeholder=""
        />
        {exam === 'GATE' && (
          <Dropdown
            label="Branch"
            value={branch}
            onChange={(val) => {
              setBranch(val);
              setSubject(getSubjectsForExam('GATE', val)[0] || '');
            }}
            options={GATE_BRANCH_CODES}
            placeholder=""
          />
        )}
        <Dropdown
          label="Subject"
          value={subject}
          onChange={setSubject}
          options={getSubjectsForExam(exam, branch)}
          placeholder=""
        />
        <Input
          label="Topic or PYQ Keyword"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Article 368 or Knapsack"
        />
        <Dropdown
          label="Difficulty"
          value={difficulty}
          onChange={setDifficulty}
          options={DIFFICULTY_LEVELS}
          placeholder=""
        />
        <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
          <Button type="submit" loading={loading}>
            Search PYQs &amp; Expected Questions
          </Button>
        </div>
      </form>

      <ErrorMessage message={error} />

      {/* Upload Photo Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/40 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-indigo-800/70 dark:bg-indigo-950/20">
        <div className="flex items-center gap-4">
          {photoPreview && (
            <img
              src={photoPreview}
              alt="Uploaded question preview"
              className="h-16 w-16 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
            />
          )}
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Search by Photo or Screenshot
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Upload a photo of a PYQ, book page, or topic (PNG, JPG, WEBP up to 5 MB).
            </p>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handlePhotoChange}
              className="mt-2 block text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-700 dark:text-slate-300"
            />
          </div>
        </div>

        <Button
          type="button"
          onClick={handlePhotoSearch}
          disabled={!photoFile}
          loading={loading}
          className="shrink-0"
        >
          Search from Photo
        </Button>
      </div>

      {detectedInfo && (
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5 text-xs dark:border-slate-800 dark:bg-slate-800/60">
          <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
            Detected Topic: {detectedInfo.topic} ({detectedInfo.subject})
          </p>
          {detectedInfo.extracted_text && (
            <p className="leading-relaxed text-slate-700 dark:text-slate-200">
              {detectedInfo.extracted_text}
            </p>
          )}
          {(detectedInfo.answer || detectedInfo.explanation) && (
            <div className="space-y-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 leading-relaxed dark:border-emerald-900/50 dark:bg-emerald-950/20">
              {detectedInfo.answer && (
                <p className="text-slate-900 dark:text-white">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    Answer:{' '}
                  </span>
                  {detectedInfo.answer}
                </p>
              )}
              {detectedInfo.explanation && (
                <p className="text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Explanation:{' '}
                  </span>
                  {detectedInfo.explanation}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {pyqs.length === 0 && expected.length === 0 && !loading ? (
        <EmptyState
          title="Start by searching a topic"
          description="Results will show matched Previous Year Questions on the left and high-probability Expected Questions on the right."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-bold text-indigo-600 dark:text-indigo-400">
              Related PYQs ({pyqs.length})
            </h2>
            {pyqs.map((q, idx) => (
              <QuestionCard
                key={`pyq-${idx}`}
                question={q}
                variant="pyq"
                badge={q.exam_year ? `${exam} ${q.exam_year}` : `${exam} PYQ`}
                isSaved={!!savedIds[`PYQ-${idx}`]}
                onBookmark={() => handleBookmark(q, idx, 'PYQ')}
              />
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="font-bold text-emerald-700 dark:text-emerald-400">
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

export default Search;
