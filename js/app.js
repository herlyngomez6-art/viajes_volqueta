// 1. Inicializar bases de datos en localStorage si no existen
let baseViajes = JSON.parse(localStorage.getItem('viajes')) || [];
let baseGastos = JSON.parse(localStorage.getItem('gastos')) || [];

// 2. Capturar formularios
const formViaje = document.getElementById('form-viaje');
const formGasto = document.getElementById('form-gasto');

// 3. Evento: Registrar Viaje
formViaje.addEventListener('submit', (e) => {
    e.preventDefault();

    const nuevoViaje = {
        id: Date.now(),
        fecha: new Date().toISOString().split('T')[0], // YYYY-MM-DD
        material: document.getElementById('material').value,
        ingresoBruto: parseFloat(document.getElementById('precio-bruto').value),
        gastoPaleros: parseFloat(document.getElementById('pago-paleros').value) || 0,
        gastoCombustible: parseFloat(document.getElementById('gasto-combustible').value) || 0
    };

    baseViajes.push(nuevoViaje);
    localStorage.setItem('viajes', JSON.stringify(baseViajes));
    
    formViaje.reset();
    calcularDashboard();
});

// 4. Evento: Registrar Gasto General (Arreglos)
formGasto.addEventListener('submit', (e) => {
    e.preventDefault();

    const nuevoGasto = {
        id: Date.now(),
        fecha: new Date().toISOString().split('T')[0],
        concepto: document.getElementById('concepto-gasto').value,
        valor: parseFloat(document.getElementById('valor-gasto').value)
    };

    baseGastos.push(nuevoGasto);
    localStorage.setItem('gastos', JSON.stringify(baseGastos));

    formGasto.reset();
    calcularDashboard();
});

// 5. Función de Cálculos Financieros
function calcularDashboard() {
    const fechaHoy = new Date().toISOString().split('T')[0];
    const mesActual = fechaHoy.substring(0, 7); // Extrae 'YYYY-MM'

    // --- FILTROS HOY ---
    const viajesHoy = baseViajes.filter(v => v.fecha === fechaHoy);
    const totalViajesHoy = viajesHoy.length;
    
    // Neto de hoy = Ingreso Bruto - Paleros - Combustible
    let netoHoy = viajesHoy.reduce((acc, v) => acc + (v.ingresoBruto - v.gastoPaleros - v.gastoCombustible), 0);
    // Restar arreglos mecánicos que ocurrieron hoy
    const gastosHoy = baseGastos.filter(g => g.fecha === fechaHoy).reduce((acc, g) => acc + g.valor, 0);
    netoHoy -= gastosHoy;

    // --- FILTROS MES ---
    const viajesMes = baseViajes.filter(v => v.fecha.startsWith(mesActual));
    const totalViajesMes = viajesMes.length;
    
    let netoMes = viajesMes.reduce((acc, v) => acc + (v.ingresoBruto - v.gastoPaleros - v.gastoCombustible), 0);
    const gastosMes = baseGastos.filter(g => g.fecha.startsWith(mesActual)).reduce((acc, g) => acc + g.valor, 0);
    netoMes -= gastosMes;

    // --- RENDERIZAR EN PANTALLA ---
    document.getElementById('viajes-dia').innerText = totalViajesHoy;
    document.getElementById('ganancia-dia').innerText = `$${netoHoy.toLocaleString()}`;

    document.getElementById('viajes-mes').innerText = totalViajesMes;
    document.getElementById('ganancia-mes').innerText = `$${netoMes.toLocaleString()}`;
}

// Ejecutar cálculos al cargar la página por primera vez
calcularDashboard();