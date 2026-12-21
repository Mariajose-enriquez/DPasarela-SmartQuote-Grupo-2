
const pantalla = document.getElementById("pantalla");
const inicio = pantalla.innerHTML;

// Recuperar cotizaciones guardadas
let cotizaciones = JSON.parse(
    localStorage.getItem("cotizaciones") || "[]"
);

function moneda(valor) {
    return Number(valor).toFixed(2);
}

// Navegación entre módulos
function mostrar(seccion) {
    document.getElementById("titulo").textContent = seccion;

    if (seccion === "Inicio") {
        pantalla.innerHTML = inicio;
        actualizarIndicadores();

    } else if (seccion === "Nueva cotización") {
        formularioCotizacion();

    } else if (seccion === "Cotizaciones") {
        listarCotizaciones();

    } else {
        pantalla.innerHTML = `
            <div class="bienvenida">
                <h2>${seccion}</h2>
                <p>Módulo en desarrollo.</p>
            </div>
        `;
    }
}

// Formulario de nueva cotización
function formularioCotizacion() {
    pantalla.innerHTML = `
        <form id="formCotizacion" class="formulario">

            <h2>Información del pedido</h2>
            <p>Ingrese los datos del pedido previamente registrado.</p>

            <div class="campos">

                <label>Código del pedido
                    <input id="pedido" type="text"
                    placeholder="PED-001" required>
                </label>

                <label>Nombre de la candidata
                    <input id="candidata" type="text"
                    placeholder="Nombre completo" required>
                </label>

                <label>Tipo de cliente financiador
                    <select id="tipoCliente" required>
                        <option value="">Seleccione</option>
                        <option>GAD parroquial</option>
                        <option>Patrocinador privado</option>
                        <option>Familiar</option>
                        <option>Candidata</option>
                    </select>
                </label>

                <label>Nombre del financiador
                    <input id="financiador" type="text"
                    placeholder="Ej. GAD de Tumbaco" required>
                </label>

                <label>Tipo de vestuario
                    <select id="vestuario" required>
                        <option value="">Seleccione</option>
                        <option>Vestido de gala</option>
                        <option>Traje típico</option>
                        <option>Vestuario completo</option>
                    </select>
                </label>

                <label>Fecha de entrega
                    <input id="fechaEntrega" type="date" required>
                </label>

                <label>Presupuesto referencial del cliente ($) — opcional
                    <input id="presupuesto" type="number"
                    min="0.01" step="0.01"
                    placeholder="Si el financiador lo informa">
                </label>

            </div>

            <label>Requerimientos del vestuario
                <textarea id="requerimientos" rows="3"
                placeholder="Color, estilo, materiales y detalles..."
                required></textarea>
            </label>

            <h2>Estimación técnica de costos</h2>
            <p>Información ingresada por el diseñador.</p>

            <div class="campos">

                <label>Telas y materiales ($)
                    <input id="materiales" type="number"
                    min="0" step="0.01" value="0" required>
                </label>

                <label>Bordado y decoración ($)
                    <input id="bordado" type="number"
                    min="0" step="0.01" value="0" required>
                </label>

                <label>Horas de trabajo
                    <input id="horas" type="number"
                    min="0" step="0.5" value="0" required>
                </label>

                <label>Costo por hora ($)
                    <input id="tarifa" type="number"
                    min="0" step="0.01" value="0" required>
                </label>

                <label>Otros costos ($)
                    <input id="otros" type="number"
                    min="0" step="0.01" value="0" required>
                </label>

                <label>Recargo sobre el costo (%)
                    <input id="recargo" type="number"
                    min="0" max="100" value="30" required>
                </label>

                <label>Anticipo requerido (%)
                    <input id="porcentajeAnticipo" type="number"
                    min="1" max="100" value="50" required>
                </label>

            </div>

            <div class="resumen">
                <h2>Resumen de la cotización</h2>

                <p>Costo total:
                    <strong id="costoTotal">$0.00</strong>
                </p>

                <p>Utilidad estimada:
                    <strong id="utilidad">$0.00</strong>
                </p>

                <p>Precio de venta:
                    <strong id="precioVenta">$0.00</strong>
                </p>

                <p>Anticipo requerido:
                    <strong id="anticipo">$0.00</strong>
                </p>

                <p>Saldo pendiente:
                    <strong id="saldo">$0.00</strong>
                </p>

                <div id="alertaPresupuesto"></div>
            </div>

            <button type="submit" class="btn-principal">
                Generar y guardar cotización
            </button>

        </form>
    `;

    document.getElementById("formCotizacion")
        .addEventListener("input", calcularCotizacion);

    document.getElementById("formCotizacion")
        .addEventListener("submit", guardarCotizacion);

    calcularCotizacion();
}

// Obtener un valor numérico
function numero(id) {
    return Number(document.getElementById(id).value);
}

// Automatización de cálculos
function calcularCotizacion() {
    const materiales = numero("materiales");
    const bordado = numero("bordado");
    const horas = numero("horas");
    const tarifa = numero("tarifa");
    const otros = numero("otros");
    const recargo = numero("recargo");
    const porcentaje = numero("porcentajeAnticipo");

    const campoPresupuesto =
        document.getElementById("presupuesto");

    const presupuesto = campoPresupuesto.value === ""
        ? null : numero("presupuesto");

    const redondear = n => Math.round(n * 100) / 100;

    const costo = redondear(
        materiales + bordado + horas * tarifa + otros
    );

    const precio = redondear(
        costo * (1 + recargo / 100)
    );

    const utilidad = redondear(precio - costo);
    const anticipo = redondear(precio * porcentaje / 100);
    const saldo = redondear(precio - anticipo);

    document.getElementById("costoTotal").textContent =
        "$" + moneda(costo);

    document.getElementById("utilidad").textContent =
        "$" + moneda(utilidad);

    document.getElementById("precioVenta").textContent =
        "$" + moneda(precio);

    document.getElementById("anticipo").textContent =
        "$" + moneda(anticipo);

    document.getElementById("saldo").textContent =
        "$" + moneda(saldo);

    const alerta =
        document.getElementById("alertaPresupuesto");

    if (!campoPresupuesto.validity.valid) {

        alerta.textContent =
            "Ingrese un presupuesto válido mayor que cero.";

        alerta.className = "alerta";

    } else if (presupuesto === null) {

        alerta.textContent =
            "El cliente no ha informado un presupuesto referencial.";

        alerta.className = "";

    } else if (precio > presupuesto) {

        alerta.textContent =
            "Advertencia: la cotización supera el presupuesto en $" +
            moneda(precio - presupuesto);

        alerta.className = "alerta";

    } else {

        alerta.textContent =
            "La cotización está dentro del presupuesto.";

        alerta.className = "correcto";
    }

    return { costo, utilidad, precio, anticipo, saldo };
}

// Validar y guardar la cotización
async function guardarCotizacion(evento) {
    evento.preventDefault();

    const calculo = calcularCotizacion();

    const camposTexto = [
        "pedido",
        "candidata",
        "financiador",
        "requerimientos"
    ];

    if (camposTexto.some(id =>
        !document.getElementById(id).value.trim()
    )) {
        alert("Complete todos los campos obligatorios.");
        return;
    }

    if (calculo.costo <= 0) {
        alert("El costo total debe ser mayor que cero.");
        return;
    }

    const fechaEntrega =
        document.getElementById("fechaEntrega").value;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (new Date(fechaEntrega + "T00:00:00") < hoy) {
        alert("La fecha de entrega no puede ser anterior a hoy.");
        return;
    }

    const pedido = document.getElementById("pedido")
        .value.trim().toUpperCase();

    if (cotizaciones.some(c => c.pedido === pedido)) {
        alert("Ya existe una cotización para este pedido.");
        return;
    }

    const codigo = "COT-" +
        String(cotizaciones.length + 1).padStart(3, "0");

    const nueva = {
        codigo: codigo,
        pedido: pedido,

        candidata: document.getElementById("candidata")
            .value.trim(),

        tipoCliente: document.getElementById("tipoCliente")
            .value,

        financiador: document.getElementById("financiador")
            .value.trim(),

        vestuario: document.getElementById("vestuario")
            .value,

        fechaEntrega: fechaEntrega,

        requerimientos: document.getElementById("requerimientos")
            .value,

        presupuesto: document.getElementById("presupuesto")
            .value === "" ? null : numero("presupuesto"),

        materiales: numero("materiales"),
        bordado: numero("bordado"),
        horas: numero("horas"),
        tarifa: numero("tarifa"),
        otros: numero("otros"),
        recargo: numero("recargo"),
        porcentajeAnticipo: numero("porcentajeAnticipo"),

        ...calculo,

        estado: "Pendiente de revisión",
        fechaRegistro: new Date().toISOString(),
        responsable: "Diseñador / Propietario",

        historial: [
            {
                accion: "Cotización generada",
                responsable: "Diseñador / Propietario",
                fecha: new Date().toISOString()
            }
        ]
    };

    try {
        const actualizadas = [...cotizaciones, nueva];

        await window.guardarNube(
            actualizadas.find(c =>
                c.codigo === codigo)
        );

        cotizaciones = actualizadas;

    } catch (error) {
        alert("No fue posible guardar la cotización.");
        return;
    }

    alert("Cotización " + codigo + " guardada correctamente.");

    mostrar("Cotizaciones");
}

// Mostrar registros sin interpretar texto como HTML
function listarCotizaciones() {
    pantalla.innerHTML = `
        <div class="formulario">
            <h2>Cotizaciones registradas</h2>
            <div id="listaCotizaciones"></div>
        </div>
    `;

    const lista =
        document.getElementById("listaCotizaciones");

    if (cotizaciones.length === 0) {
        lista.textContent =
            "No existen cotizaciones registradas.";
        return;
    }

    cotizaciones.forEach(c => {
        const tarjeta = document.createElement("article");

        tarjeta.className = "tarjeta-cotizacion";

        const datos = [
            c.codigo,
            "Pedido: " + c.pedido,
            "Candidata: " + c.candidata,
            "Financiador: " + c.financiador,
            "Vestuario: " + c.vestuario,
            "Precio: $" + moneda(c.precio),
            "Anticipo requerido: $" + moneda(c.anticipo),
            "Estado: " + c.estado
        ];

        datos.forEach((dato, i) => {
            const elemento = document.createElement(
                i === 0 ? "h3" : "p"
            );

            elemento.textContent = dato;
            tarjeta.appendChild(elemento);
        });

        lista.appendChild(tarjeta);
    });
}

// Actualizar los indicadores del inicio
function actualizarIndicadores() {
    const valores =
        pantalla.querySelectorAll(".indicadores h2");

    if (valores.length !== 4) return;

    valores[0].textContent = cotizaciones.length;

    valores[1].textContent = cotizaciones.filter(
        c => c.estado === "Pendiente de revisión"
    ).length;

    valores[2].textContent = cotizaciones.filter(
        c => c.estado === "Trato confirmado"
    ).length;

    valores[3].textContent = cotizaciones.filter(
        c => c.estado === "Pendiente de anticipo"
    ).length;
}

actualizarIndicadores();

console.log("D'Pasarela SmartQuote iniciado correctamente.");


// ==========================================
// MÓDULO AMPLIADO DE COTIZACIONES
// ==========================================

function textoSeguro(valor) {
    return String(valor ?? "").replace(
        /[&<>"']/g,
        caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]
    );
}

function listarCotizaciones() {

    pantalla.innerHTML = `
        <div class="formulario">

            <h2>Cotizaciones registradas</h2>

            <p>Consulta y gestiona las propuestas
            económicas generadas.</p>

            <div class="campos">

                <label>Buscar cotización
                    <input type="text"
                        id="buscarCotizacion"
                        placeholder="Código, pedido o cliente">
                </label>

                <label>Filtrar por estado
                    <select id="filtroEstado">
                        <option value="">Todos los estados</option>
                        <option>Pendiente de revisión</option>
                        <option>En renegociación</option>
                        <option>Pendiente de anticipo</option>
                        <option>Trato confirmado</option>
                        <option>Rechazada</option>
                    </select>
                </label>

            </div>

            <p id="cantidadResultados"></p>

            <div id="listaCotizaciones"></div>

        </div>
    `;

    document.getElementById("buscarCotizacion")
        .addEventListener("input", filtrarCotizaciones);

    document.getElementById("filtroEstado")
        .addEventListener("change", filtrarCotizaciones);

    filtrarCotizaciones();
}

// Buscar y filtrar registros

function filtrarCotizaciones() {

    const busqueda = document
        .getElementById("buscarCotizacion")
        .value.toLowerCase().trim();

    const estado = document
        .getElementById("filtroEstado").value;

    const lista = document
        .getElementById("listaCotizaciones");

    const resultados = cotizaciones.filter(c => {

        const texto = [
            c.codigo,
            c.pedido,
            c.candidata,
            c.financiador,
            c.vestuario
        ].join(" ").toLowerCase();

        return texto.includes(busqueda) &&
            (estado === "" || c.estado === estado);

    });

    document.getElementById("cantidadResultados")
        .textContent =
        "Cotizaciones encontradas: " + resultados.length;

    lista.innerHTML = "";

    if (resultados.length === 0) {

        lista.textContent =
            "No se encontraron cotizaciones.";

        return;
    }

    resultados.forEach(c => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "tarjeta-cotizacion";

        tarjeta.innerHTML = `
            <h3>${textoSeguro(c.codigo)}</h3>

            <p>Pedido: ${textoSeguro(c.pedido)}</p>

            <p>Candidata: ${textoSeguro(c.candidata)}</p>

            <p>Financiador: ${textoSeguro(c.financiador)}</p>

            <p>Vestuario: ${textoSeguro(c.vestuario)}</p>

            <p>Precio: $${moneda(c.precio)}</p>

            <p>Anticipo requerido: $${moneda(c.anticipo)}</p>

            <p>
                Estado:
                <strong>${textoSeguro(c.estado)}</strong>
            </p>

            <div class="acciones-cotizacion"></div>
        `;

        const acciones = tarjeta.querySelector(
            ".acciones-cotizacion"
        );

        const botones = [
            ["Ver detalles", () => verDetalle(c.codigo)],
            ["Generar documento", () => generarDocumento(c.codigo)],
            ["Ir a aprobaciones", () => mostrar("Aprobaciones")]
        ];

        botones.forEach(([nombre, accion]) => {

            const boton = document.createElement("button");

            boton.type = "button";
            boton.className = "btn-principal";
            boton.textContent = nombre;
            boton.addEventListener("click", accion);

            acciones.appendChild(boton);

        });

        lista.appendChild(tarjeta);

    });
}

// Consultar información completa

function verDetalle(codigo) {

    const c = cotizaciones.find(
        item => item.codigo === codigo
    );

    if (!c) {
        alert("No se encontró la cotización.");
        return;
    }

    const presupuesto = c.presupuesto == null
        ? "No informado"
        : "$" + moneda(c.presupuesto);

    pantalla.innerHTML = `
        <div class="formulario">

            <h2>Detalle de ${textoSeguro(c.codigo)}</h2>

            <h3>Información del pedido</h3>

            <p>Pedido: ${textoSeguro(c.pedido)}</p>
            <p>Candidata: ${textoSeguro(c.candidata)}</p>
            <p>Tipo de cliente: ${textoSeguro(c.tipoCliente)}</p>
            <p>Financiador: ${textoSeguro(c.financiador)}</p>
            <p>Vestuario: ${textoSeguro(c.vestuario)}</p>
            <p>Fecha de entrega: ${textoSeguro(c.fechaEntrega)}</p>
            <p>Presupuesto referencial: ${presupuesto}</p>

            <p>
                Requerimientos:
                ${textoSeguro(c.requerimientos)}
            </p>

            <h3>Estimación técnica de costos</h3>

            <p>Materiales: $${moneda(c.materiales)}</p>
            <p>Bordado: $${moneda(c.bordado)}</p>
            <p>Horas de trabajo: ${textoSeguro(c.horas)}</p>
            <p>Costo por hora: $${moneda(c.tarifa)}</p>
            <p>Otros costos: $${moneda(c.otros)}</p>
            <p>Recargo: ${textoSeguro(c.recargo)}%</p>

            <div class="resumen">

                <h2>Resumen económico</h2>

                <p>Costo total:
                    <strong>$${moneda(c.costo)}</strong>
                </p>

                <p>Utilidad estimada:
                    <strong>$${moneda(c.utilidad)}</strong>
                </p>

                <p>Precio de venta:
                    <strong>$${moneda(c.precio)}</strong>
                </p>

                <p>Anticipo requerido:
                    <strong>$${moneda(c.anticipo)}</strong>
                </p>

                <p>Saldo previsto después del anticipo:
                    <strong>$${moneda(c.saldo)}</strong>
                </p>

                <div id="detallePresupuesto"></div>

            </div>

            <h3>Información de control</h3>

            <p>Estado: ${textoSeguro(c.estado)}</p>

            <p>Responsable: ${textoSeguro(c.responsable)}</p>

            <p>Fecha de registro:
                ${textoSeguro(
                    new Date(c.fechaRegistro)
                    .toLocaleString("es-EC")
                )}
            </p>

            <button class="btn-principal"
                id="volverCotizaciones">
                Volver a cotizaciones
            </button>

        </div>
    `;

    const alerta = document.getElementById(
        "detallePresupuesto"
    );

    if (c.presupuesto == null) {

        alerta.textContent =
            "El cliente no informó un presupuesto.";

    } else if (c.precio > c.presupuesto) {

        alerta.className = "alerta";

        alerta.textContent =
            "Advertencia: supera el presupuesto en $" +
            moneda(c.precio - c.presupuesto);

    } else {

        alerta.className = "correcto";

        alerta.textContent =
            "La cotización está dentro del presupuesto.";

    }

    document.getElementById("volverCotizaciones")
        .addEventListener("click", listarCotizaciones);

    window.scrollTo(0, 0);
}

// Generación automática del documento comercial

function generarDocumento(codigo) {

    const c = cotizaciones.find(
        item => item.codigo === codigo
    );

    if (!c) {
        alert("No se encontró la cotización.");
        return;
    }

    const ventana = window.open("", "_blank");

    if (!ventana) {
        alert("Permite las ventanas emergentes del navegador.");
        return;
    }

    ventana.opener = null;

    ventana.document.write(`
        <!DOCTYPE html>
        <html lang="es">

        <head>

            <meta charset="UTF-8">

            <title>Cotización ${textoSeguro(c.codigo)}</title>

            <style>

                body {
                    font-family: Arial, sans-serif;
                    color: #17233d;
                    max-width: 760px;
                    margin: 40px auto;
                    padding: 25px;
                }

                header {
                    background: #17233d;
                    color: #dfc28a;
                    padding: 25px;
                    text-align: center;
                }

                h2 {
                    border-bottom: 2px solid #c4a46b;
                    padding-bottom: 10px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 25px 0;
                }

                td {
                    border-bottom: 1px solid #ddd;
                    padding: 14px;
                }

                td:last-child {
                    text-align: right;
                    font-weight: bold;
                }

                button {
                    background: #17233d;
                    color: #dfc28a;
                    padding: 12px 20px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                }

                footer {
                    margin-top: 35px;
                    font-size: 12px;
                    color: #666;
                }

                @media print {
                    button {
                        display: none;
                    }
                }

            </style>

        </head>

        <body>

            <header>
                <h1>D'PASARELA</h1>
                <p>SMARTQUOTE</p>
            </header>

            <h2>COTIZACIÓN COMERCIAL</h2>

            <p><strong>Código:</strong>
                ${textoSeguro(c.codigo)}
            </p>

            <p><strong>Pedido:</strong>
                ${textoSeguro(c.pedido)}
            </p>

            <p><strong>Fecha de registro:</strong>
                ${textoSeguro(
                    new Date(c.fechaRegistro)
                    .toLocaleDateString("es-EC")
                )}
            </p>

            <p><strong>Cliente financiador:</strong>
                ${textoSeguro(c.financiador)}
            </p>

            <p><strong>Candidata:</strong>
                ${textoSeguro(c.candidata)}
            </p>

            <p><strong>Tipo de vestuario:</strong>
                ${textoSeguro(c.vestuario)}
            </p>

            <p><strong>Fecha de entrega:</strong>
                ${textoSeguro(c.fechaEntrega)}
            </p>

            <h2>Descripción del vestuario</h2>

            <p>${textoSeguro(c.requerimientos)}</p>

            <h2>Propuesta económica</h2>

            <table>

                <tr>
                    <td>Precio total</td>
                    <td>$${moneda(c.precio)}</td>
                </tr>

                <tr>
                    <td>Anticipo requerido</td>
                    <td>$${moneda(c.anticipo)}</td>
                </tr>

                <tr>
                    <td>Saldo previsto después del anticipo</td>
                    <td>$${moneda(c.saldo)}</td>
                </tr>

            </table>

            <p><strong>Estado:</strong>
                ${textoSeguro(c.estado)}
            </p>

            <p>Propuesta económica sujeta a las condiciones
            comerciales acordadas entre las partes.</p>

            <p><strong>Elaborado por:</strong>
                Diseñador / Propietario
            </p>

            <footer>
                Documento generado automáticamente por
                D'Pasarela SmartQuote.
                Prototipo académico.
                No constituye una factura tributaria.
            </footer>

            <br>

            <button onclick="window.print()">
                Imprimir / Guardar como PDF
            </button>

        </body>

        </html>
    `);

    ventana.document.close();
}


// ==========================================
// MÓDULO DE APROBACIONES
// ==========================================

// Guardar cambios en el almacenamiento

async function actualizarRegistro(codigo, cambios, accion,
    responsable, observacion = "") {

    const registro = cotizaciones.find(
        c => c.codigo === codigo
    );

    if (!registro) {
        alert("No se encontró la cotización.");
        return false;
    }

    const fecha = new Date().toISOString();

    const actualizadas = cotizaciones.map(c => {

        if (c.codigo !== codigo) return c;

        return {
            ...c,
            ...cambios,

            historial: [
                ...(c.historial || []),
                {
                    accion: accion,
                    responsable: responsable,
                    fecha: fecha,
                    observacion: observacion,
                    estadoAnterior: c.estado,
                    estadoNuevo: cambios.estado || c.estado
                }
            ]
        };
    });

    try {

        await window.guardarNube(
            actualizadas.find(c =>
                c.codigo === codigo)
        );

        cotizaciones = actualizadas;

        return true;

    } catch (error) {

        alert("No fue posible guardar los cambios.");

        return false;
    }
}

// Ampliar la navegación existente

function mostrar(seccion) {

    document.getElementById("titulo").textContent =
        seccion;

    document.querySelector(".usuario").textContent =
        seccion === "Aprobaciones"
        ? "Cliente financiador"
        : "Diseñador / Propietario";

    if (seccion === "Inicio") {

        pantalla.innerHTML = inicio;
        actualizarIndicadores();

    } else if (seccion === "Nueva cotización") {

        formularioCotizacion();

    } else if (seccion === "Cotizaciones") {

        listarCotizaciones();

    } else if (seccion === "Aprobaciones") {

        moduloAprobaciones();

    } else {

        pantalla.innerHTML = `
            <div class="bienvenida">
                <h2>${textoSeguro(seccion)}</h2>
                <p>Módulo en desarrollo.</p>
            </div>
        `;
    }

    window.scrollTo(0, 0);
}

// Mostrar cotizaciones para revisión

function moduloAprobaciones() {

    pantalla.innerHTML = `
        <div class="formulario">

            <h2>Revisión de propuestas comerciales</h2>

            <p>El cliente financiador puede aceptar,
            rechazar o solicitar modificaciones.</p>

            <p class="nota-rol">
                Simulación académica del rol
                Cliente financiador.
            </p>

            <div id="listaAprobaciones"></div>

        </div>
    `;

    const lista = document.getElementById(
        "listaAprobaciones"
    );

    const pendientes = cotizaciones.filter(
        c => c.estado === "Pendiente de revisión"
    );

    if (pendientes.length === 0) {

        lista.textContent =
            "No existen cotizaciones pendientes de revisión.";

        return;
    }

    pendientes.forEach(c => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "tarjeta-cotizacion";

        tarjeta.innerHTML = `

            <h3>${textoSeguro(c.codigo)}</h3>

            <p>Pedido: ${textoSeguro(c.pedido)}</p>

            <p>Candidata: ${textoSeguro(c.candidata)}</p>

            <p>Cliente financiador:
                ${textoSeguro(c.financiador)}
            </p>

            <p>Vestuario: ${textoSeguro(c.vestuario)}</p>

            <p>Fecha de entrega:
                ${textoSeguro(c.fechaEntrega)}
            </p>

            <p>Requerimientos:
                ${textoSeguro(c.requerimientos)}
            </p>

            <div class="resumen">

                <p>Precio de venta:
                    <strong>$${moneda(c.precio)}</strong>
                </p>

                <p>Anticipo requerido:
                    <strong>$${moneda(c.anticipo)}</strong>
                </p>

                <p>Saldo previsto:
                    <strong>$${moneda(c.saldo)}</strong>
                </p>

            </div>

            <p>Estado:
                <strong>${textoSeguro(c.estado)}</strong>
            </p>

            <div class="acciones-cotizacion"></div>
        `;

        const acciones = tarjeta.querySelector(
            ".acciones-cotizacion"
        );

        const botones = [

            [
                "Ver documento",
                "btn-principal",
                () => generarDocumento(c.codigo)
            ],

            [
                "Aceptar",
                "btn-aceptar",
                () => formularioDecision(
                    c.codigo, "aceptar"
                )
            ],

            [
                "Solicitar modificaciones",
                "btn-renegociar",
                () => formularioDecision(
                    c.codigo, "modificar"
                )
            ],

            [
                "Rechazar",
                "btn-rechazar",
                () => formularioDecision(
                    c.codigo, "rechazar"
                )
            ]

        ];

        botones.forEach(([nombre, clase, accion]) => {

            const boton = document.createElement("button");

            boton.type = "button";
            boton.className = clase;
            boton.textContent = nombre;

            boton.addEventListener("click", accion);

            acciones.appendChild(boton);
        });

        lista.appendChild(tarjeta);
    });
}

// Registrar decisión del cliente

function formularioDecision(codigo, decision) {

    const c = cotizaciones.find(
        item => item.codigo === codigo
    );

    if (!c || c.estado !== "Pendiente de revisión") {

        alert("La cotización no está disponible para revisión.");

        moduloAprobaciones();

        return;
    }

    const titulos = {
        aceptar: "Aceptar cotización",
        modificar: "Solicitar modificaciones",
        rechazar: "Rechazar cotización"
    };

    pantalla.innerHTML = `

        <form id="formDecision" class="formulario">

            <h2>${titulos[decision]}</h2>

            <p>Cotización: ${textoSeguro(c.codigo)}</p>

            <p>Cliente financiador:
                ${textoSeguro(c.financiador)}
            </p>

            <p>Precio de venta:
                <strong>$${moneda(c.precio)}</strong>
            </p>

            <label>Observaciones o motivo

                <textarea
                    id="motivoDecision"
                    rows="4"
                    placeholder="Ingrese las observaciones..."
                    ${decision === "aceptar" ? "" : "required"}
                ></textarea>

            </label>

            <label class="confirmacion-decision">

                <input type="checkbox"
                    id="confirmarDecision" required>

                Confirmo la decisión sobre esta cotización.

            </label>

            <div class="acciones-cotizacion">

                <button type="submit"
                    class="btn-principal">

                    Registrar decisión

                </button>

                <button type="button"
                    class="btn-principal"
                    id="cancelarDecision">

                    Cancelar

                </button>

            </div>

        </form>
    `;

    document.getElementById("cancelarDecision")
        .addEventListener("click", moduloAprobaciones);

    document.getElementById("formDecision")
        .addEventListener("submit", evento => {

            evento.preventDefault();

            registrarDecision(codigo, decision);
        });

    window.scrollTo(0, 0);
}

async function registrarDecision(codigo, decision) {

    const c = cotizaciones.find(
        item => item.codigo === codigo
    );

    if (!c || c.estado !== "Pendiente de revisión") {

        alert("Esta cotización ya fue procesada.");

        moduloAprobaciones();

        return;
    }

    const motivo = document.getElementById(
        "motivoDecision"
    ).value.trim();

    const confirmado = document.getElementById(
        "confirmarDecision"
    ).checked;

    if (!confirmado) {

        alert("Debe confirmar su decisión.");

        return;
    }

    if (decision !== "aceptar" && !motivo) {

        alert("Debe ingresar el motivo de su decisión.");

        return;
    }

    const estados = {
        aceptar: "Pendiente de anticipo",
        modificar: "En renegociación",
        rechazar: "Rechazada"
    };

    const acciones = {
        aceptar: "Cotización aceptada",
        modificar: "Modificaciones solicitadas",
        rechazar: "Cotización rechazada"
    };

    if (!estados[decision]) return;

    const guardado = await actualizarRegistro(

        codigo,

        {
            estado: estados[decision],
            decisionCliente: decision,
            observacionesCliente: motivo,
            fechaDecision: new Date().toISOString()
        },

        acciones[decision],

        "Cliente financiador: " + c.financiador,

        motivo

    );

    if (guardado) {

        alert(
            acciones[decision] +
            " correctamente.\nNuevo estado: " +
            estados[decision]
        );

        mostrar("Cotizaciones");
    }
}


// ==========================================
// RENEGOCIACIÓN DE COTIZACIONES
// ==========================================

function renegociarCotizacion(codigo) {

    const c = cotizaciones.find(
        item => item.codigo === codigo
    );

    if (!c || c.estado !== "En renegociación") {

        alert("La cotización no está en renegociación.");

        return;
    }

    pantalla.innerHTML = `

        <form id="formRenegociacion" class="formulario">

            <h2>Renegociación de ${textoSeguro(c.codigo)}</h2>

            <p>Responsable: Diseñador / Propietario</p>

            <div class="alerta">

                Solicitud del cliente:

                ${textoSeguro(c.observacionesCliente)}

            </div>

            <p>Precio anterior:
                <strong>$${moneda(c.precio)}</strong>
            </p>

            <label>Requerimientos actualizados

                <textarea id="nuevoRequerimiento"
                    rows="4" required>${textoSeguro(c.requerimientos)}</textarea>

            </label>

            <h3>Actualización de costos</h3>

            <div class="campos">

                <label>Telas y materiales ($)

                    <input id="nuevoMaterial"
                        type="number" min="0"
                        step="0.01"
                        value="${Number(c.materiales)}"
                        required>

                </label>

                <label>Bordado y decoración ($)

                    <input id="nuevoBordado"
                        type="number" min="0"
                        step="0.01"
                        value="${Number(c.bordado)}"
                        required>

                </label>

                <label>Horas de trabajo

                    <input id="nuevasHoras"
                        type="number" min="0"
                        step="0.5"
                        value="${Number(c.horas)}"
                        required>

                </label>

                <label>Costo por hora ($)

                    <input id="nuevaTarifa"
                        type="number" min="0"
                        step="0.01"
                        value="${Number(c.tarifa)}"
                        required>

                </label>

                <label>Otros costos ($)

                    <input id="nuevosOtros"
                        type="number" min="0"
                        step="0.01"
                        value="${Number(c.otros)}"
                        required>

                </label>

                <label>Recargo sobre el costo (%)

                    <input id="nuevoRecargo"
                        type="number" min="0" max="100"
                        step="0.01"
                        value="${Number(c.recargo)}"
                        required>

                </label>

                <label>Anticipo requerido (%)

                    <input id="nuevoPorcentaje"
                        type="number" min="1" max="100"
                        step="0.01"
                        value="${Number(c.porcentajeAnticipo)}"
                        required>

                </label>

            </div>

            <div class="resumen">

                <h2>Nueva propuesta económica</h2>

                <p id="nuevoCostoTotal"></p>

                <p id="nuevaUtilidad"></p>

                <p id="nuevoPrecioVenta"></p>

                <p id="nuevoAnticipo"></p>

                <p id="nuevoSaldo"></p>

                <div id="nuevaAlerta"></div>

            </div>

            <label>Justificación de los cambios

                <textarea id="justificacionCambio"
                    rows="3" required></textarea>

            </label>

            <div class="acciones-cotizacion">

                <button type="submit" class="btn-principal">
                    Guardar nueva propuesta
                </button>

                <button type="button"
                    class="btn-principal"
                    id="cancelarRenegociacion">
                    Cancelar
                </button>

            </div>

        </form>
    `;

    function recalcular() {

        const materiales = numero("nuevoMaterial");
        const bordado = numero("nuevoBordado");
        const horas = numero("nuevasHoras");
        const tarifa = numero("nuevaTarifa");
        const otros = numero("nuevosOtros");
        const recargo = numero("nuevoRecargo");
        const porcentajeAnticipo =
            numero("nuevoPorcentaje");

        const redondear = n =>
            Math.round(n * 100) / 100;

        const costo = redondear(
            materiales + bordado + horas * tarifa + otros
        );

        const precio = redondear(
            costo * (1 + recargo / 100)
        );

        const utilidad = redondear(precio - costo);

        const anticipo = redondear(
            precio * porcentajeAnticipo / 100
        );

        const saldo = redondear(precio - anticipo);

        document.getElementById("nuevoCostoTotal")
            .textContent = "Costo total: $" + moneda(costo);

        document.getElementById("nuevaUtilidad")
            .textContent = "Utilidad: $" + moneda(utilidad);

        document.getElementById("nuevoPrecioVenta")
            .textContent = "Nuevo precio: $" + moneda(precio);

        document.getElementById("nuevoAnticipo")
            .textContent = "Anticipo: $" + moneda(anticipo);

        document.getElementById("nuevoSaldo")
            .textContent = "Saldo previsto: $" + moneda(saldo);

        const alerta = document.getElementById(
            "nuevaAlerta"
        );

        if (c.presupuesto == null) {

            alerta.className = "";

            alerta.textContent =
                "No existe presupuesto referencial.";

        } else if (precio > c.presupuesto) {

            alerta.className = "alerta";

            alerta.textContent =
                "La nueva propuesta supera el presupuesto en $" +
                moneda(precio - c.presupuesto);

        } else {

            alerta.className = "correcto";

            alerta.textContent =
                "La nueva propuesta está dentro del presupuesto.";
        }

        return {
            materiales, bordado, horas, tarifa,
            otros, recargo, porcentajeAnticipo,
            costo, precio, utilidad, anticipo, saldo
        };
    }

    const formulario = document.getElementById(
        "formRenegociacion"
    );

    formulario.addEventListener("input", recalcular);

    document.getElementById("cancelarRenegociacion")
        .addEventListener("click", listarCotizaciones);

formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const calculo = recalcular();

        const requerimientos = document.getElementById(
            "nuevoRequerimiento"
        ).value.trim();

        const justificacion = document.getElementById(
            "justificacionCambio"
        ).value.trim();

        if (!requerimientos || !justificacion ||
            calculo.costo <= 0) {

            alert("Complete los datos y verifique los costos.");

            return;
        }

        const actual = cotizaciones.find(
            item => item.codigo === codigo
        );

        if (!actual ||
            actual.estado !== "En renegociación") {

            alert("La cotización ya no está en renegociación.");

            return;
        }

        const versionAnterior = {
            version: actual.version || 1,
            fecha: new Date().toISOString(),
            requerimientos: actual.requerimientos,
            materiales: actual.materiales,
            bordado: actual.bordado,
            horas: actual.horas,
            tarifa: actual.tarifa,
            otros: actual.otros,
            recargo: actual.recargo,
            porcentajeAnticipo: actual.porcentajeAnticipo,
            costo: actual.costo,
            utilidad: actual.utilidad,
            precio: actual.precio,
            anticipo: actual.anticipo,
            saldo: actual.saldo,
            observacionesCliente:
                actual.observacionesCliente
        };

        const guardado = await actualizarRegistro(

            codigo,

            {
                ...calculo,
                requerimientos: requerimientos,
                estado: "Pendiente de revisión",
                version: (actual.version || 1) + 1,
                decisionCliente: null,
                fechaDecision: null,
                observacionesCliente: "",
                versiones: [
                    ...(actual.versiones || []),
                    versionAnterior
                ]
            },

            "Cotización modificada y enviada a nueva revisión",

            "Diseñador / Propietario",

            justificacion +
            " | Precio anterior: $" +
            moneda(actual.precio) +
            " | Nuevo precio: $" +
            moneda(calculo.precio)

        );

        if (guardado) {

            alert("Nueva propuesta guardada correctamente.");

            mostrar("Cotizaciones");
        }
    });

    recalcular();

    window.scrollTo(0, 0);
}

// Incorporar botón de renegociación al listado

const filtrarCotizacionesOriginal = filtrarCotizaciones;

filtrarCotizaciones = function () {

    filtrarCotizacionesOriginal();

    document.querySelectorAll(".tarjeta-cotizacion")
        .forEach(tarjeta => {

            const encabezado = tarjeta.querySelector("h3");

            if (!encabezado) return;

            const c = cotizaciones.find(
                item => item.codigo === encabezado.textContent
            );

            if (!c) return;

            const acciones = tarjeta.querySelector(
                ".acciones-cotizacion"
            );

            if (!acciones) return;

            if (c.estado === "En renegociación") {

                const boton = document.createElement("button");

                boton.type = "button";
                boton.className = "btn-renegociar";
                boton.textContent = "Modificar cotización";

                boton.addEventListener("click", () =>
                    renegociarCotizacion(c.codigo)
                );

                acciones.appendChild(boton);
            }

            if (c.version) {

                encabezado.textContent =
                    c.codigo + " | Versión " + c.version;
            }
        });
};


// ==========================================
// MÓDULO DE ANTICIPOS
// ==========================================

// Incorporar Anticipos a la navegación

const mostrarAntesAnticipos = mostrar;

mostrar = function (seccion) {

    if (seccion === "Anticipos") {

        document.getElementById("titulo").textContent =
            "Anticipos";

        document.querySelector(".usuario").textContent =
            "Diseñador / Propietario";

        moduloAnticipos();

        window.scrollTo(0, 0);

    } else {

        mostrarAntesAnticipos(seccion);
    }
};

// Visualizar anticipos pendientes y registrados

function moduloAnticipos() {

    pantalla.innerHTML = `
        <div class="formulario">

            <h2>Registro y validación de anticipos</h2>

            <p>Gestione los pagos correspondientes
            a las cotizaciones aceptadas.</p>

            <div class="nota-rol">
                Responsable: Diseñador / Propietario
            </div>

            <h3>Anticipos pendientes</h3>

            <div id="listaAnticipos"></div>

            <h3 class="titulo-anticipos">
                Anticipos registrados
            </h3>

            <div id="listaPagados"></div>

        </div>
    `;

    const pendientes = cotizaciones.filter(
        c => c.estado === "Pendiente de anticipo"
    );

    const pagados = cotizaciones.filter(
        c => c.pagoAnticipo
    );

    const lista = document.getElementById(
        "listaAnticipos"
    );

    const listaPagados = document.getElementById(
        "listaPagados"
    );

    if (pendientes.length === 0) {

        lista.textContent =
            "No existen anticipos pendientes.";
    }

    if (pagados.length === 0) {

        listaPagados.textContent =
            "No existen anticipos registrados.";
    }

    pendientes.forEach(c => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "tarjeta-cotizacion";

        tarjeta.innerHTML = `

            <h3>
                ${textoSeguro(c.codigo)}
                | Versión ${Number(c.version || 1)}
            </h3>

            <p>Pedido: ${textoSeguro(c.pedido)}</p>

            <p>Candidata:
                ${textoSeguro(c.candidata)}
            </p>

            <p>Cliente financiador:
                ${textoSeguro(c.financiador)}
            </p>

            <p>Vestuario:
                ${textoSeguro(c.vestuario)}
            </p>

            <div class="resumen">

                <p>Precio de venta:
                    <strong>$${moneda(c.precio)}</strong>
                </p>

                <p>Anticipo requerido:
                    <strong>$${moneda(c.anticipo)}</strong>
                </p>

                <p>Saldo previsto:
                    <strong>$${moneda(c.saldo)}</strong>
                </p>

            </div>

            <p>Estado:
                <strong>Pendiente de anticipo</strong>
            </p>

        `;

        const boton = document.createElement("button");

        boton.className = "btn-principal";
        boton.textContent = "Registrar anticipo";

        boton.addEventListener("click", () => {

            formularioAnticipo(c.codigo);
        });

        tarjeta.appendChild(boton);

        lista.appendChild(tarjeta);
    });

    pagados.forEach(c => {

        const pago = c.pagoAnticipo;

        const tarjeta = document.createElement("article");

        tarjeta.className = "tarjeta-cotizacion";

        tarjeta.innerHTML = `

            <h3>${textoSeguro(c.codigo)}</h3>

            <p>Cliente financiador:
                ${textoSeguro(c.financiador)}
            </p>

            <p>Anticipo recibido:
                <strong>$${moneda(pago.monto)}</strong>
            </p>

            <p>Método:
                ${textoSeguro(pago.metodo)}
            </p>

            <p>Fecha:
                ${textoSeguro(pago.fecha)}
            </p>

            <p>Saldo pendiente:
                $${moneda(c.saldo)}
            </p>

            <div class="anticipo-correcto">
                Trato confirmado
            </div>

        `;

        const boton = document.createElement("button");

        boton.className = "btn-principal";
        boton.textContent = "Generar constancia";

        boton.addEventListener("click", () => {

            generarConstanciaAnticipo(c.codigo);
        });

        tarjeta.appendChild(boton);

        listaPagados.appendChild(tarjeta);
    });
}

// Obtener fecha local

function fechaLocalAnticipo() {

    const fecha = new Date();

    const anio = fecha.getFullYear();

    const mes = String(
        fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        fecha.getDate()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

// Formulario de registro del pago

function formularioAnticipo(codigo) {

    const c = cotizaciones.find(
        item => item.codigo === codigo
    );

    if (!c ||
        c.estado !== "Pendiente de anticipo" ||
        c.pagoAnticipo) {

        alert("Esta cotización no admite otro anticipo.");

        moduloAnticipos();

        return;
    }

    pantalla.innerHTML = `

        <form id="formAnticipo" class="formulario">

            <h2>Registro de anticipo</h2>

            <p>Cotización:
                ${textoSeguro(c.codigo)}
            </p>

            <p>Cliente financiador:
                ${textoSeguro(c.financiador)}
            </p>

            <p>Candidata:
                ${textoSeguro(c.candidata)}
            </p>

            <div class="resumen">

                <p>Precio de venta:
                    <strong>$${moneda(c.precio)}</strong>
                </p>

                <p>Anticipo requerido:
                    <strong>$${moneda(c.anticipo)}</strong>
                </p>

                <p>Saldo previsto:
                    <strong>$${moneda(c.saldo)}</strong>
                </p>

            </div>

            <h3>Información del pago</h3>

            <div class="campos">

                <label>Valor recibido ($)

                    <input type="number"
                        id="valorAnticipo"
                        min="0.01"
                        step="0.01"
                        placeholder="Ingrese el valor recibido"
                        required>

                </label>

                <label>Fecha del pago

                    <input type="date"
                        id="fechaAnticipo"
                        value="${fechaLocalAnticipo()}"
                        max="${fechaLocalAnticipo()}"
                        required>

                </label>

                <label>Método de pago

                    <select id="metodoAnticipo" required>

                        <option value="">
                            Seleccione un método
                        </option>

                        <option value="Transferencia bancaria">
                            Transferencia bancaria
                        </option>

                        <option value="Efectivo">
                            Efectivo
                        </option>

                        <option value="Depósito bancario">
                            Depósito bancario
                        </option>

                    </select>

                </label>

                <label>Número de referencia

                    <input type="text"
                        id="referenciaAnticipo"
                        placeholder="Número de comprobante">

                </label>

            </div>

            <label>Observaciones

                <textarea id="observacionAnticipo"
                    rows="3"
                    placeholder="Observaciones adicionales">
                </textarea>

            </label>

            <div id="alertaAnticipo"
                class="anticipo-neutral">

                Ingrese el valor recibido para validarlo.

            </div>

            <label class="confirmacion-decision">

                <input type="checkbox"
                    id="verificarAnticipo"
                    required>

                Confirmo que he verificado
                la recepción del pago.

            </label>

            <div class="acciones-cotizacion">

                <button type="submit"
                    class="btn-aceptar">

                    Validar anticipo y confirmar trato

                </button>

                <button type="button"
                    id="cancelarAnticipo"
                    class="btn-principal">

                    Cancelar

                </button>

            </div>

        </form>
    `;

    const valor = document.getElementById(
        "valorAnticipo"
    );

    const metodo = document.getElementById(
        "metodoAnticipo"
    );

    const referencia = document.getElementById(
        "referenciaAnticipo"
    );

    valor.addEventListener("input", () => {

        validarValorAnticipo(c.anticipo, c.precio);
    });

    metodo.addEventListener("change", () => {

        referencia.required =
            metodo.value !== "" &&
            metodo.value !== "Efectivo";

        referencia.placeholder =
            metodo.value === "Efectivo"
            ? "Referencia opcional"
            : "Número de comprobante obligatorio";
    });

    document.getElementById("formAnticipo")
        .addEventListener("input", evento => {

            if (evento.target.id !== "verificarAnticipo") {

                document.getElementById(
                    "verificarAnticipo"
                ).checked = false;
            }
        });

    document.getElementById("cancelarAnticipo")
        .addEventListener("click", moduloAnticipos);

    document.getElementById("formAnticipo")
        .addEventListener("submit", evento => {

            evento.preventDefault();

            registrarAnticipo(codigo);
        });

    window.scrollTo(0, 0);
}

// Validación automática del valor recibido


function validarValorAnticipo(requerido, precio) {

    const campo = document.getElementById("valorAnticipo");
    const alerta = document.getElementById("alertaAnticipo");

    const valor = Number(campo.value);

    const recibidoCentavos = Math.round(valor * 100);
    const requeridoCentavos = Math.round(Number(requerido) * 100);
    const precioCentavos = Math.round(Number(precio) * 100);

    if (!campo.value ||
        !Number.isFinite(valor) ||
        valor <= 0 ||
        !Number.isFinite(precioCentavos)) {

        alerta.className = "anticipo-error";
        alerta.textContent = "Ingrese un valor de pago válido.";
        return false;
    }

    if (recibidoCentavos < requeridoCentavos) {

        alerta.className = "anticipo-error";

        alerta.textContent =
            "Anticipo insuficiente. Faltan $" +
            moneda((requeridoCentavos - recibidoCentavos) / 100);

        return false;
    }

    if (recibidoCentavos > precioCentavos) {

        alerta.className = "anticipo-error";

        alerta.textContent =
            "El pago supera el precio total del vestuario en $" +
            moneda((recibidoCentavos - precioCentavos) / 100);

        return false;
    }

    alerta.className = "anticipo-correcto";

    const saldo = (precioCentavos - recibidoCentavos) / 100;
    const adicional = (recibidoCentavos - requeridoCentavos) / 100;

    if (recibidoCentavos === precioCentavos) {

        alerta.textContent =
            "Pago completo recibido. Saldo pendiente: $0.00.";

    } else if (recibidoCentavos > requeridoCentavos) {

        alerta.textContent =
            "Anticipo válido. Abono adicional: $" +
            moneda(adicional) +
            ". Nuevo saldo pendiente: $" +
            moneda(saldo) + ".";

    } else {

        alerta.textContent =
            "El valor coincide con el anticipo requerido. " +
            "Saldo pendiente: $" + moneda(saldo) + ".";
    }

    return true;
}

// Registrar y confirmar el pago

async function registrarAnticipo(codigo) {

    const c = cotizaciones.find(
        item => item.codigo === codigo
    );

    if (!c ||
        c.estado !== "Pendiente de anticipo" ||
        c.pagoAnticipo) {

        alert("El anticipo ya fue procesado o no está disponible.");

        moduloAnticipos();

        return;
    }

    if (!validarValorAnticipo(c.anticipo, c.precio)) {

        alert("Corrija el valor del anticipo.");

        return;
    }

    const monto = Number(
        document.getElementById("valorAnticipo").value
    );

    const fecha = document.getElementById(
        "fechaAnticipo"
    ).value;

    const metodo = document.getElementById(
        "metodoAnticipo"
    ).value;

    const referencia = document.getElementById(
        "referenciaAnticipo"
    ).value.trim();

    const observaciones = document.getElementById(
        "observacionAnticipo"
    ).value.trim();

    const verificado = document.getElementById(
        "verificarAnticipo"
    ).checked;

    if (!fecha || fecha > fechaLocalAnticipo()) {

        alert("Ingrese una fecha de pago válida.");

        return;
    }

    const metodosPermitidos = [
        "Transferencia bancaria",
        "Efectivo",
        "Depósito bancario"
    ];

    if (!metodosPermitidos.includes(metodo)) {

        alert("Seleccione un método de pago válido.");

        return;
    }

    if (metodo !== "Efectivo" && !referencia) {

        alert("Ingrese la referencia del comprobante.");

        return;
    }

    if (metodo !== "Efectivo") {

        const duplicado = cotizaciones.some(item =>

            item.pagoAnticipo &&
            item.pagoAnticipo.metodo === metodo &&
            String(item.pagoAnticipo.referencia)
                .trim().toLowerCase() ===
                referencia.toLowerCase()
        );

        if (duplicado) {

            alert("Esta referencia de pago ya fue registrada.");

            return;
        }
    }

    if (!verificado) {

        alert("Debe confirmar la verificación del pago.");

        return;
    }

    const saldo = Math.round(
        (Number(c.precio) - monto) * 100
    ) / 100;

    const pago = {

        codigo: "ANT-" + c.codigo.replace("COT-", ""),
        monto: monto,
        fecha: fecha,
        metodo: metodo,
        referencia: referencia,
        observaciones: observaciones,
        verificado: true,
        responsable: "Diseñador / Propietario",
        fechaRegistro: new Date().toISOString()
    };

    const guardado = await actualizarRegistro(

        codigo,

        {
            pagoAnticipo: pago,
            saldo: saldo,
            estado: "Trato confirmado",
            fechaConfirmacion: new Date().toISOString()
        },

        "Anticipo validado y trato confirmado",

        "Diseñador / Propietario",

        "Anticipo recibido: $" + moneda(monto) +
        " | Abono adicional: $" +
        moneda(Math.max(0, monto - Number(c.anticipo))) +
        " | Saldo pendiente: $" + moneda(saldo) +
        " | Método: " + metodo +
        " | Referencia: " + referencia +
        " | Observaciones: " + observaciones
    );

    if (guardado) {

        alert(
            "Anticipo registrado correctamente.\n" +
            "El trato comercial ha sido confirmado."
        );

        mostrar("Anticipos");
    }
}

// ==========================================
// GENERACIÓN DE CONSTANCIA DEL ANTICIPO
// ==========================================

function generarConstanciaAnticipo(codigo) {

    const c = cotizaciones.find(
        item => item.codigo === codigo
    );

    if (!c || !c.pagoAnticipo) {

        alert("No existe un anticipo registrado.");

        return;
    }

    const pago = c.pagoAnticipo;

    const ventana = window.open("", "_blank");

    if (!ventana) {

        alert("Permita las ventanas emergentes del navegador.");

        return;
    }

    ventana.document.write(`

        <!DOCTYPE html>
        <html lang="es">

        <head>

            <meta charset="UTF-8">

            <title>
                Constancia ${textoSeguro(pago.codigo)}
            </title>

            <style>

                body {
                    font-family: Arial, sans-serif;
                    color: #17233d;
                    max-width: 720px;
                    margin: 25px auto;
                    padding: 20px;
                    font-size: 13px;
                }

                header {
                    background: #17233d;
                    color: #dfc28a;
                    padding: 20px;
                    text-align: center;
                }

                h1 {
                    margin: 5px;
                }

                h2 {
                    font-size: 19px;
                    border-bottom: 2px solid #c4a46b;
                    padding-bottom: 8px;
                }

                p {
                    margin: 9px 0;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                }

                td {
                    padding: 10px;
                    border-bottom: 1px solid #ddd;
                }

                td:last-child {
                    text-align: right;
                    font-weight: bold;
                }

                .confirmado {
                    background: #e3f2e9;
                    color: #276749;
                    padding: 12px;
                    font-weight: bold;
                }

                .nota {
                    font-size: 10px;
                    color: #666;
                }

                button {
                    background: #17233d;
                    color: #dfc28a;
                    border: none;
                    padding: 12px 20px;
                    border-radius: 6px;
                    cursor: pointer;
                }

                @page {
                    size: A4;
                    margin: 15mm;
                }

                @media print {

                    button {
                        display: none;
                    }

                    body {
                        margin: 0;
                        padding: 0;
                        max-width: none;
                    }

                    header, .confirmado {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }

            </style>

        </head>

        <body>

            <header>
                <h1>D'PASARELA</h1>
                <p>SMARTQUOTE</p>
            </header>

            <h2>CONSTANCIA DE RECEPCIÓN DE ANTICIPO</h2>

            <p><strong>Código:</strong>
                ${textoSeguro(pago.codigo)}
            </p>

            <p><strong>Cotización:</strong>
                ${textoSeguro(c.codigo)}
                | Versión ${Number(c.version || 1)}
            </p>

            <p><strong>Pedido:</strong>
                ${textoSeguro(c.pedido)}
            </p>

            <p><strong>Cliente financiador:</strong>
                ${textoSeguro(c.financiador)}
            </p>

            <p><strong>Candidata:</strong>
                ${textoSeguro(c.candidata)}
            </p>

            <p><strong>Vestuario:</strong>
                ${textoSeguro(c.vestuario)}
            </p>

            <p><strong>Fecha del pago:</strong>
                ${textoSeguro(pago.fecha)}
            </p>

            <p><strong>Método de pago:</strong>
                ${textoSeguro(pago.metodo)}
            </p>

            <p><strong>Referencia:</strong>
                ${textoSeguro(pago.referencia || "No aplica")}
            </p>

            <h2>Resumen económico</h2>

            <table>

                <tr>
                    <td>Precio total</td>
                    <td>$${moneda(c.precio)}</td>
                </tr>

                <tr>
                    <td>Anticipo recibido</td>
                    <td>$${moneda(pago.monto)}</td>
                </tr>

                <tr>
                    <td>Saldo pendiente</td>
                    <td>$${moneda(c.saldo)}</td>
                </tr>

            </table>

            <div class="confirmado">
                Estado: Trato confirmado
            </div>

            <p><strong>Observaciones:</strong>
                ${textoSeguro(
                    pago.observaciones || "Sin observaciones"
                )}
            </p>

            <p><strong>Verificado por:</strong>
                Diseñador / Propietario
            </p>

            <p class="nota">
                Documento generado automáticamente por
                D'Pasarela SmartQuote. Prototipo académico.
                No constituye una factura tributaria
                ni un comprobante bancario.
            </p>

            <button onclick="window.print()">
                Imprimir / Guardar como PDF
            </button>

        </body>

        </html>
    `);

    ventana.document.close();
}

// ==========================================
// MÓDULO DE HISTORIAL Y TRAZABILIDAD
// ==========================================

const mostrarAntesHistorial = mostrar;

mostrar = function(seccion) {

    if (seccion !== "Historial") {
        return mostrarAntesHistorial(seccion);
    }

    document.getElementById("titulo").textContent =
        "Historial";

    document.querySelector(".usuario").textContent =
        "Diseñador / Propietario";

    moduloHistorial();

    window.scrollTo(0, 0);
};

function moduloHistorial() {

    const movimientos = cotizaciones.flatMap(c =>
        (c.historial || []).map(h => ({
            ...h,
            codigo: c.codigo,
            pedido: c.pedido,
            financiador: c.financiador
        }))
    ).sort((a, b) =>
        new Date(b.fecha) - new Date(a.fecha)
    );

    pantalla.innerHTML = `
        <div class="formulario">

            <h2>Historial y trazabilidad</h2>

            <p>Consulta de operaciones comerciales
            registradas.</p>

            <div class="nota-rol">
                Responsable: Diseñador / Propietario
            </div>

            <div class="campos">

                <label>Buscar movimiento

                    <input id="buscarHistorial"
                        placeholder="Código, pedido, cliente o actividad">

                </label>

                <label>Filtrar por responsable

                    <select id="rolHistorial">

                        <option value="">
                            Todos los responsables
                        </option>

                        <option>
                            Diseñador / Propietario
                        </option>

                        <option>
                            Cliente financiador
                        </option>

                    </select>

                </label>

            </div>

            <p id="cantidadHistorial"></p>

            <div id="listaHistorial"></div>

            <h2>Control de versiones</h2>

            <div id="versionesHistorial"></div>

        </div>
    `;

    function filtrar() {

        const q = document.getElementById(
            "buscarHistorial"
        ).value.trim().toLowerCase();

        const rol = document.getElementById(
            "rolHistorial"
        ).value;

        const resultados = movimientos.filter(h =>

            [
                h.codigo,
                h.pedido,
                h.financiador,
                h.accion,
                h.observacion,
                h.responsable
            ].join(" ").toLowerCase().includes(q) &&

            (!rol ||
                String(h.responsable || "").startsWith(rol))
        );

        document.getElementById(
            "cantidadHistorial"
        ).textContent =
            "Movimientos encontrados: " +
            resultados.length;

        document.getElementById(
            "listaHistorial"
        ).innerHTML = resultados.map(h => `

            <article class="tarjeta-cotizacion historial-evento">

                <small>
                    ${textoSeguro(
                        h.fecha
                        ? new Date(h.fecha).toLocaleString("es-EC")
                        : "Sin fecha registrada"
                    )}
                </small>

                <h3>${textoSeguro(h.accion)}</h3>

                <p>
                    <strong>${textoSeguro(h.codigo)}</strong>
                    | ${textoSeguro(h.pedido)}
                </p>

                <p>
                    Responsable:
                    ${textoSeguro(h.responsable)}
                </p>

                <p>
                    Estado anterior:
                    ${textoSeguro(
                        h.estadoAnterior ||
                        "No aplica / no registrado"
                    )}
                </p>

                <p>
                    Nuevo estado:
                    ${textoSeguro(
                        h.estadoNuevo ||
                        (h.accion === "Cotización generada"
                        ? "Pendiente de revisión"
                        : "No registrado")
                    )}
                </p>

                <p>
                    Observaciones:
                    ${textoSeguro(
                        h.observacion || "Sin observaciones"
                    )}
                </p>

            </article>

        `).join("") ||
        "<p>No existen movimientos que coincidan.</p>";

        const registros = cotizaciones.filter(c =>

            [
                c.codigo,
                c.pedido,
                c.financiador,
                c.candidata
            ].join(" ").toLowerCase().includes(q)

        );

        document.getElementById(
            "versionesHistorial"
        ).innerHTML = registros.map(c => `

            <article class="tarjeta-cotizacion">

                <h3>${textoSeguro(c.codigo)}</h3>

                ${(c.versiones || []).map(v => `

                    <div class="historial-version">

                        <strong>
                            Versión ${textoSeguro(v.version)}
                            — anterior
                        </strong>

                        <p>
                            Precio: $${moneda(v.precio)}
                            | Anticipo: $${moneda(v.anticipo)}
                        </p>

                        <p>
                            Requerimientos:
                            ${textoSeguro(v.requerimientos)}
                        </p>

                        <p>
                            Solicitud del cliente:
                            ${textoSeguro(
                                v.observacionesCliente ||
                                "Sin observaciones"
                            )}
                        </p>

                    </div>

                `).join("")}

                <div class="historial-version">

                    <strong>
                        Versión ${textoSeguro(c.version || 1)}
                        — vigente
                    </strong>

                    <p>
                        Precio: $${moneda(c.precio)}
                        | Anticipo: $${moneda(c.anticipo)}
                    </p>

                    <p>
                        Estado: ${textoSeguro(c.estado)}
                    </p>

                    <p>
                        Requerimientos:
                        ${textoSeguro(c.requerimientos)}
                    </p>

                </div>

            </article>

        `).join("") ||
        "<p>No existen cotizaciones que coincidan con la búsqueda.</p>";
    }

    document.getElementById("buscarHistorial")
        .addEventListener("input", filtrar);

    document.getElementById("rolHistorial")
        .addEventListener("change", filtrar);

    filtrar();
}