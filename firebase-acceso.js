
import { auth, db } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    setPersistence,
    browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    collection,
    doc,
    getDocs,
    query,
    where,
    runTransaction,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const UID_DISENADOR = "f9KxEO5UsJN2W96ncq1ZneXYmIb2";
const UID_CLIENTE = "Yf9ZnIisdvTPb33oswTgh1i17U53";

const acceso = document.getElementById("panelAcceso");
const formulario = document.getElementById("formAcceso");
const mensaje = document.getElementById("mensajeAcceso");
const boton = document.getElementById("botonAcceso");

const menu = document.querySelector(".sidebar");
const contenido = document.querySelector(".contenido");
const usuario = document.querySelector(".usuario");

let rolActual = null;
let guardando = false;

const mostrarOriginal = mostrar;

// Propuesta comercial visible para el cliente

function propuestaPublica(c, previa) {

    return {
        codigo: c.codigo,
        pedido: c.pedido,
        candidata: c.candidata,
        financiador: c.financiador,
        vestuario: c.vestuario,
        fechaEntrega: c.fechaEntrega,
        fechaRegistro: c.fechaRegistro,
        requerimientos: c.requerimientos,
        precio: c.precio,
        anticipo: c.anticipo,
        saldo: c.saldo,
        estado: c.estado,
        version: c.version || 1,
        clienteUid: UID_CLIENTE,
        decisionCliente: c.decisionCliente || null,
        observacionesCliente: c.observacionesCliente || "",
        fechaDecision: c.decisionCliente
            ? previa?.fechaDecision || null
            : null
    };

}

// Migración de cotizaciones anteriores

async function migrarDatos() {

    const registros = await getDocs(
        collection(db, "cotizaciones")
    );

    if (!registros.empty) return;

    const anteriores = JSON.parse(
        localStorage.getItem("cotizaciones") || "[]"
    );

    if (!anteriores.length) return;

    await runTransaction(db, async transaccion => {

        const referencias = anteriores.map(c =>
            doc(db, "cotizaciones", c.codigo)
        );

        const existentes = await Promise.all(
            referencias.map(ref => transaccion.get(ref))
        );

        anteriores.forEach((c, i) => {

            if (!existentes[i].exists()) {

                transaccion.set(
                    referencias[i],
                    JSON.parse(JSON.stringify(c))
                );

            }

        });

    });

}

// Cargar información desde Firestore

async function cargarDatos() {

    if (rolActual === "cliente") {

        const datos = await getDocs(query(
            collection(db, "propuestas"),
            where("clienteUid", "==", UID_CLIENTE)
        ));

        cotizaciones = datos.docs.map(d => d.data());

        return;

    }

    const internos = await getDocs(
        collection(db, "cotizaciones")
    );

    const propuestas = await getDocs(
        collection(db, "propuestas")
    );

    const publicas = new Map(
        propuestas.docs.map(d => [d.id, d.data()])
    );

    cotizaciones = internos.docs.map(d => {

        const c = d.data();
        const p = publicas.get(d.id);

        if (
            p &&
            p.version === (c.version || 1) &&
            c.estado === "Pendiente de revisión" &&
            p.decisionCliente
        ) {

            const fecha = p.fechaDecision?.toDate
                ? p.fechaDecision.toDate().toISOString()
                : new Date().toISOString();

            const acciones = {
                aceptar: "Cotización aceptada",
                modificar: "Modificaciones solicitadas",
                rechazar: "Cotización rechazada"
            };

            return {
                ...c,
                estado: p.estado,
                decisionCliente: p.decisionCliente,
                observacionesCliente: p.observacionesCliente,
                fechaDecision: fecha,

                historial: [
                    ...(c.historial || []),
                    {
                        accion: acciones[p.decisionCliente],
                        responsable: "Cliente financiador: " + c.financiador,
                        fecha: fecha,
                        observacion: p.observacionesCliente,
                        estadoAnterior: c.estado,
                        estadoNuevo: p.estado
                    }
                ]
            };

        }

        return c;

    }).sort((a, b) => a.codigo.localeCompare(b.codigo));

}

// Guardar operaciones en la nube

window.guardarNube = async function(c) {

    if (!rolActual || !c || guardando) {
        throw new Error("Operación no disponible.");
    }

    guardando = true;

    try {

        const anterior = cotizaciones.find(
            item => item.codigo === c.codigo
        );

        const interna = doc(db, "cotizaciones", c.codigo);
        const publica = doc(db, "propuestas", c.codigo);

        await runTransaction(db, async transaccion => {

            const propuesta = await transaccion.get(publica);

            if (rolActual === "cliente") {

                if (!anterior ||
                    !propuesta.exists() ||
                    propuesta.data().estado !== "Pendiente de revisión" ||
                    propuesta.data().version !== (anterior.version || 1)) {

                    throw new Error(
                        "La propuesta cambió. Actualiza la página."
                    );

                }

                transaccion.update(publica, {

                    estado: c.estado,
                    decisionCliente: c.decisionCliente,
                    observacionesCliente: c.observacionesCliente || "",
                    fechaDecision: serverTimestamp()

                });

                return;

            }

            const registro = await transaccion.get(interna);

            const previa = propuesta.exists()
                ? propuesta.data() : null;

            if (!anterior && (registro.exists() || previa)) {
                throw new Error("El código ya existe.");
            }

            if (anterior) {

                const actual = previa || registro.data();

                if (!actual ||
                    actual.estado !== anterior.estado ||
                    (actual.version || 1) !== (anterior.version || 1)) {

                    throw new Error(
                        "Actualiza la página antes de continuar."
                    );

                }

                if (
                    anterior.estado === "Pendiente de revisión" &&
                    c.decisionCliente
                ) {

                    throw new Error(
                        "La decisión corresponde al cliente."
                    );

                }

            }

            transaccion.set(
                interna,
                JSON.parse(JSON.stringify(c))
            );

            if (!anterior || previa) {

                transaccion.set(
                    publica,
                    propuestaPublica(c, previa)
                );

            }

        });

        console.log("Información guardada en Firestore.");

    } catch (error) {

        console.error("Error de almacenamiento:", error);
        throw error;

    } finally {

        guardando = false;

    }

};

// Navegación según el rol

mostrar = function(seccion) {

    if (rolActual === "cliente") {

        document.getElementById("titulo").textContent =
            "Aprobaciones";

        usuario.textContent = "Cliente financiador";

        moduloAprobaciones();

        return;

    }

    if (rolActual !== "disenador") return;

    
if (seccion === "Aprobaciones") {

    document.getElementById("titulo").textContent =
        "Seguimiento de aprobaciones";

    usuario.textContent = "Diseñador / Propietario";

    pantalla.innerHTML = `
        <div class="formulario">

            <h2>Seguimiento de propuestas comerciales</h2>

            <p>Consulta las decisiones registradas por el cliente financiador.</p>

            <button class="btn-principal" id="actualizarSeguimiento">
                Actualizar información
            </button>

            <div id="listaSeguimiento"></div>

        </div>
    `;

    const lista = document.getElementById("listaSeguimiento");

    const decisiones = {
        aceptar: "Aceptada",
        rechazar: "Rechazada",
        modificar: "Modificaciones solicitadas"
    };

    lista.innerHTML = cotizaciones.map(c => `

        <article class="tarjeta-cotizacion">

            <h3>${textoSeguro(c.codigo)}</h3>

            <p>Pedido: ${textoSeguro(c.pedido)}</p>

            <p>Candidata: ${textoSeguro(c.candidata)}</p>

            <p>Cliente financiador: ${textoSeguro(c.financiador)}</p>

            <p>Precio: $${moneda(c.precio)}</p>

            <p>Versión: ${c.version || 1}</p>

            <p>
                Decisión del cliente:
                <strong>
                    ${textoSeguro(
                        decisiones[c.decisionCliente] ||
                        "Sin decisión registrada"
                    )}
                </strong>
            </p>

            <p>
                Estado actual:
                <strong>${textoSeguro(c.estado)}</strong>
            </p>

            <p>
                Observaciones:
                ${textoSeguro(
                    c.observacionesCliente || "Sin observaciones"
                )}
            </p>

        </article>

    `).join("") || "<p>No existen cotizaciones registradas.</p>";

    document.getElementById("actualizarSeguimiento")
        .addEventListener("click", async () => {

            try {

                await cargarDatos();

                mostrar("Aprobaciones");

            } catch (error) {

                alert("No fue posible actualizar la información.");

                console.error(error);

            }

        });

    return;

}


    mostrarOriginal(seccion);

    usuario.textContent = "Diseñador / Propietario";

};

// Inicio de sesión

formulario.addEventListener("submit", async evento => {

    evento.preventDefault();

    boton.disabled = true;
    mensaje.textContent = "";

    try {

        await setPersistence(
            auth,
            browserSessionPersistence
        );

        await signInWithEmailAndPassword(
            auth,
            document.getElementById("correoAcceso").value.trim(),
            document.getElementById("claveAcceso").value
        );

        formulario.reset();

    } catch (error) {

        mensaje.textContent =
            "No se pudo iniciar sesión. Verifica tus credenciales o conexión.";

        console.error(error);

    } finally {

        boton.disabled = false;

    }

});

// Comprobar sesión y cargar datos

onAuthStateChanged(auth, async cuenta => {

    rolActual = null;
    cotizaciones = [];

    acceso.hidden = false;
    menu.hidden = true;
    contenido.hidden = true;

    pantalla.innerHTML = inicio;

    boton.disabled = false;

    if (!cuenta) {

        if (mensaje.textContent === "Conectando con Firebase...") {
            mensaje.textContent = "";
        }

        return;

    }

    if (cuenta.uid === UID_DISENADOR) {

        rolActual = "disenador";

    } else if (cuenta.uid === UID_CLIENTE) {

        rolActual = "cliente";

    } else {

        mensaje.textContent = "Usuario no autorizado.";

        await signOut(auth);

        return;

    }

    try {

        boton.disabled = true;

        if (rolActual === "disenador") {

            await migrarDatos();

        }

        await cargarDatos();

        acceso.hidden = true;
        contenido.hidden = false;
        mensaje.textContent = "";

        if (rolActual === "disenador") {

            menu.hidden = false;

            document.querySelectorAll(".sidebar nav button")
    .forEach(b => {

        b.hidden = false;

        if (b.textContent.trim() === "Aprobaciones") {

            b.textContent = "Seguimiento de aprobaciones";

        }

    });

            mostrar("Inicio");

        } else {

            mostrar("Aprobaciones");

        }

    } catch (error) {

        console.error(error);

        mensaje.textContent =
            "Error al cargar Firestore. Revisa la conexión y las reglas.";

        await signOut(auth);

    } finally {

        boton.disabled = false;

    }

});

// Cerrar sesión

document.getElementById("cerrarSesion")
    .addEventListener("click", async () => {

        try {

            await signOut(auth);

        } catch (error) {

            alert("No se pudo cerrar la sesión.");

        }

    });



// Consulta de propuestas procesadas por el cliente

const aprobacionesOriginal = moduloAprobaciones;

moduloAprobaciones = function() {

    aprobacionesOriginal();

    if (rolActual !== "cliente") return;

    const panel = pantalla.querySelector(".formulario");

    if (!panel) return;

    const procesadas = cotizaciones.filter(c =>
        c.estado !== "Pendiente de revisión"
    );

    const seccion = document.createElement("section");

    seccion.innerHTML = `
        <br>
        <h2>Mis propuestas procesadas</h2>
        <p>Consulta el estado de tus propuestas comerciales.</p>
    `;

    if (procesadas.length === 0) {

        seccion.innerHTML += `
            <p>No existen propuestas procesadas.</p>
        `;

    }

    procesadas.forEach(c => {

        const tarjeta = document.createElement("article");

        tarjeta.className = "tarjeta-cotizacion";

        tarjeta.innerHTML = `
            <h3>${textoSeguro(c.codigo)}</h3>

            <p>Vestuario: ${textoSeguro(c.vestuario)}</p>

            <p>Precio total: $${moneda(c.precio)}</p>

            <p>Anticipo requerido: $${moneda(c.anticipo)}</p>

            <p>
                Estado:
                <strong>${textoSeguro(c.estado)}</strong>
            </p>

            <p>
                Observaciones:
                ${textoSeguro(
                    c.observacionesCliente || "Sin observaciones"
                )}
            </p>
        `;

        const botonDocumento = document.createElement("button");

        botonDocumento.className = "btn-principal";

        botonDocumento.textContent = "Ver documento";

        botonDocumento.addEventListener("click", () => {

            generarDocumento(c.codigo);

        });

        tarjeta.appendChild(botonDocumento);

        seccion.appendChild(tarjeta);

    });

    panel.appendChild(seccion);

};
