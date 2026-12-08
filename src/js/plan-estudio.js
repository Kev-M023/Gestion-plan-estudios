// Interactividad del Plan de Estudio: progreso persistente, filtros dinamicos,
// buscador, timeline sticky, cadena de requisitos en SVG y modal accesible.

const STORAGE_KEY = 'plan-estudio-gestion-avance-v1';
const STORAGE_VISTA = 'plan-estudio-gestion-vista-v1';
const ANCHO_MINIMO_LINEAS = 1081;

// Paleta editorial de alto contraste sobre fondo claro para flechas de clases aprobadas.
const COLORES_ARISTA = {
  rojo: '#c9413b',
  azul: '#1d5bbf',
  amarillo: '#c8840a',
  verde: '#24824c',
  violeta: '#7546a3',
  turquesa: '#107e8c',
  coral: '#d65a20',
  indigo: '#424fc4',
};

// Color unico por asignatura origen para que cada arbol de requisitos se distinga de un vistazo.
const COLOR_POR_ORIGEN = {
  espanol: 'rojo',
  matematicas: 'azul',
  'informatica-1': 'verde',
  'contabilidad-1': 'indigo',
  'estadistica-1': 'rojo',
  'contabilidad-2': 'coral',
  'administracion-1': 'verde',
  'contabilidad-administrativa-1': 'azul',
  'matematicas-financiera': 'rojo',
  'administracion-2': 'amarillo',
  'estadistica-2': 'indigo',
  'administracion-financiera-1': 'violeta',
  'administracion-recursos-humanos': 'coral',
  'investigacion-mercados-1': 'violeta',
  microeconomia: 'amarillo',
  'administracion-financiera-2': 'turquesa',
  'legislacion-empresarial': 'coral',
  'investigacion-operaciones': 'verde',
  'negociacion-internacional-franquicias': 'rojo',
  'gestion-calidad-total': 'azul',
  'comercio-internacional': 'indigo',
  'ecologia-empresarial': 'amarillo',
  'control-estadistico-calidad': 'verde',
  'formulacion-evaluacion-proyectos': 'indigo',
  'ingles-1': 'turquesa',
  'ingles-2': 'azul',
  'ingles-3': 'indigo',
  'doctrina-social-iglesia': 'turquesa',
};

const CLAVES_COLOR = Object.keys(COLORES_ARISTA);

function obtenerColorOrigen(desde) {
  const clave = COLOR_POR_ORIGEN[desde];
  if (clave && COLORES_ARISTA[clave]) return { clave, hex: COLORES_ARISTA[clave] };

  let hash = 0;
  for (let i = 0; i < desde.length; i += 1) {
    hash = desde.charCodeAt(i) + ((hash << 5) - hash);
  }
  const respaldo = CLAVES_COLOR[Math.abs(hash) % CLAVES_COLOR.length];
  return { clave: respaldo, hex: COLORES_ARISTA[respaldo] };
}

const normalizarTexto = (texto) =>
  String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

function leerAvance() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) return JSON.parse(guardado);
  } catch {
    return {};
  }
  return {};
}

function guardarAvance(avance) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(avance));
  } catch {
    // Sin acceso a localStorage (navegacion privada estricta).
  }
}

function parsearJsonSeguro(texto, respaldo = []) {
  try {
    const parsed = JSON.parse(texto || '[]');
    return Array.isArray(parsed) ? parsed : respaldo;
  } catch {
    return respaldo;
  }
}

export function iniciarPlanEstudio() {
  const malla = document.getElementById('plan-malla');
  if (!malla) return;

  const totalAsignaturas = Number(malla.dataset.totalAsignaturas) || 72;
  const totalElectivas = Number(malla.dataset.totalElectivas) || 3;
  const totalCursosAcademicos = Number(malla.dataset.totalCursosAcademicos) || totalAsignaturas + totalElectivas;
  const totalCreditos = Number(malla.dataset.totalCreditos) || 208;

  const controles = document.getElementById('plan-controles');
  const barraRol = document.getElementById('plan-barra-rol');
  const barraFill = document.getElementById('plan-barra-fill');
  const porcentajeEl = document.getElementById('plan-porcentaje');
  const detalleEl = document.getElementById('plan-avance-detalle');
  const botonReiniciar = document.getElementById('plan-reiniciar');

  const inputBusqueda = document.getElementById('plan-busqueda');
  const botonLimpiarBusqueda = document.getElementById('plan-busqueda-limpiar');
  const botonesFiltro = Array.from(document.querySelectorAll('.plan-filtro'));
  const filtroAprobadas = document.getElementById('filtro-aprobadas');
  const conteoTodas = document.getElementById('conteo-todas');
  const conteoDisponibles = document.getElementById('conteo-disponibles');
  const conteoAprobadas = document.getElementById('conteo-aprobadas');

  const timelineFill = document.getElementById('plan-timeline-fill');
  const puntosTimeline = Array.from(document.querySelectorAll('.plan-timeline__punto'));
  const seccionesPeriodo = Array.from(document.querySelectorAll('.plan-periodo'));

  const svgLineas = document.getElementById('plan-lineas-svg');
  const grupoLineas = document.getElementById('plan-lineas-grupo');
  const estadoVacio = document.getElementById('plan-vacio');
  const estadoVacioTexto = document.getElementById('plan-vacio-texto');
  const botonVacioLimpiar = document.getElementById('plan-vacio-limpiar');

  const modal = document.getElementById('plan-modal');
  const modalDialogo = modal.querySelector('.plan-modal__dialogo');
  const modalCerrar = document.getElementById('plan-modal-cerrar');
  const modalPeriodo = document.getElementById('plan-modal-periodo');
  const modalEstado = document.getElementById('plan-modal-estado');
  const modalNombre = document.getElementById('plan-modal-nombre');
  const modalCreditos = document.getElementById('plan-modal-creditos');
  const modalRequisitoEtiqueta = document.getElementById('plan-modal-requisito-etiqueta');
  const modalRequisito = document.getElementById('plan-modal-requisito');
  const modalBloqueDesbloquea = document.getElementById('plan-modal-bloque-desbloquea');
  const modalDesbloquea = document.getElementById('plan-modal-desbloquea');
  const modalBloqueCorrequisito = document.getElementById('plan-modal-bloque-correquisito');
  const modalCorrequisito = document.getElementById('plan-modal-correquisito');
  const modalToggle = document.getElementById('plan-modal-toggle');
  const avisoEl = document.getElementById('plan-aviso');

  const tarjetas = Array.from(malla.querySelectorAll('.plan-curso'));
  const tarjetaPorId = new Map();
  const relaciones = [];
  const requisitosPorId = new Map();
  const dependientesPorId = new Map();

  for (const tarjeta of tarjetas) {
    const id = tarjeta.dataset.cursoId;
    const requisitos = parsearJsonSeguro(tarjeta.dataset.requisitos);
    const reqIds = requisitos.length > 0
      ? requisitos.map((r) => r.id).filter(Boolean)
      : tarjeta.dataset.requisitoId
        ? [tarjeta.dataset.requisitoId]
        : [];

    tarjetaPorId.set(id, tarjeta);
    requisitosPorId.set(id, reqIds);

    for (const reqId of reqIds) {
      relaciones.push({ desde: reqId, hacia: id });
      if (!dependientesPorId.has(reqId)) dependientesPorId.set(reqId, []);
      dependientesPorId.get(reqId).push(id);
    }
  }

  let avance = leerAvance();
  let filtroActivo = 'todas';
  let textoBusqueda = '';
  let cursoHoverId = null;
  let cursoModalId = null;
  let disparadorModal = null;

  const esAprobada = (id) => Boolean(avance[id]);

  // ---------- Modo Lista / Mapa (mapa = malla de escritorio con scroll horizontal en pantallas chicas) ----------
  const raizPlan = malla.closest('.plan');
  const botonesVista = Array.from(document.querySelectorAll('.plan-vista__btn'));
  let vistaPreferida = 'lista';
  try {
    vistaPreferida = localStorage.getItem(STORAGE_VISTA) === 'mapa' ? 'mapa' : 'lista';
  } catch {
    vistaPreferida = 'lista';
  }

  const esPantallaChica = () => window.innerWidth < ANCHO_MINIMO_LINEAS;
  const esModoMapa = () => esPantallaChica() && vistaPreferida === 'mapa';
  const lineasHabilitadas = () => !esPantallaChica() || esModoMapa();

  function aplicarVista() {
    raizPlan?.classList.toggle('plan--mapa', esModoMapa());
    for (const boton of botonesVista) {
      const activo = boton.dataset.vista === vistaPreferida;
      boton.classList.toggle('plan-vista__btn--activo', activo);
      boton.setAttribute('aria-pressed', String(activo));
    }
  }

  const calcularCreditosAprobados = () => {
    let suma = 0;
    for (const tarjeta of tarjetas) {
      if (tarjeta.dataset.practica === 'true') continue;
      if (esAprobada(tarjeta.dataset.cursoId)) {
        suma += Number(tarjeta.dataset.creditos) || 0;
      }
    }
    return suma;
  };

  const calcularPorcentajeCarrera = () => Math.round((calcularCreditosAprobados() / totalCreditos) * 100);

  const academicasAprobadas = () =>
    tarjetas.filter((t) => t.dataset.practica !== 'true' && esAprobada(t.dataset.cursoId));

  const requisitosDirectosCumplidos = (tarjeta, porcentajeCarrera = calcularPorcentajeCarrera()) => {
    if (tarjeta.dataset.practica === 'true') {
      return academicasAprobadas().length >= totalCursosAcademicos;
    }

    const reqPorcentaje = Number(tarjeta.dataset.requisitoPorcentaje) || 0;
    if (reqPorcentaje > 0 && porcentajeCarrera < reqPorcentaje) {
      return false;
    }

    const reqIds = requisitosPorId.get(tarjeta.dataset.cursoId) || [];
    return reqIds.every((reqId) => esAprobada(reqId));
  };

  const esDisponible = (tarjeta, porcentajeCarrera = calcularPorcentajeCarrera()) => {
    const id = tarjeta.dataset.cursoId;
    if (esAprobada(id)) return false;
    if (!requisitosDirectosCumplidos(tarjeta, porcentajeCarrera)) return false;

    const correqId = tarjeta.dataset.correquisitoId;
    if (correqId && !esAprobada(correqId)) {
      const correqTarjeta = tarjetaPorId.get(correqId);
      if (correqTarjeta && !requisitosDirectosCumplidos(correqTarjeta, porcentajeCarrera)) {
        return false;
      }
    }

    return true;
  };

  function obtenerMotivoBloqueo(tarjeta) {
    const nombre = tarjeta.dataset.nombre;
    if (tarjeta.dataset.practica === 'true') {
      return 'Para marcar Práctica Profesional Supervisada debes aprobar todas las asignaturas del plan.';
    }

    const porcentaje = calcularPorcentajeCarrera();
    const evaluar = [tarjeta];
    const correqId = tarjeta.dataset.correquisitoId;
    if (correqId && tarjetaPorId.has(correqId)) {
      evaluar.push(tarjetaPorId.get(correqId));
    }

    const faltantes = [];
    let porcentajeNecesario = 0;

    for (const item of evaluar) {
      const reqIds = requisitosPorId.get(item.dataset.cursoId) || [];
      for (const reqId of reqIds) {
        if (!esAprobada(reqId)) {
          const reqNombre = tarjetaPorId.get(reqId)?.dataset.nombre || reqId;
          if (!faltantes.includes(reqNombre)) faltantes.push(reqNombre);
        }
      }
      const reqPorc = Number(item.dataset.requisitoPorcentaje) || 0;
      if (reqPorc > 0 && porcentaje < reqPorc) {
        porcentajeNecesario = Math.max(porcentajeNecesario, reqPorc);
      }
    }

    if (faltantes.length > 0 && porcentajeNecesario > 0) {
      return `Para marcar ${nombre} necesitas aprobar ${faltantes.join(', ')} y tener ${porcentajeNecesario}% de la carrera (llevas ${porcentaje}%).`;
    }
    if (faltantes.length > 0) {
      return `Para marcar ${nombre} primero debes aprobar: ${faltantes.join(', ')}.`;
    }
    if (porcentajeNecesario > 0) {
      return `Para marcar ${nombre} necesitas ${porcentajeNecesario}% de la carrera aprobada (llevas ${porcentaje}%).`;
    }
    return `${nombre} requiere aprobar sus requisitos previos.`;
  }

  function limpiarAvanceInvalido(excluirIds = new Set()) {
    const eliminadas = [];
    let cambio = true;
    while (cambio) {
      cambio = false;
      const porcentaje = calcularPorcentajeCarrera();
      for (const tarjeta of tarjetas) {
        const id = tarjeta.dataset.cursoId;
        if (!esAprobada(id)) continue;

        const correqId = tarjeta.dataset.correquisitoId;
        const faltaCorreq = Boolean(correqId && !esAprobada(correqId));
        if (!requisitosDirectosCumplidos(tarjeta, porcentaje) || faltaCorreq) {
          delete avance[id];
          if (!excluirIds.has(id)) eliminadas.push(tarjeta.dataset.nombre);
          cambio = true;
        }
      }
    }
    return eliminadas;
  }

  // Obtiene toda la cadena de ancestros (multi-requisito) y descendientes de un curso.
  function obtenerCadena(cursoId) {
    const nodos = new Set([cursoId]);
    const aristas = new Set();

    const colaArriba = [cursoId];
    while (colaArriba.length > 0) {
      const actual = colaArriba.shift();
      for (const req of requisitosPorId.get(actual) || []) {
        aristas.add(`${req}->${actual}`);
        if (!nodos.has(req)) {
          nodos.add(req);
          colaArriba.push(req);
        }
      }
    }

    const colaAbajo = [cursoId];
    while (colaAbajo.length > 0) {
      const origen = colaAbajo.shift();
      for (const destino of dependientesPorId.get(origen) || []) {
        aristas.add(`${origen}->${destino}`);
        if (!nodos.has(destino)) {
          nodos.add(destino);
          colaAbajo.push(destino);
        }
      }
    }

    return { nodos, aristas };
  }

  function actualizarEstadosTarjetas() {
    const creditosAprobados = calcularCreditosAprobados();
    const porcentaje = Math.round((creditosAprobados / totalCreditos) * 100);

    let disponibles = 0;
    let aprobadasOficiales = 0;
    let electivasAprobadas = 0;

    for (const tarjeta of tarjetas) {
      const id = tarjeta.dataset.cursoId;
      const esPractica = tarjeta.dataset.practica === 'true';
      const esElectiva = tarjeta.dataset.electiva === 'true';
      const aprobada = esAprobada(id);
      const disponible = esDisponible(tarjeta, porcentaje);
      const bloqueada = !aprobada && !disponible;

      tarjeta.classList.toggle('plan-curso--aprobada', aprobada);
      tarjeta.classList.toggle('plan-curso--disponible', disponible);
      tarjeta.classList.toggle('plan-curso--bloqueada', bloqueada);

      const botonCheck = tarjeta.querySelector('.plan-curso__check');
      botonCheck.setAttribute('aria-pressed', String(aprobada));
      botonCheck.setAttribute('aria-disabled', String(bloqueada));
      botonCheck.setAttribute(
        'aria-label',
        aprobada
          ? `Quitar ${tarjeta.dataset.nombre} de aprobadas`
          : bloqueada
            ? `${tarjeta.dataset.nombre} bloqueada: requiere previa`
            : `Marcar ${tarjeta.dataset.nombre} como aprobada`
      );

      if (!esPractica) {
        if (aprobada) {
          if (esElectiva) electivasAprobadas += 1;
          else aprobadasOficiales += 1;
        } else if (disponible) {
          disponibles += 1;
        }
      }
    }

    const practicaTarjeta = tarjetaPorId.get('practica-profesional-supervisada');
    const practicaAprobada = esAprobada('practica-profesional-supervisada');
    const practicaDisponible = practicaTarjeta ? esDisponible(practicaTarjeta, porcentaje) : false;
    const totalAprobadasFiltro = aprobadasOficiales + electivasAprobadas + (practicaAprobada ? 1 : 0);
    const totalDisponiblesFiltro = disponibles + (practicaDisponible ? 1 : 0);
    const hayAprobadas = totalAprobadasFiltro > 0;

    barraFill.style.width = `${porcentaje}%`;
    barraRol.setAttribute('aria-valuenow', String(porcentaje));
    porcentajeEl.textContent = `${porcentaje}%`;
    detalleEl.textContent = `${aprobadasOficiales}/${totalAsignaturas} asignaturas · ${electivasAprobadas}/${totalElectivas} electivas · ${creditosAprobados}/${totalCreditos} créditos`;

    // Controles dinamicos: Reiniciar y filtro Aprobadas aparecen al marcar al menos 1 clase.
    botonReiniciar.hidden = !hayAprobadas;
    filtroAprobadas.hidden = !hayAprobadas;
    if (!hayAprobadas && filtroActivo === 'aprobadas') {
      filtroActivo = 'todas';
      sincronizarBotonesFiltro();
    }

    conteoTodas.textContent = String(tarjetas.length);
    conteoDisponibles.textContent = String(totalDisponiblesFiltro);
    conteoAprobadas.textContent = String(totalAprobadasFiltro);

    actualizarTimeline();
  }

  function actualizarTimeline() {
    let ultimoCompletado = 0;

    for (const seccion of seccionesPeriodo) {
      const numero = Number(seccion.dataset.semestre);
      const punto = puntosTimeline.find((p) => Number(p.dataset.semestre) === numero);
      if (!punto) continue;

      const cursosSeccion = Array.from(seccion.querySelectorAll('.plan-curso'));
      const completo = cursosSeccion.length > 0 && cursosSeccion.every((c) => esAprobada(c.dataset.cursoId));

      punto.classList.toggle('plan-timeline__punto--completado', completo);
      if (completo) ultimoCompletado = numero;
    }

    const totalPasos = Math.max(1, puntosTimeline.length - 1);
    const porcentajeLinea = ultimoCompletado > 0 ? ((ultimoCompletado - 1) / totalPasos) * 100 : 0;
    timelineFill.style.width = `${Math.max(0, Math.min(100, porcentajeLinea))}%`;
  }

  function sincronizarBotonesFiltro() {
    for (const boton of botonesFiltro) {
      const activo = boton.dataset.filtro === filtroActivo;
      boton.classList.toggle('plan-filtro--activo', activo);
      boton.setAttribute('aria-pressed', String(activo));
    }
  }

  function aplicarFiltros() {
    const termino = normalizarTexto(textoBusqueda);
    const hayFiltroActivo = filtroActivo !== 'todas' || termino.length > 0;
    malla.classList.toggle('plan-malla--filtrada', hayFiltroActivo);

    const porcentaje = calcularPorcentajeCarrera();
    let visiblesTotales = 0;

    for (const seccion of seccionesPeriodo) {
      const cursosSeccion = Array.from(seccion.querySelectorAll('.plan-curso'));
      let visiblesEnPeriodo = 0;

      for (const tarjeta of cursosSeccion) {
        const id = tarjeta.dataset.cursoId;
        const nombreNormalizado = normalizarTexto(tarjeta.dataset.nombre);
        const requisitoNormalizado = normalizarTexto(tarjeta.dataset.requisitoNombre);

        const coincideTexto = !termino || nombreNormalizado.includes(termino) || requisitoNormalizado.includes(termino);
        let coincideEstado = true;

        if (filtroActivo === 'disponibles') {
          coincideEstado = esDisponible(tarjeta, porcentaje);
        } else if (filtroActivo === 'aprobadas') {
          coincideEstado = esAprobada(id);
        }

        const visible = coincideTexto && coincideEstado;
        tarjeta.classList.toggle('plan-curso--oculta', !visible);
        if (visible) {
          visiblesEnPeriodo += 1;
          visiblesTotales += 1;
        }
      }

      seccion.classList.toggle('plan-periodo--oculto', visiblesEnPeriodo === 0);
    }

    if (visiblesTotales === 0) {
      estadoVacio.hidden = false;
      estadoVacioTexto.textContent = termino
        ? `No hay asignaturas que coincidan con "${textoBusqueda.trim()}".`
        : 'No hay asignaturas en esta categoría con tu avance actual.';
    } else {
      estadoVacio.hidden = true;
    }

    redibujarLineas(false);
  }

  // ---------- Lineas SVG de requisitos (desktop, con carriles sin colisiones) ----------
  function construirPathRedondeado(puntos, radioBase = 8) {
    if (puntos.length < 2) return '';
    let d = `M ${puntos[0].x.toFixed(1)} ${puntos[0].y.toFixed(1)}`;

    for (let i = 1; i < puntos.length - 1; i += 1) {
      const anterior = puntos[i - 1];
      const actual = puntos[i];
      const siguiente = puntos[i + 1];

      const dx1 = actual.x - anterior.x;
      const dy1 = actual.y - anterior.y;
      const dx2 = siguiente.x - actual.x;
      const dy2 = siguiente.y - actual.y;

      const len1 = Math.hypot(dx1, dy1);
      const len2 = Math.hypot(dx2, dy2);
      if (len1 < 0.5 || len2 < 0.5) continue;

      const r = Math.min(radioBase, len1 / 2, len2 / 2);
      const p1x = actual.x - (dx1 / len1) * r;
      const p1y = actual.y - (dy1 / len1) * r;
      const p2x = actual.x + (dx2 / len2) * r;
      const p2y = actual.y + (dy2 / len2) * r;

      d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${actual.x.toFixed(1)} ${actual.y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
    }

    const ultimo = puntos[puntos.length - 1];
    d += ` L ${ultimo.x.toFixed(1)} ${ultimo.y.toFixed(1)}`;
    return d;
  }

  // Asigna carriles paralelos a saltos largos cuyos rangos de periodos se solapan.
  function asignarCarriles(saltos) {
    const ordenados = [...saltos].sort((a, b) => a.semOrigen - b.semOrigen || a.semDestino - b.semDestino);
    const intervalosPorCarril = [];

    for (const salto of ordenados) {
      let carrilAsignado = -1;
      for (let i = 0; i < intervalosPorCarril.length; i += 1) {
        const choca = intervalosPorCarril[i].some(
          (rango) => salto.semOrigen < rango.fin && rango.inicio < salto.semDestino
        );
        if (!choca) {
          carrilAsignado = i;
          break;
        }
      }
      if (carrilAsignado === -1) {
        carrilAsignado = intervalosPorCarril.length;
        intervalosPorCarril.push([]);
      }
      intervalosPorCarril[carrilAsignado].push({ inicio: salto.semOrigen, fin: salto.semDestino });
      salto.carril = carrilAsignado;
    }

    return intervalosPorCarril.length;
  }

  // Asigna carriles horizontales sin solapamiento a tramos dentro del mismo espacio entre periodos.
  function asignarCarrilesHorizontales(tramos) {
    const ordenados = [...tramos].sort(
      (a, b) => a.prioridad - b.prioridad || a.xMin - b.xMin || a.xMax - b.xMax
    );
    const intervalosPorCarril = [];

    for (const tramo of ordenados) {
      let carrilAsignado = -1;
      for (let i = 0; i < intervalosPorCarril.length; i += 1) {
        const choca = intervalosPorCarril[i].some(
          (rango) => tramo.xMin - 10 < rango.fin && rango.inicio < tramo.xMax + 10
        );
        if (!choca) {
          carrilAsignado = i;
          break;
        }
      }
      if (carrilAsignado === -1) {
        carrilAsignado = intervalosPorCarril.length;
        intervalosPorCarril.push([]);
      }
      intervalosPorCarril[carrilAsignado].push({ inicio: tramo.xMin, fin: tramo.xMax });
      tramo.carrilH = carrilAsignado;
    }

    return intervalosPorCarril.length;
  }

  // Registra un marcador de flecha por cada color de la paleta dentro de <defs>.
  function registrarMarcadoresColores() {
    const defs = svgLineas?.querySelector('defs');
    if (!defs) return;

    for (const [clave, hex] of Object.entries(COLORES_ARISTA)) {
      const id = `plan-flecha-color-${clave}`;
      if (defs.querySelector(`#${id}`)) continue;

      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
      marker.setAttribute('id', id);
      marker.setAttribute('markerUnits', 'userSpaceOnUse');
      marker.setAttribute('viewBox', '0 0 10 8');
      marker.setAttribute('markerWidth', '10');
      marker.setAttribute('markerHeight', '8');
      marker.setAttribute('refX', '8.5');
      marker.setAttribute('refY', '4');
      marker.setAttribute('orient', 'auto');

      const punta = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      punta.setAttribute('d', 'M 1 1 L 9 4 L 1 7 L 3 4 Z');
      punta.setAttribute('fill', hex);

      marker.appendChild(punta);
      defs.appendChild(marker);
    }
  }

  function redibujarLineas(animarCursoId) {
    grupoLineas.replaceChildren();

    if (!lineasHabilitadas() || malla.classList.contains('plan-malla--filtrada')) {
      return;
    }

    const cadenaHover = cursoHoverId ? obtenerCadena(cursoHoverId) : null;
    const mallaRect = malla.getBoundingClientRect();

    // Limites verticales de tarjetas por periodo para ubicar carriles horizontales en los huecos entre filas.
    const limitesPeriodo = new Map();
    for (const seccion of seccionesPeriodo) {
      const numero = Number(seccion.dataset.semestre);
      const cursosEl = seccion.querySelector('.plan-periodo__cursos');
      const cabeceraEl = seccion.querySelector('.plan-periodo__cabecera');
      if (!cursosEl || !cabeceraEl) continue;
      const cRect = cursosEl.getBoundingClientRect();
      const cabRect = cabeceraEl.getBoundingClientRect();
      limitesPeriodo.set(numero, {
        top: cRect.top - mallaRect.top,
        bottom: cRect.bottom - mallaRect.top,
        gridLeft: cRect.left - mallaRect.left,
        gridRight: cRect.right - mallaRect.left,
        gridWidth: cRect.width,
        cabRight: cabRect.right - mallaRect.left,
      });
    }

    const visibles = [];
    for (const { desde, hacia } of relaciones) {
      const aprobada = esAprobada(desde);
      const claveArista = `${desde}->${hacia}`;
      const esParteDeHover = Boolean(cadenaHover?.aristas.has(claveArista));
      if (!aprobada && !esParteDeHover) continue;

      const origenEl = tarjetaPorId.get(desde);
      const destinoEl = tarjetaPorId.get(hacia);
      if (!origenEl || !destinoEl) continue;

      const oRect = origenEl.getBoundingClientRect();
      const dRect = destinoEl.getBoundingClientRect();
      const semOrigen = Number(origenEl.dataset.periodo);
      const semDestino = Number(destinoEl.dataset.periodo);

      visibles.push({
        desde,
        hacia,
        aprobada,
        esParteDeHover,
        oRect,
        dRect,
        semOrigen,
        semDestino,
        distancia: semDestino - semOrigen,
        origenCentroX: oRect.left + oRect.width / 2 - mallaRect.left,
        salidaY: oRect.bottom - mallaRect.top,
        entradaX: dRect.left + dRect.width / 2 - mallaRect.left,
        entradaY: dRect.top - mallaRect.top - 1,
      });
    }

    if (visibles.length === 0) return;

    // Agrupa por asignatura origen: cada curso largo usa un unico tronco vertical (bus) con ramificaciones.
    const porOrigen = new Map();
    for (const item of visibles) {
      if (!porOrigen.has(item.desde)) {
        porOrigen.set(item.desde, {
          desde: item.desde,
          semOrigen: item.semOrigen,
          origenCentroX: item.origenCentroX,
          salidaY: item.salidaY,
          cortos: [],
          largos: [],
          ladoCorredor: null,
          carril: 0,
          canalX: 0,
          salidaCortoX: item.origenCentroX,
          salidaLargoX: item.origenCentroX,
        });
      }
      const grupo = porOrigen.get(item.desde);
      if (item.distancia <= 1) grupo.cortos.push(item);
      else grupo.largos.push(item);
    }

    // Decide corredor (izquierdo o derecho) por origen largo para equilibrar ambos lados sin cruces.
    const troncosIzquierda = [];
    const troncosDerecha = [];

    for (const grupo of porOrigen.values()) {
      if (grupo.largos.length === 0) continue;
      const lim = limitesPeriodo.get(grupo.semOrigen);
      const ratioOrigen = lim ? (grupo.origenCentroX - lim.gridLeft) / Math.max(1, lim.gridWidth) : 0.5;
      const promedioDestX =
        grupo.largos.reduce((acc, item) => acc + item.entradaX, 0) / grupo.largos.length;
      const ratioDest = lim ? (promedioDestX - lim.gridLeft) / Math.max(1, lim.gridWidth) : 0.5;
      const semMaxDestino = Math.max(...grupo.largos.map((item) => item.semDestino));

      const lado =
        (ratioOrigen >= 0.38 && ratioDest >= 0.42) || ratioOrigen >= 0.5 ? 'derecho' : 'izquierdo';
      grupo.ladoCorredor = lado;
      grupo.semDestino = semMaxDestino;

      if (lado === 'derecho') troncosDerecha.push(grupo);
      else troncosIzquierda.push(grupo);
    }

    const totalCarrilesIzq = asignarCarriles(troncosIzquierda);
    const totalCarrilesDer = asignarCarriles(troncosDerecha);

    // Calcula la coordenada X de cada tronco vertical con amplia separacion entre carriles.
    for (const grupo of porOrigen.values()) {
      if (!grupo.ladoCorredor) continue;
      const lim = limitesPeriodo.get(grupo.semOrigen);
      if (!lim) continue;

      if (grupo.ladoCorredor === 'derecho') {
        const paso = Math.min(14, 46 / Math.max(1, totalCarrilesDer));
        grupo.canalX = lim.gridRight + 16 + grupo.carril * paso;
      } else {
        const bordeIzq = lim.cabRight + 10;
        const bordeDer = lim.gridLeft - 14;
        const anchoDisponible = Math.max(14, bordeDer - bordeIzq);
        const centroCorredor = (bordeIzq + bordeDer) / 2;
        const paso = Math.min(13, anchoDisponible / Math.max(1, totalCarrilesIzq));
        const desplazamiento = (grupo.carril - (totalCarrilesIzq - 1) / 2) * paso;
        grupo.canalX = Math.min(bordeDer, Math.max(bordeIzq, centroCorredor + desplazamiento));
      }
    }

    // Separa entradas cuando un curso destino tiene multiples requisitos visibles (ordenado por lado de llegada).
    const porDestino = new Map();
    for (const item of visibles) {
      if (!porDestino.has(item.hacia)) porDestino.set(item.hacia, []);
      porDestino.get(item.hacia).push(item);
    }

    for (const lista of porDestino.values()) {
      if (lista.length <= 1) continue;
      lista.sort((a, b) => {
        const gA = porOrigen.get(a.desde);
        const gB = porOrigen.get(b.desde);
        const xA = a.distancia > 1 && gA ? gA.canalX : a.origenCentroX;
        const xB = b.distancia > 1 && gB ? gB.canalX : b.origenCentroX;
        return xA - xB || a.semOrigen - b.semOrigen;
      });
      const margen = Math.min(20, lista[0].dRect.width * 0.22);
      lista.forEach((item, idx) => {
        const t = (idx / (lista.length - 1)) * 2 - 1;
        item.entradaX += t * margen;
      });
    }

    // Separa ligeramente la salida corta de la salida larga cuando un mismo origen tiene ambas.
    for (const grupo of porOrigen.values()) {
      if (grupo.cortos.length > 0 && grupo.largos.length > 0) {
        const promedioCortoX =
          grupo.cortos.reduce((acc, item) => acc + item.entradaX, 0) / grupo.cortos.length;
        if (grupo.canalX >= promedioCortoX) {
          grupo.salidaCortoX = grupo.origenCentroX - 12;
          grupo.salidaLargoX = grupo.origenCentroX + 12;
        } else {
          grupo.salidaLargoX = grupo.origenCentroX - 12;
          grupo.salidaCortoX = grupo.origenCentroX + 12;
        }
      }
    }

    // Empaqueta los tramos horizontales dentro de cada hueco entre periodos para evitar amontonamiento.
    const tramosPorHueco = new Map();
    const registrarTramo = (hueco, tramo) => {
      if (!tramosPorHueco.has(hueco)) tramosPorHueco.set(hueco, []);
      tramosPorHueco.get(hueco).push(tramo);
      return tramo;
    };

    const ySalidaPorOrigen = new Map();
    const yCortoPorOrigen = new Map();
    const yEntradaPorOrigenFila = new Map();

    for (const grupo of porOrigen.values()) {
      if (grupo.largos.length > 0) {
        const tramo = registrarTramo(grupo.semOrigen, {
          prioridad: 0,
          xMin: Math.min(grupo.salidaLargoX, grupo.canalX),
          xMax: Math.max(grupo.salidaLargoX, grupo.canalX),
          carrilH: 0,
        });
        ySalidaPorOrigen.set(grupo.desde, tramo);

        const porFilaDest = new Map();
        for (const item of grupo.largos) {
          if (!porFilaDest.has(item.semDestino)) porFilaDest.set(item.semDestino, []);
          porFilaDest.get(item.semDestino).push(item);
        }

        for (const [semDest, destinos] of porFilaDest.entries()) {
          const xs = [grupo.canalX, ...destinos.map((d) => d.entradaX)];
          const tramoEntrada = registrarTramo(semDest - 1, {
            prioridad: 2,
            xMin: Math.min(...xs),
            xMax: Math.max(...xs),
            carrilH: 0,
          });
          yEntradaPorOrigenFila.set(`${grupo.desde}@${semDest}`, tramoEntrada);
        }
      }

      if (grupo.cortos.length > 0) {
        const esRectoUnico =
          grupo.cortos.length === 1 &&
          Math.abs(grupo.salidaCortoX - grupo.cortos[0].entradaX) < 12;
        if (!esRectoUnico) {
          const xs = [grupo.salidaCortoX, ...grupo.cortos.map((c) => c.entradaX)];
          const tramoCorto = registrarTramo(grupo.semOrigen, {
            prioridad: 1,
            xMin: Math.min(...xs),
            xMax: Math.max(...xs),
            carrilH: 0,
          });
          yCortoPorOrigen.set(grupo.desde, tramoCorto);
        }
      }
    }

    // Asigna la coordenada Y real de cada tramo horizontal aprovechando todo el espacio entre filas.
    for (const [hueco, tramos] of tramosPorHueco.entries()) {
      const totalLanes = asignarCarrilesHorizontales(tramos);
      const limArriba = limitesPeriodo.get(hueco);
      const limAbajo = limitesPeriodo.get(hueco + 1);
      if (!limArriba || !limAbajo) continue;

      const bandaTop = limArriba.bottom + 11;
      const bandaBottom = limAbajo.top - 14;
      const disponible = Math.max(12, bandaBottom - bandaTop);
      const paso = totalLanes > 1 ? Math.min(13, disponible / (totalLanes - 1)) : 0;
      const altoTotal = paso * Math.max(0, totalLanes - 1);
      const inicio = bandaTop + (disponible - altoTotal) / 2;

      for (const tramo of tramos) {
        if (totalLanes === 1) {
          tramo.y =
            tramo.prioridad === 0
              ? bandaTop + disponible * 0.34
              : tramo.prioridad === 2
                ? bandaTop + disponible * 0.68
                : bandaTop + disponible * 0.5;
        } else {
          tramo.y = inicio + tramo.carrilH * paso;
        }
      }
    }

    const agregarPath = (d, opciones) => {
      if (!d) return;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      path.setAttribute('class', opciones.clases.join(' '));
      if (opciones.colorHex) path.style.stroke = opciones.colorHex;
      if (opciones.marcador) path.setAttribute('marker-end', opciones.marcador);
      grupoLineas.appendChild(path);

      if (opciones.animar) {
        const longitud = path.getTotalLength();
        path.style.setProperty('--longitud-linea', String(longitud));
        path.style.strokeDasharray = String(longitud);
        path.style.strokeDashoffset = String(longitud);
        path.getBoundingClientRect();
        path.classList.add('plan-malla__linea--animando');
      }
    };

    const agregarNodo = (x, y, opciones) => {
      const punto = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      punto.setAttribute('cx', x.toFixed(1));
      punto.setAttribute('cy', y.toFixed(1));
      punto.setAttribute('r', opciones.esHover ? '3.1' : '2.7');
      punto.setAttribute('class', opciones.clasesNodo.join(' '));
      if (opciones.colorHex) punto.style.fill = opciones.colorHex;
      grupoLineas.appendChild(punto);
    };

    // Dibuja el arbol limpio (tronco + ramas sin doble trazo) para un subconjunto de aristas de un origen.
    const dibujarArbolOrigen = (grupo, aristasCortas, aristasLargas, esHover) => {
      if (aristasCortas.length === 0 && aristasLargas.length === 0) return;

      const color = obtenerColorOrigen(grupo.desde);
      const clases = ['plan-malla__linea'];
      const clasesNodo = ['plan-malla__nodo'];
      let marcador = 'url(#plan-flecha-base)';
      let colorHex = null;

      if (esHover) {
        clases.push('plan-malla__linea--activa');
        clasesNodo.push('plan-malla__nodo--activa');
        marcador = 'url(#plan-flecha-activa)';
      } else {
        clases.push('plan-malla__linea--aprobada');
        clasesNodo.push('plan-malla__nodo--aprobada');
        colorHex = color.hex;
        marcador = `url(#plan-flecha-color-${color.clave})`;
        if (cadenaHover) {
          clases.push('plan-malla__linea--atenuada');
          clasesNodo.push('plan-malla__nodo--atenuada');
        }
      }

      const opcionesBase = {
        clases,
        clasesNodo,
        colorHex,
        esHover,
        animar: Boolean(animarCursoId && animarCursoId === grupo.desde && !esHover),
      };

      // 1) Ramas cortas (periodo siguiente)
      if (aristasCortas.length === 1) {
        const dest = aristasCortas[0];
        if (Math.abs(grupo.salidaCortoX - dest.entradaX) < 12) {
          const d = `M ${grupo.salidaCortoX.toFixed(1)} ${grupo.salidaY.toFixed(1)} L ${dest.entradaX.toFixed(1)} ${dest.entradaY.toFixed(1)}`;
          agregarPath(d, { ...opcionesBase, marcador });
        } else {
          const yBus = yCortoPorOrigen.get(grupo.desde)?.y ?? (grupo.salidaY + dest.entradaY) / 2;
          const d = construirPathRedondeado([
            { x: grupo.salidaCortoX, y: grupo.salidaY },
            { x: grupo.salidaCortoX, y: yBus },
            { x: dest.entradaX, y: yBus },
            { x: dest.entradaX, y: dest.entradaY },
          ]);
          agregarPath(d, { ...opcionesBase, marcador });
        }
      } else if (aristasCortas.length > 1) {
        const yBus = yCortoPorOrigen.get(grupo.desde)?.y ?? (grupo.salidaY + aristasCortas[0].entradaY) / 2;
        const sx = grupo.salidaCortoX;
        const ordenadas = [...aristasCortas].sort((a, b) => a.entradaX - b.entradaX);
        const izq = ordenadas.filter((d) => d.entradaX < sx - 4);
        const der = ordenadas.filter((d) => d.entradaX > sx + 4);
        const centro = ordenadas.filter((d) => Math.abs(d.entradaX - sx) <= 4);

        const extIzq = izq.length > 0 ? izq[0] : null;
        const extDer = der.length > 0 ? der[der.length - 1] : null;

        if (extIzq && extDer) {
          // Tronco central hacia el punto de derivacion, con ramas hacia ambos extremos.
          agregarPath(`M ${sx.toFixed(1)} ${grupo.salidaY.toFixed(1)} L ${sx.toFixed(1)} ${yBus.toFixed(1)}`, {
            ...opcionesBase,
            marcador: null,
          });
          agregarNodo(sx, yBus, opcionesBase);

          agregarPath(
            construirPathRedondeado([
              { x: sx, y: yBus },
              { x: extIzq.entradaX, y: yBus },
              { x: extIzq.entradaX, y: extIzq.entradaY },
            ]),
            { ...opcionesBase, marcador }
          );
          agregarPath(
            construirPathRedondeado([
              { x: sx, y: yBus },
              { x: extDer.entradaX, y: yBus },
              { x: extDer.entradaX, y: extDer.entradaY },
            ]),
            { ...opcionesBase, marcador }
          );

          for (const d of [...izq.slice(1), ...centro, ...der.slice(0, -1)]) {
            if (Math.abs(d.entradaX - sx) > 4) agregarNodo(d.entradaX, yBus, opcionesBase);
            agregarPath(`M ${d.entradaX.toFixed(1)} ${yBus.toFixed(1)} L ${d.entradaX.toFixed(1)} ${d.entradaY.toFixed(1)}`, {
              ...opcionesBase,
              marcador,
            });
          }
        } else {
          const extremo = extDer || extIzq || ordenadas[0];
          agregarPath(
            construirPathRedondeado([
              { x: sx, y: grupo.salidaY },
              { x: sx, y: yBus },
              { x: extremo.entradaX, y: yBus },
              { x: extremo.entradaX, y: extremo.entradaY },
            ]),
            { ...opcionesBase, marcador }
          );

          for (const d of ordenadas) {
            if (d === extremo) continue;
            agregarNodo(d.entradaX, yBus, opcionesBase);
            agregarPath(`M ${d.entradaX.toFixed(1)} ${yBus.toFixed(1)} L ${d.entradaX.toFixed(1)} ${d.entradaY.toFixed(1)}`, {
              ...opcionesBase,
              marcador,
            });
          }
        }
      }

      // 2) Arbol largo (unico tronco vertical por corredor + derivaciones limpias por periodo)
      if (aristasLargas.length > 0) {
        const ySalida = ySalidaPorOrigen.get(grupo.desde)?.y ?? grupo.salidaY + 14;
        const porFilaDest = new Map();
        for (const item of aristasLargas) {
          if (!porFilaDest.has(item.semDestino)) porFilaDest.set(item.semDestino, []);
          porFilaDest.get(item.semDestino).push(item);
        }

        const filasOrdenadas = Array.from(porFilaDest.keys()).sort((a, b) => a - b);
        const ultimaFila = filasOrdenadas[filasOrdenadas.length - 1];

        for (const fila of filasOrdenadas) {
          const destinos = porFilaDest.get(fila);
          const yEnt = yEntradaPorOrigenFila.get(`${grupo.desde}@${fila}`)?.y ?? destinos[0].entradaY - 18;
          // El destino mas alejado del corredor define el alcance de la rama horizontal en esa fila.
          const porDistancia = [...destinos].sort(
            (a, b) => Math.abs(b.entradaX - grupo.canalX) - Math.abs(a.entradaX - grupo.canalX)
          );
          const lejano = porDistancia[0];

          if (fila === ultimaFila) {
            // El tronco principal recorre desde el origen hasta el destino mas profundo con curvas suaves.
            const dTronco = construirPathRedondeado([
              { x: grupo.salidaLargoX, y: grupo.salidaY },
              { x: grupo.salidaLargoX, y: ySalida },
              { x: grupo.canalX, y: ySalida },
              { x: grupo.canalX, y: yEnt },
              { x: lejano.entradaX, y: yEnt },
              { x: lejano.entradaX, y: lejano.entradaY },
            ]);
            agregarPath(dTronco, { ...opcionesBase, marcador });
          } else {
            // Derivacion en T desde el tronco vertical hacia esta fila intermedia.
            agregarNodo(grupo.canalX, yEnt, opcionesBase);
            const dRama = construirPathRedondeado([
              { x: grupo.canalX, y: yEnt },
              { x: lejano.entradaX, y: yEnt },
              { x: lejano.entradaX, y: lejano.entradaY },
            ]);
            agregarPath(dRama, { ...opcionesBase, marcador });
          }

          // Destinos adicionales en la misma fila cuelgan verticalmente de la misma rama horizontal.
          for (const extra of porDistancia.slice(1)) {
            agregarNodo(extra.entradaX, yEnt, opcionesBase);
            agregarPath(
              `M ${extra.entradaX.toFixed(1)} ${yEnt.toFixed(1)} L ${extra.entradaX.toFixed(1)} ${extra.entradaY.toFixed(1)}`,
              { ...opcionesBase, marcador }
            );
          }
        }
      }
    };

    // Capa 1: arboles de asignaturas aprobadas.
    for (const grupo of porOrigen.values()) {
      const cortosAprob = grupo.cortos.filter((item) => item.aprobada);
      const largosAprob = grupo.largos.filter((item) => item.aprobada);
      dibujarArbolOrigen(grupo, cortosAprob, largosAprob, false);
    }

    // Capa 2: cadena activa bajo hover (dibujada encima en dorado siguiendo el mismo trazado).
    if (cadenaHover) {
      for (const grupo of porOrigen.values()) {
        const cortosHover = grupo.cortos.filter((item) => item.esParteDeHover);
        const largosHover = grupo.largos.filter((item) => item.esParteDeHover);
        dibujarArbolOrigen(grupo, cortosHover, largosHover, true);
      }
    }
  }

  function aplicarResaltadoCadena(cursoId) {
    cursoHoverId = cursoId;

    if (!cursoId || !lineasHabilitadas() || malla.classList.contains('plan-malla--filtrada')) {
      for (const tarjeta of tarjetas) {
        tarjeta.classList.remove('plan-curso--cadena', 'plan-curso--atenuada');
      }
      redibujarLineas(false);
      return;
    }

    const { nodos, aristas } = obtenerCadena(cursoId);
    if (aristas.size === 0) {
      cursoHoverId = null;
      return;
    }

    for (const tarjeta of tarjetas) {
      const id = tarjeta.dataset.cursoId;
      const enCadena = nodos.has(id);
      tarjeta.classList.toggle('plan-curso--cadena', enCadena && id !== cursoId);
      tarjeta.classList.toggle('plan-curso--atenuada', !enCadena);
    }

    redibujarLineas(false);
  }

  // ---------- Modal accesible ----------
  function refrescarModal(tarjeta) {
    const id = tarjeta.dataset.cursoId;
    const esPractica = tarjeta.dataset.practica === 'true';
    const esElectiva = tarjeta.dataset.electiva === 'true';
    const aprobada = esAprobada(id);
    const disponible = esDisponible(tarjeta);

    modalPeriodo.textContent = esPractica
      ? `Período ${tarjeta.dataset.periodoRomano} · Culminación`
      : `Período ${tarjeta.dataset.periodoRomano}`;

    modalEstado.className = 'plan-modal__estado';
    if (aprobada) {
      modalEstado.textContent = 'Aprobada';
      modalEstado.classList.add('plan-modal__estado--aprobada');
    } else if (disponible) {
      modalEstado.textContent = 'Disponible';
    } else {
      modalEstado.textContent = 'Requiere previa';
      modalEstado.classList.add('plan-modal__estado--bloqueada');
    }

    modalNombre.textContent = tarjeta.dataset.nombre;
    if (esPractica) {
      modalCreditos.textContent = 'Etapa final del plan académico';
    } else if (esElectiva) {
      modalCreditos.textContent = 'Asignatura electiva';
    } else if (Number(tarjeta.dataset.creditos) === 0) {
      const nombre = tarjeta.dataset.nombre || '';
      modalCreditos.textContent = nombre.startsWith('Seminario')
        ? 'Seminario · Sin créditos académicos'
        : nombre.startsWith('Coprogramática')
          ? 'Actividad coprogramática · Sin créditos académicos'
          : 'Requisito institucional · Sin créditos académicos';
    } else {
      modalCreditos.textContent = `${tarjeta.dataset.creditos} créditos académicos`;
    }

    modalRequisito.replaceChildren();
    const requisitos = parsearJsonSeguro(tarjeta.dataset.requisitos);
    const reqPorcentaje = Number(tarjeta.dataset.requisitoPorcentaje) || 0;
    const reqNombre = tarjeta.dataset.requisitoNombre;
    const totalRequisitos = requisitos.length + (reqPorcentaje > 0 ? 1 : 0);

    if (modalRequisitoEtiqueta) {
      modalRequisitoEtiqueta.textContent = totalRequisitos > 1 ? 'Requisitos previos' : 'Requisito previo';
    }

    if (totalRequisitos > 0) {
      for (const req of requisitos) {
        const etiquetaReq = document.createElement('span');
        etiquetaReq.className = 'plan-modal__chip';
        etiquetaReq.textContent = `${req.nombre} (Período ${req.periodoRomano})`;
        modalRequisito.appendChild(etiquetaReq);
      }
      if (reqPorcentaje > 0) {
        const chipPorcentaje = document.createElement('span');
        chipPorcentaje.className = 'plan-modal__chip plan-modal__chip--porcentaje';
        chipPorcentaje.textContent = `${reqPorcentaje}% de la carrera aprobada`;
        modalRequisito.appendChild(chipPorcentaje);
      }
    } else if (reqNombre) {
      modalRequisito.textContent = reqNombre;
    } else {
      modalRequisito.textContent = 'Sin requisito previo';
    }

    const desbloquea = parsearJsonSeguro(tarjeta.dataset.desbloquea);
    modalDesbloquea.replaceChildren();

    if (desbloquea.length > 0) {
      modalBloqueDesbloquea.hidden = false;
      for (const item of desbloquea) {
        const chip = document.createElement('span');
        chip.className = 'plan-modal__chip';
        chip.textContent = `${item.nombre} (${item.periodoRomano})`;
        modalDesbloquea.appendChild(chip);
      }
    } else {
      modalBloqueDesbloquea.hidden = true;
    }

    const correqNombre = tarjeta.dataset.correquisitoNombre;
    if (modalBloqueCorrequisito && modalCorrequisito) {
      if (correqNombre) {
        modalBloqueCorrequisito.hidden = false;
        modalCorrequisito.textContent = `Al llevar ${tarjeta.dataset.nombre} debes llevar también ${correqNombre}; al marcar una se selecciona automáticamente la otra.`;
      } else {
        modalBloqueCorrequisito.hidden = true;
      }
    }

    modalToggle.disabled = !aprobada && !disponible;
    modalToggle.textContent = aprobada
      ? 'Quitar de aprobadas'
      : disponible
        ? 'Marcar como aprobada'
        : 'Bloqueada · Requiere previa';
    modalToggle.classList.toggle('plan-modal__toggle--aprobada', aprobada);
    modalToggle.classList.toggle('plan-modal__toggle--bloqueada', !aprobada && !disponible);
  }

  function abrirModal(tarjeta, disparador) {
    cursoModalId = tarjeta.dataset.cursoId;
    disparadorModal = disparador || null;
    refrescarModal(tarjeta);
    modal.hidden = false;
    modalDialogo.focus();
  }

  function cerrarModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    cursoModalId = null;
    if (disparadorModal) {
      disparadorModal.focus();
      disparadorModal = null;
    }
  }

  let avisoTimer;
  function mostrarAviso(mensaje) {
    if (!avisoEl) return;
    window.clearTimeout(avisoTimer);
    avisoEl.textContent = mensaje;
    avisoEl.hidden = false;
    avisoTimer = window.setTimeout(() => {
      avisoEl.hidden = true;
    }, 4500);
  }

  function alternarAprobacion(cursoId) {
    const tarjeta = tarjetaPorId.get(cursoId);
    if (!tarjeta) return;
    const correqId = tarjeta.dataset.correquisitoId;
    const marcando = !esAprobada(cursoId);

    if (marcando) {
      if (!esDisponible(tarjeta)) {
        mostrarAviso(obtenerMotivoBloqueo(tarjeta));
        return;
      }
      avance[cursoId] = true;
      if (correqId) avance[correqId] = true;
    } else {
      delete avance[cursoId];
      if (correqId) delete avance[correqId];
    }

    const excluidas = new Set([cursoId]);
    if (correqId) excluidas.add(correqId);
    const cascada = marcando ? [] : limpiarAvanceInvalido(excluidas);

    guardarAvance(avance);
    actualizarEstadosTarjetas();
    aplicarFiltros();
    redibujarLineas(marcando ? cursoId : false);

    if (marcando && correqId) {
      const nombre = tarjeta.dataset.nombre;
      const correqNombre = tarjeta.dataset.correquisitoNombre;
      mostrarAviso(`Al llevar ${nombre} también debes llevar ${correqNombre} (ambas marcadas).`);
    } else if (!marcando && (correqId || cascada.length > 0)) {
      const nombre = tarjeta.dataset.nombre;
      const partes = [];
      if (correqId) {
        partes.push(`junto con ${tarjeta.dataset.correquisitoNombre}`);
      }
      if (cascada.length > 0) {
        partes.push(`y ${cascada.length} dependiente(s) (${cascada.join(', ')})`);
      }
      mostrarAviso(`Se desmarcó ${nombre} ${partes.join(' ')}.`);
    }

    if (cursoModalId && tarjetaPorId.has(cursoModalId)) {
      refrescarModal(tarjetaPorId.get(cursoModalId));
    }
  }

  // ---------- Eventos ----------
  for (const tarjeta of tarjetas) {
    const id = tarjeta.dataset.cursoId;
    const trigger = tarjeta.querySelector('.plan-curso__trigger');
    const check = tarjeta.querySelector('.plan-curso__check');

    trigger.addEventListener('click', () => abrirModal(tarjeta, trigger));
    check.addEventListener('click', () => alternarAprobacion(id));

    tarjeta.addEventListener('mouseenter', () => aplicarResaltadoCadena(id));
    tarjeta.addEventListener('mouseleave', () => aplicarResaltadoCadena(null));
  }

  for (const boton of botonesVista) {
    boton.addEventListener('click', () => {
      vistaPreferida = boton.dataset.vista === 'mapa' ? 'mapa' : 'lista';
      try {
        localStorage.setItem(STORAGE_VISTA, vistaPreferida);
      } catch {
        // Sin acceso a localStorage.
      }
      aplicarVista();
      redibujarLineas(false);
    });
  }

  for (const boton of botonesFiltro) {
    boton.addEventListener('click', () => {
      filtroActivo = boton.dataset.filtro;
      sincronizarBotonesFiltro();
      aplicarFiltros();
    });
  }

  inputBusqueda.addEventListener('input', () => {
    textoBusqueda = inputBusqueda.value;
    botonLimpiarBusqueda.hidden = textoBusqueda.length === 0;
    aplicarFiltros();
  });

  botonLimpiarBusqueda.addEventListener('click', () => {
    textoBusqueda = '';
    inputBusqueda.value = '';
    botonLimpiarBusqueda.hidden = true;
    aplicarFiltros();
    inputBusqueda.focus();
  });

  botonVacioLimpiar.addEventListener('click', () => {
    filtroActivo = 'todas';
    textoBusqueda = '';
    inputBusqueda.value = '';
    botonLimpiarBusqueda.hidden = true;
    sincronizarBotonesFiltro();
    aplicarFiltros();
  });

  botonReiniciar.addEventListener('click', () => {
    avance = {};
    guardarAvance(avance);
    actualizarEstadosTarjetas();
    aplicarFiltros();
  });

  for (const punto of puntosTimeline) {
    punto.addEventListener('click', () => {
      const numero = punto.dataset.semestre;
      const seccion = document.querySelector(`.plan-periodo[data-semestre="${numero}"]`);
      if (!seccion) return;

      if (seccion.classList.contains('plan-periodo--oculto')) {
        filtroActivo = 'todas';
        textoBusqueda = '';
        inputBusqueda.value = '';
        botonLimpiarBusqueda.hidden = true;
        sincronizarBotonesFiltro();
        aplicarFiltros();
      }

      seccion.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  modalCerrar.addEventListener('click', cerrarModal);
  modal.addEventListener('click', (evento) => {
    if (evento.target === modal) cerrarModal();
  });
  modalToggle.addEventListener('click', () => {
    if (cursoModalId) alternarAprobacion(cursoModalId);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !modal.hidden) cerrarModal();
  });

  // Sombra sutil cuando la barra sticky se despega del hero.
  const actualizarSombraSticky = () => {
    if (!controles) return;
    controles.classList.toggle('plan-controles--fijado', controles.getBoundingClientRect().top <= 1);
  };
  window.addEventListener('scroll', actualizarSombraSticky, { passive: true });

  // Marca en el timeline el periodo visible al hacer scroll.
  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.find((e) => e.isIntersecting);
        if (!visible) return;
        const numero = visible.target.dataset.semestre;
        for (const punto of puntosTimeline) {
          punto.classList.toggle('plan-timeline__punto--activo', punto.dataset.semestre === numero);
        }
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0.05 }
    );
    for (const seccion of seccionesPeriodo) observador.observe(seccion);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      aplicarVista();
      redibujarLineas(false);
    }, 140);
  });

  // Inicializacion
  registrarMarcadoresColores();
  if (limpiarAvanceInvalido().length > 0) {
    guardarAvance(avance);
  }
  aplicarVista();
  actualizarEstadosTarjetas();
  aplicarFiltros();
  actualizarSombraSticky();
}
