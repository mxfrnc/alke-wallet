/**
 * deposit.js
 * Funcionalidades para realizar depósitos
 * Versión: 2.0 - Totalmente funcional
 */

// Función para realizar un depósito
function realizarDeposito(monto, metodo, descripcion = '') {
    // Validar monto
    const validacion = validarMonto(monto);
    if (!validacion.valido) {
        mostrarAlerta(validacion.mensaje, 'danger');
        return false;
    }
    
    // Validar método de pago
    if (!metodo) {
        mostrarAlerta('Por favor selecciona un método de pago', 'warning');
        return false;
    }
    
    // Obtener saldo actual
    const saldoActual = obtenerSaldo();
    
    // Calcular nuevo saldo
    const nuevoSaldo = saldoActual + validacion.monto;
    
    // Actualizar saldo
    actualizarSaldo(nuevoSaldo);
    
    // Guardar transacción
    const desc = descripcion || `Depósito mediante ${metodo}`;
    guardarTransaccion('deposit', validacion.monto, null, desc);
    
    // Actualizar saldo en pantalla
    actualizarSaldoDeposito();
    
    // Mostrar mensaje de éxito
    mostrarAlerta(
        `¡Depósito exitoso! Se agregaron ${formatearMoneda(validacion.monto)} a tu cuenta.`,
        'success'
    );
    
    // Limpiar formulario
    $('#depositForm')[0].reset();
    
    // Opcional: redirigir después de 3 segundos
    setTimeout(() => {
        window.location.href = 'menu.html';
    }, 3000);
    
    return true;
}

// Función para actualizar el saldo mostrado
function actualizarSaldoDeposito() {
    const saldo = obtenerSaldo();
    $('#currentBalance').text(formatearMoneda(saldo));
}

// Event listeners
$(document).ready(function() {
    // Validar sesión
    validarSesion();
    
    // Actualizar saldo al cargar la página
    actualizarSaldoDeposito();
    
    // Manejar envío del formulario
    $('#depositForm').on('submit', function(e) {
        e.preventDefault();
        
        const monto = $('#amount').val();
        const metodo = $('#paymentMethod').val();
        const descripcion = $('#description').val().trim();
        
        realizarDeposito(monto, metodo, descripcion);
    });
    
    // Manejar botones de montos rápidos
    $('.quick-amount').on('click', function(e) {
        e.preventDefault();
        const monto = $(this).data('amount');
        $('#amount').val(monto);
        
        // Hacer scroll al formulario
        $('html, body').animate({
            scrollTop: $('#amount').offset().top - 100
        }, 500);
    });
    
    // Validación en tiempo real del monto
    $('#amount').on('input', function() {
        const valor = $(this).val();
        if (valor && parseFloat(valor) <= 0) {
            $(this).addClass('is-invalid');
        } else {
            $(this).removeClass('is-invalid');
        }
    });
    
    console.log('deposit.js cargado correctamente');
});