import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';

const AITutor = () => {
  const tools = [
    {
      title: 'AI Topic Explanation',
      desc: 'Get crisp, exam-focused concept notes and revision takeaways.',
      to: ROUTES.AI_EXPLAIN,
    },
    {
      title: 'PYQ & Expected Question Generator',
      desc: 'Fetch matched PYQs alongside high-probability expected questions.',
      to: ROUTES.AI_GENERATOR,
    },
    {
      title: 'AI Doubt Chat',
      desc: 'Ask follow-up doubts on any UPSC or GATE topic.',
      to: ROUTES.AI_CHAT,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Tutor"
        subtitle="Use Groq to break down concepts and generate expected UPSC/GATE questions."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.to}
            to={tool.to}
            className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{tool.title}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{tool.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AITutor;
