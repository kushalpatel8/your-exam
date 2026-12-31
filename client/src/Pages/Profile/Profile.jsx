import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/common/Input';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/PageHeader';
import { EXAMS } from '../../constants/exams';
import { GATE_BRANCH_CODES } from '../../constants/gateBranches';
import { ROUTES } from '../../constants/routes';
import { useUser } from '../../hooks/useUser';

const Profile = () => {
  const { profile, clerkUser, loading, error, updateProfile } = useUser();
  const [fullName, setFullName] = useState('');
  const [examPref, setExamPref] = useState('');
  const [gateBranch, setGateBranch] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  if (loading && !profile) return <Loader label="Loading profile..." />;

  const currentName = fullName || profile?.full_name || clerkUser?.fullName || '';
  const currentExam = examPref || profile?.exam_preference?.[0] || EXAMS.UPSC;
  const currentBranch = gateBranch || profile?.gate_branch || 'CSE';

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    const res = await updateProfile({
      full_name: currentName,
      exam_preference: [currentExam],
      gate_branch: currentExam === 'GATE' ? currentBranch : null,
    });
    setSaving(false);
    if (res.success) {
      setSavedMsg('Profile updated successfully.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Profile"
        subtitle="Manage your name, target exam, and GATE branch."
        actions={
          <Link to={ROUTES.SETTINGS}>
            <Button variant="secondary" size="sm">
              Settings
            </Button>
          </Link>
        }
      />

      <ErrorMessage message={error} />
      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-800/60"
      >
        <Input
          label="Email"
          value={profile?.email || clerkUser?.primaryEmailAddress?.emailAddress || ''}
          disabled
        />
        <Input
          label="Full Name"
          value={currentName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <Dropdown
          label="Primary Exam"
          value={currentExam}
          onChange={setExamPref}
          options={[EXAMS.UPSC, EXAMS.GATE, EXAMS.JEE, EXAMS.NEET]}
          placeholder=""
        />
        {currentExam === 'GATE' && (
          <Dropdown
            label="GATE Branch"
            value={currentBranch}
            onChange={setGateBranch}
            options={GATE_BRANCH_CODES}
            placeholder=""
          />
        )}
        <div className="flex justify-end pt-2">
          <Button type="submit" loading={saving}>
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
