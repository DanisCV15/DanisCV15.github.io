---
title: "Observatorio: avisos de seguridad confirmados en cada servidor"
cardTitle: "Observatorio"
kind: "Proyecto / Gestión de vulnerabilidades"
year: "2026"
summary: "Observatorio cruza los paquetes instalados en cada servidor con los avisos oficiales de seguridad (OSV, CISA KEV, EPSS) y con noticias, ordena los casos por prioridad y solo avisa de lo que ha confirmado en el propio servidor con consultas de solo lectura."
cardSummary: "Panel que cruza el inventario de servidores Linux con avisos oficiales y noticias de seguridad, prioriza con KEV y EPSS y confirma cada hallazgo en el servidor antes de avisar."
tagLine: "Node.js · JavaScript · SSH de solo lectura · OSV, KEV y EPSS · Programado con Codex y Claude Code"
cardTags: "Node.js · OSV · KEV · EPSS · SSH"
eyebrow: "Proyecto · Gestión de vulnerabilidades · Noviembre y diciembre de 2026"
pageTitle: "Observatorio · Daniel Escolar"
description: "Observatorio: panel que cruza el inventario de servidores con avisos oficiales y noticias de seguridad y confirma cada hallazgo en el servidor."
ogDescription: "Panel que cruza el inventario de servidores con avisos oficiales y noticias de seguridad y confirma cada hallazgo en el servidor."
image: "shot-observatorio-historico.png"
cardImage: "shot-observatorio-historico-960.webp"
cardImageAlt: "Vista del histórico de coincidencias de la primera versión de Observatorio"
readLabel: "Ver el proyecto"
order: 1
---

<p class="intro">Lo empecé con Codex, el agente de programación de OpenAI, y lo he seguido con Claude Code. El repositorio es privado porque lleva el inventario real; hay una <a href="https://github.com/DanisCV15/observatorio-demo">demo pública con datos ficticios</a>. Va por la versión 4 y ya funciona como servicio en un servidor de la red de la oficina.</p>

## El problema

Cuando sale un aviso de seguridad hay que mirar si el paquete que menciona está instalado, en qué versión y si esa versión ya trae la corrección. Con decenas de avisos al día y varios servidores, hacerlo a mano lleva mucho tiempo y es fácil equivocarse: das un servidor por afectado porque usa la misma tecnología que sale en la noticia, o lo das por corregido sin haberlo comprobado.

## Cómo funciona

```text
OSV · CISA KEV · EPSS ─┐
Blogs y avisos (RSS) ──┼→ cruce con el inventario → casos por prioridad
                       │            ↑                        ↓
          inventario por SSH (solo lectura)      confirmación en el servidor
                                                             ↓
                                           aviso solo de lo confirmado
```

1. **Inventario.** Una revisión por SSH, en solo lectura, recoge de cada servidor el sistema y los paquetes instalados, con la época de rpm y el paquete fuente de deb, que hacen falta para comparar versiones bien.
2. **Avisos oficiales.** Descarga los avisos de Debian, Ubuntu y AlmaLinux publicados en OSV, el catálogo CISA KEV de fallos explotados y las puntuaciones EPSS. La primera descarga son unos 190 MB y después solo los cambios diarios. El cruce se hace en local: ningún dato del inventario sale a servicios externos.
3. **Noticias.** Recoge blogs de fabricantes y de investigación por RSS, respetando robots.txt, con límites de tamaño y sin visitar direcciones privadas.
4. **Casos.** Junta en un solo caso los avisos oficiales y las noticias que tratan el mismo problema, por producto y por CVE compartido. Cada caso lleva sus servidores, sus fuentes y un seguimiento que se conserva entre arranques.

## Prioridad y confirmación

Cada caso explica por qué tiene su prioridad: si está en KEV, su EPSS y su CVSS, la exposición estimada y la criticidad del servidor. También propone la acción para el administrador.

Lo importante es que **solo avisa de lo confirmado en el propio servidor**. Antes de avisar lanza por SSH una consulta fija que:

- lee la versión instalada ahora (`rpm -q` o `dpkg-query`) y la compara con la corregida usando la herramienta del propio sistema; Observatorio repite la comparación y, si las dos no coinciden, el caso queda «Por revisar»;
- busca los CVE en el registro de cambios del paquete, porque una versión antigua puede llevar el parche aplicado;
- si hay KernelCare, decide con la versión efectiva del núcleo y no con la instalada.

Así cada servidor de un caso queda en uno de estos estados: **A actuar** (comprobado, afecta: lo único que avisa), **Por revisar**, **Pendiente de comprobar**, **Descartado** (ya actualizado, desinstalado o parcheado) o **Informativa** (noticia sin servidores relacionados). Una noticia nunca sube sola a «A actuar».

## La seguridad de la propia herramienta

Como se conecta a servidores y guarda su inventario, la herramienta tenía que ser la parte más vigilada:

- **SSH de solo lectura.** Una cuenta de inventario sin `sudo`. Cada consulta solo se ejecuta si su SHA256 coincide con la huella registrada, y los datos que se le insertan pasan un patrón estricto y tienen límites de tamaño.
- **Cuatro comprobaciones antes de conectar.** El servidor tiene que estar igual en el inventario, en la lista de destinos autorizados, en la configuración SSH (destino, puerto, usuario y clave) y en `known_hosts`. Nunca acepta una huella sin verificar.
- **Servicio en la red de la oficina.** Corre con systemd y un usuario de sistema sin privilegios ni shell, con HTTPS, acceso limitado a la red local por el cortafuegos e inicio de sesión. Comprueba las cabeceras `Host` y `Origin`, exige una cabecera propia para escribir y la interfaz lleva una política CSP.
- **Descargas controladas.** Solo HTTPS a los hosts previstos, con el DNS fijado a direcciones públicas para que no se cuele un DNS rebinding.
- **Configuración que falla cerrada.** Un valor mal escrito impide arrancar en vez de activar algo por error. El estado se guarda de forma atómica y con control de revisión.
- **Fuera de Git lo que no debe estar.** El inventario real y la configuración viven fuera del repositorio, y una comprobación falla si un archivo versionado contiene una IP real.

## Operación

- **Actualización con vuelta atrás.** Un script trae la versión nueva, pasa las pruebas y la arranca; si algo falla, vuelve sola a la anterior.
- **Alta de servidores guiada.** Añadir un servidor implica tocar cuatro archivos que tienen que coincidir. Un asistente pregunta los datos, enseña el plan, guarda una copia de cada archivo, aplica los cambios y prueba la conexión antes de reiniciar el servicio.
- **Avisos.** Un resumen por correo o notificación con lo confirmado nuevo de prioridad alta o crítica, sin repetir lo ya avisado.
- **Consultas con IA (opcional).** Desde la aplicación se le pueden preguntar dudas a Codex sobre un aviso. Solo se le envía la consulta y su noticia, nunca el inventario ni credenciales.

## Pruebas

Tiene 24 comprobaciones automáticas. Cubren la comparación de versiones rpm y deb, el cruce con OSV, la agrupación en casos, la confirmación en el servidor, el ejecutor SSH, la configuración, el despliegue y la herramienta de alta de servidores. Usan inventarios inventados, IP de documentación y respuestas SSH simuladas.

## La primera versión

Estas capturas son de la primera versión, que solo cruzaba noticias con el inventario. Esas vistas se han sustituido por la de Prioridades.

![Histórico de coincidencias con indicadores, filtros y agrupación por día de detección](/shot-observatorio-historico.webp "El histórico: recuento de casos, filtros por estado y avisos agrupados por el día en que se detectaron.")

![Ficha de un aviso pendiente de validar, con el siguiente paso y los datos que faltan](/shot-observatorio-ficha.webp "La ficha de un aviso de Fortinet que todavía no está asociado a ningún servidor, con el siguiente paso y lo que falta para confirmarlo.")

![Panel de fuentes con frecuencia de recogida y estado de cada canal](/shot-observatorio-fuentes.webp "Las fuentes, con la frecuencia de recogida y el resultado de la última consulta de cada una.")

## Lo que me queda por mejorar

- Sustituir la clave del servicio por una dedicada solo a la cuenta de inventario y limitada por origen.
- Guardar un tiempo las noticias que no coinciden, para volver a cruzarlas si el inventario cambia.
- Archivar las noticias informativas que lleven meses sin cambios.
- Capturas nuevas de la vista de Prioridades, sacadas de la demo con datos ficticios.
