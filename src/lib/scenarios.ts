import { Scenario, Framework, FeatureKey } from "./types";

// Catalogo de escenarios y ejercicios del MVP.
// Cada feature reutiliza el mismo motor de practica (PracticeSession).

export const SCENARIOS: Scenario[] = [
  // ---------- Feature 1: Simulador oral ----------
  {
    id: "sim-presentarse",
    feature: "simulador",
    title: "Presentarte en una reunion",
    prompt:
      "Es tu primera reunion con un equipo nuevo. Te piden que te presentes brevemente. Hazlo en menos de 30 segundos.",
    hint: "Di quien eres, que haces y que aportas. Cierra con una idea, no con un 'eso'.",
    targetSec: 25,
    minSec: 12,
    maxSec: 45,
    model:
      "Hola, soy Ana, llevo tres anos en producto y me enfoco en simplificar procesos. Me sumo a este equipo para ayudar a que las decisiones salgan mas rapido y con menos friccion.",
    rule: "Empieza con quien eres y cierra con el valor que aportas.",
    focus: ["claridad", "estructura", "brevedad", "cierre"],
  },
  {
    id: "sim-explicar-idea",
    feature: "simulador",
    title: "Explicar una idea en 30 segundos",
    prompt:
      "Tu manager te pide explicar en 30 segundos por que tu propuesta importa. Ve directo al punto.",
    hint: "Idea central, una razon, el impacto. Sin rodeos de entrada.",
    targetSec: 28,
    minSec: 12,
    maxSec: 45,
    model:
      "Propongo simplificar este proceso porque hoy nos hace perder tiempo en revisiones repetidas. Si lo reducimos a dos pasos, el equipo avanza mas rapido y con menos errores.",
    rule: "Empieza con la idea central, da una razon y cierra con el impacto.",
    focus: ["brevedad", "estructura", "claridad", "cierre"],
  },
  {
    id: "sim-pregunta-inesperada",
    feature: "simulador",
    title: "Responder una pregunta inesperada",
    prompt:
      "En una entrevista te preguntan: 'Cuentame de una vez que fallaste'. Responde sin quedarte en blanco, en menos de 45 segundos.",
    hint: "Situacion breve, que hiciste, que aprendiste. No te justifiques de mas.",
    targetSec: 35,
    minSec: 15,
    maxSec: 55,
    model:
      "Una vez lance una funcion sin probarla bien y fallo en produccion. Asumi el error, lo corregi el mismo dia y desde entonces siempre dejo un paso de prueba antes de publicar. Me hizo mas cuidadoso.",
    rule: "Estructura: situacion, accion, aprendizaje. Cierra mostrando lo que cambiaste.",
    focus: ["estructura", "claridad", "tono", "cierre"],
  },
  {
    id: "sim-pedir-claro",
    feature: "simulador",
    title: "Pedir algo de forma clara y amable",
    prompt:
      "Necesitas pedirle a un companero que te ayude con una tarea esta semana, aunque esta ocupado. Pidelo de forma clara y amable.",
    hint: "Contexto corto, el pedido concreto, y por que importa. Sin dar mil vueltas.",
    targetSec: 25,
    minSec: 10,
    maxSec: 40,
    model:
      "Oye, se que andas con carga esta semana. Necesito tu ayuda con la revision del reporte el jueves, son unos 20 minutos. Me destraba para poder entregarlo a tiempo. Te queda bien?",
    rule: "Contexto, problema, pedido. Termina con una pregunta concreta.",
    focus: ["claridad", "estructura", "tono", "cierre"],
  },

  // ---------- Feature 2: Articulacion y claridad ----------
  {
    id: "art-idea-20s",
    feature: "articulacion",
    title: "Decir una idea en 20 segundos",
    prompt:
      "Explica a que te dedicas en menos de 20 segundos. Termina con una frase concreta: a quien ayudas y con que resultado.",
    hint: "Una sola idea. Cierra fuerte, no dejes la frase abierta.",
    targetSec: 18,
    minSec: 8,
    maxSec: 30,
    model:
      "Ayudo a pequenos negocios a convertir ideas desordenadas en mensajes claros para vender mejor en llamadas y contenido.",
    rule: "Cierra con a quien ayudas y con que resultado.",
    focus: ["brevedad", "claridad", "cierre"],
  },
  {
    id: "art-reducir-muletillas",
    feature: "articulacion",
    title: "Reducir muletillas",
    prompt:
      "Cuenta que hiciste el fin de semana en unos 25 segundos, intentando no usar 'eh', 'este', 'o sea' ni 'como que'.",
    hint: "Cuando sientas que viene una muletilla, haz una pausa en silencio. La pausa suena mejor que el relleno.",
    targetSec: 25,
    minSec: 12,
    maxSec: 40,
    model:
      "El sabado sali a caminar temprano y despues vi a unos amigos. El domingo descanse, lei un rato y prepare la semana. Tranquilo, justo lo que necesitaba.",
    rule: "Reemplaza la muletilla por una pausa corta en silencio.",
    focus: ["muletillas", "ritmo", "claridad"],
  },
  {
    id: "art-ritmo-pausas",
    feature: "articulacion",
    title: "Hablar mas despacio con pausas",
    prompt:
      "Lee mentalmente esta idea y dila en voz alta marcando pausas: 'Lo importante no es hablar mas, es que se entienda lo que dices'. Desarrollala unos 20 segundos.",
    hint: "Baja el ritmo. Una pausa despues de cada idea le da peso a lo que dices.",
    targetSec: 22,
    minSec: 10,
    maxSec: 35,
    model:
      "Lo importante no es hablar mas. Es que se entienda lo que dices. Cuando bajas el ritmo, la otra persona te sigue mejor. Y tu suenas mas seguro, porque no pareces con prisa.",
    rule: "Una pausa despues de cada idea le da peso a lo que dices.",
    focus: ["ritmo", "claridad", "tono"],
  },

  // ---------- Feature 3: Estructura oral ----------
  {
    id: "est-cuentame-de-ti",
    feature: "estructura",
    title: "Responder 'cuentame de ti'",
    prompt:
      "Alguien en una entrevista te dice 'cuentame de ti'. Usa el marco: respuesta corta, detalle, puente. Maximo 45 segundos.",
    hint: "No cuentes tu vida. Una linea de quien eres, un detalle relevante, y un puente hacia el rol.",
    targetSec: 35,
    minSec: 15,
    maxSec: 55,
    model:
      "Soy disenadora de producto con foco en apps moviles. Lo que mas me gusta es convertir problemas confusos en flujos simples; mi ultimo proyecto subio la retencion un 20%. Por eso me interesa este rol, que va justo en esa direccion.",
    rule: "Respuesta corta, un detalle, y un puente hacia lo que sigue.",
    focus: ["estructura", "claridad", "brevedad", "cierre"],
  },
  {
    id: "est-defender-opinion",
    feature: "estructura",
    title: "Defender una opinion sin sonar agresivo",
    prompt:
      "En una reunion no estas de acuerdo con una decision. Usa: punto, razon, ejemplo, cierre. Menos de 40 segundos.",
    hint: "Di tu punto con calma, da una razon, un ejemplo concreto, y cierra dejando espacio.",
    targetSec: 32,
    minSec: 15,
    maxSec: 50,
    model:
      "Creo que deberiamos esperar una semana antes de lanzar. La razon es que aun hay errores reportados. Por ejemplo, ayer dos usuarios no pudieron pagar. Si lo lanzamos asi, el riesgo es alto; prefiero asegurarnos primero.",
    rule: "Punto, razon, ejemplo, cierre. Firme en el contenido, suave en el tono.",
    focus: ["estructura", "tono", "claridad", "cierre"],
  },
  {
    id: "est-anecdota",
    feature: "estructura",
    title: "Contar una anecdota interesante",
    prompt:
      "Cuenta una anecdota breve usando: situacion, accion, resultado. Que tenga un cierre con gracia o un aprendizaje. 45 segundos.",
    hint: "Arranca poniendo la escena rapido. El resultado es lo que la hace memorable.",
    targetSec: 38,
    minSec: 18,
    maxSec: 55,
    model:
      "El ano pasado me toco presentar con el proyector roto. En vez de cancelar, conte todo solo con la voz y dibujando en una pizarra. Termino siendo la presentacion mas recordada del dia. Aprendi que la claridad pesa mas que las diapositivas.",
    rule: "Situacion, accion, resultado. El resultado es lo que se recuerda.",
    focus: ["estructura", "claridad", "tono", "cierre"],
  },

  // ---------- Feature 4: Small talk guiado ----------
  {
    id: "st-networking",
    feature: "smalltalk",
    title: "Iniciar small talk en networking",
    prompt:
      "Estas en un evento y alguien esta parado cerca de la mesa de cafe. Inicia una conversacion casual de forma natural.",
    hint: "Contexto compartido + comentario ligero + pregunta simple.",
    targetSec: 15,
    minSec: 6,
    maxSec: 30,
    model:
      "Hola, creo que tambien estoy usando el cafe como excusa para conocer gente. Que te trajo al evento?",
    rule: "Usa contexto compartido + comentario ligero + pregunta simple.",
    focus: ["tono", "claridad", "estructura"],
  },
  {
    id: "st-primer-dia",
    feature: "smalltalk",
    title: "Primer dia en un trabajo nuevo",
    prompt:
      "Es tu primer dia y coincides con alguien en la cocina de la oficina. Rompe el hielo sin sonar forzado.",
    hint: "Comenta algo del momento y haz una pregunta abierta facil de responder.",
    targetSec: 15,
    minSec: 6,
    maxSec: 30,
    model:
      "Hola, hoy es mi primer dia, asi que ando descubriendo donde esta todo. Llevas mucho tiempo por aqui?",
    rule: "Apoyate en el contexto del momento y deja una pregunta abierta.",
    focus: ["tono", "claridad", "estructura"],
  },
  {
    id: "st-cliente",
    feature: "smalltalk",
    title: "Conversacion con un cliente",
    prompt:
      "Antes de empezar una reunion con un cliente, hay un par de minutos de espera. Inicia una charla ligera y profesional.",
    hint: "Algo ligero pero relevante, sin meterte de lleno al negocio todavia.",
    targetSec: 18,
    minSec: 8,
    maxSec: 30,
    model:
      "Gracias por hacer un espacio hoy, se que la semana viene cargada para todos. Como van las cosas por su lado antes de entrar en materia?",
    rule: "Reconoce el contexto del otro antes de entrar al tema.",
    focus: ["tono", "estructura", "claridad"],
  },
  {
    id: "st-despues-presentacion",
    feature: "smalltalk",
    title: "Hablar con alguien tras una presentacion",
    prompt:
      "Acabas de ver una buena charla y la persona que presento esta cerca. Acercate y di algo para iniciar conversacion.",
    hint: "Comenta algo especifico de su charla y haz una pregunta de seguimiento.",
    targetSec: 16,
    minSec: 6,
    maxSec: 30,
    model:
      "Me gusto mucho la parte donde hablaste de los primeros usuarios. Me quede pensando: como decidiste por donde empezar?",
    rule: "Comentario especifico + pregunta de seguimiento.",
    focus: ["tono", "claridad", "estructura"],
  },

  // ---------- Small talk: conocer gente en el dia a dia ----------
  {
    id: "st-calle",
    feature: "smalltalk",
    title: "Conocer a alguien en la calle",
    prompt:
      "Vas caminando y coincides con alguien esperando en la misma esquina o parada. Rompe el hielo de forma natural y sin sonar invasivo.",
    hint: "Algo del momento compartido + una pregunta ligera. Tono relajado, sin presion.",
    targetSec: 14,
    minSec: 6,
    maxSec: 28,
    model:
      "Oye, llevo un rato esperando y no se si pasa seguido por aqui. Sabes cada cuanto viene el bus?",
    rule: "Apoyate en lo que ambos estan viviendo en el momento + una pregunta facil.",
    focus: ["tono", "claridad", "estructura"],
  },
  {
    id: "st-universidad",
    feature: "smalltalk",
    title: "Conocer a alguien en la universidad",
    prompt:
      "Llegas temprano a clase y te sientas cerca de alguien que no conoces. Inicia una conversacion antes de que empiece.",
    hint: "Usa el contexto de la clase o el profe. Una pregunta abierta abre mas que un 'hola' suelto.",
    targetSec: 15,
    minSec: 6,
    maxSec: 30,
    model:
      "Hola, creo que es la primera vez que coincidimos en esta clase. Tu ya habias tomado algo con este profe o tambien vienes en frio?",
    rule: "Contexto compartido (la clase) + pregunta abierta sobre la experiencia del otro.",
    focus: ["tono", "claridad", "estructura"],
  },
  {
    id: "st-supermercado",
    feature: "smalltalk",
    title: "Conocer a alguien en el supermercado",
    prompt:
      "Estas en el pasillo del supermercado y alguien cerca parece dudar entre dos productos, igual que tu. Di algo para iniciar charla.",
    hint: "Un comentario util u observacion del momento. Ofrecer ayuda o pedir opinion suena natural.",
    targetSec: 14,
    minSec: 6,
    maxSec: 28,
    model:
      "Ja, veo que tu tambien estas en la duda eterna. Has probado esta marca? Nunca se si vale la pena la diferencia de precio.",
    rule: "Observacion ligera del momento + pide o da una pequena opinion.",
    focus: ["tono", "claridad", "estructura"],
  },
  {
    id: "st-bar",
    feature: "smalltalk",
    title: "Conocer a alguien en un bar",
    prompt:
      "Estas en la barra de un bar esperando tu bebida y hay alguien al lado en la misma. Inicia una conversacion casual y relajada.",
    hint: "Comentario ligero del ambiente + pregunta abierta. Lee la situacion: si hay buena onda, sigue.",
    targetSec: 15,
    minSec: 6,
    maxSec: 30,
    model:
      "Este lugar esta mas lleno de lo que esperaba un jueves. Es la primera vez que vienes o ya eres de los clientes fijos?",
    rule: "Comenta el ambiente + una pregunta abierta y deja que fluya.",
    focus: ["tono", "claridad", "estructura"],
  },
  {
    id: "st-gimnasio",
    feature: "smalltalk",
    title: "Conocer a alguien en el gimnasio",
    prompt:
      "En el gimnasio coincides con alguien cerca de las mismas maquinas varios dias. Hoy decides romper el hielo sin interrumpir su rutina.",
    hint: "Breve y respetuoso. Un comentario rapido o pregunta corta; nadie quiere una charla larga entre series.",
    targetSec: 12,
    minSec: 5,
    maxSec: 25,
    model:
      "Oye, perdona, terminaste con esta maquina? Te he visto bastante por aqui, vienes siempre a esta hora?",
    rule: "Corto y al grano: una pregunta practica abre la puerta sin invadir.",
    focus: ["tono", "brevedad", "claridad"],
  },
  {
    id: "st-transporte",
    feature: "smalltalk",
    title: "Conocer a alguien en el transporte",
    prompt:
      "Vas en el metro o autobus y coincides con alguien en un viaje largo. Surge un momento para iniciar charla (un retraso, algo gracioso). Aprovechalo.",
    hint: "Algo del viaje compartido. Mantenlo ligero; respeta si la otra persona prefiere su espacio.",
    targetSec: 14,
    minSec: 6,
    maxSec: 28,
    model:
      "Otra vez parados, parece que hoy no es nuestro dia, no? Tu vas muy lejos o ya casi llegas?",
    rule: "Comparte la experiencia del momento + pregunta ligera, sin presionar.",
    focus: ["tono", "claridad", "estructura"],
  },
  {
    id: "st-cafe-fila",
    feature: "smalltalk",
    title: "Conocer a alguien en la fila del cafe",
    prompt:
      "Estas haciendo fila en una cafeteria y la persona delante de ti pide algo que te llama la atencion. Di algo para iniciar conversacion.",
    hint: "Un comentario genuino sobre el momento. La fila da poco tiempo, asi que ve directo y amable.",
    targetSec: 12,
    minSec: 5,
    maxSec: 25,
    model:
      "Eso que pediste se ve increible, no lo habia visto en la carta. Vale la pena? Estoy por arriesgarme.",
    rule: "Comentario genuino del momento + pregunta corta. Rapido y amable.",
    focus: ["tono", "brevedad", "claridad"],
  },
  {
    id: "st-vecino",
    feature: "smalltalk",
    title: "Conocer a un vecino nuevo",
    prompt:
      "Coincides con un vecino que casi no conoces en el ascensor o la entrada del edificio. Inicia una charla breve y amable.",
    hint: "Presentate rapido y conecta con algo del edificio o la zona. Calido, no interrogatorio.",
    targetSec: 14,
    minSec: 6,
    maxSec: 28,
    model:
      "Hola, creo que somos casi vecinos y nunca nos habiamos saludado. Soy del 4B. Llevas mucho tiempo viviendo aqui?",
    rule: "Preséntate + un punto en comun (el edificio) + pregunta sencilla.",
    focus: ["tono", "claridad", "estructura"],
  },
];

export const FRAMEWORKS: Framework[] = [
  {
    id: "pre",
    name: "Punto - Razon - Ejemplo - Cierre",
    steps: ["Di tu punto", "Da una razon", "Pon un ejemplo concreto", "Cierra con el impacto"],
    example:
      "Deberiamos automatizar el reporte (punto), porque hoy nos toma dos horas a la semana (razon). La ultima vez tuvimos un error por copiar a mano (ejemplo). Automatizarlo nos da tiempo y menos fallos (cierre).",
  },
  {
    id: "cpp",
    name: "Contexto - Problema - Pedido",
    steps: ["Da el contexto", "Nombra el problema", "Haz el pedido concreto"],
    example:
      "Estamos cerrando el trimestre (contexto). Me falta el dato de ventas para terminar (problema). Me lo puedes pasar antes del viernes? (pedido).",
  },
  {
    id: "rdp",
    name: "Respuesta corta - Detalle - Puente",
    steps: ["Responde corto y directo", "Agrega un detalle relevante", "Tiende un puente a lo que sigue"],
    example:
      "Si, lo termine (respuesta). Quedo listo con las dos mejoras que pediste (detalle). Quieres que lo revisemos juntos manana? (puente).",
  },
  {
    id: "ops",
    name: "Observacion - Pregunta - Seguimiento",
    steps: ["Haz una observacion", "Haz una pregunta simple", "Da seguimiento a la respuesta"],
    example:
      "Veo que el lugar esta lleno hoy (observacion). Vienes seguido a estos eventos? (pregunta). Ah, entonces ya conoces a casi todos, presentame a alguien (seguimiento).",
  },
  {
    id: "sar",
    name: "Situacion - Accion - Resultado",
    steps: ["Pon la escena rapido", "Di que hiciste", "Cuenta el resultado"],
    example:
      "El servidor se cayo en plena demo (situacion). Cambie a un respaldo y segui explicando (accion). Cerramos el trato igual (resultado).",
  },
];

export const FEATURE_META: Record<
  FeatureKey,
  { title: string; tagline: string; emoji: string }
> = {
  simulador: {
    title: "Practicar",
    tagline: "Conversaciones reales, habladas.",
    emoji: "🎙️",
  },
  articulacion: {
    title: "Articulacion",
    tagline: "Ritmo, pausas y muletillas.",
    emoji: "🎯",
  },
  estructura: {
    title: "Estructura",
    tagline: "Ordena tus ideas al hablar.",
    emoji: "🧱",
  },
  smalltalk: {
    title: "Small Talk",
    tagline: "Inicia y sostiene conversaciones.",
    emoji: "💬",
  },
};

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

export function scenariosByFeature(feature: FeatureKey): Scenario[] {
  return SCENARIOS.filter((s) => s.feature === feature);
}

// Escenario del "Daily Speaking Drill": deterministico por fecha.
export function dailyScenario(date = new Date()): Scenario {
  const dayNumber = Math.floor(date.getTime() / 86_400_000);
  return SCENARIOS[dayNumber % SCENARIOS.length];
}
