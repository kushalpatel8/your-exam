import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import PageHeader from '../../components/PageHeader';
import ThemeToggle from '../../components/ThemeToggle';
import { AI_PROVIDERS, DIFFICULTY_LEVELS } from '../../constants/exams';
import { useExam } from '../../context/ExamContext';

const Settings = () => {
  const { difficulty, provider, setDifficulty, setProvider, resetSelection } = useExam();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Workspace Settings"
        subtitle="Customize theme, default AI provider, and question difficulty."
      />

      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-800/60">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold">Appearance</h3>
            <p className="text-xs text-slate-500">Switch between light and dark mode</p>
          </div>
          <ThemeToggle />
        </div>

        <Dropdown
          label="Default AI Provider"
          value={provider}
          onChange={setProvider}
          options={AI_PROVIDERS}
          placeholder=""
        />

        <Dropdown
          label="Default Difficulty"
          value={difficulty}
          onChange={setDifficulty}
          options={DIFFICULTY_LEVELS}
          placeholder=""
        />

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={resetSelection}>
            Reset Workspace Filters
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
