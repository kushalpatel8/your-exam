import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';

const Practice = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Practice Tests"
        subtitle="Generate custom UPSC or GATE practice sets and track your accuracy."
        actions={
          <Link to={ROUTES.PRACTICE_SETUP}>
            <Button>New Practice Test</Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to={ROUTES.PRACTICE_SETUP}
          className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
        >
          <h2 className="text-lg font-bold">Start Custom Practice</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Choose exam, subject, topic, difficulty, and question count.
          </p>
        </Link>

        <Link
          to={ROUTES.PRACTICE_HISTORY}
          className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
        >
          <h2 className="text-lg font-bold">Past Attempts &amp; Scores</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review completed sessions, accuracy, and time spent.
          </p>
        </Link>
      </div>
    </div>
  );
};

export default Practice;
