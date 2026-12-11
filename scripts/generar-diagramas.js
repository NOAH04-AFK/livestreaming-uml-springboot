/**
 * Generador Oficial de Diagramas UML 2.5 en formato nativo draw.io (.drawio / mxGraphModel XML)
 * y Documento Técnico PDF (vía SVG vectorial de alta precisión + HTML imprimible).
 *
 * Caso de Estudio: Plataforma de Próxima Generación de Live Streaming (Web & App Móvil)
 * Infraestructura: Apache Kafka (Publish-Subscribe), Clustered Data Lake, Kubernetes Auto-Scaling, Google Ads.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIAG_DIR = path.join(ROOT_DIR, 'diagramas');

if (!fs.existsSync(DIAG_DIR)) {
  fs.mkdirSync(DIAG_DIR, { recursive: true });
}

function escXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ============================================================================
 * 1. ESPECIFICACIÓN DEL DIAGRAMA ESTRUCTURAL UML (DIAGRAMA DE CLASES)
 * ============================================================================ */

const CLASS_CANVAS = { width: 2320, height: 1510 };

const PACKAGES = [
  {
    id: 'pkg_clientes',
    title: '«package» Capa de Presentación Multiplataforma (Web & App Móvil)',
    x: 30, y: 80, w: 665, h: 425,
    fill: '#EFF6FF', stroke: '#2563EB', headerFill: '#DBEAFE', textColor: '#1E3A8A'
  },
  {
    id: 'pkg_ads',
    title: '«package» Integración de Publicidad Externa (Google Ads)',
    x: 30, y: 545, w: 665, h: 440,
    fill: '#FEF2F2', stroke: '#DC2626', headerFill: '#FEE2E2', textColor: '#7F1D1D'
  },
  {
    id: 'pkg_dominio',
    title: '«package» Orquestación & Dominio Core de Live Streaming',
    x: 765, y: 80, w: 1525, h: 905,
    fill: '#F0FDF4', stroke: '#16A34A', headerFill: '#DCFCE7', textColor: '#14532D'
  },
  {
    id: 'pkg_kafka',
    title: '«package» Streaming & Mensajería (Apache Kafka Pub/Sub)',
    x: 30, y: 1045, w: 875, h: 435,
    fill: '#FFFBEB', stroke: '#D97706', headerFill: '#FEF3C7', textColor: '#78350F'
  },
  {
    id: 'pkg_cloud',
    title: '«package» Infraestructura Cloud (Clustered Data Lake & Kubernetes HPA)',
    x: 945, y: 1045, w: 1345, h: 435,
    fill: '#F5F3FF', stroke: '#7C3AED', headerFill: '#EDE9FE', textColor: '#4C1D95'
  }
];

const CLASSES = [
  // --- Package 1: Clientes ---
  {
    id: 'cls_cliente_base',
    stereotype: '«abstract»',
    name: 'ClientePlataforma',
    x: 185, y: 125, w: 365, h: 150,
    headerFill: '#BFDBFE', stroke: '#1D4ED8',
    attrs: [
      '# idSesion: String',
      '# usuarioActual: Usuario',
      '# latenciaMs: Number'
    ],
    methods: [
      '+ conectar(usuario: Usuario): Boolean',
      '+ reproducirStream(idStream: String): Object',
      '+ enviarChat(idStream: String, txt: String): MensajeChat'
    ]
  },
  {
    id: 'cls_cliente_web',
    stereotype: '',
    name: 'ClienteWeb',
    x: 52, y: 335, w: 295, h: 145,
    headerFill: '#DBEAFE', stroke: '#2563EB',
    attrs: [
      '- navegador: String',
      '- soportaWebRTC: Boolean'
    ],
    methods: [
      '+ renderizarPlayerWeb(): String',
      '+ capturarCamaraWebRTC(): MediaStream'
    ]
  },
  {
    id: 'cls_cliente_movil',
    stereotype: '',
    name: 'ClienteAppMovil',
    x: 375, y: 335, w: 298, h: 145,
    headerFill: '#DBEAFE', stroke: '#2563EB',
    attrs: [
      '- sistemaOperativo: String',
      '- notificacionesPush: Boolean'
    ],
    methods: [
      '+ activarModoNativoMovil(): String',
      '+ transmitirDesdeMovil(): MediaStream'
    ]
  },

  // --- Package 2: Publicidad (Anuncio a la izquierda, IProveedorPublicidad a la derecha para conexión limpia) ---
  {
    id: 'cls_anuncio',
    stereotype: '',
    name: 'AnuncioPublicitario',
    x: 52, y: 595, w: 235, h: 165,
    headerFill: '#FEE2E2', stroke: '#DC2626',
    attrs: [
      '- idAnuncio: String',
      '- anunciante: String',
      '- formato: String',
      '- duracionSeg: Number',
      '- cpmUSD: Number'
    ],
    methods: [
      '+ obtenerCreativo(): Object'
    ]
  },
  {
    id: 'cls_ipublicidad',
    stereotype: '«interface»',
    name: 'IProveedorPublicidad',
    x: 310, y: 595, w: 368, h: 135,
    headerFill: '#FECACA', stroke: '#DC2626',
    attrs: [],
    methods: [
      '+ solicitarAnuncio(cat: String, fmt: String): AnuncioPublicitario',
      '+ registrarImpresion(idAnuncio: String, idUser: String): void'
    ]
  },
  {
    id: 'cls_google_ads',
    stereotype: '«adapter»',
    name: 'GoogleAdsAdapter',
    x: 290, y: 800, w: 388, h: 165,
    headerFill: '#FEE2E2', stroke: '#B91C1C',
    attrs: [
      '- idCuentaPublisher: String',
      '- endpointGoogleIma: String',
      '- impresionesTotales: Number',
      '- ingresosEstimadosUSD: Number'
    ],
    methods: [
      '+ solicitarAnuncio(cat: String, fmt: String): AnuncioPublicitario',
      '+ registrarImpresion(idAnuncio: String, idUser: String): void'
    ]
  },

  // --- Package 3: Dominio Core ---
  {
    id: 'cls_servicio',
    stereotype: '«controller»',
    name: 'ServicioLiveStreaming',
    x: 795, y: 125, w: 450, h: 195,
    headerFill: '#BBF7D0', stroke: '#15803D',
    attrs: [
      '- canales: Map<String, Canal>',
      '- transmisionesActivas: Map<String, TransmisionEnVivo>'
    ],
    methods: [
      '+ crearCanal(creador: CreadorContenido, nom: String, cat: String): Canal',
      '+ iniciarTransmision(idCanal: String, tit: String, cal: String): TransmisionEnVivo',
      '+ unirEspectador(idStream: String, esp: Espectador): Object',
      '+ publicarMensajeChat(idStream: String, u: Usuario, txt: String): MensajeChat',
      '+ finalizarTransmision(idStream: String): VideoOnDemand'
    ]
  },
  {
    id: 'cls_usuario',
    stereotype: '«abstract»',
    name: 'Usuario',
    x: 1315, y: 125, w: 325, h: 155,
    headerFill: '#BBF7D0', stroke: '#15803D',
    attrs: [
      '# idUsuario: String',
      '# nombreUsuario: String',
      '# email: String',
      '# rol: String'
    ],
    methods: [
      '+ autenticar(): Boolean',
      '+ obtenerPerfil(): Object'
    ]
  },
  {
    id: 'cls_herramienta',
    stereotype: '',
    name: 'HerramientaCreacionContenido',
    x: 1730, y: 125, w: 530, h: 175,
    headerFill: '#DCFCE7', stroke: '#16A34A',
    attrs: [
      '- escenaActiva: String',
      '- overlaysActivos: List<String>',
      '- clipsGenerados: List<Object>'
    ],
    methods: [
      '+ cambiarEscena(nombreEscena: String): Object',
      '+ aplicarOverlay(tipoOverlay: String, texto: String): Object',
      '+ crearClipInstantaneo(stream: TransmisionEnVivo, seg: Number): Object'
    ]
  },
  {
    id: 'cls_stream',
    stereotype: '',
    name: 'TransmisionEnVivo',
    x: 795, y: 395, w: 420, h: 210,
    headerFill: '#DCFCE7', stroke: '#15803D',
    attrs: [
      '- idStream: String',
      '- titulo: String',
      '- estado: String',
      '- bitrateKbps: Number',
      '- espectadoresConcurrentes: Number',
      '- fragmentosMedia: Number'
    ],
    methods: [
      '+ transmitirChunkAV(tipo: String, bytes: Number, codec: String): Object',
      '+ agregarMensajeChat(mensaje: MensajeChat): void',
      '+ generarVOD(dataLake: DataLakeCluster): VideoOnDemand'
    ]
  },
  {
    id: 'cls_creador',
    stereotype: '',
    name: 'CreadorContenido',
    x: 1275, y: 395, w: 380, h: 155,
    headerFill: '#DCFCE7', stroke: '#16A34A',
    attrs: [
      '- biografia: String',
      '- streamerVerificado: Boolean'
    ],
    methods: [
      '+ iniciarDirecto(canal: Canal, titulo: String): TransmisionEnVivo',
      '+ usarHerramienta(h: HerramientaCreacionContenido, acc: String): Object'
    ]
  },
  {
    id: 'cls_espectador',
    stereotype: '',
    name: 'Espectador',
    x: 1715, y: 395, w: 365, h: 155,
    headerFill: '#DCFCE7', stroke: '#16A34A',
    attrs: [
      '- suscripciones: List<Suscripcion>'
    ],
    methods: [
      '+ suscribirse(canal: Canal, plan: String): Suscripcion',
      '+ tieneSuscripcionActiva(idCanal: String): Boolean'
    ]
  },
  {
    id: 'cls_chat',
    stereotype: '',
    name: 'MensajeChat',
    x: 795, y: 695, w: 345, h: 185,
    headerFill: '#DCFCE7', stroke: '#16A34A',
    attrs: [
      '- idMensaje: String',
      '- autorNombre: String',
      '- textoEnriquecido: String',
      '- badges: List<String>',
      '- timestamp: Date'
    ],
    methods: [
      '+ formatearRichText(): Object',
      '+ serializarJSON(): String'
    ]
  },
  {
    id: 'cls_vod',
    stereotype: '',
    name: 'VideoOnDemand',
    x: 1230, y: 695, w: 335, h: 195,
    headerFill: '#DCFCE7', stroke: '#16A34A',
    attrs: [
      '- idVod: String',
      '- titulo: String',
      '- duracionSegundos: Number',
      '- urlCloudStorage: String',
      '- tamanoMB: Number',
      '- visualizaciones: Number'
    ],
    methods: [
      '+ reproducirVOD(): Object'
    ]
  },
  {
    id: 'cls_canal',
    stereotype: '',
    name: 'Canal',
    x: 1635, y: 695, w: 300, h: 195,
    headerFill: '#DCFCE7', stroke: '#15803D',
    attrs: [
      '- idCanal: String',
      '- nombre: String',
      '- categoria: String',
      '- totalSeguidores: Number'
    ],
    methods: [
      '+ agregarSuscripcion(sub: Suscripcion): void',
      '+ registrarVOD(vod: VideoOnDemand): void',
      '+ listarVODs(): List<VideoOnDemand>'
    ]
  },
  {
    id: 'cls_suscripcion',
    stereotype: '',
    name: 'Suscripcion',
    x: 2005, y: 695, w: 255, h: 195,
    headerFill: '#DCFCE7', stroke: '#16A34A',
    attrs: [
      '- idSuscripcion: String',
      '- nivelPlan: String',
      '- precioMensualUSD: Number',
      '- libreDeAnuncios: Boolean',
      '- activa: Boolean'
    ],
    methods: [
      '+ validarBeneficios(): Boolean',
      '+ cancelar(): void'
    ]
  },

  // --- Package 4: Apache Kafka ---
  {
    id: 'cls_kafka',
    stereotype: '«pub-sub broker»',
    name: 'KafkaBroker',
    x: 55, y: 1095, w: 435, h: 235,
    headerFill: '#FDE68A', stroke: '#D97706',
    attrs: [
      '- clusterId: String',
      '- topicos: Map<String, List<Evento>>',
      '- suscriptores: Map<String, List<ISuscriptorEventos>>',
      '- totalMensajesProcesados: Number'
    ],
    methods: [
      '+ crearTopico(nombre: String, particiones: Number): void',
      '+ publicar(topico: String, clave: String, payload: Object): Object',
      '+ suscribir(topico: String, sub: ISuscriptorEventos): void'
    ]
  },
  {
    id: 'cls_isuscriptor',
    stereotype: '«interface»',
    name: 'ISuscriptorEventos',
    x: 555, y: 1115, w: 330, h: 130,
    headerFill: '#FEF3C7', stroke: '#D97706',
    attrs: [],
    methods: [
      '+ onEventoRecibido(topico: String, evento: Object): void'
    ]
  },

  // --- Package 5: Cloud Infra (Data Lake & K8s) ---
  {
    id: 'cls_datalake',
    stereotype: '«clustered storage»',
    name: 'DataLakeCluster',
    x: 965, y: 1095, w: 465, h: 235,
    headerFill: '#DDD6FE', stroke: '#7C3AED',
    attrs: [
      '- nombreCluster: String',
      '- nodosCluster: Number',
      '- registrosMultiEstructurados: List<Object>',
      '- almacenamientoUsadoMB: Number'
    ],
    methods: [
      '+ onEventoRecibido(topico: String, evento: Object): void',
      '+ ingestarDatoMultiEstructurado(tipo: String, fmt: String, d: Object): String',
      '+ consolidarFlujoParaVOD(idStream: String): Object'
    ]
  },
  {
    id: 'cls_k8s',
    stereotype: '«hpa autoscaler»',
    name: 'KubernetesAutoScaler',
    x: 1470, y: 1095, w: 435, h: 235,
    headerFill: '#DDD6FE', stroke: '#7C3AED',
    attrs: [
      '- namespace: String',
      '- minPods: Number',
      '- maxPods: Number',
      '- umbralCpuPorcentaje: Number',
      '- historialEscalado: List<Object>'
    ],
    methods: [
      '+ onEventoRecibido(topico: String, evento: Object): void',
      '+ evaluarCargaYEscalar(espectadores: Number, streams: Number): Object',
      '+ escalarReplicas(cantidad: Number, razon: String): void'
    ]
  },
  {
    id: 'cls_pod',
    stereotype: '«container»',
    name: 'PodContenedor',
    x: 2000, y: 1110, w: 265, h: 205,
    headerFill: '#EDE9FE', stroke: '#7C3AED',
    attrs: [
      '- idPod: String',
      '- usoCpuPorcentaje: Number',
      '- memoriaMB: Number',
      '- conexionesActivas: Number',
      '- estado: String'
    ],
    methods: [
      '+ actualizarMetricas(carga: Number): void'
    ]
  }
];

const RELATIONS = [
  // Herencia Clientes
  {
    id: 'rel_web_base', type: 'extends',
    source: 'cls_cliente_web', target: 'cls_cliente_base',
    points: [[199, 335], [199, 305], [367, 305], [367, 275]]
  },
  {
    id: 'rel_movil_base', type: 'extends',
    source: 'cls_cliente_movil', target: 'cls_cliente_base',
    points: [[524, 335], [524, 305], [367, 305], [367, 275]]
  },
  // Cliente -> ServicioLiveStreaming
  {
    id: 'rel_cliente_servicio', type: 'association',
    source: 'cls_cliente_base', target: 'cls_servicio',
    points: [[550, 200], [795, 200]],
    label: 'consume API / SSE', multSource: '1..*', multTarget: '1'
  },
  // Herencia Usuarios
  {
    id: 'rel_creador_usuario', type: 'extends',
    source: 'cls_creador', target: 'cls_usuario',
    points: [[1465, 395], [1465, 340], [1477, 340], [1477, 280]]
  },
  {
    id: 'rel_espectador_usuario', type: 'extends',
    source: 'cls_espectador', target: 'cls_usuario',
    points: [[1897, 395], [1897, 340], [1477, 340], [1477, 280]]
  },
  // CreadorContenido -> HerramientaCreacionContenido
  {
    id: 'rel_creador_herramienta', type: 'association',
    source: 'cls_creador', target: 'cls_herramienta',
    points: [[1655, 445], [1685, 445], [1685, 212], [1730, 212]],
    label: 'edita con', multSource: '1', multTarget: '1'
  },
  // CreadorContenido -> Canal
  {
    id: 'rel_creador_canal', type: 'association',
    source: 'cls_creador', target: 'cls_canal',
    points: [[1465, 550], [1465, 640], [1785, 640], [1785, 695]],
    label: 'administra', multSource: '1', multTarget: '1..*'
  },
  // Espectador -> Suscripcion
  {
    id: 'rel_espectador_sub', type: 'association',
    source: 'cls_espectador', target: 'cls_suscripcion',
    points: [[2080, 472], [2132, 472], [2132, 695]],
    label: 'contrata', multSource: '1', multTarget: '0..*'
  },
  // Canal o--> Suscripcion (Agregación)
  {
    id: 'rel_canal_sub', type: 'aggregation',
    source: 'cls_canal', target: 'cls_suscripcion',
    points: [[1935, 792], [2005, 792]],
    multSource: '1', multTarget: '0..*'
  },
  // Canal *--> VideoOnDemand (Composición)
  {
    id: 'rel_canal_vod', type: 'composition',
    source: 'cls_canal', target: 'cls_vod',
    points: [[1635, 792], [1565, 792]],
    label: 'catálogo', multSource: '1', multTarget: '0..*'
  },
  // ServicioLiveStreaming --> TransmisionEnVivo
  {
    id: 'rel_servicio_stream', type: 'association',
    source: 'cls_servicio', target: 'cls_stream',
    points: [[1005, 320], [1005, 395]],
    label: 'gestiona', multSource: '1', multTarget: '0..*'
  },
  // TransmisionEnVivo *--> MensajeChat (Composición)
  {
    id: 'rel_stream_chat', type: 'composition',
    source: 'cls_stream', target: 'cls_chat',
    points: [[967, 605], [967, 695]],
    label: 'chat vivo', multSource: '1', multTarget: '0..*'
  },
  // TransmisionEnVivo ..> VideoOnDemand («genera»)
  {
    id: 'rel_stream_vod', type: 'dependency',
    source: 'cls_stream', target: 'cls_vod',
    points: [[1215, 520], [1397, 520], [1397, 695]],
    label: '«genera»'
  },
  // Publicidad: GoogleAdsAdapter ..|> IProveedorPublicidad
  {
    id: 'rel_google_ipub', type: 'implements',
    source: 'cls_google_ads', target: 'cls_ipublicidad',
    points: [[494, 800], [494, 730]]
  },
  // GoogleAdsAdapter ..> AnuncioPublicitario («provee»)
  {
    id: 'rel_google_anuncio', type: 'dependency',
    source: 'cls_google_ads', target: 'cls_anuncio',
    points: [[290, 882], [169, 882], [169, 760]],
    label: '«provee»'
  },
  // ServicioLiveStreaming --> IProveedorPublicidad (por corredor central limpio x=735)
  {
    id: 'rel_servicio_ads', type: 'association',
    source: 'cls_servicio', target: 'cls_ipublicidad',
    points: [[795, 255], [735, 255], [735, 662], [678, 662]],
    label: 'monetiza vía', labelPos: [735, 455], multSource: '1', multTarget: '1'
  },
  // ServicioLiveStreaming --> KafkaBroker (corredor x=712 y tramo horizontal amplio y=1015)
  {
    id: 'rel_servicio_kafka', type: 'association',
    source: 'cls_servicio', target: 'cls_kafka',
    points: [[795, 292], [712, 292], [712, 1015], [272, 1015], [272, 1095]],
    label: 'publica eventos Pub/Sub', labelPos: [500, 1015], multSource: '1', multTarget: '1'
  },
  // KafkaBroker o--> ISuscriptorEventos
  {
    id: 'rel_kafka_isub', type: 'aggregation',
    source: 'cls_kafka', target: 'cls_isuscriptor',
    points: [[490, 1180], [555, 1180]],
    label: 'notifica', multSource: '1', multTarget: '0..*'
  },
  // DataLakeCluster ..|> ISuscriptorEventos
  {
    id: 'rel_datalake_isub', type: 'implements',
    source: 'cls_datalake', target: 'cls_isuscriptor',
    points: [[1197, 1330], [1197, 1415], [720, 1415], [720, 1245]]
  },
  // KubernetesAutoScaler ..|> ISuscriptorEventos
  {
    id: 'rel_k8s_isub', type: 'implements',
    source: 'cls_k8s', target: 'cls_isuscriptor',
    points: [[1687, 1330], [1687, 1415], [720, 1415], [720, 1245]]
  },
  // TransmisionEnVivo ..> DataLakeCluster (por pasillo limpio x=1185, etiqueta en y=950 libre)
  {
    id: 'rel_stream_datalake', type: 'dependency',
    source: 'cls_stream', target: 'cls_datalake',
    points: [[1185, 605], [1185, 1095]],
    label: '«consulta flujos VOD»', labelPos: [1185, 945]
  },
  // KubernetesAutoScaler *--> PodContenedor (pasillo de 95px libre)
  {
    id: 'rel_k8s_pod', type: 'composition',
    source: 'cls_k8s', target: 'cls_pod',
    points: [[1905, 1212], [2000, 1212]],
    label: 'auto-escala', multSource: '1', multTarget: '1..*'
  }
];

/* ============================================================================
 * 2. ESPECIFICACIÓN DEL DIAGRAMA COMPORTAMENTAL UML (DIAGRAMA DE SECUENCIA)
 * ============================================================================ */

const SEQ_CANVAS = { width: 2260, height: 1490 };

const LIFELINES = [
  { id: 'lf_creador', label: 'creador :\nCreadorContenido', stereo: '«actor»', x: 115, fill: '#DCFCE7', stroke: '#15803D' },
  { id: 'lf_espectador', label: 'espectador :\nEspectador', stereo: '«actor»', x: 360, fill: '#DCFCE7', stroke: '#15803D' },
  { id: 'lf_cliente', label: 'app :\nClientePlataforma', stereo: '«Web / App Móvil»', x: 605, fill: '#DBEAFE', stroke: '#1D4ED8' },
  { id: 'lf_servicio', label: 'servicio :\nServicioLiveStreaming', stereo: '«controller»', x: 855, fill: '#BBF7D0', stroke: '#15803D' },
  { id: 'lf_ads', label: 'googleAds :\nGoogleAdsAdapter', stereo: '«IProveedorPublicidad»', x: 1105, fill: '#FEE2E2', stroke: '#DC2626' },
  { id: 'lf_stream', label: 'stream :\nTransmisionEnVivo', stereo: '«entity»', x: 1355, fill: '#DCFCE7', stroke: '#16A34A' },
  { id: 'lf_kafka', label: 'kafka :\nKafkaBroker', stereo: '«Pub/Sub Broker»', x: 1605, fill: '#FEF3C7', stroke: '#D97706' },
  { id: 'lf_datalake', label: 'dataLake :\nDataLakeCluster', stereo: '«Clustered Lake»', x: 1855, fill: '#EDE9FE', stroke: '#7C3AED' },
  { id: 'lf_k8s', label: 'k8s :\nKubernetesAutoScaler', stereo: '«K8s HPA»', x: 2105, fill: '#EDE9FE', stroke: '#7C3AED' }
];

const SEQ_FRAGMENTS = [
  {
    id: 'frag_par_init',
    operator: 'par',
    guard: '[Distribución Asíncrona Publish-Subscribe en Apache Kafka]',
    x: 1525, y: 374, w: 660, h: 108,
    stroke: '#D97706', fill: 'rgba(254, 243, 199, 0.22)'
  },
  {
    id: 'frag_alt_ads',
    operator: 'alt',
    guard: '[Plan FREE (Sin Suscripción Premium): Monetización Google Ads]',
    altDividerY: 735,
    altGuard2: '[Suscriptor PREMIUM / VIP Activo: Beneficio Libre de Anuncios]',
    x: 280, y: 622, w: 910, h: 176,
    stroke: '#DC2626', fill: 'rgba(254, 226, 226, 0.18)'
  },
  {
    id: 'frag_loop_rt',
    operator: 'loop',
    guard: '[Mientras estado == "EN_VIVO" — Streaming A/V, Chat Enriquecido e Ingesta Cloud]',
    x: 45, y: 822, w: 1900, h: 280,
    stroke: '#2563EB', fill: 'rgba(219, 234, 254, 0.18)'
  }
];

const SEQ_MESSAGES = [
  // Fase 1: Inicio de transmisión y auto-escalado
  { num: 1, from: 'lf_creador', to: 'lf_cliente', y: 215, style: 'sync', text: 'iniciarDirecto(idCanal, titulo, "1080p60")' },
  { num: 2, from: 'lf_cliente', to: 'lf_servicio', y: 258, style: 'sync', text: 'iniciarTransmision(idCanal, titulo, "1080p60")' },
  { num: 3, from: 'lf_servicio', to: 'lf_stream', y: 301, style: 'sync', text: '«create» TransmisionEnVivo(titulo, 6000kbps)' },
  { num: 4, from: 'lf_servicio', to: 'lf_kafka', y: 344, style: 'async', text: 'publicar("stream.lifecycle", "STREAM_STARTED", metadata)' },
  { num: 5, from: 'lf_kafka', to: 'lf_datalake', y: 416, style: 'async', text: 'onEventoRecibido("stream.lifecycle", initPipeline)' },
  { num: 6, from: 'lf_kafka', to: 'lf_k8s', y: 458, style: 'async', text: 'evaluarCargaYEscalar(espectadores, streamsActivos)' },
  { num: 7, from: 'lf_servicio', to: 'lf_creador', y: 508, style: 'return', text: 'transmisionActiva(idStream, estado="EN_VIVO")' },

  // Fase 2: Unión de Espectador, Suscripción y Google Ads
  { num: 8, from: 'lf_espectador', to: 'lf_cliente', y: 552, style: 'sync', text: 'abrirStreamYSuscribirse(idStream, plan)' },
  { num: 9, from: 'lf_cliente', to: 'lf_servicio', y: 595, style: 'sync', text: 'unirEspectador(idStream, espectador)' },
  { num: 10, from: 'lf_servicio', to: 'lf_ads', y: 668, style: 'sync', text: 'solicitarAnuncio(categoriaCanal, "PRE_ROLL")' },
  { num: 11, from: 'lf_ads', to: 'lf_espectador', y: 710, style: 'return', text: 'mostrarAnuncio(AnuncioPublicitario Google Ads)' },
  { num: 12, from: 'lf_servicio', to: 'lf_espectador', y: 776, style: 'return', text: 'accesoDirectoSinAnuncios(Suscripcion PREMIUM)' },

  // Fase 3: Loop en Tiempo Real (Audio/Video + Chat Enriquecido + Data Lake)
  { num: 13, from: 'lf_creador', to: 'lf_stream', y: 868, style: 'async', text: 'transmitirChunkAV("VIDEO_AUDIO", bytes, "H264/AAC")' },
  { num: 14, from: 'lf_stream', to: 'lf_kafka', y: 910, style: 'async', text: 'publicar("stream.av", idStream, chunkAudioVideo)' },
  { num: 15, from: 'lf_kafka', to: 'lf_espectador', y: 952, style: 'async', text: 'entregarFlujoTiempoReal(chunkAudioVideo)' },
  { num: 16, from: 'lf_espectador', to: 'lf_servicio', y: 994, style: 'sync', text: 'publicarMensajeChat(idStream, textoEnriquecido)' },
  { num: 17, from: 'lf_servicio', to: 'lf_kafka', y: 1036, style: 'async', text: 'publicar("stream.chat", idStream, MensajeChatJSON)' },
  { num: 18, from: 'lf_kafka', to: 'lf_datalake', y: 1078, style: 'async', text: 'ingestarDatoMultiEstructurado("AV+RICHTEXT", payload)' },

  // Fase 4: Herramienta de Creación, Cierre y Generación de VOD
  { num: 19, from: 'lf_creador', to: 'lf_servicio', y: 1134, style: 'sync', text: 'usarHerramienta("CREAR_CLIP_Y_OVERLAY", 30s)' },
  { num: 20, from: 'lf_creador', to: 'lf_servicio', y: 1178, style: 'sync', text: 'finalizarTransmision(idStream)' },
  { num: 21, from: 'lf_servicio', to: 'lf_stream', y: 1222, style: 'sync', text: 'generarVOD(dataLake)' },
  { num: 22, from: 'lf_stream', to: 'lf_datalake', y: 1266, style: 'sync', text: 'consolidarFlujoParaVOD(idStream)' },
  { num: 23, from: 'lf_datalake', to: 'lf_stream', y: 1310, style: 'return', text: 'datosConsolidados(urlCloudStorage, duracion, tamanoMB)' },
  { num: 24, from: 'lf_servicio', to: 'lf_kafka', y: 1354, style: 'async', text: 'publicar("stream.lifecycle", "VOD_READY_STREAM_ENDED", vod)' },
  { num: 25, from: 'lf_kafka', to: 'lf_k8s', y: 1398, style: 'async', text: 'escalarReplicas(minPods, "Scale-Down automático")' }
];

const SEQ_ACTIVATIONS = [
  { lifeline: 'lf_creador', y1: 205, y2: 1200 },
  { lifeline: 'lf_espectador', y1: 545, y2: 1090 },
  { lifeline: 'lf_cliente', y1: 210, y2: 270 },
  { lifeline: 'lf_cliente', y1: 548, y2: 610 },
  { lifeline: 'lf_servicio', y1: 250, y2: 515 },
  { lifeline: 'lf_servicio', y1: 590, y2: 785 },
  { lifeline: 'lf_servicio', y1: 988, y2: 1045 },
  { lifeline: 'lf_servicio', y1: 1128, y2: 1365 },
  { lifeline: 'lf_ads', y1: 658, y2: 718 },
  { lifeline: 'lf_stream', y1: 295, y2: 330 },
  { lifeline: 'lf_stream', y1: 860, y2: 922 },
  { lifeline: 'lf_stream', y1: 1215, y2: 1322 },
  { lifeline: 'lf_kafka', y1: 338, y2: 470 },
  { lifeline: 'lf_kafka', y1: 902, y2: 1088 },
  { lifeline: 'lf_kafka', y1: 1348, y2: 1410 },
  { lifeline: 'lf_datalake', y1: 408, y2: 440 },
  { lifeline: 'lf_datalake', y1: 1070, y2: 1096 },
  { lifeline: 'lf_datalake', y1: 1260, y2: 1318 },
  { lifeline: 'lf_k8s', y1: 448, y2: 480 },
  { lifeline: 'lf_k8s', y1: 1390, y2: 1422 }
];

/* ============================================================================
 * 3. CONSTRUCCIÓN DE ARCHIVOS NATIVOS DRAW.IO (.drawio / mxGraphModel XML)
 * ============================================================================ */

function buildClassDiagramMxGraph() {
  const cells = [];
  cells.push('<mxCell id="0"/>');
  cells.push('<mxCell id="1" parent="0"/>');

  cells.push(
    `<mxCell id="title_cls" value="&lt;b style=&quot;font-size:18px;&quot;&gt;DIAGRAMA UML ESTRUCTURAL — DIAGRAMA DE CLASES (PLATAFORMA LIVE STREAMING CLOUD)&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:12px;color:#475569;&quot;&gt;Clientes Web/Móvil • Dominio de Canales, Suscripciones, Chat Enriquecido, VODs y Google Ads • Apache Kafka Pub/Sub • Data Lake Cluster &amp; Kubernetes HPA&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F8FAFC;strokeColor=#CBD5E1;align=center;verticalAlign=middle;" vertex="1" parent="1"><mxGeometry x="30" y="15" width="2260" height="50" as="geometry"/></mxCell>`
  );

  for (const pkg of PACKAGES) {
    cells.push(
      `<mxCell id="${pkg.id}" value="${escXml(pkg.title)}" style="swimlane;fontStyle=1;align=left;verticalAlign=top;startSize=30;spacingLeft=12;fillColor=${pkg.headerFill};swimlaneFillColor=${pkg.fill};strokeColor=${pkg.stroke};fontColor=${pkg.textColor};fontSize=13;rounded=1;arcSize=4;container=0;collapsible=0;html=1;" vertex="1" parent="1"><mxGeometry x="${pkg.x}" y="${pkg.y}" width="${pkg.w}" height="${pkg.h}" as="geometry"/></mxCell>`
    );
  }

  for (const cls of CLASSES) {
    const headerLabel = cls.stereotype
      ? `&lt;i style=&quot;font-size:10px;&quot;&gt;${escXml(cls.stereotype)}&lt;/i&gt;&lt;br&gt;&lt;b&gt;${escXml(cls.name)}&lt;/b&gt;`
      : `&lt;b&gt;${escXml(cls.name)}&lt;/b&gt;`;
    const headerH = cls.stereotype ? 38 : 28;
    const bodyH = cls.h - headerH;
    const hasAttrs = cls.attrs.length > 0;
    const attrH = hasAttrs ? Math.max(26, Math.round(bodyH * (cls.attrs.length / (cls.attrs.length + cls.methods.length + 0.3)))) : 8;
    const methodH = Math.max(24, bodyH - attrH - 8);

    cells.push(
      `<mxCell id="${cls.id}" value="${headerLabel}" style="swimlane;fontStyle=0;childLayout=stackLayout;horizontal=1;startSize=${headerH};fillColor=${cls.headerFill};swimlaneFillColor=#FFFFFF;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginBottom=0;strokeColor=${cls.stroke};strokeWidth=1.5;fontSize=12;align=center;html=1;" vertex="1" parent="1"><mxGeometry x="${cls.x}" y="${cls.y}" width="${cls.w}" height="${cls.h}" as="geometry"/></mxCell>`
    );

    const attrHtml = cls.attrs.map((a) => escXml(a)).join('&lt;br&gt;');
    cells.push(
      `<mxCell id="${cls.id}_attrs" value="${attrHtml}" style="text;strokeColor=none;fillColor=none;align=left;verticalAlign=top;spacingLeft=6;spacingRight=4;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;whiteSpace=wrap;html=1;fontSize=11;fontFamily=Consolas,monospace;" vertex="1" parent="${cls.id}"><mxGeometry y="${headerH}" width="${cls.w}" height="${attrH}" as="geometry"/></mxCell>`
    );

    cells.push(
      `<mxCell id="${cls.id}_sep" value="" style="line;strokeWidth=1;fillColor=none;strokeColor=${cls.stroke};align=left;verticalAlign=middle;spacingTop=-1;spacingLeft=3;spacingRight=3;rotatable=0;labelPosition=right;points=[];portConstraint=eastwest;" vertex="1" parent="${cls.id}"><mxGeometry y="${headerH + attrH}" width="${cls.w}" height="8" as="geometry"/></mxCell>`
    );

    const methodHtml = cls.methods.map((m) => escXml(m)).join('&lt;br&gt;');
    cells.push(
      `<mxCell id="${cls.id}_methods" value="${methodHtml}" style="text;strokeColor=none;fillColor=none;align=left;verticalAlign=top;spacingLeft=6;spacingRight=4;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;whiteSpace=wrap;html=1;fontSize=11;fontFamily=Consolas,monospace;" vertex="1" parent="${cls.id}"><mxGeometry y="${headerH + attrH + 8}" width="${cls.w}" height="${methodH}" as="geometry"/></mxCell>`
    );
  }

  for (const rel of RELATIONS) {
    let style = 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeWidth=1.5;strokeColor=#334155;fontSize=11;fontColor=#0F172A;labelBackgroundColor=#FFFFFF;';
    if (rel.type === 'extends') {
      style += 'endArrow=block;endFill=0;endSize=10;';
    } else if (rel.type === 'implements') {
      style += 'dashed=1;dashPattern=6 4;endArrow=block;endFill=0;endSize=10;';
    } else if (rel.type === 'composition') {
      style += 'startArrow=diamondThin;startFill=1;startSize=12;endArrow=open;endFill=0;endSize=8;';
    } else if (rel.type === 'aggregation') {
      style += 'startArrow=diamondThin;startFill=0;startSize=12;endArrow=open;endFill=0;endSize=8;';
    } else if (rel.type === 'dependency') {
      style += 'dashed=1;dashPattern=5 4;endArrow=open;endFill=0;endSize=8;';
    } else {
      style += 'endArrow=open;endFill=0;endSize=8;';
    }

    const pts = rel.points;
    const srcPt = pts[0];
    const tgtPt = pts[pts.length - 1];
    const midPts = pts.slice(1, -1);

    let ptsXml = '';
    if (midPts.length > 0) {
      ptsXml = `<Array as="points">${midPts.map(([px, py]) => `<mxPoint x="${px}" y="${py}"/>`).join('')}</Array>`;
    }

    const labelStr = rel.label ? escXml(rel.label) : '';
    cells.push(
      `<mxCell id="${rel.id}" value="${labelStr}" style="${style}" edge="1" parent="1" source="${rel.source}" target="${rel.target}"><mxGeometry relative="1" as="geometry"><mxPoint x="${srcPt[0]}" y="${srcPt[1]}" as="sourcePoint"/><mxPoint x="${tgtPt[0]}" y="${tgtPt[1]}" as="targetPoint"/>${ptsXml}</mxGeometry></mxCell>`
    );

    if (rel.multSource) {
      cells.push(
        `<mxCell id="${rel.id}_ms" value="${escXml(rel.multSource)}" style="edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;points=[];fontSize=10;fontStyle=1;labelBackgroundColor=#FFFFFF;" vertex="1" connectable="0" parent="${rel.id}"><mxGeometry x="-0.78" y="-10" relative="1" as="geometry"><mxPoint as="offset"/></mxGeometry></mxCell>`
      );
    }
    if (rel.multTarget) {
      cells.push(
        `<mxCell id="${rel.id}_mt" value="${escXml(rel.multTarget)}" style="edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;points=[];fontSize=10;fontStyle=1;labelBackgroundColor=#FFFFFF;" vertex="1" connectable="0" parent="${rel.id}"><mxGeometry x="0.78" y="-10" relative="1" as="geometry"><mxPoint as="offset"/></mxGeometry></mxCell>`
      );
    }
  }

  return `<mxGraphModel dx="1900" dy="1150" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${CLASS_CANVAS.width}" pageHeight="${CLASS_CANVAS.height}" math="0" shadow="0"><root>${cells.join('')}</root></mxGraphModel>`;
}

function buildSequenceDiagramMxGraph() {
  const cells = [];
  cells.push('<mxCell id="0"/>');
  cells.push('<mxCell id="1" parent="0"/>');

  const lfMap = Object.fromEntries(LIFELINES.map((l) => [l.id, l]));

  cells.push(
    `<mxCell id="title_seq" value="&lt;b style=&quot;font-size:18px;&quot;&gt;DIAGRAMA UML COMPORTAMENTAL — DIAGRAMA DE SECUENCIA (FLUJO EN TIEMPO REAL LIVE STREAMING)&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:12px;color:#475569;&quot;&gt;Inicio y Auto-Escalado Kubernetes • Suscripción y Google Ads • Streaming A/V + Chat Enriquecido vía Apache Kafka Pub/Sub • Ingesta Data Lake y Generación de VOD&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F8FAFC;strokeColor=#CBD5E1;align=center;verticalAlign=middle;" vertex="1" parent="1"><mxGeometry x="35" y="15" width="2185" height="50" as="geometry"/></mxCell>`
  );

  for (const frag of SEQ_FRAGMENTS) {
    cells.push(
      `<mxCell id="${frag.id}" value="${escXml(frag.operator)}" style="shape=umlFrame;whiteSpace=wrap;html=1;width=65;height=24;boundedLbl=1;verticalAlign=middle;align=center;fontStyle=1;fontSize=12;strokeColor=${frag.stroke};fillColor=#FFFFFF;swimlaneFillColor=#F8FAFC;strokeWidth=1.5;" vertex="1" parent="1"><mxGeometry x="${frag.x}" y="${frag.y}" width="${frag.w}" height="${frag.h}" as="geometry"/></mxCell>`
    );
    cells.push(
      `<mxCell id="${frag.id}_guard" value="${escXml(frag.guard)}" style="text;html=1;align=left;verticalAlign=middle;fontSize=11;fontStyle=3;fontColor=#1E293B;fillColor=#FFFFFF;" vertex="1" parent="1"><mxGeometry x="${frag.x + 100}" y="${frag.y + 3}" width="440" height="20" as="geometry"/></mxCell>`
    );
    if (frag.altDividerY) {
      cells.push(
        `<mxCell id="${frag.id}_div" value="" style="endArrow=none;dashed=1;dashPattern=6 4;html=1;strokeColor=${frag.stroke};strokeWidth=1.2;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${frag.x}" y="${frag.altDividerY}" as="sourcePoint"/><mxPoint x="${frag.x + frag.w}" y="${frag.altDividerY}" as="targetPoint"/></mxGeometry></mxCell>`
      );
      cells.push(
        `<mxCell id="${frag.id}_guard2" value="${escXml(frag.altGuard2)}" style="text;html=1;align=left;verticalAlign=middle;fontSize=11;fontStyle=3;fontColor=#15803D;fillColor=#FFFFFF;" vertex="1" parent="1"><mxGeometry x="${frag.x + 100}" y="${frag.altDividerY + 4}" width="430" height="20" as="geometry"/></mxCell>`
      );
    }
  }

  for (const lf of LIFELINES) {
    const labelHtml = `&lt;i style=&quot;font-size:10px;&quot;&gt;${escXml(lf.stereo)}&lt;/i&gt;&lt;br&gt;&lt;b&gt;${escXml(lf.label).replace(/\n/g, '&lt;br&gt;')}&lt;/b&gt;`;
    cells.push(
      `<mxCell id="${lf.id}" value="${labelHtml}" style="shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;outlineConnect=0;size=62;fillColor=${lf.fill};strokeColor=${lf.stroke};strokeWidth=1.5;fontSize=11;" vertex="1" parent="1"><mxGeometry x="${lf.x - 95}" y="88" width="190" height="1355" as="geometry"/></mxCell>`
    );
  }

  SEQ_ACTIVATIONS.forEach((act, idx) => {
    const lf = lfMap[act.lifeline];
    cells.push(
      `<mxCell id="act_${idx}" value="" style="html=1;points=[];perimeter=orthogonalPerimeter;fillColor=${lf.fill};strokeColor=${lf.stroke};strokeWidth=1.2;" vertex="1" parent="1"><mxGeometry x="${lf.x - 7}" y="${act.y1}" width="14" height="${act.y2 - act.y1}" as="geometry"/></mxCell>`
    );
  });

  for (const msg of SEQ_MESSAGES) {
    const fromX = lfMap[msg.from].x;
    const toX = lfMap[msg.to].x;
    const dir = toX > fromX ? 1 : -1;
    const x1 = fromX + dir * 7;
    const x2 = toX - dir * 7;

    let style = 'html=1;verticalAlign=bottom;labelBackgroundColor=#FFFFFF;fontSize=11;fontColor=#0F172A;strokeWidth=1.5;';
    if (msg.style === 'sync') {
      style += 'endArrow=block;endFill=1;strokeColor=#1E293B;';
    } else if (msg.style === 'async') {
      style += 'endArrow=open;endFill=0;strokeColor=#0369A1;';
    } else {
      style += 'dashed=1;dashPattern=5 4;endArrow=open;endFill=0;strokeColor=#475569;';
    }

    const label = `${msg.num}: ${escXml(msg.text)}`;
    cells.push(
      `<mxCell id="msg_${msg.num}" value="${label}" style="${style}" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${msg.y}" as="sourcePoint"/><mxPoint x="${x2}" y="${msg.y}" as="targetPoint"/></mxGeometry></mxCell>`
    );
  }

  return `<mxGraphModel dx="1850" dy="1150" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${SEQ_CANVAS.width}" pageHeight="${SEQ_CANVAS.height}" math="0" shadow="0"><root>${cells.join('')}</root></mxGraphModel>`;
}

function wrapMxFile(pages) {
  const diagXml = pages
    .map((p) => `  <diagram id="${p.id}" name="${escXml(p.name)}">${p.xml}</diagram>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile host="app.diagrams.net" modified="2026-12-10T22:20:00.000Z" agent="draw.io UML Generator" version="24.7.17" type="device">\n${diagXml}\n</mxfile>\n`;
}

/* ============================================================================
 * 4. RENDERIZADOR VECTORIAL SVG DE ALTA PRECISIÓN (ESPEJO EXACTO DEL DRAW.IO)
 * ============================================================================ */

function renderClassDiagramSVG() {
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CLASS_CANVAS.width} ${CLASS_CANVAS.height}" width="100%" height="auto" style="font-family:'Segoe UI',system-ui,sans-serif;background:#FFFFFF;">`);

  parts.push(`
  <defs>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F1F5F9" stroke-width="1"/>
    </pattern>
    <filter id="cardShadow" x="-2%" y="-2%" width="104%" height="106%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0F172A" flood-opacity="0.07"/>
    </filter>
  </defs>
  <rect width="${CLASS_CANVAS.width}" height="${CLASS_CANVAS.height}" fill="url(#grid)"/>
  `);

  parts.push(`
  <rect x="30" y="15" width="2260" height="52" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="1160" y="38" text-anchor="middle" font-size="18" font-weight="700" fill="#0F172A">DIAGRAMA UML ESTRUCTURAL — DIAGRAMA DE CLASES (PLATAFORMA LIVE STREAMING CLOUD)</text>
  <text x="1160" y="57" text-anchor="middle" font-size="12.5" fill="#475569">Clientes Web y App Móvil • Dominio Core (Canales, Suscripciones, Chat Enriquecido, VODs, Herramientas, Google Ads) • Apache Kafka Pub/Sub • Data Lake &amp; Kubernetes HPA</text>
  `);

  for (const pkg of PACKAGES) {
    parts.push(`
    <g>
      <rect x="${pkg.x}" y="${pkg.y}" width="${pkg.w}" height="${pkg.h}" rx="8" fill="${pkg.fill}" stroke="${pkg.stroke}" stroke-width="1.8"/>
      <path d="M ${pkg.x} ${pkg.y + 32} L ${pkg.x} ${pkg.y + 8} Q ${pkg.x} ${pkg.y} ${pkg.x + 8} ${pkg.y} L ${pkg.x + pkg.w - 8} ${pkg.y} Q ${pkg.x + pkg.w} ${pkg.y} ${pkg.x + pkg.w} ${pkg.y + 8} L ${pkg.x + pkg.w} ${pkg.y + 32} Z" fill="${pkg.headerFill}" stroke="${pkg.stroke}" stroke-width="1.5"/>
      <text x="${pkg.x + 14}" y="${pkg.y + 21}" font-size="13.5" font-weight="700" fill="${pkg.textColor}">${escXml(pkg.title)}</text>
    </g>`);
  }

  function drawUmlRelation(rel) {
    const pts = rel.points;
    const isDashed = rel.type === 'implements' || rel.type === 'dependency';
    const dashAttr = isDashed ? 'stroke-dasharray="7,5"' : '';
    const out = [];

    const pLast = pts[pts.length - 1];
    const pPrev = pts[pts.length - 2];
    const dxEnd = pLast[0] - pPrev[0];
    const dyEnd = pLast[1] - pPrev[1];
    const lenEnd = Math.hypot(dxEnd, dyEnd) || 1;
    const uxEnd = dxEnd / lenEnd;
    const uyEnd = dyEnd / lenEnd;

    const p0 = pts[0];
    const p1 = pts[1];
    const dxStart = p1[0] - p0[0];
    const dyStart = p1[1] - p0[1];
    const lenStart = Math.hypot(dxStart, dyStart) || 1;
    const uxStart = dxStart / lenStart;
    const uyStart = dyStart / lenStart;

    const linePts = pts.map((p) => [...p]);
    if (rel.type === 'extends' || rel.type === 'implements') {
      linePts[linePts.length - 1] = [pLast[0] - uxEnd * 12, pLast[1] - uyEnd * 12];
    }
    if (rel.type === 'composition' || rel.type === 'aggregation') {
      linePts[0] = [p0[0] + uxStart * 14, p0[1] + uyStart * 14];
    }

    const dLine = linePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
    out.push(`<path d="${dLine}" fill="none" stroke="#334155" stroke-width="1.8" ${dashAttr}/>`);

    const px = -uyEnd;
    const py = uxEnd;
    if (rel.type === 'extends' || rel.type === 'implements') {
      const bx = pLast[0] - uxEnd * 12;
      const by = pLast[1] - uyEnd * 12;
      const tri = `${pLast[0]},${pLast[1]} ${bx + px * 7},${by + py * 7} ${bx - px * 7},${by - py * 7}`;
      out.push(`<polygon points="${tri}" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>`);
    } else {
      const bx = pLast[0] - uxEnd * 10;
      const by = pLast[1] - uyEnd * 10;
      out.push(`<polyline points="${bx + px * 5.5},${by + py * 5.5} ${pLast[0]},${pLast[1]} ${bx - px * 5.5},${by - py * 5.5}" fill="none" stroke="#334155" stroke-width="1.8"/>`);
    }

    if (rel.type === 'composition' || rel.type === 'aggregation') {
      const spx = -uyStart;
      const spy = uxStart;
      const mx = p0[0] + uxStart * 7;
      const my = p0[1] + uyStart * 7;
      const ex = p0[0] + uxStart * 14;
      const ey = p0[1] + uyStart * 14;
      const diamond = `${p0[0]},${p0[1]} ${mx + spx * 5},${my + spy * 5} ${ex},${ey} ${mx - spx * 5},${my - spy * 5}`;
      const fillD = rel.type === 'composition' ? '#334155' : '#FFFFFF';
      out.push(`<polygon points="${diamond}" fill="${fillD}" stroke="#334155" stroke-width="1.8"/>`);
    }

    if (rel.label) {
      let lx, ly;
      if (rel.labelPos) {
        [lx, ly] = rel.labelPos;
      } else {
        let bestIdx = 0;
        let bestLen = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const segLen = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
          if (segLen > bestLen) {
            bestLen = segLen;
            bestIdx = i;
          }
        }
        lx = (pts[bestIdx][0] + pts[bestIdx + 1][0]) / 2;
        ly = (pts[bestIdx][1] + pts[bestIdx + 1][1]) / 2;
      }
      const tw = rel.label.length * 6.4 + 14;
      out.push(`<rect x="${lx - tw / 2}" y="${ly - 10}" width="${tw}" height="19" rx="4" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>`);
      out.push(`<text x="${lx}" y="${ly + 3.5}" text-anchor="middle" font-size="10.8" font-weight="600" fill="#1E293B">${escXml(rel.label)}</text>`);
    }

    if (rel.multSource) {
      const mx = p0[0] + uxStart * 22 + (-uyStart) * 12;
      const my = p0[1] + uyStart * 22 + (uxStart) * 12;
      out.push(`<rect x="${mx - 13}" y="${my - 8}" width="26" height="14" rx="3" fill="#FFFFFF" opacity="0.94"/>`);
      out.push(`<text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="10.2" font-weight="700" fill="#0F172A">${escXml(rel.multSource)}</text>`);
    }
    if (rel.multTarget) {
      const mx = pLast[0] - uxEnd * 20 + (-uyEnd) * 12;
      const my = pLast[1] - uyEnd * 20 + (uxEnd) * 12;
      out.push(`<rect x="${mx - 13}" y="${my - 8}" width="26" height="14" rx="3" fill="#FFFFFF" opacity="0.94"/>`);
      out.push(`<text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="10.2" font-weight="700" fill="#0F172A">${escXml(rel.multTarget)}</text>`);
    }

    return out.join('\n');
  }

  for (const rel of RELATIONS) {
    parts.push(drawUmlRelation(rel));
  }

  for (const cls of CLASSES) {
    const headerH = cls.stereotype ? 38 : 28;
    const attrLineH = 15.2;
    const attrBoxH = cls.attrs.length > 0 ? cls.attrs.length * attrLineH + 10 : 10;
    const sepY = cls.y + headerH + attrBoxH;

    parts.push(`<g filter="url(#cardShadow)">`);
    parts.push(`<rect x="${cls.x}" y="${cls.y}" width="${cls.w}" height="${cls.h}" rx="4" fill="#FFFFFF" stroke="${cls.stroke}" stroke-width="1.8"/>`);
    parts.push(`<path d="M ${cls.x} ${cls.y + headerH} L ${cls.x} ${cls.y + 4} Q ${cls.x} ${cls.y} ${cls.x + 4} ${cls.y} L ${cls.x + cls.w - 4} ${cls.y} Q ${cls.x + cls.w} ${cls.y} ${cls.x + cls.w} ${cls.y + 4} L ${cls.x + cls.w} ${cls.y + headerH} Z" fill="${cls.headerFill}" stroke="${cls.stroke}" stroke-width="1.5"/>`);

    if (cls.stereotype) {
      parts.push(`<text x="${cls.x + cls.w / 2}" y="${cls.y + 14}" text-anchor="middle" font-size="10.5" font-style="italic" fill="#334155">${escXml(cls.stereotype)}</text>`);
      parts.push(`<text x="${cls.x + cls.w / 2}" y="${cls.y + 30}" text-anchor="middle" font-size="12.5" font-weight="700" ${cls.stereotype === '«abstract»' ? 'font-style="italic"' : ''} fill="#0F172A">${escXml(cls.name)}</text>`);
    } else {
      parts.push(`<text x="${cls.x + cls.w / 2}" y="${cls.y + 19}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0F172A">${escXml(cls.name)}</text>`);
    }

    cls.attrs.forEach((attr, idx) => {
      parts.push(`<text x="${cls.x + 8}" y="${cls.y + headerH + 15 + idx * attrLineH}" font-family="Consolas,'Courier New',monospace" font-size="10.3" fill="#1E293B">${escXml(attr)}</text>`);
    });

    parts.push(`<line x1="${cls.x}" y1="${sepY}" x2="${cls.x + cls.w}" y2="${sepY}" stroke="${cls.stroke}" stroke-width="1.2"/>`);

    cls.methods.forEach((m, idx) => {
      parts.push(`<text x="${cls.x + 8}" y="${sepY + 15 + idx * 15.2}" font-family="Consolas,'Courier New',monospace" font-size="10.1" fill="#0F172A">${escXml(m)}</text>`);
    });
    parts.push(`</g>`);
  }

  // Leyenda UML
  parts.push(`
  <g transform="translate(535, 1285)">
    <rect x="0" y="0" width="350" height="175" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>
    <text x="12" y="20" font-size="11.5" font-weight="700" fill="#0F172A">Leyenda de Notación UML 2.5 (draw.io)</text>
    <line x1="14" y1="40" x2="65" y2="40" stroke="#334155" stroke-width="1.8"/><polygon points="75,40 65,34 65,46" fill="#FFFFFF" stroke="#334155" stroke-width="1.6"/><text x="88" y="44" font-size="10.8" fill="#334155">Herencia / Generalización (extends)</text>
    <line x1="14" y1="66" x2="65" y2="66" stroke="#334155" stroke-width="1.8" stroke-dasharray="5,4"/><polygon points="75,66 65,60 65,72" fill="#FFFFFF" stroke="#334155" stroke-width="1.6"/><text x="88" y="70" font-size="10.8" fill="#334155">Realización de Interfaz (implements)</text>
    <polygon points="14,92 22,87 30,92 22,97" fill="#334155" stroke="#334155"/><line x1="30" y1="92" x2="75" y2="92" stroke="#334155" stroke-width="1.8"/><text x="88" y="96" font-size="10.8" fill="#334155">Composición Fuerte (ciclo de vida)</text>
    <polygon points="14,118 22,113 30,118 22,123" fill="#FFFFFF" stroke="#334155" stroke-width="1.6"/><line x1="30" y1="118" x2="75" y2="118" stroke="#334155" stroke-width="1.8"/><text x="88" y="122" font-size="10.8" fill="#334155">Agregación (contenedor / suscriptores)</text>
    <line x1="14" y1="144" x2="74" y2="144" stroke="#334155" stroke-width="1.8"/><polyline points="66,139 75,144 66,149" fill="none" stroke="#334155" stroke-width="1.8"/><text x="88" y="148" font-size="10.8" fill="#334155">Asociación Dirigida / Dependencia (--&gt;)</text>
  </g>`);

  parts.push(`</svg>`);
  return parts.join('\n');
}

function renderSequenceDiagramSVG() {
  const parts = [];
  const lfMap = Object.fromEntries(LIFELINES.map((l) => [l.id, l]));

  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SEQ_CANVAS.width} ${SEQ_CANVAS.height}" width="100%" height="auto" style="font-family:'Segoe UI',system-ui,sans-serif;background:#FFFFFF;">`);
  parts.push(`
  <defs>
    <pattern id="gridSeq" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F1F5F9" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${SEQ_CANVAS.width}" height="${SEQ_CANVAS.height}" fill="url(#gridSeq)"/>
  `);

  parts.push(`
  <rect x="35" y="15" width="2185" height="52" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="1127" y="38" text-anchor="middle" font-size="18" font-weight="700" fill="#0F172A">DIAGRAMA UML COMPORTAMENTAL — DIAGRAMA DE SECUENCIA (FLUJO EN TIEMPO REAL LIVE STREAMING)</text>
  <text x="1127" y="57" text-anchor="middle" font-size="12.5" fill="#475569">Inicio y Auto-Escalado Kubernetes • Suscripción y Google Ads • Streaming A/V + Chat Enriquecido vía Apache Kafka Pub/Sub • Data Lake y Generación de VOD</text>
  `);

  // Fondos de fragmentos combinados (detrás de lifelines)
  for (const frag of SEQ_FRAGMENTS) {
    parts.push(`<rect x="${frag.x}" y="${frag.y}" width="${frag.w}" height="${frag.h}" rx="4" fill="${frag.fill}" stroke="${frag.stroke}" stroke-width="1.8"/>`);
    if (frag.altDividerY) {
      parts.push(`<line x1="${frag.x}" y1="${frag.altDividerY}" x2="${frag.x + frag.w}" y2="${frag.altDividerY}" stroke="${frag.stroke}" stroke-width="1.5" stroke-dasharray="7,5"/>`);
    }
  }

  // Lifelines
  for (const lf of LIFELINES) {
    const lines = lf.label.split('\n');
    parts.push(`
    <g>
      <line x1="${lf.x}" y1="150" x2="${lf.x}" y2="1435" stroke="#64748B" stroke-width="1.5" stroke-dasharray="6,5"/>
      <rect x="${lf.x - 96}" y="86" width="192" height="64" rx="5" fill="${lf.fill}" stroke="${lf.stroke}" stroke-width="1.8"/>
      <text x="${lf.x}" y="104" text-anchor="middle" font-size="10.2" font-style="italic" fill="#334155">${escXml(lf.stereo)}</text>
      <text x="${lf.x}" y="122" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">${escXml(lines[0])}</text>
      <text x="${lf.x}" y="139" text-anchor="middle" font-size="11.5" font-weight="700" text-decoration="underline" fill="#0F172A">${escXml(lines[1] || '')}</text>

      <rect x="${lf.x - 84}" y="1435" width="168" height="36" rx="4" fill="${lf.fill}" stroke="${lf.stroke}" stroke-width="1.3"/>
      <text x="${lf.x}" y="1457" text-anchor="middle" font-size="10.8" font-weight="700" fill="#0F172A">${escXml(lines[1] || lines[0])}</text>
    </g>`);
  }

  // Barras de Activación
  for (const act of SEQ_ACTIVATIONS) {
    const lf = lfMap[act.lifeline];
    parts.push(`<rect x="${lf.x - 7}" y="${act.y1}" width="14" height="${act.y2 - act.y1}" rx="2" fill="${lf.fill}" stroke="${lf.stroke}" stroke-width="1.4"/>`);
  }

  // Etiquetas de fragmentos combinados ENCIMA de barras de activación con cápsula blanca nítida
  for (const frag of SEQ_FRAGMENTS) {
    const guardW = frag.guard.length * 6.2 + 18;
    parts.push(`
    <g>
      <polygon points="${frag.x},${frag.y} ${frag.x + 62},${frag.y} ${frag.x + 62},${frag.y + 18} ${frag.x + 52},${frag.y + 26} ${frag.x},${frag.y + 26}" fill="#FFFFFF" stroke="${frag.stroke}" stroke-width="1.6"/>
      <text x="${frag.x + 28}" y="${frag.y + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="#0F172A">${escXml(frag.operator)}</text>
      <rect x="${frag.x + 98}" y="${frag.y + 4}" width="${guardW}" height="19" rx="4" fill="#FFFFFF" stroke="${frag.stroke}" stroke-width="0.9"/>
      <text x="${frag.x + 107}" y="${frag.y + 17.5}" font-size="11.2" font-weight="700" font-style="italic" fill="#1E293B">${escXml(frag.guard)}</text>
    </g>`);
    if (frag.altDividerY) {
      const g2W = frag.altGuard2.length * 6.2 + 18;
      parts.push(`<rect x="${frag.x + 98}" y="${frag.altDividerY + 5}" width="${g2W}" height="19" rx="4" fill="#FFFFFF" stroke="#16A34A" stroke-width="0.9"/>`);
      parts.push(`<text x="${frag.x + 107}" y="${frag.altDividerY + 18.5}" font-size="11.2" font-weight="700" font-style="italic" fill="#15803D">${escXml(frag.altGuard2)}</text>`);
    }
  }

  // Mensajes de Secuencia
  for (const msg of SEQ_MESSAGES) {
    const fromX = lfMap[msg.from].x;
    const toX = lfMap[msg.to].x;
    const dir = toX > fromX ? 1 : -1;
    const x1 = fromX + dir * 7;
    const x2 = toX - dir * 7;
    const color = msg.style === 'sync' ? '#0F172A' : msg.style === 'async' ? '#0369A1' : '#475569';
    const dash = msg.style === 'return' ? 'stroke-dasharray="6,4"' : '';

    const lineEndX = msg.style === 'sync' ? x2 - dir * 10 : x2;
    parts.push(`<line x1="${x1}" y1="${msg.y}" x2="${lineEndX}" y2="${msg.y}" stroke="${color}" stroke-width="1.8" ${dash}/>`);

    if (msg.style === 'sync') {
      parts.push(`<polygon points="${x2},${msg.y} ${x2 - dir * 10},${msg.y - 5.5} ${x2 - dir * 10},${msg.y + 5.5}" fill="${color}"/>`);
    } else {
      parts.push(`<polyline points="${x2 - dir * 9},${msg.y - 5.5} ${x2},${msg.y} ${x2 - dir * 9},${msg.y + 5.5}" fill="none" stroke="${color}" stroke-width="1.8"/>`);
    }

    const fullText = `${msg.num}: ${msg.text}`;
    const midX = (x1 + x2) / 2;
    const tw = fullText.length * 6.2 + 14;
    parts.push(`<rect x="${midX - tw / 2}" y="${msg.y - 20}" width="${tw}" height="16" rx="3" fill="#FFFFFF" opacity="0.96"/>`);
    parts.push(`<text x="${midX}" y="${msg.y - 8}" text-anchor="middle" font-size="11" font-weight="600" fill="${color}">${escXml(fullText)}</text>`);
  }

  parts.push(`</svg>`);
  return parts.join('\n');
}

/* ============================================================================
 * 5. GENERACIÓN DE ARCHIVOS .DRAWIO Y DOCUMENTO HTML PARA EXPORTACIÓN PDF
 * ============================================================================ */

const classMx = buildClassDiagramMxGraph();
const seqMx = buildSequenceDiagramMxGraph();

fs.writeFileSync(
  path.join(DIAG_DIR, 'Diagrama_Estructural_Clases.drawio'),
  wrapMxFile([{ id: 'uml-clases-1', name: '1. Diagrama de Clases (Estructural)', xml: classMx }]),
  'utf8'
);

fs.writeFileSync(
  path.join(DIAG_DIR, 'Diagrama_Comportamental_Secuencia.drawio'),
  wrapMxFile([{ id: 'uml-secuencia-1', name: '2. Diagrama de Secuencia (Comportamental)', xml: seqMx }]),
  'utf8'
);

fs.writeFileSync(
  path.join(DIAG_DIR, 'Modelado_UML_LiveStreaming_Completo.drawio'),
  wrapMxFile([
    { id: 'uml-clases-1', name: '1. Diagrama de Clases (Estructural)', xml: classMx },
    { id: 'uml-secuencia-1', name: '2. Diagrama de Secuencia (Comportamental)', xml: seqMx }
  ]),
  'utf8'
);

const svgClases = renderClassDiagramSVG();
const svgSecuencia = renderSequenceDiagramSVG();

fs.writeFileSync(path.join(DIAG_DIR, 'Diagrama_Estructural_Clases.svg'), svgClases, 'utf8');
fs.writeFileSync(path.join(DIAG_DIR, 'Diagrama_Comportamental_Secuencia.svg'), svgSecuencia, 'utf8');

const htmlDoc = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Modelado de Software UML — Plataforma NextGen Live Streaming</title>
  <style>
    @page {
      size: A3 landscape;
      margin: 8mm 10mm;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      color: #0F172A;
      background: #FFFFFF;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page {
      width: 100%;
      height: 278mm;
      page-break-after: always;
      page-break-inside: avoid;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .page:last-child {
      page-break-after: auto;
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3px solid #8B0029;
      padding-bottom: 6px;
      margin-bottom: 8px;
      flex-shrink: 0;
    }
    .badge-udla {
      background: #8B0029;
      color: #FFFFFF;
      font-weight: 700;
      font-size: 11.5px;
      letter-spacing: 0.7px;
      padding: 6px 14px;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .doc-title {
      font-size: 20px;
      font-weight: 800;
      color: #0F172A;
    }
    .doc-sub {
      font-size: 12.5px;
      color: #475569;
    }
    .diagram-frame {
      border: 1.5px solid #CBD5E1;
      border-radius: 8px;
      padding: 4px;
      background: #FFFFFF;
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .diagram-frame svg {
      max-width: 100%;
      max-height: 244mm;
      width: auto;
      height: auto;
      display: block;
    }
    .team-strip {
      font-size: 12px;
      color: #1E293B;
      margin-top: 3px;
    }
    .team-strip strong {
      color: #8B0029;
    }
    .cover-page {
      justify-content: space-between;
      border: 2px solid #8B0029;
      border-radius: 12px;
      padding: 22mm 26mm;
      background: linear-gradient(135deg, #FFFFFF 0%, #FFF5F7 100%);
    }
    .cover-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3px solid #8B0029;
      padding-bottom: 14px;
    }
    .cover-uni {
      font-size: 16px;
      font-weight: 800;
      color: #8B0029;
      letter-spacing: 0.6px;
      text-transform: uppercase;
    }
    .cover-center {
      text-align: center;
      margin: auto 0;
    }
    .cover-tag {
      display: inline-block;
      background: #FEE2E2;
      color: #8B0029;
      border: 1px solid #FCA5A5;
      font-weight: 700;
      font-size: 13px;
      padding: 6px 16px;
      border-radius: 999px;
      margin-bottom: 16px;
      text-transform: uppercase;
    }
    .cover-main-title {
      font-size: 34px;
      font-weight: 800;
      color: #0F172A;
      line-height: 1.25;
      margin-bottom: 12px;
    }
    .cover-subtitle {
      font-size: 17px;
      color: #475569;
      max-width: 860px;
      margin: 0 auto 28px;
      line-height: 1.5;
    }
    .members-box {
      max-width: 780px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1.5px solid #CBD5E1;
      border-top: 4px solid #8B0029;
      border-radius: 10px;
      padding: 18px 24px;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
    }
    .members-box h3 {
      font-size: 15px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #8B0029;
      margin-bottom: 12px;
    }
    .members-grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px 16px;
    }
    .member-pill {
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 8px 16px;
      font-size: 14.5px;
      font-weight: 700;
      color: #0F172A;
    }
    .cover-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #CBD5E1;
      padding-top: 12px;
      font-size: 13px;
      color: #475569;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      margin-top: 10px;
    }
    .card {
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 14px 16px;
      background: #F8FAFC;
    }
    .card h3 {
      font-size: 15px;
      color: #8B0029;
      margin-bottom: 8px;
      border-bottom: 1px solid #E2E8F0;
      padding-bottom: 5px;
    }
    .card p, .card li {
      font-size: 12.5px;
      line-height: 1.5;
      color: #1E293B;
    }
    .card ul { padding-left: 18px; margin-top: 4px; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 14px;
      font-size: 12.5px;
    }
    th {
      background: #8B0029;
      color: #FFFFFF;
      text-align: left;
      padding: 9px 11px;
      font-weight: 700;
    }
    td {
      border: 1px solid #CBD5E1;
      padding: 8px 11px;
      vertical-align: top;
    }
    tr:nth-child(even) td { background: #F8FAFC; }
    code {
      font-family: Consolas, monospace;
      background: #E2E8F0;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 11.5px;
    }
  </style>
</head>
<body>

  <!-- PORTADA OFICIAL CON INTEGRANTES DEL GRUPO -->
  <section class="page cover-page">
    <div class="cover-top">
      <div class="cover-uni">Facultad de Ingeniería y Ciencias Aplicadas • Modelado de Software</div>
      <div class="badge-udla">Taller UML • Diseño → Implementación</div>
    </div>

    <div class="cover-center">
      <div class="cover-tag">Modelado en draw.io + Implementación en Java 17 &amp; Spring Boot 3.2</div>
      <h1 class="cover-main-title">Plataforma de Próxima Generación de Live Streaming<br/>(Web &amp; App Móvil en Tiempo Real)</h1>
      <p class="cover-subtitle">
        Diseño Estructural (Diagrama de Clases UML) y Comportamental (Diagrama de Secuencia UML) integrando Transmisión A/V, Chat Enriquecido, Canales, Suscripciones, VODs, Google Ads, Apache Kafka (Publish-Subscribe), Clustered Data Lake y Contenedores Kubernetes con Auto-Escalado.
      </p>

      <div class="members-box">
        <h3>Integrantes del Grupo</h3>
        <div class="members-grid">
          <div class="member-pill">Jose Pumagaulli</div>
          <div class="member-pill">Jhon Lambert</div>
          <div class="member-pill">Jordy Comina</div>
          <div class="member-pill">Sebastian Minda</div>
          <div class="member-pill">Pablo Fernandez</div>
        </div>
      </div>
    </div>

    <div class="cover-footer">
      <div><strong>Herramienta UML:</strong> draw.io (<code>Modelado_UML_LiveStreaming_Completo.drawio</code>)</div>
      <div><strong>Código Fuente (GitHub):</strong> <code>https://github.com/NOAH04-AFK/livestreaming-uml-springboot</code></div>
    </div>
  </section>

  <!-- PÁGINA 2: DIAGRAMA UML ESTRUCTURAL (CLASES) -->
  <section class="page">
    <div class="header-bar">
      <div>
        <div class="doc-title">1. Diagrama UML Estructural — Diagrama de Clases</div>
        <div class="doc-sub">Herramienta: draw.io (<code>Modelado_UML_LiveStreaming_Completo.drawio</code>) • Caso: Plataforma de Live Streaming Web &amp; App Móvil</div>
        <div class="team-strip"><strong>Integrantes:</strong> Jose Pumagaulli • Jhon Lambert • Jordy Comina • Sebastian Minda • Pablo Fernandez</div>
      </div>
      <div class="badge-udla">Modelado de Software • Diseño → Implementación</div>
    </div>
    <div class="diagram-frame">
      ${svgClases}
    </div>
  </section>

  <!-- PÁGINA 3: DIAGRAMA UML COMPORTAMENTAL (SECUENCIA) -->
  <section class="page">
    <div class="header-bar">
      <div>
        <div class="doc-title">2. Diagrama UML Comportamental — Diagrama de Secuencia</div>
        <div class="doc-sub">Herramienta: draw.io (<code>Modelado_UML_LiveStreaming_Completo.drawio</code>) • Ciclo Completo: Directo A/V, Google Ads, Kafka Pub/Sub, Data Lake, Kubernetes HPA y VOD</div>
        <div class="team-strip"><strong>Integrantes:</strong> Jose Pumagaulli • Jhon Lambert • Jordy Comina • Sebastian Minda • Pablo Fernandez</div>
      </div>
      <div class="badge-udla">Modelado de Software • Diseño → Implementación</div>
    </div>
    <div class="diagram-frame">
      ${svgSecuencia}
    </div>
  </section>

  <!-- PÁGINA 4: MATRIZ DE TRAZABILIDAD DISEÑO UML <-> IMPLEMENTACIÓN DE SOFTWARE -->
  <section class="page">
    <div class="header-bar">
      <div>
        <div class="doc-title">3. Trazabilidad entre el Modelado UML (Diseño) y la Programación (Implementación)</div>
        <div class="doc-sub">Correspondencia directa 1 a 1 entre paquetes, clases, interfaces, patrones de diseño y métodos implementados en Java 17 + Spring Boot</div>
        <div class="team-strip"><strong>Integrantes:</strong> Jose Pumagaulli • Jhon Lambert • Jordy Comina • Sebastian Minda • Pablo Fernandez</div>
      </div>
      <div class="badge-udla">Facultad de Ingeniería y Ciencias Aplicadas</div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3>Resumen Arquitectónico del Escenario Resuelto</h3>
        <ul>
          <li><strong>Acceso Multiplataforma:</strong> Jerarquía polimórfica <code>ClientePlataforma</code> con implementaciones concretas <code>ClienteWeb</code> (WebRTC/HTML5) y <code>ClienteAppMovil</code> (iOS/Android nativo).</li>
          <li><strong>Capacidades Funcionales Core:</strong> Transmisión de Audio/Video en tiempo real (<code>TransmisionEnVivo</code>), Chat en vivo con texto enriquecido y badges (<code>MensajeChat</code>), gestión de <code>Canal</code>, niveles de <code>Suscripcion</code> (FREE, PREMIUM, VIP), generación automática de <code>VideoOnDemand</code> (VOD) y <code>HerramientaCreacionContenido</code> (clips, escenas y overlays).</li>
          <li><strong>Monetización Publicitaria:</strong> Patrón <em>Adapter</em> mediante la interfaz <code>IProveedorPublicidad</code> y la clase <code>GoogleAdsAdapter</code> para servir anuncios <code>AnuncioPublicitario</code> pre-roll/mid-roll a usuarios gratuitos y eximir a suscriptores Premium.</li>
        </ul>
      </div>
      <div class="card">
        <h3>Infraestructura Cloud, Streaming y Auto-Escalado</h3>
        <ul>
          <li><strong>Apache Kafka (Patrón Publish-Subscribe):</strong> <code>KafkaBroker</code> e interfaz <code>ISuscriptorEventos</code> gestionan tópicos particionados en tiempo real (<code>stream.av</code>, <code>stream.chat</code>, <code>stream.ads</code>, <code>stream.lifecycle</code>) desacoplando productores y consumidores.</li>
          <li><strong>Lago de Datos Clusterizado (Cloud Data Lake):</strong> <code>DataLakeCluster</code> suscrito a Kafka para ingerir datos multi-estructurados (fragmentos binarios de video/audio, documentos JSON de texto enriquecido del chat y telemetría) y consolidarlos al generar VODs.</li>
          <li><strong>Contenedores Kubernetes con Auto-Escalado (HPA):</strong> <code>KubernetesAutoScaler</code> monitoriza métricas de concurrencia y CPU para escalar dinámicamente réplicas <code>PodContenedor</code> (scale-up en picos de audiencia y scale-down al cierre).</li>
        </ul>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Paquete UML</th>
          <th>Elemento en Diagramas UML (draw.io)</th>
          <th>Patrón / Rol UML</th>
          <th>Archivo de Código Fuente Implementado</th>
          <th>Métodos Clave Relacionados (Diseño → Código)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Presentación Multiplataforma</td>
          <td><code>ClientePlataforma</code>, <code>ClienteWeb</code>, <code>ClienteAppMovil</code></td>
          <td>Clase Abstracta / Polimorfismo Java</td>
          <td><code>src/main/java/.../model/client/*.java</code> &amp; <code>static/app.js</code></td>
          <td><code>conectar()</code>, <code>reproducirStream()</code>, <code>enviarChat()</code>, <code>renderizarPlayerWeb()</code>, <code>activarModoNativoMovil()</code></td>
        </tr>
        <tr>
          <td>Dominio Core</td>
          <td><code>Usuario</code>, <code>CreadorContenido</code>, <code>Espectador</code>, <code>Canal</code>, <code>Suscripcion</code></td>
          <td>Herencia Java (<code>extends</code>) y Agregación</td>
          <td><code>src/main/java/.../model/domain/Usuario.java</code>, <code>Canal.java</code>, <code>Suscripcion.java</code></td>
          <td><code>iniciarDirecto()</code>, <code>suscribirse()</code>, <code>tieneSuscripcionActiva()</code>, <code>agregarSuscripcion()</code>, <code>registrarVOD()</code></td>
        </tr>
        <tr>
          <td>Dominio Streaming &amp; VOD</td>
          <td><code>TransmisionEnVivo</code>, <code>MensajeChat</code>, <code>VideoOnDemand</code>, <code>HerramientaCreacionContenido</code></td>
          <td>Composición Fuerte y Dependencia</td>
          <td><code>src/main/java/.../model/domain/TransmisionEnVivo.java</code>, <code>VideoOnDemand.java</code></td>
          <td><code>transmitirChunkAV()</code>, <code>formatearRichText()</code>, <code>crearClipInstantaneo()</code>, <code>aplicarOverlay()</code>, <code>generarVOD()</code></td>
        </tr>
        <tr>
          <td>Publicidad Externa</td>
          <td><code>IProveedorPublicidad</code>, <code>GoogleAdsAdapter</code>, <code>AnuncioPublicitario</code></td>
          <td>Patrón Adapter (<code>@Component implements</code>)</td>
          <td><code>src/main/java/.../infrastructure/ads/GoogleAdsAdapter.java</code></td>
          <td><code>solicitarAnuncio(cat, fmt)</code>, <code>registrarImpresion(idAnuncio, idUser)</code></td>
        </tr>
        <tr>
          <td>Mensajería Streaming</td>
          <td><code>KafkaBroker</code>, <code>ISuscriptorEventos</code></td>
          <td>Patrón Publish-Subscribe (<code>@FunctionalInterface</code>)</td>
          <td><code>src/main/java/.../infrastructure/kafka/KafkaBroker.java</code></td>
          <td><code>crearTopico()</code>, <code>publicar(topico, clave, payload)</code>, <code>suscribir(topico, sub)</code>, <code>onEventoRecibido()</code></td>
        </tr>
        <tr>
          <td>Infraestructura Cloud</td>
          <td><code>DataLakeCluster</code>, <code>KubernetesAutoScaler</code>, <code>PodContenedor</code></td>
          <td>Beans Reactivos Spring &amp; Composición HPA</td>
          <td><code>src/main/java/.../infrastructure/cloud/DataLakeCluster.java</code>, <code>KubernetesAutoScaler.java</code></td>
          <td><code>ingestarDatoMultiEstructurado()</code>, <code>consolidarFlujoParaVOD()</code>, <code>evaluarCargaYEscalar()</code>, <code>escalarReplicas()</code></td>
        </tr>
        <tr>
          <td>Orquestación Spring Boot</td>
          <td><code>ServicioLiveStreaming</code>, <code>LiveStreamingRestController</code></td>
          <td><code>@Service</code> &amp; <code>@RestController</code> + <code>SseEmitter</code></td>
          <td><code>src/main/java/.../service/ServicioLiveStreaming.java</code> &amp; <code>controller/*.java</code></td>
          <td><code>crearCanal()</code>, <code>iniciarTransmision()</code>, <code>unirEspectador()</code>, <code>publicarMensajeChat()</code>, <code>finalizarTransmision()</code></td>
        </tr>
      </tbody>
    </table>
  </section>

</body>
</html>`;

fs.writeFileSync(path.join(DIAG_DIR, 'documento_uml.html'), htmlDoc, 'utf8');
console.log('Diagramas .drawio, .svg y documento_uml.html actualizados en:', DIAG_DIR);
