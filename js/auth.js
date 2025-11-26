/**
 * auth.js
 * Manejo de autenticación de usuarios
 * Versión: 2.0 - Totalmente funcional
 */

// Función para iniciar sesión
function iniciarSesion(email, password) {
    // Validar campos vacíos
    if (!email || !password) {
        mostrarAlerta('Por favor completa todos los campos', 'warning');
        return false;
    }
    
    // Validar credenciales (demo)
    if (email === CONFIG.USUARIO_DEMO.email && password === CONFIG.USUARIO_DEMO.password) {
        // Guardar sesión
        const usuario = {
            email: CONFIG.USUARIO_DEMO.email,
            nombre: CONFIG.USUARIO_DEMO.nombre,
            fechaLogin: new Date().toISOString()
        };
        
        localStorage.setItem('usuarioActual', JSON.stringify(usuario));
        localStorage.setItem('sesionActiva', 'true');
        
        mostrarAlerta('¡Inicio de sesión exitoso! Redirigiendo...', 'success');
        
        // Redirigir después de 1 segundo
        setTimeout(() => {
            window.location.href = 'menu.html';
        }, 1000);
        
        return true;
    } else {
        mostrarAlerta('Credenciales incorrectas. Intenta de nuevo.', 'danger');
        return false;
    }
}

// Función para cerrar sesión
function cerrarSesion() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        localStorage.removeItem('usuarioActual');
        localStorage.removeItem('sesionActiva');
        
        mostrarAlerta('Sesión cerrada correctamente', 'success');
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

// Función para validar si el usuario está autenticado
function validarSesion() {
    const sesionActiva = localStorage.getItem('sesionActiva');
    
    if (sesionActiva !== 'true') {
        // Si no hay sesión y no está en login, redirigir
        if (!window.location.pathname.includes('login.html') && 
            !window.location.pathname.includes('index.html')) {
            alert('Debes iniciar sesión para acceder a esta página');
            window.location.href = 'login.html';
        }
        return false;
    }
    
    return true;
}

// Función para obtener nombre del usuario
function obtenerNombreUsuario() {
    const usuario = obtenerUsuarioActual();
    return usuario ? usuario.nombre : 'Usuario';
}

// Event listeners específicos para login.html
$(document).ready(function() {
    // Si estamos en login.html
    if (window.location.pathname.includes('login.html')) {
        // Verificar si ya hay sesión activa
        if (localStorage.getItem('sesionActiva') === 'true') {
            window.location.href = 'menu.html';
            return;
        }
        
        // Manejar envío del formulario
        $('#loginForm').on('submit', function(e) {
            e.preventDefault();
            
            const email = $('#email').val().trim();
            const password = $('#password').val();
            
            iniciarSesion(email, password);
        });
    }
    
    // Si estamos en menu.html, actualizar nombre de usuario
    if (window.location.pathname.includes('menu.html')) {
        const nombreUsuario = obtenerNombreUsuario();
        $('#userName').text(nombreUsuario);
    }
    
    // Botón cerrar sesión (en cualquier página)
    $('#btnCerrarSesion').on('click', function(e) {
        e.preventDefault();
        cerrarSesion();
    });
    
    console.log('auth.js cargado correctamente');
});