/**
 * Manejo de autenticación de la aplicación
 */

const Auth = (() => {
    let autenticado = false;

    /**
     * Verifica si el usuario está autenticado
     */
    function estaAutenticado() {
        return autenticado;
    }

    /**
     * Marca al usuario como autenticado
     */
    function setAutenticado(valor) {
        autenticado = valor;
    }

    /**
     * Cierra la sesión
     */
    function cerrarSesion() {
        autenticado = false;
        if (typeof Router !== 'undefined') {
            Router.ir('login');
        }
    }

    return {
        estaAutenticado,
        setAutenticado,
        cerrarSesion
    };
})();