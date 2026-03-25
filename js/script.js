"use strict";

//  Nombres de meses en español
const MESES = [
    "Enero","Febrero","Marzo","Abril","Mayo","Junio",
    "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
];

//  Feriados fijos de Argentina
const FERIADOS_FIJOS = {
    "01-01": { nombre: "Año Nuevo",                        tipo: "holiday" },
    "24-03": { nombre: "Día de la Memoria",                tipo: "holiday" },
    "02-04": { nombre: "Veteranos de Malvinas",            tipo: "holiday" },
    "01-05": { nombre: "Día del Trabajador",               tipo: "holiday" },
    "25-05": { nombre: "Revolución de Mayo",               tipo: "holiday" },
    "17-06": { nombre: "Paso a la Inmortalidad del Gral. Güemes", tipo: "holiday" },
    "20-06": { nombre: "Paso a la Inmortalidad del Gral. Belgrano", tipo: "holiday" },
    "09-07": { nombre: "Día de la Independencia",          tipo: "holiday" },
    "17-08": { nombre: "Paso a la Inmortalidad del Gral. San Martín", tipo: "holiday-movil" },
    "12-10": { nombre: "Día del Respeto a la Diversidad Cultural", tipo: "holiday-movil" },
    "20-11": { nombre: "Día de la Soberanía Nacional",     tipo: "holiday-movil" },
    "08-12": { nombre: "Inmaculada Concepción de María",   tipo: "holiday" },
    "25-12": { nombre: "Navidad",                          tipo: "holiday" },
};


function getFeriadosVariables(anio) {
    // Pascua (domingo)
    const a = anio % 19;
    const b = Math.floor(anio / 100);
    const c = anio % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes   = Math.floor((h + l - 7 * m + 114) / 31); // 1-based
    const dia   = ((h + l - 7 * m + 114) % 31) + 1;

    const pascua = new Date(anio, mes - 1, dia);

    
    const offset = (days) => {
        const d = new Date(pascua);
        d.setDate(d.getDate() + days);
        return formatKey(d.getDate(), d.getMonth() + 1);
    };

    
    const variables = {};

    variables[offset(-48)] = { nombre: "Carnaval",       tipo: "holiday" };
    variables[offset(-47)] = { nombre: "Carnaval",       tipo: "holiday" };
    variables[offset(-2)]  = { nombre: "Viernes Santo",  tipo: "holiday" };

    return variables;
}

function formatKey(dia, mes) {
    return `${String(dia).padStart(2,"0")}-${String(mes).padStart(2,"0")}`;
}

function esBisiesto(anio) {
    return (anio % 4 === 0 && anio % 100 !== 0) || (anio % 400 === 0);
}

function diasEnMes(mes, anio) {
    // mes: 0-based
    const dias = [31,28,31,30,31,30,31,31,30,31,30,31];
    if (mes === 1 && esBisiesto(anio)) return 29;
    return dias[mes];
}


function primerDiaSemana(mes, anio) {
    const jsDay = new Date(anio, mes, 1).getDay(); // 0=Dom
    // Convertir a lunes=0
    return (jsDay + 6) % 7;
}


const hoy = new Date();
let viewYear  = hoy.getFullYear();
let viewMonth = hoy.getMonth(); // 0-based


function renderCalendar(direction = null) {
    const grid      = document.getElementById("calendar-grid");
    const monthEl   = document.getElementById("month");
    const yearEl    = document.getElementById("year");
    const tooltip   = document.getElementById("tooltip");

    
    monthEl.textContent = MESES[viewMonth];
    yearEl.textContent  = viewYear;

    
    if (direction) {
        grid.classList.add("slide-out");
        setTimeout(() => buildGrid(grid, tooltip, direction), 200);
    } else {
        buildGrid(grid, tooltip, null);
    }
}

function buildGrid(grid, tooltip, direction) {
    grid.classList.remove("slide-out");
    grid.innerHTML = "";

    const feriadosVariables = getFeriadosVariables(viewYear);
    const totalDias   = diasEnMes(viewMonth, viewYear);
    const offsetDias  = primerDiaSemana(viewMonth, viewYear);

   
    for (let i = 0; i < offsetDias; i++) {
        const empty = document.createElement("div");
        empty.className = "day-cell day-cell--empty";
        grid.appendChild(empty);
    }

    // Días del mes
    for (let dia = 1; dia <= totalDias; dia++) {
        const key = formatKey(dia, viewMonth + 1);

        // ¿Feriado?
        const feriado = FERIADOS_FIJOS[key] || feriadosVariables[key] || null;

        // ¿Hoy?
        const esHoy = (
            dia        === hoy.getDate()  &&
            viewMonth  === hoy.getMonth() &&
            viewYear   === hoy.getFullYear()
        );

        const cell = document.createElement("div");
        cell.classList.add("day-cell");

        if (esHoy) {
            cell.classList.add("day-cell--today");
        } else if (feriado) {
            cell.classList.add(`day-cell--${feriado.tipo}`);
        } else {
            cell.classList.add("day-cell--normal");
        }

        // Número del día
        const numSpan = document.createElement("span");
        numSpan.textContent = dia;
        cell.appendChild(numSpan);

        // Etiqueta del feriado (nombre corto)
        if (feriado) {
            const label = document.createElement("span");
            label.className = "holiday-label";
            // Abreviar a las primeras 2 palabras para que entre
            const palabras = feriado.nombre.split(" ");
            label.textContent = palabras.slice(0,2).join(" ");
            cell.appendChild(label);

            // Tooltip con nombre completo
            cell.addEventListener("mouseenter", (e) => {
                tooltip.textContent = feriado.nombre;
                tooltip.classList.add("visible");
                positionTooltip(e, tooltip);
            });
            cell.addEventListener("mousemove", (e) => positionTooltip(e, tooltip));
            cell.addEventListener("mouseleave", () => tooltip.classList.remove("visible"));
        }

        grid.appendChild(cell);
    }

    // Animación de entrada
    if (direction) {
        grid.classList.add("slide-in");
        setTimeout(() => grid.classList.remove("slide-in"), 300);
    }
}

function positionTooltip(e, tooltip) {
    const offset = 14;
    let x = e.clientX + offset;
    let y = e.clientY + offset;
    const tw = tooltip.offsetWidth  || 160;
    const th = tooltip.offsetHeight || 40;
    if (x + tw > window.innerWidth)  x = e.clientX - tw - offset;
    if (y + th > window.innerHeight) y = e.clientY - th - offset;
    tooltip.style.left = x + "px";
    tooltip.style.top  = y + "px";
}

// ── Navegación ────────────────────────────────────────────────
document.getElementById("prev-month").addEventListener("click", () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar("prev");
});

document.getElementById("next-month").addEventListener("click", () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar("next");
});

// ── Iniciar ───────────────────────────────────────────────────
renderCalendar();