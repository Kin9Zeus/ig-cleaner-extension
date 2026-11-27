/*
 * IG Cleaner — idiomas (español / inglés).
 *
 * El texto del código está en español y es la "clave". En inglés, todo lo que se
 * pinta en pantalla pasa por t(): primero una tabla exacta, luego patrones para los
 * mensajes con números o nombres, y por último se traduce frase a frase.
 * Lo que no se reconozca se muestra en español (nunca se rompe nada).
 *
 * Idioma: "auto" (el de Instagram/tu navegador), "es" o "en". Se guarda en
 * localStorage (clave igc:lang) y se cambia en Ajustes.
 */
(function () {
  'use strict';
  const IGC = (window.__IGC__ = window.__IGC__ || {});
  const KEY = 'igc:lang';

  // ---------------------------------------------------------------- diccionario
  const EN = {
    // --- generales / cabecera
    'Verificada': 'Verified',
    'Personalizada': 'Custom',
    'Espera a que termine el análisis de la vista (o cancélalo).': 'Wait for the view analysis to finish (or cancel it).',
    'Ver quién no te sigue': "See who doesn't follow you back",
    'No me siguen': 'Not following back',
    'Deja de seguir a quien no te sigue': "Unfollow people who don't follow you back",
    'Cerrar': 'Close',
    'Cerrar (Esc)': 'Close (Esc)',
    'No hay una sesión de Instagram abierta': 'No Instagram session is open',
    'Inicia sesión en instagram.com en esta pestaña y vuelve a abrir el panel.': 'Log in to instagram.com in this tab and reopen the panel.',
    'Reintentar': 'Try again',
    'Sigues': 'Following',
    'Te siguen': 'Followers',
    'No te siguen': 'Not following you',
    'Leyendo…': 'Reading…',
    'Cancelar': 'Cancel',
    'Aún no has escaneado esta cuenta.': "You haven't scanned this account yet.",
    'Solo lee tus listas; no cambia nada': 'Only reads your lists; changes nothing',
    'Actualizar': 'Refresh',
    'Escanear': 'Scan',
    'Reanudar': 'Resume',
    'Descartar': 'Discard',
    'Protegidas': 'Protected',
    'Historial': 'History',
    'Cambios': 'Changes',
    'Ajustes': 'Settings',
    'OK': 'OK',
    'Aceptar': 'OK',

    // --- lista
    'Empieza escaneando tu cuenta': 'Start by scanning your account',
    'Se leen las listas de seguidos y seguidores para encontrar a quién sigues que no te sigue. Solo lectura: no cambia nada.': "Your following and followers lists are read to find who you follow that doesn't follow you back. Read-only: nothing is changed.",
    'Escaneando…': 'Scanning…',
    'Escanear ahora': 'Scan now',
    'Buscar por usuario o nombre…': 'Search by username or name…',
    'Ocultar verificadas': 'Hide verified',
    'Las cuentas verificadas suelen ser famosos o marcas': 'Verified accounts are usually celebrities or brands',
    'Todas': 'All',
    'Privadas': 'Private',
    'Públicas': 'Public',
    'Normalmente personas comunes': 'Usually regular people',
    'Fantasmas': 'Ghosts',
    'Sin publicaciones y sin foto o casi sin seguidores. Se detectan con “Analizar vista”.': 'No posts and no photo, or almost no followers. Detected with “Analyze view”.',
    'Cuentas que te seguían en un escaneo anterior y ya no. Lo más probable es que fuera a propósito.': 'Accounts that followed you in an earlier scan and no longer do. Most likely on purpose.',
    'Orden: A–Z': 'Sort: A–Z',
    'Orden: recientes': 'Sort: recent',
    'Orden: sugeridas': 'Sort: suggested',
    'Cambiar orden: sugeridas (personas comunes primero) → recientes → A–Z': 'Change sort: suggested (regular people first) → recent → A–Z',
    'Cancelar análisis': 'Cancel analysis',
    'Analizar vista': 'Analyze view',
    'Marca las cuentas que parecen personas comunes (privadas, pocos seguidores, fantasmas…). Tú decides antes de confirmar.': 'Selects accounts that look like regular people (private, few followers, ghosts…). You decide before confirming.',
    'Quitar de la vista': 'Deselect view',
    'Seleccionar la vista': 'Select view',
    'Ninguna': 'None',
    '¡Todo limpio!': 'All clean!',
    'Nada con estos filtros': 'Nothing matches these filters',
    'Todas las cuentas que sigues te siguen (o están protegidas).': 'Everyone you follow follows you back (or is protected).',
    'Prueba a quitar filtros o cambiar la búsqueda.': 'Try removing filters or changing the search.',
    'Consultando…': 'Checking…',
    '¡Ahora te sigue!': 'Now follows you!',
    'posible figura pública': 'possible public figure',
    'Privada': 'Private',
    'Te seguía en un escaneo anterior y ya no': 'Followed you in an earlier scan, but no longer',
    'Te dejó de seguir': 'Unfollowed you',
    'Sin publicaciones y sin foto o casi sin seguidores': 'No posts and no photo, or almost no followers',
    'Fantasma': 'Ghost',
    'Parece una persona común': 'Looks like a regular person',
    'Sugerida': 'Suggested',
    'Ver cuántos seguidores tiene (1 consulta)': 'See how many followers they have (1 request)',
    'Info': 'Info',
    'Proteger: nunca aparecerá para dejar de seguir': 'Protect: it will never show up for unfollowing',
    'Proteger': 'Protect',
    'No volverá a aparecer.': 'It will no longer appear.',
    'Todas las cuentas de la vista ya están analizadas.': 'All accounts in view are already analyzed.',
    'seleccionada': 'selected',
    'seleccionadas': 'selected',
    'Descarga la selección en CSV': 'Download the selection as CSV',

    // --- protegidas / historial / cambios
    'Ese archivo no es una lista válida.': "That file isn't a valid list.",
    'Estas cuentas nunca aparecen en la lista para dejar de seguir, aunque no te sigan. Ideal para famosos, marcas o amigos.': "These accounts never appear in the unfollow list, even if they don't follow you. Ideal for celebrities, brands or friends.",
    'Exportar': 'Export',
    'Importar': 'Import',
    'Ninguna cuenta protegida': 'No protected accounts',
    'Usa “Proteger” en la lista para añadirlas.': 'Use “Protect” in the list to add them.',
    'Quitar': 'Remove',
    'Cuentas que dejaste de seguir con esta herramienta. Si te arrepientes, márcalas y pulsa “Volver a seguir”: se vuelven a seguir con las mismas pausas y límites, y quedan protegidas para que no reaparezcan en la lista.': "Accounts you unfollowed with this tool. If you change your mind, check them and press “Follow again”: they are followed again with the same pauses and limits, and become protected so they don't reappear in the list.",
    'Volver a seguir': 'Follow again',
    'Quitar marcas': 'Uncheck all',
    'Marcar todas': 'Check all',
    'Exportar CSV': 'Export CSV',
    '¿Borrar el historial?': 'Clear the history?',
    'Solo se borra este registro local. No cambia nada en Instagram.': 'Only this local record is deleted. Nothing changes on Instagram.',
    'Borrar historial': 'Clear history',
    'Sin historial todavía': 'No history yet',
    'Volver a seguir a esta cuenta': 'Follow this account again',
    'Cada escaneo se compara con el anterior. Quien aparece como “te dejó de seguir” pudo dejar de seguirte, bloquearte o desactivar su cuenta: no hay forma de distinguirlo.': 'Each scan is compared with the previous one. Someone listed as “unfollowed you” may have unfollowed you, blocked you or deactivated their account: there is no way to tell.',
    '¿Borrar la lista de cambios?': 'Clear the changes list?',
    'Solo se borra este registro local. El próximo escaneo vuelve a compararse con el anterior.': 'Only this local record is deleted. The next scan will still be compared with the previous one.',
    'Borrar': 'Delete',
    'Borrar lista': 'Clear list',
    'Sin cambios registrados': 'No changes recorded',
    'Escanea ahora y otra vez más adelante: aquí verás quién te dejó de seguir y quién te empezó a seguir entre escaneos.': 'Scan now and again later: here you will see who unfollowed you and who started following you between scans.',
    'Te empezó a seguir': 'Started following you',
    'Aún la sigues': 'You still follow them',

    // --- ajustes
    'Tú decides. Más rápido = más riesgo de bloqueo temporal.': 'You decide. Faster = higher risk of a temporary block.',
    'Una cada': 'One every',
    'a': 'to',
    's · descanso de': 's · rest of',
    'min cada': 'min every',
    'Se usa el límite de la velocidad elegida.': 'The limit of the chosen speed is used.',
    'Desactivado': 'Disabled',
    'Auto-protección desactivada.': 'Auto-protection disabled.',
    'Velocidad': 'Speed',
    'Instagram frena a quien deja de seguir muy rápido. Más lento = más seguro.': 'Instagram slows down people who unfollow too fast. Slower = safer.',
    'Límite por sesión': 'Session limit',
    'Vacío = el de la velocidad elegida.': 'Empty = that of the chosen speed.',
    'Límite diario': 'Daily limit',
    'Se recuerda aunque cierres o recargues Instagram.': 'It is remembered even if you close or reload Instagram.',
    '¿Quitar el enfriamiento?': 'Remove the cooldown?',
    'Instagram te frenó hace poco. Seguir antes de que pase el tiempo aumenta el riesgo de un bloqueo más largo. Solo hazlo si estás seguro.': 'Instagram slowed you down recently. Continuing before the time is up increases the risk of a longer block. Only do it if you are sure.',
    'Quitar enfriamiento': 'Remove cooldown',
    'Si Instagram responde con un límite (429) o un bloqueo, las acciones se detienen y no se pueden reanudar hasta pasadas 12–24 h.': 'If Instagram responds with a limit (429) or a block, actions stop and cannot be resumed for 12–24 h.',
    'Proteger famosas automáticamente': 'Auto-protect famous accounts',
    'Las cuentas con más seguidores que este número se protegen solas cuando se consulta su perfil (con “Info” o “Analizar vista”). Puedes quitarlas de Protegidas cuando quieras.': 'Accounts with more followers than this number are protected automatically when their profile is looked up (with “Info” or “Analyze view”). You can remove them from Protected at any time.',
    'seguidores (p. ej. 50000)': 'followers (e.g. 50000)',
    'Privacidad': 'Privacy',
    'Funciona dentro de esta pestaña con tu sesión ya abierta. No pide contraseña, no usa servidores externos y todo se guarda solo en este navegador.': 'Works inside this tab with your session already open. It never asks for your password, uses no external servers, and everything is stored only in this browser.',
    'Datos': 'Data',
    '¿Borrar todos los datos de esta cuenta?': 'Delete all data for this account?',
    'Se borran el escaneo, las cuentas protegidas, el historial, la cola y los ajustes guardados en este navegador. No cambia nada en Instagram.': 'The scan, protected accounts, history, queue and settings stored in this browser are deleted. Nothing changes on Instagram.',
    'Borrar todo': 'Delete everything',
    'Borrar datos guardados': 'Delete saved data',
    'Diagnóstico copiado. Pégalo en el chat (no incluye cookies, tokens ni nombres).': 'Diagnostics copied. Paste it in the chat (it includes no cookies, tokens or names).',
    'No pude copiar; se descargó un archivo ig-cleaner-diagnostico.txt': 'Could not copy; a file ig-cleaner-diagnostico.txt was downloaded',
    'Idioma / Language': 'Idioma / Language',
    'por Devleck': 'by Devleck',
    'Abrir devleck.com': 'Open devleck.com',
    'Acerca de': 'About',
    'Desarrollada por': 'Developed by',
    'Hecha para dejar de seguir sin prisas y bajo tu control.': 'Made for unfollowing at an easy pace and under your control.',

    // --- probar conexión
    'Sesión': 'Session',
    'Lectura de listas': 'Reading lists',
    'Verificación de acciones': 'Action verification',
    'Credenciales de la página': 'Page credentials',
    'Dejar de seguir': 'Unfollow',
    'Observador de la página': 'Page observer',
    'Prueba': 'Test',
    'Espera a que termine lo que está en curso.': 'Wait for the current task to finish.',
    'Todo lo esencial funciona; hay avisos menores abajo.': 'The essentials work; there are minor warnings below.',
    'Todo funciona correctamente.': 'Everything works correctly.',
    'Probar conexión': 'Test connection',
    'Comprueba, sin cambiar nada en tu cuenta (solo 2–3 lecturas), que Instagram responde como espera la extensión. Úsalo si algo falla o antes de una tanda grande.': 'Checks, without changing anything in your account (just 2–3 reads), that Instagram responds the way the extension expects. Use it if something fails or before a big batch.',
    'Probando…': 'Testing…',
    'Probar ahora': 'Test now',
    'Revisa abajo y usa “Reparar” si hace falta.': 'Check below and use “Fix” if needed.',
    'Sesión de Instagram abierta.': 'Instagram session is open.',
    'No hay una sesión de Instagram abierta en esta pestaña. Inicia sesión y recarga.': 'No Instagram session is open in this tab. Log in and reload.',
    'Instagram responde bien al leer tus listas.': 'Instagram responds well when reading your lists.',
    'Instagram respondió, pero con un formato que no reconozco. Puede haber cambiado.': "Instagram responded, but in a format I don't recognize. It may have changed.",
    'Se interrumpió la prueba para no insistir.': 'The test was interrupted to avoid insisting.',
    'Escanea primero: hace falta una cuenta de tu lista para probar la verificación.': 'Scan first: an account from your list is needed to test the verification.',
    'La comprobación tras cada acción funciona.': 'The check after each action works.',
    'La comprobación principal no responde, pero funciona la de respaldo (más lenta).': 'The main check does not respond, but the backup one works (slower).',
    'No puedo comprobar si una acción se aplicó. La primera acción se detendrá por seguridad.': 'I cannot check whether an action was applied. The first action will stop for safety.',
    'No pude obtener las credenciales de la página y las necesitas. Recarga Instagram (F5).': 'I could not get the page credentials and you need them. Reload Instagram (F5).',
    'No pude leer las credenciales de la página (no las necesitas con las rutas actuales).': 'I could not read the page credentials (you do not need them with the current routes).',
    'Dejar de seguir: aprendido de Instagram.': 'Unfollow: learned from Instagram.',
    'Dejar de seguir: sin aprender. Se usarán rutas conocidas; si fallan, usa “Reparar”.': 'Unfollow: not learned. Known routes will be used; if they fail, use “Fix”.',
    'Volver a seguir: aprendido de Instagram.': 'Follow again: learned from Instagram.',
    'Volver a seguir: sin aprender. Se usarán rutas conocidas; si fallan, usa “Detectar seguir”.': 'Follow again: not learned. Known routes will be used; if they fail, use “Detect follow”.',
    'El observador de la página está activo.': 'The page observer is active.',
    'El observador no está activo: recarga Instagram (F5) tras instalar o actualizar la extensión.': 'The observer is not active: reload Instagram (F5) after installing or updating the extension.',

    // --- reparar
    'Aprendido ✓': 'Learned ✓',
    'Olvidar': 'Forget',
    'Aún no se ha aprendido. Se usan rutas conocidas (pueden estar desactualizadas).': 'Not learned yet. Known routes are used (they may be outdated).',
    'Reparar “Dejar de seguir”': 'Fix “Unfollow”',
    'Si Instagram cambió algo y el proceso falla con un error “inesperado”, la extensión puede copiar cómo lo hace Instagram en tu navegador:': 'If Instagram changed something and the process fails with an “unexpected” error, the extension can copy how Instagram does it in your browser:',
    'Recarga esta página de Instagram (F5) si acabas de instalar o actualizar la extensión.': 'Reload this Instagram page (F5) if you just installed or updated the extension.',
    'Entra al perfil de una cuenta que sí quieras dejar de seguir y pulsa tú el botón “Siguiendo → Dejar de seguir” de Instagram.': 'Go to the profile of an account you do want to unfollow and press Instagram’s own “Following → Unfollow” button yourself.',
    'Vuelve aquí y pulsa “Detectar”.': 'Come back here and press “Detect”.',
    'Aprendido. Ya puedes reintentar.': 'Learned. You can retry now.',
    'No vi ningún “dejar de seguir” hecho a mano en esta pestaña. Recarga con F5, hazlo de nuevo y vuelve a pulsar.': 'I did not see any manual “unfollow” in this tab. Reload with F5, do it again and press again.',
    'Detectar': 'Detect',
    'Actualizar vista': 'Refresh view',
    'Copiar diagnóstico': 'Copy diagnostics',
    'Últimas peticiones de Instagram vistas (solo ruta y estado):': 'Latest Instagram requests seen (path and status only):',
    '(ninguna todavía)': '(none yet)',
    '“Volver a seguir” (Historial) funciona igual. Si falla con un error “inesperado”: sigue tú a una cuenta a mano en Instagram y pulsa “Detectar seguir”.': '“Follow again” (History) works the same way. If it fails with an “unexpected” error: follow an account by hand on Instagram and press “Detect follow”.',
    'Seguir: aprendido ✓': 'Follow: learned ✓',
    'Seguir: sin aprender (se prueban rutas conocidas)': 'Follow: not learned (known routes are tried)',
    'Aprendido cómo seguir. Ya puedes reintentar.': 'Learned how to follow. You can retry now.',
    'No vi ningún “seguir” hecho a mano en esta pestaña. Recarga con F5, sigue a una cuenta tú mismo y vuelve a pulsar.': 'I did not see any manual “follow” in this tab. Reload with F5, follow an account yourself and press again.',
    'Detectar seguir': 'Detect follow',

    // --- ejecución
    'En pausa': 'Paused',
    'Siguiendo de nuevo a': 'Following again',
    'Dejando de seguir a': 'Unfollowing',
    'Descanso de seguridad ·': 'Safety break ·',
    'Siguiente en': 'Next in',
    'Preparando…': 'Preparing…',
    'Pausar': 'Pause',
    'Detener': 'Stop',
    'Proceso terminado': 'Process finished',
    'Volviendo a seguir': 'Following again',
    'Dejando de seguir': 'Unfollowing',
    'Reparar': 'Fix',
    'Mantén esta pestaña abierta. Puedes seguir usando Instagram en otra pestaña.': 'Keep this tab open. You can keep using Instagram in another tab.',
    'Leyendo a quién sigues…': 'Reading who you follow…',
    'Leyendo tus seguidores…': 'Reading your followers…',
    'No se pudo guardar el escaneo en el navegador; funciona igual mientras no recargues.': 'The scan could not be saved in the browser; it still works as long as you do not reload.',
    'El número de seguidores cambió demasiado respecto al escaneo anterior: no registré cambios por si la lectura salió incompleta.': 'The number of followers changed too much compared with the previous scan: I did not record changes in case the reading was incomplete.',
    'Escaneo cancelado.': 'Scan cancelled.',
    'Se detiene sola si Instagram da cualquier aviso.': 'It stops by itself if Instagram gives any warning.',
    'Instagram no avisa a esas personas. Puedes pausar o detener en cualquier momento.': 'Instagram does not notify those people. You can pause or stop at any time.',
    'Empezar': 'Start',
    'Exportar lista antes': 'Export list first',
    'Quedarán protegidas: no volverán a aparecer en “No te siguen”.': 'They will be protected: they will not appear again in “Not following you”.',
    'Si alguna es privada, se envía una solicitud de seguimiento.': 'If any is private, a follow request is sent.',
    '(posibles famosos).': '(possible celebrities).',
    'Revisa tu perfil a mano y usa Ajustes → Reparar → Copiar diagnóstico.': 'Check your profile by hand and use Settings → Fix → Copy diagnostics.',
    'Ve a Ajustes → Reparar → Copiar diagnóstico.': 'Go to Settings → Fix → Copy diagnostics.',
    'Ve a Ajustes → Reparar.': 'Go to Settings → Fix.',
    'Se detuvo para no dar falsos éxitos.': 'Stopped to avoid false successes.',
    'Se detuvo.': 'Stopped.',
    'Detenido por ti.': 'Stopped by you.',
    'Las que faltan quedan guardadas: reanuda mañana o en unas horas.': 'The remaining ones are saved: resume tomorrow or in a few hours.',
    'Revisa tu cuenta antes de seguir.': 'Check your account before continuing.',
    'Lo que falta queda guardado.': 'What is left is saved.',

    // --- errores de Instagram (api.js)
    'Instagram está limitando las solicitudes (429). Se detuvo todo. Espera unas horas antes de seguir.': 'Instagram is limiting requests (429). Everything stopped. Wait a few hours before continuing.',
    'Instagram está limitando las solicitudes (429).': 'Instagram is limiting requests (429).',
    'Se detuvo todo.': 'Everything stopped.',
    'Espera unas horas antes de seguir.': 'Wait a few hours before continuing.',
    'Instagram pide verificar tu identidad. Abre instagram.com, completa la verificación y vuelve más tarde.': 'Instagram is asking you to verify your identity. Open instagram.com, complete the verification and come back later.',
    'Tu sesión de Instagram no está activa. Vuelve a iniciar sesión.': 'Your Instagram session is not active. Log in again.',
    'No pude obtener las credenciales de la página de Instagram (fb_dtsg/lsd). Recarga Instagram (F5), espera unos segundos y reanuda. Si persiste, usa Ajustes → Reparar → Copiar diagnóstico.': 'I could not get the credentials of the Instagram page (fb_dtsg/lsd). Reload Instagram (F5), wait a few seconds and resume. If it persists, use Settings → Fix → Copy diagnostics.',
    'Instagram aplicó el cambio a OTRA cuenta (id distinto al pedido). Se detuvo. Ve a Ajustes → Reparar → Olvidar y vuelve a aprender.': 'Instagram applied the change to ANOTHER account (different id than requested). Stopped. Go to Settings → Fix → Forget and learn again.',
    'Instagram no aplicó el cambio.': 'Instagram did not apply the change.',
    'Perfil no encontrado.': 'Profile not found.',
    'sin tipo': 'no type',
    'segura': 'safe',
    'rápida': 'fast',
    'personalizada': 'custom',

    // --- límites / enfriamiento (guard.js)
    'límite de solicitudes (429)': 'request limit (429)',
    'bloqueo temporal de acciones': 'temporary action block',
    'aviso': 'warning',

    // --- velocidades (config.js)
    'Segura': 'Safe',
    'Recomendada. La menos probable de que Instagram te frene.': 'Recommended. Least likely to get you slowed down by Instagram.',
    'Normal': 'Normal',
    'Más rápida. Úsala si tu cuenta es antigua y activa.': 'Faster. Use it if your account is old and active.',
    'Rápida': 'Fast',
    'Riesgo real de bloqueo temporal. Solo para pocas cuentas.': 'Real risk of a temporary block. Only for a few accounts.',

    // --- CSV
    'usuario': 'username',
    'nombre': 'name',
    'perfil': 'profile',
    'verificada': 'verified',
    'privada': 'private',
    'fecha': 'date',
    'sí': 'yes',
  };

  // Números tal como los escribe fmtNum (1.234 / 1,234 / con espacios finos).
  const N = '(\\d[\\d.,\\u00a0\\u202f]*)';
  // Igual, pero admite el formato compacto (1.2K, 5M, 3B).
  const NC = '(\\d[\\d.,\\u00a0\\u202f]*\\s?[KMBT]?)';
  const one = (s) => parseInt(String(s).replace(/\D/g, ''), 10) === 1;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // [regex, (match, t) => texto] — se prueban sobre la frase (ya sin espacios sobrantes).
  const PAT = [
    [/^Último escaneo: (.+)$/, (m) => `Last scan: ${m[1]}`],
    [/^Versión (.+)$/, (m) => `Version ${m[1]}`],
    [new RegExp(`^Quedaron ${N} (cuenta pendiente|cuentas pendientes) de una sesión anterior\\.$`), (m) => (one(m[1]) ? 'There is 1 account pending from a previous session.' : `There are ${m[1]} accounts pending from a previous session.`)],
    [new RegExp(`^Me dejaron \\(${N}\\)$`), (m) => `Unfollowed me (${m[1]})`],
    [new RegExp(`^Sugeridas \\(${N}\\)$`), (m) => `Suggested (${m[1]})`],
    [new RegExp(`^Analizando… ${N}/${N}$`), (m) => `Analyzing… ${m[1]}/${m[2]}`],
    [new RegExp(`^${N} (cuenta|cuentas) en la vista$`), (m) => `${m[1]} ${one(m[1]) ? 'account' : 'accounts'} in view`],
    [/^Consulta el perfil de las cuentas de la vista \(hasta (\d+) por vez\) para afinar las sugerencias y detectar fantasmas$/, (m) => `Looks up the profile of the accounts in view (up to ${m[1]} at a time) to refine suggestions and detect ghosts`],
    [new RegExp(`^Seleccionadas ${N} sugeridas\\.$`), (m) => `Selected ${m[1]} suggested.`],
    [/^Revísalas antes de confirmar\.$/, () => 'Review them before confirming.'],
    [/^Seleccionar @(.+)$/, (m) => `Select @${m[1]}`],
    [/^Marcar @(.+)$/, (m) => `Check @${m[1]}`],
    [new RegExp(`^${NC} seguidores$`), (m) => `${m[1]} followers`],
    [new RegExp(`^${NC} seguidos$`), (m) => `${m[1]} following`],
    [/^@(\S+) tiene (.+) seguidores: se protegió automáticamente\.$/, (m) => `@${m[1]} has ${m[2]} followers: protected automatically.`],
    [/^@(\S+) protegida\.$/, (m) => `@${m[1]} protected.`],
    [/^Instagram te frenó hace poco: mejor no consultar perfiles hasta (.+)\.$/, (m) => `Instagram slowed you down recently: better not to look up profiles until ${m[1]}.`],
    [new RegExp(`^Analizadas ${N} cuentas\\.$`), (m) => `Analyzed ${m[1]} accounts.`],
    [new RegExp(`^${N} protegidas automáticamente por tener muchos seguidores\\.$`), (m) => `${m[1]} protected automatically for having many followers.`],
    [new RegExp(`^Importadas ${N} cuentas protegidas\\.$`), (m) => `Imported ${m[1]} protected accounts.`],
    [new RegExp(`^Volver a seguir \\(${N}\\)$`), (m) => `Follow again (${m[1]})`],
    [new RegExp(`^Dejar de seguir \\(${N}\\)$`), (m) => `Unfollow (${m[1]})`],
    [new RegExp(`^Una cada ${N}–${N} s · descanso de ${N}–${N} min cada ${N} · máx\\. ${N} por sesión$`), (m) => `One every ${m[1]}–${m[2]} s · rest of ${m[3]}–${m[4]} min every ${m[5]} · max. ${m[6]} per session`],
    [new RegExp(`^Límite por sesión: ${N}$`), (m) => `Session limit: ${m[1]}`],
    [new RegExp(`^Límite diario: ${N} acciones cada 24 h\\.$`), (m) => `Daily limit: ${m[1]} actions every 24 h.`],
    [new RegExp(`^Se protegerán las cuentas con ${N}\\+ seguidores\\.$`), (m) => `Accounts with ${m[1]}+ followers will be protected.`],
    [new RegExp(`^${N} protegidas ahora\\.$`), (m) => `${m[1]} protected now.`],
    [new RegExp(`^Hoy llevas ${N} de ${N} acciones en las últimas 24 h \\(cuenta cada “dejar de seguir” y cada “volver a seguir”\\)\\.$`), (m) => `Today you have done ${m[1]} of ${m[2]} actions in the last 24 h (counts every “unfollow” and every “follow again”).`],
    [new RegExp(`^Vacío = ${N}\\.$`), (m) => `Empty = ${m[1]}.`],
    [new RegExp(`^Máximo ${N}\\.$`), (m) => `Maximum ${m[1]}.`],
    [new RegExp(`^${N} (problema|problemas): las acciones podrían fallar\\.$`), (m) => `${m[1]} ${one(m[1]) ? 'problem' : 'problems'}: actions could fail.`],
    [/^Última prueba: (.+)$/, (m) => `Last test: ${m[1]}`],
    [new RegExp(`^Hoy: ${N}/${N} acciones \\(24 h\\)$`), (m) => `Today: ${m[1]}/${m[2]} actions (24 h)`],
    [/^· (\d+) con error$/, (m) => `· ${m[1]} with errors`],
    [/^· (\d+) sin procesar \(siguen en el Historial\)$/, (m) => `· ${m[1]} not processed (still in History)`],
    [/^· (\d+) pendientes guardadas$/, (m) => `· ${m[1]} pending, saved`],
    [/^· siguiente en (.+)$/, (m) => `· next in ${m[1]}`],
    [new RegExp(`^Listo: ${N} (cuenta|cuentas)$`), (m) => `Done: ${m[1]} ${one(m[1]) ? 'account' : 'accounts'}`],
    [new RegExp(`^Leyendo a quién sigues… ${N}$`), (m) => `Reading who you follow… ${m[1]}`],
    [new RegExp(`^Leyendo tus seguidores… ${N}$`), (m) => `Reading your followers… ${m[1]}`],
    [new RegExp(`^Listo\\. Ojo: ${N} cuentas del historial NO se habían dejado de seguir en realidad; se quitaron del historial y vuelven a la lista\\.$`), (m) => `Done. Careful: ${m[1]} accounts in the history had NOT actually been unfollowed; they were removed from the history and return to the list.`],
    [new RegExp(`^Listo: ${N} cuentas no te siguen\\.$`), (m) => `Done: ${m[1]} accounts don't follow you back.`],
    [new RegExp(`^Cambios: ${N} te dejaron de seguir, ${N} nuevos seguidores \\(pestaña Cambios\\)\\.$`), (m) => `Changes: ${m[1]} unfollowed you, ${m[2]} new followers (Changes tab).`],
    [new RegExp(`^¿Dejar de seguir a ${N} (cuenta|cuentas)\\?$`), (m) => `Unfollow ${m[1]} ${one(m[1]) ? 'account' : 'accounts'}?`],
    [new RegExp(`^¿Volver a seguir a ${N} (cuenta|cuentas)\\?$`), (m) => `Follow ${m[1]} ${one(m[1]) ? 'account' : 'accounts'} again?`],
    [new RegExp(`^Velocidad: (.+) \\(una cada ${N}–${N} s\\)\\.$`), (m, t) => `Speed: ${t(m[1]).toLowerCase()} (one every ${m[2]}–${m[3]} s).`],
    [/^Tiempo estimado: ~(.+?)( para las primeras (\d+))?\.$/, (m) => `Estimated time: ~${m[1]}${m[3] ? ` for the first ${m[3]}` : ''}.`],
    [new RegExp(`^Por seguridad se harán ${N} ahora \\(te quedan ${N} de ${N} hoy; límite de sesión ${N}\\); las otras ${N} quedan guardadas para después\\.$`), (m) => `For safety, ${m[1]} will be done now (you have ${m[2]} of ${m[3]} left today; session limit ${m[4]}); the other ${m[5]} ${one(m[5]) ? 'is' : 'are'} saved for later.`],
    [new RegExp(`^Por seguridad se harán ${N} ahora; las demás siguen en el Historial\\.$`), (m) => `For safety, ${m[1]} will be done now; the rest stay in History.`],
    [new RegExp(`^${N} (es verificada|son verificadas)$`), (m) => `${m[1]} ${one(m[1]) ? 'is verified' : 'are verified'}`],
    [/^✓ @(\S+) \(la sigues otra vez; protegida\)$/, (m) => `✓ @${m[1]} (you follow them again; protected)`],
    [/^(✗ @\S+|@\S+): (.+)$/, (m, t) => `${m[1]}: ${t(m[2])}`],
    [new RegExp(`^IG Cleaner terminó: ${N} cuentas seguidas otra vez\\.$`), (m) => `IG Cleaner finished: ${m[1]} accounts followed again.`],
    [new RegExp(`^IG Cleaner terminó: ${N} cuentas\\.$`), (m) => `IG Cleaner finished: ${m[1]} accounts.`],
    [/^Credenciales de la página disponibles \(vía (.+)\)\.$/, (m) => `Page credentials available (via ${{ documento: 'document', pagina: 'page' }[m[1]] || m[1]}).`],
    // errores de Instagram
    [/^Error de red: (.+)$/, (m) => `Network error: ${m[1]}`],
    [/^Instagram bloqueó la acción temporalmente(: “[^”]*”)?\.$/, (m) => `Instagram temporarily blocked the action${m[1] || ''}.`],
    [/^Espera al menos 24 h antes de continuar\.$/, () => 'Wait at least 24 h before continuing.'],
    [/^Instagram respondió algo inesperado \(HTTP (\d+), (.+?)\): “([\s\S]*)”$/, (m, t) => `Instagram replied with something unexpected (HTTP ${m[1]}, ${t(m[2])}): “${m[3]}”`],
    [/^Error HTTP (\d+)(.*)$/, (m) => `HTTP error ${m[1]}${m[2]}`],
    [/^Instagram devolvió errores: (.+)$/, (m) => `Instagram returned errors: ${m[1]}`],
    [/^Ninguna ruta de “dejar de seguir” funcionó \((.*?)\)\. ([\s\S]*) → Abre Ajustes → “Reparar” para que la extensión aprenda cómo lo hace Instagram\.$/, (m, t) => `None of the “unfollow” routes worked (${m[1]}). ${t(m[2])} → Open Settings → “Fix” so the extension learns how Instagram does it.`],
    [/^Ninguna ruta de “volver a seguir” funcionó \((.*?)\)\. → Abre Ajustes → “Reparar” → “Detectar seguir”: sigue tú a una cuenta a mano una vez para que la extensión aprenda cómo\.$/, (m) => `None of the “follow again” routes worked (${m[1]}). → Open Settings → “Fix” → “Detect follow”: follow an account by hand once so the extension learns how.`],
    // runner
    [/^Instagram respondió “OK”, pero sigues siguiendo a @(\S+): el cambio NO se aplicó\.$/, (m) => `Instagram replied “OK”, but you still follow @${m[1]}: the change was NOT applied.`],
    [/^No pude comprobar si dejaste de seguir a @(\S+), así que no puedo garantizar que funcione\.$/, (m) => `I could not check whether you unfollowed @${m[1]}, so I cannot guarantee that it works.`],
    [/^Instagram respondió “OK”, pero NO sigues a @(\S+): el cambio no se aplicó\.$/, (m) => `Instagram replied “OK”, but you do NOT follow @${m[1]}: the change was not applied.`],
    [/^No pude comprobar si volviste a seguir a @(\S+), así que no puedo garantizar que funcione\.$/, (m) => `I could not check whether you followed @${m[1]} again, so I cannot guarantee that it works.`],
    [new RegExp(`^Llegaste al límite de esta sesión \\(${N}\\)\\.$`), (m) => `You reached the limit of this session (${m[1]}).`],
    [/^Para proteger tu cuenta no se podrá reanudar hasta (.+)\.$/, (m) => `To protect your account, it cannot be resumed until ${m[1]}.`],
    [/^3 errores seguidos: se detuvo por seguridad\.$/, () => '3 errors in a row: stopped for safety.'],
    // guard
    [new RegExp(`^Llegaste al límite diario \\(${N} acciones en 24 h\\)\\.$`), (m) => `You reached the daily limit (${m[1]} actions in 24 h).`],
    [/^Se libera un hueco (.+)\.$/, (m) => `A slot frees up ${m[1]}.`],
    [/^Instagram te frenó \((.+)\)\.$/, (m, t) => `Instagram slowed you down (${t(m[1])}).`],
    [/^Por seguridad no se puede dejar de seguir ni volver a seguir hasta (.+)\.$/, (m) => `For safety, you cannot unfollow or follow again until ${m[1]}.`],
  ];

  // ---------------------------------------------------------------- motor
  let pref = 'auto';
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'es' || v === 'en') pref = v;
  } catch (e) {}

  function detect() {
    const l = String((document.documentElement && document.documentElement.lang) || navigator.language || 'es').toLowerCase();
    return l.startsWith('es') ? 'es' : 'en';
  }
  const lang = () => (pref === 'auto' ? detect() : pref);

  const cache = new Map();
  const missing = new Set();

  function tr1(core) {
    if (Object.prototype.hasOwnProperty.call(EN, core)) return EN[core];
    for (const [rx, fn] of PAT) {
      const m = core.match(rx);
      if (m) return fn(m, t);
    }
    return null;
  }

  function translateCore(core) {
    const hit = tr1(core);
    if (hit != null) return hit;
    // Frase a frase (mensajes compuestos: "A. B. C.") y por " · " / " → ".
    for (const sep of [/(?<=[.!?…])\s+/, /\s+·\s+/]) {
      const parts = core.split(sep);
      if (parts.length > 1) {
        let changed = false;
        const out = parts.map((p) => {
          const r = tr1(p.trim());
          if (r != null) {
            changed = true;
            return r;
          }
          return p;
        });
        if (changed) return out.join(sep.source.includes('·') ? ' · ' : ' ');
      }
    }
    return null;
  }

  function t(s) {
    if (typeof s !== 'string' || !s || lang() === 'es') return s;
    const lead = s.match(/^\s*/)[0];
    const trail = s.match(/\s*$/)[0];
    const core = s.trim();
    if (!core || !/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(core)) return s;
    if (core.charAt(0) === '@' && !/\s/.test(core)) return s; // nombres de usuario
    let out = cache.get(core);
    if (out === undefined) {
      out = translateCore(core);
      if (out == null) {
        out = core;
        if (core.length > 3 && /[\sáéíóúñ¿¡]/.test(core)) missing.add(core);
      }
      if (cache.size > 4000) cache.clear();
      cache.set(core, out);
    }
    return lead + out + trail;
  }

  IGC.i18n = {
    t,
    lang,
    pref: () => pref,
    locale: () => lang(),
    missing,
    setPref(p) {
      pref = p === 'es' || p === 'en' ? p : 'auto';
      try {
        if (pref === 'auto') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, pref);
      } catch (e) {}
      cache.clear();
    },
    _dict: EN,
  };
})();
