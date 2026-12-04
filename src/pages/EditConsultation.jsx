import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getPatient, getConsultations, updateConsultation } from '../api';
import { calculateBmi, consultationDateInputValue, sanitizeWeightInput } from '../utils';

export default function EditConsultation() {
  const { id, consultationId } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [formData, setFormData] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getPatient(id), getConsultations(id)])
      .then(([patientData, consultations]) => {
        const consultation = consultations.find((c) => String(c.id) === String(consultationId));
        if (!consultation) {
          setError('No se encontró la consulta. Puede que ya haya sido borrada.');
          return;
        }
        setPatient(patientData);
        setFormData({
          date: consultationDateInputValue(consultation.date),
          weight: String(consultation.weight),
          notes: consultation.notes || '',
        });
      })
      .catch((err) => setError(err.message));
  }, [id, consultationId]);

  const handleChange = (e) => {
    const { name } = e.target;
    const value = name === 'weight' ? sanitizeWeightInput(e.target.value) : e.target.value;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateConsultation(consultationId, {
        date: formData.date,
        weight: parseFloat(formData.weight),
        notes: formData.notes,
      });
      navigate(`/patients/${id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (error && !formData) {
    return (
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <p style={{ color: 'var(--danger-color)', fontWeight: 'bold' }}>{error}</p>
        <Link to={`/patients/${id}`} className="btn btn-secondary mt-4">← Volver al paciente</Link>
      </div>
    );
  }

  if (!formData) return <p>Cargando consulta...</p>;

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card-header">
        <h2>Editar consulta: {patient?.first_name} {patient?.last_name}</h2>
      </div>

      {error && (
        <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', fontWeight: 'bold' }}>
          Error: {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Fecha de la Consulta</label>
          <input required type="date" name="date" className="form-input" value={formData.date} onChange={handleChange} />
        </div>

        <div className="flex-row" style={{ gap: '1rem' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Peso (kg)</label>
            <input
              required
              type="text"
              inputMode="decimal"
              name="weight"
              className="form-input"
              value={formData.weight}
              onChange={handleChange}
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label" style={{ color: 'var(--text-muted)' }}>IMC Calculado (Auto)</label>
            <div style={{
              padding: '0.75rem',
              background: '#f1f5f9',
              borderRadius: 'var(--border-radius)',
              fontSize: '1.2rem',
              fontWeight: '700',
              textAlign: 'center',
              border: '1px solid var(--border-color)'
            }}>
              {calculateBmi(formData.weight, patient?.height)}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Notas / Observaciones</label>
          <textarea name="notes" className="form-input" value={formData.notes} onChange={handleChange} />
        </div>

        <div className="flex-row mt-4" style={{ justifyContent: 'flex-end', gap: '1rem' }}>
          <Link to={`/patients/${id}`} className="btn btn-secondary">Cancelar</Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  );
}
