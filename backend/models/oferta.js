import mongoose from 'mongoose';

const ofertaSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  descripcion: { type: String, required: true },
  empresa_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  especialidades_requeridas: [{ type: String }], // Esto es lo que usa el Sidebar para contar
  modalidad: { type: String },
  salario_min: { type: Number },
  salario_max: { type: Number },
  publicado_en: { type: Date, default: Date.now }
});

const Oferta = mongoose.model('Oferta', ofertaSchema);
export default Oferta;