import React, { useState, useRef, useEffect } from 'react';
import { X, Save, CheckCircle2 } from 'lucide-react';
import { formService } from '../services/formService';
import EditorDescripcion from './EditorDescripcion';

function Atl_nueva_alerta({ isOpen, onClose, onSaveSuccess }) {
  const [catalogos, setCatalogos] = useState({
    direcciones: [],
    areas: [],
    dependencias: [],
    tipoAlerta: [],
    tipoRiesgo: [],
    subtipoRiesgo: [],
    aduanas: [],
    puntosTacticos: [],
    tipoTrafico: []
  });

  const [formData, setFormData] = useState({
    direccion_id: '',
    area_id: '',
    usuario: 'Guillermo David Manzano Antonio',
    dependencia_solicitante_id: '',
    tipo_alerta_id: '',
    tipo_riesgo_id: '',
    subtipo_riesgo_id: '',
    aduana_id: '',
    punto_tactico_id: '',
    tipo_trafico_id: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const editorRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      editorRef.current?.reset();

      async function cargarCatalogosDesdeBD() {
        try {
          const [areas, dependencias, tipoAlerta, tipoRiesgo, aduanas, tipoTrafico] = await Promise.all([
            formService.getCatalogo('CAT_Area', 100),
            formService.getCatalogo('CAT_Dependencia', 100),
            formService.getCatalogo('CAT_TipoAlerta', 100),
            formService.getCatalogo('CAT_TipoRiesgo', 100),
            formService.getCatalogo('CAT_Aduana', 100),
            formService.getCatalogo('CAT_TipoTrafico', 100)
          ]);

          setCatalogos(prev => ({
            ...prev,
            areas,
            dependencias,
            tipoAlerta,
            tipoRiesgo,
            aduanas,
            tipoTrafico
          }));

          setFormData(prev => ({
            ...prev,
            area_id: prev.area_id || (areas[0]?.Id_Area ?? areas[0]?.id_area ?? areas[0]?.id ?? ''),
            dependencia_solicitante_id: prev.dependencia_solicitante_id || '',
            tipo_alerta_id: prev.tipo_alerta_id || (tipoAlerta[0]?.Id_TipoAlerta ?? tipoAlerta[0]?.id_tipo_alerta ?? tipoAlerta[0]?.id ?? ''),
            tipo_riesgo_id: prev.tipo_riesgo_id || '',
            aduana_id: prev.aduana_id || (aduanas[0]?.Id_Aduana ?? aduanas[0]?.id_aduana ?? aduanas[0]?.id ?? ''),
            punto_tactico_id: '',
            tipo_trafico_id: prev.tipo_trafico_id || ''
          }));
        } catch (error) {
          console.error("Error al cargar los catálogos de la base de datos:", error);
        }
      }

      cargarCatalogosDesdeBD();
    }
  }, [isOpen]);

  // Carga puntos tácticos relacionados por id_aduana cuando cambia aduana_id
  useEffect(() => {
    async function cargarPuntosTacticos() {
      if (!formData.aduana_id && formData.aduana_id !== 0) {
        setCatalogos(prev => ({ ...prev, puntosTacticos: [] }));
        setFormData(prev => ({ ...prev, punto_tactico_id: '' }));
        return;
      }

      try {
        const registros = await formService.buscarPorColumna(
          'CAT_PuntoTactico',
          'id_aduana',
          formData.aduana_id,
          50
        );

        const filtrados = registros.filter((item) => {
          const idAduanaItem = item.id_aduana ?? item.Id_Aduana;
          const statBaja = item.stat_baja ?? item.Stat_Baja;
          const coincideAduana = String(idAduanaItem).trim() === String(formData.aduana_id).trim();
          const estaActivo = statBaja === undefined || statBaja === null || String(statBaja).toLowerCase() === 'false';
          return coincideAduana && estaActivo;
        });

        setCatalogos(prev => ({ ...prev, puntosTacticos: filtrados }));
        setFormData(prev => ({ ...prev, punto_tactico_id: '' }));
      } catch (error) {
        console.error("Error al cargar puntos tácticos:", error);
        setCatalogos(prev => ({ ...prev, puntosTacticos: [] }));
        setFormData(prev => ({ ...prev, punto_tactico_id: '' }));
      }
    }

    if (isOpen) {
      cargarPuntosTacticos();
    }
  }, [formData.aduana_id, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const descripcionHtml = editorRef.current ? editorRef.current.getHtml() : '';
      const datosFinales = { ...formData, descripcion: descripcionHtml };

      await formService.guardarAlerta(datosFinales);

      setSubmitting(false);
      setSuccessMsg(true);
      setTimeout(() => {
        setSuccessMsg(false);
        if (onSaveSuccess) onSaveSuccess();
        onClose();
      }, 800);
    } catch (error) {
      console.error("Error al guardar la alerta:", error);
      setSubmitting(false);
      alert("Hubo un error al guardar la alerta.");
    }
  };

  const tienePuntosTacticos = catalogos.puntosTacticos.length > 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200/80 w-full max-w-5xl overflow-hidden flex flex-col max-h-[95vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* ENCABEZADO */}
        <div className="relative bg-[#691C32] text-white px-6 py-4 flex justify-between items-center shadow-md">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#4E232E]"></div>
          <div className="flex items-center gap-3 pt-1">
            <h2 className="text-sm font-bold tracking-wide text-white uppercase">
              Datos Generales de la Alerta
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition p-1.5 rounded-xl hover:bg-white/10 cursor-pointer pt-1"
          >
            <X size={18} />
          </button>
        </div>

        {/* CONTENIDO DEL FORMULARIO */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 bg-gray-50/40">
          
          {successMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-medium flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>¡Alerta registrada correctamente en la base de datos!</span>
            </div>
          )}

          {/* CAMPOS ORDENADOS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {/* 1. Dirección */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Dirección</label>
              <select
                name="direccion_id"
                value={formData.direccion_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
              >
                <option value="">Selecciona una Dirección</option>
                {catalogos.direcciones.map((item, idx) => {
                  const idDir = item.Id_Direccion ?? item.id_direccion ?? item.id;
                  const desc = item.Descripcion ?? item.descripcion ?? item.nombre;
                  return <option key={idDir ?? idx} value={idDir}>{desc}</option>;
                })}
              </select>
            </div>

            {/* 2. Área */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Área</label>
              <select
                name="area_id"
                value={formData.area_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
              >
                <option value="">Selecciona un Área</option>
                {catalogos.areas.map((item, idx) => {
                  const idArea = item.Id_Area ?? item.id_area ?? item.id;
                  const desc = item.Descripcion ?? item.descripcion ?? item.nombre;
                  return <option key={idArea ?? idx} value={idArea}>{desc}</option>;
                })}
              </select>
            </div>

            {/* 3. Usuario */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Usuario</label>
              <input
                type="text"
                name="usuario"
                value={formData.usuario}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition"
              />
            </div>

            {/* 5. Dependencia Solicitante */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Dependencia Solicitante</label>
              <select
                name="dependencia_solicitante_id"
                value={formData.dependencia_solicitante_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
              >
                <option value="">Selecciona Dependencia Solicitante</option>
                {catalogos.dependencias.map((item, idx) => {
                  const idDep = item.Id_Dependencia ?? item.id_dependencia ?? item.id;
                  const desc = item.Descripcion ?? item.descripcion ?? item.nombre;
                  return <option key={idDep ?? idx} value={idDep}>{desc}</option>;
                })}
              </select>
            </div>

            {/* 6. Tipo de Alerta */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Tipo de Alerta</label>
              <select
                name="tipo_alerta_id"
                value={formData.tipo_alerta_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
              >
                <option value="">Selecciona un Tipo de Alerta</option>
                {catalogos.tipoAlerta.map((item, idx) => {
                  const idTipo = item.Id_TipoAlerta ?? item.id_tipo_alerta ?? item.id;
                  const desc = item.Descripcion ?? item.descripcion ?? item.nombre;
                  return <option key={idTipo ?? idx} value={idTipo}>{desc}</option>;
                })}
              </select>
            </div>

            {/* 8. Tipo de Riesgo */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Tipo de Riesgo</label>
              <select
                name="tipo_riesgo_id"
                value={formData.tipo_riesgo_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
              >
                <option value="">Selecciona un Tipo de Riesgo</option>
                {catalogos.tipoRiesgo.map((item, idx) => {
                  const idRiesgo = item.Id_TipoRiesgo ?? item.id_tiporiesgo ?? item.id;
                  const desc = item.Descripcion ?? item.descripcion ?? item.nombre;
                  return <option key={idRiesgo ?? idx} value={idRiesgo}>{desc}</option>;
                })}
              </select>
            </div>

            {/* 9. Subtipo de Riesgo */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Subtipo de Riesgo</label>
              <select
                name="subtipo_riesgo_id"
                value={formData.subtipo_riesgo_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
              >
                <option value="">Selecciona un Subtipo de Riesgo</option>
                {catalogos.subtipoRiesgo.map((item, idx) => {
                  const idSubRiesgo = item.Id_SubtipoRiesgo ?? item.id_subtipo_riesgo ?? item.id;
                  const desc = item.Descripcion ?? item.descripcion ?? item.nombre;
                  return <option key={idSubRiesgo ?? idx} value={idSubRiesgo}>{desc}</option>;
                })}
              </select>
            </div>

            {/* 10. Aduana */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Aduana</label>
              <select
                name="aduana_id"
                value={formData.aduana_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
              >
                <option value="">Selecciona una Aduana</option>
                {catalogos.aduanas
                  .filter((item) => {
                    const statBaja = item.Stat_Baja ?? item.stat_baja;
                    return statBaja === undefined || statBaja === null || String(statBaja).toLowerCase() === 'false';
                  })
                  .map((item, idx) => {
                    const idAduana = item.Id_Aduana ?? item.id_aduana ?? item.id;
                    const descripcion = item.Descripcion ?? item.descripcion ?? item.nombre;
                    return (
                      <option key={idAduana ?? idx} value={idAduana}>
                        {idAduana !== undefined && idAduana !== null ? `${idAduana} - ${descripcion}` : descripcion}
                      </option>
                    );
                  })}
              </select>
            </div>

            {/* 11. Punto Táctico */}
            {tienePuntosTacticos && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Punto Táctico</label>
                <select
                  name="punto_tactico_id"
                  value={formData.punto_tactico_id}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
                >
                  <option value="">Selecciona un Punto Táctico</option>
                  {catalogos.puntosTacticos.map((item, idx) => {
                    const idPunto = item.id_puntotactico ?? item.Id_PuntoTactico ?? item.id;
                    const descripcion = item.descripcion ?? item.Descripcion ?? item.nombre;
                    return (
                      <option key={idPunto ?? idx} value={idPunto}>
                        {descripcion}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {/* 12. Tipo de Tráfico */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Tipo de Tráfico</label>
              <select
                name="tipo_trafico_id"
                value={formData.tipo_trafico_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-[#691C32] transition cursor-pointer"
              >
                <option value="">Selecciona un Tipo de Tráfico</option>
                {catalogos.tipoTrafico.map((item, idx) => {
                  const idTrafico = item.Id_TipoTrafico ?? item.id_tipotrafico ?? item.id;
                  const desc = item.Descripcion ?? item.descripcion ?? item.nombre;
                  return <option key={idTrafico ?? idx} value={idTrafico}>{desc}</option>;
                })}
              </select>
            </div>

          </div>

          {/* EDITOR DE TEXTO ENRIQUECIDO AISLADO */}
          {/*<EditorDescripcion ref={editorRef} />*/}

          {/* PIE DEL MODAL */}
          <div className="pt-4 border-t border-gray-200/80 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#691C32] hover:bg-[#521527] text-white font-bold text-xs px-6 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 shadow-md"
            >
              <Save size={15} />
              <span>{submitting ? 'Guardando...' : 'Guardar Alerta'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default Atl_nueva_alerta;