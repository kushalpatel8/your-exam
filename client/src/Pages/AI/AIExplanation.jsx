import { useState } from 'react';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/common/Input';
import StructuredExplanation from '../../components/common/StructuredExplanation';
import PageHeader from '../../components/PageHeader';
import { AI_PROVIDERS, EXAMS } from '../../constants/exams';
import { GATE_BRANCH_CODES } from '../../constants/gateBranches';
import { getSubjectsForExam } from '../../constants/subjects';
import { aiController } from '../../controllers/aiController';

const AIExplanation = () => {
  const [exam, setExam] = useState(EXAMS.UPSC);
  const [branch, setBranch] = useState('CSE');
  const [subject, setSubject] = useState(getSubjectsForExam(EXAMS.UPSC)[0]);
  const [topic, setTopic] = useState('');
  const [provider, setProvider] = useState('groq');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [explanation, setExplanation] = useState(null);

  const handleExamChange = (nextExam) => {
    setExam(nextExam);
    const list = getSubjectsForExam(nextExam, branch);
    setSubject(list[0] || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await aiController.explainConcept({
      exam,
      branch: exam === 'GATE' ? branch : null,
      subject,
      topic,
      provider,
    });
    if (res.success) {
      setExplanation({
        structured: res.data?.structured,
        text: res.data?.explanation || '',
      });
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Concept Explanation"
        subtitle="Generate concise, exam-relevant notes for any UPSC or GATE topic."
      />

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800 dark:bg-slate-800/60"
      >
        <Dropdown
          label="Exam"
          value={exam}
          onChange={handleExamChange}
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
          placeholder="e.g. Basic Structure Doctrine"
        />
        <Dropdown
          label="AI Provider"
          value={provider}
          onChange={setProvider}
          options={AI_PROVIDERS}
          placeholder=""
        />
        <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
          <Button type="submit" loading={loading}>
            Generate Explanation
          </Button>
        </div>
      </form>

      <ErrorMessage message={error} />

      {explanation && (
        <StructuredExplanation
          data={explanation.structured}
          fallbackText={explanation.text}
        />
      )}
    </div>
  );
};

export default AIExplanation;
