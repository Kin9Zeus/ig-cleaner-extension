/*
 * IG Cleaner — configuración.
 *
 * Todo lo que depende de Instagram (rutas, cabeceras, parámetros) vive aquí.
 * Si Instagram cambia algo y la herramienta deja de funcionar, este es el
 * único archivo que debería hacer falta tocar. Ver README → "Si deja de funcionar".
 */
(function () {
  'use strict';
  const IGC = (window.__IGC__ = window.__IGC__ || {});

  IGC.config = {
    // ID público de la aplicación web de Instagram (el mismo que envía instagram.com).
    appId: '936619743392459',
    extraHeaders: { 'X-ASBD-ID': '129477' },

    // Rutas relativas: se llaman desde la propia pestaña de instagram.com,
    // así que usan tu sesión abierta. No hay contraseñas ni claves.
    endpoints: {
      following: (uid) => `/api/v1/friendships/${uid}/following/`,
      followers: (uid) => `/api/v1/friendships/${uid}/followers/`,
      // Se prueban en orden hasta que una responda JSON; se recuerda la que funcione.
      // Cada una: { path, body } (body = campos extra del formulario).
      unfollow: [
        (pk) => ({ path: `/api/v1/friendships/destroy/${pk}/`, body: { user_id: pk, container_module: 'profile' } }),
        (pk) => ({ path: `/web/friendships/${pk}/unfollow/`, body: {} }),
        (pk) => ({ path: `/api/v1/web/friendships/${pk}/unfollow/`, body: {} }),
      ],
      // "Volver a seguir" (deshacer desde el Historial). Mismo mecanismo que unfollow.
      follow: [
        (pk) => ({ path: `/api/v1/friendships/create/${pk}/`, body: { user_id: pk, container_module: 'profile' } }),
        (pk) => ({ path: `/web/friendships/${pk}/follow/`, body: {} }),
      ],
      // Comprueba si sigues a esa cuenta (verificación tras cada "dejar de seguir")
      show: (pk) => `/api/v1/friendships/show/${pk}/`,
      profileInfo: (username) =>
        `/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
    },

    // Lectura de listas
    pageSize: 50,
    scanDelay: [1200, 2600], // ms entre páginas
    scanLongPause: { every: 20, ms: [8000, 15000] }, // pausa extra cada N páginas
    infoMinGap: 2500, // ms mínimos entre consultas de "Info" de perfiles

    // Velocidades para dejar de seguir. delay = espera entre cuentas (ms),
    // pauseEvery/pauseMs = pausa larga cada N cuentas, cap = máximo por sesión.
    presets: {
      seguro: {
        label: 'Segura',
        hint: 'Recomendada. La menos probable de que Instagram te frene.',
        delay: [30000, 60000],
        pauseEvery: 10,
        pauseMs: [300000, 480000],
        cap: 80,
      },
      normal: {
        label: 'Normal',
        hint: 'Más rápida. Úsala si tu cuenta es antigua y activa.',
        delay: [15000, 30000],
        pauseEvery: 15,
        pauseMs: [180000, 300000],
        cap: 150,
      },
      rapido: {
        label: 'Rápida',
        hint: 'Riesgo real de bloqueo temporal. Solo para pocas cuentas.',
        delay: [6000, 12000],
        pauseEvery: 20,
        pauseMs: [120000, 180000],
        cap: 200,
      },
    },
    defaultPreset: 'seguro',

    // Umbral para marcar "posible figura pública" al consultar Info.
    publicFigureFollowers: 10000,

    // Límite diario (ventana móvil de 24 h, recordado aunque cierres o recargues).
    // Cuenta cada "dejar de seguir" y cada "volver a seguir".
    dailyCap: 150,
    dailyCapMax: 400,
    // Enfriamiento obligatorio tras un aviso de Instagram (horas). Bloquea las acciones de escritura.
    cooldownHours: { rate_limit: 12, blocked: 24 },
    // Máximo de perfiles que consulta "Analizar vista" de una vez.
    analyzeMax: 40,

    // Solo para pruebas locales: acelera todas las esperas (1 = tiempo real).
    timeScale: typeof window.IGC_TIME_SCALE === 'number' ? window.IGC_TIME_SCALE : 1,
  };
})();
