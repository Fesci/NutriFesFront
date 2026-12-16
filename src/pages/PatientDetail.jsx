import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  getPatient,
  getConsultations,
  updatePatientGoal,
  updatePatientNextAppointment,
  deleteConsultation,
} from '../api';
import TagBadge from '../components/TagBadge';
import {
  appointmentInputValue,
  bmiCategory,
  formatConsultationDate,
  formatDayShort,
  formatNumber,
  formatTime,
  parseTags,
} from '../utils';

const DAY_MS = 24 * 60 * 60 * 1000;

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState('');
  const [isEditingAppointment, setIsEditingAppointment] = useState(false);
  const [tempAppointment, setTempAppointment] = useState('');
  const [graphMetric, setGraphMetric] = useState('weight');

  useEffect(() => {
    Promise.all([getPatient(id), getConsultations(id)])
      .then(([patientData, consultationsData]) => {
        setPatient(patientData);
        setTempGoal(patientData.goal || '');
        setConsultations(consultationsData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveAppointment = async () => {
    try {
      await updatePatientNextAppointment(id, tempAppointment || null);
      setPatient((prev) => ({ ...prev, next_appointment: tempAppointment ? `${tempAppointment}:00Z` : null }));
      setIsEditingAppointment(false);
    } catch (err) {
      window.alert(err.message);
    }
  };

  const handleSaveGoal = async () => {
    try {
      await updatePatientGoal(id, tempGoal);
      setPatient((prev) => ({ ...prev, goal: tempGoal }));
      setIsEditingGoal(false);
    } catch (err) {
      window.alert(err.message);
    }
  };

  const handleDeleteConsultation = async (c) => {
    const label = `${formatConsultationDate(c.date)} (${formatNumber(c.weight)} kg)`;
    if (!window.confirm(`¿Borrar la consulta del ${label}?`)) return;
    try {
      await deleteConsultation(c.id);
      setConsultations((prev) => prev.filter((x) => x.id !== c.id));
    } catch (err) {
      window.alert(err.message);
    }
  };

  if (loading) return <p className="muted">Cargando ficha…</p>;
  if (error || !patient) {
    return (
      <div>
        <Link to="/" className="back-link">← Pacientes</Link>
        <div className="alert-error">{error || 'No se encontró el paciente.'}</div>
      </div>
    );
  }

  const tags = parseTags(patient.tags);
  const latest = consultations[0];
  const first = consultations[consultations.length - 1];
  const change = latest && first && latest !== first ? parseFloat(latest.weight) - parseFloat(first.weight) : null;
  const category = latest ? bmiCategory(latest.bmi) : null;

  // El eje horizontal usa la fecha real (no el número de consulta), para que la distancia
  // entre puntos refleje el tiempo que pasó entre una visita y la siguiente.
  const chartData = [...consultations].reverse().map((c) => ({
    time: new Date(c.date).getTime(),
    imc: parseFloat(c.bmi),
    weight: parseFloat(c.weight),
  }));

  const chartTicks = [...new Set(chartData.map((d) => d.time))];

  return (
    <div>
      <Link to="/" className="back-link">← Pacientes</Link>

      <div className="patient-head">
        <div>
          <h1 className="patient-name">{patient.first_name} {patient.last_name}</h1>
          <div className="patient-facts">
            {patient.age ? <span><strong>{patient.age}</strong> años</span> : null}
            <span><strong>{formatNumber(patient.height, 2)}</strong> m de altura</span>
            {patient.phone && <span>Tel. <strong>{patient.phone}</strong></span>}
            <Link to={`/patients/${id}/edit`}>Editar datos</Link>
          </div>
          {tags.length > 0 && (
            <div className="patient-tags">
              {tags.map((t) => <TagBadge key={t} tag={t} />)}
            </div>
          )}
        </div>
        <Link to={`/patients/${id}/consultations/new`} className="btn btn-primary btn-big">
          + Registrar consulta
        </Link>
      </div>

      <div className="goal-box">
        <div className="goal-box-head">
          <h3>Objetivo</h3>
          {!isEditingGoal && (
            <button type="button" className="btn btn-quiet" onClick={() => setIsEditingGoal(true)}>
              {patient.goal ? 'Cambiar' : 'Agregar objetivo'}
            </button>
          )}
        </div>
        {isEditingGoal ? (
          <div className="mt-2">
            <label className="form-label" htmlFor="objetivo" style={{ position: 'absolute', left: '-9999px' }}>Objetivo</label>
            <textarea
              id="objetivo"
              className="form-input"
              value={tempGoal}
              onChange={(e) => setTempGoal(e.target.value)}
              placeholder="Ej: Bajar 5 kg en 4 meses y ordenar las comidas"
              autoFocus
            />
            <div className="inline-edit">
              <button type="button" className="btn btn-primary" onClick={handleSaveGoal}>Guardar objetivo</button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setIsEditingGoal(false); setTempGoal(patient.goal || ''); }}
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <p className="goal-text">{patient.goal || <span className="muted">Sin objetivo cargado.</span>}</p>
        )}
      </div>

      <div className="summary">
        <div className="summary-item">
          <div className="summary-label">Último peso</div>
          <div className="summary-value">{latest ? `${formatNumber(latest.weight)} kg` : '–'}</div>
          {latest && <div className="summary-note muted">{formatConsultationDate(latest.date)}</div>}
        </div>
        <div className="summary-item">
          <div className="summary-label">IMC actual</div>
          <div className="summary-value">{latest ? formatNumber(latest.bmi) : '–'}</div>
          {category && <span className={`bmi-pill ${category.className}`}>{category.label}</span>}
        </div>
        <div className="summary-item">
          <div className="summary-label">Desde la primera consulta</div>
          <div className={`summary-value ${change < 0 ? 'trend-down' : change > 0 ? 'trend-up' : ''}`}>
            {change === null ? '–' : `${change > 0 ? '+' : change < 0 ? '−' : ''}${formatNumber(Math.abs(change))} kg`}
          </div>
          {change !== null && <div className="summary-note muted">desde el {formatConsultationDate(first.date)}</div>}
        </div>
        <div className="summary-item">
          <div className="summary-label">Próximo turno</div>
          {isEditingAppointment ? (
            <div className="mt-2">
              <input
                type="datetime-local"
                className="form-input"
                aria-label="Fecha y hora del próximo turno"
                value={tempAppointment}
                onChange={(e) => setTempAppointment(e.target.value)}
              />
              <div className="inline-edit">
                <button type="button" className="btn btn-primary" onClick={handleSaveAppointment}>Guardar</button>
                <button type="button" className="btn btn-secondary" onClick={() => setIsEditingAppointment(false)}>Cancelar</button>
              </div>
            </div>
          ) : (
            <>
              <div className="summary-value is-small">
                {patient.next_appointment
                  ? `${formatDayShort(patient.next_appointment)}, ${formatTime(patient.next_appointment)} h`
                  : 'Sin turno'}
              </div>
              <button
                type="button"
                className="btn btn-quiet"
                style={{ marginLeft: '-0.6rem' }}
                onClick={() => {
                  setTempAppointment(appointmentInputValue(patient.next_appointment));
                  setIsEditingAppointment(true);
                }}
              >
                {patient.next_appointment ? 'Cambiar turno' : 'Dar turno'}
              </button>
            </>
          )}
        </div>
      </div>

      <section className="section">
        <div className="page-head">
          <h2>Evolución</h2>
          {consultations.length > 0 && (
            <div className="segmented" role="group" aria-label="Qué mostrar en el gráfico">
              <button type="button" aria-pressed={graphMetric === 'weight'} onClick={() => setGraphMetric('weight')}>Peso</button>
              <button type="button" aria-pressed={graphMetric === 'imc'} onClick={() => setGraphMetric('imc')}>IMC</button>
            </div>
          )}
        </div>
        <div className="card">
          {consultations.length > 1 ? (
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 24, bottom: 5, left: 0 }}>
                  <CartesianGrid stroke="#d6e0d9" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="time"
                    type="number"
                    scale="time"
                    domain={chartTicks.length > 1 ? ['dataMin', 'dataMax'] : [chartTicks[0] - DAY_MS, chartTicks[0] + DAY_MS]}
                    ticks={chartTicks}
                    interval="preserveStartEnd"
                    minTickGap={12}
                    padding={{ left: 24, right: 24 }}
                    tickFormatter={formatConsultationDate}
                    tick={{ fontSize: 14, fill: '#55655c' }}
                    tickMargin={10}
                  />
                  <YAxis
                    domain={['dataMin - 1', 'dataMax + 1']}
                    tick={{ fontSize: 14, fill: '#55655c' }}
                    tickFormatter={(v) => formatNumber(v)}
                    width={48}
                  />
                  <Tooltip
                    labelFormatter={formatConsultationDate}
                    formatter={(value) => [
                      `${formatNumber(value)}${graphMetric === 'weight' ? ' kg' : ''}`,
                      graphMetric === 'weight' ? 'Peso' : 'IMC',
                    ]}
                    contentStyle={{ borderRadius: 10, border: '1px solid #d6e0d9', fontSize: 16 }}
                    labelStyle={{ fontWeight: 700, color: '#1d2b24' }}
                  />
                  <Line
                    type="monotone"
                    dataKey={graphMetric}
                    stroke="#2e6a4e"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#2e6a4e' }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="muted">El gráfico aparece a partir de la segunda consulta.</p>
          )}
        </div>
      </section>

      <section className="section">
        <div className="page-head">
          <h2>Consultas ({consultations.length})</h2>
        </div>
        {consultations.length === 0 ? (
          <div className="card">
            <p className="muted">Todavía no hay consultas. Registrá la primera con “+ Registrar consulta”.</p>
          </div>
        ) : (
          <ul className="consult-list table-container">
            <li className="consult consult-head" aria-hidden="true">
              <span>Fecha</span>
              <span>Peso</span>
              <span>IMC</span>
              <span>Notas</span>
              <span></span>
            </li>
            {consultations.map((c) => {
              const cat = bmiCategory(c.bmi);
              return (
                <li key={c.id} className="consult">
                  <span className="consult-date">{formatConsultationDate(c.date)}</span>
                  <span className="consult-weight" data-label="Peso:">{formatNumber(c.weight)} kg</span>
                  <span data-label="IMC:">
                    {formatNumber(c.bmi)} {cat && <span className="muted">({cat.label.toLowerCase()})</span>}
                  </span>
                  <span className="consult-notes">{c.notes}</span>
                  <span className="consult-actions">
                    <button
                      type="button"
                      className="btn btn-quiet"
                      onClick={() => navigate(`/patients/${id}/consultations/${c.id}/edit`)}
                    >
                      Editar
                    </button>
                    <button type="button" className="btn btn-danger-quiet" onClick={() => handleDeleteConsultation(c)}>
                      Borrar
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
