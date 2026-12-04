import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import PatientList from './pages/PatientList';
import PatientDetail from './pages/PatientDetail';
import NewPatient from './pages/NewPatient';
import EditPatient from './pages/EditPatient';
import NewConsultation from './pages/NewConsultation';
import Login from './pages/Login';
import EditConsultation from './pages/EditConsultation';
import DeletedPatients from './pages/DeletedPatients';
import { getToken, logout, isSuperAdmin, LOGOUT_EVENT } from './auth';

function Layout({ children }) {
  const handleLogout = () => {
    if (window.confirm('¿Querés cerrar la sesión?')) logout();
  };

  return (
    <>
      <header className="app-bar">
        <div className="app-bar-inner">
          <Link to="/" className="app-brand">
            <img src="/logo.png" alt="" />
            <span>Sistema de Nutrición</span>
          </Link>
          <nav className="header-actions">
            <Link to="/patients/new" className="btn btn-primary">+ Nuevo paciente</Link>
            <button type="button" className="btn btn-quiet" onClick={handleLogout}>
              Salir
            </button>
          </nav>
        </div>
      </header>
      <main className="container">
        {children}
      </main>
    </>
  );
}

function App() {
  const [loggedIn, setLoggedIn] = useState(() => Boolean(getToken()));

  useEffect(() => {
    const onLogout = () => setLoggedIn(false);
    window.addEventListener(LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout);
  }, []);

  if (!loggedIn) {
    return <Login onLogin={() => setLoggedIn(true)} />;
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<PatientList />} />
          <Route path="/patients/new" element={<NewPatient />} />
          <Route path="/patients/:id" element={<PatientDetail />} />
          <Route path="/patients/:id/edit" element={<EditPatient />} />
          <Route path="/patients/:id/consultations/new" element={<NewConsultation />} />
          <Route path="/patients/:id/consultations/:consultationId/edit" element={<EditConsultation />} />
          {isSuperAdmin() && <Route path="/papelera" element={<DeletedPatients />} />}
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
