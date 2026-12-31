import { useState } from 'react';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/common/Input';
import QuestionCard from '../../components/common/QuestionCard';
import PageHeader from '../../components/PageHeader';
import { AI_PROVIDERS, DIFFICULTY_LEVELS, EXAMS } from '../../constants/exams';
import { GATE_BRANCH_CODES } from '../../constants/gateBranches';
import { getSubjectsForExam } from '../../constants/subjects';
import { aiController } from '../../controllers/aiController';

const AIQuestionGenerator = () => {
  const [exam, setExam] = useState(EXAMS.UPSC);
  const [branch, setBranch] = useState('CSE');
  const [subject, setSubject] = useState(getSubjectsForExam(EXAMS.UPSC)[0]);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [provider, setProvider] = useState('groq');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await aiController.generateQuestions({
      exam,
      branch: exam === 'GATE' ? branch : null,
      subject,
      topic,
      difficulty,
      provider,
      include_pyq: true,
      include_expected: true,
      expected_question_count: 5,
    });
    if (res.success) {
      setResult(res.data);
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Question Generator"
        subtitle="Generate related PYQs and expected questions for any topic."
      />

      <form
        onSubmit={handleGenerate}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/60"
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
            onChange={setBranch}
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
          label="Topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Fiscal Deficit"
        />
        <Dropdown
          label="Difficulty"
          value={difficulty}
          onChange={setDifficulty}
          options={DIFFICULTY_LEVELS}
          placeholder=""
        />
        <Dropdown
          label="Provider"
          value={provider}
          onChange={setProvider}
          options={AI_PROVIDERS}
          placeholder=""
        />
        <div className="sm:col-span-3 flex justify-end">
          <Button type="submit" loading={loading}>
            Generate Questions
          </Button>
        </div>
      </form>

      <ErrorMessage message={error} />

      {result && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-bold text-indigo-600 dark:text-indigo-400">
              Related PYQs ({result.related_pyqs?.length || 0})
            </h2>
            {(result.related_pyqs || []).map((q, idx) => (
              <QuestionCard
                key={idx}
                question={q}
                variant="pyq"
                badge={q.exam_year ? `${exam} ${q.exam_year}` : `${exam} PYQ`}
              />
            ))}
          </div>
          <div className="space-y-3">
            <h2 className="font-bold text-emerald-700 dark:text-emerald-400">
              Expected Questions ({result.expected_questions?.length || 0})
            </h2>
            {(result.expected_questions || []).map((q, idx) => (
              <QuestionCard
                key={idx}
                question={q}
                variant="expected"
                badge={q.difficulty || difficulty}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIQuestionGenerator;
