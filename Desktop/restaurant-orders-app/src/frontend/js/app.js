/**
 * Archivo principal de inicialización de la aplicación
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('Iniciando aplicación...');
    
    // Inicializar componentes
    ModalComponent.init();
    NavbarComponent.init();
    
    // Inicializar router
    Router.init();
    
    console.log('Aplicación inicializada correctamente');
});