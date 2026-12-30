import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/common/Input';
import PageHeader from '../../components/PageHeader';
import { UPSC_SUBJECTS } from '../../constants/subjects';
import { upscController } from '../../controllers/upscController';

const UPSCStudyMaterial = () => {
  const [params] = useSearchParams();
  const [subject, setSubject] = useState(params.get('subject') || UPSC_SUBJECTS[0]);
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await upscController.searchUpscTopic({
      subject,
      topic,
      search_type: 'SUBJECT',
    });
    if (res.success) {
      setResults(res.data?.results || []);
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="UPSC Study Material"
        subtitle="Discover curated web study notes and reference articles for UPSC topics."
      />

      <form
        onSubmit={handleSearch}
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
          placeholder="e.g. Fundamental Rights"
        />
        <div className="flex items-end">
          <Button type="submit" loading={loading} className="w-full">
            Find Material
          </Button>
        </div>
      </form>

      <ErrorMessage message={error} />

      {results.length === 0 && !loading ? (
        <EmptyState
          title="Search a UPSC topic"
          description="Enter a subject and topic above to fetch curated study references."
        />
      ) : (
        <div className="space-y-3">
          {results.map((item, idx) => (
            <a
              key={`${item.url}-${idx}`}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="block rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/60"
            >
              <h3 className="font-bold text-indigo-600 dark:text-indigo-400">
                {item.title || item.url}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {item.content}
              </p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default UPSCStudyMaterial;
