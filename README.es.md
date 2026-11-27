<div align="center">

<img src="docs/banner.svg" alt="IG Cleaner: deja de seguir a quien no te sigue" width="100%">

<br><br>

[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-ECFF0C?style=for-the-badge&labelColor=0b0c10)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/manifest-V3-ECFF0C?style=for-the-badge&labelColor=0b0c10)](manifest.json)
[![Edge y Chrome](https://img.shields.io/badge/Edge%20%C2%B7%20Chrome-compatible-ECFF0C?style=for-the-badge&labelColor=0b0c10)](#instalación)
[![Versión](https://img.shields.io/badge/versi%C3%B3n-1.3.0-ECFF0C?style=for-the-badge&labelColor=0b0c10)](manifest.json)
[![Hecho por Devleck](https://img.shields.io/badge/hecho%20por-Devleck-ECFF0C?style=for-the-badge&labelColor=0b0c10)](https://www.devleck.com)

[English](README.md) &nbsp;·&nbsp; **Español**

[Instalación](#instalación) &nbsp;·&nbsp; [Cómo se usa](#cómo-se-usa) &nbsp;·&nbsp; [Seguridad](#seguridad) &nbsp;·&nbsp; [Preguntas frecuentes](#preguntas-frecuentes) &nbsp;·&nbsp; [Desarrollo](#desarrollo)

</div>

<br>

<p align="center">
  <img src="docs/showcase.png" alt="Panel de IG Cleaner: lista de cuentas, progreso y modo oscuro" width="100%">
</p>

## Qué es

IG Cleaner es una extensión para Edge y Chrome. Lee a quién sigues y quién te sigue, te muestra las cuentas que no te siguen de vuelta y te deja dejar de seguir solo a las que tú elijas. Lo hace despacio, una cuenta a la vez, desde tu propia pestaña de Instagram.

No hay servidor, ni formulario de inicio de sesión, ni claves de API. Funciona con la sesión que ya tienes abierta en instagram.com y todo lo que recuerda se queda en tu navegador.

## ¿Por qué no dejar de seguir a todos los que no te siguen?

Porque casi nadie quiere eso. Seguramente sigues a artistas, marcas, amigos con cuenta privada, gente que admiras. Muchos nunca te van a seguir de vuelta y está bien. Las herramientas que vacían la lista de un golpe no sirven para este caso, y además son la forma más rápida de que Instagram te marque la cuenta.

Esta está pensada para elegir. Tiene filtros para esconder lo que claramente quieres conservar, señala las cuentas que parecen inactivas o desechables y no toca nada que no hayas seleccionado.

## Qué incluye

| | |
|---|---|
| **Una lista que controlas tú** | Todos los que sigues y no te siguen, con filtros para verificadas, privadas, públicas, cuentas fantasma y gente que te dejó de seguir hace poco. Buscador por nombre o usuario. |
| **Sugerencias, no decisiones** | Las cuentas que parecen personas comunes (privadas, pocos seguidores, sin publicaciones) suben al principio. Un clic las selecciona y aun así confirmas antes de que pase algo. |
| **Lista de protegidas** | Marca lo que quieres conservar y no vuelve a aparecer. Se exporta e importa en JSON. También puedes proteger automáticamente cualquier cuenta con más de cierto número de seguidores. |
| **Lento a propósito** | Una cuenta a la vez, con esperas aleatorias y descansos largos. Tres velocidades o tus propios números. |
| **Límites firmes** | Un tope diario que sobrevive a recargar la página y un enfriamiento obligatorio si Instagram se pone firme. |
| **Cada acción se verifica** | Un "dejar de seguir" solo cuenta si Instagram confirma que ya no sigues a esa cuenta exacta. Cualquier cosa rara detiene el proceso. |
| **Deshacer** | La pestaña Historial puede volver a seguir a la gente, en lote y con las mismas pausas. |
| **Seguimiento de cambios** | Cada escaneo se compara con el anterior para ver quién te dejó de seguir y quién empezó a seguirte. |
| **Chequeo integrado** | Una prueba de conexión de solo lectura que te dice qué funciona y qué no antes de empezar. |
| **Español e inglés** | Sigue el idioma de Instagram o eliges tú. Tema claro y oscuro según tu sistema. |

## Capturas

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/list-es.png" alt="Lista de cuentas con sugerencias"><br><sub><b>La lista.</b> Filtros, sugerencias, cuentas fantasma.</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/confirm-es.png" alt="Ventana de confirmación"><br><sub><b>Confirmas primero.</b> Velocidad, tiempo estimado y límite de hoy.</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/running.png" alt="Proceso en marcha"><br><sub><b>En marcha.</b> Pausas, progreso y registro en vivo.</sub></td>
  </tr>
</table>

<sub>Las capturas usan nombres inventados de la página de pruebas simulada del proyecto. No aparece ninguna cuenta real.</sub>

## Instalación

Necesitas Microsoft Edge o Google Chrome 111 o más reciente. No hay nada que compilar.

1. **Consigue los archivos.** [Descarga el ZIP](https://github.com/Kin9Zeus/ig-cleaner-extension/archive/refs/heads/main.zip) y descomprímelo en un lugar donde lo vayas a conservar, o clona el repositorio:
   ```bash
   git clone https://github.com/Kin9Zeus/ig-cleaner-extension.git
   ```
   No borres la carpeta después. El navegador lee la extensión directamente de ahí.
2. **Abre la página de extensiones.** Escribe `edge://extensions` en Edge o `chrome://extensions` en Chrome.
3. **Activa el Modo de desarrollador.** Es el interruptor de la esquina inferior izquierda en Edge y de la superior derecha en Chrome.
4. **Carga la extensión.** Pulsa **Cargar descomprimida** y elige la carpeta que contiene `manifest.json`.
5. **Abre Instagram.** Entra a [instagram.com](https://www.instagram.com), inicia sesión y pulsa `F5`. Aparece un botón rosa **No me siguen** abajo a la derecha.

> **Ojo:** las extensiones cargadas así muestran un aviso de "extensiones en modo de desarrollador" cada vez que se abre el navegador. Es normal y desaparece si quitas la extensión.

La desarrollé y la probé en Edge. Chrome usa el mismo motor y los mismos pasos, así que debería comportarse igual, pero si algo falla en Chrome, abre un issue.

**Actualizar:** reemplaza los archivos (o haz `git pull`), pulsa **Recargar** en la tarjeta de la extensión y luego `F5` en Instagram.

## Cómo se usa

### 1. Escanea

Pulsa el botón rosa y luego **Escanear ahora**. La extensión lee tus listas de *seguidos* y *seguidores*, una página a la vez con pausas cortas. Solo lee. Si sigues a unos miles de cuentas, calcula unos minutos.

Al terminar, revisa que los números de **Sigues** y **Te siguen** coincidan con tu perfil. Si están muy lejos, escanea otra vez.

### 2. Haz la prueba de conexión (solo la primera vez)

Abre **Ajustes → Probar conexión → Probar ahora**. Hace dos o tres consultas de solo lectura y revisa la sesión, las listas, la verificación y las credenciales de la página. Si todo sale en verde, listo. Los avisos amarillos están bien para una primera vez (normalmente significan que la extensión aún no ha aprendido la ruta actual de Instagram para dejar de seguir y usará las conocidas).

### 3. Reduce la lista

En la pestaña **No te siguen**:

- **Ocultar verificadas** viene activado. Las cuentas con insignia azul suelen ser famosos y marcas.
- **Privadas** es un buen filtro para gente que conoces en persona.
- **Analizar vista** consulta los perfiles de lo que estás viendo (hasta 40 por clic, de uno en uno) para que la extensión conozca seguidores y publicaciones. Eso alimenta el filtro **Fantasmas** y afina las sugerencias.
- **Me dejaron** muestra cuentas que te seguían en un escaneo anterior y ya no. Son las que más probablemente lo hicieron a propósito.
- **Info** en una fila consulta una sola cuenta.
- **Proteger** esconde una cuenta para siempre. Hazlo con todo lo que quieras conservar.

### 4. Selecciona

Marca cuentas a mano, usa **Sugeridas (N)** para elegir las candidatas probables o **Seleccionar la vista** para todo lo que se ve. Con **Exportar** puedes sacar un CSV de la selección antes de hacer nada.

### 5. Prueba primero con una cuenta

Selecciona **una** cuenta que de verdad quieras quitar, pulsa **Dejar de seguir (1)**, confirma y abre ese perfil en Instagram para comprobar que funcionó. Toma un minuto y te dice que la configuración está bien.

### 6. Haz un lote pequeño

Selecciona 20 o 30 cuentas y empieza. Verás la cuenta regresiva para la siguiente, una barra de progreso y un registro. Puedes **Pausar** o **Detener** cuando quieras. Deja abierta la pestaña de Instagram (puede estar en segundo plano).

Si el proceso se interrumpe (cierras la pestaña, se acaba la sesión, llegas al límite diario), las cuentas que faltan quedan guardadas y la próxima vez aparece un botón **Reanudar**.

### 7. Deshaz errores

Abre **Historial**, marca las cuentas que quieres recuperar y pulsa **Volver a seguir**. Se siguen con las mismas pausas y límites y pasan a tu lista de protegidas para que no vuelvan a la lista de dejar de seguir. A las cuentas privadas se les envía una solicitud.

### 8. Fíjate quién se va

La pestaña **Cambios** compara cada escaneo con el anterior: quién te dejó de seguir y quién empezó a seguirte. Quien aparece como "te dejó de seguir" también pudo bloquearte o desactivar su cuenta, y desde fuera no hay forma de distinguirlo.

## Velocidades

Elige una en **Ajustes → Velocidad** o pon tus propios números.

| Velocidad | Pausa entre cuentas | Descanso largo | Máximo por sesión |
|---|---|---|---|
| **Segura** (por defecto) | 30–60 s | 5–8 min cada 10 cuentas | 80 |
| **Normal** | 15–30 s | 3–5 min cada 15 cuentas | 150 |
| **Rápida** | 6–12 s | 2–3 min cada 20 cuentas | 200 |
| **Personalizada** | tus números | tus números | tu número |

La Rápida existe por si la quieres, pero es la que termina marcando cuentas. Quédate en Segura salvo que tengas un motivo.

## Seguridad

Instagram limita qué tan rápido puede seguir y dejar de seguir una cuenta y no publica los números. Estas son las protecciones que trae la extensión:

- **Una cuenta a la vez**, con esperas aleatorias y descansos largos.
- **Límite diario.** 150 acciones en una ventana móvil de 24 horas por defecto (ajustable hasta 400). Cuentan tanto los "dejar de seguir" como los "volver a seguir". El contador se guarda: cerrar la pestaña o recargar no lo reinicia, y borrar los datos de la extensión tampoco.
- **Enfriamiento obligatorio.** Si Instagram responde con un límite de solicitudes (HTTP 429), la extensión se detiene y no reanuda durante 12 horas. Si es un bloqueo de acciones, 24 horas. También sobrevive a las recargas. Se puede quitar en Ajustes, con una advertencia, pero no deberías.
- **Verificación en cada acción.** A veces Instagram responde "OK" y no hace nada. Después de cada acción, la extensión comprueba que de verdad dejaste de seguir a esa cuenta en particular. Si no puede confirmarlo, o la respuesta es de otra cuenta, el proceso se detiene.
- **Se detiene ante cualquier cosa rara.** Pedidos de inicio de sesión, verificaciones de identidad, respuestas inesperadas y tres errores seguidos terminan el proceso con un mensaje que explica por qué.
- **Tú apruebas todo.** No se deja de seguir a nadie que no hayas seleccionado y confirmado en la ventana.

Aun así, tómalo como algo que puede hacer que limiten tu cuenta. Dejar de seguir en masa va contra el espíritu de las reglas de Instagram sobre automatización. Lo más probable es un bloqueo temporal de acciones, que puede durar horas o días. Una rutina razonable: lotes de 20 a 30 en velocidad Segura, no más de 100 a 150 al día y ninguna otra automatización corriendo sobre la cuenta.

## Privacidad

- Corre en tu propia pestaña de Instagram, con la sesión que esa pestaña ya tiene.
- Nunca pide tu contraseña ni la guarda.
- No habla con ningún servidor aparte de instagram.com. Sin analítica, sin rastreo, sin código remoto.
- El manifiesto no pide permisos del navegador. Los scripts solo se ejecutan en `https://www.instagram.com/*`.
- Lo que recuerda (resultados del escaneo, protegidas, historial, ajustes) vive en el `localStorage` de tu navegador, separado por cuenta de Instagram. **Ajustes → Datos → Borrar datos guardados** lo elimina.
- Las credenciales de página, de corta vida, se usan cuando hacen falta y nunca se guardan.

## Cómo funciona

La web de Instagram habla con sus propios endpoints internos y la extensión usa esos mismos desde dentro de tu pestaña. Listar seguidos y seguidores es una petición normal. Dejar de seguir es una mutación de GraphQL cuyos detalles Instagram cambia de vez en cuando, así que la extensión no los lleva fijos. Un pequeño observador mira lo que la propia página envía cuando *tú* dejas de seguir a alguien a mano una vez, copia esa forma (sin tokens) y completa credenciales frescas en cada petición.

Como esos endpoints son internos y no oficiales, pueden cambiar sin aviso. Cuando pasa, el síntoma es un error de "respuesta inesperada". Arreglarlo toma un minuto: abre **Ajustes → Reparar → Detectar** después de dejar de seguir una cuenta a mano, como indican las instrucciones ahí.

## Solución de problemas

| Qué ves | Qué hacer |
|---|---|
| No aparece el botón rosa en Instagram | Comprueba que iniciaste sesión en `www.instagram.com`, que la extensión está activada y que pulsaste `F5` después de instalarla o recargarla. |
| "Instagram respondió algo inesperado" | Ve a **Ajustes → Reparar**, deja de seguir una cuenta a mano en Instagram, pulsa **Detectar** y reintenta. |
| "No pude obtener las credenciales de la página" | Recarga Instagram con `F5`, espera unos segundos y reanuda. |
| "Instagram dijo OK pero sigues siguiendo a esa cuenta" | La extensión se detuvo a propósito. Usa **Ajustes → Reparar → Copiar diagnóstico** y adjunta el resultado en un reporte. |
| Volver a seguir no funciona | Sigue una cuenta a mano y luego **Ajustes → Reparar → Detectar seguir**. |
| Se detuvo y no reanuda | Mira el banner rojo arriba del panel: es el límite diario o un enfriamiento, con la hora en que termina. |
| Los números no cuadran tras escanear | Escanea de nuevo. A veces Instagram devuelve listas incompletas. |

El botón **Copiar diagnóstico** genera un reporte sin cookies, tokens ni nombres de usuario, que se puede pegar sin problema en un issue.

## Preguntas frecuentes

<details>
<summary><b>¿Instagram me va a suspender la cuenta?</b></summary>
<br>
Nadie puede prometer que no. Lo que hace la extensión es mantenerte lejos del ritmo que suele activar los límites: lenta, con tope diario y deteniéndose al primer aviso. El riesgo realista es un bloqueo temporal de acciones, no una suspensión, y aparece sobre todo cuando se sube la velocidad o se usan otras herramientas al mismo tiempo.
</details>

<details>
<summary><b>¿Instagram avisa a las personas cuando dejo de seguirlas?</b></summary>
<br>
No. Dejar de seguir no envía ninguna notificación. Pueden darse cuenta después si lo revisan.
</details>

<details>
<summary><b>¿Funciona en el celular?</b></summary>
<br>
No. Es una extensión de navegador de escritorio. Los navegadores móviles no ejecutan extensiones de Edge o Chrome de la misma forma, y la app de Instagram es otra cosa.
</details>

<details>
<summary><b>¿Y Firefox?</b></summary>
<br>
Todavía no. Firefox maneja distinto los scripts a nivel de página, así que necesita su propio manifiesto y pruebas. Está en la lista de pendientes.
</details>

<details>
<summary><b>Uso verificación en dos pasos. ¿Es un problema?</b></summary>
<br>
No. La extensión nunca inicia sesión. Usa la sesión que ya tienes.
</details>

<details>
<summary><b>Tengo más de una cuenta de Instagram.</b></summary>
<br>
Funciona bien. Los datos se guardan por separado para cada cuenta, así que escaneos, protegidas e historial no se mezclan. Los límites también son por cuenta.
</details>

<details>
<summary><b>¿Cómo decide qué cuenta es "sugerida"?</b></summary>
<br>
Con un puntaje sencillo. Las cuentas privadas, con foto por defecto o sin foto, con muy pocos seguidores, sin publicaciones y la gente que te seguía y dejó de hacerlo suben. Las verificadas y las que tienen miles de seguidores bajan. Si usaste <b>Analizar vista</b>, el puntaje usa seguidores y publicaciones reales. Es solo un orden y un atajo para seleccionar. La decisión es tuya.
</details>

<details>
<summary><b>¿Qué es una cuenta "fantasma"?</b></summary>
<br>
Una cuenta sin publicaciones que además no tiene foto de perfil o tiene menos de 50 seguidores. Usa <b>Analizar vista</b> primero, porque la extensión necesita los números del perfil para saberlo.
</details>

<details>
<summary><b>¿Puedo respaldar mi lista de protegidas?</b></summary>
<br>
Sí. En la pestaña <b>Protegidas</b> hay botones de Exportar e Importar que leen y escriben un archivo JSON.
</details>

<details>
<summary><b>¿Cómo la desinstalo y borro mis datos?</b></summary>
<br>
Primero usa <b>Ajustes → Datos → Borrar datos guardados</b> si quieres que los datos desaparezcan y luego quita la extensión desde la página de extensiones. El contador diario y el enfriamiento se conservan a propósito al borrar datos, para que no sirvan para saltarse los límites de seguridad.
</details>

## Desarrollo

El proyecto es JavaScript simple, sin paso de compilación y sin dependencias en tiempo de ejecución.

```
manifest.json        Manifiesto de la extensión (MV3)
src/
  sniffer.js         Observa las peticiones de la página para aprender a dejar de seguir
  config.js          Endpoints, velocidades y límites: lo que depende de Instagram
  i18n.js            Español / inglés
  assets.js          Imágenes de marca incrustadas (generado)
  store.js           Envoltorio de localStorage, por cuenta
  guard.js           Límite diario y enfriamiento
  api.js             Peticiones, paginación, aprendizaje, verificación, autodiagnóstico
  runner.js          Ejecutor en serie con pausas y límites
  ui.js              El panel (Shadow DOM, sin innerHTML)
  main.js            Arranque
test/
  test.html          Instagram simulado para probar sin tocar ninguna cuenta
  demo.js            Escenas guionadas para las capturas
  serve.py           Servidor local sin caché
tools/
  build.py           Crea dist/ig-cleaner-v<versión>.zip
  make_brand.py      Genera iconos y logos incrustados desde assets/devleck-logo.png
  shots.py           Genera las capturas del README con Edge o Chrome sin interfaz
  make_docs_art.py   Crea el banner, la imagen principal y la vista previa social
icons/               Iconos de la extensión (generados)
assets/              El logo original de Devleck del que sale el arte
docs/                Imágenes del README
```

### Probar con la página simulada

```bash
python test/serve.py
```

Abre <http://localhost:8765/test/test.html>. Simula Instagram con 120 cuentas seguidas y 70 seguidores, así que puedes probar todo sin riesgo. Parámetros de URL útiles:

| Parámetro | Efecto |
|---|---|
| `?fail=429@5` | Un límite de solicitudes en el 5.º "dejar de seguir" (también `feedback@N`, `html@N`, `item@N`) |
| `?noop=1` | Instagram "tiene éxito" sin hacer nada (prueba la verificación) |
| `?route=gql` | Dejar de seguir solo funciona por la ruta GraphQL aprendida |
| `?follow=html` | Falta la ruta de seguir, así que hay que aprenderla |
| `?lang=en` o `?lang=es` | Idioma de la interfaz |
| `?scale=0.01` | Acelera todas las esperas |
| `?demo=list` | Nombres realistas y una escena guionada (`list`, `confirm`, `running`, `changes`, `settings`) |

### Crear un ZIP

```bash
python tools/build.py
```

### Traducciones

El texto de la interfaz en el código está escrito en español y funciona como clave de traducción. `src/i18n.js` asigna a cada cadena en español su versión en inglés, con patrones para los mensajes que llevan números o nombres. Lo que no reconozca se muestra en español, así que una traducción faltante nunca rompe la interfaz. Para añadir un idioma, agrega su diccionario y sus patrones ahí.

### Regenerar las imágenes

`python tools/make_brand.py` recrea los iconos y `src/assets.js` a partir de `assets/devleck-logo.png`. `python tools/shots.py` y `python tools/make_docs_art.py` recrean las capturas y el banner. Las herramientas de imágenes necesitan [Pillow](https://pypi.org/project/pillow/) y `numpy`; la de capturas además necesita Edge o Chrome instalado.

## Contribuir

Los reportes de errores y los pull requests son bienvenidos. Para un error, lo más útil es la salida de **Copiar diagnóstico** (en *Ajustes → Reparar*, no incluye datos personales) y los pasos que llevaron al problema. Si vas a cambiar algo que toque el flujo de dejar de seguir, pruébalo primero en la página simulada (`?fail=`, `?noop=1` y `?route=gql` existen justo para eso) y nunca en una cuenta que no puedas permitirte que limiten.

Ideas que vendrían bien: soporte para Firefox, más idiomas de interfaz y estadísticas simples de crecimiento a lo largo del tiempo.

## Aviso legal

Este es un proyecto independiente. No está afiliado, respaldado ni conectado con Instagram ni con Meta. Instagram es una marca de su propietario. La extensión usa endpoints internos no oficiales que pueden cambiar en cualquier momento, y usar automatización en Instagram puede llevar a restricciones en tu cuenta. Úsala bajo tu propio riesgo.

## Licencia

[MIT](LICENSE). Libre para usar, modificar y compartir.

<br>

<div align="center">

<a href="https://www.devleck.com"><img src="docs/devleck-tile.png" alt="Devleck" width="72"></a>

**Desarrollada por [Devleck](https://www.devleck.com)**

[www.devleck.com](https://www.devleck.com)

</div>
