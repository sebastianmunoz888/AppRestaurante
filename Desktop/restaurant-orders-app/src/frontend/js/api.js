/**
 * Cliente HTTP para comunicación con la API backend
 */

const API = (() => {
    const BASE_URL = window.electronAPI ? window.electronAPI.backendURL : 'http://localhost:3000';

    /**
     * Realiza una petición HTTP
     */
    async function request(endpoint, options = {}) {
        const url = `${BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.mensaje || 'Error en la petición');
            }
            
            return data;
        } catch (error) {
            console.error('Error en petición API:', error);
            throw error;
        }
    }

    /**
     * Petición GET
     */
    function get(endpoint) {
        return request(endpoint, { method: 'GET' });
    }

    /**
     * Petición POST
     */
    function post(endpoint, data) {
        return request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * Petición PUT
     */
    function put(endpoint, data) {
        return request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    /**
     * Petición DELETE
     */
    function del(endpoint) {
        return request(endpoint, { method: 'DELETE' });
    }

    // API pública
    return {
        // Auth
        auth: {
            login: (clave) => post('/api/auth/login', { clave }),
            cambiarClave: (claveActual, claveNueva) => post('/api/auth/cambiar-clave', { claveActual, claveNueva })
        },

        // Clientes
        clientes: {
            obtenerTodos: () => get('/api/clientes'),
            obtenerPorId: (id) => get(`/api/clientes/${id}`),
            buscar: (termino) => get(`/api/clientes/buscar?q=${encodeURIComponent(termino)}`),
            crear: (datos) => post('/api/clientes', datos),
            actualizar: (id, datos) => put(`/api/clientes/${id}`, datos),
            desactivar: (id) => del(`/api/clientes/${id}`),
            obtenerHistorial: (id) => get(`/api/clientes/${id}/historial`),
            obtenerEstadisticas: (id) => get(`/api/clientes/${id}/estadisticas`)
        },

        // Pedidos
        pedidos: {
            obtenerTodos: (filtros = {}) => {
                const params = new URLSearchParams();
                if (filtros.fecha) params.append('fecha', filtros.fecha);
                if (filtros.bodega) params.append('bodega', filtros.bodega);
                if (filtros.estado_pago) params.append('estado_pago', filtros.estado_pago);
                if (filtros.tipo_pago) params.append('tipo_pago', filtros.tipo_pago);
                return get(`/api/pedidos?${params.toString()}`);
            },
            obtenerPorId: (id) => get(`/api/pedidos/${id}`),
            crear: (datos) => post('/api/pedidos', datos),
            actualizar: (id, datos) => put(`/api/pedidos/${id}`, datos),
            eliminar: (id) => del(`/api/pedidos/${id}`),
            registrarPago: (id) => post(`/api/pedidos/${id}/registrar-pago`, {}),
            obtenerResumenDia: (fecha) => get(`/api/pedidos/resumen?fecha=${fecha}`)
        },

        // Alertas
        alertas: {
            obtenerResumen: () => get('/api/alertas/resumen'),
            obtenerVencimientosHoy: () => get('/api/alertas/hoy'),
            obtenerProximosVencimientos: () => get('/api/alertas/proximos'),
            obtenerVencidos: () => get('/api/alertas/vencidos')
        },

        // Reportes
        reportes: {
            generar: (fecha, bodega = null) => post('/api/reportes/generar', { fecha, bodega }),
            obtenerResumenDia: (fecha) => get(`/api/reportes/resumen-dia?fecha=${fecha}`),
            obtenerEstadisticasPorBodega: (fecha) => get(`/api/reportes/estadisticas-bodega?fecha=${fecha}`)
        }
    };
})();