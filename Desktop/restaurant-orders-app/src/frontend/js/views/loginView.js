/**
 * Vista de Login
 */

const LoginView = (() => {
    function render() {
        return `
            <div class="login-container">
                <div class="login-card">
                    <h1 class="login-title">🍽️ Sistema de Pedidos</h1>
                    
                    <form id="login-form" class="login-form">
                        <div class="form-group">
                            <label for="clave" class="form-label required">Clave de Acceso</label>
                            <input 
                                type="password" 
                                id="clave" 
                                class="form-input" 
                                placeholder="Ingrese su clave"
                                autocomplete="current-password"
                                required
                            >
                            <span id="error-clave" class="form-error" style="display: none;"></span>
                        </div>

                        <div class="form-actions form-actions-center">
                            <button type="submit" class="btn btn-primary" id="btn-login">
                                Ingresar
                            </button>
                        </div>
                    </form>

                    <div class="text-center mt-3" style="color: var(--text-secondary); font-size: 0.875rem;">
                        <p>Clave por defecto: 123456</p>
                    </div>
                </div>
            </div>
        `;
    }

    function afterRender() {
        const form = document.getElementById('login-form');
        const claveInput = document.getElementById('clave');
        const errorClave = document.getElementById('error-clave');
        const btnLogin = document.getElementById('btn-login');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const clave = claveInput.value.trim();

            if (!clave) {
                mostrarError('La clave es requerida');
                return;
            }

            // Deshabilitar botón
            btnLogin.disabled = true;
            btnLogin.textContent = 'Ingresando...';
            ocultarError();

            try {
                const response = await API.auth.login(clave);
                
                if (response.exito) {
                    Auth.setAutenticado(true);
                    AlertComponent.exito('Acceso concedido');
                    Router.ir('dashboard');
                } else {
                    mostrarError(response.mensaje || 'Clave incorrecta');
                }
            } catch (error) {
                mostrarError('Clave incorrecta. Intente nuevamente.');
            } finally {
                btnLogin.disabled = false;
                btnLogin.textContent = 'Ingresar';
            }
        });

        function mostrarError(mensaje) {
            errorClave.textContent = mensaje;
            errorClave.style.display = 'block';
            claveInput.classList.add('error');
        }

        function ocultarError() {
            errorClave.style.display = 'none';
            claveInput.classList.remove('error');
        }

        // Focus automático
        claveInput.focus();
    }

    return {
        render,
        afterRender
    };
})();