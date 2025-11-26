/**
 * transactions.js
 * Visualización del historial de transacciones
 * Versión: 2.0 - Totalmente funcional
 */

// Variables globales para filtros
let filtroActual = {
    tipo: 'all',
    fechaDesde: null,
    fechaHasta: null
};

// Función para cargar transacciones
function cargarTransacciones() {
    const transacciones = obtenerTransacciones();
    
    if (transacciones.length === 0) {
        mostrarEstadoVacio();
        return;
    }
    
    // Aplicar filtros
    const transaccionesFiltradas = aplicarFiltros(transacciones);
    
    // Renderizar transacciones
    renderizarTransacciones(transaccionesFiltradas);
    
    // Actualizar estadísticas
    actualizarEstadisticas(transaccionesFiltradas);
}

// Función para aplicar filtros
function aplicarFiltros(transacciones) {
    return transacciones.filter(t => {
        // Filtro por tipo
        if (filtroActual.tipo !== 'all' && t.tipo !== filtroActual.tipo) {
            return false;
        }
        
        // Filtro por fecha desde
        if (filtroActual.fechaDesde) {
            const fechaTransaccion = new Date(t.fecha);
            const fechaDesde = new Date(filtroActual.fechaDesde);
            if (fechaTransaccion < fechaDesde) {
                return false;
            }
        }
        
        // Filtro por fecha hasta
        if (filtroActual.fechaHasta) {
            const fechaTransaccion = new Date(t.fecha);
            const fechaHasta = new Date(filtroActual.fechaHasta);
            fechaHasta.setHours(23, 59, 59); // Incluir todo el día
            if (fechaTransaccion > fechaHasta) {
                return false;
            }
        }
        
        return true;
    });
}

// Función para renderizar transacciones en la tabla
function renderizarTransacciones(transacciones) {
    const tbody = $('#transactionsBody');
    tbody.empty();
    
    if (transacciones.length === 0) {
        mostrarEstadoVacio();
        return;
    }
    
    $('#emptyState').hide();
    $('#transactionsTable').show();
    
    transacciones.forEach(transaccion => {
        const esDeposito = transaccion.tipo === 'deposit';
        const claseColor = esDeposito ? 'transaction-deposit' : 'transaction-negative';
        const icono = esDeposito ? 'arrow-down-circle' : 'arrow-up-circle';
        const signo = esDeposito ? '+' : '-';
        const tipoTexto = esDeposito ? 'Depósito' : 'Transferencia';
        
        const fila = `
            <tr>
                <td>
                    <small>${transaccion.fechaFormateada}</small>
                </td>
                <td>
                    <i class="bi bi-${icono} ${claseColor}"></i>
                    <strong>${tipoTexto}</strong>
                </td>
                <td>${transaccion.descripcion || '-'}</td>
                <td>${transaccion.destinatario || '-'}</td>
                <td class="text-end ${claseColor}">
                    <strong>${signo}${formatearMoneda(transaccion.monto)}</strong>
                </td>
            </tr>
        `;
        
        tbody.append(fila);
    });
}

// Función para mostrar estado vacío
function mostrarEstadoVacio() {
    $('#transactionsTable').hide();
    $('#emptyState').show();
}

// Función para actualizar estadísticas
function actualizarEstadisticas(transacciones) {
    let totalIngresos = 0;
    let totalEgresos = 0;
    
    transacciones.forEach(t => {
        if (t.tipo === 'deposit') {
            totalIngresos += t.monto;
        } else {
            totalEgresos += t.monto;
        }
    });
    
    $('#totalIncome').text(formatearMoneda(totalIngresos));
    $('#totalExpenses').text(formatearMoneda(totalEgresos));
    $('#totalTransactions').text(transacciones.length);
}

// Función para exportar transacciones (simulado)
function exportarTransacciones() {
    const transacciones = obtenerTransacciones();
    
    if (transacciones.length === 0) {
        mostrarAlerta('No hay transacciones para exportar', 'warning', 'body');
        return;
    }
    
    // Simular exportación
    let contenido = 'HISTORIAL DE TRANSACCIONES - ALKE WALLET\n\n';
    contenido += 'Fecha,Tipo,Descripción,Destinatario,Monto\n';
    
    transacciones.forEach(t => {
        const tipo = t.tipo === 'deposit' ? 'Depósito' : 'Transferencia';
        const signo = t.tipo === 'deposit' ? '+' : '-';
        contenido += `${t.fechaFormateada},"${tipo}","${t.descripcion || '-'}","${t.destinatario || '-'}","${signo}$${t.monto}"\n`;
    });
    
    // Crear blob y descargar
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `transacciones_${new Date().getTime()}.csv`;
    link.click();
    
    mostrarAlerta('Transacciones exportadas exitosamente', 'success', 'body');
}

// Función para resetear filtros
function resetearFiltros() {
    filtroActual = {
        tipo: 'all',
        fechaDesde: null,
        fechaHasta: null
    };
    
    $('#filterType').val('all');
    $('#filterDateFrom').val('');
    $('#filterDateTo').val('');
    
    cargarTransacciones();
}

// Event listeners
$(document).ready(function() {
    // Validar sesión
    validarSesion();
    
    // Cargar transacciones al iniciar
    cargarTransacciones();
    
    // Aplicar filtros
    $('#btnApplyFilters').on('click', function() {
        filtroActual.tipo = $('#filterType').val();
        filtroActual.fechaDesde = $('#filterDateFrom').val();
        filtroActual.fechaHasta = $('#filterDateTo').val();
        
        cargarTransacciones();
        
        mostrarAlerta('Filtros aplicados correctamente', 'info', 'body');
        
        // Auto-cerrar alerta
        setTimeout(() => {
            $('body .alert').fadeOut();
        }, 2000);
    });
    
    // Exportar transacciones
    $('#btnExport').on('click', function(e) {
        e.preventDefault();
        exportarTransacciones();
    });
    
    // Limpiar filtros cuando se cambia el select de tipo
    $('#filterType').on('change', function() {
        if ($(this).val() === 'all' && !$('#filterDateFrom').val() && !$('#filterDateTo').val()) {
            cargarTransacciones();
        }
    });
    
    console.log('transactions.js cargado correctamente');
});