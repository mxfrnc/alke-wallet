/**
 * main.js
 * Funciones globales y utilidades compartidas
 * Versión: 2.0 - Totalmente funcional
 */

// Configuración global
const CONFIG = {
    SALDO_INICIAL: 0,
    MONEDA: 'CLP',
    SIMBOLO_MONEDA: '$',
    USUARIO_DEMO: {
        email: 'demo@alkewallet.com',
        password: 'demo123',
        nombre: 'Usuario Demo'
    }
};

// Función para obtener saldo actual
function obtenerSaldo() {
    const saldo = localStorage.getItem('saldo');
    return saldo ? parseFloat(saldo) : CONFIG.SALDO_INICIAL;
}

// Función para actualizar saldo
function actualizarSaldo(nuevoSaldo) {
    localStorage.setItem('saldo', nuevoSaldo.toString());
    console.log('Saldo actualizado:', nuevoSaldo);
}

// Función para guardar transacción
function guardarTransaccion(tipo, monto, destinatario = null, descripcion = '') {
    const transaccion = {
        id: Date.now(),
        tipo: tipo, // 'deposit' o 'transfer'
        monto: parseFloat(monto),
        destinatario: destinatario,
        descripcion: descripcion,
        fecha: new Date().toISOString(),
        fechaFormateada: formatearFecha(new Date())
    };
    
    // Obtener transacciones existentes
    const transacciones = obtenerTransacciones();
    
    // Agregar nueva transacción al inicio
    transacciones.unshift(transaccion);
    
    // Guardar en localStorage
    localStorage.setItem('transacciones', JSON.stringify(transacciones));
    
    console.log('Transacción guardada:', transaccion);
    return transaccion;
}

// Función para obtener transacciones
function obtenerTransacciones() {
    const transacciones = localStorage.getItem('transacciones');
    return transacciones ? JSON.parse(transacciones) : [];
}

// Función para formatear números como moneda
function formatearMoneda(monto) {
    const numero = parseFloat(monto);
    return `${CONFIG.SIMBOLO_MONEDA}${numero.toLocaleString('es-CL', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
    })}`;
}

// Función para formatear fecha
function formatearFecha(fecha) {
    const date = new Date(fecha);
    const dia = String(date.getDate()).padStart(2, '0');
    const mes = String(date.getMonth() + 1).padStart(2, '0');
    const anio = date.getFullYear();
    const horas = String(date.getHours()).padStart(2, '0');
    const minutos = String(date.getMinutes()).padStart(2, '0');
    
    return `${dia}/${mes}/${anio} ${horas}:${minutos}`;
}

// Función para mostrar mensajes de alerta
function mostrarAlerta(mensaje, tipo = 'info', contenedor = '#alertContainer') {
    const iconos = {
        success: 'check-circle',
        danger: 'x-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    
    const icono = iconos[tipo] || iconos.info;
    
    const alerta = `
        <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
            <i class="bi bi-${icono}"></i> ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    $(contenedor).html(alerta);
    
    // Auto-cerrar después de 5 segundos
    setTimeout(() => {
        $(contenedor).find('.alert').fadeOut(() => {
            $(contenedor).html('');
        });
    }, 5000);
}

// Función para validar monto
function validarMonto(monto) {
    const numero = parseFloat(monto);
    
    if (isNaN(numero)) {
        return { valido: false, mensaje: 'El monto ingresado no es válido' };
    }
    
    if (numero <= 0) {
        return { valido: false, mensaje: 'El monto debe ser mayor a cero' };
    }
    
    return { valido: true, monto: numero };
}

// Función para inicializar la aplicación
function inicializarApp() {
    // Verificar si es la primera vez
    if (localStorage.getItem('appIniciada') === null) {
        localStorage.setItem('appIniciada', 'true');
        localStorage.setItem('saldo', CONFIG.SALDO_INICIAL.toString());
        localStorage.setItem('transacciones', JSON.stringify([]));
        console.log('Aplicación inicializada por primera vez');
    }
}

// Función para obtener usuario actual
function obtenerUsuarioActual() {
    const usuario = localStorage.getItem('usuarioActual');
    return usuario ? JSON.parse(usuario) : null;
}

// Función para limpiar datos (útil para desarrollo)
function limpiarDatos() {
    if (confirm('¿Estás seguro de que quieres eliminar todos los datos?')) {
        localStorage.clear();
        location.reload();
    }
}

// Ejecutar al cargar cualquier página
$(document).ready(function() {
    inicializarApp();
    console.log('main.js cargado correctamente');
    console.log('Saldo actual:', formatearMoneda(obtenerSaldo()));
    console.log('Total transacciones:', obtenerTransacciones().length);
});