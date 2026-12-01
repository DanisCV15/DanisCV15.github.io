---
title: "Observatorio: gestión de vulnerabilidades confirmada en cada servidor"
cardTitle: "Observatorio"
kind: "Proyecto / Gestión de vulnerabilidades"
year: "2026"
summary: "Plataforma que cruza el software instalado en servidores Linux con los avisos oficiales de seguridad (OSV, CISA KEV, EPSS, CVSS 4.0) y con noticias del sector, prioriza cada caso y solo avisa de lo que ha confirmado en el propio servidor con consultas de solo lectura."
cardSummary: "Cruza el inventario de servidores Linux con avisos oficiales y noticias de seguridad, prioriza con KEV, EPSS y CVSS y confirma cada hallazgo en el servidor antes de avisar."
tagLine: "Node.js · JavaScript · SSH de solo lectura · OSV · CISA KEV · EPSS · CVSS 4.0 · systemd"
cardTags: "Node.js · OSV · KEV · EPSS · SSH"
eyebrow: "Proyecto · Gestión de vulnerabilidades · En producción · 2026"
pageTitle: "Observatorio · Daniel Escolar"
description: "Observatorio: plataforma que cruza el inventario de servidores Linux con avisos oficiales de seguridad y confirma cada hallazgo en el servidor antes de avisar."
ogDescription: "Gestión de vulnerabilidades confirmada en cada servidor: OSV, CISA KEV, EPSS y CVSS 4.0 cruzados con el inventario real."
image: "shot-observatorio-prioridades-og.png"
cardImage: "shot-observatorio-prioridades-960.webp"
cardImageAlt: "Vista de Prioridades de Observatorio con los casos agrupados por gravedad"
readLabel: "Ver el proyecto"
order: 1
---

<p class="intro">Observatorio responde cada día a una pregunta concreta: <strong>de todo lo que se ha publicado sobre seguridad, ¿qué afecta de verdad a mis servidores y qué tengo que hacer?</strong> Lo he diseñado y desarrollado de principio a fin, y está en producción en la red de la oficina vigilando servidores reales. El código es privado porque trabaja con el inventario de la empresa, pero hay una <a href="https://github.com/DanisCV15/observatorio-demo">demo pública con datos ficticios</a>, de donde salen las capturas.</p>

![Vista de Prioridades: casos agrupados por gravedad, confirmación en los servidores y pestañas por estado](/shot-observatorio-prioridades.webp "Prioridades: cada caso agrupa avisos oficiales y noticias, ordenados por gravedad y por lo confirmado en los servidores.")

## El problema

Cada día salen decenas de avisos de seguridad. Para cada uno hay que saber si el paquete está instalado, en qué versión, si esa versión ya trae la corrección y cuánto urge. Hecho a mano, ese trabajo es lento y tiene dos errores típicos: **falsos positivos**, al dar un servidor por afectado porque usa la tecnología que menciona la noticia, y **falsos negativos**, al darlo por corregido sin haberlo comprobado.

## La solución

Observatorio automatiza la cadena completa, desde el aviso público hasta la acción concreta para el administrador, y **no avisa de nada que no haya comprobado en el propio servidor**.

```text
OSV · CISA KEV · EPSS ─┐
Fuentes del sector ────┼→ cruce con el inventario → casos priorizados
                       │            ↑                        ↓
       inventario por SSH (solo lectura)       confirmación en el servidor
                                                             ↓
                                          aviso solo de lo confirmado
```

1. **Inventario real.** Una revisión por SSH de solo lectura recoge el sistema y los paquetes de cada servidor, incluida la época de rpm y el paquete fuente de deb, que son imprescindibles para comparar versiones sin errores.
2. **Avisos oficiales.** Descarga los avisos de Debian, Ubuntu y AlmaLinux publicados en OSV, el catálogo CISA KEV de fallos explotados activamente, la probabilidad de explotación EPSS y la gravedad CVSS 3.x y 4.0. El cruce se hace en local: **ningún dato del inventario sale a servicios externos**.
3. **Fuentes del sector.** Recoge blogs de fabricantes e investigadores con un recolector propio: respeta robots.txt, limita tamaños y no visita direcciones privadas.
4. **Casos.** Agrupa en un solo caso los avisos oficiales y las noticias que tratan el mismo problema, por producto y por CVE compartido, con su seguimiento a lo largo del tiempo.

## Prioridad explicada y confirmación en el servidor

Cada caso dice **por qué** tiene su prioridad: si está en KEV, su EPSS y su CVSS, la exposición estimada por los puertos en escucha y la criticidad del servidor. También propone el comando exacto para el administrador.

Antes de avisar, Observatorio lanza por SSH una consulta fija que:

- lee la versión instalada en ese momento y la compara con la corregida **usando la herramienta del propio sistema** (`rpm` o `dpkg`); Observatorio repite la comparación por su cuenta y, si los dos resultados no coinciden, el caso pasa a revisión manual;
- busca los CVE en el registro de cambios del paquete, porque una versión antigua puede llevar el parche aplicado por la distribución;
- en servidores con KernelCare, decide con la versión efectiva del núcleo, no con la instalada.

![Ficha de un caso crítico: servidores afectados, paquetes instalados, versión corregida y acción propuesta](/shot-observatorio-caso.webp "Un caso del núcleo Linux explotado activamente: siete servidores confirmados, versión instalada frente a corregida y el comando propuesto.")

Cada servidor de un caso queda en un estado claro: **A actuar** (comprobado, afecta), **Por revisar**, **Pendiente de comprobar**, **Descartado** (ya actualizado, desinstalado o parcheado) o **Informativa**. Una noticia nunca llega sola a «A actuar»: solo lo hace la confirmación en el servidor.

## Seguridad por diseño

Una herramienta que entra en servidores y guarda su inventario tiene que ser la pieza más vigilada de la red:

- **SSH estrictamente de solo lectura.** Cuenta dedicada sin `sudo`. Cada consulta se ejecuta solo si su SHA256 coincide con la huella registrada, y los datos que se le insertan pasan una validación estricta con límites de tamaño.
- **Cuatro comprobaciones antes de cada conexión.** El servidor tiene que coincidir en el inventario, en la lista de destinos autorizados, en la configuración SSH (destino, puerto, usuario y clave) y en `known_hosts`. Nunca acepta una huella sin verificar.
- **Servicio endurecido.** Corre con systemd y un usuario de sistema sin privilegios ni shell, con HTTPS, inicio de sesión y acceso limitado a la red local por el cortafuegos. Valida las cabeceras `Host` y `Origin`, exige una cabecera propia para escribir y la interfaz lleva una política CSP.
- **Descargas controladas.** Solo HTTPS a los hosts previstos, con el DNS fijado a direcciones públicas para impedir ataques de DNS rebinding.
- **Configuración que falla cerrada.** Un valor mal escrito impide arrancar en vez de activar algo por error. El estado se guarda de forma atómica y con control de revisión.
- **Sin datos sensibles en el repositorio.** El inventario y la configuración reales viven fuera de Git, y una comprobación automática bloquea cualquier archivo versionado que contenga una IP real.

## Listo para producción

- **Despliegue y actualización con vuelta atrás automática.** Cada actualización pasa las pruebas y arranca el servicio; si algo falla, vuelve sola a la versión anterior.
- **Alta de servidores guiada.** Un asistente pide los datos, muestra el plan, guarda copia de cada archivo, aplica los cambios y prueba la conexión antes de reiniciar el servicio.
- **Avisos.** Un resumen por correo o notificación con lo confirmado nuevo de prioridad alta o crítica, sin repetir lo ya avisado.
- **Calidad.** 24 baterías de pruebas automáticas cubren la comparación de versiones rpm y deb, el cruce con OSV, la agrupación en casos, la confirmación, el ejecutor SSH, la configuración y el despliegue, con inventarios inventados, IP de documentación y respuestas SSH simuladas.

## El panel

![Vista general con los casos confirmados y el estado del inventario](/shot-observatorio-vista-general.webp "Vista general: lo confirmado en los servidores, el estado del inventario y el último aviso contrastado.")

![Inventario de servidores con sistema operativo, estado y fecha de evidencia](/shot-observatorio-servidores.webp "Servidores: el inventario con su sistema, su estado y la fecha de la última evidencia.")

![Fuentes de noticias con la frecuencia de recogida y el estado de cada canal](/shot-observatorio-fuentes.webp "Fuentes: recogida automática con frecuencia configurable y estado de cada canal.")

![Informes exportables del inventario y copias de seguridad del trabajo](/shot-observatorio-informes.webp "Informes: el inventario en Markdown, CSV, JSON o PDF, y copias completas del trabajo.")

## Resultado

Observatorio convierte un flujo diario de avisos en una lista corta de acciones comprobadas, cada una con su motivo, su evidencia y el comando para resolverla. Reúne en un solo proyecto gestión de vulnerabilidades, administración de sistemas Linux, desarrollo backend y seguridad aplicada a la propia herramienta.
