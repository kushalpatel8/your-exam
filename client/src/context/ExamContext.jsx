/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { EXAMS } from '../constants/exams';
import { getSubjectsForExam } from '../constants/subjects';
import { getStorageItem, setStorageItem } from '../utils/storage';

const EXAM_STORAGE_KEY = 'yourexam_selected_exam';
const BRANCH_STORAGE_KEY = 'yourexam_selected_branch';

const ExamContext = createContext(null);

export function ExamProvider({ children }) {
  const [selectedExam, setSelectedExam] = useState(() =>
    getStorageItem(EXAM_STORAGE_KEY, EXAMS.UPSC)
  );
  const [selectedBranch, setSelectedBranch] = useState(() =>
    getStorageItem(BRANCH_STORAGE_KEY, 'CSE')
  );
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [provider, setProvider] = useState('groq');

  const selectExam = useCallback((exam) => {
    const normalized = Object.values(EXAMS).includes(exam) ? exam : EXAMS.UPSC;
    setSelectedExam(normalized);
    setSelectedSubject('');
    setSelectedTopic('');
    setStorageItem(EXAM_STORAGE_KEY, normalized);
  }, []);

  const selectBranch = useCallback((branch) => {
    const normalized = (branch || 'CSE').toUpperCase();
    setSelectedBranch(normalized);
    setSelectedSubject('');
    setStorageItem(BRANCH_STORAGE_KEY, normalized);
  }, []);

  const resetSelection = useCallback(() => {
    setSelectedSubject('');
    setSelectedTopic('');
    setDifficulty('MEDIUM');
  }, []);

  const availableSubjects = useMemo(
    () => getSubjectsForExam(selectedExam, selectedBranch),
    [selectedExam, selectedBranch]
  );

  return (
    <ExamContext.Provider
      value={{
        selectedExam,
        selectedBranch,
        selectedSubject,
        selectedTopic,
        difficulty,
        provider,
        availableSubjects,
        selectExam,
        selectBranch,
        setSelectedSubject,
        setSelectedTopic,
        setDifficulty,
        setProvider,
        resetSelection,
      }}
    >
      {children}
    </ExamContext.Provider>
  );
}

export function useExam() {
  const ctx = useContext(ExamContext);
  if (!ctx) {
    throw new Error('useExam must be used within an ExamProvider');
  }
  return ctx;
}
