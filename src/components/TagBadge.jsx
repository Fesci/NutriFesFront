// Etiqueta clínica o de estilo de vida. Colores suaves agrupados por tipo de etiqueta.
const GROUPS = {
  alimentacion: { bg: '#e4efe8', color: '#245540', border: '#c3d9cb' },   // Vegano, Vegetariano
  clinica: { bg: '#fdecea', color: '#9b1c12', border: '#f3c4be' },        // Celiaquía, Diabetes, TCA
  peso: { bg: '#fbefdc', color: '#7a480e', border: '#ecd3ad' },           // Sobrepeso, Obesidad, Sedentario
  etapa: { bg: '#ece8f6', color: '#4b3a86', border: '#d5cdec' },          // Adulto Mayor, Embarazo/Lactancia
  actividad: { bg: '#e6effa', color: '#1f4f86', border: '#c7d9f0' },      // Deportista
};

const TAG_GROUP = {
  Vegano: 'alimentacion',
  Vegetariano: 'alimentacion',
  Celiaquía: 'clinica',
  Diabetes: 'clinica',
  TCA: 'clinica',
  Sobrepeso: 'peso',
  Obesidad: 'peso',
  Sedentario: 'peso',
  'Adulto Mayor': 'etapa',
  'Embarazo/Lactancia': 'etapa',
  Deportista: 'actividad',
};

const getTagStyle = (tag) =>
  GROUPS[TAG_GROUP[tag]] || { bg: '#eef2ef', color: '#3d4a43', border: '#d6e0d9' };

export default function TagBadge({ tag }) {
  const s = getTagStyle(tag);
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.1rem 0.6rem',
        margin: '0.15rem 0.3rem 0.15rem 0',
        borderRadius: '999px',
        fontSize: '0.9rem',
        fontWeight: 700,
        lineHeight: 1.5,
        backgroundColor: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}
    >
      {tag}
    </span>
  );
}
