/**
 * Enrutador simple para navegación entre vistas
 */

const Router = (() => {
    const vistas = {
        login: LoginView,
        dashboard: DashboardView,
        pedidos: PedidosView,
        'nuevo-pedido': PedidoFormView,
        'editar-pedido': PedidoFormView,
        clientes: ClientesView,
        'nuevo-cliente': ClienteFormView,
        'editar-cliente': ClienteFormView,
        alertas: AlertasView,
        reportes: ReportesView
    };

    const container = document.getElementById('app-container');
    const navbar = document.getElementById('navbar');

    /**
     * Navega a una vista
     */
    function ir(vista, params = {}) {
        // Verificar autenticación
        if (vista !== 'login' && !Auth.estaAutenticado()) {
            vista = 'login';
        }

        // Mostrar/ocultar navbar
        if (vista === 'login') {
            navbar.style.display = 'none';
        } else {
            navbar.style.display = 'flex';
        }

        // Renderizar vista
        const vistaObjeto = vistas[vista];
        if (vistaObjeto && typeof vistaObjeto.render === 'function') {
            container.innerHTML = vistaObjeto.render(params);
            
            // Llamar a afterRender si existe
            if (typeof vistaObjeto.afterRender === 'function') {
                setTimeout(() => vistaObjeto.afterRender(params), 0);
            }
        } else {
            container.innerHTML = '<h1>Vista no encontrada</h1>';
        }

        // Actualizar menú activo
        actualizarMenuActivo(vista);
    }

    /**
     * Actualiza el elemento activo del menú
     */
    function actualizarMenuActivo(vistaActual) {
        const menuItems = document.querySelectorAll('.navbar-menu a[data-view]');
        menuItems.forEach(item => {
            const vista = item.getAttribute('data-view');
            if (vista === vistaActual || 
                (vistaActual.includes('pedido') && vista === 'pedidos') ||
                (vistaActual.includes('cliente') && vista === 'clientes')) {
                item.style.color = 'var(--primary-color)';
                item.style.fontWeight = '700';
            } else {
                item.style.color = '';
                item.style.fontWeight = '';
            }
        });
    }

    /**
     * Inicializa el router
     */
    function init() {
        // Manejar clicks en el menú
        document.addEventListener('click', (e) => {
            const target = e.target.closest('[data-view]');
            if (target) {
                e.preventDefault();
                const vista = target.getAttribute('data-view');
                ir(vista);
            }
        });

        // Cargar vista inicial
        ir('login');
    }

    return {
        ir,
        init
    };
})();