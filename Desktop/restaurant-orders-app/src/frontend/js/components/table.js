/**
 * Componentes helpers para renderizar tablas
 */

const TableComponent = (() => {
    /**
     * Formatea un valor monetario
     */
    function formatearMoneda(valor) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(valor);
    }

    /**
     * Formatea una fecha
     */
    function formatearFecha(fecha) {
        if (!fecha) return '';
        const date = new Date(fecha);
        return date.toLocaleDateString('es-CO');
    }

    /**
     * Formatea fecha y hora
     */
    function formatearFechaHora(fechaHora) {
        if (!fechaHora) return '';
        const date = new Date(fechaHora);
        return date.toLocaleString('es-CO', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Renderiza un badge de estado de pago
     */
    function renderEstadoPago(estado) {
        const clases = {
            'Pagado': 'estado-pagado',
            'Pendiente': 'estado-pendiente',
            'Vencido': 'estado-vencido'
        };
        return `<span class="estado-badge ${clases[estado] || ''}">${estado}</span>`;
    }

    /**
     * Renderiza tipo de pago
     */
    function renderTipoPago(tipo) {
        const clase = tipo === 'Contado' ? 'tipo-contado' : 'tipo-credito';
        return `<span class="${clase}">${tipo}</span>`;
    }

    /**
     * Renderiza estado vacío de tabla
     */
    function renderEstadoVacio(mensaje = 'No hay datos para mostrar') {
        return `
            <div class="table-empty">
                <div class="table-empty-icon">📭</div>
                <div class="table-empty-text">${mensaje}</div>
            </div>
        `;
    }

    /**
     * Renderiza loading
     */
    function renderLoading() {
        return `
            <div class="loading-container">
                <div class="spinner"></div>
            </div>
        `;
    }

    return {
        formatearMoneda,
        formatearFecha,
        formatearFechaHora,
        renderEstadoPago,
        renderTipoPago,
        renderEstadoVacio,
        renderLoading
    };
})();