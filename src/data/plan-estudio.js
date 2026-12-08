// Datos oficiales del Plan de Estudio de Licenciatura en Gestión Estratégica de Empresas UNICAH.
// Fuente: malla curricular oficial UNICAH (72 asignaturas: 60 de carrera + 4 módulos de inglés + 4 seminarios + 3 coprogramáticas + Trabajo Educativo Social, más 3 electivas en 12 períodos + Período XIII Práctica Profesional Supervisada).
// Editar aquí actualiza automáticamente la página, contadores, requisitos y pruebas.

const periodosBase = [
  {
    numero: 1,
    romano: 'I',
    cursos: [
      { id: 'espanol', nombre: 'Español', creditos: 3 },
      { id: 'matematicas', nombre: 'Matemáticas', creditos: 4 },
      { id: 'sociologia', nombre: 'Sociología', creditos: 3 },
      { id: 'informatica-1', nombre: 'Informática I', creditos: 3 },
      { id: 'filosofia', nombre: 'Filosofía', creditos: 3 },
      { id: 'seminario-iniciacion', nombre: 'Seminario de Iniciación', creditos: 0 },
    ],
  },
  {
    numero: 2,
    romano: 'II',
    cursos: [
      { id: 'expresion-oral-escrita', nombre: 'Expresión Oral y Escrita', creditos: 3, requisitosIds: ['espanol'] },
      { id: 'contabilidad-1', nombre: 'Contabilidad I', creditos: 3, requisitosIds: ['matematicas'] },
      { id: 'pre-calculo', nombre: 'Pre-Cálculo', creditos: 4, requisitosIds: ['matematicas'] },
      { id: 'informatica-2', nombre: 'Informática II', creditos: 3, requisitosIds: ['informatica-1'] },
      { id: 'hombre-frente-vida', nombre: 'El Hombre Frente a la Vida', creditos: 3 },
      { id: 'ingles-1', nombre: 'Módulo I Inglés', creditos: 6 },
      { id: 'seminario-padres', nombre: 'Seminario de Padres', creditos: 0 },
      { id: 'coprogramatica-1', nombre: 'Coprogramática I', creditos: 0 },
    ],
  },
  {
    numero: 3,
    romano: 'III',
    cursos: [
      { id: 'estadistica-1', nombre: 'Estadística I', creditos: 4, requisitosIds: ['matematicas'] },
      { id: 'contabilidad-2', nombre: 'Contabilidad II', creditos: 3, requisitosIds: ['contabilidad-1'] },
      { id: 'ciencias-tecnologia', nombre: 'Ciencias y Tecnología', creditos: 3 },
      { id: 'administracion-1', nombre: 'Administración I', creditos: 3 },
      { id: 'historia-honduras', nombre: 'Historia de Honduras', creditos: 3 },
      { id: 'electiva-1', nombre: 'Electiva I', creditos: null, esElectiva: true },
      { id: 'ingles-2', nombre: 'Módulo II Inglés', creditos: 6, requisitosIds: ['ingles-1'] },
      { id: 'coprogramatica-2', nombre: 'Coprogramática II', creditos: 0 },
    ],
  },
  {
    numero: 4,
    romano: 'IV',
    cursos: [
      {
        id: 'metodos-tecnicas-investigacion',
        nombre: 'Métodos y Técnicas de Investigación',
        creditos: 3,
        requisitosIds: ['estadistica-1'],
      },
      {
        id: 'contabilidad-administrativa-1',
        nombre: 'Contabilidad Administrativa I',
        creditos: 3,
        requisitosIds: ['contabilidad-2'],
      },
      { id: 'matematicas-financiera', nombre: 'Matemáticas Financiera', creditos: 3, requisitosIds: ['matematicas'] },
      { id: 'administracion-2', nombre: 'Administración II', creditos: 3, requisitosIds: ['administracion-1'] },
      { id: 'psicologia-empresarial', nombre: 'Psicología Empresarial', creditos: 3, requisitosIds: ['administracion-1'] },
      { id: 'ingles-3', nombre: 'Módulo III Inglés', creditos: 6, requisitosIds: ['ingles-2'] },
      { id: 'coprogramatica-3', nombre: 'Coprogramática III', creditos: 0 },
    ],
  },
  {
    numero: 5,
    romano: 'V',
    cursos: [
      { id: 'estadistica-2', nombre: 'Estadística II', creditos: 4, requisitosIds: ['estadistica-1'] },
      {
        id: 'contabilidad-administrativa-2',
        nombre: 'Contabilidad Administrativa II',
        creditos: 3,
        requisitosIds: ['contabilidad-administrativa-1'],
      },
      {
        id: 'administracion-financiera-1',
        nombre: 'Administración Financiera I',
        creditos: 3,
        requisitosIds: ['contabilidad-administrativa-1', 'matematicas-financiera'],
      },
      { id: 'mercadotecnia-1', nombre: 'Mercadotecnia I', creditos: 3, requisitosIds: ['administracion-1'] },
      {
        id: 'administracion-recursos-humanos',
        nombre: 'Administración de Recursos Humanos',
        creditos: 3,
        requisitosIds: ['administracion-1'],
      },
      { id: 'ingles-4', nombre: 'Módulo IV Inglés', creditos: 6, requisitosIds: ['ingles-3'] },
    ],
  },
  {
    numero: 6,
    romano: 'VI',
    cursos: [
      {
        id: 'investigacion-mercados-1',
        nombre: 'Investigación de Mercados I',
        creditos: 3,
        requisitosIds: ['estadistica-1'],
      },
      { id: 'microeconomia', nombre: 'Microeconomía', creditos: 3, requisitosIds: ['matematicas'] },
      {
        id: 'administracion-financiera-2',
        nombre: 'Administración Financiera II',
        creditos: 3,
        requisitosIds: ['administracion-financiera-1'],
      },
      { id: 'legislacion-empresarial', nombre: 'Legislación Empresarial', creditos: 3, requisitosIds: ['administracion-1'] },
      {
        id: 'relaciones-trabajo-empresa',
        nombre: 'Relaciones de Trabajo en la Empresa',
        creditos: 3,
        requisitosIds: ['administracion-recursos-humanos'],
      },
      { id: 'electiva-2', nombre: 'Electiva II', creditos: null, esElectiva: true },
    ],
  },
  {
    numero: 7,
    romano: 'VII',
    cursos: [
      {
        id: 'investigacion-operaciones',
        nombre: 'Investigación de Operaciones Aplicada a la Administración',
        creditos: 3,
        requisitosIds: ['estadistica-2'],
      },
      { id: 'ventas', nombre: 'Ventas', creditos: 3, requisitosIds: ['investigacion-mercados-1'] },
      { id: 'macroeconomia', nombre: 'Macroeconomía', creditos: 3, requisitosIds: ['microeconomia'] },
      {
        id: 'mercados-financieros',
        nombre: 'Mercados Financieros',
        creditos: 3,
        requisitosIds: ['administracion-financiera-2'],
      },
      {
        id: 'comportamiento-humano-desarrollo-organizacional',
        nombre: 'Comportamiento Humano y Desarrollo Organizacional',
        creditos: 3,
      },
    ],
  },
  {
    numero: 8,
    romano: 'VIII',
    cursos: [
      {
        id: 'ingenieria-metodos-1',
        nombre: 'Ingeniería de Métodos I',
        creditos: 3,
        requisitosIds: ['estadistica-1'],
      },
      { id: 'publicidad-1', nombre: 'Publicidad I', creditos: 3, requisitosIds: ['investigacion-mercados-1'] },
      { id: 'finanzas-publicas', nombre: 'Finanzas Públicas', creditos: 3, requisitosIds: ['administracion-financiera-2'] },
      {
        id: 'negociacion-internacional-franquicias',
        nombre: 'Negociación Internacionales y Desarrollo de Franquicias',
        creditos: 3,
        requisitosIds: ['administracion-2'],
      },
      {
        id: 'proteccion-riesgo-empresarial',
        nombre: 'Protección y Riesgo Empresarial',
        creditos: 3,
        requisitosIds: ['legislacion-empresarial'],
      },
    ],
  },
  {
    numero: 9,
    romano: 'IX',
    cursos: [
      { id: 'gestion-calidad-total', nombre: 'Gestión de la Calidad Total', creditos: 3, requisitoPorcentaje: 60 },
      {
        id: 'administracion-produccion',
        nombre: 'Administración de la Producción',
        creditos: 3,
        requisitosIds: ['investigacion-operaciones'],
      },
      {
        id: 'administracion-instituciones-financieras',
        nombre: 'Administración de Instituciones Financieras',
        creditos: 3,
        requisitosIds: ['administracion-financiera-2'],
      },
      {
        id: 'comercio-internacional',
        nombre: 'Comercio Internacional',
        creditos: 3,
        requisitosIds: ['negociacion-internacional-franquicias'],
      },
      { id: 'ecologia-empresarial', nombre: 'Ecología Empresarial', creditos: 3, requisitoPorcentaje: 60 },
      { id: 'electiva-3', nombre: 'Electiva III', creditos: null, esElectiva: true },
    ],
  },
  {
    numero: 10,
    romano: 'X',
    cursos: [
      {
        id: 'control-estadistico-calidad',
        nombre: 'Control Estadístico de la Calidad',
        creditos: 3,
        requisitosIds: ['estadistica-1', 'gestion-calidad-total'],
      },
      {
        id: 'planeacion-estrategica',
        nombre: 'Planeación Estratégica',
        creditos: 3,
        requisitosIds: ['administracion-financiera-2'],
      },
      {
        id: 'gestion-estrategica-agroindustrias',
        nombre: 'Gestión Estratégica de Agroindustrias',
        creditos: 3,
        requisitosIds: ['administracion-financiera-2'],
      },
      {
        id: 'mercadotecnia-internacional',
        nombre: 'Mercadotecnia Internacional',
        creditos: 3,
        requisitosIds: ['comercio-internacional'],
      },
      {
        id: 'gestion-estrategica-empresas-turisticas',
        nombre: 'Gestión Estratégica de Empresas Turísticas',
        creditos: 3,
        requisitosIds: ['ecologia-empresarial'],
      },
    ],
  },
  {
    numero: 11,
    romano: 'XI',
    cursos: [
      {
        id: 'planeacion-diseno-modelo-calidad',
        nombre: 'Planeación y Diseño de un Modelo de Calidad',
        creditos: 3,
        requisitosIds: ['control-estadistico-calidad'],
      },
      {
        id: 'formulacion-evaluacion-proyectos',
        nombre: 'Formulación y Evaluación de Proyectos',
        creditos: 3,
        requisitoPorcentaje: 60,
      },
      {
        id: 'tecnicas-estrategias-negociacion',
        nombre: 'Técnicas y Estrategias de Negociación',
        creditos: 3,
        requisitosIds: ['administracion-financiera-2'],
      },
      {
        id: 'negocios-electronicos',
        nombre: 'Negocios Electrónicos',
        creditos: 3,
        requisitosIds: ['comercio-internacional'],
      },
      { id: 'doctrina-social-iglesia', nombre: 'Doctrina Social de la Iglesia', creditos: 3, requisitoPorcentaje: 60 },
      { id: 'seminario-vida-profesional', nombre: 'Seminario de la Vida Profesional', creditos: 0 },
    ],
  },
  {
    numero: 12,
    romano: 'XII',
    cursos: [
      { id: 'seminario-administracion', nombre: 'Seminario de Administración', creditos: 3, requisitoPorcentaje: 60 },
      {
        id: 'gerencia-estrategica-proyectos',
        nombre: 'Gerencia Estratégica de Proyectos',
        creditos: 3,
        requisitosIds: ['formulacion-evaluacion-proyectos'],
      },
      {
        id: 'gestion-estrategica-pymes',
        nombre: 'Gestión Estratégica de Pequeñas y Medianas Empresas',
        creditos: 3,
        requisitosIds: ['administracion-financiera-2'],
      },
      {
        id: 'gestion-estrategica-empresas',
        nombre: 'Gestión Estratégica de Empresas',
        creditos: 3,
        requisitosIds: ['administracion-financiera-2'],
      },
      { id: 'etica-profesional', nombre: 'Ética Profesional', creditos: 3, requisitoPorcentaje: 60 },
      { id: 'seminario-madurez', nombre: 'Seminario de Madurez', creditos: 0 },
      {
        id: 'trabajo-educativo-social',
        nombre: 'Trabajo Educativo Social',
        creditos: 0,
        requisitosIds: ['doctrina-social-iglesia'],
      },
    ],
  },
];

const practicaBase = {
  id: 'practica-profesional-supervisada',
  nombre: 'Práctica Profesional Supervisada',
  periodo: 13,
  periodoRomano: 'XIII',
  creditos: null,
  esPractica: true,
  esElectiva: false,
  descripcion:
    'Etapa culminante de la carrera donde aplicas tus conocimientos de finanzas, administración, negociación y desarrollo organizacional en un entorno empresarial real.',
};

const correquisitosPares = [
  ['hombre-frente-vida', 'seminario-padres'],
  ['doctrina-social-iglesia', 'seminario-vida-profesional'],
  ['etica-profesional', 'seminario-madurez'],
];

// Índice de cursos para resolver nombres de requisitos, correquisitos y materias desbloqueadas sin duplicar datos.
const indiceCursos = new Map();
const dependientesPorCurso = new Map();
const correquisitoPorCurso = new Map();

for (const periodo of periodosBase) {
  for (const curso of periodo.cursos) {
    indiceCursos.set(curso.id, {
      ...curso,
      periodo: periodo.numero,
      periodoRomano: periodo.romano,
    });
  }
}

for (const [idA, idB] of correquisitosPares) {
  const cursoA = indiceCursos.get(idA);
  const cursoB = indiceCursos.get(idB);
  if (!cursoA || !cursoB) continue;
  correquisitoPorCurso.set(idA, {
    id: cursoB.id,
    nombre: cursoB.nombre,
    periodoRomano: cursoB.periodoRomano,
  });
  correquisitoPorCurso.set(idB, {
    id: cursoA.id,
    nombre: cursoA.nombre,
    periodoRomano: cursoA.periodoRomano,
  });
}

for (const periodo of periodosBase) {
  for (const curso of periodo.cursos) {
    const reqIds = Array.isArray(curso.requisitosIds) ? curso.requisitosIds : [];
    for (const reqId of reqIds) {
      if (!dependientesPorCurso.has(reqId)) {
        dependientesPorCurso.set(reqId, []);
      }
      dependientesPorCurso.get(reqId).push({
        id: curso.id,
        nombre: curso.nombre,
        periodoRomano: periodo.romano,
      });
    }
  }
}

export const periodos = periodosBase.map((periodo) => {
  const cursos = periodo.cursos.map((curso) => {
    const reqIds = Array.isArray(curso.requisitosIds) ? curso.requisitosIds : [];
    const requisitos = reqIds
      .map((reqId) => indiceCursos.get(reqId))
      .filter(Boolean)
      .map((req) => ({
        id: req.id,
        nombre: req.nombre,
        periodoRomano: req.periodoRomano,
      }));
    const requisitoPorcentaje = Number(curso.requisitoPorcentaje) || 0;
    const desbloquea = dependientesPorCurso.get(curso.id) || [];
    const esElectiva = Boolean(curso.esElectiva);
    const creditosValor = Number(curso.creditos) || 0;

    let requisitoResumen = '';
    if (requisitos.length > 0 && requisitoPorcentaje > 0) {
      requisitoResumen = `${requisitos.map((r) => r.nombre).join(' + ')} + ${requisitoPorcentaje}% carrera`;
    } else if (requisitos.length > 0) {
      requisitoResumen = requisitos.map((r) => r.nombre).join(' + ');
    } else if (requisitoPorcentaje > 0) {
      requisitoResumen = `${requisitoPorcentaje}% de la carrera`;
    }

    const tieneRequisito = requisitos.length > 0 || requisitoPorcentaje > 0;
    const primerRequisito = requisitos[0] || null;
    const correquisito = correquisitoPorCurso.get(curso.id) || null;

    return {
      id: curso.id,
      nombre: curso.nombre,
      creditos: curso.creditos,
      creditosEtiqueta: esElectiva ? 'Electiva' : creditosValor === 0 ? 'Sin créditos' : `${curso.creditos} créditos`,
      periodo: periodo.numero,
      periodoRomano: periodo.romano,
      esPractica: false,
      esElectiva,
      requisitoId: primerRequisito ? primerRequisito.id : '',
      requisitoNombre: requisitoResumen,
      requisitoPeriodo: primerRequisito ? primerRequisito.periodoRomano : '',
      requisitosIds: requisitos.map((r) => r.id),
      requisitos,
      requisitosJson: JSON.stringify(requisitos),
      requisitoPorcentaje,
      tieneRequisitoPorcentaje: requisitoPorcentaje > 0,
      requisitoPorcentajeEtiqueta: requisitoPorcentaje > 0 ? `${requisitoPorcentaje}% carrera` : '',
      tieneRequisito,
      correquisitoId: correquisito ? correquisito.id : '',
      correquisitoNombre: correquisito ? correquisito.nombre : '',
      correquisitoPeriodo: correquisito ? correquisito.periodoRomano : '',
      tieneCorrequisito: Boolean(correquisito),
      desbloquea,
      tieneDesbloqueos: desbloquea.length > 0,
      cantidadDesbloquea: desbloquea.length,
      desbloqueaJson: JSON.stringify(desbloquea),
    };
  });

  const creditosPeriodo = cursos.reduce((suma, curso) => suma + (Number(curso.creditos) || 0), 0);

  return {
    numero: periodo.numero,
    romano: periodo.romano,
    etiqueta: `Período ${periodo.romano}`,
    creditosPeriodo,
    esSeisColumnas: cursos.length === 6,
    esSieteColumnas: cursos.length === 7,
    esOchoColumnas: cursos.length === 8,
    cursos,
  };
});

export const practica = {
  ...practicaBase,
  creditosEtiqueta: 'Etapa final',
  requisitoId: '',
  requisitoNombre: 'Haber aprobado las asignaturas del plan académico',
  requisitoPeriodo: 'I–XII',
  requisitosIds: [],
  requisitos: [],
  requisitosJson: '[]',
  requisitoPorcentaje: 0,
  tieneRequisitoPorcentaje: false,
  requisitoPorcentajeEtiqueta: '',
  tieneRequisito: true,
  correquisitoId: '',
  correquisitoNombre: '',
  correquisitoPeriodo: '',
  tieneCorrequisito: false,
  desbloquea: [],
  tieneDesbloqueos: false,
  cantidadDesbloquea: 0,
  desbloqueaJson: '[]',
};

const totalAsignaturas = periodos.reduce(
  (suma, periodo) => suma + periodo.cursos.filter((curso) => !curso.esElectiva).length,
  0
);
const totalElectivas = periodos.reduce(
  (suma, periodo) => suma + periodo.cursos.filter((curso) => curso.esElectiva).length,
  0
);
const totalCursosAcademicos = totalAsignaturas + totalElectivas;
const totalCreditos = periodos.reduce((suma, periodo) => suma + periodo.creditosPeriodo, 0);

export const timeline = [
  ...periodos.map((periodo) => ({
    numero: periodo.numero,
    romano: periodo.romano,
    etiqueta: `Período ${periodo.romano}`,
    esPractica: false,
  })),
  {
    numero: practica.periodo,
    romano: practica.periodoRomano,
    etiqueta: 'Período XIII · Práctica Profesional',
    esPractica: true,
  },
];

export const resumen = {
  titulo: 'Plan de Estudio',
  descripcion:
    'Ruta oficial de la Licenciatura en Gestión Estratégica de Empresas en la UNICAH: finanzas, administración, negociación y desarrollo organizacional, período por período.',
  heroImagen: 'img/galeria/hero-gestion.jpg',
  heroImagenAlt: 'Arquitectura universitaria y ejecutiva contemporánea en tonos azules',
  instruccion:
    'Toca una asignatura para ver sus créditos, requisitos y qué materias desbloquea. Usa el círculo para registrar tu avance.',
  totalAsignaturas,
  totalElectivas,
  totalCursosAcademicos,
  totalCreditos,
  totalPeriodosAcademicos: periodos.length,
  totalPeriodos: periodos.length + 1,
  duracionAnios: 4,
  cifras: [
    { valor: totalAsignaturas, etiqueta: 'Asignaturas oficiales' },
    { valor: totalCreditos, etiqueta: 'Créditos académicos' },
    { valor: '12 + I', etiqueta: 'Períodos y práctica' },
    { valor: '4 años', etiqueta: 'Duración estimada' },
  ],
};

export const planEstudio = {
  resumen,
  periodos,
  practica,
  timeline,
};
