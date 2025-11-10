/**
 * Componente de la barra de navegación
 */

const NavbarComponent = (() => {
    const badgeAlertas = document.getElementById('badge-alertas');
    const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');

    /**
     * Inicializa el navbar
     */
    function init() {
        // Event listener para cerrar sesión
        btnCerrarSesion.addEventListener('click', (e) => {
            e.preventDefault();
            ModalComponent.confirmar(
                '¿Está seguro que desea cerrar sesión?',
                () => {
                    Auth.cerrarSesion();
                }
            );
        });

        // Actualizar badge de alertas periódicamente
        actualizarBadgeAlertas();
        setInterval(actualizarBadgeAlertas, 60000); // Cada minuto
    }

    /**
     * Actualiza el badge de alertas
     */
    async function actualizarBadgeAlertas() {
        if (!Auth.estaAutenticado()) return;

        try {
            const response = await API.alertas.obtenerResumen();
            const total = response.datos.total_alertas;

            if (total > 0) {
                badgeAlertas.textContent = total;
                badgeAlertas.style.display = 'inline-block';
            } else {
                badgeAlertas.style.display = 'none';
            }
        } catch (error) {
            console.error('Error al actualizar badge de alertas:', error);
        }
    }

    return {
        init,
        actualizarBadgeAlertas
    };
})();