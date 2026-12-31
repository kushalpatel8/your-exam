import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/common/Input';
import PageHeader from '../../components/PageHeader';
import { DIFFICULTY_LEVELS, EXAMS } from '../../constants/exams';
import { GATE_BRANCH_CODES } from '../../constants/gateBranches';
import { ROUTES } from '../../constants/routes';
import { getSubjectsForExam } from '../../constants/subjects';
import { practiceController } from '../../controllers/practiceController';

const PracticeSetup = () => {
  const navigate = useNavigate();
  const [exam, setExam] = useState(EXAMS.UPSC);
  const [branch, setBranch] = useState('CSE');
  const [subject, setSubject] = useState(getSubjectsForExam(EXAMS.UPSC)[0]);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleStart = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await practiceController.createPracticeSession({
      exam,
      branch: exam === 'GATE' ? branch : null,
      subject,
      topic: topic.trim() || subject,
      difficulty,
      question_count: Number(questionCount) || 5,
    });
    setLoading(false);

    if (res.success && res.data?.session_id) {
      navigate(`${ROUTES.PRACTICE_TEST}?sessionId=${res.data.session_id}`);
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Configure Practice Session"
        subtitle="Generate a timed question set tailored to your exam and topic."
      />

      <ErrorMessage message={error} />

      <form
        onSubmit={handleStart}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-800/60"
      >
        <div className="grid gap-4 sm:grid-cols-2">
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
              label="GATE Branch"
              value={branch}
              onChange={setBranch}
              options={GATE_BRANCH_CODES}
              placeholder=""
            />
          )}
        </div>

        <Dropdown
          label="Subject"
          value={subject}
          onChange={setSubject}
          options={getSubjectsForExam(exam, branch)}
          placeholder=""
        />

        <Input
          label="Topic (optional)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Leave blank to cover the whole subject"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Dropdown
            label="Difficulty"
            value={difficulty}
            onChange={setDifficulty}
            options={DIFFICULTY_LEVELS}
            placeholder=""
          />
          <Input
            label="Number of Questions (1–30)"
            type="number"
            min={1}
            max={30}
            value={questionCount}
            onChange={(e) => setQuestionCount(e.target.value)}
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" loading={loading}>
            Start Practice Test
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PracticeSetup;
