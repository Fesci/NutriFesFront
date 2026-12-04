import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDeletedPatients, restorePatient } from '../api';

const formatDeletedAt = (value) =>
  value
    ? new Date(value).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '';

export default function DeletedPatients() {
  const [patients, setPatients] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const load = () =>
    getDeletedPatients()
      .then(setPatients)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const handleRestore = async (patient) => {
    const name = `${patient.first_name} ${patient.last_name}`.trim();
    if (!window.confirm(`¿Restaurar a ${name}? Va a volver a aparecer en el listado de pacientes, con todas sus consultas.`)) return;
    try {
      await restorePatient(patient.id);
      setMessage(`${name} volvió al listado de pacientes.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" className="btn btn-secondary">← Volver a Pacientes</Link>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Pacientes eliminados</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Acá quedan los pacientes que se eliminaron. Sus datos y consultas siguen guardados y se pueden restaurar en cualquier momento.
        </p>

        {error && <p style={{ color: 'var(--danger-color)', fontWeight: 'bold' }}>Error: {error}</p>}
        {message && <p style={{ color: 'var(--success-color)', fontWeight: 'bold' }}>{message}</p>}

        {patients === null && !error && <p>Cargando...</p>}
        {patients && patients.length === 0 && <p>No hay pacientes eliminados.</p>}
        {patients && patients.length > 0 && (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Eliminado el</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.first_name} {p.last_name}</strong></td>
                    <td>{formatDeletedAt(p.deleted_at)}</td>
                    <td className="text-right">
                      <button type="button" className="btn btn-primary" onClick={() => handleRestore(p)}>
                        Restaurar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
