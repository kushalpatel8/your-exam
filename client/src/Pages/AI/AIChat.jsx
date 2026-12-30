import { useState } from 'react';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import Input from '../../components/common/Input';
import StructuredExplanation from '../../components/common/StructuredExplanation';
import PageHeader from '../../components/PageHeader';
import { EXAMS } from '../../constants/exams';
import { useExam } from '../../context/ExamContext';
import { aiController } from '../../controllers/aiController';

const AIChat = () => {
  const { selectedExam, selectedBranch } = useExam();
  const [subject, setSubject] = useState('General');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    const clean = prompt.trim();
    if (!clean) return;

    const userMsg = { role: 'user', content: clean };
    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setLoading(true);

    const res = await aiController.explainConcept({
      exam: selectedExam || EXAMS.UPSC,
      branch: selectedExam === 'GATE' ? selectedBranch : null,
      subject,
      topic: clean,
    });

    const assistantMsg = {
      role: 'assistant',
      structured: res.success ? res.data?.structured : null,
      content: res.success
        ? res.data?.explanation || 'No response received.'
        : res.error || 'Failed to get AI response.',
    };
    setMessages((prev) => [...prev, assistantMsg]);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Doubt Chat"
        subtitle={`Ask any ${selectedExam} question or topic doubt.`}
      />

      <div className="flex flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-800/60">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <div className="max-w-xs">
            <Dropdown
              label="Context Subject"
              value={subject}
              onChange={setSubject}
              options={['General', 'Polity', 'Economy', 'Algorithms', 'Operating Systems']}
              placeholder=""
            />
          </div>
        </div>

        <div className="min-h-[300px] max-h-[450px] space-y-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <p className="text-sm text-slate-500">
              Ask a concept doubt like &ldquo;Difference between Repo Rate and SDF&rdquo; or
              &ldquo;Why is 0/1 Knapsack pseudo-polynomial?&rdquo;.
            </p>
          ) : (
            messages.map((m, idx) =>
              m.role === 'user' ? (
                <div
                  key={idx}
                  className="ml-auto max-w-xl rounded-xl bg-indigo-600 p-3.5 text-sm text-white"
                >
                  {m.content}
                </div>
              ) : (
                <div key={idx} className="mr-auto max-w-3xl">
                  <StructuredExplanation data={m.structured} fallbackText={m.content} />
                </div>
              )
            )
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="flex gap-3 border-t border-slate-200 p-4 dark:border-slate-800"
        >
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask a topic or PYQ doubt..."
          />
          <Button type="submit" loading={loading}>
            Send
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AIChat;
