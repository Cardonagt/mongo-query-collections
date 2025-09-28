// caso-integrador.js - Parte IV: Análisis de pedidos últimos 30 días

use('ecommerce');

print("=== PARTE IV - CASO INTEGRADOR: E-COMMERCE ÚLTIMOS 30 DÍAS ===\n");

// 1. Definir la fecha límite (30 días atrás)
const fechaLimite = new Date();
fechaLimite.setDate(fechaLimite.getDate() - 30);

print(`📅 Analizando pedidos desde: ${fechaLimite.toISOString().split('T')[0]}`);
print(`📅 Hasta: ${new Date().toISOString().split('T')[0]}\n`);

// 2. Crear la colección basada en consultas para pedidos de últimos 30 días
print("1. Creando colección dinámica 'pedidosUltimos30Dias'...");

try {
    db.pedidosUltimos30Dias.drop();
    print("Vista anterior eliminada.");
} catch (e) {
    print("No existía vista anterior.");
}

// Pipeline de agregación para la vista
const pipelinePedidos30Dias = [
    // Filtrar pedidos de los últimos 30 días
    {
        $match: {
            fechaPedido: { $gte: fechaLimite }
        }
    },
    // Agregar campos calculados
    {
        $addFields: {
            diasDesdeOrden: {
                $ceil: {
                    $divide: [
                        { $subtract: [new Date(), "$fechaPedido"] },
                        1000 * 60 * 60 * 24
                    ]
                }
            },
            semanaDelAno: {
                $isoWeek: "$fechaPedido"
            },
            diaDeLaSemana: {
                $dayOfWeek: "$fechaPedido"
            },
            categoriaVenta: {
                $switch: {
                    branches: [
                        { case: { $gte: ["$total", 1500] }, then: "Premium" },
                        { case: { $gte: ["$total", 800] }, then: "Alta" },
                        { case: { $gte: ["$total", 300] }, then: "Media" },
                        { case: { $gte: ["$total", 100] }, then: "Baja" }
                    ],
                    default: "Mínima"
                }
            },
            rendimientoEntrega: {
                $switch: {
                    branches: [
                        { case: { $eq: ["$estado", "entregado"] }, then: "Completado" },
                        { case: { $eq: ["$estado", "enviado"] }, then: "En tránsito" },
                        { case: { $eq: ["$estado", "pendiente"] }, then: "Procesando" },
                        { case: { $eq: ["$estado", "cancelado"] }, then: "Cancelado" }
                    ],
                    default: "Desconocido"
                }
            },
            tiempoProcesamientoHoras: {
                $cond: [
                    { $ne: ["$estado", "pendiente"] },
                    {
                        $divide: [
                            { $subtract: ["$fechaEstimadaEntrega", "$fechaPedido"] },
                            1000 * 60 * 60
                        ]
                    },
                    null
                ]
            }
        }
    },
    // Lookup para obtener información adicional del cliente
    {
        $lookup: {
            from: "clientes",
            localField: "clienteId",
            foreignField: "_id",
            as: "infoCliente",
            pipeline: [
                {
                    $project: {
                        nombre: 1,
                        pais: 1,
                        edad: 1,
                        promedioComprasHistorico: { $avg: "$compras" }
                    }
                }
            ]
        }
    },
    {
        $unwind: {
            path: "$infoCliente",
            preserveNullAndEmptyArrays: true
        }
    },
    // Ordenar por fecha más reciente primero
    {
        $sort: { fechaPedido: -1 }
    }
];

// Crear la vista
db.createView("pedidosUltimos30Dias", "pedidos", pipelinePedidos30Dias);
print("✅ Vista 'pedidosUltimos30Dias' creada exitosamente.\n");

// 3. Proponer índices para optimización
print("2. Creando índices para optimización...");

// Índices principales
db.pedidos.createIndex(
    { "fechaPedido": -1, "estado": 1 },
    { name: "idx_fecha_estado" }
);

db.pedidos.createIndex(
    { "clienteId": 1, "fechaPedido": -1 },
    { name: "idx_cliente_fecha" }
);

db.pedidos.createIndex(
    { "total": -1, "fechaPedido": -1 },
    { name: "idx_total_fecha" }
);

db.pedidos.createIndex(
    { "estado": 1, "fechaEstimadaEntrega": 1 },
    { name: "idx_estado_entrega" }
);

// Índice compuesto para análisis geográfico
db.pedidos.createIndex(
    { "direccionEnvio.pais": 1, "fechaPedido": -1, "total": -1 },
    { name: "idx_geo_temporal" }
);

print("✅ Índices creados para optimización.\n");

// 4. Análisis de los pedidos de los últimos 30 días
print("3. Análisis de pedidos de los últimos 30 días:");

const pedidos30Dias = db.pedidosUltimos30Dias.find().limit(15);
print("\n📋 MUESTRA DE PEDIDOS RECIENTES:");
print("=".repeat(120));

pedidos30Dias.forEach(pedido => {
    const estadoIcon = {
        "pendiente": "⏳",
        "enviado": "🚚", 
        "entregado": "✅",
        "cancelado": "❌"
    };
    
    const categoriaIcon = {
        "Premium": "💎",
        "Alta": "🔥",
        "Media": "📊",
        "Baja": "📉",
        "Mínima": "📋"
    };
    
    print(`${estadoIcon[pedido.estado]} ${pedido.numeroPedido} - ${categoriaIcon[pedido.categoriaVenta]} ${pedido.categoriaVenta}`);
    print(`   👤 ${pedido.clienteNombre} (${pedido.infoCliente?.pais || 'N/A'})`);
    print(`   📅 ${pedido.fechaPedido.toISOString().split('T')[0]} (${pedido.diasDesdeOrden} días atrás)`);
    print(`   💰 $${pedido.total} | 🎯 ${pedido.rendimientoEntrega}`);
    print(`   🛍️  ${pedido.productos.length} productos`);
    print("-".repeat(120));
});

// 5. Estadísticas generales de los últimos 30 días
print("\n4. Estadísticas generales (últimos 30 días):");

const estadisticasGenerales = db.pedidosUltimos30Dias.aggregate([
    {
        $group: {
            _id: null,
            totalPedidos: { $sum: 1 },
            ventasTotales: { $sum: "$total" },
            ventaPromedio: { $avg: "$total" },
            clientesUnicos: { $addToSet: "$clienteId" },
            productosVendidos: { $sum: { $size: "$productos" } }
        }
    },
    {
        $addFields: {
            cantidadClientesUnicos: { $size: "$clientesUnicos" }
        }
    }
]).next();

const pedidosTotalesSistema = db.pedidos.countDocuments();
const ventasTotalesSistema = db.pedidos.aggregate([{$group: {_id: null, total: {$sum: "$total"}}}]).next();

print(`📊 RESUMEN EJECUTIVO:`);
print(`   📦 Total pedidos: ${estadisticasGenerales.totalPedidos} (${((estadisticasGenerales.totalPedidos/pedidosTotalesSistema)*100).toFixed(1)}% del total)`);
print(`   💰 Ventas: ${estadisticasGenerales.ventasTotales} (${((estadisticasGenerales.ventasTotales/ventasTotalesSistema.total)*100).toFixed(1)}% del total)`);
print(`   💵 Venta promedio: ${estadisticasGenerales.ventaPromedio.toFixed(2)}`);
print(`   👥 Clientes únicos: ${estadisticasGenerales.cantidadClientesUnicos}`);
print(`   🛍️  Productos vendidos: ${estadisticasGenerales.productosVendidos}`);
print(`   📈 Productos por pedido: ${(estadisticasGenerales.productosVendidos/estadisticasGenerales.totalPedidos).toFixed(2)}`);

// 6. Análisis por categoría de venta
print("\n5. Distribución por categoría de venta:");
const porCategoria = db.pedidosUltimos30Dias.aggregate([
    {
        $group: {
            _id: "$categoriaVenta",
            cantidad: { $sum: 1 },
            ventaTotal: { $sum: "$total" },
            ventaPromedio: { $avg: "$total" }
        }
    },
    {
        $sort: { ventaPromedio: -1 }
    }
]);

porCategoria.forEach(categoria => {
    const icon = {
        "Premium": "💎", "Alta": "🔥", "Media": "📊", "Baja": "📉", "Mínima": "📋"
    }[categoria._id] || "📋";
    
    const porcentaje = ((categoria.cantidad / estadisticasGenerales.totalPedidos) * 100).toFixed(1);
    print(`${icon} ${categoria._id}: ${categoria.cantidad} pedidos (${porcentaje}%)`);
    print(`   💰 Total: ${categoria.ventaTotal} | Promedio: ${categoria.ventaPromedio.toFixed(2)}`);
});

// 7. Análisis por estado de pedido
print("\n6. Análisis por estado:");
const porEstado = db.pedidosUltimos30Dias.aggregate([
    {
        $group: {
            _id: "$rendimientoEntrega",
            cantidad: { $sum: 1 },
            ventaTotal: { $sum: "$total" },
            tiempoPromedio: { $avg: "$diasDesdeOrden" }
        }
    }
]);

porEstado.forEach(estado => {
    const icon = {
        "Completado": "✅", "En tránsito": "🚚", "Procesando": "⏳", "Cancelado": "❌"
    }[estado._id] || "❓";
    
    const porcentaje = ((estado.cantidad / estadisticasGenerales.totalPedidos) * 100).toFixed(1);
    print(`${icon} ${estado._id}: ${estado.cantidad} pedidos (${porcentaje}%)`);
    print(`   💰 Ventas: ${estado.ventaTotal}`);
    print(`   ⏱️  Tiempo promedio: ${estado.tiempoPromedio.toFixed(1)} días`);
});

// 8. Análisis geográfico
print("\n7. Distribución geográfica:");
const porPais = db.pedidosUltimos30Dias.aggregate([
    {
        $group: {
            _id: "$infoCliente.pais",
            pedidos: { $sum: 1 },
            ventaTotal: { $sum: "$total" },
            clientesUnicos: { $addToSet: "$clienteId" }
        }
    },
    {
        $addFields: {
            cantidadClientes: { $size: "$clientesUnicos" },
            ventaPromedioPorCliente: { $divide: ["$ventaTotal", { $size: "$clientesUnicos" }] }
        }
    },
    {
        $sort: { ventaTotal: -1 }
    }
]);

porPais.forEach(pais => {
    print(`🌍 ${pais._id || "Sin especificar"}:`);
    print(`   📦 ${pais.pedidos} pedidos | 👥 ${pais.cantidadClientes} clientes`);
    print(`   💰 ${pais.ventaTotal} | Por cliente: ${pais.ventaPromedioPorCliente.toFixed(2)}`);
});

// 9. Análisis temporal por semana
print("\n8. Tendencias semanales:");
const porSemana = db.pedidosUltimos30Dias.aggregate([
    {
        $group: {
            _id: {
                semana: "$semanaDelAno",
                año: { $year: "$fechaPedido" }
            },
            pedidos: { $sum: 1 },
            ventaTotal: { $sum: "$total" },
            fechaEjemplo: { $first: "$fechaPedido" }
        }
    },
    {
        $sort: { "fechaEjemplo": 1 }
    }
]);

porSemana.forEach(semana => {
    const fechaRef = new Date(semana.fechaEjemplo);
    const inicioSemana = new Date(fechaRef);
    inicioSemana.setDate(fechaRef.getDate() - fechaRef.getDay());
    
    print(`📅 Semana ${semana._id.semana}/${semana._id.año} (${inicioSemana.toISOString().split('T')[0]}):`);
    print(`   📦 ${semana.pedidos} pedidos | 💰 ${semana.ventaTotal} | Promedio: ${(semana.ventaTotal/semana.pedidos).toFixed(2)}`);
});

print("\n=== ANÁLISIS DE RENDIMIENTO ===\n");

// 10. Comparación con consultas ad-hoc
print("9. Justificación vs consultas ad-hoc:");

print("\n🚀 VENTAJAS DE LA COLECCIÓN BASADA EN CONSULTAS:");
print("✅ Consistencia automática - siempre datos actualizados");
print("✅ Reutilización - múltiples dashboards pueden usar la misma vista");
print("✅ Abstracción - lógica compleja encapsulada en la vista");
print("✅ Seguridad - acceso controlado a datos procesados");
print("✅ Mantenimiento - cambios en una sola definición");

print("\n❌ PROBLEMAS CON CONSULTAS AD-HOC:");
print("❌ Inconsistencia - diferentes equipos pueden usar criterios distintos");
print("❌ Duplicación - misma lógica repetida en múltiples lugares");
print("❌ Rendimiento - recálculo completo en cada ejecución");
print("❌ Mantenimiento - cambios requieren actualizar múltiples consultas");
print("❌ Complejidad - desarrolladores deben entender lógica compleja");

// 11. Análisis de rendimiento con explain
print("\n10. Análisis de rendimiento:");

// Simular consulta ad-hoc equivalente
const consultaAdHocStats = db.pedidos.find({
    fechaPedido: { $gte: fechaLimite }
}).explain("executionStats");

print(`📊 Consulta ad-hoc equivalente:`);
print(`   🔍 Documentos examinados: ${consultaAdHocStats.executionStats.totalDocsExamined}`);
print(`   📄 Documentos retornados: ${consultaAdHocStats.executionStats.totalDocsReturned}`);
print(`   ⏱️  Tiempo de ejecución: ${consultaAdHocStats.executionStats.executionTimeMillis}ms`);

// Comparar con la vista
const consultaVistaStats = db.pedidosUltimos30Dias.find().limit(100).explain("executionStats");
print(`📊 Consulta usando vista:`);
print(`   🔍 Documentos examinados: ${consultaVistaStats.executionStats.totalDocsExamined}`);
print(`   📄 Documentos retornados: ${consultaVistaStats.executionStats.totalDocsReturned}`);
print(`   ⏱️  Tiempo de ejecución: ${consultaVistaStats.executionStats.executionTimeMillis}ms`);

print("\n=== RECOMENDACIONES FINALES ===\n");

print("11. Estrategia recomendada:");

if (estadisticasGenerales.totalPedidos > 100) {
    print("🎯 RECOMENDACIÓN: IMPLEMENTAR COLECCIÓN BASADA EN CONSULTAS");
    print("   ✅ Alto volumen de datos justifica la abstracción");
    print("   ✅ Múltiples equipos se beneficiarán de la vista unificada");
    print("   ✅ Análisis complejos se simplifican");
} else {
    print("🎯 RECOMENDACIÓN: EVALUAR SEGÚN FRECUENCIA DE USO");
    print("   🤔 Volumen bajo, considerar consultas ad-hoc si uso es esporádico");
    print("   ✅ Si se consulta >5 veces/día, usar vista para consistencia");
}

print("\n💡 OPTIMIZACIONES ADICIONALES:");
print("🔸 Considerar materializar si >50 consultas/día");
print("🔸 Implementar caché de aplicación para resultados frecuentes");
print("🔸 Monitorear rendimiento y ajustar índices según patrones de uso");
print("🔸 Crear alertas para pedidos que excedan métricas normales");

print("\n🎯 MÉTRICAS CLAVE A MONITOREAR:");
print(`📈 Tasa de conversión: ${((db.pedidosUltimos30Dias.countDocuments({rendimientoEntrega: "Completado"}) / estadisticasGenerales.totalPedidos) * 100).toFixed(1)}%`);
print(`💰 Valor promedio por pedido: ${estadisticasGenerales.ventaPromedio.toFixed(2)}`);
print(`👥 Pedidos por cliente: ${(estadisticasGenerales.totalPedidos / estadisticasGenerales.cantidadClientesUnicos).toFixed(2)}`);

// 12. Queries de mantenimiento recomendadas
print("\n12. Queries de mantenimiento sugeridas:");

print("\n-- Actualización diaria de estadísticas --");
print("db.pedidosUltimos30Dias.aggregate([");
print("  { $group: { _id: null, ventasDelDia: { $sum: '$total' } } }");
print("])");

print("\n-- Detección de anomalías --");
print("db.pedidosUltimos30Dias.find({");
print("  $or: [");
print("    { total: { $gt: 2000 } },  // Pedidos excepcionalmente altos");
print("    { diasDesdeOrden: { $gt: 7 } }  // Pedidos con procesamiento lento");
print("  ]");
print("})");

print("\n-- Análisis de abandono --");
print("db.pedidosUltimos30Dias.aggregate([");
print("  { $match: { estado: 'cancelado' } },");
print("  { $group: { _id: '$infoCliente.pais', cancelados: { $sum: 1 } } }");
print("])");

print("\n=== FIN CASO INTEGRADOR ===");