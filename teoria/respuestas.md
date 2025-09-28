
# Parte I - Teoría Conceptual

## a) ¿Qué es una colección basada en consultas y cómo se diferencia de una colección estática?

### Colección Basada en Consultas

Una colección basada en consultas es una colección dinámica que se define a partir de una consulta específica. Su contenido se determina en tiempo real basándose en condiciones establecidas, por lo que los documentos que aparecen en ella pueden cambiar automáticamente cuando los datos subyacentes cambian.

**Características principales:**
- **Dinámica:** El contenido se actualiza automáticamente.
- **Definida por reglas:** Se basa en una consulta o criterios específicos.
- **Virtual o materializada:** Puede existir solo conceptualmente o estar almacenada físicamente.

### Colección Estática

Una colección estática es una colección tradicional donde los documentos se insertan, actualizan o eliminan manualmente. Su contenido no cambia automáticamente basándose en reglas.

**Características principales:**
- **Estática:** El contenido solo cambia con operaciones manuales (insert, update, delete).
- **Persistente:** Los documentos se almacenan físicamente.
- **Control manual:** Requiere intervención explícita para modificar el contenido.

### Principales Diferencias

| Aspecto        | Colección Estática         | Colección Basada en Consultas     |
|----------------|----------------------------|-----------------------------------|
| Contenido      | Manual, explícito          | Automático, basado en reglas      |
| Actualización  | Operaciones CRUD manuales  | Automática según criterios        |
| Almacenamiento | Siempre físico             | Puede ser virtual o materializado |
| Consistencia   | Depende de la aplicación   | Siempre consistente con las reglas|
| Rendimiento    | Acceso directo rápido      | Puede requerir recálculo          |

---

## b) Diferencias entre consulta ad-hoc, vista materializada y colección dinámica

### Consulta Ad-hoc

**Definición:** Consulta puntual y temporal que se ejecuta cuando se necesita obtener información específica.

**Características:**
- Se ejecuta bajo demanda.
- No se guarda como definición permanente.
- Cada ejecución recalcula los resultados.
- No consume espacio de almacenamiento adicional.
- Rendimiento variable según la complejidad.

**Ejemplo:**
```js
db.clientes.find({ edad: { $gt: 30 }, pais: "México" })      
```

### Vista Materializada

**Definición:** Resultado de una consulta que se almacena físicamente y se actualiza periódicamente.

**Características:**
- Se almacena físicamente en disco.
- Se actualiza en intervalos definidos o bajo demanda.
- Acceso rápido a los datos precalculados.
- Consume espacio de almacenamiento.
- Puede tener desfase temporal con los datos originales.

**Ejemplo:** Una tabla que se actualiza cada hora con las ventas del día.

---

### Colección Dinámica

**Definición:** Colección virtual definida por una consulta que se recalcula en tiempo real.

**Características:**
- Siempre refleja el estado actual de los datos.
- Se recalcula en cada acceso.
- No consume espacio adicional de almacenamiento.
- Rendimiento dependiente de la consulta subyacente.
- Siempre consistente con los datos fuente.

---

### Comparación Resumida


| Característica   | Consulta Ad-hoc  | Vista Materializada  | Colección Dinámica  |
|------------------|------------------|----------------------|---------------------|
| Persistencia     | No               | Sí                   | No (solo definición)|
| Actualización    | Cada ejecución   | Periódica            | Tiempo real         |
| Almacenamiento   | No consume       | Consume espacio      | No consume          |
| Rendimiento      | Variable         | Rápido               | Medio               |
| Consistencia     | Siempre actual   | Puede estar desfasada| Siempre actual      |

---

## c) Ventajas y desventajas de las colecciones basadas en consultas

### Ventajas

#### Consistencia Automática
- Los datos siempre reflejan el estado actual del sistema.
- No hay riesgo de información desactualizada.
- Eliminación de discrepancias entre diferentes vistas de los datos.

#### Mantenimiento Simplificado
- No requiere procesos de sincronización manual.
- Reducción de código para mantener coherencia.
- Menos propenso a errores humanos.

#### Flexibilidad
- Fácil modificación de criterios de selección.
- Adaptación rápida a nuevos requisitos de negocio.
- Posibilidad de crear múltiples vistas sin duplicar datos.

#### Ahorro de Espacio
- No duplica datos físicamente (en versiones virtuales).
- Aprovechamiento eficiente del almacenamiento.
- Menor costo de infraestructura.

#### Integridad de Datos
- Garantía de que las reglas de negocio se aplican consistentemente.
- Reducción de anomalías de datos.
- Control centralizado de la lógica de selección.

---

### Desventajas

#### Rendimiento Variable
- Cada consulta requiere recálculo.
- Puede ser lenta para consultas complejas.
- Dependencia del rendimiento de las consultas subyacentes.

#### Carga Computacional
- Mayor uso de CPU en cada acceso.
- Impacto en el rendimiento general del sistema.
- Posible cuello de botella en sistemas de alta concurrencia.

#### Complejidad de Optimización
- Dificultad para optimizar consultas dinámicas.
- Dependencia de índices bien diseñados.
- Necesidad de expertise técnico avanzado.

#### Limitaciones de Funcionalidad
- No todas las operaciones son eficientes en colecciones virtuales.
- Posibles restricciones en tipos de consultas soportadas.
- Dificultad para implementar ciertas características avanzadas.

#### Dependencia de la Consulta Base
- Si la consulta base es ineficiente, toda la colección es lenta.
- Mayor complejidad en el debugging y troubleshooting.
- Riesgo de degradación del rendimiento con el crecimiento de datos.

---

### Casos de Uso Recomendados

**Usar colecciones basadas en consultas cuando:**
- Los datos cambian frecuentemente.
- Se necesita consistencia en tiempo real.
- Los criterios de selección son complejos pero estables.
- El volumen de datos es moderado.
- Se requiere flexibilidad en los criterios de filtrado.

**Evitar cuando:**
- Se necesita máximo rendimiento en lectura.
- Los datos son principalmente estáticos.
- Se requieren operaciones complejas sobre los resultados.
- El sistema tiene restricciones estrictas de recursos.
- La consulta base es extremadamente costosa.