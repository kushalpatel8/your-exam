import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Landing from './Pages/Landing.jsx';
import Login from './Pages/Login.jsx'
import Register from './Pages/Register.jsx';
import Navbar from './components/Navbar.jsx';
import { Show } from '@clerk/react';

function App() {
  return (
    <BrowserRouter>
      <Show when="signed-out">
        <Routes>
          <Route path="/" element={
            <div className="h-screen overflow-y-auto mb-5 bg-slate-50 dark:bg-slate-900">
              <Navbar />
              <Landing />
            </div>
          } />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          {/* Redirect unauthorized access attempts to login */}
          <Route path="/dashboard" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Show>
    </BrowserRouter>
  )
}

export default App
