/**
 * sendmoney.js
 * Funcionalidades para enviar dinero a contactos
 * Versión: 2.0 - Totalmente funcional
 */

// Lista de contactos (simulada)
let contactos = [
    { id: 1, nombre: "Juan Pérez", email: "juan.perez@email.com" },
    { id: 2, nombre: "María González", email: "maria.gonzalez@email.com" },
    { id: 3, nombre: "Carlos López", email: "carlos.lopez@email.com" },
    { id: 4, nombre: "Ana Martínez", email: "ana.martinez@email.com" },
    { id: 5, nombre: "Pedro Rodríguez", email: "pedro.rodriguez@email.com" }
];

// Variable para almacenar el contacto seleccionado
let contactoSeleccionado = null;

// Función para cargar lista de contactos
function cargarContactos() {
    const select = $('#contactSelect');
    select.empty();
    select.append('<option value="">Selecciona un contacto</option>');
    
    contactos.forEach(contacto => {
        select.append(`
            <option value="${contacto.id}" data-email="${contacto.email}">
                ${contacto.nombre} (${contacto.email})
            </option>
        `);
    });
    
    console.log('Contactos cargados:', contactos.length);
}

// Función para enviar dinero
function enviarDinero(monto, mensaje = '') {
    // Validar que haya un contacto seleccionado
    if (!contactoSeleccionado) {
        mostrarAlerta('Por favor selecciona un contacto', 'warning');
        return false;
    }
    
    // Validar monto
    const validacion = validarMonto(monto);
    if (!validacion.valido) {
        mostrarAlerta(validacion.mensaje, 'danger');
        return false;
    }
    
    // Obtener saldo actual
    const saldoActual = obtenerSaldo();
    
    // Verificar saldo suficiente
    if (validacion.monto > saldoActual) {
        mostrarAlerta(
            `Saldo insuficiente. Tu saldo actual es ${formatearMoneda(saldoActual)}`,
            'danger'
        );
        return false;
    }
    
    // Calcular nuevo saldo
    const nuevoSaldo = saldoActual - validacion.monto;
    
    // Actualizar saldo
    actualizarSaldo(nuevoSaldo);
    
    // Guardar transacción
    const descripcion = mensaje || `Transferencia a ${contactoSeleccionado.nombre}`;
    guardarTransaccion('transfer', validacion.monto, contactoSeleccionado.nombre, descripcion);
    
    // Mostrar mensaje de éxito
    mostrarAlerta(
        `¡Transferencia exitosa! Se enviaron ${formatearMoneda(validacion.monto)} a ${contactoSeleccionado.nombre}.`,
        'success'
    );
    
    // Limpiar formulario y selección
    $('#sendMoneyForm')[0].reset();
    $('#contactSearch').val('');
    $('#selectedContactCard').hide();
    contactoSeleccionado = null;
    
    // Redirigir después de 3 segundos
    setTimeout(() => {
        window.location.href = 'menu.html';
    }, 3000);
    
    return true;
}

// Función para filtrar contactos (autocompletado)
function filtrarContactos(texto) {
    if (!texto || texto.length < 2) {
        $('#contactSuggestions').hide().empty();
        return;
    }
    
    const textoLower = texto.toLowerCase();
    const resultados = contactos.filter(contacto => 
        contacto.nombre.toLowerCase().includes(textoLower) ||
        contacto.email.toLowerCase().includes(textoLower)
    );
    
    if (resultados.length === 0) {
        $('#contactSuggestions').hide();
        return;
    }
    
    // Mostrar sugerencias
    $('#contactSuggestions').empty().show();
    
    resultados.forEach(contacto => {
        const item = $(`
            <a href="#" class="list-group-item list-group-item-action contact-suggestion" 
               data-id="${contacto.id}">
                <strong>${contacto.nombre}</strong><br>
                <small class="text-muted">${contacto.email}</small>
            </a>
        `);
        
        $('#contactSuggestions').append(item);
    });
}

// Función para seleccionar contacto
function seleccionarContacto(contacto) {
    contactoSeleccionado = contacto;
    
    // Actualizar tarjeta de contacto seleccionado
    $('#selectedContactName').text(contacto.nombre);
    $('#selectedContactEmail').text(contacto.email);
    $('#selectedContactCard').slideDown();
    
    // Actualizar campo de búsqueda
    $('#contactSearch').val(contacto.nombre);
    
    // Ocultar sugerencias
    $('#contactSuggestions').hide();
    
    console.log('Contacto seleccionado:', contacto);
}

// Función para actualizar saldo disponible
function actualizarSaldoDisponible() {
    const saldo = obtenerSaldo();
    $('#availableBalance').text(formatearMoneda(saldo));
}

// Event listeners
$(document).ready(function() {
    // Validar sesión
    validarSesion();
    
    // Cargar contactos
    cargarContactos();
    
    // Actualizar saldo
    actualizarSaldoDisponible();
    
    // Manejar envío del formulario
    $('#sendMoneyForm').on('submit', function(e) {
        e.preventDefault();
        
        const monto = $('#sendAmount').val();
        const mensaje = $('#message').val().trim();
        
        enviarDinero(monto, mensaje);
    });
    
    // Búsqueda con autocompletado
    $('#contactSearch').on('input', function() {
        const texto = $(this).val().trim();
        filtrarContactos(texto);
    });
    
    // Seleccionar contacto desde sugerencias
    $(document).on('click', '.contact-suggestion', function(e) {
        e.preventDefault();
        const contactoId = parseInt($(this).data('id'));
        const contacto = contactos.find(c => c.id === contactoId);
        
        if (contacto) {
            seleccionarContacto(contacto);
            // También actualizar el select
            $('#contactSelect').val(contacto.id);
        }
    });
    
    // Seleccionar contacto desde el dropdown
    $('#contactSelect').on('change', function() {
        const contactoId = parseInt($(this).val());
        
        if (contactoId) {
            const contacto = contactos.find(c => c.id === contactoId);
            if (contacto) {
                seleccionarContacto(contacto);
            }
        } else {
            contactoSeleccionado = null;
            $('#selectedContactCard').slideUp();
        }
    });
    
    // Cerrar sugerencias al hacer clic fuera
    $(document).on('click', function(e) {
        if (!$(e.target).closest('#contactSearch, #contactSuggestions').length) {
            $('#contactSuggestions').hide();
        }
    });
    
    // Validación en tiempo real del monto
    $('#sendAmount').on('input', function() {
        const valor = parseFloat($(this).val());
        const saldo = obtenerSaldo();
        
        if (valor > saldo) {
            $(this).addClass('is-invalid');
            mostrarAlerta('El monto excede tu saldo disponible', 'warning');
        } else {
            $(this).removeClass('is-invalid');
            $('#alertContainer').html('');
        }
    });
    
    console.log('sendmoney.js cargado correctamente');
});