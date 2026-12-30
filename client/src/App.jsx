import { BrowserRouter } from 'react-router-dom';
import { ExamProvider } from './context/ExamContext';
import { ThemeProvider } from './context/ThemeContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <ThemeProvider>
      <ExamProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ExamProvider>
    </ThemeProvider>
  );
}

export default App;
