import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPatients } from '../api';
import TagBadge from '../components/TagBadge';
import {
  formatAppointment,
  formatDayLong,
  formatDayShort,
  formatTime,
  nowAsWall,
  parseTags,
  wallDayKey,
} from '../utils';

const DAYS_AHEAD = 7;

// Turnos desde hoy (todo el día) hasta dentro de 7 días, agrupados por día.
function buildWeekAgenda(patients) {
  const now = nowAsWall();
  const todayKey = now.toISOString().slice(0, 10);
  const tomorrow = new Date(now);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const tomorrowKey = tomorrow.toISOString().slice(0, 10);
  const limit = new Date(now);
  limit.setUTCDate(limit.getUTCDate() + DAYS_AHEAD);
  const limitKey = limit.toISOString().slice(0, 10);

  const upcoming = patients
    .filter((p) => p.next_appointment)
    .filter((p) => {
      const key = wallDayKey(p.next_appointment);
      return key >= todayKey && key <= limitKey;
    })
    .sort((a, b) => String(a.next_appointment).localeCompare(String(b.next_appointment)));

  const days = [];
  for (const p of upcoming) {
    const key = wallDayKey(p.next_appointment);
    let day = days.find((d) => d.key === key);
    if (!day) {
      const title = key === todayKey ? 'Hoy' : key === tomorrowKey ? 'Mañana' : formatDayShort(p.next_appointment);
      day = { key, title, detail: formatDayLong(p.next_appointment), isToday: key === todayKey, items: [] };
      days.push(day);
    }
    day.items.push(p);
  }
  return days;
}

export default function PatientList() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getPatients()
      .then(setPatients)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const filteredPatients = patients
    .filter((p) => normalize(`${p.first_name} ${p.last_name}`).includes(normalize(searchTerm.trim())))
    .sort((a, b) => `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`, 'es'));

  const agenda = buildWeekAgenda(patients);

  if (loading) return <p className="muted">Cargando pacientes…</p>;
  if (error) return <div className="alert-error">{error}</div>;

  return (
    <div>
      <section>
        <div className="page-head">
          <h1>Turnos de esta semana</h1>
        </div>
        {agenda.length === 0 ? (
          <div className="agenda">
            <p className="agenda-empty">
              No hay turnos en los próximos {DAYS_AHEAD} días. Los turnos se cargan desde la ficha de cada paciente.
            </p>
          </div>
        ) : (
          <div className="agenda">
            {agenda.map((day) => (
              <div key={day.key} className={`agenda-day${day.isToday ? ' is-today' : ''}`}>
                <div className="agenda-date">
                  <strong>{day.title}</strong>
                  {(day.title === 'Hoy' || day.title === 'Mañana') && <span>{day.detail}</span>}
                </div>
                <ul className="agenda-items">
                  {day.items.map((p) => (
                    <li key={p.id}>
                      <Link to={`/patients/${p.id}`}>
                        <span className="agenda-time">{formatTime(p.next_appointment)}</span>
                        <span className="agenda-name">{p.first_name} {p.last_name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="page-head">
          <h2>Pacientes ({patients.length})</h2>
        </div>

        <div className="search-box">
          <label className="form-label" htmlFor="buscar">Buscar por nombre o apellido</label>
          <input
            id="buscar"
            type="search"
            className="form-input"
            placeholder="Ej: Fernández"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <ul className="patient-rows">
          {filteredPatients.length === 0 && (
            <li className="list-empty">
              {patients.length === 0
                ? 'Todavía no hay pacientes. Cargá el primero con “+ Nuevo paciente”.'
                : `No hay pacientes que coincidan con “${searchTerm}”.`}
            </li>
          )}
          {filteredPatients.map((patient) => {
            const tags = parseTags(patient.tags);
            return (
              <li key={patient.id}>
                <Link to={`/patients/${patient.id}`} className="patient-row">
                  <div>
                    <div className="patient-row-name">{patient.first_name} {patient.last_name}</div>
                    <div className="patient-row-meta">
                      {patient.age ? <span>{patient.age} años</span> : null}
                      {tags.length > 0 && (
                        <span>{tags.map((t) => <TagBadge key={t} tag={t} />)}</span>
                      )}
                    </div>
                  </div>
                  <div className="patient-row-next">
                    {patient.next_appointment ? (
                      <>
                        Próximo turno
                        <strong>{formatAppointment(patient.next_appointment)}</strong>
                      </>
                    ) : (
                      'Sin turno'
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div style={{ marginTop: '2.5rem', textAlign: 'right' }}>
        <Link to="/papelera" className="muted" style={{ fontSize: '0.9rem' }}>
          Ver pacientes eliminados
        </Link>
      </div>
    </div>
  );
}
