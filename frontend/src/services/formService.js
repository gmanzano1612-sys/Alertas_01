// src/services/formService.js
const API_BASE_URL = 'http://10.211.2.77:8080/api';
const CONEXION_DEFAULT = 'Producción Postgres';

export const formService = {
    async _fetchJson(url) {
        try {
            const res = await fetch(url);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || `Error: ${res.statusText}`);
            return data;
        } catch (error) {
            console.error(`[formService Error] URL: ${url}`, error);
            throw error;
        }
    },

    async getCatalogo(nombreTabla, limit = 100) {
    const url = `${API_BASE_URL}/datos/${encodeURIComponent(CONEXION_DEFAULT)}/${encodeURIComponent(nombreTabla)}?page=1&limit=${limit}`;
    const data = await this._fetchJson(url);

        if (data.status === "success" && data.filas?.length > 0) {
            if (data.columnas) {
                const cols = data.columnas;
                return data.filas.map(fila => {
                    const obj = {};
                    cols.forEach((col, idx) => { obj[col] = fila[idx]; });
                    return obj;
                });
            }
            return data.filas;
        }
        return [];
    },

    /**
     * Busca registros en una tabla filtrando por una columna específica
     */
    async buscarPorColumna(nombreTabla, columna, valor, limit = 50) {
    const url = `${API_BASE_URL}/buscar/${encodeURIComponent(CONEXION_DEFAULT)}/${encodeURIComponent(nombreTabla)}?columna=${encodeURIComponent(columna)}&valor=${encodeURIComponent(String(valor).trim())}&limit=${limit}`;
    const data = await this._fetchJson(url);

        if (data.status === "success" && data.filas?.length > 0) {
            if (data.columnas) {
                const cols = data.columnas;
                return data.filas.map(fila => {
                    const obj = {};
                    cols.forEach((col, idx) => { obj[col] = fila[idx]; });
                    return obj;
                });
            }
            return data.filas;
        }
        return [];
    },

    async guardarAlerta(formData) {
        const url = `${API_BASE_URL}/guardar-alerta/`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        return await res.json();
    }
};