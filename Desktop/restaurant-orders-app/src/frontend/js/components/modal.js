/**
 * Componente para mostrar modales
 */

const ModalComponent = (() => {
    const overlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const closeBtn = document.getElementById('modal-close');
    const cancelBtn = document.getElementById('modal-cancel');
    const confirmBtn = document.getElementById('modal-confirm');

    let onConfirmCallback = null;
    let onCancelCallback = null;

    /**
     * Inicializa los event listeners
     */
    function init() {
        closeBtn.addEventListener('click', cerrar);
        cancelBtn.addEventListener('click', handleCancel);
        confirmBtn.addEventListener('click', handleConfirm);
        
        // Cerrar al hacer click fuera del modal
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                cerrar();
            }
        });
    }

    /**
     * Muestra el modal
     */
    function mostrar(opciones = {}) {
        modalTitle.textContent = opciones.titulo || 'Modal';
        modalBody.innerHTML = opciones.contenido || '';
        
        // Configurar botones
        if (opciones.textoCancelar) {
            cancelBtn.textContent = opciones.textoCancelar;
            cancelBtn.style.display = 'inline-block';
        } else {
            cancelBtn.style.display = 'none';
        }
        
        if (opciones.textoConfirmar) {
            confirmBtn.textContent = opciones.textoConfirmar;
            confirmBtn.className = `btn ${opciones.tipoConfirmar || 'btn-primary'}`;
        }

        // Guardar callbacks
        onConfirmCallback = opciones.onConfirm || null;
        onCancelCallback = opciones.onCancel || null;

        overlay.style.display = 'flex';
    }

    /**
     * Cierra el modal
     */
    function cerrar() {
        overlay.style.display = 'none';
        onConfirmCallback = null;
        onCancelCallback = null;
    }

    /**
     * Maneja el botón de confirmar
     */
    function handleConfirm() {
        if (onConfirmCallback && typeof onConfirmCallback === 'function') {
            onConfirmCallback();
        }
        cerrar();
    }

    /**
     * Maneja el botón de cancelar
     */
    function handleCancel() {
        if (onCancelCallback && typeof onCancelCallback === 'function') {
            onCancelCallback();
        }
        cerrar();
    }

    /**
     * Modal de confirmación rápido
     */
    function confirmar(mensaje, onConfirm) {
        mostrar({
            titulo: 'Confirmación',
            contenido: `<p>${mensaje}</p>`,
            textoCancelar: 'Cancelar',
            textoConfirmar: 'Confirmar',
            onConfirm
        });
    }

    /**
     * Modal de confirmación de eliminación
     */
    function confirmarEliminacion(mensaje, onConfirm) {
        mostrar({
            titulo: 'Confirmar Eliminación',
            contenido: `
                <div class="alert alert-warning">
                    <div class="alert-icon">⚠</div>
                    <div class="alert-content">
                        <p>${mensaje}</p>
                        <p><strong>Esta acción no se puede deshacer.</strong></p>
                    </div>
                </div>
            `,
            textoCancelar: 'Cancelar',
            textoConfirmar: 'Eliminar',
            tipoConfirmar: 'btn-danger',
            onConfirm
        });
    }

    return {
        init,
        mostrar,
        cerrar,
        confirmar,
        confirmarEliminacion
    };
})();