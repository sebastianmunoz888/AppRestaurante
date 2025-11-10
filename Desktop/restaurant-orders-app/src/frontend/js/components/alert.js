/**
 * Componente para mostrar notificaciones toast
 */

const AlertComponent = (() => {
    const container = document.getElementById('toast-container');
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };

    const titles = {
        success: 'Éxito',
        error: 'Error',
        warning: 'Advertencia',
        info: 'Información'
    };

    /**
     * Muestra un toast
     */
    function mostrar(mensaje, tipo = 'info', duracion = 3000) {
        const id = Date.now();
        const toast = document.createElement('div');
        toast.className = `toast ${tipo}`;
        toast.id = `toast-${id}`;
        
        toast.innerHTML = `
            <div class="toast-icon">${icons[tipo]}</div>
            <div class="toast-content">
                <div class="toast-title">${titles[tipo]}</div>
                <div class="toast-message">${mensaje}</div>
            </div>
        `;

        container.appendChild(toast);

        // Auto-remover después de la duración
        setTimeout(() => {
            ocultar(id);
        }, duracion);
    }

    /**
     * Oculta un toast
     */
    function ocultar(id) {
        const toast = document.getElementById(`toast-${id}`);
        if (toast) {
            toast.classList.add('hiding');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }
    }

    /**
     * Métodos de conveniencia
     */
    function exito(mensaje, duracion) {
        mostrar(mensaje, 'success', duracion);
    }

    function error(mensaje, duracion) {
        mostrar(mensaje, 'error', duracion);
    }

    function advertencia(mensaje, duracion) {
        mostrar(mensaje, 'warning', duracion);
    }

    function info(mensaje, duracion) {
        mostrar(mensaje, 'info', duracion);
    }

    return {
        mostrar,
        exito,
        error,
        advertencia,
        info
    };
})();