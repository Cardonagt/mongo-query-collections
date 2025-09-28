# Proyecto MongoDB - Colecciones Basadas en Consultas

  
**Estudiante:** William Estuardo Cardona Mateo

**Fecha:** 27 Septiembre 2025

**Tema:** Queries y colecciones basadas en consultas



## Descripción del Proyecto

  

Este proyecto implementa y demuestra el uso de colecciones basadas en consultas en MongoDB, incluyendo consultas ad-hoc, colecciones dinámicas y vistas materializadas para un sistema de e-commerce.



## Requisitos Previos

  

- **Windows 11**

- **Docker Desktop instalado y ejecutándose**

- **Git instalado**

- **Editor de código (VS Code recomendado)**

 

## Instrucciones de Ejecución

  

1.  **Clonar el repositorio**

```bash
git clone [tu-repositorio-url]
cd mongodb-queries-project
```

2.  **Levantar los contenedores Docker**
```bash
cd docker docker-compose up -d
```

3.  **Verificar que los servicios estén ejecutándose**
```bash
docker  ps
```
**Deberías ver:**
- mongodb_proyecto corriendo en puerto 27017
- mongo_expres_proyecto correindo en puerto 8081

4. **Acceder a MongoDB**

**Opción A:** Usando mongosh (línea de comandos)
```bash
docker exec -it mongodb_proyecto mongosh -u admin -p password123
```
**Opción B:** Usando Mongo Express (interfaz web)
- Abre tu navegador
- Ve a [http://localhost:8081](http://localhost:8081)
- Usuario: `admin`, Contraseña: `admin123`

5. **Ejecutar los scripts de datos**

**Cargar datos de ejemplo:**
```bash
docker exec -i mongodb_proyecto mongosh -u admin -p password123 < queries/datos-ejemplo.js
```
**Ejecutar consultas básicas:**
```bash
docker exec -i mongodb_proyecto mongosh -u admin -p password123 < queries/consultas-basicas.js
```

# Estructura del Proyecto

mongodb-queries-project/
├── docker/
│   └── docker-compose.yml          # Configuración de contenedores
├── teoria/
│   └── respuestas.md               # Respuestas teóricas (Parte I)
├── queries/
│   ├── datos-ejemplo.js            # 20 documentos de ejemplo
│   └── consultas-basicas.js        # Consultas Parte II
├── colecciones/
│   ├── clientesVIP.js              # Colección dinámica VIP
│   └── pedidosActivos.js           # Colección pedidos activos
├── proyecto_final/
│   ├── caso-integrador.js          # Caso final
│   └── analisis.md                 # Análisis del caso
├── video/
│   └── enlaces-videos.md           # Enlaces a videos
└── README.md                       # Este archivo


# Videos Explicativos
Los videos están organizados por partes del examen:

1.  **Parte I - Teoría**: Explicación de conceptos y demostración del contenedor
2.  **Parte II - Consultas Básicas**: Ejecución de queries sobre MongoDB
3.  **Parte III - Colecciones Dinámicas**: Creación y consulta de colecciones VIP y pedidos activos
4.  **Parte IV - Caso Integrador**: Análisis de pedidos de últimos 30 días

Ver `video/enlaces-videos.md` para los enlaces específicos.


# Base de Datos y Colecciones

### Base de datos: `ecommerce`

### Colecciones:

1.  **clientes**: Datos de clientes con historial de compras
2.  **clientesVIP**: Vista dinámica de clientes con promedio > $500
3.  **pedidos**: Pedidos del sistema (para caso integrador)
4.  **pedidosActivos**: Vista de pedidos pendientes/enviados


# Comandos Útiles Docker

- **Levantar servicios:**
```bash
docker-compose up -d
```
- **Detener servicios:**
```bash
docker-compose down
```
- **Ver logs:**
```bash
docker-compose logs
```
- **Reiniciar servicios:**
```bash
docker-compose restart
```

# Comandos Útiles MongoDB

- **Conectar a MongoDB:**
```bash
docker  exec -it mongodb_proyecto mongosh -u admin -p password123
```
- **Ejecutar script específico:**
```bash
docker  exec -i mongodb_proyecto mongosh -u admin -p password123 < archivo.js
```
- **Backup de la base de datos:**
```bash
docker  exec mongodb_proyecto mongodump -u admin -p password123 --authenticationDatabase admin
```
# Consultas de Ejemplo

- **Clientes de México mayores de 25 años:**
```bash
db.clientes.find({  pais:  "México",  edad:  {  $gt:  25  }  })
```
- **Promedio de compras por cliente:**
```bash
db.clientes.aggregate([ { $project:  { nombre:  1, promedioCompras:  {  $avg:  "$compras"  } } } ])
```
# Índices Recomendados:
- **Índices para optimizar consultas**
```bash
db.clientes.createIndex({  "pais":  1,  "edad":  1  }) 
db.clientes.createIndex({  "compras":  1  }) 
db.pedidos.createIndex({  "estado":  1,  "fechaPedido":  1  })} } ])
```
# Solución de Problemas

- **Docker no inicia:**
1.  Verificar que Docker Desktop esté ejecutándose
2.   Comprobar puertos `27017` y `8081` estén disponibles
3.   Reiniciar Docker Desktop

- **No se puede conectar a MongoDB:**

1.  Verificar que el contenedor esté corriendo: `docker ps`
2.  Comprobar logs: `docker-compose logs mongodb`
3.  Verificar credenciales en `docker-compose.yml`

- **Mongo Express no carga:**
4. Esperar 30 segundos después de `docker-compose up`
5. Verificar que MongoDB esté completamente iniciado
6. Refrescar el navegador en [http://localhost:8081](http://localhost:8081)

# Notas Adicionales

-   Los datos se persisten en un volumen Docker llamado `mongodb_data`
-   Las credenciales están definidas en `docker-compose.yml`
-   Mongo Express es opcional pero facilita la visualización
-   Todos los scripts están documentados y comentados
-   Se incluyen estadísticas y validaciones en cada consulta

# Soporte

 **Si tienes problemas con la ejecución:**

1. Revisa la sección "Solución de Problemas"
2. Verifica que Docker Desktop esté corriendo
3. Comprueba que los puertos 27017 y 8081 estén disponibles