import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/common/Input';
import StructuredExplanation from '../../components/common/StructuredExplanation';
import PageHeader from '../../components/PageHeader';
import { UPSC_SUBJECTS } from '../../constants/subjects';
import { upscController } from '../../controllers/upscController';

const UPSCTopic = () => {
  const [params] = useSearchParams();
  const [subject, setSubject] = useState(params.get('subject') || UPSC_SUBJECTS[0]);
  const [topic, setTopic] = useState(params.get('topic') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [explanation, setExplanation] = useState(null);

  const handleExplain = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await upscController.explainUpscTopic({ subject, topic });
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
        title="UPSC Topic Explorer"
        subtitle="Get a structured, exam-oriented breakdown of any UPSC syllabus topic."
      />

      <form
        onSubmit={handleExplain}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/60"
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
          placeholder="e.g. Article 368, Monetary Policy"
        />
        <div className="flex items-end">
          <Button type="submit" loading={loading} className="w-full">
            Explain Topic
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

export default UPSCTopic;
