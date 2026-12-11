/**
 * Cliente Frontend Interactivo Multiplataforma (ClienteWeb & ClienteAppMovil)
 * Conecta en tiempo real vía Server-Sent Events (SSE) y REST con ServicioLiveStreaming.
 */

const state = {
  clientMode: 'WEB', // WEB | APP_MOVIL
  currentUserId: 'usr_viewer_free',
  selectedChannelId: null,
  activeStreamId: null,
  playingVod: null,
  snapshot: null,
  autoPulse: true,
  webcamStream: null,
  audioCtx: null,
  audioOsc: null,
  audioEnabled: false,
  adTimer: null,
  frameTick: 0
};

const el = {
  appShell: document.getElementById('appShell'),
  btnModeWeb: document.getElementById('btnModeWeb'),
  btnModeMobile: document.getElementById('btnModeMobile'),
  userSelector: document.getElementById('userSelector'),
  btnToggleNewChannel: document.getElementById('btnToggleNewChannel'),
  formNewChannel: document.getElementById('formNewChannel'),
  inpChannelName: document.getElementById('inpChannelName'),
  inpChannelCat: document.getElementById('inpChannelCat'),
  channelsList: document.getElementById('channelsList'),
  vodsList: document.getElementById('vodsList'),
  vodCountBadge: document.getElementById('vodCountBadge'),
  streamCanvas: document.getElementById('streamCanvas'),
  webcamVideo: document.getElementById('webcamVideo'),
  streamStatusBadge: document.getElementById('streamStatusBadge'),
  clientClassBadge: document.getElementById('clientClassBadge'),
  viewerCountBadge: document.getElementById('viewerCountBadge'),
  bitrateBadge: document.getElementById('bitrateBadge'),
  overlaysContainer: document.getElementById('overlaysContainer'),
  googleAdOverlay: document.getElementById('googleAdOverlay'),
  adFormatText: document.getElementById('adFormatText'),
  adAdvertiserText: document.getElementById('adAdvertiserText'),
  adCampaignText: document.getElementById('adCampaignText'),
  adCpmText: document.getElementById('adCpmText'),
  adCountdown: document.getElementById('adCountdown'),
  btnSubscribeFromAd: document.getElementById('btnSubscribeFromAd'),
  btnCloseAd: document.getElementById('btnCloseAd'),
  activeStreamTitle: document.getElementById('activeStreamTitle'),
  activeStreamMeta: document.getElementById('activeStreamMeta'),
  btnToggleAudio: document.getElementById('btnToggleAudio'),
  btnToggleWebcam: document.getElementById('btnToggleWebcam'),
  btnTriggerAd: document.getElementById('btnTriggerAd'),
  btnAutoPulse: document.getElementById('btnAutoPulse'),
  subCurrentPlan: document.getElementById('subCurrentPlan'),
  subStatusDesc: document.getElementById('subStatusDesc'),
  btnStartNewStream: document.getElementById('btnStartNewStream'),
  btnEndStreamVod: document.getElementById('btnEndStreamVod'),
  inpOverlayText: document.getElementById('inpOverlayText'),
  btnApplyOverlay: document.getElementById('btnApplyOverlay'),
  btnCreateClip: document.getElementById('btnCreateClip'),
  clipsStrip: document.getElementById('clipsStrip'),
  chatMessages: document.getElementById('chatMessages'),
  formChat: document.getElementById('formChat'),
  inpChatText: document.getElementById('inpChatText'),
  kafkaTotalBadge: document.getElementById('kafkaTotalBadge'),
  kafkaTopicsRow: document.getElementById('kafkaTopicsRow'),
  kafkaEventFeed: document.getElementById('kafkaEventFeed'),
  datalakeStorageBadge: document.getElementById('datalakeStorageBadge'),
  datalakeCounters: document.getElementById('datalakeCounters'),
  adsMetricsText: document.getElementById('adsMetricsText'),
  k8sReplicasBadge: document.getElementById('k8sReplicasBadge'),
  k8sPodsGrid: document.getElementById('k8sPodsGrid'),
  k8sScaleHistory: document.getElementById('k8sScaleHistory'),
  btnSpikeLoad: document.getElementById('btnSpikeLoad'),
  btnDropLoad: document.getElementById('btnDropLoad'),
  toastContainer: document.getElementById('toastContainer')
};

function notify(msg) {
  const div = document.createElement('div');
  div.className = 'toast';
  div.textContent = msg;
  el.toastContainer.appendChild(div);
  setTimeout(() => div.remove(), 3600);
}

async function api(path, method = 'GET', body = null) {
  const opts = { method, headers: {} };
  if (body) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify({ ...body, userId: state.currentUserId });
  }
  const res = await fetch(path, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error en petición');
  return data;
}

async function refreshState() {
  const snap = await api(`/api/state?userId=${encodeURIComponent(state.currentUserId)}`);
  applySnapshot(snap);
}

function applySnapshot(snap) {
  if (!snap) return;
  state.snapshot = snap;

  if (!state.selectedChannelId && snap.canales.length > 0) {
    state.selectedChannelId = snap.canales[0].idCanal;
  }

  // Seleccionar stream activo correspondiente al canal o el primero disponible
  const streamForChannel = snap.transmisionesActivas.find((s) => s.idCanal === state.selectedChannelId);
  if (streamForChannel) {
    state.activeStreamId = streamForChannel.idStream;
    state.playingVod = null;
  } else if (snap.transmisionesActivas.length > 0 && !state.playingVod) {
    state.activeStreamId = snap.transmisionesActivas[0].idStream;
    state.selectedChannelId = snap.transmisionesActivas[0].idCanal;
  } else {
    state.activeStreamId = null;
  }

  renderChannelsAndVods();
  renderMainStage();
  renderChat();
  renderCloudTelemetry();
}

function renderChannelsAndVods() {
  const { canales, transmisionesActivas } = state.snapshot;
  el.channelsList.innerHTML = '';

  let allVods = [];
  for (const ch of canales) {
    const liveStream = transmisionesActivas.find((s) => s.idCanal === ch.idCanal);
    const card = document.createElement('div');
    card.className = `channel-card ${ch.idCanal === state.selectedChannelId ? 'active' : ''}`;
    card.innerHTML = `
      <div class="channel-card-top">
        <span class="channel-name">${ch.nombre}</span>
        ${liveStream ? '<span class="badge" style="color:#f87171;border-color:#ef4444;">● LIVE</span>' : '<span class="badge">OFFLINE</span>'}
      </div>
      <div class="channel-meta">${ch.categoria} • ${ch.totalSeguidores} seguidores • Plan: <strong>${ch.planUsuarioActual}</strong></div>
    `;
    card.addEventListener('click', async () => {
      state.selectedChannelId = ch.idCanal;
      state.playingVod = null;
      if (liveStream) {
        state.activeStreamId = liveStream.idStream;
        await evaluateJoinStreamAds(liveStream.idStream, 'PRE_ROLL');
      } else {
        await refreshState();
      }
    });
    el.channelsList.appendChild(card);

    for (const v of ch.vods || []) {
      allVods.push({ ...v, canalNombre: ch.nombre });
    }
  }

  el.vodCountBadge.textContent = String(allVods.length);
  el.vodsList.innerHTML = '';
  for (const vod of allVods) {
    const vdiv = document.createElement('div');
    vdiv.className = 'vod-card';
    vdiv.innerHTML = `
      <h4>📼 ${vod.titulo}</h4>
      <div class="vod-meta">${vod.canalNombre} • ${vod.duracionSegundos}s • ${vod.tamanoMB} MB • 👁 ${vod.visualizaciones}</div>
      <button type="button" class="btn-mini">▶ Reproducir VOD</button>
    `;
    vdiv.querySelector('button').addEventListener('click', async () => {
      const resp = await api('/api/vods/play', 'POST', { idVod: vod.idVod });
      state.playingVod = resp.playback;
      applySnapshot(resp.snapshot);
      notify(`Reproduciendo VOD desde Data Lake: ${resp.playback.urlStreamHLS}`);
    });
    el.vodsList.appendChild(vdiv);
  }
}

function renderMainStage() {
  const snap = state.snapshot;
  const activeStream = snap.transmisionesActivas.find((s) => s.idStream === state.activeStreamId);
  const currentChannel = snap.canales.find((c) => c.idCanal === state.selectedChannelId) || snap.canales[0];

  el.clientClassBadge.textContent =
    state.clientMode === 'WEB'
      ? 'ClienteWeb • WebRTC/HTML5'
      : 'ClienteAppMovil • Nativo iOS/Android';

  if (state.playingVod) {
    el.streamStatusBadge.className = 'status-pill vod';
    el.streamStatusBadge.textContent = `📼 VOD REPLAY (${state.playingVod.duracionSegundos}s)`;
    el.activeStreamTitle.textContent = state.playingVod.titulo;
    el.activeStreamMeta.textContent = `Origen Data Lake: ${state.playingVod.urlStreamHLS} • ${state.playingVod.tamanoMB} MB consolidados • ${state.playingVod.visualizaciones} reproducciones`;
    el.viewerCountBadge.textContent = `👁 ${state.playingVod.visualizaciones} vistas VOD`;
  } else if (activeStream) {
    el.streamStatusBadge.className = 'status-pill live';
    el.streamStatusBadge.textContent = `● EN VIVO ${activeStream.calidad}`;
    el.viewerCountBadge.textContent = `👁 ${activeStream.espectadoresConcurrentes} espectadores`;
    el.bitrateBadge.textContent = `⚡ ${activeStream.bitrateKbps} kbps • Chunks A/V: ${activeStream.fragmentosMedia}`;
    el.activeStreamTitle.textContent = activeStream.titulo;
    el.activeStreamMeta.textContent = `Canal: ${activeStream.nombreCanal} (${activeStream.categoria}) • Streamer: ${activeStream.creadorNombre} • Ingestado: ${activeStream.megabytesTransmitidos} MB`;
  } else {
    el.streamStatusBadge.className = 'status-pill tech';
    el.streamStatusBadge.textContent = '⏹ CANAL SIN DIRECTO ACTIVO';
    el.activeStreamTitle.textContent = currentChannel ? `${currentChannel.nombre} (Offline)` : 'Sin transmisión';
    el.activeStreamMeta.textContent = 'Haz clic en "🔴 Iniciar Nuevo Directo" o selecciona un VOD del catálogo izquierdo.';
  }

  // Estado de suscripción del usuario en el canal actual
  if (currentChannel) {
    const plan = currentChannel.planUsuarioActual || 'FREE';
    el.subCurrentPlan.textContent = plan;
    if (currentChannel.libreDeAnunciosUsuario) {
      el.subStatusDesc.textContent = `✓ Beneficio activo (${plan}): Transmisión directa libre de anuncios Google Ads y badges exclusivos.`;
      el.googleAdOverlay.classList.add('hidden');
    } else {
      el.subStatusDesc.textContent = 'Plan FREE: Monetizado mediante GoogleAdsAdapter. Suscríbete a PREMIUM o VIP para eliminar anuncios.';
    }
  }

  // Overlays y Clips de HerramientaCreacionContenido
  el.overlaysContainer.innerHTML = (snap.herramientaCreacion.overlaysActivos || [])
    .slice(0, 3)
    .map((ov) => `<div class="overlay-chip">${ov}</div>`)
    .join('');

  el.clipsStrip.innerHTML = (snap.herramientaCreacion.clipsGenerados || [])
    .slice(0, 4)
    .map((c) => `<span class="clip-pill">✂ ${c.tituloClip}</span>`)
    .join('');
}

function renderChat() {
  const activeStream = state.snapshot.transmisionesActivas.find((s) => s.idStream === state.activeStreamId);
  if (!activeStream) {
    el.chatMessages.innerHTML = `<div class="hint-text">Inicia o selecciona una transmisión en vivo para participar en el chat enriquecido.</div>`;
    return;
  }

  el.chatMessages.innerHTML = activeStream.mensajesChat
    .map((m) => {
      const badgesHtml = (m.badges || [])
        .map((b) => `<span class="chat-badge ${b}">${b.replace('SUB_', '')}</span>`)
        .join('');
      return `
        <div class="chat-msg">
          <span class="chat-badges">${badgesHtml}</span>
          <span class="chat-author">${m.autorNombre}:</span>
          <span class="chat-body">${m.htmlEnriquecido}</span>
        </div>
      `;
    })
    .join('');
  el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
}

function renderCloudTelemetry() {
  const { kafka, dataLake, kubernetes, publicidadGoogleAds } = state.snapshot;

  // 1. Apache Kafka
  el.kafkaTotalBadge.textContent = `${kafka.totalMensajesProcesados} msgs Pub/Sub`;
  el.kafkaTopicsRow.innerHTML = kafka.topicos
    .map((t) => `<span class="topic-pill">${t.nombre} (P:${t.particiones} | #${t.mensajesPublicados})</span>`)
    .join('');
  el.kafkaEventFeed.innerHTML = kafka.eventosRecientes
    .map(
      (ev) =>
        `<div class="kafka-row"><span class="k-topic">[${ev.topico}#P${ev.particion}@${ev.offset}]</span> ${ev.resumen}</div>`
    )
    .join('');

  // 2. Data Lake Cluster & Google Ads
  el.datalakeStorageBadge.textContent = `${dataLake.almacenamientoUsadoMB} MB (${dataLake.nodosCluster} nodos)`;
  el.datalakeCounters.innerHTML = `
    <div class="dl-box"><span>Chunks Video/Audio (TS/H264)</span><strong>${dataLake.conteoPorTipo.VIDEO_AUDIO_BINARY}</strong></div>
    <div class="dl-box"><span>Chat Rich-Text (JSON-LD)</span><strong>${dataLake.conteoPorTipo.RICHTEXT_CHAT_JSON}</strong></div>
    <div class="dl-box"><span>Eventos Ads (Parquet)</span><strong>${dataLake.conteoPorTipo.ADS_TELEMETRY_PARQUET}</strong></div>
    <div class="dl-box"><span>Lifecycle Metadata (Avro)</span><strong>${dataLake.conteoPorTipo.LIFECYCLE_METADATA}</strong></div>
  `;
  el.adsMetricsText.textContent = `${publicidadGoogleAds.impresionesTotales} impresiones • $${publicidadGoogleAds.ingresosEstimadosUSD} USD`;

  // 3. Kubernetes Auto-Scaler
  el.k8sReplicasBadge.textContent = `${kubernetes.replicasActivas} / ${kubernetes.maxPods} Pods (CPU ${kubernetes.cpuPromedioPorcentaje}%)`;
  el.k8sPodsGrid.innerHTML = kubernetes.pods
    .map((p) => {
      const hot = p.usoCpuPorcentaje >= 70 ? 'hot' : '';
      return `
        <div class="pod-box">
          <div class="pod-name">📦 ${p.idPod}</div>
          <div class="cpu-bar"><div class="cpu-fill ${hot}" style="width:${p.usoCpuPorcentaje}%"></div></div>
          <div>CPU ${p.usoCpuPorcentaje}% • ${p.conexionesActivas} conn</div>
        </div>
      `;
    })
    .join('');

  const ultimoScale = kubernetes.historialEscalado[0];
  el.k8sScaleHistory.textContent = ultimoScale
    ? `Último evento HPA: ${ultimoScale.deReplicas} → ${ultimoScale.aReplicas} Pods (${ultimoScale.razon})`
    : `Política HPA activa: ${kubernetes.politicaHPA}`;
}

/* ============================================================================
 * GOOGLE ADS PRE-ROLL / MID-ROLL EVALUATION
 * ============================================================================ */

function showGoogleAdBanner(anuncio) {
  if (!anuncio) return;
  clearInterval(state.adTimer);

  el.adFormatText.textContent = anuncio.formato;
  el.adAdvertiserText.textContent = anuncio.anunciante;
  el.adCampaignText.textContent = anuncio.tituloCampana;
  el.adCpmText.textContent = `Google Ads IMA • CPM $${anuncio.cpmUSD.toFixed(2)} USD`;
  el.googleAdOverlay.classList.remove('hidden');

  let remaining = 6;
  el.adCountdown.textContent = String(remaining);
  el.btnCloseAd.disabled = false;

  state.adTimer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(state.adTimer);
      el.adCountdown.textContent = '0';
    } else {
      el.adCountdown.textContent = String(remaining);
    }
  }, 1000);
}

async function evaluateJoinStreamAds(idStream, formatoAnuncio = 'PRE_ROLL') {
  if (!idStream) return;
  const resp = await api('/api/streams/join', 'POST', { idStream, formatoAnuncio });
  applySnapshot(resp.snapshot);
  if (resp.acceso === 'MONETIZADO_CON_GOOGLE_ADS' && resp.anuncio) {
    showGoogleAdBanner(resp.anuncio);
    notify(`GoogleAdsAdapter sirvió anuncio ${resp.anuncio.formato} de ${resp.anuncio.anunciante}`);
  } else {
    el.googleAdOverlay.classList.add('hidden');
    notify(`Acceso directo SIN anuncios (Suscripción ${resp.planActivo} verificada)`);
  }
}

/* ============================================================================
 * MOTOR VISUAL DE STREAMING EN TIEMPO REAL (60 FPS CANVAS + AUDIO / WEBRTC)
 * ============================================================================ */

const ctx = el.streamCanvas.getContext('2d');

function drawLiveStudioFrame() {
  state.frameTick += 1;
  const w = el.streamCanvas.width;
  const h = el.streamCanvas.height;
  const t = state.frameTick * 0.03;

  const escena = state.snapshot?.herramientaCreacion?.escenaActiva || 'Estudio Principal 1080p60';
  const activeStream = state.snapshot?.transmisionesActivas?.find((s) => s.idStream === state.activeStreamId);

  // Fondo dinámico según escena activa
  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (state.playingVod) {
    grad.addColorStop(0, '#1e1b4b');
    grad.addColorStop(1, '#311042');
  } else if (escena.includes('Gameplay')) {
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e1b4b');
    grad.addColorStop(1, '#064e3b');
  } else if (escena.includes('Coding')) {
    grad.addColorStop(0, '#020617');
    grad.addColorStop(1, '#0f2942');
  } else {
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(0.55, '#172554');
    grad.addColorStop(1, '#3b0764');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Retícula digital animada
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.10)';
  ctx.lineWidth = 1;
  const offset = (state.frameTick * 1.2) % 40;
  for (let x = offset; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (!activeStream && !state.playingVod) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 26px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TRANSMISIÓN FINALIZADA • CANAL EN MODO VOD', w / 2, h / 2 - 10);
    ctx.font = '16px Segoe UI, sans-serif';
    ctx.fillText('Inicia un nuevo directo o reproduce el VOD generado en el panel izquierdo', w / 2, h / 2 + 24);
    requestAnimationFrame(drawLiveStudioFrame);
    return;
  }

  // Onda de espectro de audio en tiempo real
  const bars = 42;
  const barW = 12;
  const startX = (w - bars * 16) / 2;
  for (let i = 0; i < bars; i++) {
    const amp = Math.abs(Math.sin(t * 1.8 + i * 0.35) * Math.cos(t * 0.9 - i * 0.18));
    const bh = 18 + amp * 135;
    ctx.fillStyle = state.playingVod
      ? `rgba(192, 132, 252, ${0.45 + amp * 0.5})`
      : `rgba(56, 189, 248, ${0.45 + amp * 0.55})`;
    ctx.fillRect(startX + i * 16, h * 0.62 - bh / 2, barW, bh);
  }

  // Tarjeta central de escena en transmisión
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(w / 2 - 290, 88, 580, 110);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(w / 2 - 290, 88, 580, 110);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.fillText(
    state.playingVod ? 'REPRODUCCIÓN VIDEO ON DEMAND (CLOUD DATA LAKE HLS)' : `ESCENA ACTIVA: ${escena.toUpperCase()}`,
    w / 2,
    118
  );

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 21px Segoe UI, sans-serif';
  const headline = state.playingVod
    ? state.playingVod.titulo
    : activeStream?.titulo?.slice(0, 56) || 'NextGen Live Stream';
  ctx.fillText(headline, w / 2, 150);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px Consolas, monospace';
  const k8sPods = state.snapshot?.kubernetes?.replicasActivas || 2;
  const kafkaMsgs = state.snapshot?.kafka?.totalMensajesProcesados || 0;
  ctx.fillText(
    `Pipeline: Apache Kafka (${kafkaMsgs} eventos) ➔ Data Lake Cluster ➔ Kubernetes HPA (${k8sPods} Pods activos)`,
    w / 2,
    178
  );

  requestAnimationFrame(drawLiveStudioFrame);
}

/* ============================================================================
 * EVENT LISTENERS E INTERACCIONES DEL USUARIO
 * ============================================================================ */

el.btnModeWeb.addEventListener('click', () => {
  state.clientMode = 'WEB';
  el.btnModeWeb.classList.add('active');
  el.btnModeMobile.classList.remove('active');
  el.appShell.className = 'app-shell web-mode';
  renderMainStage();
  notify('Cambiado a vista ClienteWeb (Desktop WebRTC/HTML5)');
});

el.btnModeMobile.addEventListener('click', () => {
  state.clientMode = 'APP_MOVIL';
  el.btnModeMobile.classList.add('active');
  el.btnModeWeb.classList.remove('active');
  el.appShell.className = 'app-shell mobile-mode';
  renderMainStage();
  notify('Cambiado a vista ClienteAppMovil (Simulador App Nativa iOS/Android)');
});

el.userSelector.addEventListener('change', async () => {
  state.currentUserId = el.userSelector.value;
  await refreshState();
  if (state.activeStreamId && state.currentUserId !== 'usr_streamer_01') {
    await evaluateJoinStreamAds(state.activeStreamId, 'PRE_ROLL');
  } else {
    el.googleAdOverlay.classList.add('hidden');
  }
});

el.btnToggleNewChannel.addEventListener('click', () => {
  el.formNewChannel.classList.toggle('hidden');
});

el.formNewChannel.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nombre = el.inpChannelName.value.trim();
  if (!nombre) return;
  const resp = await api('/api/channels', 'POST', {
    nombre,
    categoria: el.inpChannelCat.value
  });
  el.inpChannelName.value = '';
  el.formNewChannel.classList.add('hidden');
  state.selectedChannelId = resp.canal.idCanal;
  await refreshState();
  notify(`Canal "${resp.canal.nombre}" creado exitosamente`);
});

// Botones de Suscripción (FREE | PREMIUM | VIP)
document.querySelectorAll('.btn-sub-tier').forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (!state.selectedChannelId) return;
    const plan = btn.dataset.plan;
    const resp = await api('/api/subscribe', 'POST', {
      idCanal: state.selectedChannelId,
      plan
    });
    applySnapshot(resp.snapshot);
    notify(`Suscripción actualizada a nivel ${plan} (${resp.suscripcion.libreDeAnuncios ? 'Sin Anuncios' : 'Con Google Ads'})`);
  });
});

el.btnSubscribeFromAd.addEventListener('click', async () => {
  if (!state.selectedChannelId) return;
  const resp = await api('/api/subscribe', 'POST', {
    idCanal: state.selectedChannelId,
    plan: 'PREMIUM'
  });
  el.googleAdOverlay.classList.add('hidden');
  applySnapshot(resp.snapshot);
  notify('¡Ahora eres Suscriptor PREMIUM! Anuncios Google Ads desactivados.');
});

el.btnCloseAd.addEventListener('click', () => {
  el.googleAdOverlay.classList.add('hidden');
});

el.btnTriggerAd.addEventListener('click', async () => {
  if (!state.activeStreamId) {
    notify('Inicia una transmisión primero para probar anuncios en vivo.');
    return;
  }
  await evaluateJoinStreamAds(state.activeStreamId, 'MID_ROLL');
});

// Audio sintetizado en vivo (Web Audio API)
el.btnToggleAudio.addEventListener('click', () => {
  if (!state.audioEnabled) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    state.audioCtx = state.audioCtx || new AudioCtx();
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, state.audioCtx.currentTime);
    gain.gain.setValueAtTime(0.03, state.audioCtx.currentTime);
    osc.connect(gain).connect(state.audioCtx.destination);
    osc.start();
    state.audioOsc = osc;
    state.audioEnabled = true;
    el.btnToggleAudio.textContent = '🔊 Audio Sintetizado: ON';
    notify('Flujo de audio en tiempo real activado');
  } else {
    try { state.audioOsc.stop(); } catch {}
    state.audioEnabled = false;
    el.btnToggleAudio.textContent = '🔊 Audio Sintetizado: OFF';
  }
});

// Cámara WebRTC real opcional
el.btnToggleWebcam.addEventListener('click', async () => {
  if (state.webcamStream) {
    state.webcamStream.getTracks().forEach((t) => t.stop());
    state.webcamStream = null;
    el.webcamVideo.classList.add('hidden');
    el.streamCanvas.classList.remove('hidden');
    el.btnToggleWebcam.textContent = '📷 Cámara WebRTC Real';
    return;
  }
  try {
    const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    state.webcamStream = media;
    el.webcamVideo.srcObject = media;
    el.webcamVideo.classList.remove('hidden');
    el.streamCanvas.classList.add('hidden');
    el.btnToggleWebcam.textContent = '⏹ Cerrar Cámara WebRTC';
    notify('Capturando video en vivo mediante WebRTC nativo');
  } catch {
    notify('Cámara física no disponible o permiso denegado — usando Estudio Canvas 60fps');
  }
});

// Pulso automático de fragmentos A/V hacia Apache Kafka y Data Lake
el.btnAutoPulse.addEventListener('click', () => {
  state.autoPulse = !state.autoPulse;
  el.btnAutoPulse.textContent = `📡 Ingesta A/V Auto: ${state.autoPulse ? 'ON' : 'OFF'}`;
});

setInterval(async () => {
  if (state.autoPulse && state.activeStreamId && !state.playingVod) {
    try {
      await api('/api/streams/chunk', 'POST', {
        idStream: state.activeStreamId,
        tipo: 'VIDEO_AUDIO',
        bytes: 524288 + Math.floor(Math.random() * 262144),
        codec: 'H264/AAC'
      });
    } catch {}
  }
}, 4500);

// Herramientas de creación de contenido
document.querySelectorAll('.btn-scene').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const resp = await api('/api/tools', 'POST', {
      idStream: state.activeStreamId,
      accion: 'CAMBIAR_ESCENA',
      escena: btn.dataset.scene
    });
    applySnapshot(resp.snapshot);
    notify(`Escena cambiada a: ${btn.dataset.scene}`);
  });
});

el.btnApplyOverlay.addEventListener('click', async () => {
  const txt = el.inpOverlayText.value.trim();
  if (!txt) return;
  const resp = await api('/api/tools', 'POST', {
    idStream: state.activeStreamId,
    accion: 'APLICAR_OVERLAY',
    tipoOverlay: 'LIVE_BANNER',
    textoOverlay: txt
  });
  applySnapshot(resp.snapshot);
  notify('Overlay aplicado en tiempo real sobre la transmisión');
});

el.btnCreateClip.addEventListener('click', async () => {
  const resp = await api('/api/tools', 'POST', {
    idStream: state.activeStreamId,
    accion: 'CREAR_CLIP',
    duracionSeg: 30
  });
  applySnapshot(resp.snapshot);
  notify(`Clip instantáneo creado: ${resp.resultado.tituloClip}`);
});

// Iniciar y Finalizar Transmisión (Generación de VOD)
el.btnStartNewStream.addEventListener('click', async () => {
  if (!state.selectedChannelId) return;
  const titulo = `Directo Cloud Live #${Math.floor(100 + Math.random() * 900)} — Streaming A/V & Kafka`;
  const resp = await api('/api/streams/start', 'POST', {
    idCanal: state.selectedChannelId,
    titulo,
    calidad: '1080p60'
  });
  state.playingVod = null;
  state.activeStreamId = resp.stream.idStream;
  applySnapshot(resp.snapshot);
  notify(`Nueva transmisión en vivo iniciada (${resp.stream.idStream})`);
});

el.btnEndStreamVod.addEventListener('click', async () => {
  if (!state.activeStreamId) {
    notify('No hay una transmisión activa para finalizar.');
    return;
  }
  const resp = await api('/api/streams/end', 'POST', {
    idStream: state.activeStreamId
  });
  state.activeStreamId = null;
  applySnapshot(resp.snapshot);
  notify(`Directo finalizado → VOD "${resp.vod.titulo}" generado desde el Data Lake`);
});

// Chat en vivo enriquecido
document.querySelectorAll('.emote-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    el.inpChatText.value += btn.dataset.emote;
    el.inpChatText.focus();
  });
});

el.formChat.addEventListener('submit', async (e) => {
  e.preventDefault();
  const texto = el.inpChatText.value.trim();
  if (!texto || !state.activeStreamId) return;
  el.inpChatText.value = '';
  const resp = await api('/api/streams/chat', 'POST', {
    idStream: state.activeStreamId,
    texto
  });
  applySnapshot(resp.snapshot);
});

// Auto-Escalado Kubernetes HPA
el.btnSpikeLoad.addEventListener('click', async () => {
  if (!state.activeStreamId) {
    notify('Inicia una transmisión activa para simular carga de espectadores.');
    return;
  }
  const resp = await api('/api/kubernetes/load', 'POST', {
    idStream: state.activeStreamId,
    delta: 300
  });
  applySnapshot(resp.snapshot);
  notify(`Pico de tráfico → Kubernetes HPA escaló a ${resp.kubernetes.replicasActivas} Pods contenedores`);
});

el.btnDropLoad.addEventListener('click', async () => {
  if (!state.activeStreamId) return;
  const resp = await api('/api/kubernetes/load', 'POST', {
    idStream: state.activeStreamId,
    delta: -250
  });
  applySnapshot(resp.snapshot);
  notify(`Tráfico reducido → Kubernetes HPA ajustó a ${resp.kubernetes.replicasActivas} Pods contenedores`);
});

/* ============================================================================
 * CONEXIÓN SSE EN TIEMPO REAL Y ARRANQUE INICIAL
 * ============================================================================ */

function connectSSE() {
  const evtSource = new EventSource('/api/events');
  evtSource.addEventListener('kafka_event', () => {
    refreshState().catch(() => {});
  });
  evtSource.addEventListener('state_sync', () => {
    refreshState().catch(() => {});
  });
}

(async function init() {
  await refreshState();
  if (state.activeStreamId) {
    await evaluateJoinStreamAds(state.activeStreamId, 'PRE_ROLL');
  }
  connectSSE();
  requestAnimationFrame(drawLiveStudioFrame);
})();
