## Enlaces a Videos Explicativos
### Videos del Proyecto MongoDB - Colecciones Basadas en Consultas
#### Instrucciones para Grabación

**Cada video debe mostrar:**

1. Ejecución del contenedor Docker (docker ps)
2. Conexión a MongoDB (mongosh o Mongo Express)
3. Ejecución en vivo de las queries correspondientes
4. Explicación de resultados obtenidos


## Parte I - Teoría Conceptual y Configuración

##### Duración: 3 minutos máximo
##### Contenido a cubrir:

- Explicación de conceptos teóricos principales
- Demostración de contenedor MongoDB funcionando
- Conexión a la base de datos (mongosh y/o Mongo Express)
- Verificación de servicios activos

##### Guión sugerido:

1. Inicio (30s): Presentación y conceptos clave
2. Docker (1min): docker-compose up -d, docker ps, verificación puertos
3. Conexión (1min): Acceso a mongosh y Mongo Express
4. Teoría (30s): Resumen de diferencias entre colecciones estáticas y dinámicas

🔗 Enlace al video: [Insertar enlace de YouTube/Drive aquí]

## Parte II - Consultas Básicas

##### Duración: 3 minutos máximo
##### Contenido a cubrir:

- Carga de datos de ejemplo (20 clientes)
- Ejecución query: clientes de México > 25 años
- Ejecución query: nombre y promedio de compras
- Explicación de resultados y estadísticas

##### Guión sugerido:

1. Carga datos (45s): Ejecutar datos-ejemplo.js
2. Query México (1min): Ejecutar y explicar primera consulta
3. Query promedios (1min 15s): Ejecutar aggregation pipeline y mostrar resultados

##### Comandos a ejecutar en vivo:
``` bash

# Cargar datos
docker exec -i mongodb_proyecto mongosh -u admin -p password123 < queries/datos-ejemplo.js

# Ejecutar consultas
docker exec -i mongodb_proyecto mongosh -u admin -p password123 < queries/consultas-basicas.js

```

🔗 Enlace al video: [Insertar enlace de YouTube/Drive aquí]


## Parte III - Colecciones Dinámicas

##### Duración: 3 minutos máximo
##### Contenido a cubrir:

- Creación de vista clientesVIP (promedio > $500)
- Consulta y explicación de resultados VIP
- Creación de vista pedidosActivos (pendiente/enviado)
- Análisis de conveniencia de materialización

##### Guión sugerido:

1. Vista VIP (1min 30s): Crear y consultar clientesVIP
2. Vista Pedidos (1min): Crear y consultar pedidosActivos
3. Análisis (30s): Explicar cuándo materializar vs mantener dinámico

##### Comandos a ejecutar en vivo:
```bash
# Crear colecciones dinámicas
docker exec -i mongodb_proyecto mongosh -u admin -p password123 < colecciones/clientesVIP.js
docker exec -i mongodb_proyecto mongosh -u admin -p password123 < colecciones/pedidosActivos.js
```

🔗 Enlace al video: [Insertar enlace de YouTube/Drive aquí]

## Parte IV - Caso Integrador

##### Duración: 3 minutos máximo
##### Contenido a cubrir:

- Creación de vista pedidosUltimos30Dias
- Demostración de índices optimizados
- Análisis de métricas y KPIs en vivo
- Comparación rendimiento vs consultas ad-hoc

## Guión sugerido:

1. Vista 30 días (1min): Crear vista con pipeline completo
2. Métricas (1min 30s): Mostrar estadísticas y análisis geográfico/temporal
3. Rendimiento (30s): Comparar explain() de vista vs consulta ad-hoc

##### Comandos a ejecutar en vivo:
```bash
# Caso integrador completo
docker exec -i mongodb_proyecto mongosh -u admin -p password123 < proyecto_final/caso-integrador.js
```

🔗 Enlace al video: [Insertar enlace de YouTube/Drive aquí]

## Herramientas Recomendadas para Grabación

##### Software de Grabación:

- OBS Studio (gratuito, multiplataforma)
- Camtasia (pago, fácil de usar)
- Loom (web, ideal para grabaciones rápidas)

##### Configuración de Pantalla:

- Resolución: 1920x1080 (Full HD)
- FPS: 30 fps mínimo
- Audio: Micrófono claro, sin ruido de fondo

##### Tips para Grabación:

1. Preparar terminal: Fuente grande, contraste alto
2. Practicar comandos: Ejecutar 2-3 veces antes de grabar
3. Narrar claramente: Explicar cada paso mientras se ejecuta
4. Mostrar resultados: Scrollear por los resultados importantes
5. Timing: Mantener ritmo, máximo 3 minutos por parte


## Checklist de Verificación

##### Antes de grabar cada video:

 - Docker containers están corriendo (docker ps)
 - MongoDB responde correctamente
 - Mongo Express accesible en http://localhost:8081
 - Scripts de cada parte probados y funcionando
 - Terminal configurado con fuente legible
 - Audio y video de calidad verificados

##### Durante la grabación:

 - Mostrar ejecución de contenedores
 - Ejecutar queries en MongoDB en vivo
 - Explicar resultados obtenidos
 - Mantener duración bajo 3 minutos
 - Audio claro y sin interrupciones

##### Después de grabar:

 - Subir video a plataforma elegida
 - Actualizar enlaces en este documento
 - Verificar que video sea accesible públicamente
 - Incluir timestamps importantes en descripción


## Plataformas de Hosting Recomendadas

##### YouTube (Recomendado):

- Gratuito e ilimitado
- Fácil compartir con enlaces
- Buena calidad de reproducción
- Accesible desde cualquier dispositivo

##### Google Drive:

- Integra bien con cuentas educativas
- Control de permisos granular
- Limitado por cuota de almacenamiento