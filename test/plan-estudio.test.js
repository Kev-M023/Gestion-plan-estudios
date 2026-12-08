import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import getPageContext from '../src/data/index.js';
import { periodos, practica, resumen, timeline } from '../src/data/plan-estudio.js';

const raiz = resolve(import.meta.dirname, '..');

test('la imagen de fondo del hero de plan de estudio existe en public/', () => {
  assert.ok(existsSync(resolve(raiz, 'public', resumen.heroImagen)), `no existe ${resumen.heroImagen}`);
});

test('el plan tiene 72 asignaturas, 3 electivas y 208 creditos', () => {
  assert.equal(periodos.length, 12);
  assert.equal(resumen.totalAsignaturas, 72);
  assert.equal(resumen.totalElectivas, 3);
  assert.equal(resumen.totalCursosAcademicos, 75);
  assert.equal(resumen.totalCreditos, 208);
  assert.equal(timeline.length, 13);
  assert.equal(practica.periodo, 13);
  assert.equal(practica.esPractica, true);

  const periodosSeis = periodos.filter((p) => p.esSeisColumnas).map((p) => p.romano);
  assert.deepEqual(periodosSeis, ['I', 'V', 'VI', 'IX', 'XI']);

  const periodosSiete = periodos.filter((p) => p.esSieteColumnas).map((p) => p.romano);
  assert.deepEqual(periodosSiete, ['IV', 'XII']);

  const periodosOcho = periodos.filter((p) => p.esOchoColumnas).map((p) => p.romano);
  assert.deepEqual(periodosOcho, ['II', 'III']);
});

test('todos los ids de asignaturas son unicos y cada requisito apunta a un periodo anterior', () => {
  const mapa = new Map();
  for (const periodo of periodos) {
    for (const curso of periodo.cursos) {
      assert.ok(!mapa.has(curso.id), `id duplicado: ${curso.id}`);
      mapa.set(curso.id, curso);
    }
  }

  let totalAristas = 0;
  for (const curso of mapa.values()) {
    for (const reqId of curso.requisitosIds) {
      totalAristas += 1;
      const req = mapa.get(reqId);
      assert.ok(req, `requisito inexistente "${reqId}" en ${curso.id}`);
      assert.ok(
        req.periodo < curso.periodo,
        `requisito "${req.id}" (periodo ${req.periodo}) debe ser anterior a "${curso.id}" (periodo ${curso.periodo})`
      );
    }
  }
  assert.equal(totalAristas, 50);
});

test('los requisitos oficiales, multi-requisitos y los 6 cursos de 60% carrera coinciden con la malla UNICAH', () => {
  const cursos = new Map(periodos.flatMap((p) => p.cursos).map((c) => [c.id, c]));

  // Abanico oficial de Matematicas (I): incluye Matematicas Financiera (IV) y Microeconomia (VI), no Ciencias y Tecnologia.
  assert.deepEqual(
    cursos.get('matematicas').desbloquea.map((c) => c.id),
    ['contabilidad-1', 'pre-calculo', 'estadistica-1', 'matematicas-financiera', 'microeconomia']
  );
  assert.deepEqual(cursos.get('ciencias-tecnologia').requisitosIds, []);

  // Abanico completo de Estadistica I (III) por el corredor izquierdo hasta Control Estadistico (X).
  assert.deepEqual(
    cursos.get('estadistica-1').desbloquea.map((c) => c.id),
    [
      'metodos-tecnicas-investigacion',
      'estadistica-2',
      'investigacion-mercados-1',
      'ingenieria-metodos-1',
      'control-estadistico-calidad',
    ]
  );

  // Abanico de Administracion I (III) y salto de Administracion II (IV) -> Negociacion Internacionales (VIII).
  assert.deepEqual(
    cursos.get('administracion-1').desbloquea.map((c) => c.id),
    [
      'administracion-2',
      'psicologia-empresarial',
      'mercadotecnia-1',
      'administracion-recursos-humanos',
      'legislacion-empresarial',
    ]
  );
  assert.deepEqual(
    cursos.get('administracion-2').desbloquea.map((c) => c.id),
    ['negociacion-internacional-franquicias']
  );

  // Doble requisito 1: Administracion Financiera I (V) <- Contabilidad Administrativa I (IV) + Matematicas Financiera (IV).
  assert.deepEqual(cursos.get('administracion-financiera-1').requisitosIds, [
    'contabilidad-administrativa-1',
    'matematicas-financiera',
  ]);

  // Doble requisito 2: Control Estadistico de la Calidad (X) <- Estadistica I (III) + Gestion de la Calidad Total (IX).
  assert.deepEqual(cursos.get('control-estadistico-calidad').requisitosIds, [
    'estadistica-1',
    'gestion-calidad-total',
  ]);

  // Abanico oficial de Administracion Financiera II (VI): 8 asignaturas (incluye Finanzas Publicas en VIII).
  assert.deepEqual(
    cursos.get('administracion-financiera-2').desbloquea.map((c) => c.id),
    [
      'mercados-financieros',
      'finanzas-publicas',
      'administracion-instituciones-financieras',
      'planeacion-estrategica',
      'gestion-estrategica-agroindustrias',
      'tecnicas-estrategias-negociacion',
      'gestion-estrategica-pymes',
      'gestion-estrategica-empresas',
    ]
  );

  // Relaciones de Trabajo (VI) no abre Comportamiento Humano (VII); Legislacion (VI) abre Proteccion y Riesgo (VIII).
  assert.deepEqual(cursos.get('comportamiento-humano-desarrollo-organizacional').requisitosIds, []);
  assert.deepEqual(cursos.get('proteccion-riesgo-empresarial').requisitosIds, ['legislacion-empresarial']);

  // Investigacion de Mercados I (VI) -> Ventas (VII) + Publicidad I (VIII); Ventas y Macroeconomia no abren otras clases.
  assert.deepEqual(
    cursos.get('investigacion-mercados-1').desbloquea.map((c) => c.id),
    ['ventas', 'publicidad-1']
  );
  assert.deepEqual(cursos.get('ventas').desbloquea, []);
  assert.deepEqual(cursos.get('macroeconomia').desbloquea, []);
  assert.deepEqual(cursos.get('finanzas-publicas').requisitosIds, ['administracion-financiera-2']);
  assert.deepEqual(cursos.get('publicidad-1').requisitosIds, ['investigacion-mercados-1']);
  assert.deepEqual(cursos.get('administracion-produccion').requisitosIds, ['investigacion-operaciones']);

  // Comercio Internacional (IX) -> Mercadotecnia Internacional (X) + Negocios Electronicos (XI); Ecologia (IX) -> Empresas Turisticas (X).
  assert.deepEqual(
    cursos.get('comercio-internacional').desbloquea.map((c) => c.id),
    ['mercadotecnia-internacional', 'negocios-electronicos']
  );
  assert.deepEqual(cursos.get('gestion-estrategica-empresas-turisticas').requisitosIds, ['ecologia-empresarial']);

  // Exactamente 6 asignaturas requieren 60% de la carrera aprobada.
  const cursosPorcentaje = periodos
    .flatMap((p) => p.cursos)
    .filter((c) => c.requisitoPorcentaje === 60)
    .map((c) => c.id);
  assert.deepEqual(cursosPorcentaje, [
    'gestion-calidad-total',
    'ecologia-empresarial',
    'formulacion-evaluacion-proyectos',
    'doctrina-social-iglesia',
    'seminario-administracion',
    'etica-profesional',
  ]);

  // Cadena de Ingles I-IV (6 creditos c/u) y los 4 seminarios sin creditos (Iniciacion I, Padres II, Vida Profesional XI, Madurez XII).
  assert.equal(cursos.get('seminario-iniciacion').periodo, 1);
  assert.equal(cursos.get('seminario-iniciacion').creditosEtiqueta, 'Sin créditos');
  assert.equal(cursos.get('seminario-padres').periodo, 2);
  assert.equal(cursos.get('seminario-padres').creditosEtiqueta, 'Sin créditos');
  assert.equal(cursos.get('seminario-vida-profesional').periodo, 11);
  assert.equal(cursos.get('seminario-vida-profesional').creditosEtiqueta, 'Sin créditos');
  assert.equal(cursos.get('seminario-madurez').periodo, 12);
  assert.equal(cursos.get('seminario-madurez').creditosEtiqueta, 'Sin créditos');

  // Correquisitos simetricos: Hombre Frente a la Vida <-> Padres, Doctrina <-> Vida Profesional, Etica <-> Madurez.
  assert.equal(cursos.get('hombre-frente-vida').correquisitoId, 'seminario-padres');
  assert.equal(cursos.get('seminario-padres').correquisitoId, 'hombre-frente-vida');
  assert.equal(cursos.get('doctrina-social-iglesia').correquisitoId, 'seminario-vida-profesional');
  assert.equal(cursos.get('seminario-vida-profesional').correquisitoId, 'doctrina-social-iglesia');
  assert.equal(cursos.get('etica-profesional').correquisitoId, 'seminario-madurez');
  assert.equal(cursos.get('seminario-madurez').correquisitoId, 'etica-profesional');
  assert.equal(cursos.get('espanol').correquisitoId, '');
  assert.equal(cursos.get('ingles-1').periodo, 2);
  assert.equal(cursos.get('ingles-1').creditos, 6);
  assert.deepEqual(cursos.get('ingles-1').desbloquea.map((c) => c.id), ['ingles-2']);
  assert.deepEqual(cursos.get('ingles-2').desbloquea.map((c) => c.id), ['ingles-3']);
  assert.deepEqual(cursos.get('ingles-3').desbloquea.map((c) => c.id), ['ingles-4']);
  assert.equal(cursos.get('ingles-4').periodo, 5);
  assert.deepEqual(cursos.get('ingles-4').desbloquea, []);

  // Coprogramaticas I, II, III en periodos II, III, IV sin creditos ni requisitos.
  assert.equal(cursos.get('coprogramatica-1').periodo, 2);
  assert.equal(cursos.get('coprogramatica-1').creditosEtiqueta, 'Sin créditos');
  assert.deepEqual(cursos.get('coprogramatica-1').requisitosIds, []);
  assert.equal(cursos.get('coprogramatica-2').periodo, 3);
  assert.equal(cursos.get('coprogramatica-2').creditosEtiqueta, 'Sin créditos');
  assert.deepEqual(cursos.get('coprogramatica-2').requisitosIds, []);
  assert.equal(cursos.get('coprogramatica-3').periodo, 4);
  assert.equal(cursos.get('coprogramatica-3').creditosEtiqueta, 'Sin créditos');
  assert.deepEqual(cursos.get('coprogramatica-3').requisitosIds, []);

  // Trabajo Educativo Social en periodo XII sin creditos, abierto por Doctrina Social de la Iglesia (XI).
  assert.equal(cursos.get('trabajo-educativo-social').periodo, 12);
  assert.equal(cursos.get('trabajo-educativo-social').creditosEtiqueta, 'Sin créditos');
  assert.deepEqual(cursos.get('trabajo-educativo-social').requisitosIds, ['doctrina-social-iglesia']);
  assert.deepEqual(
    cursos.get('doctrina-social-iglesia').desbloquea.map((c) => c.id),
    ['trabajo-educativo-social']
  );
});

test('getPageContext entrega planEstudio de Gestion y los datos del sitio', () => {
  const ctx = getPageContext('/pagina-03-plan-estudio.html');
  assert.equal(ctx.planEstudio.resumen.totalAsignaturas, 72);
  assert.equal(ctx.sitio.nombre, 'Gestión Estratégica de Empresas · UNICAH');
  assert.equal(ctx.menu, undefined);
});
